/* Xưởng hình: xuất mọi ảnh 2D phẳng của game ra assets/ và bảng vị trí js/art-data.js.
   Chạy tools/bake.ps1, mở http://localhost:8130/tools/bake.html rồi gọi Bake.run(0) tới Bake.run(4) trong console. */
{
  const G = Pic, U = 3;                        // U = điểm ảnh cho mỗi đơn vị của khung nhân vật 300x340
  const FIT = { ...BO.FIT }, SIZE = {}, SAVED = new Set(BO.IMAGES), INK = BO.INK;      // bắt đầu từ danh sách cũ, nên chỉ xuất vài hình mới cũng được
  const show = (name, p, w) => { const f = document.createElement('figure'), c = p.d ? G.toCanvas(p) : p; if (w) c.style.width = w + 'px'; f.append(c, name); document.getElementById('out').append(f); };
  const out = (path, p, q) => { if (path.startsWith('assets')) SAVED.add(path); return G.save(path, p, q); };
  const r1 = v => +v.toFixed(1);
  const svgImg = (body, box, w, h, sw = 2.4) => G.load('data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${BO.DEFS}${body}</svg>`));
  const flat = async (body, box, w, h, sw) => { const c = G.canvas(Math.round(w), Math.round(h)); c.getContext('2d').drawImage(await svgImg(body, box, c.width, c.height, sw), 0, 0); return c; };

  /* ---------- Trang phục ----------
     Tranh 2 (hồng) và tranh 1 (tím) của người chơi: cắt món đồ ra, giữ nguyên màu phẳng. */
  const Z = 4;
  let T2, T1, T3, T4;
  const sources = async () => { T2 ??= await G.load('/tools/src/tranh-tim-2.jpg'); T1 ??= await G.load('/tools/src/tranh-tim-1.jpg'); T3 ??= await G.load('/tools/src/tranh-gau-tim.png'); T4 ??= await G.load('/tools/src/tranh-tho-hong.jpg'); };
  const F = { x: -20, y: -50, w: 340, h: 400 };          // vùng vẽ rộng hơn khung để chứa mũ và bóng bay
  const frame = () => { const c = G.canvas(F.w * U, F.h * U), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.setTransform(U, 0, 0, U, -F.x * U, -F.y * U); return [c, g]; };
  /* [tranh, vùng cắt [x,y,w,h], điểm neo trong tranh, điểm neo trong khung, tỉ lệ [ngang, dọc], tuỳ chọn] */
  const CUTS = {
    sailor:  [[2, [366, 14, 268, 162], [497, 32], [150, 207], [.72, .72], { limit: [[370, 60], [450, 14], [634, 14], [634, 176], [370, 176]] }]],
    blouse:  [[2, [392, 262, 240, 120], [510, 267], [150, 205], [.72, .72], { limit: [[413, 262], [632, 262], [632, 382], [392, 382], [392, 310], [403, 309], [413, 298]] }]],
    romper:  [[2, [446, 394, 158, 152], [524, 398], [150, 204], [.72, .72]]],
    heartie: [[2, [458, 184, 146, 62], [531, 240], [150, 332], [.735, .72]]],
    lacey:   [[2, [440, 576, 150, 66], [514.5, 637], [150, 332], [.735, .72]]],
    turban:  [[2, [8, 472, 352, 164], [184, 500], [150, 21], [.745, .745], { limit: [[8, 540], [40, 525], [100, 500], [138, 494], [138, 470], [232, 470], [232, 492], [262, 506], [276, 512], [360, 530], [360, 636], [8, 636]] }]],
    ribbons: [[2, [278, 440, 72, 72], [313, 475], [54, 184], [.78, .78]], [2, [364, 440, 74, 72], [400, 475], [246, 184], [.78, .78]]],
    puffs:   [[2, [16, 374, 56, 52], [43, 399], [54, 186], [.98, .98]], [2, [60, 441, 56, 52], [87, 466], [246, 186], [.98, .98]]],
    hanfu:   [[1, [342, 56, 194, 150], [438, 61], [150, 203], [.84, .8]]],
    asters:  [[1, [339, 232, 198, 168], [437.5, 237], [150, 203], [.82, .74], { limit: [[362, 232], [537, 232], [537, 400], [339, 400], [339, 262], [362, 250]] }]],
    lopblue: [[1, [62, 384, 108, 158], [140, 457], [86, 52], [.8, .8], { gap: 10 }], [1, [211, 384, 108, 158], [240, 457], [214, 52], [.8, .8], { gap: 10 }]],
    loppink: [[1, [328, 398, 94, 146], [390, 455], [92, 50], [.85, .85], { gap: 10 }], [1, [442, 398, 94, 146], [472, 455], [208, 50], [.85, .85], { gap: 10 }]],
    /* Tranh 3 (gấu tím) và tranh 4 (thỏ hồng, nền đen) */
    violet:    [[3, [392, 44, 282, 206], [532.5, 51], [150, 204], [.68, .6], { limit: [[392, 44], [674, 44], [674, 250], [405, 250], [405, 152], [392, 150]] }]],
    bowviolet: [[3, [428, 262, 116, 92], [488, 305], [70, 62], [.52, .52]], [3, [558, 262, 116, 92], [617, 305], [230, 62], [.52, .52]]],
    rosetee:   [[3, [420, 356, 259.5, 122], [552, 364], [150, 205], [.7, .72]]],
    bearpina:  [[3, [32, 514, 232, 154], [147, 522], [150, 206], [.66, .68]]],
    bearband:  [[3, [310, 490, 330, 194], [476.5, 512], [150, 24], [.76, .7], { mirror: 476.5, limit: [[310, 490], [640, 490], [640, 684], [572, 684], [540, 600], [410, 600], [390, 684], [310, 684]] }]],
    bearshoe:  [[3, [398, 607, 155, 66], [475.5, 668], [150, 333], [.74, .74]]],
    bunblouse: [[4, [438, 38, 270, 118], [571, 44], [150, 204], [.71, .72]]],
    bloomer:   [[4, [522, 176, 160, 74], [602, 181], [150, 244], [.82, 1]]],
    lacedress: [[4, [430, 268, 276, 158], [566, 273], [150, 204], [.72, .76]]],
    bowpink:   [[4, [34, 298, 80, 76], [75, 336], [66, 64], [.8, .8]], [4, [38, 404, 82, 78], [79, 443], [234, 64], [.8, .8]]],
    bunshoe:   [[4, [66, 516, 154, 64], [143, 573], [150, 333], [.72, .74]]],
    frillshoe: [[4, [42, 596, 160, 68], [122, 659], [150, 333], [.7, .74], { holes: [[121.5, 624]] }]],
    bunmule:   [[4, [22, 674, 100, 116], [88, 760], [128, 322], [.5, .5], { holes: [[56, 716]] }], [4, [122, 674, 100, 116], [156, 760], [172, 322], [.5, .5], { holes: [[186, 716]] }]],
    bunhood:   [[4, [224, 432, 494, 383], [471, 437], [150, 9], [.63, .7], { holes: [[470, 630]], limit: [[352, 432], [718, 432], [718, 815], [224, 815], [224, 476], [300, 474], [330, 471.4], [352, 470]] }]],
  };
  /* Tranh gốc nét nhạt: kéo nét viền (tối, ít màu) về đúng màu viền của game, các mảng còn lại tươi lên một chút */
  const LINE = INK.match(/\w\w/g).map(h => parseInt(h, 16) / 255);
  const tone = (p, src) => {
    const { d } = p, own = src > 2;      // tranh 3 và 4 nét đã rõ: giữ nguyên màu viền, chỉ tươi lên chút
    for (let i = 0; i < d.length; i += 4) {
      const hi = Math.max(d[i], d[i + 1], d[i + 2]), lo = Math.min(d[i], d[i + 1], d[i + 2]), L = .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2], k = (1 - G.smooth(.6, .82, L)) * (1 - G.smooth(.2, .3, (hi - lo) / (hi || 1))) * (own ? 0 : 1);
      for (let c = 0; c < 3; c++) { const v = L + (d[i + c] - L) * (own ? 1.15 : 1.35); d[i + c] = v + (LINE[c] - v) * k * .85; }
    }
    return p;
  };
  const cutPiece = ([src, [x, y, w, h], , , , opt = {}]) => {
    const p = G.kuwahara(G.crop([, T1, T2, T3, T4][src], x, y, w, h, Z), src > 2 ? 3 : 4), at = ([a, b]) => [(a - x) * Z, (b - y) * Z];
    const limit = opt.limit && G.poly(p.w, p.h, opt.limit.map(([a, b]) => [a - x, b - y]), Z, 0);
    const c = G.toCanvas(tone(G.matte(p, { limit, T: [, .87, .885, .87, .42][src], dark: src === 4, holes: (opt.holes || []).map(at), gap: opt.gap || 0, erode: src === 4 ? 3 : 2, keep: 900 }), src));
    if (opt.mirror) { const m = G.canvas(c.width, c.height), g = m.getContext('2d'), ax = (opt.mirror - x) * Z; g.drawImage(c, 0, 0, ax + 6, c.height, 0, 0, ax + 6, c.height); g.translate(ax * 2, 0); g.scale(-1, 1); g.drawImage(c, 0, 0, ax + 6, c.height, 0, 0, ax + 6, c.height); return m; }      // món đối xứng: lấy nửa trái rồi soi gương
    return c;
  };
  /* Đồ vẽ vector: mỗi chỗ mặc một phép biến đổi [sx, sy, tâm x, tâm y, dời x, dời y] cho khớp dáng */
  const MOVE = { top: [1.08, 1, 150, 205, -1, 0], body: [1.08, 1, 150, 205, -1, 0], feet: [1, 1, 150, 332, -3.4, -3], head: [1.22, 1.1, 150, 36, 0, -10], face: [1, 1, 150, 160, 0, 0], hand: [1, 1, 150, 260, 0, 0] };
  const MOVES = { band: [1.33, 1.1, 150, 36, 0, -11], tiara: [1.05, .95, 150, 60, 0, -22], daisies: [1.34, 1.15, 150, 48, 0, -16], beret: [1.25, 1.1, 150, 76, 0, -14], bow: [1.15, 1.15, 213, 69, 4, -12], hood: [1.24, 1.1, 150, 120, 0, -8], shades: [1.06, 1.06, 150, 163, 0, 1],
    shorts: [1.08, .92, 150, 250, -1, 0], jeans: [1.08, .94, 150, 250, -1, 0], pleat: [1.08, 1.02, 150, 250, -1, 0] };
  async function wearOne(id, slot, save) {
    await sources();
    const [c, g] = frame();
    if (CUTS[id]) for (const q of CUTS[id]) { const [, [x, y, w, h], a, b, s] = q; g.drawImage(cutPiece(q), b[0] + (x - a[0]) * s[0], b[1] + (y - a[1]) * s[1], w * s[0], h * s[1]); }
    else {
      const [sx, sy, cx, cy, dx, dy] = MOVES[id] || MOVE[slot];
      g.translate(cx + dx, cy + dy); g.scale(sx, sy); g.translate(-cx, -cy);
      g.drawImage(await svgImg(`<g stroke-width="2.6">${BO.WEAR[id].art}</g>`, '-20 -60 360 420', 360 * U, 420 * U), -20, -60, 360, 420);
    }
    let p = G.fromCanvas(c); const b = G.bounds(p, 4); p = G.cut(p, b);
    FIT[id] = [F.x + b[0] / U, F.y + b[1] / U, b[2] / U, b[3] / U].map(r1);
    show(id, p, p.w / 2);
    if (save) await out(`assets/wear/${id}.webp`, p, .92);
    const icon = BO.WEAR[id]?.icon || (id === 'balloon' && [BO.WEAR.balloon.box.join(' '), `<g stroke-width="2.6">${BO.WEAR.balloon.art}</g>`]);
    if (icon) { const [, , w, h] = icon[0].split(' ').map(Number), q = await flat(icon[1], icon[0], w * 2.4, h * 2.4, 3); show(id + '_i', q, q.width / 2); if (save) await out(`assets/wear/${id}_i.webp`, q, .92); }
  }
  /* Hình icon cho giày trong tranh: tách hai chiếc ra, dựng thẳng lại cho giống một đôi giày thật */
  async function shoes(save) {
    for (const [id, deg] of [['heartie', 9], ['lacey', 4]]) {
      const i = await G.load(`/assets/wear/${id}.webp`), hw = i.width / 2, h = i.height, sx = .84, sy = 1.35, c = G.canvas(i.width * 1.02, h * sy * 1.3), g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
      for (const s of [0, 1]) { g.save(); g.translate(c.width * (s ? .75 : .25), c.height / 2); g.scale(sx, sy); g.rotate((s ? 1 : -1) * deg * Math.PI / 180); g.drawImage(i, s * hw, 0, hw, h, -hw / 2, -h / 2, hw, h); g.restore(); }
      show(id + '_i', c, c.width); if (save) await out(`assets/wear/${id}_i.webp`, c, .92);
    }
  }
  /* Hình icon cho đồ cài tóc theo cặp: cắt bỏ khoảng trống ở giữa, đặt hai chiếc cạnh nhau */
  async function pairs(save) {
    for (const id of ['puffs', 'ribbons', 'loppink', 'lopblue', 'bowviolet', 'bowpink']) {
      const i = await G.load(`/assets/wear/${id}.webp`), W = i.width, H = i.height, t = G.canvas(W, H).getContext('2d'); t.drawImage(i, 0, 0);
      const d = t.getImageData(0, 0, W, H).data, has = x => { for (let y = 0; y < H; y++) if (d[(y * W + x) * 4 + 3] > 24) return true; return false; };
      let l = 0, r = W; for (let x = 0; x < W / 2; x++) if (has(x)) l = x + 1; for (let x = W - 1; x >= W / 2; x--) if (has(x)) r = x;
      const gap = Math.round((l + W - r) * .06), c = G.canvas(l + gap + W - r, H), g = c.getContext('2d');
      g.drawImage(i, 0, 0, l, H, 0, 0, l, H); g.drawImage(i, r, 0, W - r, H, l + gap, 0, W - r, H);
      show(id + '_i', c, c.width / 1.5); if (save) await out(`assets/wear/${id}_i.webp`, c, .92);
    }
  }

  /* ---------- Đồ vật, đồ ăn, icon ----------
     Vài món có trạng thái (cửa sổ đêm, đèn sáng, TV bật): xuất thêm một ảnh chồng lên, CSS chỉ đổi độ mờ. */
  const STATES = { window: 'night', lamp: 'glow', tv: 'tv-on' };
  async function prop(id, save) {
    const STATE = STATES[id.split('_')[0]];      // window_moon cũng có hai trạng thái như window
    const [w, h, body] = BO.ART[id], small = w <= 60, k = small ? 3 : w === 100 && h === 100 ? 2.4 : 2;
    SIZE[id] = [w, h];
    for (const on of STATE ? [false, true] : [false]) {
      const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${body}</svg>`, 'image/svg+xml');
      if (STATE && !on) doc.querySelectorAll('.' + STATE).forEach(n => n.remove());
      if (id === 'lamp' && on) doc.querySelector('.glow').setAttribute('ry', '15');
      const c = await flat(new XMLSerializer().serializeToString(doc.documentElement).replace(/^<svg[^>]*>|<\/svg>$/g, ''), `0 0 ${w} ${h}`, w * k, h * k, small ? 2.6 : 4);
      show(id + (on ? '_on' : ''), c, Math.min(c.width / 2, 200));
      if (save) await out(`assets/art/${id}${on ? '_on' : ''}.webp`, c, .9);
    }
  }

  /* ---------- Bao bì hộp mù, logo, icon app ---------- */
  let ready = false; const fonts = async () => { if (ready) return; ready = true; for (const [f, r] of [['vietnamese', 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'], ['latin', 'U+0000-00FF,U+2000-206F']]) document.fonts.add(await new FontFace('Baloo2x', `url(/fonts/baloo2-${f}.woff2)`, { weight: '500 800', unicodeRange: r }).load()); };
  const text = (g, s, x, y, size, fill, edge, w = 6, max) => { g.font = `800 ${size}px Baloo2x`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (edge) { g.strokeStyle = edge; g.lineWidth = w; g.strokeText(s, x, y, max); } g.fillStyle = fill; g.fillText(s, x, y, max); };
  const kit = (body, w, h) => svgImg(body, `0 0 ${w} ${h}`, w * 4, h * 4, 3);
  const dollOn = async (g, worn, x, y, s) => { const p = await BO.petSprite({ worn, hair: 'buns', hairColor: 'lav' }, 4).done, [X, Y, W, H] = p.pad; g.drawImage(p.img, x + X * s, y + Y * s, W * s, H * s); };
  const K = BO.kit;

  /* Logo: hình gốc là logo/bunny-blind-bag.svg, ở đây chỉ xuất ra bản dùng trong game và bản PNG lớn */
  async function logo(save) {
    const i = await G.load('/logo/bunny-blind-bag.svg'), at = w => { const c = G.canvas(w, Math.round(w * i.height / i.width)); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c; }, c = at(1000);
    show('logo', c, 400); if (save) { await out('assets/ui/logo.webp', c, .92); await out('logo/bunny-blind-bag.png', at(1920)); }
  }
  /* Ảnh hiện ra khi gửi link game qua Zalo, Messenger, Facebook */
  async function share(save) {
    await fonts(); const W = 1200, H = 630, c = G.canvas(W, H), g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    const heart = await svgImg('<path d="M20 34C-2 19 3 4 12 5C17 5 20 10 20 12C20 10 23 5 28 5C37 4 42 19 20 34Z" fill="#fff" stroke="none"/>', '0 0 40 40', 80, 80), logo = await G.load('/logo/bunny-blind-bag.svg'), bag = await G.load('/assets/box/pouch.webp');
    g.fillStyle = '#FFC4C8'; g.fillRect(0, 0, W, H); g.globalAlpha = .45; for (let y = 6, r = 0; y < H; y += 62, r++) for (let x = r % 2 ? 0 : 41; x < W; x += 82) g.drawImage(heart, x, y, 30, 30); g.globalAlpha = 1;
    g.fillStyle = '#FFE3E1'; g.beginPath(); g.arc(925, 330, 262, 0, 7); g.fill();
    g.save(); g.translate(1088, 500); g.rotate(.2); g.drawImage(bag, -72, -96, 144, 192); g.restore();
    await dollOn(g, { body: 'sailor', feet: 'heartie', head: 'ribbons' }, 925 - 150 * 1.62, 48, 1.62);
    g.drawImage(logo, 40, 88, 640, 640 * logo.height / logo.width);
    g.fillStyle = '#FFFBF2'; g.strokeStyle = '#7E4A50'; g.lineWidth = 5; g.beginPath(); g.roundRect(112, 494, 496, 66, 33); g.fill(); g.stroke(); text(g, 'Chăm bé, nấu ăn, xé túi mù!', 360, 530, 34, '#7E4A50');
    show('share', c, 600); if (save) await out('icons/share.png', c);
  }
  const BOX = { w: 240, h: 320, d: 120, y0: 56, y1: 90 };      // dải xé nằm từ y0 tới y1, khớp với js/unbox.js
  async function box(save) {
    await fonts(); const k = 3, { w, h, d, y0, y1 } = BOX;
    const face = (W, H, bg) => { const c = G.canvas(W * k, H * k), g = c.getContext('2d'); g.scale(k, k); g.imageSmoothingQuality = 'high'; g.fillStyle = bg; g.fillRect(0, 0, W, H); return [c, g]; };
    const edge = (g, W, H) => { g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(0, 0, W, H); };
    const heart = await svgImg('<path d="M20 34C-2 19 3 4 12 5C17 5 20 10 20 12C20 10 23 5 28 5C37 4 42 19 20 34Z" fill="#fff" stroke="none"/>', '0 0 40 40', 80, 80), logo = await G.load('/assets/ui/logo.webp'), plush = await kit(K.plush(64, 78, 1), 128, 92);
    const print = (g, W, H, a) => { g.globalAlpha = a; for (let y = 4, r = 0; y < H + 20; y += 26, r++) for (let x = r % 2 ? 0 : 17; x < W + 20; x += 34) g.drawImage(heart, x - 7, y - 7, 14, 14); g.globalAlpha = 1; };
    const strip = (g, W) => { g.fillStyle = '#FFFBF2'; g.fillRect(0, y0, W, y1 - y0); g.fillStyle = '#EE848C'; g.fillRect(0, y0 + 5, W, y1 - y0 - 10); g.strokeStyle = INK; g.lineWidth = 1.6; g.setLineDash([5, 4]); for (const y of [y0, y1]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.setLineDash([]); };
    const [cf, f] = face(w, h, '#FFC4C8'); print(f, w, h, .55);
    f.fillStyle = '#FFFBF2'; f.strokeStyle = INK; f.lineWidth = 2.6; f.beginPath(); f.arc(w / 2, 232, 74, 0, 7); f.fill(); f.stroke();
    await dollOn(f, { body: 'sailor', feet: 'heartie', head: 'ribbons' }, w / 2 - 150 * .5, 144, .5);
    f.drawImage(logo, w / 2 - 59, 90, 118, 118 * logo.height / logo.width);
    f.fillStyle = '#EE848C'; f.beginPath(); f.roundRect(16, h - 30, w - 32, 22, 11); f.fill(); f.stroke(); text(f, 'Quần áo ngẫu nhiên bên trong', w / 2, h - 18, 13, '#fff');
    strip(f, w); for (let i = 0; i < 2; i++) text(f, 'XÉ TẠI ĐÂY  ▸▸▸', 66 + i * 118, (y0 + y1) / 2 + 1, 13, '#fff');
    text(f, 'BLIND BOX', w / 2, 31, 26, '#FFFBF2', INK, 7); edge(f, w, h);
    show('front', cf, w); if (save) await out('assets/box/front.webp', cf, .9);
    const [cs, s] = face(d, h, '#F4AEB6'); print(s, d, h, .4); s.fillStyle = '#FFFBF2'; s.strokeStyle = INK; s.lineWidth = 2.6; s.beginPath(); s.roundRect(14, 106, d - 28, 120, 16); s.fill(); s.stroke();
    s.drawImage(plush, 24, 116, 72, 72 * 92 / 128); text(s, `Có ${BO.OUTFITS.length} món`, d / 2, 191, 14, '#B4505A'); text(s, 'để sưu tập', d / 2, 208, 13, INK);
    s.fillStyle = '#fff'; s.fillRect(24, 262, 72, 34); s.fillStyle = '#6B4A48'; for (let x = 29, i = 0; x < 90; i++) { const q = [1.4, 2.6, 1, 3.2, 1.8][(i * 7) % 5]; s.fillRect(x, 266, q, 26); x += q + [1.6, 2.4, 1.2][i % 3]; }
    strip(s, d); edge(s, d, h); show('side', cs, d); if (save) await out('assets/box/side.webp', cs, .9);
    const [ct, t] = face(w, d, '#FFD9DB'); print(t, w, d, .6); t.strokeStyle = INK; t.lineWidth = 1.6; t.beginPath(); t.moveTo(0, d / 2); t.lineTo(w, d / 2); t.stroke(); t.drawImage(await kit(K.heart(20, 20, 1.1), 40, 40), w / 2 - 22, d / 2 - 22, 44, 44); edge(t, w, d);
    show('top', ct, w); if (save) await out('assets/box/top.webp', ct, .9);
    /* Túi: mép răng cưa trên dưới, mép trên khớp với Tear trong js/unbox.js */
    const P = { w: 180, h: 240, seal: 24 }, c = G.canvas(P.w * k, P.h * k), g = c.getContext('2d'); g.scale(k, k); g.imageSmoothingQuality = 'high'; g.lineJoin = 'round';
    const outline = () => { g.beginPath(); for (let x = 0; x <= P.w; x += 6) g[x ? 'lineTo' : 'moveTo'](x ? Math.min(P.w - 1.5, x) : 1.5, 2 + ((x / 6) % 2 ? 0 : 4)); g.quadraticCurveTo(P.w - 9, P.h / 2, P.w - 1.5, P.h - 6); for (let x = P.w; x >= 0; x -= 6) g.lineTo(Math.min(P.w - 1.5, Math.max(1.5, x)), P.h - 2 - ((x / 6) % 2 ? 0 : 4)); g.quadraticCurveTo(9, P.h / 2, 1.5, 6); g.closePath(); };
    outline(); g.fillStyle = '#DCCFF1'; g.fill(); g.save(); g.clip(); print(g, P.w, P.h, .5); g.fillStyle = '#C9B8E8'; g.fillRect(0, 0, P.w, P.seal); g.fillRect(0, P.h - P.seal, P.w, P.seal);
    g.strokeStyle = INK; g.lineWidth = 1.8; for (const y of [P.seal, P.h - P.seal]) { g.beginPath(); g.moveTo(0, y); g.lineTo(P.w, y); g.stroke(); } g.lineWidth = 1.2; for (let x = 6; x < P.w; x += 8) for (const y of [8, P.h - P.seal + 5]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 11); g.stroke(); }
    g.lineWidth = 2; g.lineCap = 'round'; for (const [a, b, e, q] of [[20, 34, 26, 52], [160, 34, 153, 50], [22, 206, 28, 190], [158, 206, 151, 192]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(e, q); g.stroke(); } g.restore();
    g.fillStyle = '#FFFBF2'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(P.w / 2, 146, 50, 0, 7); g.fill(); g.stroke();
    g.drawImage(plush, P.w / 2 - 50, 110, 100, 72); g.drawImage(logo, P.w / 2 - 56, 33, 112, 112 * logo.height / logo.width); text(g, 'MỞ RA XEM NÀO!', P.w / 2, 204, 12, '#FFFBF2', INK, 4);
    outline(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    show('pouch', c, P.w); if (save) await out('assets/box/pouch.webp', c, .9);
  }
  /* maskable: đầu và hai chùm tóc nằm trong vòng an toàn 80% */
  async function icons(save) {
    for (const [name, size, full] of [['icon-512', 512], ['icon-192', 192], ['apple-touch-icon', 180, 1], ['maskable-512', 512, 2]]) {
      const c = G.canvas(1024, 1024), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.scale(2, 2);
      if (!full) { g.beginPath(); g.roundRect(0, 0, 512, 512, 112); g.clip(); }
      g.fillStyle = '#FFC4C8'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#FFE3E1'; g.beginPath(); g.arc(256, 268, full === 2 ? 190 : 220, 0, 7); g.fill();
      const s = full === 2 ? 1.22 : 1.56; await dollOn(g, { body: 'sailor', head: 'bow' }, 256 - 150 * s, (full === 2 ? 262 : 268) - 124 * s, s);
      const o = G.canvas(size, size), h = o.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(c, 0, 0, size, size); show(name, o, Math.min(size, 220)); if (save) await out(`icons/${name}.png`, o);
    }
  }

  async function data() {                         // bảng vị trí, kích thước và danh sách ảnh cho game
    for (const id of ids) SIZE[id] = BO.ART[id].slice(0, 2);
    const list = o => '{\n' + Object.entries(o).map(([k, v]) => `  ${k}: [${v}],`).join('\n') + '\n}';
    const js = `/* Do tools/bake.js sinh ra, đừng sửa tay.\n   FIT: [x, y, rộng, cao] trong khung nhân vật 300x340. ART: [rộng, cao] của đồ vật. IMAGES: mọi ảnh cần tải trước. */\nBO.FIT = ${list(FIT)};\nBO.ART = ${list(SIZE)};\nBO.IMAGES = ${JSON.stringify([...SAVED].map(s => s.slice(7, -5))).replace(/","/g, '", "')}.map(s => \`assets/\${s}.webp\`);\n`;
    const r = await fetch('/js/art-data.js', { method: 'POST', body: js }); return r.status + ' ' + SAVED.size + ' ảnh';
  }
  /* Mỗi chặng dưới một phút. Phải chạy đủ 0-4 theo thứ tự trong cùng một lần mở trang vì data() ghi lại toàn bộ danh sách */
  const OWN = ['tee'];      // hình bạn tự vẽ rồi chép thẳng vào assets/wear, không xuất đè lên
  const wears = () => BO.OUTFITS.filter(o => !OWN.includes(o.id)).map(o => [o.id, o.slot]), ids = Object.keys(BO.ART);
  const STEPS = [
    async s => { for (const [i, k] of wears().slice(0, 12)) await wearOne(i, k, s); }, async s => { for (const [i, k] of wears().slice(12)) await wearOne(i, k, s); await shoes(s); await pairs(s); },
    async s => { for (const i of ids) await prop(i, s); },
    async s => { await logo(s); Object.assign(BO.FIT, FIT); await box(s); await icons(s); await share(s); }, data,
  ];
  /* Chỉ xuất vài đồ vật rồi ghi lại danh sách: Bake.only(['decor', 'lamp_moon']) */
  const only = async list => { document.getElementById('out').innerHTML = ''; for (const i of list) await prop(i, true); return data(); };
  window.Bake = { only, FIT, SIZE, STEPS, wearOne, prop, logo, box, icons, share, shoes, pairs, data, show, G, run: async (i, save = true) => { const t = performance.now(); document.getElementById('out').innerHTML = ''; const r = await STEPS[i](save); return [i, r, Math.round(performance.now() - t) + ' ms']; } };
}
