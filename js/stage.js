/* Sân khấu: scale thế giới, hiệu ứng hạt/chữ bay, kéo-thả dùng chung chuột và cảm ứng */
(() => {
  const $ = id => document.getElementById(id);
  const app = $('app'), stage = $('stage'), world = $('world'), fx = $('fx');

  /* Hai khung thiết kế. Phòng khai báo toạ độ cho cả hai: l = ngang, p = dọc */
  const FRAMES = { l: { w: 1280, h: 560, floor: 370, pet: 300 }, p: { w: 720, h: 900, floor: 590, pet: 330 },
    d: { w: 560, h: 470, floor: 330, pet: 300 } };       // d = phòng thay đồ, nhìn gần hơn

  const S = BO.stage = {
    mode: 'l', scale: 1, ox: 0, oy: 0, frame: FRAMES.l,
    layout() {
      const r = stage.getBoundingClientRect();
      const fit = f => Math.min(r.width / f.w, r.height / f.h, 1.7);
      // Chọn khung nào cho thú cưng to hơn
      S.mode = BO.rooms?.current === 'dressup' ? 'd' : fit(FRAMES.p) * FRAMES.p.pet > fit(FRAMES.l) * FRAMES.l.pet ? 'p' : 'l';
      const f = S.frame = FRAMES[S.mode];
      S.scale = fit(f);
      S.ox = r.left + (r.width - f.w * S.scale) / 2;
      S.oy = r.top + r.height - f.h * S.scale;
      world.style.width = f.w + 'px';
      world.style.height = f.h + 'px';
      world.style.transform = `translate(${S.ox - r.left}px,${S.oy - r.top}px) scale(${S.scale})`;
      app.style.setProperty('--floor', S.oy + f.floor * S.scale - app.getBoundingClientRect().top + 'px');
      BO.emit('layout');
    },
    toWorld: (x, y) => ({ x: (x - S.ox) / S.scale, y: (y - S.oy) / S.scale }),
  };

  /* ---------- Hiệu ứng ---------- */
  const MAX_FX = 60;
  const place = (node, x, y) => { node.style.left = x + 'px'; node.style.top = y + 'px'; };
  function add(node, frames, opt) {
    if (fx.childElementCount > MAX_FX) fx.firstElementChild.remove();
    fx.append(node);
    const a = node.animate(frames, { fill: 'forwards', easing: 'ease-out', ...opt });
    a.onfinish = a.oncancel = () => node.remove();
  }
  BO.fx = {
    text(str, x, y, cls = '') {
      const n = document.createElement('b');
      n.className = 'float ' + cls; n.textContent = str; place(n, x, y);
      const up = BO.reduced.matches ? 0 : -70;
      add(n, [
        { transform: 'translate(-50%,0) scale(.6)', opacity: 0 },
        { transform: `translate(-50%,${up * .3}px) scale(1.1)`, opacity: 1, offset: .2 },
        { transform: `translate(-50%,${up * .7}px) scale(1)`, opacity: 1, offset: .7 },
        { transform: `translate(-50%,${up}px) scale(1)`, opacity: 0 }], { duration: 1300 });
    },
    burst(id, x, y, n = 5, { spread = 90, size = 26, gravity = -40, ms = 900 } = {}) {
      if (BO.reduced.matches) n = Math.min(n, 1);
      for (let i = 0; i < n; i++) {
        const p = document.createElement('i');
        p.className = 'bit'; p.innerHTML = BO.assets.html(id); place(p, x, y);
        const s = size * (.7 + Math.random() * .6); p.style.width = s + 'px';
        const dx = (Math.random() - .5) * spread * 2, dy = (Math.random() - .5) * spread + gravity;
        add(p, [
          { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1) rotate(${dx}deg)`, opacity: 1, offset: .6 },
          { transform: `translate(calc(-50% + ${dx * 1.2}px),calc(-50% + ${dy + 40}px)) scale(.6) rotate(${dx}deg)`, opacity: 0 }],
          { duration: ms * (.8 + Math.random() * .4) });
      }
    },
  };

  /* ---------- Kéo-thả ----------
     spec: { ghost?: id asset, html?: hình thay cho asset, start(pt), move(pt), drop(pt, vel), cancel(), tap(pt) }
     Dưới ngưỡng 10px thì tính là chạm (tap). Con trỏ thứ hai bị bỏ qua khi đang kéo. */
  let active = null;
  BO.drag = (e, spec) => {
    if (active || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const el = e.currentTarget, id = e.pointerId, x0 = e.clientX, y0 = e.clientY;
    let moved = false, ghost = null, raf = 0, last = { x: x0, y: y0, t: e.timeStamp }, vel = { x: 0, y: 0 };
    active = spec;
    try { el.setPointerCapture(id); } catch { /* con trỏ đã nhả */ }

    const draw = () => {
      raf = 0;
      if (ghost) ghost.style.transform = `translate(${last.x}px,${last.y}px) translate(-50%,-55%) rotate(${BO.clamp(vel.x * 12, -18, 18)}deg)`;
      spec.move?.(last);
    };
    const onMove = ev => {
      if (ev.pointerId !== id) return;
      if (!moved) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 10) return;
        moved = true;
        if (spec.ghost) {
          ghost = document.createElement('div');
          ghost.className = 'ghost'; ghost.innerHTML = spec.html || BO.assets.html(spec.ghost);
          fx.append(ghost);
        }
        app.classList.add('dragging');
        spec.start?.({ x: ev.clientX, y: ev.clientY });
      }
      const dt = Math.max(1, ev.timeStamp - last.t);
      vel = { x: vel.x * .5 + (ev.clientX - last.x) / dt * .5, y: vel.y * .5 + (ev.clientY - last.y) / dt * .5 };
      last = { x: ev.clientX, y: ev.clientY, t: ev.timeStamp };
      raf ||= requestAnimationFrame(draw);
    };
    const end = ev => {
      if (ev.pointerId !== id) return;
      if (raf) { cancelAnimationFrame(raf); draw(); }   // xử lý nốt vị trí cuối trước khi thả
      for (const [n, f] of [['pointermove', onMove], ['pointerup', end], ['pointercancel', end], ['lostpointercapture', end]]) el.removeEventListener(n, f);
      app.classList.remove('dragging');
      active = null;
      const ok = ev.type === 'pointerup';
      if (!moved) { if (ok) spec.tap?.({ x: x0, y: y0 }); return; }
      // drop() trả về true nếu món đồ đã được dùng; nếu không thì bay về chỗ cũ
      const used = ok ? spec.drop?.({ x: ev.clientX, y: ev.clientY }, vel) : (spec.cancel?.(), false);
      if (!ghost) return;
      if (used) return ghost.remove();
      const g = ghost;
      g.animate([{ transform: g.style.transform, opacity: 1 }, { transform: `translate(${x0}px,${y0}px) translate(-50%,-50%) scale(.5)`, opacity: .3 }],
        { duration: 260, easing: 'ease-in' }).onfinish = () => g.remove();
    };
    for (const [n, f] of [['pointermove', onMove], ['pointerup', end], ['pointercancel', end], ['lostpointercapture', end]]) el.addEventListener(n, f);
  };
})();
