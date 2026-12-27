"""Máy chủ tài khoản.

Trên web: Vercel chạy file này cho mọi địa chỉ /api/..., dữ liệu nằm ở Turso. Chưa nối Turso thì trả về 503 và game chạy như không có tài khoản.
Trên máy: tools/tai-khoan.py mượn lại file này, dữ liệu nằm trong một file SQLite.

Chỉ giữ tên đăng nhập, mật khẩu và mã khôi phục dạng băm scrypt, bản lưu game. Không giữ email, số điện thoại, tên thật hay địa chỉ mạng.
"""
import contextlib
import hashlib
import hmac
import http.client
import json
import os
import re
import secrets
import sqlite3
import threading
import time
import unicodedata
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlsplit

DAY = 86400
SESSION = 180 * DAY           # đăng nhập một lần dùng được nửa năm
KEEP_DAYS, KEEP_MAX = 30, 10  # bản đã cất: giữ 30 ngày, tối đa 10 bản mỗi tài khoản
MAX_BODY = 200_000
MAX_SAVE = 60_000
MAX_USERS = 20_000            # chặn trên để không vượt gói miễn phí
# Sai quá số lần này thì phải chờ, mỗi lần sai thêm chờ gấp đôi, tối đa 15 phút.
# Nhiều người dùng 4G chung một địa chỉ mạng nên mức theo địa chỉ phải rộng.
TRIES_HERE, TRIES_NAME, TRIES_IP, NEW_IP = 5, 40, 100, 30
ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'  # bỏ các chữ dễ nhìn lầm: I L O 0 1
COOKIE = 'bunny_phien'

URL = os.environ.get('TURSO_DATABASE_URL', '').replace('libsql://', 'https://').replace('turso://', 'https://').rstrip('/')
TOKEN = os.environ.get('TURSO_AUTH_TOKEN', '')
FILE = None                   # file SQLite khi chạy trên máy, do tools/tai-khoan.py đặt


class Oops(Exception):
    """Lỗi báo thẳng cho người chơi."""
    def __init__(self, status, text, **more):
        super().__init__(text)
        self.status, self.body = status, {'error': text, **more}


# ---------- Dữ liệu ----------
TABLES = (
    'CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY, pass TEXT NOT NULL, code TEXT NOT NULL, save TEXT NOT NULL, rev INTEGER NOT NULL, at INTEGER NOT NULL, ids TEXT NOT NULL DEFAULT \'{}\')',
    'CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, name TEXT NOT NULL, until INTEGER NOT NULL)',
    'CREATE TABLE IF NOT EXISTS olds(id INTEGER PRIMARY KEY, name TEXT NOT NULL, save TEXT NOT NULL, at INTEGER NOT NULL, kept INTEGER NOT NULL)',
    'CREATE TABLE IF NOT EXISTS fails(name TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL, last INTEGER NOT NULL)',
    'CREATE INDEX IF NOT EXISTS sessions_name ON sessions(name)',
    'CREATE INDEX IF NOT EXISTS olds_name ON olds(name)',
)


class Rows(list):
    rowcount = 0

    def fetchone(self):
        return self[0] if self else None


class Cloud:
    """Turso qua HTTP, dùng giống như sqlite3. baton giữ cho các câu lệnh sau nằm trong cùng giao dịch.
    https://docs.turso.tech/sdk/http/reference"""
    pool = threading.local()

    def __init__(self):
        self.base, self.baton, self.in_transaction = URL, None, False

    def execute(self, sql, args=()):
        begin, end = sql.startswith('BEGIN'), sql in ('COMMIT', 'ROLLBACK')
        kind = {int: 'integer', float: 'float', str: 'text'}
        todo = [{'type': 'execute', 'stmt': {'sql': sql, 'args': [{'type': kind[type(a)], 'value': str(a) if type(a) is int else a} for a in args]}}]
        if end or not begin and not self.in_transaction:
            todo.append({'type': 'close'})
        if end:
            self.in_transaction = False
        r = self.post({'baton': self.baton, 'requests': todo})
        self.baton, self.base = r.get('baton'), (r.get('base_url') or self.base).rstrip('/')
        first = r['results'][0]
        if first['type'] == 'error':
            e = f"{first['error'].get('code')} {first['error'].get('message')}"
            if 'constraint' in e.lower():
                raise sqlite3.IntegrityError
            if 'BUSY' in e or 'locked' in e:
                raise Oops(503, 'Máy chủ đang đông, bạn thử lại nhé.')
            raise RuntimeError(e.split()[0])
        self.in_transaction = self.in_transaction or begin
        res = first['response']['result']
        names, read = [c['name'] for c in res['cols']], {'integer': int, 'float': float}
        rows = Rows({k: None if v['type'] == 'null' else read.get(v['type'], str)(v['value']) for k, v in zip(names, row)} for row in res['rows'])
        rows.rowcount = res['affected_row_count']
        return rows

    def post(self, body):
        data = json.dumps(body).encode()
        while True:
            conn, used = getattr(self.pool, 'conn', None), True
            if not conn or conn.base != self.base:
                u, used = urlsplit(self.base), False
                conn = (http.client.HTTPSConnection if u.scheme == 'https' else http.client.HTTPConnection)(u.netloc, timeout=8)
                conn.base = self.base
            self.pool.conn = None
            try:
                conn.request('POST', '/v2/pipeline', data, {'Authorization': f'Bearer {TOKEN}', 'Content-Type': 'application/json'})
                r = conn.getresponse()
                text = r.read()
            except (http.client.HTTPException, OSError):
                conn.close()
                if used and not self.baton:  # đường nối để lâu đã bị đóng, chưa làm gì dở dang thì nối lại
                    continue
                raise
            if r.status != 200:
                conn.close()
                raise RuntimeError(f'Turso {r.status}')
            self.pool.conn = conn
            return json.loads(text)

    def close(self):
        pass


