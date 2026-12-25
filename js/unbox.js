/* Màn khui hộp: kéo dải giấy trên hộp để xé, nắp bật ra, túi thiếc trồi lên, xé túi thì hiện món đồ.
   Kết quả đã được BO.eco.pull() quyết định và lưu trước, ở đây chỉ diễn lại.
   Hộp là 6 mặt CSS 3D. Dải giấy bị xé vẽ bằng canvas: từng lát mỏng uốn quanh ngón tay, có mép xơ và vụn giấy. */
{
  const root = document.getElementById('unbox'), R = BO.RARITY, clamp = BO.clamp, sfx = n => BO.audio.sfx(n);
  const BOX = { w: 240, h: 320, d: 120, y0: 56, y1: 90 };      // khớp với tools/bake.js
  const POUCH = { w: 180, h: 240, d: 0, y0: 0, y1: 25 };
  const PAD = { l: 90, r: 250, t: 210, b: 230 };               // chỗ trống quanh mặt hộp cho dải giấy bay
  const imgs = {}, image = n => imgs[n] ||= new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = BO.src(`assets/box/${n}.webp`); });
  const noise = () => { const v = Array.from({ length: 256 }, Math.random); return x => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return v[i & 255] * (1 - s) + v[(i + 1) & 255] * s - .5; }; };
  const canvas = (w, h, css) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); c.style.cssText = css; return c; };

  /* ---------- Dải xé ---------- */
  class Tear {
    constructor(img, g, { foil = false, zoom = 1, onRip, onDone }) {
      Object.assign(this, { img, g, foil, onRip, onDone, p: 14, target: null, auto: false, touched: false, done: false, fall: 0, bits: [], t: Math.random() * 9, wind: 0, ripped: 0 });
      this.k = clamp(zoom * Math.min(devicePixelRatio || 1, 2), 1, 2);
      this.R = foil ? 8 : 12;
      const a = noise(), b = noise(), c = noise(), m = foil ? 2.2 : 3.4;
      this.rough = c;
      this.top = g.y0 ? x => g.y0 + a(x / 7) * m + a(x * .9 + 60) * m * .45 : x => 2 + 4 * Math.abs(1 - x / 6 % 2);          // răng cưa mép túi, khớp hình in
      this.bot = x => g.y1 + b(x / 8) * m + b(x * 1.1 + 40) * m * .45;
      this.cv = canvas((g.w + PAD.l + PAD.r) * this.k, (g.h + PAD.t + PAD.b) * this.k, `position:absolute;left:${-PAD.l}px;top:${-PAD.t}px;width:${g.w + PAD.l + PAD.r}px;height:${g.h + PAD.t + PAD.b}px;pointer-events:none`);
      this.c = this.cv.getContext('2d');
    }
    /* Phần vỏ còn lại phía trên hoặc phía dưới đường xé, mép răng cưa tự nhiên */
    panel(lower) {
      const { g, img } = this, k = this.k, cv = canvas(g.w * k, g.h * k, `position:absolute;left:0;top:0;width:${g.w}px;height:${g.h}px;pointer-events:none`), c = cv.getContext('2d');
      c.scale(k, k); c.beginPath(); const f = lower ? this.bot : this.top;
      for (let x = 0; x <= g.w; x += 1.5) c.lineTo(x, f(x));
      c.lineTo(g.w, lower ? g.h : 0); c.lineTo(0, lower ? g.h : 0); c.clip(); c.drawImage(img, 0, 0, g.w, g.h);
      return cv;
    }
    grab(x) { this.touched = true; this.auto = false; this.target = clamp(x, this.p, this.g.w + 10); }
    run() { if (!this.done) { this.touched = true; this.auto = true; } }
    step(dt) {
      this.t += dt; const W = this.g.w, was = this.p;
      if (!this.done) {
        if (this.auto) this.p += W * dt / .85 * (.55 + 1.1 * Math.abs(this.rough(this.t * 6) * 2));
        else if (this.target != null) this.p += clamp((this.target - this.p) * 16 * dt, 0, 900 * dt);
        else if (!this.touched) this.p = 16 + Math.sin(this.t * 3.2) * 4;           // mép giấy vẫy vẫy mời xé
      }
      const dp = this.touched ? Math.max(0, this.p - was) : 0;
      this.wind += (Math.min(1, dp / dt / 260 || 0) - this.wind) * Math.min(1, dt * 7);
      if (dp > 0) {
        for (this.ripped += dp; this.ripped > 5; this.ripped -= 5) {
          this.onRip?.(this);
          for (const y of this.g.y0 ? [this.top(this.p), this.bot(this.p)] : [this.bot(this.p)]) if (Math.random() < .8) this.bits.push({ x: this.p, y, vx: (Math.random() - .35) * 190, vy: -60 - Math.random() * 190, r: Math.random() * 6, vr: (Math.random() - .5) * 16, s: 1.2 + Math.random() * 3, l: 1, c: BO.pick(this.foil ? ['#FFFBF2', '#DCCFF1', '#C9B8E8'] : ['#FFFBF2', '#FFD0D2', '#F7A3AE', '#EE848C']) });
        }
      }
      for (const b of this.bits) { b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; b.l -= dt * 1.1; }
      this.bits = this.bits.filter(b => b.l > 0);
      if (!this.done && this.touched && this.p >= W - 2) { this.p = W; this.done = true; this.onDone?.(); }
      if (this.done) this.fall += dt * 1.15;
    }
    get busy() { return this.fall < 1 || this.bits.length > 0; }
    draw() {
      const { c, k, g, img, R, foil } = this, W = g.w, q = Math.min(this.p, W), mid = (g.y0 + g.y1) / 2, sx = img.naturalWidth / W;
      const base = () => c.setTransform(k, 0, 0, k, PAD.l * k, PAD.t * k);
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); base();
      if (q < W) {                                             // phần chưa xé
        c.save(); c.beginPath(); for (let x = q; x <= W; x += 1.5) c.lineTo(x, this.top(x) - .4); c.lineTo(W, this.top(W)); c.lineTo(W, this.bot(W)); for (let x = W; x >= q; x -= 1.5) c.lineTo(x, this.bot(x) + .4); c.clip(); c.drawImage(img, 0, 0, W, g.h); c.restore();
      }
      const rim = (f, dir) => {                                // mép giấy xơ trắng
        c.beginPath(); for (let x = 0; x <= q; x += 1.5) c.lineTo(x, f(x)); for (let x = q; x >= 0; x -= 1.5) c.lineTo(x, f(x) + dir * (1.7 + (this.rough(x * .8) + .5) * 2.6));
        c.fillStyle = '#FFFBF2'; c.fill(); c.strokeStyle = BO.INK; c.lineWidth = 1.2; c.stroke();
        c.strokeStyle = '#FFFBF2'; c.lineWidth = .7; c.beginPath();       // sợi giấy lởm chởm
        for (let x = 1; x < q; x += 3.1) { const n = this.rough(x * 2.3); if (n > .02) { c.moveTo(x, f(x)); c.lineTo(x + n * 5, f(x) - dir * (1 + n * 5)); } } c.stroke();
      };
      if (g.y0 && !this.lidOff) rim(this.top, -1); rim(this.bot, 1);

      // Hình dạng dải giấy đã bong: cuộn nửa vòng quanh mép xé rồi bay lên về phía tay kéo
      const pts = [], ds = 2; let X = q, Y = 0;
      for (let a = 0; a < q; a += ds) {
        const th = a / R;
        if (th < Math.PI) pts.push({ m: q - a, x: X = q - R * Math.sin(th), y: Y = -R * (1 - Math.cos(th)) * .34, z: R * (1 - Math.cos(th)), r: 0, back: th > Math.PI / 2, w: Math.abs(Math.cos(th)) * ds + 1, fold: true });
        else {
          const b = a - Math.PI * R, r = -(.1 + .95 * (1 - Math.exp(-b / 60))) + Math.max(0, b - 100) / 150 + Math.sin(this.t * 7 - b * .035) * (.05 + .14 * this.wind) * Math.min(1, b / 50);
          X += Math.cos(r) * ds; Y += Math.sin(r) * ds;
          pts.push({ m: q - a, x: X, y: Y, z: 2 * R, r, back: true, w: ds + 1 });
        }
      }
      const place = p => { c.translate(p.x, mid + p.y); c.rotate(p.r); const s = 1 + p.z * .004; c.scale(s, s); c.translate(0, -mid); };
      const fall = () => { if (!this.done) return; const f = this.fall; c.translate(q + 170 * f, mid - 120 * f + 560 * f * f); c.rotate(2.1 * f); c.translate(-q, -mid); };
      if (this.fall < 1) {
        c.globalAlpha = 1 - this.fall ** 3;
        for (const p of pts) {
          const t = this.top(p.m), h = this.bot(p.m) - t; c.save(); fall(); place(p);
          if (!p.back) c.drawImage(img, Math.max(0, p.m) * sx, Math.max(0, t) * sx, ds * sx, h * sx, 0, Math.max(0, t), p.w, h);
          else {                                               // mặt trong: hai mảng màu phẳng, chỗ gập đậm hơn, có viền
            c.fillStyle = p.m < 2.5 ? BO.INK : p.fold ? (foil ? '#D9CCEE' : '#F0D6C6') : foil ? '#F3EDFC' : '#FFF6EC'; c.fillRect(0, t, p.w, h);
            c.fillStyle = BO.INK; c.fillRect(0, t, p.w, 1.5); c.fillRect(0, t + h - 1.5, p.w, 1.5);
          }
          c.restore();
        }
        c.globalAlpha = 1;
      }
      if (q < W && this.touched) {                             // sợi giấy còn níu ở chỗ đang xé
        c.strokeStyle = foil ? '#EDE8F6' : '#FFFAF5'; c.lineWidth = .8; c.beginPath();
        for (let i = 0; i < 6; i++) { const y = g.y0 + (g.y1 - g.y0) * (i + .5) / 6, n = this.rough(q * .5 + i * 9); c.moveTo(q + 3 + n * 5, y); c.quadraticCurveTo(q - 2, y - 3, q - R * .7 - n * 4, y - 5 + n * 6); } c.stroke();
      }
      for (const b of this.bits) { c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.globalAlpha = Math.min(1, b.l * 2); c.fillStyle = b.c; c.fillRect(-b.s, -b.s * .6 * Math.abs(Math.cos(b.r * 1.7)) - .3, b.s * 2, b.s * 1.2 * Math.abs(Math.cos(b.r * 1.7)) + .6); c.restore(); }
    }
  }

  /* ---------- Hộp 3D ---------- */
  const face = (cls, art = '') => `<i class="${cls}"${art && ` style="background-image:url(${BO.src(`assets/box/${art}.webp`)})"`}></i>`;
  const shell = `${face('f-back in low')}${face('f-left in low')}${face('f-right in low')}${face('f-left out low', 'side')}${face('f-right out low', 'side')}`;
  /* Hộp nguyên xoay chậm, dùng trong bảng Mở hộp mù */
  BO.boxHTML = () => `<div class="showbox" aria-hidden="true"><div class="bx">${face('f-front out', 'front')}${face('f-back out', 'front')}${face('f-left out', 'side')}${face('f-right out', 'side')}${face('f-top out', 'top')}</div></div>`;

  let token = 0, raf = 0, S = null;
  const alive = my => my === token, wait = ms => new Promise(r => setTimeout(r, BO.reduced.matches ? Math.min(ms, 60) : ms));
  const go = (n, frames, opt) => n.animate(frames, { fill: 'both', easing: 'ease-out', ...opt, duration: BO.reduced.matches ? 1 : opt.duration }).finished.catch(() => {});
  let ripAt = 0;
  const rip = t => { const now = performance.now(); if (now - ripAt < 34) return; ripAt = now; sfx(t.foil ? 'foil' : 'rip'); if (S) S.shake = 1; if (BO.state.settings.sfx) try { navigator.vibrate?.(7); } catch { /* máy không rung */ } };

  function frame(now) {
    if (!S) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.04, (now - S.last) / 1000 || .016); S.last = now;
    S.rx += (S.tx - S.rx) * Math.min(1, dt * 6); S.ry += (S.ty - S.ry) * Math.min(1, dt * 6); S.shake *= Math.max(0, 1 - dt * 9);
    if (S.box) {
      const j = S.shake * 1.6, sway = Math.sin(now / 1100) * 2.4;
      S.box.style.transform = `translate(${Math.sin(now / 17) * j}px,${Math.cos(now / 13) * j}px) rotateX(${S.rx}deg) rotateY(${S.ry + sway}deg) rotateZ(${Math.sin(now / 19) * j * .5}deg)`;
    }
    for (const t of S.tears) if (t.busy || !t.done) { t.step(dt); t.draw(); }
  }
  const tip = s => { root.querySelector('.ub-tip').textContent = s; };
  const acts = html => { root.querySelector('.ub-acts').innerHTML = html; };
  const fit = () => Math.min(innerWidth / 400, innerHeight / 620, 1.5);

  function open(got, { price, again }) {
    const my = ++token, my$ = s => root.querySelector(s), n = got.length;
    const best = Object.keys(R).findLast(k => got.some(g => g.tier === k));
    S = { got, last: 0, tears: [], box: null, rx: -13, ry: -24, tx: -13, ty: -24, shake: 0, seen: false };
    root.innerHTML = `<div class="ub-rays" style="--t:${R[best].color}"></div><div class="ub-stage"></div><p class="ub-tip" role="status"></p><div class="ub-acts"></div><button type="button" class="ub-x" aria-label="Đóng">×</button>`;
    root.hidden = false; document.querySelectorAll('#hud,#stage,#dock').forEach(e => e.inert = true);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    play(my).catch(e => { console.error(e); if (alive(my)) close(); });

    async function play() {
      const [front, foil] = await Promise.all([image('front'), image('pouch'), image('side'), image('top')]);
      if (!alive(my)) return;
      const stage = my$('.ub-stage'), z = fit();
      let ripped; const torn = new Promise(r => ripped = r);
      const tear = new Tear(front, BOX, { zoom: z, onRip: rip, onDone: ripped });
      stage.innerHTML = `<button type="button" class="ub-fit" style="--z:${z}" aria-label="Xé hộp"><span class="ub-floor"></span><div class="bx">${shell}<i class="ub-glow"></i>${got.map((_, i) => `<img class="ub-in" style="--i:${i - (n - 1) / 2}" src="${BO.src('assets/box/pouch.webp')}" alt="">`).join('')}
        <div class="f-front out low cut"></div><div class="lid">${face('f-back in up')}${face('f-front in up')}${face('f-left in up')}${face('f-right in up')}${face('f-top in')}${face('f-left out up', 'side')}${face('f-right out up', 'side')}${face('f-top out', 'top')}<div class="f-front out up cut"></div></div>
        <div class="f-front strip"></div></div></button>`;
      my$('.low.cut').append(tear.panel(true)); my$('.up.cut').append(tear.panel(false)); my$('.strip').append(tear.cv);
      const btn = my$('.ub-fit'); S.box = my$('.bx'); S.tears = [tear];
      tip('Kéo mép giấy sang phải để xé hộp'); acts('<button type="button" class="btn plain" id="ubAuto">Xé giúp mình</button>');
      my$('#ubAuto').onclick = () => tear.run();
      sfx('whoosh'); setTimeout(() => alive(my) && sfx('thump'), 330);
      go(btn, [{ translate: '0 -120vh', rotate: '-9deg' }, { translate: '0 0', rotate: '0deg', offset: .55, easing: 'ease-out' }, { translate: '0 -26px', rotate: '1.5deg', offset: .74, easing: 'ease-in' }, { translate: '0 0', rotate: '0deg' }], { duration: 720, easing: 'ease-in' });
      dragTear(btn, tear, () => { const r = my$('.strip').getBoundingClientRect(); return [r.left, r.width / BOX.w]; });
      btn.focus({ preventScroll: true });
      if (BO.reduced.matches) tear.run();
      await torn; if (!alive(my)) return;

      // Bật nắp
      tip(''); acts(''); btn.disabled = true; tear.lidOff = true; tear.draw(); sfx('lid'); S.tx = -24; S.ty = -14;
      await wait(180); if (!alive(my)) return;
      const glow = my$('.ub-glow'); glow.style.setProperty('--t', R[best].color);
      go(glow, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
      go(my$('.lid'), [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(128deg)', offset: .6 }, { transform: 'rotateX(106deg)', offset: .8 }, { transform: 'rotateX(114deg)' }], { duration: 760 });
      await wait(420); if (!alive(my)) return;
      sfx(best === 'common' ? 'coin' : 'rare');
      const ins = [...root.querySelectorAll('.ub-in')];
      await Promise.all(ins.map((p, i) => go(p, [{ transform: 'translate3d(0,10px,0) scale(.8)' }, { transform: `translate3d(calc(var(--i)*${n > 1 ? 34 : 0}px),-232px,calc(var(--i)*3px)) rotate(calc(var(--i)*9deg)) scale(.86)` }], { duration: 620, delay: i * 70, easing: 'cubic-bezier(.3,1.35,.5,1)' })));
      if (!alive(my)) return;
      const spots = ins.map(p => p.getBoundingClientRect()); ins.forEach(p => p.style.visibility = 'hidden');
      await pouches(spots, foil, stage, btn);
    }

    /* Túi thiếc: chỗ đứng tính theo màn hình, từ chỗ vừa trồi lên bay vào vị trí */
    async function pouches(from, foil, stage, box) {
      const wide = innerWidth > innerHeight * 1.05, cols = n === 1 ? 1 : wide ? 5 : 3, rows = Math.ceil(n / cols), H = innerHeight - 170;
      const s = Math.min(n === 1 ? 1.35 : 1.1, innerWidth * .94 / cols / 200, H / rows / (n === 1 ? 330 : 310));
      const opened = got.map(() => { let ok; const p = new Promise(r => ok = r); p.ok = ok; return p; });
      const list = got.map((g, i) => {
        const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols), x = innerWidth / 2 + (i % cols - (inRow - 1) / 2) * 200 * s, y = 62 + H / 2 + (row - (rows - 1) / 2) * Math.max(300 * s, 206 * s + 96);      // chừa chỗ cho tên món dài hai dòng
        const b = document.createElement('button'), t = new Tear(foil, POUCH, { foil: true, zoom: s, onRip: rip, onDone: () => reveal(i) });
        b.type = 'button'; b.className = `ub-pouch ${g.tier}`; b.style.cssText = `--t:${R[g.tier].color};--s:${s};left:${x}px;top:${y}px`; b.setAttribute('aria-label', `Xé túi ${i + 1}`);
        b.innerHTML = `<span class="ub-halo"></span><img class="ub-item" src="${BO.wearSrc(g.item.id)}" alt=""><span class="ub-foil"></span><span class="ub-name"><b>${g.item.name}</b><small class="tier">${R[g.tier].name}</small><em class="${g.dup ? 'dup' : 'new'}">${g.dup ? `Trùng, +${g.refund} xu` : 'Món mới!'}</em></span>`;
        b.querySelector('.ub-foil').append(t.panel(true), t.cv);
        stage.append(b); S.tears.push(t);
        const r = from[i], k = r.height / (POUCH.h * s);
        go(b, [{ transform: `translate(calc(-50% + ${r.left + r.width / 2 - x}px),calc(-50% + ${r.top + r.height / 2 - y}px)) scale(${k})` }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: 560, delay: i * 50, easing: 'cubic-bezier(.4,1.3,.5,1)' });
        dragTear(b, t, () => { const q = b.querySelector('.ub-foil').getBoundingClientRect(); return [q.left, q.width / POUCH.w]; }, n > 1);
        return { b, t };
      });
      box.style.pointerEvents = 'none'; S.box = null;
      go(box, [{ translate: '0 0', opacity: 1 }, { translate: '0 70vh', opacity: 0 }], { duration: 480, easing: 'ease-in' }).then(() => box.remove());
      tip(n === 1 ? 'Kéo ngang miệng túi để xé' : 'Chạm hoặc quét qua từng túi để xé');
      acts(`<button type="button" class="btn plain" id="ubAuto">${n === 1 ? 'Xé giúp mình' : 'Xé hết'}</button>`);
      const all = () => list.forEach(({ t }, i) => setTimeout(() => alive(my) && t.run(), BO.reduced.matches ? 0 : i * 190));
      my$('#ubAuto').onclick = all; list[0].b.focus({ preventScroll: true });
      if (BO.reduced.matches) all();

      async function reveal(i) {
        const { b } = list[i], g = got[i], good = g.tier === 'rare' || g.tier === 'legendary', item = b.querySelector('.ub-item');
        b.classList.add('open'); sfx(good ? 'rare' : 'pop'); S.shake = 1;
        if (n === 1 || good) my$('.ub-rays').classList.add('on');
        go(b.querySelector('.ub-foil'), [{ transform: 'none', opacity: 1 }, { transform: 'translateY(26px) scale(1.04,.96)', opacity: 1, offset: .35 }, { transform: 'translateY(190px) rotate(8deg) scale(.8)', opacity: 0 }], { duration: 820, delay: 160, easing: 'ease-in' });
        go(item, [{ transform: 'translateY(60px) scale(.35)', opacity: 0 }, { transform: 'translateY(-70px) scale(1.12) rotateY(180deg)', opacity: 1, offset: .5 }, { transform: 'translateY(0) scale(1) rotateY(360deg)', opacity: 1 }], { duration: 900 });
        const r = b.getBoundingClientRect(); BO.fx.burst(good ? 'star' : 'heart', r.left + r.width / 2, r.top + r.height / 2, good ? 14 : 6, { spread: 150, size: 30, ms: 1100 });
        await wait(700); b.classList.add('shown'); opened[i].ok();
      }
      await Promise.all(opened); if (!alive(my)) return;
      S.seen = true; tip(n === 1 ? '' : 'Chạm vào món đồ để mặc ngay');
      list.forEach(({ b }, i) => { b.setAttribute('aria-label', `Mặc ${got[i].item.name}, ${R[got[i].tier].name}`); b.onclick = () => dress(got[i].item); });
      const can = BO.state.coin >= price;
      acts(`${n === 1 ? '<button type="button" class="btn" id="ubWear">Mặc ngay</button>' : ''}<button type="button" class="btn${n === 1 ? ' plain' : ''}" id="ubMore" ${can ? '' : 'disabled'}>Mở tiếp ${BO.assets.html('coin')}${price}</button><button type="button" class="btn plain" id="ubEnd">Xong</button>`);
      if (n === 1) my$('#ubWear').onclick = () => dress(got[0].item);
      my$('#ubMore').onclick = again; my$('#ubEnd').onclick = close; (my$('#ubWear') || my$('#ubMore:enabled') || my$('#ubEnd')).focus({ preventScroll: true });
      BO.rooms.refreshTray();
    }
  }
  const dress = item => { close(); BO.rooms.go('dressup', true); BO.closet.reveal(item); BO.rooms.wear(item, true); document.querySelector('#grid .on')?.focus({ preventScroll: true }); };

  /* Ngón tay kéo ngang tới đâu xé tới đó. Chỉ chạm thì tự xé hết. swipe = quét qua là xé luôn */
  function dragTear(el, t, ruler, swipe) {
    let id = null, x0 = 0, moved = false;
    const at = e => { const [l, k] = ruler(); return (e.clientX - l) / k; };
    el.addEventListener('pointerdown', e => { if (t.done || id != null) return; BO.audio.unlock(); id = e.pointerId; x0 = e.clientX; moved = false; try { if (!swipe) el.setPointerCapture(id); else el.releasePointerCapture(id); } catch { /* con trỏ đã nhả */ } });
    el.addEventListener('pointermove', e => {
      if (swipe) { if (e.buttons && !t.done && !t.touched) t.run(); return; }
      if (S?.box) S.ty = -24 + ((e.clientX / innerWidth) - .5) * 26;
      if (e.pointerId !== id || t.done) return;
      if (!moved && Math.abs(e.clientX - x0) < 6) return;
      moved = true; const x = at(e); if (x > t.p - 60) t.grab(x);
    });
    const up = e => { if (e.pointerId !== id) return; id = null; if (!t.done && e.type === 'pointerup' && !moved) t.run(); else if (!t.done && t.p > t.g.w * .86) t.run(); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('click', e => { if (e.detail === 0 && !t.done) { BO.audio.unlock(); t.run(); } });
  }

  function close() {
    if (!S) return;
    const { got, seen } = S; token++; S = null; cancelAnimationFrame(raf);
    root.hidden = true; root.innerHTML = ''; document.querySelectorAll('#hud,#stage,#dock').forEach(e => e.inert = false); document.querySelector('#tabs .on')?.focus({ preventScroll: true });
    if (!seen) BO.ui.toast(`Đã cất vào tủ: ${got.map(g => g.item.name).join(', ')}`);   // đồ đã lưu từ trước, chỉ báo lại
    BO.rooms.refreshTray();
  }
  root.addEventListener('click', e => { if (e.target.closest('.ub-x')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && S) { e.stopPropagation(); close(); } }, true);
  BO.unbox = { open, close, Tear, get active() { return !!S; } };
}
