/* Xử lý ảnh cho xưởng: cắt món đồ khỏi tranh, khử nhiễu, tách nền trắng, lưu file.
   Pic = { w, h, d: Float32Array RGBA } với màu 0..1, alpha thẳng (không nhân trước). */
{
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const lum = (d, i) => .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2];

  const G = window.Pic = {
    smooth, clamp,
    canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; },
    fromCanvas(c) {
      const s = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, d = new Float32Array(s.length);
      for (let i = 0; i < d.length; i++) d[i] = s[i] / 255;
      return { w: c.width, h: c.height, d };
    },
    toCanvas(p) {
      const c = G.canvas(p.w, p.h), g = c.getContext('2d'), o = g.createImageData(p.w, p.h);
      for (let i = 0; i < p.d.length; i++) o.data[i] = Math.round(clamp(p.d[i], 0, 1) * 255);
      g.putImageData(o, 0, 0); return c;
    },
    clone: p => ({ w: p.w, h: p.h, d: p.d.slice() }),
    load: src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Không tải được ' + String(src).slice(0, 80))); i.src = src; }),
    /* Cắt một vùng ảnh và phóng to z lần */
    crop(img, x, y, w, h, z) {
      const c = G.canvas(Math.round(w * z), Math.round(h * z)), g = c.getContext('2d');
      g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, x, y, w, h, 0, 0, c.width, c.height); return G.fromCanvas(c);
    },

    /* Làm mờ hộp hai lượt trên một mảng đơn */
    blur(s, w, h, r, passes = 2) {
      let a = s; const n = 2 * r + 1;
      for (let p = 0; p < passes; p++) {
        const t = new Float32Array(w * h), o = new Float32Array(w * h);
        for (let y = 0; y < h; y++) { const k = y * w; let m = 0; for (let x = -r; x <= r; x++) m += a[k + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { t[k + x] = m / n; m += a[k + Math.min(w - 1, x + r + 1)] - a[k + Math.max(0, x - r)]; } }
        for (let x = 0; x < w; x++) { let m = 0; for (let y = -r; y <= r; y++) m += t[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = m / n; m += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } }
        a = o;
      }
      return a;
    },
    /* Lọc cực đại hoặc cực tiểu theo ô vuông bán kính r */
    morph(s, w, h, r, max) {
      const f = max ? Math.max : Math.min, t = new Float32Array(w * h), o = new Float32Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = s[y * w + x]; for (let k = Math.max(0, x - r), e = Math.min(w - 1, x + r); k <= e; k++) m = f(m, s[y * w + k]); t[y * w + x] = m; }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = t[y * w + x]; for (let k = Math.max(0, y - r), e = Math.min(h - 1, y + r); k <= e; k++) m = f(m, t[k * w + x]); o[y * w + x] = m; }
      return o;
    },
    /* Kuwahara: khử nhiễu JPEG, giữ mép nét. Mỗi điểm lấy trung bình của góc phần tư phẳng nhất */
    kuwahara(p, r) {
      const { w, h, d } = p, W = w + 1, S = [0, 1, 2, 3].map(() => new Float64Array(W * (h + 1)));
      for (let y = 0; y < h; y++) { const row = [0, 0, 0, 0]; for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, L = lum(d, i); row[0] += d[i]; row[1] += d[i + 1]; row[2] += d[i + 2]; row[3] += L * L; for (let c = 0; c < 4; c++) S[c][(y + 1) * W + x + 1] = S[c][y * W + x + 1] + row[c]; } }
      const o = new Float32Array(d.length);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4; let best = 1e9;
        for (let q = 0; q < 4; q++) {
          const x0 = q & 1 ? x : Math.max(0, x - r), x1 = q & 1 ? Math.min(w - 1, x + r) : x, y0 = q & 2 ? y : Math.max(0, y - r), y1 = q & 2 ? Math.min(h - 1, y + r) : y;
          const n = (x1 - x0 + 1) * (y1 - y0 + 1), a = y0 * W + x0, b = y0 * W + x1 + 1, c = (y1 + 1) * W + x0, e = (y1 + 1) * W + x1 + 1, s = k => (S[k][e] - S[k][b] - S[k][c] + S[k][a]) / n;
          const R = s(0), Gn = s(1), B = s(2), m = .3 * R + .59 * Gn + .11 * B, v = s(3) - m * m;
          if (v < best) { best = v; o[i] = R; o[i + 1] = Gn; o[i + 2] = B; }
        }
        o[i + 3] = d[i + 3];
      }
      return { w, h, d: o };
    },
    /* Thu nhỏ theo diện tích, có nhân alpha */
    down(p, k) {
      const w = Math.round(p.w * k), h = Math.round(p.h * k), d = new Float32Array(w * h * 4), s = 1 / k;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const x0 = Math.floor(x * s), x1 = Math.min(p.w, Math.max(x0 + 1, Math.ceil((x + 1) * s))), y0 = Math.floor(y * s), y1 = Math.min(p.h, Math.max(y0 + 1, Math.ceil((y + 1) * s)));
        let r = 0, g = 0, b = 0, a = 0, n = 0;
        for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) { const i = (Y * p.w + X) * 4, q = p.d[i + 3]; r += p.d[i] * q; g += p.d[i + 1] * q; b += p.d[i + 2] * q; a += q; n++; }
        const j = (y * w + x) * 4; if (a > 0) { d[j] = r / a; d[j + 1] = g / a; d[j + 2] = b / a; } d[j + 3] = a / n;
      }
      return { w, h, d };
    },
    poly(w, h, pts, z, feather = 1) {
      const c = G.canvas(w, h), g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * z, y * z)); g.fill();
      const s = G.fromCanvas(c), o = new Float32Array(w * h); for (let i = 0; i < o.length; i++) o[i] = s.d[i * 4 + 3];
      return feather ? G.blur(o, w, h, feather, 1) : o;
    },
    /* Tách nền trắng: loang từ mép vào, dừng ở nét viền. gap = vá viền đứt quãng rộng tới ~2*gap điểm */
    matte(p, { limit = null, T = .88, gap = 0, erode = 2, keep = 400, dark = false, holes = [] } = {}) {
      const { w, h, d } = p, n = w * h; let wall = new Float32Array(n);
      for (let i = 0; i < n; i++) wall[i] = (dark ? lum(d, i * 4) > T : lum(d, i * 4) < T) ? 1 : 0;      // dark = tranh nền đen
      const core = wall; if (gap) wall = G.morph(wall, w, h, gap, true);
      const out = new Uint8Array(n), q = new Int32Array(n * 2); let a = 0, b = 0;
      const put = i => { if (!out[i]) { out[i] = 1; q[b++] = i; } };
      for (let i = 0; i < n; i++) { const x = i % w, y = i / w | 0; if ((limit && limit[i] < .5) || !x || !y || x === w - 1 || y === h - 1) put(i); }
      for (const [x, y] of holes) put(Math.round(y) * w + Math.round(x));      // lỗ nằm lọt trong hình, loang từ mép không tới
      while (a < b) { const i = q[a++], x = i % w; if (x + 1 < w && !wall[i + 1]) put(i + 1); if (x && !wall[i - 1]) put(i - 1); if (i + w < n && !wall[i + w]) put(i + w); if (i >= w && !wall[i - w]) put(i - w); }
      let m = new Float32Array(n);
      if (gap) { const o = Float32Array.from(out), g2 = G.morph(o, w, h, gap, true); for (let i = 0; i < n; i++) m[i] = g2[i] && !(core[i] && !out[i]) ? 0 : 1; if (limit) for (let i = 0; i < n; i++) if (limit[i] < .5) m[i] = 0; }
      else for (let i = 0; i < n; i++) m[i] = out[i] ? 0 : 1;
      if (erode) m = G.morph(m, w, h, erode, false);
      const seen = new Uint8Array(n);           // bỏ mảnh vụn
      for (let s = 0; s < n; s++) if (m[s] && !seen[s]) { a = 0; b = 0; q[b++] = s; seen[s] = 1; while (a < b) { const i = q[a++], x = i % w; for (const j of [x + 1 < w ? i + 1 : -1, x ? i - 1 : -1, i + w < n ? i + w : -1, i - w]) if (j >= 0 && m[j] && !seen[j]) { seen[j] = 1; q[b++] = j; } } if (b < keep) for (let k = 0; k < b; k++) m[q[k]] = 0; }
      m = G.blur(m, w, h, 1, 1);
      for (let i = 0; i < n; i++) d[i * 4 + 3] = m[i];
      return p;
    },
    /* Khung nhỏ nhất chứa hình */
    bounds(p, pad = 1) {
      let x0 = p.w, y0 = p.h, x1 = 0, y1 = 0;
      for (let i = 0; i < p.w * p.h; i++) if (p.d[i * 4 + 3] > .02) { const x = i % p.w, y = i / p.w | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(p.w - 1, x1 + pad); y1 = Math.min(p.h - 1, y1 + pad);
      return [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
    },
    cut(p, [x, y, w, h]) { const d = new Float32Array(w * h * 4); for (let r = 0; r < h; r++) d.set(p.d.subarray(((y + r) * p.w + x) * 4, ((y + r) * p.w + x + w) * 4), r * w * 4); return { w, h, d }; },
    async save(path, p, q = .9) {
      const c = p.d ? G.toCanvas(p) : p, blob = await new Promise(r => c.toBlob(r, path.endsWith('png') ? 'image/png' : path.endsWith('jpg') ? 'image/jpeg' : 'image/webp', q));
      const res = await fetch('/' + path, { method: 'POST', body: blob });
      if (!res.ok) throw new Error('Không ghi được ' + path);
      return blob.size;
    },
  };
}