@contextlib.contextmanager
def tx(write=True):
    if URL:
        c = Cloud()
    else:
        c = sqlite3.connect(FILE, timeout=10, isolation_level=None)
        c.row_factory = sqlite3.Row
    try:
        if write:
            c.execute('BEGIN IMMEDIATE')
        yield c
        if write:
            c.execute('COMMIT')
    except BaseException:
        if c.in_transaction:
            with contextlib.suppress(Exception):
                c.execute('ROLLBACK')
        raise
    finally:
        c.close()


ready = False


def setup():
    global ready
    if ready:
        return
    if not URL and not FILE:
        raise Oops(503, 'Tài khoản chưa mở.')
    with tx(False) as c:
        for t in TABLES:
            c.execute(t)
    ready = True


def now():
    return int(time.time())


def scramble(text, salt=None):
    salt = salt or secrets.token_bytes(16)
    return (salt + hashlib.scrypt(text.encode(), salt=salt, n=2 ** 15, r=8, p=3, maxmem=2 ** 26, dklen=32)).hex()


nobody = None  # băm giả, để tên không tồn tại cũng mất thời gian như tên có thật


def matches(text, stored):
    global nobody
    if not stored:
        stored = nobody = nobody or scramble(secrets.token_hex(16))
    if isinstance(stored, bytes):  # tài khoản thử tạo từ bản đầu
        stored = stored.hex()
    return hmac.compare_digest(scramble(text, bytes.fromhex(stored[:32])), stored)


# ---------- Kiểm tra những gì gửi lên ----------
def get_name(b):
    name = b.get('name')
    name = name.strip().lower() if isinstance(name, str) else ''
    if not re.fullmatch(r'[a-z0-9_]{3,20}', name):
        raise Oops(400, 'Tên đăng nhập dài 3 đến 20 ký tự, chỉ gồm chữ không dấu, số và dấu gạch dưới.', field='name')
    return name


def get_pass(b, name=None):
    """name có giá trị là đang đặt mật khẩu mới, phải xét độ mạnh."""
    p = b.get('pass')
    p = unicodedata.normalize('NFC', p) if isinstance(p, str) else ''  # iPhone và Windows gõ dấu theo hai kiểu khác nhau
    if len(p) > 128:
        raise Oops(400, 'Mật khẩu dài quá, tối đa 128 ký tự.', field='pass')
    if name is not None:
        if len(p) < 8:
            raise Oops(400, 'Mật khẩu cần ít nhất 8 ký tự.', field='pass')
        low = p.lower()
        if low == name or len(set(low)) < 3 or low in ('12345678', '123456789', '1234567890', '87654321', 'password', 'matkhau123', 'qwertyuiop', 'abcd1234'):
            raise Oops(400, 'Mật khẩu này dễ đoán quá, bạn đặt khác đi nhé.', field='pass')
    return p


def get_save(b):
    s = b.get('save')
    text = json.dumps(s, ensure_ascii=False, separators=(',', ':')) if isinstance(s, dict) else ''
    if not text or len(text) > MAX_SAVE:
        raise Oops(400, 'Dữ liệu game gửi lên không đúng.')
    return text


