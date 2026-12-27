/* Mini-game "Xếp khối kẹo": khối rơi xuống, xếp đầy một hàng ngang thì hàng đó biến mất.
   Chạm để xoay, kéo ngang để di chuyển, kéo xuống để rơi nhanh, vuốt mạnh xuống để thả. Có nút trên màn hình và phím mũi tên. */
(() => {
  const M = BO.mini, g = M.g, sfx = n => BO.audio.sfx(n);
  const COLS = 10, ROWS = 18, HIDE = 2;                       // HIDE: hàng ẩn phía trên để khối mới chui xuống
  const KINDS = [
    { c: '#C2DFF2', n: 4, s: [[0, 1], [1, 1], [2, 1], [3, 1]] }, { c: '#FBDF9A', n: 2, s: [[0, 0], [1, 0], [0, 1], [1, 1]] },
    { c: '#DCCFF1', n: 3, s: [[1, 0], [0, 1], [1, 1], [2, 1]] }, { c: '#C3DFB3', n: 3, s: [[1, 0], [2, 0], [0, 1], [1, 1]] },
    { c: '#EE848C', n: 3, s: [[0, 0], [1, 0], [1, 1], [2, 1]] }, { c: '#FFC2C6', n: 3, s: [[0, 0], [0, 1], [1, 1], [2, 1]] },
    { c: '#F7B27A', n: 3, s: [[2, 0], [0, 1], [1, 1], [2, 1]] },
  ];
  const PRIZE = [0, 8, 20, 34, 50], PRAISE = ['', 'Xong 1 hàng!', '2 hàng liền!', '3 hàng, giỏi quá!', '4 hàng, đỉnh luôn!'];
  let c = 30, bx = 0, by = 0, tall = true;                     // cỡ ô và góc bảng
  let grid, bag, cur, next, lines, level, fall, lock, das, clear, joy, pet, drag;

  function size() {
    const { W, H } = M;
    tall = H > W * 1.05;
    const low = tall ? M.pad.offsetHeight + 24 : 10;
    c = Math.floor(tall ? Math.min((W - 22) / COLS, (H - M.top - low - 6) / (ROWS + 2.5)) : Math.min((H - 20) / ROWS, 42));
    bx = Math.round((W - c * COLS) / 2);
    by = Math.round(tall ? M.top + 6 + c * 2.5 + Math.max(0, (H - M.top - low - 6 - c * (ROWS + 2.5)) / 2) : (H - c * ROWS) / 2);
  }
  const blank = () => Array(COLS).fill(-1);
  const draw7 = () => { if (!bag.length) { bag = KINDS.map((_, i) => i); for (let i = 6; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } } return bag.pop(); };      // rút đủ 7 loại rồi mới lặp lại
  const fits = (s, x, y) => s.every(([a, b]) => { const X = x + a, Y = y + b; return X >= 0 && X < COLS && Y < ROWS + HIDE && (Y < 0 || grid[Y][X] < 0); });
  function spawn() {
    const k = next; next = draw7();
    cur = { k, s: KINDS[k].s, x: Math.floor((COLS - KINDS[k].n) / 2), y: HIDE - 2 };
    fall = 0; lock = 0;
    if (!fits(cur.s, cur.x, cur.y)) { cur = null; paint(); sfx('no'); M.over(); }
  }
  function go(dx, dy) {
    if (!cur || !fits(cur.s, cur.x + dx, cur.y + dy)) return false;
    cur.x += dx; cur.y += dy; lock = 0; return true;
  }
  function turn() {
    if (!cur) return;
    const n = KINDS[cur.k].n, s = cur.s.map(([x, y]) => [n - 1 - y, x]);
    for (const [kx, ky] of [[0, 0], [1, 0], [-1, 0], [0, -1], [2, 0], [-2, 0], [1, -1], [-1, -1], [0, -2]]) {       // vướng tường hay khối khác thì thử nhích ra
      if (!fits(s, cur.x + kx, cur.y + ky)) continue;
      cur.s = s; cur.x += kx; cur.y += ky; lock = 0; sfx('click'); return;
    }
  }
  const floorOf = () => { let y = cur.y; while (fits(cur.s, cur.x, y + 1)) y++; return y; };
  function slam() { if (cur) { cur.y = floorOf(); settle(); } }
  function settle() {
    for (const [a, b] of cur.s) if (cur.y + b >= 0) grid[cur.y + b][cur.x + a] = cur.k;
    cur = null; drag = null; M.held.delete('ArrowDown'); sfx('thump');
    const full = grid.flatMap((r, i) => r.every(v => v >= 0) ? [i] : []);
    if (!full.length) return spawn();
    clear = { rows: full, t: .32 };
    const n = full.length; lines += n; joy = 1; level = 1 + Math.floor(lines / 8);
    M.point(PRIZE[n]); sfx(n > 2 ? 'rare' : 'level'); M.pop(PRAISE[n], bx + c * 5, by + (full[0] - HIDE) * c - 10); M.pop('+' + PRIZE[n], bx + c * 5, by + (full[0] - HIDE) * c + 24, 'food');
  }

  function update(dt) {
    joy = Math.max(0, joy - dt);
    if (clear) { if ((clear.t -= dt) <= 0) { grid = grid.filter((_, i) => !clear.rows.includes(i)); while (grid.length < ROWS + HIDE) grid.unshift(blank()); clear = null; spawn(); if (!M.running) return; } }
    else if (cur) {
      const H = M.held, dir = (H.has('ArrowRight') ? 1 : 0) - (H.has('ArrowLeft') ? 1 : 0);
      if (dir) { das -= dt; while (das <= 0) { go(dir, 0); das += .05; } }
      const pace = H.has('ArrowDown') ? .045 : Math.max(.07, .85 * .85 ** (level - 1));
      fall += dt;
      while (cur && fall >= pace) { fall -= pace; if (!go(0, 1)) { fall = 0; break; } }
      if (cur && !fits(cur.s, cur.x, cur.y + 1)) { if ((lock += dt) > .5) settle(); }
      if (!M.running) return;
    }
    M.info(`Cấp <b>${level}</b> <span class="wide">Hàng <b>${lines}</b></span>`);
    paint();
  }

  function cell(x, y, k, s = 1, ghost) {
    const r = c * s, X = x + (c - r) / 2, Y = y + (c - r) / 2;
    g.beginPath(); g.roundRect(X + 1.2, Y + 1.2, r - 2.4, r - 2.4, r * .26);
    if (ghost) { g.strokeStyle = '#C9A7A0'; g.lineWidth = 2; g.setLineDash([4, 4]); g.stroke(); g.setLineDash([]); return; }
    g.fillStyle = KINDS[k].c; g.fill(); g.strokeStyle = BO.INK; g.lineWidth = Math.max(1.6, c * .075); g.stroke();
    const h = r * .021, cx = X + r / 2, cy = Y + r / 2 + r * .02;        // trái tim nhỏ giữa ô
    g.beginPath(); g.moveTo(cx, cy + 11 * h); g.bezierCurveTo(cx - 18 * h, cy - 1 * h, cx - 13 * h, cy - 12 * h, cx - 6 * h, cy - 11 * h); g.bezierCurveTo(cx - 2 * h, cy - 11 * h, cx, cy - 7 * h, cx, cy - 5 * h);
    g.bezierCurveTo(cx, cy - 7 * h, cx + 2 * h, cy - 11 * h, cx + 6 * h, cy - 11 * h); g.bezierCurveTo(cx + 13 * h, cy - 12 * h, cx + 18 * h, cy - 1 * h, cx, cy + 11 * h); g.fillStyle = '#FFFBF2'; g.fill();
  }
  function paint() {
    g.clearRect(0, 0, M.W, M.H);
    const w = c * COLS, h = c * ROWS, hop = joy > 0 ? Math.abs(Math.sin(joy * 9)) * c * .35 : 0;
    const face = tall ? [bx + c * 2, by - c * .85 - hop, c * 4.6] : [bx - Math.min(bx * .5, c * 5), M.H * .47 - hop, Math.min(bx * .72, c * 8)];
    M.draw(pet, face[0], face[1], face[2]);                      // Bunny ngồi sau bảng cổ vũ
    /* Ô xem trước */
    const n = KINDS[next], q = tall ? .78 : 1, nw = c * 4.6 * q, nh = c * 2.9 * q, nx = tall ? bx + w - nw : bx + w + Math.min(c * 1.2, 24), ny = tall ? by - nh - 5 : by + Math.max(0, M.top - by) + 26;
    g.lineWidth = 3; g.strokeStyle = BO.INK; g.fillStyle = '#FFFBF2'; g.beginPath(); g.roundRect(nx, ny, nw, nh, 12); g.fill(); g.stroke();
    const xs = n.s.map(p => p[0]), ys = n.s.map(p => p[1]), ww = Math.max(...xs) - Math.min(...xs) + 1, hh = Math.max(...ys) - Math.min(...ys) + 1, z = .86 * q;
    g.save(); g.translate(nx + nw / 2 - ww * c * z / 2, ny + nh / 2 - hh * c * z / 2); g.scale(z, z); for (const [a, b] of n.s) cell((a - Math.min(...xs)) * c, (b - Math.min(...ys)) * c, next); g.restore();
    if (!tall) { g.font = '700 15px "Baloo 2",sans-serif'; g.fillStyle = '#6F4643'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText('Tiếp theo', nx + nw / 2, ny - 8); }
    /* Bảng */
    g.beginPath(); g.roundRect(bx - 5, by - 5, w + 10, h + 10, 12); g.fillStyle = '#FFFBF2'; g.fill(); g.lineWidth = 4; g.strokeStyle = BO.INK; g.stroke();
    g.beginPath(); for (let i = 1; i < COLS; i++) { g.moveTo(bx + i * c, by); g.lineTo(bx + i * c, by + h); } for (let i = 1; i < ROWS; i++) { g.moveTo(bx, by + i * c); g.lineTo(bx + w, by + i * c); } g.strokeStyle = '#F1E2D6'; g.lineWidth = 1.5; g.stroke();
    for (let y = HIDE; y < ROWS + HIDE; y++) for (let x = 0; x < COLS; x++) if (grid[y][x] >= 0) cell(bx + x * c, by + (y - HIDE) * c, grid[y][x], clear?.rows.includes(y) ? Math.max(.05, clear.t / .32) : 1);
    if (!cur) return;
    const fy = floorOf();
    if (fy !== cur.y) for (const [a, b] of cur.s) if (fy + b >= HIDE) cell(bx + (cur.x + a) * c, by + (fy + b - HIDE) * c, cur.k, 1, true);
    for (const [a, b] of cur.s) if (cur.y + b >= HIDE) cell(bx + (cur.x + a) * c, by + (cur.y + b - HIDE) * c, cur.k);
  }

  M.add({
    id: 'blocks', name: 'Xếp khối kẹo', icon: 'blocks', pad: true,
    about: 'Xếp kín hàng ngang để xoá hàng. Mỗi điểm 1 xu',
    tip: 'Chạm để xoay, kéo ngang để di chuyển, vuốt xuống để thả. Xếp kín một hàng là hàng đó biến mất!',
    coin: s => s, size,
    peek: () => ({ grid, cur, lines, level, clear }),      // cho bài thử tự động
    start() {
      pet = BO.petSprite(BO.state);
      grid = Array.from({ length: ROWS + HIDE }, blank); bag = []; next = draw7(); lines = 0; level = 1; das = 0; clear = null; joy = 0; drag = null; spawn();
    },
    key(k) {
      if (k === 'ArrowLeft' || k === 'ArrowRight') { if (go(k === 'ArrowLeft' ? -1 : 1, 0)) sfx('tick'); das = .18; }
      else if (k === 'ArrowUp') turn(); else if (k === 'Space') slam();
    },
    down(p) { drag = { x: 0, y: 0, dx: 0, dy: 0, t: p.t, at: p.t, v: 0, moved: false }; },
    move(p) {
      if (!p.drag || !drag) return;
      drag.x += p.dx; drag.y += p.dy; drag.dx += p.dx; drag.dy += p.dy;
      drag.v = drag.v * .4 + p.dy / Math.max(1, p.t - drag.at) * .6; drag.at = p.t;        // tốc độ vuốt xuống, px mỗi mili giây
      while (Math.abs(drag.x) >= c * .85) { const d = Math.sign(drag.x); drag.x -= d * c * .85; drag.moved = true; if (go(d, 0)) sfx('tick'); }
      if (p.t - drag.t > 200) while (drag.y >= c) { drag.y -= c; drag.moved = true; if (!go(0, 1)) break; }        // kéo chậm: rơi từng ô
    },
    up(p) {
      if (!drag) return;
      const down = drag.dy > c * 1.6 && drag.dy > Math.abs(drag.dx) * 1.5, flick = drag.v > .8 && p.t - drag.at < 80;
      if (down && (flick || p.t - drag.t < 260)) slam(); else if (!drag.moved && Math.abs(drag.dy) < 14) turn();
      drag = null;
    },
    update,
  });
})();
