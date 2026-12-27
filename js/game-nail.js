/* Mini-game "Tiệm nail của Bunny": mỗi ca đón vài vị khách. Khách đưa mẫu móng trong bóng nói, mình lau sơn cũ,
   dũa dáng, sơn, vẽ hoạ tiết, đính hạt cho giống mẫu rồi sấy. Làm giống và nhanh thì được nhiều tiền tip, làm chậm không bị thua.
   Muốn chỉnh thì sửa bảng ngay dưới đây: thêm màu sơn ở POLISH, thêm khách ở CLIENTS, độ khó ở order(). */
(() => {
  const M = BO.mini, g = M.g, sfx = n => BO.audio.sfx(n), rnd = (a = 1, b = 0) => b + Math.random() * (a - b), mix = a => [...a].sort(() => Math.random() - .5);
  const SHIFT = 4;                                                // số khách mỗi ca, người cuối là khách VIP
  const PAY = { nail: 8, heart: 2, perfect: 10, vip: 1.5 };       // điểm mỗi móng đúng, mỗi tim kiên nhẫn còn lại, thưởng giống hết, khách VIP nhân thêm
  const PATIENCE = { base: 18, step: 5, drop: 10 };               // giây chờ trước khi mất tim đầu tiên (cộng thêm theo số bước), rồi cứ drop giây mất một tim
  /* c = màu sơn, p = màu hoạ tiết vẽ lên màu đó */
  const POLISH = {
    rose:   { name: 'Hồng dâu',      c: '#F7A3AE', p: '#FFFBF2' },
    cherry: { name: 'Đỏ sơ ri',      c: '#DF5F6C', p: '#FFFBF2' },
    lav:    { name: 'Tím oải hương', c: '#BFA3E3', p: '#FFFBF2' },
    sky:    { name: 'Xanh trời',     c: '#9CCBEE', p: '#FFFBF2' },
    mint:   { name: 'Xanh bạc hà',   c: '#A5D8A8', p: '#FFFBF2' },
    butter: { name: 'Vàng bơ',       c: '#FAD978', p: '#FFFBF2' },
    milk:   { name: 'Trắng sữa',     c: '#FFFBF2', p: '#F7A3AE' },
    cocoa:  { name: 'Nâu ca cao',    c: '#A3705F', p: '#FFE3DF' },
  };
  const BARE = '#F6D3C4', UNIT = 60;      // màu móng mộc; UNIT = chiều dài móng trong khung vẽ, gốc (0, 0) ở chân móng, đầu móng hướng lên
  const SHAPES = {
    round:  { name: 'Tròn',      d: 'M-17 -8Q-17 5 0 5Q17 5 17 -8L18 -38Q18 -58 0 -58Q-18 -58 -18 -38Z' },
    square: { name: 'Vuông',     d: 'M-17 -8Q-17 5 0 5Q17 5 17 -8L18 -50Q18 -57 11 -57H-11Q-18 -57 -18 -50Z' },
    almond: { name: 'Hạnh nhân', d: 'M-17 -8Q-17 5 0 5Q17 5 17 -8L18 -30Q15 -54 0 -67Q-15 -54 -18 -30Z' },
    raw:    { d: 'M-17 -8Q-17 5 0 5Q17 5 17 -8L18 -47L10 -53L4 -47L-3 -56L-9 -49L-18 -53Z' },      // móng chưa dũa, không có trong mẫu
  };
  const PATTERNS = {
    french: { name: 'Đầu trắng', d: 'M-22 -36Q0 -50 22 -36V-72H-22Z' },
    dots:   { name: 'Chấm bi',   d: [[-10, -8], [9, -8], [0, -21], [-12, -33], [12, -33], [0, -46], [-12, -57], [12, -57]].map(([x, y]) => `M${x - 4} ${y}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z`).join('') },
    stripe: { name: 'Kẻ sọc',    d: [2, -20, -42, -64].map(y => `M-22 ${y}L22 ${y - 18}V${y - 9}L-22 ${y + 9}Z`).join('') },
    check:  { name: 'Ca rô',     d: 'M-12 8H-4V-70H-12ZM5 8H13V-70H5ZM-22 -8H22V-16H-22ZM-22 -28H22V-36H-22ZM-22 -48H22V-56H-22Z' },
    wave:   { name: 'Lượn sóng', d: 'M-22 -24Q-11 -36 0 -26Q11 -16 22 -28V10H-22Z' },
  };
  const STICKERS = { heart: 'Tim', ribbon: 'Nơ', star: 'Sao', st_daisy: 'Hoa cúc', st_bunny: 'Thỏ', st_bear: 'Gấu' };
  /* Khách: hình cus_*, eye = [cách trục giữa, cao], mouth và cheek = độ cao trong khung 200x210, side = má cách trục giữa, fur = màu lông tay, cuff = màu tay áo */
  const CLIENTS = [
    { id: 'cus_bear',  fur: '#D9A98A', cuff: '#F2C9A8', eye: [29, 94],  mouth: 113, cheek: 112, hi: 'Mình đi dự tiệc mật ong!' },
    { id: 'cus_cat',   fur: '#C3B6D6', cuff: '#F7A3AE', eye: [31, 98],  mouth: 112, cheek: 114, hi: 'Móng mèo phải thật xinh!' },
    { id: 'cus_frog',  fur: '#B5D9A0', cuff: '#C2DFF2', eye: [38, 48],  mouth: 104, cheek: 108, hi: 'Mình sắp hát ở hồ sen!' },
    { id: 'cus_sheep', fur: '#FBE5D8', cuff: '#DCCFF1', eye: [23, 102], mouth: 116, cheek: 118, side: 34, hi: 'Làm móng mềm như mây nha!' },
    { id: 'cus_dog',   fur: '#FFF3E2', cuff: '#FBDF9A', eye: [28, 98],  mouth: 112, cheek: 114, hi: 'Chiều nay mình đi chụp hình!' },
    { id: 'cus_fox',   fur: '#F5B183', cuff: '#C3DFB3', eye: [32, 98],  mouth: 118, cheek: 122, hi: 'Làm mình lấp lánh lên nha!' },
  ];
  const THANKS = { 3: 'Đẹp quá trời luôn!', 2: 'Xinh lắm, cảm ơn nha!', 1: 'Hơi khác mẫu, mà vẫn dễ thương!' };
  const STEPS = {
    clean:   { name: 'Lau',  hint: 'Rê bông qua từng móng để lau sơn cũ' },
    file:    { name: 'Dũa',  hint: 'Chọn dáng móng, rồi rê dũa qua từng móng' },
    paint:   { name: 'Sơn',  hint: 'Chọn màu, rồi quét kín từng móng' },
    pattern: { name: 'Vẽ',   hint: 'Chọn hoạ tiết, rồi chạm vào móng cần vẽ' },
    sticker: { name: 'Đính', hint: 'Chọn hạt, rồi chạm vào móng cần đính' },
  };
  /* Bàn tay trong khung 320x300: [gốc ngón, đầu ngón, bề rộng], từ ngón cái tới ngón út */
  const FINGERS = [[[112, 268], [40, 214], 58], [[112, 225], [94, 120], 56], [[160, 215], [158, 100], 58], [[208, 222], [222, 118], 56], [[244, 244], [282, 162], 50]];
  const PALM = new Path2D('M84 238C92 202 124 196 160 196C204 196 248 204 266 236C280 262 264 298 238 322V520H112V322C92 306 74 270 84 238Z');
  const PATH = Object.fromEntries(Object.entries(SHAPES).map(([k, s]) => [k, new Path2D(s.d)])), ART = Object.fromEntries(Object.entries(PATTERNS).map(([k, s]) => [k, new Path2D(s.d)]));
  /* Vị trí và góc của từng móng: chân móng lùi vào trong đầu ngón một chút */
  const SPOT = FINGERS.map(([[ax, ay], [bx, by], w]) => { const a = Math.atan2(bx - ax, ay - by); return { x: bx - Math.sin(a) * w * .2, y: by + Math.cos(a) * w * .2, a, s: w / 50 }; });
  /* Lưới ô để biết đã quét kín móng chưa */
  const R = 13, probe = document.createElement('canvas').getContext('2d'), CELLS = Object.fromEntries(Object.keys(PATH).map(k => {
    const list = []; for (let y = -66; y <= 4; y += 7) for (let x = -15; x <= 15; x += 7.5) if (probe.isPointInPath(PATH[k], x, y)) list.push([x, y]); return [k, list];
  }));

  let S, T, hs = 1, hx = 0, hy = 0, wide = false, queue = [], c = null, idx = 0, bits = [], pet = null, cur = null, from = null, lock = false, sel = -1, t = 0, hop = 0, noise = 0;

  /* ---------- Thanh dụng cụ bên dưới ---------- */
  const bar = document.createElement('div'); bar.id = 'nailBar'; bar.innerHTML = '<p id="nailHint"></p><div class="nailTools" role="group" aria-label="Các bước làm móng"></div><div class="nailPick" role="group" aria-label="Chọn mẫu"></div>';
  document.getElementById('mini').insertBefore(bar, document.getElementById('miniPaused'));
  const [hintEl, toolsEl, pickEl] = bar.children, svg = (box, body) => `<svg viewBox="${box}" fill="none" stroke="${BO.INK}" stroke-width="3" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const nailSvg = (shape, fill, extra = '') => svg('-24 -72 48 82', `<path d="${SHAPES[shape].d}" fill="${fill}"/>${extra}<path d="${SHAPES[shape].d}"/>`);
  const ICON = { clean: () => BO.assets.html('nl_cotton'), file: () => BO.assets.html('nl_file'), paint: () => BO.assets.html('nail'), pattern: () => patternSvg('dots'), sticker: () => BO.assets.html('st_daisy') };
  const patternSvg = (k, c = 'rose') => nailSvg('round', POLISH[c].c, `<clipPath id="nc-${k}"><path d="${SHAPES.round.d}"/></clipPath><path clip-path="url(#nc-${k})" d="${PATTERNS[k].d}" fill="${POLISH[c].p}" stroke="none"/>`);
  const PICKS = {
    file:    () => ['round', 'square', 'almond'].map(k => [k, SHAPES[k].name, nailSvg(k, BARE)]),
    paint:   () => Object.entries(POLISH).map(([k, p]) => [k, p.name, svg('0 0 44 56', `<path d="M17 25V8Q17 3 22 3Q27 3 27 8V25Z" fill="#FFFBF2"/><path d="M12 23H32Q42 28 42 39Q42 53 31 53H13Q2 53 2 39Q2 28 12 23Z" fill="${p.c}"/>`)]),
    pattern: () => Object.entries(PATTERNS).map(([k, p]) => [k, p.name, patternSvg(k)]),
    sticker: () => Object.entries(STICKERS).map(([k, name]) => [k, name, BO.assets.html(k)]),
  };
  const working = () => M.running && !M.paused && c?.phase === 'work';
  const same = (n, o) => n.shape === c.shape && n.color === o.color && n.pattern === o.pattern && n.sticker === o.sticker;
  const painted = () => c.nails.every(n => n.color), matched = () => c.nails.every((n, i) => same(n, c.order[i]));

  function refresh() {
    const on = c && c.phase === 'work', ready = on && painted();
    toolsEl.innerHTML = (c?.steps || ['clean', 'file', 'paint']).map((k, i) => `<button type="button" data-step="${k}" class="${on && c.step === k ? 'on' : ''}" aria-pressed="${!!on && c.step === k}" ${on && i <= c.far ? '' : 'disabled'}>${ICON[k]()}<span>${STEPS[k].name}</span></button>`).join('')
      + `<button type="button" class="btn${ready && matched() ? ' go' : ''}" data-done ${ready ? '' : 'disabled'}>Xong</button>`;
    const picks = on && PICKS[c.step], pick = on && c.pick[c.step];
    pickEl.innerHTML = picks ? picks().map(([k, name, pic]) => `<button type="button" data-pick="${k}" class="${pick === k ? 'on' : ''}" aria-pressed="${pick === k}" aria-label="${name}" title="${name}">${pic}</button>`).join('') : on ? `<span>Đã sạch <b>${c.nails.filter(n => !n.old).length}</b>/5 móng</span>` : '';
    pickEl.classList.toggle('ask', !!picks && !pick);
    say(!c || !on ? (c?.phase === 'dry' ? 'Đang sấy cho khô nè' : c?.phase === 'show' ? 'Khách soi bộ móng mới' : 'Có khách tới tiệm') : ready && matched() ? 'Giống mẫu rồi! Bấm Xong để sấy móng' : STEPS[c.step].hint);
  }
  const say = s => { if (hintEl.textContent !== s) hintEl.textContent = s; };
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled || !working()) return;
    if (b.dataset.step) { c.step = b.dataset.step; sfx('click'); }
    else if (b.dataset.pick) { c.pick[c.step] = b.dataset.pick; sfx('pop'); }
    else return dry();
    refresh();
  });

  /* ---------- Khách và mẫu móng ---------- */
  /* k = khách thứ mấy trong ca. 0: một màu. 1: hai màu và hoạ tiết. 2: hai màu và hạt đính. 3: đủ hết */
  function order(k) {
    const [a, b] = mix(Object.keys(POLISH)), spots = BO.pick([[2], [1, 3], [0, 4], [2, 3], [1, 2]]), pat = BO.pick(Object.keys(PATTERNS)), st = BO.pick(Object.keys(STICKERS));
    return FINGERS.map((_, i) => {
      const hot = k > 0 && spots.includes(i);
      return { color: hot ? b : a, pattern: (k === 1 && hot) || (k === 3 && !hot) ? pat : null, sticker: k >= 2 && hot ? st : null };
    });
  }
  function arrive() {
    const def = queue[idx], k = idx, nails = order(k), old = BO.pick(Object.keys(POLISH));
    c = { def, vip: k === SHIFT - 1, shape: BO.pick(['round', 'square', 'almond']), order: nails, phase: 'in', t: 0, wait: 0, hearts: 5, far: 0, step: 'clean', pick: {}, steps: ['clean', 'file', 'paint'], stars: 0,
      nails: nails.map(() => ({ old, shape: 'raw', color: null, pattern: null, sticker: null, wet: null, rub: 0, pop: 0 })) };
    if (nails.some(n => n.pattern)) c.steps.push('pattern');
    if (nails.some(n => n.sticker)) c.steps.push('sticker');
    c.calm = PATIENCE.base + PATIENCE.step * c.steps.length;
    sel = -1; lock = true; sfx('bell'); refresh();
  }
  function phase(p) { c.phase = p; c.t = 0; refresh(); }
  function dry() { lock = true; c.nails.forEach(n => n.wet = null); sfx('whoosh'); phase('dry'); }
  function pay() {
    let sum = 0;
    c.nails.forEach((n, i) => { const o = c.order[i], list = [n.shape === c.shape, n.color === o.color]; for (const k of ['pattern', 'sticker']) if (n[k] || o[k]) list.push(n[k] === o[k]); sum += Math.round(PAY.nail * list.filter(Boolean).length / list.length); });
    const perfect = matched(), pts = Math.round((sum + c.hearts * PAY.heart + (perfect ? PAY.perfect : 0)) * (c.vip ? PAY.vip : 1));
    c.stars = perfect ? (c.hearts > 2 ? 3 : 2) : sum >= PAY.nail * 5 * .7 ? 2 : 1; c.pts = pts;
    phase('show'); M.point(pts); hop = 1; sfx(c.stars === 3 ? 'level' : 'coin'); M.pop('+' + pts, S.cx, S.y + S.h * .3, 'food');
    for (let i = 0; i < 5; i++) spark(i, 4);
  }

  /* ---------- Làm móng ---------- */
  const toScreen = (i, x, y) => { const s = SPOT[i], u = Math.cos(s.a), v = Math.sin(s.a); return [hx + (s.x + (x * u - y * v) * s.s) * hs, hy + (s.y + (x * v + y * u) * s.s) * hs]; };
  function hit(px, py) {
    for (let i = 0; i < 5; i++) {
      const s = SPOT[i], X = (px - hx) / hs - s.x, Y = (py - hy) / hs - s.y, u = Math.cos(s.a), v = Math.sin(s.a), x = (X * u + Y * v) / s.s, y = (Y * u - X * v) / s.s;
      if (Math.abs(x) < 27 && y > -78 && y < 18) return { i, x, y };
    }
    return null;
  }
  function spark(i, n = 6) { const [x, y] = toScreen(i, 0, -30); for (let k = 0; k < n; k++) { const a = rnd(6.3), v = rnd(130, 60); bits.push({ id: k % 3 ? 'star' : 'heart', x: x + Math.cos(a) * 14, y: y + Math.sin(a) * 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: rnd(.75, .45), s: rnd(22, 13) }); } }
  function finishNail(i) { const n = c.nails[i]; n.wet = null; n.rub = 0; n.pop = 1; spark(i); sfx('pop'); next(); refresh(); }
  /* Xong một bước cho cả năm móng thì tự sang bước kế, chỉ lần đầu, sau đó muốn quay lại bước nào cũng được */
  function next() {
    const k = c.step, i = c.steps.indexOf(k), all = f => c.nails.every(f);
    const ok = k === 'clean' ? all(n => !n.old) : k === 'file' ? all(n => n.shape !== 'raw') : k === 'paint' ? painted() : all((n, j) => n[k] === c.order[j][k]);
    if (!ok || i !== c.far || i === c.steps.length - 1) return;
    c.far = i + 1; c.step = c.steps[c.far]; lock = true;
  }
  function coat(i, x, y, color, joined, done) {
    const n = c.nails[i], cells = CELLS[n.shape];
    if (n.wet?.c !== color) n.wet = { c: color, pts: [], hit: new Set() };
    const w = n.wet, l = w.pts[w.pts.length - 1];
    if (!joined && l) w.pts.push(null);
    if (!joined || !l || Math.hypot(l[0] - x, l[1] - y) > 2.5) w.pts.push([x, y]);
    cells.forEach(([a, b], k) => { if (Math.hypot(a - x, b - y) < R) w.hit.add(k); });
    if (w.hit.size >= cells.length * .7) done(n);
  }
  function chirp(name, gap = .13) { if (t - noise > gap) { noise = t; sfx(name); } }
  /* Một chấm của dụng cụ lên móng i tại (x, y). step = quãng đường vừa rê, joined = nối tiếp chấm trước trên cùng móng, tap = vừa chạm xuống */
  function touch(i, x, y, step, joined, tap) {
    const n = c.nails[i], k = c.step, pick = c.pick[k];
    if (k === 'clean') { if (n.old) { chirp('rub'); coat(i, x, y, BARE, joined, n => { n.old = null; finishNail(i); }); } return; }
    if (!pick) { if (tap) { sfx('no'); pickEl.classList.remove('ask'); void pickEl.offsetWidth; pickEl.classList.add('ask'); } return; }
    if (k === 'file') {
      if (n.shape === pick) return;
      n.rub += step + (tap ? 22 : 0); chirp('rub');
      if (Math.random() < .5) { const [a, b] = toScreen(i, x, y); bits.push({ c: '#FFFBF2', x: a, y: b, vx: rnd(50, -50), vy: rnd(10, -60), life: rnd(.5, .25), s: rnd(3.5, 1.5) }); }
      if (n.rub > 74) { n.shape = pick; finishNail(i); }
    } else if (k === 'paint') {
      if (n.color === pick) { n.wet = null; return; }
      chirp('water', .3); coat(i, x, y, POLISH[pick].c, joined, n => { n.color = pick; finishNail(i); });
    } else if (tap || !joined) {
      const v = tap && n[k] === pick ? null : pick;
      if (n[k] !== v) { n[k] = v; if (v) finishNail(i); else { sfx('click'); refresh(); } }
    }
  }
  function drag(p) {
    const a = from || p, d = Math.hypot(p.x - a.x, p.y - a.y), m = Math.max(1, Math.ceil(d / (5 * hs)));
    for (let j = 1; j <= m && !lock && working(); j++) {
      const h = hit(a.x + (p.x - a.x) * j / m, a.y + (p.y - a.y) * j / m);
      if (h) touch(h.i, h.x, h.y, d / m / hs, last === h.i); last = h ? h.i : -1;
    }
    from = { x: p.x, y: p.y };
  }
  let last = -1;

  /* ---------- Vẽ ---------- */
  function size() {
    const { W, H, top } = M, room = H - top - bar.offsetHeight; wide = W > H * 1.05;
    if (wide) { S = { x: 0, y: top, w: W * .46, h: room }; T = { x: W * .46, y: top + 4, w: W * .54 - 12, h: room - 4 }; }
    else { const h = BO.clamp(room * .43, 150, 300); S = { x: 0, y: top, w: W, h }; T = { x: 0, y: top + h, w: W, h: room - h }; }
    S.cs = Math.min(S.h * .78, S.w * .46, 250); S.cx = S.x + Math.max(S.cs * .53, S.w * .23); S.floor = S.y + S.h - Math.min(34, S.h * .16);
    hs = Math.min((T.w - 12) / 346, (T.h - 14) / 256, 1.75); hx = T.x + T.w / 2 - 149 * hs; hy = T.y + Math.max(10 - 34 * hs, (T.h - 350 * hs) / 2);
  }
  const box = (x, y, w, h, r, fill, line = 3) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); if (line) { g.lineWidth = line; g.strokeStyle = BO.INK; g.stroke(); } };
  function text(str, x, y, w, px, lines) {
    g.font = `700 ${px}px "Baloo 2","Segoe UI",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#6F4643';
    const out = ['']; for (const word of str.split(' ')) { const k = out.length - 1, s = out[k] ? out[k] + ' ' + word : word; if (g.measureText(s).width > w && out[k] && out.length < lines) out.push(word); else out[k] = s; }
    out.forEach((s, i) => g.fillText(s, x, y + (i - (out.length - 1) / 2) * px * 1.12, w));
  }
  /* Vẽ một móng tại gốc toạ độ hiện tại. n = { shape, old, color, pattern, sticker, wet } */
  function nail(n) {
    const p = PATH[n.shape];
    g.fillStyle = n.old ? POLISH[n.old].c : n.color ? POLISH[n.color].c : BARE; g.fill(p);
    g.save(); g.clip(p);
    if (n.old) { g.fillStyle = BARE; for (const [x, y, r] of [[-13, -44, 9], [9, -50, 8], [14, -16, 7], [-8, -2, 7], [-2, -28, 5]]) { g.beginPath(); g.ellipse(x, y, r, r * .72, .5, 0, 7); g.fill(); } }
    if (n.wet) {
      g.strokeStyle = n.wet.c; g.lineWidth = R * 2; g.lineCap = g.lineJoin = 'round'; g.beginPath(); let pen = false;
      for (const q of n.wet.pts) { if (!q) { pen = false; continue; } if (pen) g.lineTo(...q); else { g.moveTo(...q); g.lineTo(q[0] + .1, q[1]); } pen = true; }
      g.stroke();
    }
    if (n.pattern) { g.fillStyle = POLISH[n.color].p; g.fill(ART[n.pattern]); }
    g.restore();
    g.lineWidth = 2.7; g.lineJoin = 'round'; g.strokeStyle = BO.INK; g.stroke(p);
    if (n.sticker) M.draw(n.sticker, 0, -UNIT * .42, 28);
  }
  function guest() {
    const d = c.def, k = S.cs / 200, slide = c.phase === 'in' ? 1 - Math.min(1, c.t / .8) : c.phase === 'out' ? Math.min(1, c.t / .6) : 0, joy = c.phase === 'show';
    const x = S.cx - (S.cx + S.cs * .7) * slide ** 2, y = S.floor - 208 * k + Math.abs(Math.sin(c.t * (slide ? 12 : joy ? 9 : 0))) * -k * (joy && c.stars < 2 ? 0 : 9) + Math.sin(t * 2.2) * k * 1.4;
    M.draw(d.id, x, y + 105 * k + 2, S.cs);
    if (c.vip) M.draw('crown', x, y + 26 * k, S.cs * .3);
    g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#6B4A48';
    const [ex, ey] = d.eye, sad = c.phase === 'work' && c.hearts < 3, shut = joy || t % 3.4 < .13;
    for (const m of [-1, 1]) {
      g.fillStyle = '#F59AA6'; g.globalAlpha = .55; g.beginPath(); g.ellipse(m * (d.side || 47), d.cheek, 11, 7, 0, 0, 7); g.fill(); g.globalAlpha = 1;
      if (shut) { g.lineWidth = 4.4; g.beginPath(); if (joy) g.arc(m * ex, ey + 4, 8, 3.5, 5.93); else { g.moveTo(m * ex - 7, ey); g.lineTo(m * ex + 7, ey); } g.stroke(); }
      else { g.fillStyle = '#6B4A48'; g.beginPath(); g.ellipse(m * ex, ey, 7.2, 8.6, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(m * ex + 2.2, ey - 3, 2.6, 0, 7); g.fill(); }
      if (sad && d.id !== 'cus_frog') { g.lineWidth = 3.6; g.beginPath(); g.moveTo(m * (ex - 8), ey - 17); g.lineTo(m * (ex + 7), ey - 13); g.stroke(); }
    }
    g.lineWidth = 3.6; const my = d.mouth;
    if (joy) { g.fillStyle = '#DF7F86'; g.beginPath(); g.moveTo(-11, my); g.quadraticCurveTo(0, my + 22, 11, my); g.closePath(); g.fill(); g.stroke(); }
    else { g.fillStyle = '#6B4A48'; if (d.id !== 'cus_frog') { g.beginPath(); g.ellipse(0, my - 5, 5, 3.6, 0, 0, 7); g.fill(); } g.beginPath(); if (sad) { g.moveTo(-8, my + 9); g.quadraticCurveTo(0, my + 2, 8, my + 9); } else { g.moveTo(-9, my + 3); g.quadraticCurveTo(-4.5, my + 10, 0, my + 3); g.quadraticCurveTo(4.5, my + 10, 9, my + 3); } g.stroke(); }
    g.restore();
  }
  /* Bóng nói: lời khách và mẫu năm móng, xếp đúng thứ tự năm ngón trên bàn. Móng nào giống mẫu rồi thì có dấu tích */
  const talk = () => { const x = S.cx + S.cs * .5 + 4, w = Math.min(S.x + S.w - x - 10, 330); return [x, S.y + 26, w, Math.min(S.h * .56, w * .62, 190)]; };
  function bubble() {
    const [x, y, w, h] = talk(), px = BO.clamp(w * .072, 13, 19), show = c.phase === 'show';
    g.save(); const k = Math.min(1, c.t / .25); if (c.phase === 'work' && c.fresh > 0) { g.translate(x, y + h * .6); g.scale(1 - c.fresh, 1 - c.fresh); g.translate(-x, -y - h * .6); }
    box(x, y, w, h, 18, '#FFFBF2');
    g.beginPath(); g.moveTo(x + 1.6, y + h * .52); g.lineTo(x - 13, y + h * .66); g.lineTo(x + 1.6, y + h * .72); g.fillStyle = '#FFFBF2'; g.fill(); g.lineWidth = 3; g.strokeStyle = BO.INK; g.lineJoin = 'round'; g.stroke();
    if (show) {
      text(THANKS[c.stars], x + w / 2, y + h * .3, w - 18, px, 2);
      for (let i = 0; i < 3; i++) { const on = i < c.stars, z = on ? Math.min(1, Math.max(0, c.t - .15 - i * .18) / .2) : 1; M.draw('star', x + w / 2 + (i - 1) * w * .26, y + h * .7, w * .24 * z, 0, on ? 1 : .22); }
    } else {
      text(c.vip ? 'Khách VIP: ' + c.def.hi.toLowerCase().replace(/^./, s => s.toUpperCase()) : c.def.hi, x + w / 2, y + h * .19, w - 14, px, 2);
      const cell = (w - 12) / 5, s = Math.min(cell / 42, h * .56 / 76);
      c.order.forEach((o, i) => {
        const X = x + 6 + cell * (i + .5), Y = y + h * .9; g.save(); g.translate(X, Y - 5 * s); g.scale(s, s); nail({ shape: c.shape, ...o }); g.restore();
        if (c.phase !== 'in' && same(c.nails[i], o)) { g.beginPath(); g.arc(X + 14 * s, Y - 4 * s, 7.5, 0, 7); g.fillStyle = '#6DB07A'; g.fill(); g.lineWidth = 2.2; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.beginPath(); g.moveTo(X + 14 * s - 3.4, Y - 4 * s); g.lineTo(X + 14 * s - .8, Y - 4 * s + 2.8); g.lineTo(X + 14 * s + 3.6, Y - 4 * s - 2.8); g.stroke(); }
      });
    }
    g.restore();
  }
  function hand() {
    const lift = c.phase === 'in' ? 1 - Math.max(0, Math.min(1, (c.t - .3) / .5)) : c.phase === 'out' ? Math.min(1, c.t / .4) : 0, dy = lift ** 2 * (T.h + 60);
    g.save(); g.translate(hx, hy + dy); g.scale(hs, hs); g.lineCap = g.lineJoin = 'round';
    for (const [extra, color] of [[6, BO.INK], [0, c.def.fur]]) {
      g.strokeStyle = g.fillStyle = color; for (const [a, b, w] of FINGERS) { g.lineWidth = w + extra; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
      if (extra) { g.lineWidth = extra; g.stroke(PALM); } g.fill(PALM);
    }
    /* Tay áo có viền ren */
    g.lineWidth = 3; g.strokeStyle = BO.INK; g.fillStyle = c.def.cuff; g.beginPath(); g.moveTo(94, 352); g.quadraticCurveTo(174, 334, 256, 352); g.lineTo(264, 660); g.lineTo(86, 660); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#FFFBF2'; g.beginPath(); g.moveTo(88, 346); for (let i = 0; i < 6; i++) g.quadraticCurveTo(88 + 29 * (i + .5), 382, 88 + 29 * (i + 1), 350); g.lineTo(262, 340); g.quadraticCurveTo(175, 322, 88, 340); g.fill(); g.stroke();
    c.nails.forEach((n, i) => {
      const s = SPOT[i], z = s.s * (1 + Math.sin(Math.min(1, n.pop) * Math.PI) * .14), shake = c.step === 'file' && n.rub > 0 && cur?.drag ? Math.sin(t * 60) * .8 : 0;
      g.save(); g.translate(s.x + shake, s.y); g.rotate(s.a); g.scale(z, z); nail(n);
      if (sel === i && c.phase === 'work') { g.setLineDash([6, 5]); g.lineWidth = 3; g.strokeStyle = '#EE848C'; g.beginPath(); g.roundRect(-26, -74, 52, 86, 18); g.stroke(); g.setLineDash([]); }
      g.restore();
    });
    g.restore();
    if (c.phase === 'dry') {
      const k = Math.min(1, c.t / .3) * Math.min(1, Math.max(0, (1.7 - c.t) / .25)), w = Math.min(430 * hs, T.w * 1.2), y = hy + 236 * hs - w * .283 - (1 - k) * (w * .6 + 60);
      g.save(); g.globalAlpha = k * (.26 + Math.sin(c.t * 14) * .08); g.fillStyle = '#C9B3F2'; g.fillRect(T.x + T.w / 2 - w * .4, y + w * .2, w * .8, M.H); g.restore();
      M.draw('nl_dryer', T.x + T.w / 2, y, w);
    }
  }
  function tool() {
    if (!cur || c.phase !== 'work' || !(cur.drag || cur.mouse) || cur.y < T.y) return;
    const { x, y } = cur, k = c.step, z = Math.max(.8, hs);
    if (k === 'clean') M.draw('nl_cotton', x, y, 46 * z);
    else if (k === 'file') { g.save(); g.translate(x, y); g.rotate(-.5); M.draw('nl_file', 0, 42 * z, 44 * z); g.restore(); }
    else if (k === 'sticker') { if (c.pick.sticker) M.draw(c.pick.sticker, x, y, 30 * z, 0, .8); }
    else {
      const ink = k === 'paint' ? POLISH[c.pick.paint]?.c : '#FFFBF2';
      g.save(); g.translate(x, y); g.rotate(-.5); g.scale(z * .55, z * .55); g.fillStyle = ink || '#EBDCC8'; g.strokeStyle = BO.INK; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-10, 38); g.quadraticCurveTo(-14, 10, 0, -4); g.quadraticCurveTo(14, 10, 10, 38); g.closePath(); g.fill(); g.stroke();
      M.draw('nl_brush', 0, 70, 80); g.restore();
    }
  }
  function paint() {
    const { W, H } = M; g.clearRect(0, 0, W, H);
    /* Mái hiên sọc */
    const awn = wide ? S.w + 20 : W, aw = awn / Math.max(6, Math.round(awn / 54)); g.lineWidth = 3; g.strokeStyle = BO.INK;
    for (let i = 0; i * aw < awn - 1; i++) { g.beginPath(); g.moveTo(i * aw, S.y - 6); g.lineTo(i * aw, S.y + 5); g.ellipse((i + .5) * aw, S.y + 5, aw / 2, 12, 0, Math.PI, 0, true); g.lineTo((i + 1) * aw, S.y - 6); g.fillStyle = i % 2 ? '#FFFBF2' : '#FFC9C8'; g.fill(); g.stroke(); }
    /* Bunny và khách đứng sau quầy. Màn hình thấp quá, bóng nói che hết chỗ thì không vẽ Bunny */
    const [, ty, , th] = talk(), gap = S.floor - ty - th, bw = Math.min((gap + 14) / .78, S.w * .34, 190), bx = S.x + S.w - bw * .56, sl = S.cx + S.cs * .4, sw = Math.min(bx - bw * .46 - sl, gap / .46, 230);
    if (sw > 60) M.draw('nl_shelf', (sl + bx - bw * .46) / 2, S.floor - sw * .23, sw);
    if (bw > 70) M.draw(pet, bx, S.floor - bw * .42 - Math.abs(Math.sin(hop * 9)) * hop * 14, bw, Math.sin(t * 2) * .02);
    guest();
    const cy = S.floor; box(-6, cy, (wide ? S.w : W) + (wide ? 6 : 12), M.H, 0, '#F6D9C6'); box(-6, cy, (wide ? S.w : W) + (wide ? 6 : 12), 12, 0, '#FFFBF2');
    if (c.phase !== 'out') for (let i = 0; i < 5; i++) M.draw('heart', S.cx + (i - 2) * 20, cy + (S.y + S.h - cy + 12) / 2, 19, 0, i < c.hearts ? 1 : .22);
    if (c.phase !== 'in' && c.phase !== 'out') bubble();
    /* Bàn làm móng và khăn lót */
    box(wide ? T.x - 4 : -6, T.y, wide ? W - T.x + 10 : W + 12, H - T.y + 10, wide ? 22 : 0, '#FFF6EA');
    const kw = Math.min(T.w - 8, 340 * hs), kx = T.x + (T.w - kw) / 2, ky = hy + 96 * hs; g.save(); g.beginPath(); g.roundRect(kx, ky, kw, H, 24); g.fillStyle = '#FFDDDC'; g.fill(); g.clip(); g.fillStyle = '#FFCFD0'; for (let x = kx + 14; x < kx + kw; x += 36) g.fillRect(x, ky, 14, H); g.restore(); g.beginPath(); g.roundRect(kx, ky, kw, H, 24); g.lineWidth = 3; g.strokeStyle = BO.INK; g.stroke();
    g.save(); g.beginPath(); g.rect(wide ? T.x - 2 : 0, T.y + 1.5, W, H); g.clip(); hand(); g.restore();
    for (const b of bits) { if (b.id) M.draw(b.id, b.x, b.y, b.s, 0, Math.min(1, b.life * 4)); else { g.globalAlpha = Math.min(1, b.life * 4); g.fillStyle = b.c; g.strokeStyle = BO.INK; g.lineWidth = 1.2; g.beginPath(); g.arc(b.x, b.y, b.s, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; } }
    tool();
  }

  function update(dt) {
    t += dt; c.t += dt; hop = Math.max(0, hop - dt * .8); if (c.fresh > 0) c.fresh = Math.max(0, c.fresh - dt * 5);
    for (const n of c.nails) if (n.pop) n.pop = Math.max(0, n.pop - dt * 3.2);
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 150 * dt; b.life -= dt; } bits = bits.filter(b => b.life > 0);
    if (c.phase === 'in') { if (c.t > .9) { phase('work'); c.fresh = 1; } }
    else if (c.phase === 'work') { c.wait += dt; c.hearts = BO.clamp(5 - Math.ceil((c.wait - c.calm) / PATIENCE.drop), 1, 5); }
    else if (c.phase === 'dry') { if (c.t > 1.7) pay(); }
    else if (c.phase === 'show') { if (c.t > 2.4) phase('out'); }
    else if (c.t > .65) { idx++; if (idx >= SHIFT) return M.over(); arrive(); }
    M.info(`Khách <b>${idx + 1}/${SHIFT}</b>`); paint();
  }

  M.add({
    id: 'nail', name: 'Tiệm nail của Bunny', icon: 'nail',
    about: 'Đón khách, làm móng theo mẫu khách thích. Mỗi điểm 1 xu',
    tip: 'Nhìn mẫu móng trong bóng nói của khách rồi làm cho giống nha!',
    coin: s => s, size, update,
    peek: () => ({ c, idx, T, S, hs, SHIFT, POLISH, SHAPES, PATTERNS, STICKERS, toScreen, working: working() }),      // cho bài thử tự động
    start() {
      [...CLIENTS.map(d => d.id), 'nl_shelf', 'nl_dryer', 'nl_cotton', 'nl_file', 'nl_brush', 'crown', ...Object.keys(STICKERS)].forEach(BO.assets.image);
      pet = BO.petSprite(BO.state); queue = mix(CLIENTS).slice(0, SHIFT); idx = 0; bits = []; cur = from = null; t = hop = noise = 0;
      arrive(); size();
    },
    down(p) {
      cur = { x: p.x, y: p.y, drag: true, mouse: !p.touch }; from = { x: p.x, y: p.y }; lock = false; sel = -1;
      const h = working() && hit(p.x, p.y); last = h ? h.i : -1; if (h) touch(h.i, h.x, h.y, 0, false, true);
    },
    move(p) { cur = { x: p.x, y: p.y, drag: p.drag, mouse: !p.touch }; if (p.drag && working()) drag(p); else from = { x: p.x, y: p.y }; },
    up(p) { cur = p.touch ? null : { x: p.x, y: p.y, mouse: true }; from = null; last = -1; },
    /* Bàn phím: mũi tên chọn móng, phím cách làm luôn cả móng */
    key(k) {
      if (!working()) return;
      if (k === 'ArrowLeft' || k === 'ArrowRight') { sel = sel < 0 ? 0 : (sel + (k === 'ArrowLeft' ? 4 : 1)) % 5; sfx('tick'); return; }
      if (k !== 'Space' || sel < 0) return;
      lock = false; const i = sel, step = c.step;
      if (step === 'clean' || step === 'paint') { for (let y = 0; y >= -60 && c.step === step && (step === 'clean' ? c.nails[i].old : c.nails[i].color !== c.pick.paint); y -= 5) for (const x of [-10, 0, 10]) { if (c.step !== step || (step === 'paint' && !c.pick.paint)) break; touch(i, x, y, 0, true, false); } if (step === 'paint' && !c.pick.paint) touch(i, 0, 0, 0, false, true); }
      else touch(i, 0, -30, 80, false, true);
    },
  });
})();
