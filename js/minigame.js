/* Khung chung của mini-game (canvas, điểm, tạm dừng, phát thưởng, máy chọn game) và game "Hứng kẹo".
   Thêm game mới: BO.mini.add({ id, name, icon, tip, about, coin, start, update, ... }), xem game-hens.js, game-blocks.js và game-race.js. */
(() => {
  const $ = id => document.getElementById(id);
  const box = $('mini'), cv = $('miniCanvas'), g = cv.getContext('2d'), end = $('miniEnd'), rest = $('miniPaused'), pad = $('pad');
  const GAMES = {}, held = new Set();
  let game = null, running = false, paused = false, score = 0, info = '', last = null;

  function size() {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    M.W = r.width; M.H = r.height; M.top = $('miniTop').getBoundingClientRect().bottom - r.top;
    cv.width = M.W * d; cv.height = M.H * d; g.setTransform(d, 0, 0, d, 0, 0);
    game?.size?.();
  }
  function pause(on) {
    if (on && !running) return;
    paused = on; rest.hidden = !on; held.clear();
    if (on) $('pauseGo').focus({ preventScroll: true });
  }

  const M = BO.mini = {
    games: GAMES, g, held, W: 0, H: 0, top: 0, pad,
    add(def) { GAMES[def.id] = def; },
    get running() { return running; }, get paused() { return paused; }, get score() { return score; }, get id() { return game?.id; },
    start(id = game?.id || 'candy') {
      game = GAMES[id]; box.hidden = false; box.dataset.game = id; box.setAttribute('aria-label', 'Mini-game ' + game.name);
      end.hidden = true; pad.hidden = !game.pad; paused = false; rest.hidden = true; held.clear(); last = null; info = null; score = 0;
      const tip = $('miniTip'); tip.textContent = game.tip; tip.style.animation = 'none'; void tip.offsetWidth; tip.style.animation = '';
      size(); running = true; game.start(); M.point(0);
    },
    stop() { running = paused = false; box.hidden = true; },
    update(dt) { if (running && !paused) game.update(dt); },
    point(n) { score = Math.max(0, score + n); $('miniScore').textContent = score; },
    info(html) { if (info !== html) { info = html; $('miniInfo').innerHTML = html; } },
    /* Vẽ một ảnh: s là tên trong BO.ART hoặc ảnh ghép của BO.petSprite. w là bề rộng, a là góc xoay */
    draw(s, x, y, w, a = 0, alpha = 1) {
      if (typeof s === 'string') s = BO.assets.image(s);
      if (!(s.ready ?? (s.img.complete && s.img.naturalWidth))) return;
      g.save(); g.globalAlpha = alpha; g.translate(x, y); if (a) g.rotate(a);
      g.drawImage(s.img, -w / 2, -w * s.h / s.w / 2, w, w * s.h / s.w); g.restore();
    },
    word(str, x, y, size, fill = '#FFFBF2', align = 'center') {
      g.font = `800 ${size}px "Baloo 2","Segoe UI",sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.lineWidth = Math.max(4, size * .2); g.strokeStyle = BO.INK; g.strokeText(str, x, y); g.fillStyle = fill; g.fillText(str, x, y);
    },
    pop(str, x, y, cls = 'fun') { const r = cv.getBoundingClientRect(); BO.fx.text(str, r.left + x, r.top + y, cls); },
    over: finish,
  };

  function finish() {
    if (!running) return;
    running = false; held.clear();
    const s = BO.state, best = s.bests[game.id] || 0, record = score > best, coin = game.coin(score), exp = 10 + Math.min(60, Math.round(coin / 3));
    s.bests[game.id] = Math.max(best, score);
    BO.eco.earn(coin); BO.eco.stat('fun', Math.min(35, 8 + Math.round(coin / 3))); BO.eco.stat('energy', -6); BO.eco.exp(exp); BO.eco.quest('mini');
    BO.audio.sfx('coin'); BO.store.save();
    $('miniResult').textContent = `${score} điểm`;
    $('miniReward').textContent = `Nhận ${coin} xu và ${exp} EXP. ${record ? 'Kỷ lục mới!' : `Kỷ lục: ${s.bests[game.id]} điểm.`}`;
    end.hidden = false; $('miniAgain').focus({ preventScroll: true });
  }

  /* ---------- Điều khiển: chuột, cảm ứng, bàn phím, nút trên màn hình ---------- */
  const at = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, touch: e.pointerType !== 'mouse', t: e.timeStamp }; };
  const live = () => running && !paused;
  cv.addEventListener('pointerdown', e => {
    if (!live() || last) return;
    try { cv.setPointerCapture(e.pointerId); } catch { /* con trỏ đã nhả */ }
    const p = at(e); last = { id: e.pointerId, x: p.x, y: p.y }; game.down?.(p);
  });
  cv.addEventListener('pointermove', e => {
    if (!live()) return;
    const p = at(e), drag = last?.id === e.pointerId;
    if (last && !drag) return;
    p.drag = drag; p.dx = drag ? p.x - last.x : 0; p.dy = drag ? p.y - last.y : 0;
    if (drag) { last.x = p.x; last.y = p.y; }
    game.move?.(p);
  });
  const up = e => { if (last?.id !== e.pointerId) return; last = null; if (live() && e.type === 'pointerup') game.up?.(at(e)); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

  const ALIAS = { a: 'ArrowLeft', d: 'ArrowRight', w: 'ArrowUp', s: 'ArrowDown', x: 'ArrowUp', ' ': 'Space' };
  const press = k => { if (live() && !held.has(k)) { held.add(k); game.key?.(k); } };
  addEventListener('keydown', e => {
    if (!running || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === 'Escape' || k === 'p') { e.preventDefault(); return pause(!paused); }
    const key = ALIAS[k] || k;
    if (paused || !(key.startsWith('Arrow') || key === 'Space')) return;
    e.preventDefault(); press(key);
  });
  addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; held.delete(ALIAS[k] || k); });
  addEventListener('blur', () => held.clear());
  pad.querySelectorAll('[data-key]').forEach(b => {
    const off = () => held.delete(b.dataset.key);
    b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* đã nhả */ } press(b.dataset.key); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, off);
    b.addEventListener('click', e => { if (e.detail === 0) { press(b.dataset.key); off(); } });
    b.addEventListener('contextmenu', e => e.preventDefault());
  });
  addEventListener('resize', () => { if (!box.hidden) size(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });

  const leave = () => BO.game.fsm.go('play');
  $('miniPause').onclick = () => pause(!paused);
  $('pauseGo').onclick = () => pause(false);
  $('miniQuit').onclick = $('pauseQuit').onclick = () => { rest.hidden = true; paused = false; running && score ? finish() : leave(); };      // thoát giữa chừng vẫn nhận thưởng
  $('miniHome').onclick = leave;
  $('miniBag').onclick = () => { BO.game.fsm.go('play', false); BO.gacha.open(); };
  $('miniAgain').onclick = () => { const no = BO.game.noMini(); if (no) { BO.game.fsm.go('play', false); BO.pet.say(no, 3600); } else M.start(); };

  /* ---------- Máy chọn game ---------- */
  M.menu = () => BO.ui.sheet('Máy chơi game', `${Object.values(GAMES).map(m => `
      <div class="deal"><span class="pic">${BO.assets.html(m.icon)}</span><span class="grow"><strong>${m.name}</strong><small>${m.about}</small><small>Kỷ lục: <b>${BO.state.bests[m.id] || 0}</b> điểm</small></span><button type="button" class="btn" data-play="${m.id}">Chơi</button></div>`).join('')}
      <p class="note">Mỗi ván tốn 6 Năng lượng. Xu kiếm được dùng để đi chợ, mua thuốc và mở hộp mù.</p>`, root => {
    root.querySelectorAll('[data-play]').forEach(b => b.onclick = () => { BO.audio.unlock(); BO.ui.closeSheet(); BO.game.startMini(b.dataset.play); });
  });

  /* ==================== Hứng kẹo: 30 giây ==================== */
  const TREATS = ['candy', 'strawberry', 'donut', 'cake'], DUR = 30;
  const pool = Array.from({ length: 16 }, () => ({ on: false, id: '', x: 0, y: 0, v: 0, a: 0, s: 0 }));
  let x = 0, tx = 0, left = 0, spawn = 0, stun = 0, petImg = null;
  M.add({
    id: 'candy', name: 'Hứng kẹo', icon: 'candy',
    about: `30 giây hứng kẹo vào giỏ, mỗi điểm ${BO.CONFIG.miniCoin} xu`,
    tip: 'Rê ngón tay, chuột hoặc phím ← → để hứng kẹo. Né hạt gai tím!',
    coin: s => s * BO.CONFIG.miniCoin,
    start() {
      TREATS.concat('burr', 'basket').forEach(BO.assets.image);
      petImg = BO.petSprite(BO.state);
      pool.forEach(p => p.on = false);
      x = tx = M.W / 2; left = DUR; spawn = 0; stun = 0;
    },
    move(p) { tx = BO.clamp(p.x, 30, M.W - 30); },
    down(p) { this.move(p); },
    update(dt) {
      const { W, H } = M, unit = Math.min(W * .3, H * .24, 150), py = H - unit * .62, by = py - unit * .62;
      left -= dt; stun = Math.max(0, stun - dt); spawn -= dt;
      if (left <= 0) return finish();
      const keys = (held.has('ArrowRight') ? 1 : 0) - (held.has('ArrowLeft') ? 1 : 0);
      if (keys) tx = BO.clamp(tx + keys * W * 1.1 * dt, unit * .4, W - unit * .4);
      x += (tx - x) * Math.min(1, dt * (stun ? 2 : 14));
      if (spawn <= 0) {
        const p = pool.find(p => !p.on);
        if (p) Object.assign(p, { on: true, id: Math.random() < .22 ? 'burr' : BO.pick(TREATS), x: unit * .4 + Math.random() * (W - unit * .8), y: -40, v: H * (.34 + (DUR - left) * .009), a: 0, s: (Math.random() - .5) * 3 });
        spawn = .75 - (DUR - left) * .013;
      }
      for (const p of pool) {
        if (!p.on) continue;
        p.y += p.v * dt; p.a += p.s * dt;
        if (Math.abs(p.x - x) < unit * .52 && Math.abs(p.y - by) < unit * .24) {
          const bad = p.id === 'burr'; p.on = false;
          M.point(bad ? -2 : 1); if (bad) stun = .6;
          BO.audio.sfx(bad ? 'ouch' : 'pop'); M.pop(bad ? '-2' : '+1', p.x, by - 20, bad ? 'bad' : 'fun');
        } else if (p.y > H + 50) p.on = false;
      }
      M.info(`Còn <b>${Math.ceil(left)}</b> giây`);
      g.clearRect(0, 0, W, H);
      for (const p of pool) if (p.on) M.draw(p.id, p.x, p.y, unit * .44, p.a);
      M.draw(petImg, x, py, unit * 1.14, stun ? Math.sin(left * 40) * .08 : (tx - x) / W * .5);
      M.draw('basket', x, by, unit * 1.05);
    },
  });
})();