def tidy_code(b):
    c = b.get('code')
    c = re.sub(r'[^A-Z0-9]', '', c.upper()) if isinstance(c, str) else ''
    return c[3:] if len(c) == 11 and c.startswith('THO') else c


def new_code():
    c = ''.join(secrets.choice(ALPHABET) for _ in range(8))
    return c, f'THO-{c[:4]}-{c[4:]}'


def guard(say, *limits):
    """limits = (khoá, số lần được phép). Tính trước một lần rồi mới kiểm tra, để gửi dồn nhiều yêu cầu cùng lúc cũng không lách được."""
    t = now()
    with tx() as c:
        c.execute('DELETE FROM fails WHERE last<?', (t - DAY,))
        for key, free in limits:
            f = c.execute('SELECT n,until FROM fails WHERE name=?', (key,)).fetchone()
            if f and f['until'] > t:
                wait = f['until'] - t
                raise Oops(429, f'{say} Bạn chờ {f"{wait} giây" if wait < 90 else f"{-(-wait // 60)} phút"} rồi thử lại nhé.', wait=wait)
            n = (f['n'] if f else 0) + 1
            c.execute('INSERT OR REPLACE INTO fails VALUES(?,?,?,?)', (key, n, t + min(900, 30 * 2 ** min(9, n - free)) if n >= free else 0, t))


WRONG = 'Sai nhiều lần quá.'


def tries(name, ip):
    guard(WRONG, (f'{name}|{ip}', TRIES_HERE), (name, TRIES_NAME), (ip, TRIES_IP))


def clear(c, name, ip):
    """Đúng rồi thì xoá lần đếm của tên này, và trả lại một lần cho địa chỉ mạng."""
    c.execute('DELETE FROM fails WHERE name IN (?,?)', (name, f'{name}|{ip}'))
    c.execute('UPDATE fails SET n=n-1,until=0 WHERE name=?', (ip,))


def open_session(c, name):
    token, t = secrets.token_urlsafe(32), now()
    c.execute('DELETE FROM sessions WHERE until<?', (t,))
    c.execute('INSERT INTO sessions VALUES(?,?,?)', (hashlib.sha256(token.encode()).hexdigest(), name, t + SESSION))
    return token


def put_aside(c, name, save, at):
    last = c.execute('SELECT save FROM olds WHERE name=? ORDER BY id DESC LIMIT 1', (name,)).fetchone()
    if not last or last['save'] != save:
        c.execute('INSERT INTO olds(name,save,at,kept) VALUES(?,?,?,?)', (name, save, at, now()))
    c.execute('DELETE FROM olds WHERE kept<?', (now() - KEEP_DAYS * DAY,))
    c.execute('DELETE FROM olds WHERE name=? AND id NOT IN (SELECT id FROM olds WHERE name=? ORDER BY id DESC LIMIT ?)', (name, name, KEEP_MAX))


def packed(u):
    return {'name': u['name'], 'rev': u['rev'], 'at': u['at'] * 1000, 'save': json.loads(u['save'])}


def user(c, name):
    return c.execute('SELECT * FROM users WHERE name=?', (name,)).fetchone()


# ---------- Việc chưa cần đăng nhập ----------
def signup(b, ip):
    name = get_name(b)
    pw, save = get_pass(b, name), get_save(b)
    taken = Oops(409, 'Tên này có người dùng rồi, bạn chọn tên khác nhé.', field='name')
    with tx(False) as c:
        if user(c, name):
            raise taken
        if c.execute('SELECT COUNT(*) AS n FROM users').fetchone()['n'] >= MAX_USERS:
            raise Oops(503, 'Game đã đủ số tài khoản, bạn quay lại sau nhé. Bạn vẫn chơi được trên máy này.')
    guard('Chỗ bạn vừa tạo nhiều tài khoản quá.', ('moi:' + ip, NEW_IP))
    raw, code = new_code()
    hp, hc = scramble(pw), scramble(raw)
    with tx() as c:
        try:
            c.execute('INSERT INTO users(name,pass,code,save,rev,at) VALUES(?,?,?,?,1,?)', (name, hp, hc, save, now()))
        except sqlite3.IntegrityError:
            raise taken from None
        return {'name': name, 'rev': 1, 'at': now() * 1000, 'code': code}, open_session(c, name)


def login(b, ip):
    wrong = Oops(403, 'Tên đăng nhập hoặc mật khẩu chưa đúng.', field='pass')
    try:
        name = get_name(b)
    except Oops:
        raise wrong from None
    pw = get_pass(b)
    tries(name, ip)
    with tx(False) as c:
        u = user(c, name)
    if not matches(pw, u and u['pass']):
        raise wrong
    with tx() as c:
        clear(c, name, ip)
        return packed(user(c, name)), open_session(c, name)


