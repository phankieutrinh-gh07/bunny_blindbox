/* Tài khoản: đăng ký, đăng nhập và giữ cho mọi máy cùng một bản lưu.
   Phần máy chủ là api/index.py. Trang web chưa nối kho dữ liệu, hoặc mở index.html thẳng từ máy, thì không hiện nút nào và game chạy như cũ.

   Bản lưu trong máy (localStorage) vẫn là chính, nên mất mạng vẫn chơi được. Máy chủ giữ một bản và số lần lưu (rev).
   Ở máy, bo-oi.acc.v1 ghi { name, rev, base, look, sent }:
     base, look  xu đồ và dáng vẻ lúc khớp với máy chủ lần gần nhất, để biết từ đó máy này có gì mới không
     sent        lần gửi chưa nhận được trả lời, để lần sau hỏi lại xem máy chủ đã nhận chưa
   Chỉ khi hai máy cùng có xu, đồ mới khác nhau thì mới hỏi người chơi. */
(() => {
  const HERE = isSecureContext && location.protocol !== 'file:';
  const $ = id => document.getElementById(id), KEY = 'bo-oi.acc.v1', EVERY = 20000, N = BO.NAME;
  const btn = $('accBtn'), setBtn = $('accSet'), sheet = $('sheet'), G = BO.game.fsm;
  const sfx = n => BO.audio.sfx(n), clean = BO.store.clean;

  let status = 'wait';                 // wait, ok, offline, out (hết phiên đăng nhập), ask (chưa chọn bản nào)
  let busy = false, later = false, savedAt = 0, lastUp = 0, choice = null;

  /* ---------- Sổ ghi ở máy ---------- */
  const read = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return typeof a?.name === 'string' ? a : null; } catch { return null; } };
  const write = a => { try { a ? localStorage.setItem(KEY, JSON.stringify(a)) : localStorage.removeItem(KEY); } catch { /* bị chặn lưu trữ: bootstrap đã tắt phần này */ } draw(); };
  const pairs = o => Object.entries(o).filter(e => e[1]).sort();
  const prog = s => JSON.stringify([s.level, s.exp, s.coin, s.gem, [...s.owned].sort(), [...s.furni].sort(), pairs(s.pantry), pairs(s.dishes), pairs(s.bests)]);
  const look = s => JSON.stringify([prog(s), pairs(s.worn), s.hair, s.hairColor, s.decor, s.quests, s.sick, s.pity]);
  const changed = a => look(BO.state) !== a.look;
  const match = (r, more) => write({ name: r.name, rev: r.rev, base: prog(BO.state), look: look(BO.state), sent: null, ...more });

  async function api(path, body) {
    try {
      const r = await fetch('api/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true } : { cache: 'no-store' });
      return { ...await r.json(), ok: r.ok, http: r.status };
    } catch { return { ok: false, http: 0, error: 'Không nối được máy chủ, bạn thử lại sau nhé.' }; }
  }

  /* ---------- Lưu lên và lấy về ---------- */
  /* Lúc đổi cả bản lưu mà không cắt ngang việc đang làm */
  const calm = () => !document.hidden && !BO.store.away && !BO.ui.busy() && (G.is('menu') || G.is('play') && !BO.decor.active && BO.pet.fsm.is('idle', 'sleep'));

  /* Bản trên máy chủ có món mà trang này chưa biết: trang đang mở là bản cũ, tải lại để khỏi làm mất món đó */
  function stale(raw) {
    const s = clean(raw), miss = ['owned', 'furni'].some(k => Array.isArray(raw[k]) && raw[k].some(id => !s[k].includes(id)));
    if (!miss) sessionStorage.removeItem(KEY);
    if (!miss || sessionStorage.getItem(KEY)) return false;
    sessionStorage.setItem(KEY, '1'); location.reload(); return true;
  }
  function use(save) {
    const { room, settings } = BO.state;      // phòng đang đứng và âm lượng là của riêng từng máy
    BO.store.load({ ...save, room, settings }); BO.store.save();
    if (G.is('menu')) BO.pet.reset();
    BO.ui.redraw();
  }
  function adopt(r) {
    if (stale(r.save)) return false;
    use(r.save); match(r); savedAt = r.at; lastUp = Date.now(); status = 'ok'; draw(); return true;
  }

  async function push(more = {}) {
    const a = read();
    if (!a || a.base === null || busy || BO.store.away || status === 'out') return;
    if (a.sent) return pull();                // lần gửi trước chưa rõ kết quả, hỏi lại đã
    if (more.keep) a.keep = true;             // cất bản cũ trên máy chủ trước khi ghi đè, mất mạng thì nhớ tới lần sau
    const s = BO.state, id = crypto.randomUUID(), base = prog(s), now = look(s);
    a.sent = { id, base, look: now }; write(a);
    busy = true; lastUp = Date.now();
    const r = await api('save', { rev: a.rev, save: s, id, keep: a.keep === true });
    busy = false;
    const b = read(); if (b?.name !== a.name) return;
    if (r.ok) { write({ name: a.name, rev: r.rev, base, look: now, sent: null }); savedAt = r.at; status = 'ok'; }
    else if (r.http === 409) return pull();
    else status = r.http === 401 ? 'out' : 'offline';
    draw();
  }

  async function pull() {
    let a = read();
    if (!a || busy || BO.store.away) return;
    busy = true;
    const r = await api('me?sent=' + (a.sent?.id || ''));
    busy = false; a = read(); if (!a) return;
    if (!r.ok) { status = 'offline'; return draw(); }
    if (r.name !== a.name) { status = 'out'; return draw(); }
    if (a.sent) { if (r.got) Object.assign(a, { rev: r.got, base: a.sent.base, look: a.sent.look, keep: false }); a.sent = null; write(a); }
    savedAt = r.at;
    if (r.rev === a.rev && a.base !== null) { status = 'ok'; lastUp ||= Date.now(); draw(); return changed(a) ? push() : undefined; }
    // Máy khác đã lưu bản mới hơn
    const mine = prog(BO.state), theirs = prog(clean(r.save));
    if (a.base !== null && theirs === a.base && mine !== a.base) { a.rev = r.rev; write(a); return push(); }      // bên kia không có xu, đồ gì mới
    if (!calm()) { later = true; return; }
    if (mine === a.base || mine === theirs) { if (adopt(r) && mine !== theirs) BO.ui.toast('Đã lấy bản mới nhất từ tài khoản'); return; }
    ask(r);
  }

  /* ---------- Bảng ---------- */
  const page = (...a) => { BO.ui.sheet(...a); sheetBody.scrollTop = 0; };      // chuyển từ bảng này sang bảng khác thì xem từ đầu
  const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const when = at => { const d = new Date(at), day = n => new Date(Date.now() - n * 864e5).toDateString(), h = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }); return `${d.toDateString() === day(0) ? 'hôm nay' : d.toDateString() === day(1) ? 'hôm qua' : d.toLocaleDateString('vi-VN')}, ${h}`; };
  const num = n => n.toLocaleString('vi-VN');
  const card = (name, s, at, attr, label) => `<div class="save"><div><b>${name}</b><small>Cấp ${s.level}, ${num(s.coin)} xu, ${s.items ?? s.owned.length} món đồ${at ? `<br>Lưu ${when(at)}` : ''}</small></div><button type="button" class="btn" ${attr}>${label}</button></div>`;
  const field = (id, label, attrs, hint = '') => `<label for="acc-${id}">${label}</label><div class="fld"><input id="acc-${id}" name="${id}" ${attrs} aria-describedby="acc-${id}-e">${/password/.test(attrs) ? '<button type="button" data-eye aria-pressed="false">Hiện</button>' : ''}</div><small id="acc-${id}-e" data-hint="${hint}">${hint}</small>`;
  const nameBox = hint => field('name', 'Tên đăng nhập', 'type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="20" required', hint);
  const NAME = nameBox(), nameNew = nameBox('Dùng biệt danh, đừng ghi tên thật hay số điện thoại');
  const PASS = field('pass', 'Mật khẩu', 'type="password" autocomplete="current-password" maxlength="128" required');
  const passNew = label => field('pass', label, 'type="password" autocomplete="new-password" maxlength="128" required', 'Từ 8 ký tự, đừng dùng lại mật khẩu của nơi khác');

  /* form gửi đi: khoá nút trong lúc chờ, lỗi thì ghi ngay dưới ô bị sai */
  function form(title, html, path, extra, done) {
    page(title, `<form class="acc" novalidate>${html}<p class="bad" role="alert" hidden></p></form>`, root => {
      const f = root.firstElementChild, go = f.querySelector('[type=submit]'), all = f.querySelector('.bad');
      const mark = (i, text) => { const e = i && $(i.id + '-e'); if (!e) return false; e.textContent = text || e.dataset.hint; e.classList.toggle('bad', !!text); i.setAttribute('aria-invalid', !!text); return true; };
      f.oninput = e => { mark(e.target); all.hidden = true; };
      f.querySelectorAll('[data-eye]').forEach(b => b.onclick = () => { const i = b.previousElementSibling, on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.textContent = on ? 'Ẩn' : 'Hiện'; b.setAttribute('aria-pressed', on); });
      f.querySelectorAll('[data-to]').forEach(b => b.onclick = () => { sfx('click'); views[b.dataset.to](); });
      f.onsubmit = async e => {
        e.preventDefault();
        const inputs = [...f.querySelectorAll('input')], empty = inputs.find(i => !i.value.trim());
        inputs.forEach(i => mark(i));
        if (empty) { mark(empty, 'Bạn chưa điền ô này'); return empty.focus(); }
        go.disabled = true;
        const r = await api(path, { ...Object.fromEntries(inputs.map(i => [i.name, i.value])), ...extra?.() });
        go.disabled = false;
        if (r.ok) { sfx('coin'); return done(r); }
        if (!f.isConnected) return BO.ui.toast(r.error);
        sfx('no');
        const bad = f.querySelector(`[name="${r.field}"]`);
        if (mark(bad, r.error)) bad.focus(); else { all.textContent = r.error; all.hidden = false; }
      };
    });
  }

  function showCode(r, text, then) {
    page('Cất mã này nhé', `<div class="acc"><p>${text}</p><div class="code" translate="no">${esc(r.code)}</div>
      <div class="row tight"><button type="button" class="btn" data-copy>Chép mã</button><button type="button" class="btn" data-img>Lưu thành ảnh</button></div>
      <div class="row tight"><button type="button" class="btn plain" data-ok>Mình đã cất rồi</button></div></div>`, root => {
      const on = (k, fn) => root.querySelector(`[data-${k}]`).onclick = fn;
      on('copy', async e => { try { await navigator.clipboard.writeText(r.code); e.target.textContent = 'Đã chép'; } catch { getSelection().selectAllChildren(root.querySelector('.code')); e.target.textContent = 'Bấm giữ mã để chép'; } });
      on('img', () => picture(r));
      on('ok', () => { BO.ui.closeSheet(); then?.(); });
    });
  }
  function picture({ name, code }) {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 900; c.height = 520;
    g.fillStyle = '#FFDCDE'; g.fillRect(0, 0, 900, 520); g.fillStyle = '#FFFBF0'; g.strokeStyle = '#97666E'; g.lineWidth = 6; g.beginPath(); g.roundRect(40, 40, 820, 440, 44); g.fill(); g.stroke();
    g.fillStyle = '#5A343D'; g.textAlign = 'center';
    const line = (t, y, f) => { g.font = `${f}px ${getComputedStyle(document.body).fontFamily}`; g.fillText(t, 450, y); };
    line('Mã khôi phục Bunny Blind Bag', 130, '700 38'); line(`Tên đăng nhập: ${name}`, 200, '600 32'); line(code, 310, '800 72'); line('Đừng gửi mã này cho ai nhé', 410, '600 30');
    const a = document.createElement('a'); a.download = 'ma-khoi-phuc-bunny.png'; a.href = c.toDataURL('image/png'); a.click();
  }

  /* Vừa đăng nhập: máy này chưa chơi gì thì lấy luôn bản trong tài khoản, đã chơi rồi thì hỏi */
  function enter(r) {
    const a = read(); status = 'ok'; savedAt = r.at;
    if (a?.name === r.name && a.base !== null) { BO.ui.closeSheet(); BO.ui.toast(`Chào ${r.name}`); return pull(); }
    const mine = prog(BO.state);
    write({ name: r.name, rev: r.rev, base: null, look: null, sent: null });
    if (mine === prog(BO.store.fresh()) || mine === prog(clean(r.save))) { BO.ui.closeSheet(); if (adopt(r)) BO.ui.toast(`Chào ${r.name}, ${N} của bạn đây`); }
    else ask(r);
  }

  /* Hai bản khác nhau: người chơi chọn, bản kia được cất lại trên máy chủ */
  function ask(r) {
    choice = r; status = 'ask'; draw();
    page('Chơi tiếp bản nào?', `<div class="acc"><p>Máy này và tài khoản đang có hai ${N} khác nhau. Bạn chọn một bản để chơi tiếp.</p>
      ${card('Trong tài khoản', clean(r.save), r.at, 'data-pick="cloud"', 'Chọn')}${card('Trên máy này', BO.state, BO.state.lastSeen, 'data-pick="here"', 'Chọn')}
      <p class="note">Bản không chọn được cất trong tài khoản 30 ngày, đổi ý thì lấy lại được.</p><p class="bad" role="alert" hidden></p></div>`, root => {
      const all = root.querySelectorAll('[data-pick]'), bad = root.querySelector('.bad');
      all.forEach(b => b.onclick = async () => {
        all.forEach(x => x.disabled = true);
        if (b.dataset.pick === 'cloud') {
          const k = await api('keep', { save: BO.state });
          if (!k.ok) { bad.textContent = k.error; bad.hidden = false; return all.forEach(x => x.disabled = false); }
          choice = null; adopt(r); BO.ui.closeSheet();
        } else {
          choice = null; status = 'ok'; write({ name: r.name, rev: r.rev, base: prog(clean(r.save)), look: '', sent: null });
          BO.ui.closeSheet(); await push({ keep: true });
        }
        sfx('level'); BO.ui.toast(status === 'ok' ? 'Xong, từ giờ chơi tiếp bản này' : 'Đã chọn, có mạng game sẽ lưu tiếp');
      });
    });
  }
  sheet.addEventListener('close', () => { if (!choice || sheet.open) return; choice = null; BO.ui.toast('Chưa chọn bản nào nên xu và đồ mới chưa được lưu vào tài khoản'); });

  const SAY = {
    wait: () => 'Đang kiểm tra',
    ok: () => `Đã lưu ${when(savedAt)}. ${N} ở mọi máy đều giống nhau.`,
    offline: () => 'Chưa nối được máy chủ. Bạn vẫn chơi được, có mạng game sẽ tự lưu.',
    out: () => 'Phiên đăng nhập đã hết. Bạn đăng nhập lại để lưu tiếp nhé.',
    ask: () => 'Bạn chưa chọn chơi tiếp bản nào, nên xu và đồ mới chưa được lưu.',
  };
  const views = {
    signup: () => form('Tạo tài khoản', `<p>Để chơi tiếp trên máy khác và không mất xu, đồ của ${N}.</p>${nameNew}${passNew('Mật khẩu')}<button type="submit" class="btn go">Tạo tài khoản</button><div class="row tight"><button type="button" class="btn plain" data-to="login">Mình có tài khoản rồi</button><button type="button" class="btn plain" data-to="about">Game giữ gì?</button></div>`,
      'signup', () => ({ save: BO.state }), r => { match(r); status = 'ok'; savedAt = r.at; draw(); showCode(r, 'Nếu quên mật khẩu, bạn cần mã này để lấy lại tài khoản. Game không giữ email hay số điện thoại nên không gửi lại được.'); }),
    login: () => form('Đăng nhập', `${NAME}${PASS}<button type="submit" class="btn go">Đăng nhập</button><div class="row tight"><button type="button" class="btn plain" data-to="recover">Quên mật khẩu</button><button type="button" class="btn plain" data-to="signup">Tạo tài khoản</button></div>`, 'login', null, enter),
    recover: () => form('Quên mật khẩu', `<p>Nhập mã khôi phục bạn đã cất lúc tạo tài khoản, rồi đặt mật khẩu mới.</p>${NAME}${field('code', 'Mã khôi phục', 'type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="THO-XXXX-XXXX" maxlength="20" required')}${passNew('Mật khẩu mới')}<button type="submit" class="btn go">Đổi mật khẩu</button><div class="row tight"><button type="button" class="btn plain" data-to="login">Quay lại</button></div>`,
      'recover', null, r => showCode(r, 'Đã đổi mật khẩu. Mã cũ không dùng được nữa, bạn cất mã mới này nhé.', () => enter(r))),
    code: () => form('Mã khôi phục mới', `<p>Nhập mật khẩu để lấy mã mới. Mã cũ sẽ không dùng được nữa.</p>${PASS}<button type="submit" class="btn go">Lấy mã mới</button><div class="row tight"><button type="button" class="btn plain" data-to="me">Quay lại</button></div>`,
      'code', null, r => showCode({ ...r, name: read()?.name }, 'Mã cũ không dùng được nữa, bạn cất mã mới này nhé.')),
    me() {
      const a = read(); if (!a) return views.login();
      const out = status === 'out', main = out ? ['login', 'Đăng nhập lại'] : status === 'ask' ? ['ask', 'Chọn bản'] : ['olds', 'Bản đã cất'];
      page('Tài khoản', `<div class="acc me"><p class="who">${BO.assets.html('heart')}<b translate="no">${esc(a.name)}</b></p><p>${SAY[status]()}</p>
        <div class="row tight"><button type="button" class="btn" data-do="${main[0]}">${main[1]}</button>${out ? '' : '<button type="button" class="btn plain" data-do="code">Mã khôi phục mới</button>'}</div>
        <div class="row tight"><button type="button" class="btn plain" data-do="${out ? 'forget' : 'leave'}">${out ? 'Thôi dùng tài khoản này' : 'Đăng xuất'}</button>${out ? '' : '<button type="button" class="btn plain" data-do="erase">Xoá tài khoản</button>'}</div>
        <div class="row tight"><button type="button" class="link" data-do="about">Game giữ gì của mình?</button></div></div>`, root =>
        root.querySelectorAll('[data-do]').forEach(b => b.onclick = () => { sfx('click'); views[b.dataset.do](b); }));
    },
    erase: () => form('Xoá tài khoản?', `<p>Tài khoản, mọi bản đã cất và mã khôi phục sẽ bị xoá hẳn, không lấy lại được. ${N} trên máy này vẫn còn, các máy khác sẽ bị đăng xuất.</p>${PASS}<button type="submit" class="btn danger go">Xoá hẳn tài khoản</button><div class="row tight"><button type="button" class="btn plain" data-to="me">Giữ lại</button></div>`,
      'erase', null, () => { write(null); BO.ui.closeSheet(); BO.ui.toast('Đã xoá tài khoản. Xu và đồ trên máy này vẫn còn'); }),
    about: () => page('Game giữ gì của bạn?', `<div class="acc about"><p>Máy chủ giữ tên đăng nhập và bản lưu của ${N}: cấp, xu, đồ, phòng. Mật khẩu và mã khôi phục được băm trước khi cất, nên chủ game cũng không đọc được.</p>
      <p>Game không hỏi email, số điện thoại, tên thật hay ngày sinh, không có quảng cáo và không bán dữ liệu cho ai.</p>
      <p>Để chặn người dò mật khẩu, game đếm số lần thử trong ngày theo mã rút gọn của địa chỉ mạng, không lưu địa chỉ đó.</p>
      <p>Muốn xoá hết thì vào Tài khoản, chọn Xoá tài khoản.</p><div class="row tight"><button type="button" class="btn" data-back>Quay lại</button></div></div>`, root => root.querySelector('[data-back]').onclick = () => { sfx('click'); read() ? views.me() : views.signup(); }),
    async ask() { const r = await api('me'); if (r.name) ask(r); else { status = r.ok ? 'out' : 'offline'; draw(); views.me(); } },
    async olds() {
      const r = await api('old'), list = r.list || [];
      page('Bản đã cất', `<div class="acc">${r.ok ? list.length ? `<p>Chọn bản muốn chơi lại. Bản đang chơi sẽ được cất vào đây.</p>${list.map(o => card(`Lưu ${when(o.at)}`, o, 0, `data-id="${o.id}"`, 'Lấy lại')).join('')}` : '<p>Chưa có bản nào. Khi bạn chọn giữa hai bản hoặc chơi lại từ đầu, bản còn lại sẽ được cất ở đây 30 ngày.</p>' : `<p class="bad">${r.error}</p>`}<div class="row tight"><button type="button" class="btn plain" data-back>Quay lại</button></div></div>`, root => {
        root.querySelector('[data-back]').onclick = () => { sfx('click'); views.me(); };
        root.querySelectorAll('[data-id]').forEach(b => b.onclick = async () => {
          b.disabled = true;
          const o = await api('old', { id: +b.dataset.id });
          if (!o.ok) { b.disabled = false; return BO.ui.toast(o.error); }
          use({ ...o.save, lastSeen: Date.now() }); BO.ui.closeSheet(); await push({ keep: true });
          sfx('level'); BO.ui.toast(status === 'ok' ? 'Đã lấy lại bản này' : 'Đã lấy lại, có mạng game sẽ lưu tiếp');
        });
      });
    },
    /* Đăng xuất: lưu cho chắc rồi mới dọn máy, để người sau dùng chung máy không đụng vào đồ của mình */
    async leave(b) {
      if (status === 'ask') { BO.ui.toast('Bạn chọn một bản trước rồi hãy đăng xuất'); return views.ask(); }
      b.disabled = true; BO.store.save(); await push();
      const a = read();
      if (!a || status !== 'ok' || a.sent || changed(a)) { b.disabled = false; return BO.ui.toast('Chưa lưu được lên tài khoản, có mạng rồi hãy đăng xuất để khỏi mất đồ'); }
      if (!(await api('logout', {})).ok) { b.disabled = false; return BO.ui.toast('Chưa đăng xuất được, bạn thử lại nhé'); }
      write(null); BO.store.reset(true); BO.ui.redraw(); BO.ui.closeSheet(); BO.ui.toast(`Đã đăng xuất. ${N} của bạn vẫn nằm trong tài khoản`);
    },
    forget() { write(null); BO.ui.closeSheet(); BO.ui.toast('Đã bỏ tài khoản khỏi máy này, xu và đồ trên máy vẫn còn'); },
  };

  /* ---------- Nút và nhịp chạy ---------- */
  function draw() {
    const a = read();
    btn.textContent = a ? a.name : 'Đăng nhập'; btn.setAttribute('aria-label', a ? `Tài khoản ${a.name}` : 'Đăng nhập');
    btn.classList.toggle('warn', !!a && (status === 'out' || status === 'ask'));
  }
  const open = () => { BO.audio.unlock(); sfx('click'); read() ? views.me() : views.login(); };
  btn.onclick = open; setBtn.onclick = () => { BO.ui.closeMenu(); open(); };

  /* Chơi được kha khá mà chưa có tài khoản thì nhắc nhẹ, ba ngày một lần */
  function nudge() {
    if (read() || !G.is('play') || !calm() || BO.state.level < 3 && BO.state.owned.length < 8) return;
    if (Date.now() - localStorage.getItem(KEY + '.nhac') < 2592e5) return;
    try { localStorage.setItem(KEY + '.nhac', Date.now()); } catch { return; }
    BO.ui.pop({ icon: 'heart', title: `Giữ đồ cho ${N}`, text: 'Tạo tài khoản để không mất xu và đồ', act: views.signup });
  }
  function beat() {
    const a = read();
    if (!a) return nudge();
    if (document.hidden || BO.store.away || busy || status === 'ask') return;
    if (later) { if (calm()) { later = false; pull(); } return; }
    if (Date.now() - lastUp < EVERY) return;
    if (status === 'offline') { lastUp = Date.now(); pull(); } else if (changed(a)) push();
  }
  /* Rời trang hoặc chuyển cửa sổ thì lưu ngay, quay lại thì xem máy khác có gì mới */
  const leaving = () => { const a = read(); if (a && !later && !BO.store.away && status === 'ok' && (changed(a) || Date.now() - lastUp > 3e5)) { BO.store.save(); push(); } };
  const back = () => { if (read() && status !== 'ask') pull(); };

  BO.account = { get name() { return read()?.name || ''; }, open, views, push, pull, get status() { return status; } };
  if (HERE && BO.store.persistent) (async () => {
    const r = await api('me');
    if (!read() && !r.ok) return;             // không có máy chủ tài khoản thì game chạy như cũ
    btn.hidden = setBtn.hidden = false; draw();
    if (read()) await pull();
    setInterval(beat, 1000);
    addEventListener('blur', leaving); addEventListener('pagehide', leaving); addEventListener('focus', back);
    document.addEventListener('visibilitychange', () => document.hidden ? leaving() : back());
    addEventListener('storage', e => { if (e.key === KEY) draw(); });
    BO.on('reset', () => push({ keep: true }));
  })();
})();
