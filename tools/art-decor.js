/* Nội thất theo bộ cho chế độ Trang trí. Tên hình = <món gốc>_<bộ>, ví dụ lamp_moon là đèn của bộ Đêm trăng.
   Kích thước phải bằng món gốc trong art-src.js, nhờ vậy đổi bộ mà vị trí trong phòng không lệch.
   Lớp .night (cửa sổ) và .glow (đèn) được xuất thành ảnh <tên>_on, giống món gốc. */
{
  const K = BO.kit, { P, dots, lace, line, leaf, pot, rep } = BO.pen;
  const CREAM = '#FFFBF2', LEAF = '#7DB38A', GLOW = '#FFF3C2', EYE = '#6B4A48', BLUSH = '#FFC2C6';
  /* Đặt một hình ở (x, y), phóng s lần mà nét viền vẫn dày w */
  const put = (x, y, s, body, r = 0, w = 4) => K.at(x, y, s, r, `<g stroke-width="${(w / s).toFixed(2)}">${body}</g>`);
  const cloud = (x, y, s = 1, f = '#fff', w = 3.4) => put(x, y, s, `<path d="M-24 11C-37 11 -38 -5 -26 -7C-25 -20 -9 -24 -2 -14C7 -23 23 -17 22 -5C35 -5 35 11 22 11Z" fill="${f}"/>`, 0, w);
  const star = (x, y, s = 1, r = 0, f = P('gold'), w = 3.2) => put(x, y, s, `<path d="M0 -15L4.6 -5.400L15 -4L7.300 3.300L9.300 13.600L0 8.500L-9.300 13.600L-7.300 3.300L-15 -4L-4.600 -5.400Z" fill="${f}"/>`, r, w);
  const moon = (x, y, s = 1, r = 0, f = P('gold'), w = 3.6) => put(x, y, s, `<path d="M6 -20A21 21 0 1 0 6 20A24 24 0 0 1 6 -20Z" fill="${f}"/>`, r, w);
  const shroom = (x, y, s = 1, c = 'red', r = 0, w = 3.4) => put(x, y, s, `<path d="M-9 0Q-12 -12 -8 -24H8Q12 -12 9 0Q0 4 -9 0Z" fill="${P('cream')}"/><path d="M-27 -18C-27 -42 -13 -51 0 -51C13 -51 27 -42 27 -18Q0 -9 -27 -18Z" fill="${P(c)}"/><g fill="${CREAM}" stroke="none"><ellipse cx="-13" cy="-29" rx="5" ry="6"/><ellipse cx="4" cy="-39" rx="6.500" ry="5.500"/><ellipse cx="16" cy="-24" rx="4.500" ry="5"/></g>`, r, w);
  const face = (x, y, s = 1) => put(x, y, s, `<g stroke="none"><circle cx="-10" r="3" fill="${EYE}"/><circle cx="10" r="3" fill="${EYE}"/><ellipse cx="-18" cy="7" rx="5" ry="3.400" fill="${BLUSH}"/><ellipse cx="18" cy="7" rx="5" ry="3.400" fill="${BLUSH}"/></g><path d="M-5 5Q0 11 5 5"/>`, 0, 2.6);
  const drop = (x, y, s = 1) => put(x, y, s, `<path d="M0 -10Q-9 3 0 8Q9 3 0 -10Z" fill="${P('sky')}"/>`, 0, 3);
  const books = (x, list) => list.map(([w, h, c]) => { const s = `<rect x="${x}" y="${99 - h}" width="${w}" height="${h}" rx="4" fill="${P(c)}"/>`; x += w; return s; }).join('');

  /* ---------- Khung chung ---------- */
  const pillow = c => `<path d="M92 172Q100 138 210 142Q320 138 328 172Q336 226 318 238H102Q84 226 92 172Z" fill="#fff"/><path d="M112 164Q126 158 142 158M308 164Q296 158 280 158" stroke="${c}"/>`;
  const front = ({ leg, cover, fold, foot, art, badge, edge }) => [420, 170, `${line('M46 130V158M374 130V158', 12, leg)}<path d="M22 44Q210 -8 398 44L406 126H14Z" fill="${P(cover)}"/>${art}<path d="M22 44Q210 -8 398 44L402 66Q210 16 18 66Z" fill="${P(fold)}"/>${edge}<rect x="10" y="112" width="400" height="34" rx="17" fill="${P(foot)}"/>${badge}`];
  /* Cảnh ngoài cửa sổ, cắt gọn theo ô kính. far, near = màu đồi */
  const view = (pane, [far, near], [nFar, nNear]) => `<clipPath id="pane"><path d="${pane}"/></clipPath><path d="${pane}" fill="${P('sky')}"/>
    <g stroke="none" clip-path="url(#pane)"><circle cx="156" cy="88" r="16" fill="#FFE7A0"/>${cloud(88, 112, .95)}<path d="M30 210V176Q84 150 120 172Q156 148 210 170V210Z" fill="${far}"/><path d="M30 210V190Q92 172 128 188Q160 176 210 188V210Z" fill="${near}"/></g>
    <g class="night"><path d="${pane}" fill="#6A6BA8" stroke="none"/><g stroke="none" clip-path="url(#pane)">${moon(156, 92, .95, 0, GLOW)}<path d="M30 210V182Q92 162 128 182Q160 168 210 182V210Z" fill="${nFar}"/><path d="M30 210V196Q92 180 128 194Q160 184 210 194V210Z" fill="${nNear}"/>${K.star(80, 96, .6, GLOW)}${K.star(106, 72, .45, GLOW)}${K.star(88, 142, .4, GLOW)}</g></g><path d="${pane}"/>`;
  const ARCH = 'M50 202V120Q50 44 120 44Q190 44 190 120V202Z', RING = 'M120 42A76 76 0 1 1 119.900 42Z';
  const around = (n, rx, ry, f) => rep(n, i => { const a = i / n * Math.PI * 2; return f(+(210 + rx * Math.cos(a)).toFixed(1), +(42 + ry * Math.sin(a)).toFixed(1), i); });
  const flat = s => `<g transform="translate(0 21) scale(1 .5)">${s}</g>`;      // hoạ tiết nằm trên thảm thì bẹt lại

  Object.assign(BO.ART, {
    /* ===== Mây trời ===== */
    bedBack_cloud: [420, 300, `
      ${rep(9, i => { const a = (-200 + i * 27) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return `<path d="M${(322 + 44 * c).toFixed(1)} ${(60 + 44 * s).toFixed(1)}L${(322 + 54 * c).toFixed(1)} ${(60 + 54 * s).toFixed(1)}" stroke="#E9B44C" stroke-width="6"/>`; })}
      <circle cx="322" cy="60" r="36" fill="${P('gold')}"/>${face(322, 48, .95)}
      <path d="M30 292V172C12 134 42 98 84 102C90 50 148 24 190 52C226 14 292 30 304 80C350 68 398 102 390 150V292Z" fill="${CREAM}"/>
      <path d="M56 292V178C50 148 74 128 106 134C114 86 158 66 194 86C226 58 272 72 282 114C326 104 368 124 364 162V292Z" fill="${P('sky')}"/>
      ${cloud(204, 114, 1.05)}${cloud(116, 164, .7)}${cloud(312, 150, .8)}${K.star(150, 116, .55)}${K.star(258, 112, .5)}
      ${lace([104, 232], [210, 240], [316, 232], 11, 9)}${pillow('#A9D0E6')}`],
    bedFront_cloud: front({ leg: CREAM, cover: 'sky', fold: 'cream', foot: 'cream', edge: lace([18, 64], [210, 14], [402, 64], 11, 11),
      art: `<g stroke="none">${[[58, 88, .8], [112, 70, .6], [150, 92, .8], [206, 66, .6], [262, 92, .8], [306, 70, .6], [360, 90, .8]].map(([x, y, s]) => cloud(x, y, s)).join('')}</g>`,
      badge: `<path d="M34 124H120M300 124H386" stroke="#D5E8F4"/>${cloud(210, 128, 1.15, P('sky'))}${face(209, 123, .7)}` }),
    window_cloud: [240, 240, `
      <circle cx="120" cy="118" r="96" fill="${CREAM}"/>${view(RING, ['#D9EBC9', '#C3DFB3'], ['#8E7FC0', '#7D6FB2'])}${line('M120 44V192M46 118H194', 5, CREAM)}
      ${cloud(48, 50, 1.3)}${cloud(192, 50, 1.3)}${cloud(120, 42, 1.6)}${cloud(62, 206, 1.35)}${cloud(182, 208, 1.2)}${star(120, 218, .8)}`],
    rug_cloud: [420, 84, `
      ${around(14, 152, 24, (x, y) => `<ellipse cx="${x}" cy="${y}" rx="48" ry="15" fill="#fff"/>`)}<ellipse cx="210" cy="42" rx="166" ry="26" fill="#fff" stroke="none"/>
      <ellipse cx="210" cy="42" rx="146" ry="21" stroke="#A9D0E6" stroke-width="3" stroke-dasharray="2 11"/>${flat(`${star(118, 44, 1.5)}${star(302, 44, 1.5)}${cloud(210, 48, 2, P('sky'))}`)}`],
    lamp_cloud: [130, 260, `
      <ellipse cx="65" cy="246" rx="40" ry="10" fill="${P('sky')}"/>${line('M65 240V96', 7, CREAM)}
      <path d="M28 96V128M46 96V148M86 96V144M104 96V122" stroke-width="2.600"/>${drop(28, 136)}${star(46, 158, .72)}${star(86, 154, .72)}${drop(104, 130)}
      ${cloud(66, 74, 1.72, '#fff', 4)}<g class="glow">${cloud(66, 74, 1.72, GLOW, 4)}</g>${face(63, 70, 1.1)}`],
    picture_cloud: [120, 150, `
      <path d="M60 8L28 36M60 8L92 36" stroke-width="3"/><rect x="8" y="32" width="104" height="112" rx="30" fill="${P('sky')}"/><rect x="21" y="45" width="78" height="86" rx="20" fill="${CREAM}"/>
      ${[[33, '#F7A3AE'], [24, '#FBDF9A'], [15, '#C3DFB3']].map(([r, c]) => `<path d="M${60 - r} 104A${r} ${r} 0 0 1 ${60 + r} 104" stroke="${c}" stroke-width="9.500" stroke-linecap="butt"/>`).join('')}${cloud(35, 104, .5)}${cloud(86, 104, .5)}${cloud(60, 33, .8)}`],
    shelf_cloud: [260, 130, `
      <path d="M36 62L42 78H58L64 62" stroke-width="2.600"/><path d="M50 8C26 8 18 26 22 42Q28 58 42 64H58Q72 58 78 42C82 26 74 8 50 8Z" fill="${P('rose')}"/><path d="M50 8C38 18 36 46 43 64H57C64 46 62 18 50 8Z" fill="${CREAM}"/><rect x="39" y="76" width="22" height="22" rx="5" fill="${P('wood')}"/>
      ${books(104, [[17, 48, 'sky'], [19, 58, 'cream'], [15, 44, 'gold']])}${star(130.500, 66, .5)}${cloud(206, 78, 1.35)}${face(204, 74, .9)}
      <rect x="6" y="98" width="248" height="15" rx="7.500" fill="${CREAM}"/>${lace([14, 112], [130, 112], [246, 112], 9, 8, P('sky'))}`],

    /* ===== Vườn nấm ===== */
    bedBack_forest: [420, 300, `
      <path d="M44 292V130H376V292Z" fill="${P('wood')}"/><path d="M68 292V130H352V292Z" fill="${CREAM}"/>
      <path d="M12 152C6 62 104 12 210 12C316 12 414 62 408 152Q392 166 368 154Q344 168 318 154Q292 168 264 153Q238 166 210 153Q182 166 156 153Q128 168 102 154Q76 168 52 154Q28 166 12 152Z" fill="${P('red')}"/>
      <g fill="${CREAM}" stroke="none"><ellipse cx="210" cy="56" rx="30" ry="21"/><ellipse cx="120" cy="76" rx="22" ry="19"/><ellipse cx="300" cy="78" rx="24" ry="19"/><ellipse cx="58" cy="122" rx="15" ry="14"/><ellipse cx="362" cy="122" rx="15" ry="14"/><ellipse cx="170" cy="112" rx="14" ry="11"/><ellipse cx="252" cy="114" rx="13" ry="10"/></g>
      ${lace([104, 232], [210, 240], [316, 232], 11, 9)}${pillow('#B9D8A8')}`],
    bedFront_forest: front({ leg: '#F2D2B4', cover: 'mint', fold: 'cream', foot: 'wood', edge: lace([18, 64], [210, 14], [402, 64], 17, 9),
      art: [[52, 90], [104, 74], [148, 96], [196, 72], [250, 94], [300, 72], [336, 96], [374, 80]].map(([x, y], i) => K.daisy(x, y, .72, i % 3 === 1 ? '#FFD0D2' : '#fff')).join(''),
      badge: `<path d="M34 124H150M270 124H386" stroke="#DDB48F"/>${leaf(196, 134, -62, .62)}${leaf(224, 134, 62, .62)}${shroom(210, 146, .86)}` }),
    window_forest: [240, 240, `
      <path d="M34 216V116Q34 28 120 28Q206 28 206 116V216Z" fill="${P('wood')}"/>${view(ARCH, ['#D5E9C6', '#B5D6A4'], ['#7F8FB8', '#6C7DA8'])}${line('M120 46V200M52 122H188', 5, '#F2D2B4')}
      <path d="M34 196V116Q34 28 120 28Q206 28 206 116V196" stroke="${LEAF}" stroke-width="5"/>${[[34, 172, -70], [34, 140, 60], [35, 108, -50], [44, 78, 50], [62, 52, -30], [90, 34, 30], [120, 28, -12]].map(([x, y, r]) => leaf(x, y, r, .5) + leaf(240 - x, y, -r, .5)).join('')}
      ${K.daisy(52, 62, .9)}${K.daisy(190, 62, .9, '#FFD0D2')}${[40, 72, 104, 136, 168, 200].map((x, i) => leaf(x, 200, i % 2 ? 18 : -18, .55)).join('')}${[54, 98, 142, 186].map((x, i) => K.daisy(x, 184, 1.05, i % 2 ? '#FFD0D2' : '#fff')).join('')}
      <path d="M18 198H222L212 232H28Z" fill="${P('red')}"/>${K.heart(76, 214, .6, 'cream')}${K.heart(120, 214, .6, 'cream')}${K.heart(164, 214, .6, 'cream')}`],
    rug_forest: [420, 84, `
      ${around(30, 186, 29, (x, y) => `<ellipse cx="${x}" cy="${y}" rx="19" ry="9" fill="${P('mint')}"/>`)}<ellipse cx="210" cy="42" rx="184" ry="28" fill="${P('mint')}" stroke="none"/>
      <ellipse cx="210" cy="42" rx="158" ry="21" fill="#D7EBCA" stroke="${LEAF}" stroke-width="3"/>${flat([[104, 44, 2.1, '#fff'], [158, 62, 1.6, '#FFD0D2'], [210, 34, 2.3, '#fff'], [264, 60, 1.6, '#FFD0D2'], [316, 42, 2.1, '#fff']].map(([x, y, s, c]) => K.daisy(x, y, s, c)).join(''))}`],
    lamp_forest: [130, 260, `
      <ellipse cx="65" cy="244" rx="46" ry="12" fill="${P('mint')}"/><path d="M45 240Q36 176 48 112H82Q94 176 85 240Q65 250 45 240Z" fill="${CREAM}"/>${face(65, 182, 1.05)}
      <path d="M8 114Q65 138 122 114Q118 126 65 130Q12 126 8 114Z" fill="${P('pink')}"/><ellipse class="glow" cx="65" cy="122" rx="46" ry="9" fill="${GLOW}"/>
      <path d="M6 114C2 56 32 18 65 18C98 18 128 56 124 114Q65 136 6 114Z" fill="${P('red')}"/><g stroke="none" fill="${CREAM}"><ellipse cx="62" cy="50" rx="14" ry="11"/><ellipse cx="30" cy="80" rx="9" ry="10"/><ellipse cx="98" cy="78" rx="10" ry="11"/><ellipse cx="66" cy="98" rx="9" ry="7"/></g>
      <g class="glow" stroke="none" fill="${GLOW}"><ellipse cx="62" cy="50" rx="14" ry="11"/><ellipse cx="30" cy="80" rx="9" ry="10"/><ellipse cx="98" cy="78" rx="10" ry="11"/><ellipse cx="66" cy="98" rx="9" ry="7"/></g>${K.daisy(34, 240, .9)}${K.daisy(98, 242, .75, '#FFD0D2')}`],
    picture_forest: [120, 150, `
      <path d="M60 8L30 40M60 8L90 40" stroke-width="3"/><ellipse cx="60" cy="90" rx="52" ry="56" fill="${P('wood')}"/><ellipse cx="60" cy="90" rx="38" ry="42" fill="#EAF4DF"/>${shroom(48, 122, .92, 'red', -6)}${shroom(76, 124, .6, 'gold', 8)}<path d="M28 118Q60 132 92 118" stroke="${LEAF}" stroke-width="5"/>${leaf(44, 36, -60, .5)}${leaf(76, 36, 60, .5)}${K.daisy(60, 34, 1)}`],
    shelf_forest: [260, 130, `
      ${leaf(46, 72, -40, .85)}${leaf(46, 72, 40, .85)}${leaf(46, 72, 0, 1)}${pot(46, 100, 'red')}
      <rect x="92" y="42" width="62" height="57" rx="16" fill="#F4FAF1"/><path d="M96 84Q123 76 150 84V88Q150 96 142 96H104Q96 96 96 88Z" fill="${P('mint')}" stroke="none"/>${shroom(114, 88, .58)}${shroom(136, 90, .42, 'gold')}<rect x="92" y="42" width="62" height="57" rx="16"/><rect x="98" y="30" width="50" height="15" rx="6" fill="${P('wood')}"/>
      ${books(172, [[17, 52, 'mint'], [19, 44, 'cream'], [17, 56, 'red']])}${K.daisy(198, 76, .55)}
      <rect x="6" y="98" width="248" height="16" rx="6" fill="${P('wood')}"/><path d="M20 106H88M150 106H240" stroke="#DDB48F"/>${leaf(40, 112, 160, .4)}${leaf(130, 112, 190, .4)}${leaf(220, 112, 165, .4)}`],

    /* ===== Đêm trăng ===== */
    bedBack_moon: [420, 300, `
      ${line('M40 290V96M380 290V96', 14, '#DCCFF1')}${star(40, 78, 1.5, -10, P('gold'), 4)}${star(380, 78, 1.5, 10, P('gold'), 4)}
      <path d="M34 292V166C34 66 112 20 210 20C308 20 386 66 386 166V292Z" fill="${P('lav')}"/><path d="M58 292V168C58 86 124 46 210 46C296 46 362 86 362 168V292Z" fill="${P('night')}"/>
      ${moon(212, 96, 1.55, -18, P('gold'), 4)}${star(258, 88, .72, 12)}${star(152, 104, .72, -12)}<g stroke="none">${[[112, 118], [308, 118], [88, 160], [334, 160], [184, 66], [286, 82], [130, 76]].map(([x, y], i) => K.star(x, y, i % 2 ? .5 : .7, GLOW)).join('')}</g>
      ${lace([104, 232], [210, 240], [316, 232], 11, 9, P('lav'))}${pillow('#C9B8E8')}`],
    bedFront_moon: front({ leg: '#DCCFF1', cover: 'night', fold: 'lav', foot: 'lav', edge: lace([18, 64], [210, 14], [402, 64], 17, 9, P('lav')),
      art: `<g stroke="none">${[[46, 92], [84, 72], [120, 96], [160, 72], [252, 94], [290, 72], [330, 96], [372, 78]].map(([x, y], i) => i % 2 ? K.star(x, y, .6, '#fff') : star(x, y, .62, 0, '#FBDF9A')).join('')}</g>`,
      badge: `<path d="M34 124H140M280 124H386" stroke="#F1EAFB"/>${moon(206, 128, .95, -18)}${star(232, 126, .7, 10)}` }),
    window_moon: [240, 240, `
      <path d="M34 216V116Q34 28 120 28Q206 28 206 116V216Z" fill="${P('lav')}"/>${view(ARCH, ['#E5D9F6', '#CDBDEC'], ['#8E7FC0', '#7D6FB2'])}${line('M120 46V200M52 122H188', 5, '#DCCFF1')}
      <path d="M20 22H82Q78 96 44 146Q40 182 46 208H18Q12 110 20 22Z" fill="${P('night')}"/><path d="M220 22H158Q162 96 196 146Q200 182 194 208H222Q228 110 220 22Z" fill="${P('night')}"/>
      <g stroke="none">${[[38, 56], [56, 82], [32, 106], [32, 180], [66, 46]].map(([x, y], i) => K.star(x, y, i % 2 ? .5 : .7, GLOW) + K.star(240 - x, y, i % 2 ? .5 : .7, GLOW)).join('')}</g>
      ${line('M12 20H228', 7, CREAM)}${star(12, 20, 1)}${star(228, 20, 1)}${star(36, 148, .95, -8)}${star(204, 148, .95, 8)}<rect x="16" y="208" width="208" height="20" rx="10" fill="${P('lav')}"/>`],
    rug_moon: [420, 84, `
      ${around(28, 190, 31, (x, y) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="${P('gold')}" stroke-width="3"/>`)}<ellipse cx="210" cy="42" rx="186" ry="29" fill="${P('night')}"/><ellipse cx="210" cy="42" rx="164" ry="23" stroke="#DCCFF1" stroke-width="3" stroke-dasharray="2 11"/>
      ${flat(`${moon(210, 42, 1.9, -20, P('gold'), 4)}${star(118, 42, 1.7)}${star(302, 42, 1.7)}<g stroke="none">${K.star(164, 26, 1, '#fff')}${K.star(256, 60, 1, '#fff')}${K.star(74, 50, .9, '#fff')}${K.star(346, 36, .9, '#fff')}</g>`)}`],
    lamp_moon: [130, 260, `
      <ellipse cx="65" cy="246" rx="40" ry="10" fill="${P('lav')}"/>${line('M65 240V118', 7, '#DCCFF1')}${star(65, 178, .95, 0)}
      <g class="glow" stroke="${GLOW}" stroke-width="6"><path d="M8 38L2 32M4 72H-2M12 106L6 112M66 6V0"/></g>${moon(72, 70, 2.35, -14, P('gold'), 4)}<g class="glow">${moon(72, 70, 2.35, -14, GLOW, 4)}</g>${face(42, 74, .72)}
      <path d="M80 28V62" stroke-width="2.600"/>${star(80, 74, .9, 0, CREAM)}`],
    picture_moon: [120, 150, `
      <path d="M60 8L28 36M60 8L92 36" stroke-width="3"/><path d="M8 144V84Q8 32 60 32Q112 32 112 84V144Z" fill="${P('lav')}"/><path d="M22 131V86Q22 46 60 46Q98 46 98 86V131Z" fill="${P('night')}"/>${moon(62, 96, 1.35, -90, P('gold'))}${K.bunny(60, 92, .82)}<g stroke="none">${K.star(36, 82, .5, GLOW)}${K.star(84, 72, .55, GLOW)}</g>${star(60, 32, 1)}`],
    shelf_moon: [260, 130, `
      <path d="M44 99L54 70M74 99L58 70" stroke-width="5"/><g transform="rotate(-28 52 58)"><rect x="18" y="46" width="60" height="24" rx="8" fill="${P('night')}"/><rect x="72" y="42" width="16" height="32" rx="6" fill="${P('gold')}"/><rect x="10" y="50" width="12" height="16" rx="4" fill="${P('gold')}"/></g>
      ${books(112, [[17, 48, 'night'], [19, 56, 'lav'], [15, 42, 'gold']])}${moon(139, 68, .42, 0, P('gold'), 2.6)}
      <rect x="186" y="40" width="48" height="59" rx="14" fill="#F6F1FD"/>${star(201, 86, .68, -12)}${star(221, 84, .68, 14)}${star(211, 66, .68, 4)}<rect x="186" y="40" width="48" height="59" rx="14"/><rect x="190" y="27" width="40" height="15" rx="6" fill="${P('lav')}"/>
      <rect x="6" y="98" width="248" height="15" rx="7.500" fill="${P('lav')}"/>${lace([14, 112], [130, 112], [246, 112], 13, 6, P('gold'))}`],
  });
}
