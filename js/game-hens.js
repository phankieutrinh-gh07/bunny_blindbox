/* Mini-game "Bắn gà không gian": Bunny lái đĩa bay bắn cà rốt, gà bay theo đội hình và thả trứng.
   Mọi toạ độ tính bằng đơn vị u (cỡ một con gà), gốc x ở giữa màn hình, nên xoay máy giữa ván vẫn chơi tiếp được. */
(() => {
  const M = BO.mini, g = M.g, rnd = (a = 1, b = 0) => b + Math.random() * (a - b), sfx = n => BO.audio.sfx(n);
  const LIVES = 3, MAXPOW = 4;
  let u = 40, hw = 5, hu = 16, top = 2, pet = null;
  let p, hens, shots, eggs, drops, bits, stars, wave, t, eggT, diveT, shotT, wait, title, kills;

  function size() {
    u = Math.min(M.W / 9.5, M.H / 12.5, 62); hw = Math.min(M.W / u / 2, 8.5); hu = M.H / u; top = M.top / u + .3;
    if (p) { p.x = p.tx = BO.clamp(p.x, -hw + .8, hw - .8); p.y = p.ty = BO.clamp(p.y, hu * .5, hu - 1.3); }
  }
  const X = x => M.W / 2 + x * u, near = (a, b, r) => Math.abs(a.x - b.x) < r && Math.abs(a.y - b.y) < r && Math.hypot(a.x - b.x, a.y - b.y) < r;

  function nextWave() {
    wave++; t = 0; eggT = 1.6; diveT = 4; wait = 1.7;
    const boss = wave % 4 === 0;
    title = boss ? 'Gà chúa xuất hiện!' : `Đợt ${wave}`;
    if (boss) { const hp = 26 + 22 * (wave / 4); hens = [{ boss: true, hp, max: hp, x: 0, y: -3, r: 1.55, hit: 0 }]; return; }
    const cols = Math.min(Math.floor((hw * 2 - 1.2) / 1.45), 5 + Math.floor(wave / 3), 9), rows = Math.min(2 + Math.floor(wave / 2), hu < 14 ? 3 : 4), way = wave % 3;
    hens = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const tough = wave > 2 && r < Math.min(rows, Math.floor(wave / 3));
      hens.push({ sx: (c - (cols - 1) / 2) * 1.45, sy: r * 1.35, half: (cols - 1) * .725, hp: tough ? 2 + Math.floor(wave / 7) : 1, tough, r: .62, hit: 0, k: -(way === 0 ? r * cols + c : way === 1 ? c + r : cols - c + r * 2) * .09,
        fx: way === 0 ? (r % 2 ? hw + 2 : -hw - 2) : way === 1 ? -hw - 2 : hw + 2, fy: rnd(hu * .5, 0), x: 99, y: 0, mode: 'in' });
    }
  }
  const seat = h => ({ x: h.sx + Math.sin(t * .8) * Math.max(0, hw - h.half - .7), y: top + .9 + h.sy + Math.min(t * .05, 2) + Math.sin(t * 2.2 + h.sx) * .1 });

  function drop(x, y, always) {
    kills++;
    if (always || kills % 14 === 0) drops.push({ id: 'gift', x, y, vx: rnd(1, -1), vy: -2.5 });
    else if (p.life < LIVES && Math.random() < .05) drops.push({ id: 'heart', x, y, vx: 0, vy: -2 });
    else if (Math.random() < .5) drops.push({ id: 'leg', x, y, vx: rnd(1.6, -1.6), vy: -3 });
  }
  function poof(x, y, n = 6, c = '#fff') { for (let i = 0; i < n; i++) bits.push({ x, y, vx: rnd(3, -3), vy: rnd(1, -3), a: rnd(6), s: rnd(.2, .1), life: rnd(.7, .4), c }); }
  function hurt() {
    if (p.safe > 0) return;
    p.life--; p.safe = 2.4; p.pow = Math.max(1, p.pow - 1); poof(p.x, p.y, 10, '#F7A3AE');
    sfx('ouch'); navigator.vibrate?.(60);
    if (p.life <= 0) M.over();
  }
  function hitHen(h, dmg) {
    h.hp -= dmg; h.hit = .12;
    if (h.hp > 0) { if (!h.boss) sfx('pop'); return; }
    h.dead = true; sfx(h.boss ? 'rare' : 'cluck'); poof(h.x, h.y, h.boss ? 26 : 6, h.tough ? '#DCCFF1' : '#fff');
    M.point(h.boss ? 15 : 1); M.pop(h.boss ? '+15' : '+1', X(h.x), h.y * u, 'fun');
    if (h.boss) { for (let i = 0; i < 8; i++) drops.push({ id: 'leg', x: h.x, y: h.y, vx: rnd(4, -4), vy: rnd(-2, -5) }); drop(h.x, h.y, true); } else drop(h.x, h.y);
  }
  function fire() {
    shotT = .32;
    const fan = [[0], [-.24, .24], [-.42, 0, .42], [-.6, -.22, .22, .6]][p.pow - 1];
    for (const o of fan) shots.push({ x: p.x + o, y: p.y - 1.5 + Math.abs(o) * .5, vx: p.pow > 2 ? o * 2.4 : 0 });
    sfx('pew');
  }

  function update(dt) {
    t += dt; shotT -= dt; p.safe -= dt; if (wait > 0) wait -= dt;
    /* Đĩa bay */
    const H = M.held, kx = (H.has('ArrowRight') ? 1 : 0) - (H.has('ArrowLeft') ? 1 : 0), ky = (H.has('ArrowDown') ? 1 : 0) - (H.has('ArrowUp') ? 1 : 0);
    p.tx = BO.clamp(p.tx + kx * 9 * dt, -hw + .8, hw - .8); p.ty = BO.clamp(p.ty + ky * 8 * dt, hu * .45, hu - 1.3);
    const ox = p.x; p.x += (p.tx - p.x) * Math.min(1, dt * 16); p.y += (p.ty - p.y) * Math.min(1, dt * 16);
    p.lean += (BO.clamp((p.x - ox) / dt * .03, -.3, .3) - p.lean) * Math.min(1, dt * 10);
    if (shotT <= 0) fire();

    /* Gà */
    for (const h of hens) {
      h.hit -= dt;
      if (h.boss) { h.x = Math.sin(t * .75) * (hw - 1.9); h.y += (top + 2.1 + Math.sin(t * 1.7) * .5 - h.y) * Math.min(1, dt * 1.6); }
      else if (h.mode === 'in') {
        h.k += dt * .85; const q = seat(h), k = BO.clamp(h.k, 0, 1), e = 1 - (1 - k) ** 3;
        h.x = h.fx + (q.x - h.fx) * e; h.y = h.fy + (q.y - h.fy) * e - Math.sin(k * Math.PI) * 1.2; if (k === 1) h.mode = 'form';
      } else if (h.mode === 'form') Object.assign(h, seat(h));
      else { h.y += (4.4 + wave * .16) * dt; h.x = BO.clamp(h.x + BO.clamp(p.x - h.x, -1, 1) * 2 * dt + Math.sin(h.y * 1.3) * .03, -hw + .5, hw - .5); if (h.y > hu + 1) Object.assign(h, { mode: 'in', k: 0, fx: h.x, fy: -1.5 }); }
      if (near(h, p, h.r + .55)) { hurt(); if (!h.boss && M.running) hitHen(h, 9); }
      if (!M.running) return;
    }
    if ((eggT -= dt) <= 0 && wait <= 0 && hens.length) {
      const h = BO.pick(hens);
      if (h.boss) { const n = wave > 4 && h.hp < h.max / 2 ? 5 : 3; for (let i = 0; i < n; i++) eggs.push({ x: h.x, y: h.y + 1, vx: (i - (n - 1) / 2) * 1.5, vy: hu * .24 }); eggT = 1.45; }
      else { if (h.x < hw && h.x > -hw) eggs.push({ x: h.x, y: h.y + .5, vx: 0, vy: hu * (.22 + Math.min(wave, 10) * .012) }); eggT = Math.max(.45, 1.35 - wave * .08) * rnd(1.3, .7); }
      if (M.running) sfx('bubble');
    }
    if ((wave > 1 || t > 14) && (diveT -= dt) <= 0) { const h = BO.pick(hens.filter(h => h.mode === 'form')); if (h) h.mode = 'dive'; diveT = Math.max(1.6, 4.2 - wave * .25); }

    /* Đạn, trứng, quà */
    for (const s of shots) {
      s.y -= 15 * dt; s.x += s.vx * dt; if (s.y < top - 2) s.dead = true;
      for (const h of hens) if (!h.dead && !s.dead && near(h, s, h.r + .12)) { s.dead = true; hitHen(h, 1); }
    }
    for (const e of eggs) {
      if (e.splat) { if ((e.splat -= dt) <= 0) e.dead = true; continue; }
      e.x += e.vx * dt; e.y += e.vy * dt;
      if (near(e, p, .72)) { e.dead = true; hurt(); if (!M.running) return; } else if (e.y > hu - .35) { e.y = hu - .3; e.splat = .9; }
    }
    for (const d of drops) {
      d.vy = Math.min(d.vy + 9 * dt, 3.6); d.x = BO.clamp(d.x + d.vx * dt, -hw + .4, hw - .4); d.y += d.vy * dt; if (d.y > hu + 1) d.dead = true;
      if (!near(d, p, 1.15)) continue;
      d.dead = true;
      if (d.id === 'leg') { M.point(1); sfx('chew'); M.pop('+1', X(d.x), d.y * u - 20, 'food'); }
      else if (d.id === 'heart') { p.life = Math.min(LIVES, p.life + 1); sfx('level'); M.pop('+1 mạng', X(d.x), d.y * u - 20); }
      else if (p.pow < MAXPOW) { p.pow++; sfx('level'); M.pop('Thêm cà rốt!', X(d.x), d.y * u - 20); }
      else { M.point(3); sfx('coin'); M.pop('+3', X(d.x), d.y * u - 20); }
    }
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 3 * dt; b.a += 4 * dt; b.life -= dt; b.dead = b.life <= 0; }
    for (const s of stars) if ((s.y += s.v * dt) > 1.05) { s.y = -.05; s.x = Math.random(); }
    const alive = o => !o.dead;
    hens = hens.filter(alive); shots = shots.filter(alive); eggs = eggs.filter(alive); drops = drops.filter(alive); bits = bits.filter(alive);
    if (!hens.length) { M.point(3); nextWave(); sfx('whoosh'); }
    M.info(`<i class="lives" role="img" aria-label="Còn ${p.life} mạng">${BO.assets.html('heart').repeat(p.life)}</i> Đợt <b>${wave}</b>`);
    paint();
  }

  function paint() {
    g.clearRect(0, 0, M.W, M.H);
    for (const s of stars) M.draw('star', s.x * M.W, s.y * M.H, u * s.w, 0, .8);
    for (const e of eggs) if (e.splat) M.draw('splat', X(e.x), e.y * u, u * 1.1, 0, Math.min(1, e.splat * 3));
    for (const d of drops) M.draw(d.id, X(d.x), d.y * u, u * (d.id === 'gift' ? 1.05 : d.id === 'leg' ? .85 : .75), Math.sin(t * 5 + d.x) * .25);
    for (const h of hens) {
      const y = h.y * u, w = u * (h.boss ? 3.5 : 1.28);
      M.draw(h.boss || h.tough ? 'hen2' : 'hen', X(h.x), y + (h.hit > 0 ? -u * .08 : 0), w, Math.sin(t * 9 + (h.sx || 0) * 2) * (h.boss ? .05 : .1), h.hit > 0 ? .7 : 1);
      if (!h.boss) continue;
      M.draw('crown', X(h.x), y - w * .5, u * 1.5);
      const bw = u * 3.4, by = y + w * .56; g.lineWidth = 3; g.strokeStyle = BO.INK; g.fillStyle = '#FFFBF2'; g.beginPath(); g.roundRect(X(h.x) - bw / 2, by, bw, 12, 6); g.fill(); g.stroke();
      g.fillStyle = '#EE848C'; g.beginPath(); g.roundRect(X(h.x) - bw / 2 + 3, by + 3, Math.max(6, (bw - 6) * h.hp / h.max), 6, 3); g.fill();
    }
    for (const e of eggs) if (!e.splat) M.draw('egg', X(e.x), e.y * u, u * .56, e.vx * -.2);
    for (const s of shots) M.draw('carrot', X(s.x), s.y * u, u * .72, 2.76 + s.vx * .06);
    if (p.safe <= 0 || Math.sin(t * 28) > -.2) {
      const x = X(p.x), y = p.y * u;
      g.save(); g.translate(x, y); g.rotate(p.lean); g.beginPath(); g.rect(-u * 3, -u * 4, u * 6, u * 4.3); g.clip(); M.draw(pet, 0, -u * .5, u * 2.75); g.restore();
      M.draw('ufo', x, y + u * .42, u * 2.5, p.lean);
    }
    for (const b of bits) { g.save(); g.translate(X(b.x), b.y * u); g.rotate(b.a); g.globalAlpha = Math.min(1, b.life * 3); g.fillStyle = b.c; g.strokeStyle = BO.INK; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, 0, b.s * u, b.s * u * .55, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
    if (wait > 0) M.word(title, M.W / 2, M.H * .46, Math.min(46, M.W * .1));
  }

  M.add({
    id: 'hens', name: 'Bắn gà không gian', icon: 'hen',
    about: 'Bắn gà, né trứng, nhặt đùi gà. Mỗi điểm 2 xu',
    tip: 'Rê ngón tay, chuột hoặc phím mũi tên để bay. Bunny tự bắn, bạn chỉ cần né trứng và nhặt quà!',
    coin: s => s * 2, size,
    peek: () => ({ p, hens, eggs, drops, hw, hu, wave }),      // cho bài thử tự động
    start() {
      ['hen', 'hen2', 'egg', 'carrot', 'leg', 'gift', 'heart', 'splat', 'crown', 'ufo', 'star'].forEach(BO.assets.image);
      pet = BO.petSprite(BO.state);
      shots = []; eggs = []; drops = []; bits = []; hens = []; wave = 0; kills = 0; shotT = 1;
      stars = Array.from({ length: 22 }, () => ({ x: Math.random(), y: Math.random(), v: rnd(.12, .04), w: rnd(.5, .22) }));
      p = { x: 0, y: hu - 1.6, tx: 0, ty: hu - 1.6, lean: 0, life: LIVES, pow: 1, safe: 1 };
      nextWave();
    },
    /* Chuột: đĩa bay chạy theo con trỏ. Cảm ứng: chạy theo quãng kéo, để ngón tay không che mất Bunny */
    move(q) {
      if (!q.touch) { p.tx = (q.x - M.W / 2) / u; p.ty = q.y / u; } else if (q.drag) { p.tx += q.dx / u * 1.25; p.ty += q.dy / u * 1.25; }
      p.tx = BO.clamp(p.tx, -hw + .8, hw - .8); p.ty = BO.clamp(p.ty, hu * .45, hu - 1.3);
    },
    update,
  });
})();