def recover(b, ip):
    wrong = Oops(403, 'Tên đăng nhập hoặc mã khôi phục chưa đúng.', field='code')
    name = get_name(b)
    pw, given = get_pass(b, name), tidy_code(b)
    tries('ma:' + name, ip)
    with tx(False) as c:
        u = user(c, name)
    if not matches(given, u and u['code']):
        raise wrong
    raw, code = new_code()
    hp, hc = scramble(pw), scramble(raw)
    with tx() as c:
        # chỉ đổi khi mã cũ còn nguyên, để một mã không dùng được hai lần
        if not c.execute('UPDATE users SET pass=?,code=? WHERE name=? AND code=?', (hp, hc, name, u['code'])).rowcount:
            raise wrong
        c.execute('DELETE FROM sessions WHERE name=?', (name,))  # máy nào đang đăng nhập cũng phải vào lại
        clear(c, name, ip)
        clear(c, 'ma:' + name, ip)
        return {**packed(user(c, name)), 'code': code}, open_session(c, name)


# ---------- Việc cần đăng nhập ----------
def save(name, b, _):
    text, sid = get_save(b), str(b.get('id') or '')[:40]
    with tx() as c:
        u = user(c, name)
        if not u:
            raise Oops(401, 'Bạn cần đăng nhập lại.')
        ids = json.loads(u['ids'])
        if sid in ids:  # gửi lại lần nữa vì chưa nhận được trả lời
            return {'rev': ids[sid], 'at': u['at'] * 1000}
        if b.get('rev') != u['rev']:
            raise Oops(409, 'Máy khác vừa lưu bản mới hơn.')
        if b.get('keep') is True:
            put_aside(c, name, u['save'], u['at'])
        rev, t = u['rev'] + 1, now()
        if sid:
            ids[sid] = rev
        c.execute('UPDATE users SET save=?,rev=?,at=?,ids=? WHERE name=?', (text, rev, t, json.dumps(dict(list(ids.items())[-20:])), name))
        return {'rev': rev, 'at': t * 1000}


def keep(name, b, _):
    """Cất bản trên máy mà người chơi không chọn."""
    text = get_save(b)
    with tx() as c:
        put_aside(c, name, text, now())
    return {}


def olds(name):
    out = []
    with tx(False) as c:
        for o in c.execute('SELECT id,save,at,kept FROM olds WHERE name=? AND kept>=? ORDER BY id DESC', (name, now() - KEEP_DAYS * DAY)):
            s = json.loads(o['save'])
            n = lambda k: s.get(k) if isinstance(s.get(k), int) else 0
            out.append({'id': o['id'], 'at': o['at'] * 1000, 'level': n('level'), 'coin': n('coin'), 'items': len(s['owned']) if isinstance(s.get('owned'), list) else 0})
    return {'list': out}


def old(name, b, _):
    with tx(False) as c:
        o = c.execute('SELECT save FROM olds WHERE name=? AND id=?', (name, b.get('id') if type(b.get('id')) is int else 0)).fetchone()
    if not o:
        raise Oops(404, 'Bản này không còn nữa.')
    return {'save': json.loads(o['save'])}


def prove(name, b, ip):
    """Việc quan trọng thì phải nhập lại mật khẩu."""
    pw = get_pass(b)
    tries(name, ip)
    with tx(False) as c:
        u = user(c, name)
    if not matches(pw, u and u['pass']):
        raise Oops(403, 'Mật khẩu chưa đúng.', field='pass')


def code(name, b, ip):
    """Làm mã khôi phục mới."""
    prove(name, b, ip)
    raw, text = new_code()
    hc = scramble(raw)
    with tx() as c:
        clear(c, name, ip)
        c.execute('UPDATE users SET code=? WHERE name=?', (hc, name))
    return {'code': text}


def erase(name, b, ip):
    """Xoá hẳn tài khoản và mọi bản lưu trên máy chủ."""
    prove(name, b, ip)
    with tx() as c:
        clear(c, name, ip)
        clear(c, 'ma:' + name, ip)
        for table in ('sessions', 'olds', 'users'):
            c.execute(f'DELETE FROM {table} WHERE name=?', (name,))
    return {}


OPEN = {'signup': signup, 'login': login, 'recover': recover}
MINE = {'save': save, 'keep': keep, 'old': old, 'code': code, 'erase': erase}


