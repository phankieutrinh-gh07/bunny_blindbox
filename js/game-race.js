/* Mini-game "Bunny giao rau": lái xe trên bốn làn đường, né chướng ngại vật, nhặt rau rồi giao tới từng nhà.
   x tính bằng đơn vị u (bề cao một làn) từ mép trái, y là số làn (0 trên cùng), nên xoay máy giữa ván vẫn chơi tiếp được.
   Muốn đổi độ khó thì sửa BUMPS, speed() và row(). */
(() => {
  const M = BO.mini, g = M.g, rnd = (a = 1, b = 0) => b + Math.random() * (a - b), sfx = n => BO.audio.sfx(n);
  const LIVES = 3, LANES = [0, 1, 2, 3], FOOD = ['carrot', 'veg', 'tomato', 'strawberry'];
  /* Chướng ngại vật: w = bề rộng hình, r = nửa bề ngang khi va, from = gặp từ chặng mấy */
  const BUMPS = { cone: { w: .74, r: .26, from: 1 }, rock: { w: .84, r: .34, from: 1 }, puddle: { w: 1.25, r: .42, from: 1 }, log: { w: 1.15, r: .46, from: 2 }, hen: { w: .8, r: .28, from: 3 } };
  /* Hình xe 180x120: một điểm = CAR.k làn. seat = [giữa ghế, mép cửa], wheels = tâm hai bánh. Xe mới vẽ cùng khuôn này là thay được */
  const CAR = { k: .009, half: .66, seat: [94, 76], wheels: [42, 138, 99] };
  let u = 60, wide = 6.4, road = 300, carX = 1.3, pet = null;
  let p, things, sides, bits, house, stage, rows, room, path, v, dist, t, wait, hits, das, acc, tapped, puff, gapUp, gapDown;

  function size() {
    u = Math.min(M.W / 6.4, M.H / 7.6, 84); wide = M.W / u; carX = BO.clamp(wide * .2, 1.2, 2.8);
    const free = M.H - M.top - u * 4.5;
    road = M.top + Math.max(free * .62, Math.min(free, u * 2.1));
  }
  const Y = y => road + (y + .5) * u;                              // giữa làn, tính ra điểm ảnh
  /* Tốc độ theo thời gian nhìn thấy trước, nên màn hình hẹp hay rộng đều kịp né */
  const speed = () => Math.min((wide - carX - .6) / Math.max(.6, 1.48 - stage * .1), 5.4 + stage * .8, 14);
  const kinds = () => Object.keys(BUMPS).filter(k => k !== 'hen' && BUMPS[k].from <= stage);

  function nextStage() { stage++; rows = Math.min(7 + stage, 12); room = 1; hits = 0; wait = 1.7; house = null; }
  /* Một hàng chướng ngại vật. Làn path luôn trống và chỉ lệch 1-2 làn so với hàng trước, rau nằm trên làn đó để chỉ đường */
  function row() {
    const X = wide + 1.2, was = path, far = stage > 3 && Math.random() < .3 ? 2 : 1;
    if (Math.random() < .8) path = BO.pick(LANES.filter(l => l !== was && Math.abs(l - was) <= far));
    const rest = LANES.filter(l => l !== path && l !== was).sort(() => Math.random() - .5); if (was !== path) rest.unshift(was);
    const block = rest.slice(0, stage === 1 ? (Math.random() < .5 ? 1 : 2) : stage < 4 || Math.random() < .5 ? 2 : 3);
    const pair = stage >= BUMPS.hen.from && Math.random() < .4 && block.find(l => block.includes(l + 1));
    for (const l of block) {
      if (pair !== undefined && pair !== false && l === pair + 1) continue;
      if (l === pair) things.push({ id: 'hen', x: X, y: l, a: l, b: l + 1, k: rnd(6) });      // gà qua lại giữa hai làn đã bị chặn
      else things.push({ id: BO.pick(kinds()), x: X + rnd(.25, -.25), y: l });
    }
    if (Math.random() < .75) {
      const id = BO.pick(FOOD), heart = p.life < LIVES && Math.random() < .12;
      for (const i of [-1, 0, 1]) things.push({ id: heart && !i ? 'heart' : id, food: true, x: X + i * .9, y: path });
    }
    room += 2.7 + v * Math.max(.28, .98 - stage * .085) + rnd(.5);
  }
  const plant = (x, up) => up ? { id: Math.random() < .55 ? 'tree' : 'shrub', x, up } : { id: Math.random() < .3 ? 'tree' : 'shrub', x, y: rnd(1, .1) };

  function step(d) { const l = BO.clamp(p.lane + d, 0, 3); if (l !== p.lane) { p.lane = l; sfx('tick'); } }
  function spray(x, y, n, c) { for (let i = 0; i < n; i++) bits.push({ x, y, vx: rnd(2.5, -2.5), vy: rnd(-1, -3.6), a: rnd(6), s: rnd(.13, .06), life: rnd(.6, .35), c }); }
  function bump(o) {
    o.dead = true; bits.push({ id: o.id, x: o.x, y: o.y, vx: 3.5, vy: -5, a: 0, spin: 9, s: BUMPS[o.id].w, life: .8 });
    p.life--; p.safe = 2.2; p.slow = .7; hits++; spray(carX + .7, p.y, 8, '#F7A3AE');
    sfx(o.id === 'hen' ? 'cluck' : 'ouch'); navigator.vibrate?.(60);
    if (p.life <= 0) M.over();
  }
  function deliver() {
    const gift = 5 + (hits ? 0 : 5); house.done = true;
    M.point(gift); sfx('honk'); M.pop(hits ? 'Giao xong!' : 'Giao nguyên vẹn!', carX * u + u * .6, Y(p.y) - u * 1.9); M.pop('+' + gift, carX * u + u * .6, Y(p.y) - u * 1.3, 'food');
    for (let i = 0; i < 5; i++) bits.push({ id: FOOD[i % 4], x: carX - .3, y: p.y - .6, vx: rnd(2, .4), vy: rnd(-5, -7), a: 0, spin: rnd(6, -6), s: .42, life: rnd(1, .7) });
    const h = house; nextStage(); room = 2; house = h;
  }

  function update(dt) {
    t += dt; p.safe -= dt; p.slow -= dt; if (wait > 0) wait -= dt;
    v += (speed() * (p.slow > 0 ? .4 : 1) - v) * Math.min(1, dt * 3);
    const dx = v * dt, dir = (M.held.has('ArrowDown') ? 1 : 0) - (M.held.has('ArrowUp') ? 1 : 0); dist += dx;
    if (dir) { das -= dt; while (das <= 0) { step(dir); das += .16; } }
    const was = p.y; p.y += (p.lane - p.y) * Math.min(1, dt * 17); p.lean += (BO.clamp((p.y - was) / dt * .025, -.16, .16) - p.lean) * Math.min(1, dt * 12);

    /* Đường: hết hàng chướng ngại vật thì tới nhà */
    if ((room -= dx) <= 0) {
      if (rows > 0) { rows--; row(); }
      else if (!house || house.done) { house = { x: wide + 1.8 }; sides = sides.filter(s => !s.up || s.x < wide - .2); gapUp = 4; room = Infinity; }
    }
    if (house) { house.x -= dx; if (!house.done && house.x <= carX + .3) deliver(); if (house.x < -1.5) house = null; }
    for (const s of sides) s.x -= dx;
    sides = sides.filter(s => s.x > -1.2);
    if ((gapUp -= dx) <= 0) { sides.push(plant(wide + 1.1, true)); gapUp = rnd(3, 1.6); }
    if ((gapDown -= dx) <= 0) { sides.push(plant(wide + 1.1)); gapDown = rnd(2.2, .9); }

    for (const o of things) {
      o.x -= dx; if (o.x < -1.2) o.dead = true;
      if (o.id === 'hen') o.y = o.a + (o.b - o.a) * (.5 - .5 * Math.cos(t * 1.7 + o.k));
      const ax = Math.abs(o.x - carX), ay = Math.abs(o.y - p.y);
      if (o.food) {
        if (ax > .95 || ay > .6) continue;
        o.dead = true;
        if (o.id === 'heart') { p.life = Math.min(LIVES, p.life + 1); sfx('level'); M.pop('+1 mạng', o.x * u, Y(o.y) - u); }
        else { M.point(1); sfx('pop'); M.pop('+1', o.x * u, Y(o.y) - u * .5, 'food'); }
      } else if (!o.hit && p.safe <= 0 && ax < CAR.half + BUMPS[o.id].r && ay < .5) {
        if (o.id !== 'puddle') { bump(o); if (!M.running) return; continue; }
        o.hit = true; M.point(-2); p.slow = .45; sfx('water'); spray(carX, p.y + .2, 12, '#C2DFF2'); M.pop('-2', carX * u, Y(p.y) - u * 1.5, 'bad');
      }
    }
    if ((puff -= dt) <= 0) { puff = .13; bits.push({ x: carX - .85, y: p.y + .3, vx: -v * .5, vy: rnd(-.2, -.8), a: 0, s: rnd(.1, .06), life: .4, c: '#FFFBF2' }); }
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; if (b.id) { b.vy += 14 * dt; b.a += b.spin * dt; } else b.vy += 4 * dt; b.life -= dt; }
    things = things.filter(o => !o.dead); bits = bits.filter(b => b.life > 0);
    M.info(`<i class="lives" role="img" aria-label="Còn ${p.life} mạng">${BO.assets.html('heart').repeat(p.life)}</i> Chặng <b>${stage}</b>`);
    paint();
  }

  /* ---------- Vẽ ---------- */
  const stand = (id, x, foot, w, a = 0) => { const [aw, ah] = BO.ART[id]; M.draw(id, x * u, foot - w * u * ah / aw / 2, w * u, a); };      // đặt hình đứng trên mặt đất
  function hills(base, tall, len, off, c) {
    g.beginPath(); g.moveTo(0, M.H); for (let x = 0; x <= M.W + 16; x += 16) g.lineTo(x, base - tall * (.55 + .3 * Math.sin((x + off) / len) + .15 * Math.sin((x + off) / len * 2.3)));
    g.lineTo(M.W + 16, M.H); g.fillStyle = c; g.fill();
  }
  function cloud(x, y, s) { g.beginPath(); for (const [a, b, r] of [[-.55, .1, .32], [0, -.08, .46], [.5, .08, .36]]) { g.moveTo((x + a * s) * u + r * s * u, (y + b * s) * u); g.arc((x + a * s) * u, (y + b * s) * u, r * s * u, 0, 7); } g.fillStyle = '#fff'; g.fill(); }
  function paint() {
    const { W, H } = M, top = road, low = road + u * 4;
    g.clearRect(0, 0, W, H);
    for (const [k, y, s] of [[.1, .3, 1], [.55, .16, .75], [.9, .42, .85]]) { const L = wide + 3; cloud(((k * L - dist * .06) % L + L) % L - 1.5, (M.top + (road - M.top) * y) / u, s); }
    hills(top - u * .5, u * 1.5, u * 1.5, dist * u * .12, '#DCEBD3'); hills(top - u * .3, u * .9, u * 1.1, dist * u * .3, '#CBE2BE');
    g.fillStyle = '#BBD9AB'; g.fillRect(0, top - u * .34, W, H);
    for (const s of sides) if (s.up) stand(s.id, s.x, top - u * .2, s.id === 'tree' ? 1.35 : 1);
    if (house) stand('cottage', house.x, top - u * .16, 1.95);

    /* Mặt đường, lề, vạch chia làn, vạch giao hàng */
    g.fillStyle = '#EBD9CC'; g.fillRect(0, top, W, low - top); g.lineWidth = 3; g.strokeStyle = BO.INK;
    for (const y of [top - u * .14, low]) { g.fillStyle = '#FFFBF2'; g.fillRect(0, y, W, u * .14); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.moveTo(0, y + u * .14); g.lineTo(W, y + u * .14); g.stroke(); }
    g.fillStyle = '#FFFBF2'; for (let x = -(dist % 1.1); x < wide; x += 1.1) for (const l of [1, 2, 3]) { g.beginPath(); g.roundRect(x * u, top + l * u - u * .04, u * .55, u * .08, u * .04); g.fill(); }
    if (house) for (let i = 0; i < 16; i++) { g.fillStyle = (i + (i >> 1)) % 2 ? '#FFFBF2' : '#F7A3AE'; g.fillRect((house.x - .3 + (i % 2) * .3) * u, top + (i >> 1) * u / 2, u * .3 + .5, u / 2 + .5); }

    for (const o of things) if (o.id === 'puddle') M.draw(o.id, o.x * u, Y(o.y) + u * .12, u * BUMPS.puddle.w);
    for (const o of [...things, p].sort((a, b) => a.y - b.y)) {
      if (o === p) driver();
      else if (o.food) M.draw(o.id, o.x * u, Y(o.y) + Math.sin(t * 5 + o.x) * u * .05, u * (o.id === 'heart' ? .5 : .62));
      else if (o.id !== 'puddle') stand(o.id, o.x, Y(o.y) + u * .38, BUMPS[o.id].w, o.id === 'hen' ? Math.sin(t * 12) * .1 : 0);
    }
    for (const b of bits) {
      if (b.id) { M.draw(b.id, b.x * u, Y(b.y), b.s * u, b.a, Math.min(1, b.life * 3)); continue; }
      g.save(); g.globalAlpha = Math.min(1, b.life * 3); g.fillStyle = b.c; g.strokeStyle = BO.INK; g.lineWidth = 1.6; g.beginPath(); g.arc(b.x * u, Y(b.y), b.s * u, 0, 7); g.fill(); g.stroke(); g.restore();
    }
    /* Cây phía trước: ngọn luôn dưới lề đường, hết chỗ thì thò lên từ mép màn hình, không che làn nào */
    for (const s of sides) if (!s.up) { const w = s.id === 'tree' ? 1.5 : 1.15, y0 = low + u * .24, h = w * u * BO.ART[s.id][1] / BO.ART[s.id][0]; stand(s.id, s.x, y0 + h + s.y * Math.max(0, H - y0 - h), w); }
    if (wait > 0 && stage > 1) M.word(`Chặng ${stage}`, W / 2, Math.max(M.top + 34, road - u * 1.7), Math.min(44, W * .1));
  }
  function driver() {
    if (p.safe > 0 && Math.sin(t * 28) < -.2) return;
    const [sx, sy] = CAR.seat, [a, b, wy] = CAR.wheels, hop = Math.sin(dist * 7) * 1.1, w = 172, h = w * 390 / 380;
    g.save(); g.translate(carX * u, Y(p.y) + u * .4); g.rotate(p.lean); g.scale(CAR.k * u, CAR.k * u);
    g.save(); g.beginPath(); g.rect(-250, -400, 500, 400 + sy - 120 + hop); g.clip(); M.draw(pet, sx - 90, sy - 120 - h * .245 + hop, w); g.restore();
    M.draw('car', 0, -60 + hop, 180);
    for (const x of [a, b]) M.draw('wheel', x - 90, wy - 120, 42, dist * 5.3);
    g.restore();
  }

  M.add({
    id: 'race', name: 'Bunny giao rau', icon: 'car',
    about: 'Lái xe né đá, nhặt rau, giao tới từng nhà. Mỗi điểm 1 xu',
    tip: 'Vuốt lên xuống, rê chuột hoặc bấm phím lên xuống để đổi làn. Đi theo rau là an toàn!',
    coin: s => s, size,
    peek: () => ({ p, things, house, stage, path, carX, wide, v, u, road, CAR, BUMPS }),      // cho bài thử tự động
    start() {
      [...FOOD, ...Object.keys(BUMPS), 'car', 'wheel', 'cottage', 'tree', 'shrub', 'heart'].forEach(BO.assets.image);
      pet = BO.petSprite(BO.state);
      p = { lane: 1, y: 1, life: LIVES, safe: 0, slow: 0, lean: 0 };
      things = []; bits = []; sides = []; path = 1; v = 1.5; dist = t = das = acc = puff = gapUp = gapDown = 0; stage = 0;
      for (let x = rnd(1); x < wide + 1; x += rnd(3, 1.6)) sides.push(plant(x, true)); for (let x = rnd(1); x < wide + 1; x += rnd(2.2, .9)) sides.push(plant(x));
      nextStage();
    },
    key(k) { if (k === 'ArrowUp' || k === 'ArrowDown') { step(k === 'ArrowUp' ? -1 : 1); das = .24; } },
    /* Chuột: xe chạy tới làn có con trỏ. Cảm ứng: vuốt một đoạn là đổi một làn, chạm nhanh trên hoặc dưới xe cũng được */
    down(q) { acc = 0; tapped = true; this.move(q); },
    move(q) {
      if (!q.touch) { step(BO.clamp(Math.floor((q.y - road) / u), 0, 3) - p.lane); return; }
      if (!q.drag) return;
      acc += q.dy; const cell = Math.max(26, u * .55); if (Math.abs(acc) > 10) tapped = false;
      while (Math.abs(acc) >= cell) { const d = Math.sign(acc); acc -= d * cell; step(d); }
    },
    up(q) { if (q.touch && tapped) step(q.y < Y(p.y) ? -1 : 1); },
    update,
  });
})();
