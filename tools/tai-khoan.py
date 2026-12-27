"""Máy chủ tài khoản CHẠY THỬ, chỉ nghe trên máy này (localhost).

Phần tài khoản dùng chung với trang web, nằm ở api/index.py. File này thêm việc phục vụ game và giữ dữ liệu trong tools/du-lieu-thu/.
Chạy: bấm đúp tools/thu-tai-khoan.cmd. Dừng: đóng cửa sổ đen hoặc Ctrl+C.
Xoá thư mục tools/du-lieu-thu là xoá sạch tài khoản thử.
"""
import argparse
import contextlib
import socket
import sys
import threading
import webbrowser
from http.server import ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / 'api'))
import index as api  # noqa: E402

TYPES = {'.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
         '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
         '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.ogg': 'audio/ogg'}
PORT = 0


class Handler(api.handler):
    protocol_version = 'HTTP/1.1'
    disable_nagle_algorithm = True  # không có dòng này thì mỗi file bị giữ lại một nhịp, trang mở rất chậm

    def scheme(self):
        return 'http'

    def ours(self):
        """Chỉ nhận yêu cầu gửi tới đúng localhost và từ chính trang game."""
        hosts = (f'localhost:{PORT}', f'127.0.0.1:{PORT}')
        origin = self.headers.get('Origin')
        return self.headers.get('Host') in hosts and (not origin or origin in [f'http://{h}' for h in hosts])

    def do_GET(self):
        self.safely(self.get if urlsplit(self.path).path.startswith('/api/') else self.file)

    do_HEAD = do_GET

    def file(self, *_):
        rel = unquote(urlsplit(self.path).path).lstrip('/') or 'index.html'
        path = ROOT / 'khong-co' if '\\' in rel or ':' in rel or '\0' in rel else (ROOT / rel).resolve()
        parts = path.relative_to(ROOT).parts if path.is_relative_to(ROOT) else ('.',)
        hidden = any(p.startswith('.') for p in parts) or parts[:1] and parts[0].lower() in ('tools', 'api')
        found = not hidden and path.suffix.lower() in TYPES and path.is_file()
        body = path.read_bytes() if found else b''
        self.send_response(200 if found else 404)
        self.send_header('Content-Type', TYPES[path.suffix.lower()] if found else 'text/plain')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(body)


class Server(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = False  # Windows cho hai chương trình dùng chung một cổng nếu để True

    def handle_error(self, *_):  # trình duyệt đóng ngang kết nối, không có gì phải lo
        pass


class Server6(Server):
    address_family = socket.AF_INET6


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('port', nargs='?', type=int, default=8140)
    ap.add_argument('--db', type=Path, default=ROOT / 'tools' / 'du-lieu-thu' / 'tai-khoan.db')
    ap.add_argument('--no-open', action='store_true')
    a = ap.parse_args()
    PORT, api.FILE = a.port, a.db
    a.db.parent.mkdir(parents=True, exist_ok=True)
    try:
        srv = Server(('127.0.0.1', PORT), Handler)
        with contextlib.suppress(OSError):  # Windows thử ::1 trước khi thử 127.0.0.1, không nghe cả hai thì mở trang rất chậm
            threading.Thread(target=Server6(('::1', PORT), Handler).serve_forever, daemon=True).start()
    except OSError:
        print(f'Cong {PORT} dang ban. Co the ban thu nay da mo san: http://localhost:{PORT}')
        raise SystemExit(1)
    api.setup()
    print(f'\n  BUNNY BLIND BAG - BAN THU TAI KHOAN\n\n  Mo o hai trinh duyet khac nhau:  http://localhost:{PORT}\n  De cua so nay mo trong luc thu. Dong lai la dung.\n', flush=True)
    if not a.no_open:
        webbrowser.open(f'http://localhost:{PORT}')
    with contextlib.suppress(KeyboardInterrupt):
        srv.serve_forever()