def no_nan(_):
    raise ValueError('số không hợp lệ')


class handler(BaseHTTPRequestHandler):  # Vercel tìm đúng tên này
    server_version = 'Bunny'
    sys_version = ''

    def log_message(self, *_):
        pass

    def reply(self, status, body, cookie=None):
        body = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        if cookie is not None:
            self.send_header('Set-Cookie', f'{COOKIE}={cookie}; Path=/api; HttpOnly; SameSite=Strict; Max-Age={SESSION if cookie else 0}{"; Secure" if self.scheme() == "https" else ""}')
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(body)

    def scheme(self):
        return self.headers.get('X-Forwarded-Proto', 'http').split(',')[0].strip()

    def ours(self):
        """Chỉ nhận yêu cầu từ chính trang game."""
        origin, host = self.headers.get('Origin'), self.headers.get('X-Forwarded-Host') or self.headers.get('Host')
        return not origin or origin == f'{self.scheme()}://{host}'

    def ip(self):
        """Chỉ dùng để đếm số lần thử trong ngày, đã băm kèm khoá riêng nên không đọc ngược ra địa chỉ được."""
        ip = self.headers.get('X-Forwarded-For', '').split(',')[0].strip() or self.client_address[0]
        return 'ip:' + hmac.new(TOKEN.encode() or b'-', f'{ip} {now() // DAY}'.encode(), 'sha256').hexdigest()[:24]

    def token(self):
        m = re.search(rf'(?:^|;\s*){COOKIE}=([\w-]+)', self.headers.get('Cookie', ''))
        return hashlib.sha256(m[1].encode()).hexdigest() if m else ''

    def who(self):
        with tx(False) as c:
            return c.execute('SELECT u.* FROM sessions s JOIN users u ON u.name=s.name WHERE s.token=? AND s.until>?', (self.token(), now())).fetchone()

    def safely(self, work):
        try:
            if not self.ours():
                raise Oops(403, 'Không nhận yêu cầu từ nơi khác.')
            url = urlsplit(self.path)
            q, what = parse_qs(url.query), url.path.rstrip('/').rsplit('/', 1)[-1]
            work(q.get('what', [''])[0] if what in ('api', 'index', 'index.py') else what, q)
        except Oops as e:
            self.close_connection = self.close_connection or self.command == 'POST'
            self.reply(e.status, e.body)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            self.close_connection = True
        except Exception as e:  # không để lộ chi tiết ra trang web, chỉ ghi tên lỗi vào nhật ký
            print('Loi:', type(e).__name__, str(e) if isinstance(e, RuntimeError) else '', urlsplit(self.path).path, flush=True)
            self.close_connection = True
            self.reply(500, {'error': 'Máy chủ gặp trục trặc, bạn thử lại nhé.'})

    def do_GET(self):
        self.safely(self.get)

    do_HEAD = do_GET

    def do_POST(self):
        self.safely(self.post)

    def get(self, what, q):
        if what not in ('me', 'old'):
            raise Oops(404, 'Không có việc này.')
        setup()
        u = self.who() if self.token() else None
        if what == 'me':
            return self.reply(200, {**packed(u), 'got': json.loads(u['ids']).get(q.get('sent', [''])[0])} if u else {'name': None})
        if not u:
            raise Oops(401, 'Bạn cần đăng nhập lại.')
        self.reply(200, olds(u['name']))

    def post(self, what, _):
        if not self.headers.get('Content-Type', '').startswith('application/json'):
            raise Oops(415, 'Yêu cầu không đúng kiểu.')
        size = self.headers.get('Content-Length') or ''
        if not size.isdigit() or not 0 < int(size) <= MAX_BODY:
            raise Oops(413, 'Dữ liệu gửi lên lớn quá.')
        try:
            b = json.loads(self.rfile.read(int(size)), parse_constant=no_nan)
        except (ValueError, RecursionError):
            b = None
        if not isinstance(b, dict):
            raise Oops(400, 'Dữ liệu gửi lên không đúng.')
        setup()
        if what in OPEN:
            body, token = OPEN[what](b, self.ip())
            return self.reply(200, body, token)
        if what == 'logout':
            with tx() as c:
                c.execute('DELETE FROM sessions WHERE token=?', (self.token(),))
            return self.reply(200, {}, '')
        if what not in MINE:
            raise Oops(404, 'Không có việc này.')
        u = self.who() if self.token() else None
        if not u:
            raise Oops(401, 'Bạn cần đăng nhập lại.')
        self.reply(200, MINE[what](u['name'], b, self.ip()), '' if what == 'erase' else None)
