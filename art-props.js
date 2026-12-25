/* Đồ vật, đồ ăn, hạt và icon dạng SVG, vẽ theo phong cách của artwork: hồng pastel, viền nâu đỏ, nơ, tim, thỏ, ren.
   Mỗi sprite: [rộng, cao, nội dung]. Pivot mặc định: giữa cạnh đáy.
   Muốn dùng PNG của bạn thì khai báo BO.ASSET_OVERRIDES trong config.js. */
{
  const K = BO.kit, INK = BO.INK;
  const P = k => `url(#g-${k})`;                       // màu chuyển sắc, chỉ dùng cho fill
  const PINK = '#FFC4D1', ROSE = '#F4849F', CREAM = '#FFF7F2', LAV = '#CBB3F2', SKY = '#8CC9F2', MINT = '#A4DDB6', GOLD = '#F8C869';
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const dots = (list, r = 4, c = '#fff') => `<g fill="${c}" stroke="none">${list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  /* Viền ren: các múi tròn chạy dọc theo một đường cong */
  const lace = ([x0, y0], [cx, cy], [x1, y1], n, h = 12, fill = P('cream')) => {
    const at = t => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1].map(v => +v.toFixed(1));
    return `<path d="M${x0} ${y0}${rep(n, i => { const m = at((i + .5) / n), e = at((i + 1) / n); return `Q${m[0]} ${m[1] + h * 2} ${e}`; })}Q${cx} ${cy} ${x0} ${y0}Z" fill="${fill}"/>`;
  };
  const line = (d, w, c) => `<path d="${d}" stroke-width="${w + 9}"/><path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
  const pot = (x, y, c = 'rose') => `<path d="M${x - 20} ${y - 32}H${x + 20}L${x + 14} ${y}H${x - 14}Z" fill="${P(c)}"/>`;
  const leaf = (x, y, r, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0Q-18 -22 0 -52Q18 -22 0 0Z" fill="${P('mint')}"/></g>`;
  const pack = (x, y, s = 1, c = 'rose', r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-30 -42L-22 -48L-15 -42L-7 -48L0 -42L7 -48L15 -42L22 -48L30 -42V38L22 44L15 38L7 44L0 38L-7 44L-15 38L-22 44L-30 38Z" fill="${P(c)}"/><path d="M-29 -33H29M-29 29H29" stroke="#fff" stroke-width="2.6"/>${K.bunny(0, 7, .74)}</g>`;
  const plush = (x, y, w) => `<image href="${BO.SPRITES.bunnyDoll.src}" x="${x}" y="${y}" width="${w}" height="${w * 261 / 267}"/>`;

  const PANE = 'M50 202V120Q50 44 120 44Q190 44 190 120V202Z';
  const ART = {
    /* ===== Dùng chung ===== */
    window: [240, 240, `
      <path d="M34 216V116Q34 28 120 28Q206 28 206 116V216Z" fill="${P('cream')}"/><path d="${PANE}" fill="${P('sky')}"/>
      <g class="day" stroke="none"><circle cx="156" cy="86" r="16" fill="#FFE7A0"/><path d="M66 126a12 12 0 0 1 20-12a15 15 0 0 1 27 4a10 10 0 0 1 1 19H70a8 8 0 0 1-4-11z" fill="#fff"/><path d="M50 202V174Q84 150 120 172Q156 148 190 170V202Z" fill="#FFD3DD"/><path d="M50 202V188Q92 172 128 188Q160 176 190 188V202Z" fill="#FFB9C9"/></g>
      <g class="night" stroke="none"><path d="${PANE}" fill="#6A6BA8"/><path d="M160 72a20 20 0 1 0 11 33a17 17 0 0 1-11-33z" fill="#FFF3C2"/><path d="M50 202V184Q92 164 128 184Q160 170 190 184V202Z" fill="#8E7FC0"/>${K.star(80, 92, .6, '#FFF3C2')}${K.star(104, 70, .45, '#FFF3C2')}${K.star(86, 140, .4, '#FFF3C2')}</g>
      <path d="${PANE}"/>${line('M120 46V200M52 126H188', 5, CREAM)}
      <path d="M20 20H104Q100 96 46 146Q42 180 48 206H18Q12 110 20 20Z" fill="${P('pink')}"/><path d="M220 20H136Q140 96 194 146Q198 180 192 206H222Q228 110 220 20Z" fill="${P('pink')}"/>
      <path d="M44 24Q42 84 30 132M72 24Q68 80 40 128M196 24Q198 84 210 132M168 24Q172 80 200 128" stroke="${ROSE}" stroke-width="3"/>
      ${line('M12 18H228', 7, CREAM)}${K.heart(10, 20, .8)}${K.heart(230, 20, .8)}${K.bow(37, 148, .75)}${K.bow(203, 148, .75)}
      <rect x="16" y="208" width="208" height="20" rx="10" fill="${P('cream')}"/>`],
    rug: [420, 84, `
      ${rep(26, i => { const a = i / 26 * Math.PI * 2; return `<ellipse cx="${(210 + 184 * Math.cos(a)).toFixed(1)}" cy="${(42 + 28 * Math.sin(a)).toFixed(1)}" rx="24" ry="11" fill="${CREAM}"/>`; })}
      <ellipse cx="210" cy="42" rx="184" ry="29" fill="${P('pink')}" stroke="${ROSE}"/><ellipse cx="210" cy="42" rx="160" ry="22" stroke="#fff" stroke-width="3" stroke-dasharray="2 11"/>
      <g transform="translate(0 20) scale(1 .5)">${K.heart(210, 44, 1.8)}${K.heart(110, 44, 1.1, 'cream')}${K.heart(310, 44, 1.1, 'cream')}</g>`],
    picture: [120, 150, `
      <path d="M60 8L28 36M60 8L92 36" stroke-width="3"/><rect x="8" y="32" width="104" height="112" rx="22" fill="${P('rose')}"/><rect x="21" y="45" width="78" height="86" rx="14" fill="${CREAM}"/>
      ${K.bunny(60, 98, 1.15)}${K.bow(60, 124, .5)}${K.bow(60, 33, .8, 'pink')}`],
    shelf: [260, 130, `
      ${plush(10, 22, 80)}
      <rect x="104" y="52" width="17" height="48" rx="4" fill="${P('lav')}"/><rect x="121" y="42" width="19" height="58" rx="4" fill="${P('rose')}"/><path d="M145 100L157 50L174 54L162 102Z" fill="${P('gold')}"/>${K.heart(130.5, 66, .42, 'cream')}
      ${leaf(212, 72, -34, .85)}${leaf(212, 72, 34, .85)}${K.daisy(212, 40, 1.15, '#FFD0DB')}${pot(212, 100, 'cream')}
      <rect x="6" y="98" width="248" height="15" rx="7.500" fill="${P('cream')}"/>${lace([14, 112], [130, 112], [246, 112], 13, 6, P('pink'))}`],

    /* ===== Phòng ngủ ===== */
    bedBack: [420, 300, `
      <path d="M126 82C84 -8 146 -14 168 66ZM294 82C336 -8 274 -14 252 66Z" fill="${P('cream')}"/><path d="M134 52Q124 24 134 20M286 52Q296 24 286 20" stroke="${PINK}" stroke-width="12"/>
      <path d="M30 292V146Q30 98 76 92Q92 60 134 68Q168 40 210 50Q252 40 286 68Q328 60 344 92Q390 98 390 146V292Z" fill="${P('rose')}"/>
      <path d="M52 292V152Q54 116 90 113Q106 86 142 92Q172 68 210 76Q248 68 278 92Q314 86 330 113Q366 116 368 152V292Z" fill="${P('cream')}"/>
      ${dots([[84, 142], [120, 120], [300, 120], [336, 142], [164, 106], [256, 106]], 4.5, PINK)}${K.heart(210, 108, 1.2)}
      ${lace([104, 232], [210, 240], [316, 232], 11, 9)}<path d="M92 172Q100 138 210 142Q320 138 328 172Q336 226 318 238H102Q84 226 92 172Z" fill="#fff"/><path d="M112 164Q126 158 142 158M308 164Q296 158 280 158" stroke="${PINK}"/>`],
    bedFront: [420, 170, `
      ${line('M46 130V158M374 130V158', 12, CREAM)}
      <path d="M22 44Q210 -8 398 44L406 126H14Z" fill="${P('rose')}"/>
      ${dots([...Array(22)].map((_, i) => [38 + i * 16.4, i % 2 ? 100 : 78]), 4.6)}
      <path d="M22 44Q210 -8 398 44L402 66Q210 16 18 66Z" fill="${P('cream')}"/>${lace([18, 64], [210, 14], [402, 64], 17, 9)}
      <rect x="10" y="112" width="400" height="34" rx="17" fill="${P('pink')}"/><path d="M34 123H110M310 123H386" stroke="#fff"/>${K.bow(210, 126, 1.15)}`],
    lamp: [130, 260, `
      <ellipse cx="65" cy="246" rx="40" ry="10" fill="${P('pink')}"/><path d="M42 216Q42 176 65 176Q88 176 88 216Q88 246 65 246Q42 246 42 216Z" fill="${P('cream')}"/>${line('M65 176V118', 7, CREAM)}${K.heart(65, 212, 1.05)}
      <ellipse class="glow" cx="65" cy="118" rx="52" ry="13" fill="#FFF3C2"/>
      <path d="M10 112L34 34Q65 20 96 34L120 112Q65 130 10 112Z" fill="${P('pink')}"/>${lace([9, 110], [65, 130], [121, 110], 8, 8)}
      ${dots([[48, 54], [78, 48], [62, 78], [36, 88], [92, 80], [74, 102]], 5)}${K.bow(65, 32, .85)}`],

    /* ===== Phòng tắm ===== */
    tubBack: [440, 200, `<ellipse cx="220" cy="48" rx="208" ry="38" fill="${P('cream')}"/><ellipse cx="220" cy="52" rx="188" ry="28" fill="${P('sky')}"/>${dots([[96, 50], [120, 60], [322, 48], [346, 58], [300, 64]], 7)}`],
    tubFront: [440, 200, `
      ${line('M92 168V188M348 168V188', 14, GOLD)}
      <path d="M12 48Q220 122 428 48L402 152Q388 184 220 186Q52 184 38 152Z" fill="${P('pink')}"/>
      ${lace([20, 74], [220, 146], [420, 74], 17, 9)}<path d="M12 48Q220 122 428 48L422 78Q220 150 18 78Z" fill="${P('cream')}"/>
      <path d="M52 112Q60 140 74 152M66 108Q70 122 76 130" stroke="#fff"/>${K.bunny(220, 156, 1.1)}${K.heart(136, 146, .95)}${K.heart(304, 146, .95)}${K.bow(220, 102, 1.05)}`],
    sink: [190, 330, `
      <path d="M95 10Q172 20 168 96Q160 160 95 166Q30 160 22 96Q18 20 95 10Z" fill="${P('rose')}"/><path d="M95 28Q152 36 150 94Q142 144 95 148Q48 144 40 94Q38 36 95 28Z" fill="#EAF7FF"/><path d="M62 96L96 60M80 114L118 74" stroke="#fff" stroke-width="7"/>${K.bow(95, 16, 1.05, 'pink')}
      ${line('M95 214V188H116V200', 6, GOLD)}
      <rect x="24" y="238" width="142" height="86" rx="14" fill="${P('pink')}"/><path d="M95 240V322"/>${K.heart(60, 282, 1.05, 'cream')}${K.heart(130, 282, 1.05, 'cream')}<path d="M8 212H182Q180 246 150 248H40Q10 246 8 212Z" fill="${P('cream')}"/>${lace([26, 247], [95, 247], [164, 247], 8, 6)}`],
    towelrack: [170, 160, `
      ${line('M12 18H158', 6, CREAM)}
      <path d="M28 18H92V126H28Z" fill="${P('rose')}"/>${lace([28, 126], [60, 126], [92, 126], 4, 7)}${K.bunny(60, 82, .82)}
      <path d="M102 18H146V94H102Z" fill="${P('cream')}"/>${lace([102, 94], [124, 94], [146, 94], 3, 6, P('pink'))}${K.heart(124, 62, .85)}`],
    bottles: [220, 120, `
      <rect x="22" y="36" width="38" height="54" rx="12" fill="${P('lav')}"/><rect x="31" y="20" width="20" height="16" rx="5" fill="${CREAM}"/>${K.heart(41, 64, .62, 'cream')}
      <rect x="72" y="46" width="38" height="44" rx="12" fill="${P('rose')}"/><path d="M91 46V30H76"/>${K.bow(91, 68, .5, 'cream')}
      ${leaf(148, 60, -30, .7)}${leaf(148, 60, 30, .7)}${K.daisy(148, 36, 1)}${pot(148, 90, 'cream')}<rect x="176" y="58" width="30" height="32" rx="10" fill="${P('gold')}"/>${dots([[186, 50], [196, 46]], 5)}
      <rect x="6" y="88" width="208" height="15" rx="7.500" fill="${P('cream')}"/>${lace([14, 102], [110, 102], [206, 102], 11, 5, P('pink'))}`],

    /* ===== Bếp ===== */
    fridge: [190, 350, `
      ${line('M44 334V342M146 334V342', 9, CREAM)}
      <rect x="10" y="10" width="170" height="324" rx="36" fill="${P('pink')}"/><path d="M28 60Q30 30 60 28" stroke="#fff" stroke-width="7"/><path d="M10 130H180"/>${line('M34 82V108M34 152V204', 5, CREAM)}
      ${K.bunny(100, 88, 1.25)}${K.bow(100, 114, .6)}<rect x="78" y="160" width="68" height="54" rx="8" fill="#fff" stroke-width="3" transform="rotate(4 112 187)"/>${K.heart(112, 188, 1.05)}
      ${K.daisy(66, 254, 1.05)}${K.daisy(132, 268, 1.3, '#FFD0DB')}${K.heart(92, 296, .8, 'cream')}`],
    counter: [400, 240, `
      <path d="M96 84Q90 46 128 44H156Q194 46 188 84Z" fill="${P('rose')}"/><path d="M98 60H84M186 60H200M126 40Q142 28 158 40" stroke-width="6"/>${K.heart(142, 66, .8, 'cream')}
      ${line('M296 86V46Q296 28 314 28Q332 28 332 46', 6, GOLD)}
      <rect x="18" y="98" width="364" height="130" rx="18" fill="${P('cream')}"/><rect x="44" y="122" width="146" height="90" rx="18" fill="${P('pink')}"/><rect x="60" y="142" width="114" height="54" rx="14" fill="#9A5B6C"/><path d="M76 182L98 154M92 186L106 168" stroke="#E9B6C2"/>${dots([[70, 132], [84, 132], [98, 132]], 3.4)}
      <rect x="208" y="122" width="74" height="90" rx="14" fill="${P('pink')}"/><rect x="292" y="122" width="74" height="90" rx="14" fill="${P('pink')}"/>${K.bow(245, 160, .95)}${K.bow(329, 160, .95)}
      ${lace([20, 102], [200, 102], [380, 102], 18, 8, P('rose'))}<rect x="6" y="82" width="388" height="22" rx="11" fill="${P('cream')}"/>`],
    jars: [230, 120, `
      ${[[20, ROSE], [86, GOLD], [152, LAV]].map(([x, c]) => `<rect x="${x}" y="32" width="54" height="58" rx="14" fill="#FFF7FA"/><path d="M${x + 4} 58H${x + 50}V76Q${x + 50} 87 ${x + 40} 87H${x + 14}Q${x + 4} 87 ${x + 4} 76Z" fill="${c}" stroke="none"/><rect x="${x}" y="32" width="54" height="58" rx="14"/><rect x="${x + 4}" y="19" width="46" height="16" rx="7" fill="${P('pink')}"/>${K.heart(x + 27, 66, .7, 'cream')}`).join('')}
      <rect x="4" y="88" width="222" height="15" rx="7.500" fill="${P('cream')}"/>${lace([12, 102], [115, 102], [218, 102], 12, 5, P('pink'))}`],
    pans: [240, 130, `
      ${line('M8 14H232', 6, CREAM)}
      <path d="M46 18V62" stroke-width="7"/><circle cx="46" cy="86" r="27" fill="${P('rose')}"/>${K.heart(46, 87, .85, 'cream')}<path d="M108 18V58"/><path d="M90 60H126L121 104Q108 114 95 104Z" fill="${P('lav')}"/>
      <path d="M160 18V66" stroke-width="7"/><ellipse cx="160" cy="84" rx="14" ry="19" fill="${P('gold')}"/><path d="M204 18V62M192 62V84Q204 100 216 84V62M204 62V92"/>`],

    /* ===== Phòng chơi ===== */
    tv: [280, 260, `
      <path d="M92 40C62 -22 108 -26 122 32ZM168 40C198 -22 152 -26 138 32Z" fill="${P('cream')}"/><path d="M99 22Q92 4 98 2M161 22Q168 4 162 2" stroke="${PINK}" stroke-width="8"/>
      <rect x="16" y="28" width="248" height="162" rx="34" fill="${P('rose')}"/><rect x="34" y="46" width="180" height="126" rx="24" fill="#8A5670"/>
      <g class="tv-off"><path d="M58 78L88 62" stroke="#C99AAE"/><path d="M106 94L144 109L106 124Z" fill="#fff"/></g>
      <g class="tv-on"><rect x="36" y="48" width="176" height="122" rx="22" fill="#FFF3C2" stroke="none"/><g class="tv-sun">${K.bunny(124, 116, 1.35)}</g>${lace([38, 168], [124, 156], [210, 168], 8, -11, P('pink'))}</g>
      ${K.heart(240, 78, .8, 'cream')}<circle cx="239" cy="110" r="9" fill="${P('gold')}"/><path d="M230 138h18M230 150h18"/>
      <rect x="34" y="190" width="212" height="46" rx="14" fill="${P('cream')}"/><path d="M140 192V234M62 236v16M218 236v16"/>${K.bow(87, 213, .6)}${K.bow(193, 213, .6)}`],
    arcade: [190, 340, `
      <path d="M22 330V60Q24 12 95 10Q166 12 168 60V330Z" fill="${P('rose')}"/><path d="M30 66Q34 26 95 24Q156 26 160 66Z" fill="${P('cream')}"/>${K.bow(95, 48, .9)}${K.heart(54, 50, .55)}${K.heart(136, 50, .55)}
      <rect x="36" y="80" width="118" height="102" rx="18" fill="#FFF0F4"/><g transform="translate(46 84) scale(.36)">${K.heart(30, 40, 1.6, 'red')}</g>${K.star(80, 104, .8, '#FFE08A')}${K.heart(120, 112, .85)}<circle cx="98" cy="132" r="9" fill="${P('lav')}"/><path d="M74 156H118L110 174H82Z" fill="${P('gold')}"/>
      <path d="M18 196H172L182 232H8Z" fill="${P('cream')}"/><path d="M58 218V200"/><circle cx="58" cy="194" r="11" fill="${P('red')}"/><circle cx="112" cy="214" r="8" fill="${P('lav')}"/><circle cx="138" cy="214" r="8" fill="${P('gold')}"/>
      ${K.bunny(95, 284, 1.2)}<path d="M34 318H156" stroke="#fff"/>`],
    bookcase: [190, 320, `
      <rect x="10" y="10" width="170" height="300" rx="22" fill="${P('pink')}"/><g fill="${CREAM}"><rect x="26" y="26" width="138" height="78" rx="10"/><rect x="26" y="118" width="138" height="78" rx="10"/><rect x="26" y="210" width="138" height="84" rx="10"/></g>
      <rect x="36" y="48" width="16" height="56" rx="3" fill="${P('lav')}"/><rect x="52" y="40" width="18" height="64" rx="3" fill="${P('rose')}"/><rect x="70" y="54" width="14" height="50" rx="3" fill="${P('gold')}"/>${leaf(130, 74, -28, .6)}${leaf(130, 74, 28, .6)}${K.daisy(130, 54, .9)}${pot(130, 104, 'cream')}
      ${plush(34, 126, 70)}<path d="M112 196V160H148V196Z" fill="${P('sky')}"/><path d="M118 160V142H142V160Z" fill="${P('gold')}"/>${K.heart(130, 178, .6, 'cream')}
      <rect x="40" y="244" width="110" height="50" rx="12" fill="${P('rose')}"/>${K.bow(95, 266, .85, 'cream')}`],
    bunting: [560, 90, `
      <path d="M6 14Q280 76 554 14" stroke-width="4"/>${rep(9, i => { const x = 34 + i * 61, y = 14 + 31 * (1 - ((x - 280) / 274) ** 2); return i % 2 ? K.bow(x, y + 6, .95) : `<path d="M${x - 21} ${y}H${x + 21}V${y + 26}L${x} ${y + 42}L${x - 21} ${y + 26}Z" fill="${P(['pink', 'cream', 'lav'][i / 2 % 3])}"/>${K.heart(x, y + 18, .62, i % 4 ? 'rose' : 'cream')}`; })}`],

    /* ===== Thay đồ ===== */
    wardrobe: [290, 390, `
      <path d="M14 366V76Q20 34 92 30Q112 8 145 8Q178 8 198 30Q270 34 276 76V366Z" fill="${P('pink')}"/><path d="M34 350V88Q38 56 145 52Q252 56 256 88V350Z" fill="#C98798"/>
      ${line('M36 104H254', 5, CREAM)}
      <path d="M62 130L84 112L106 130V166L118 236H50L62 166Z" fill="${P('lav')}"/>${lace([50, 236], [84, 236], [118, 236], 5, 6)}<path d="M126 130L146 112L166 130V170L178 252H114L126 170Z" fill="${P('cream')}"/>${K.heart(146, 160, .8)}${lace([114, 252], [146, 252], [178, 252], 5, 6, P('rose'))}<path d="M186 130L208 112L230 130V166L246 240H172L186 166Z" fill="${P('rose')}"/>${dots([[200, 176], [216, 186], [196, 204], [212, 214], [228, 206]], 3.6)}
      <rect x="34" y="288" width="222" height="62" rx="10" fill="${P('cream')}"/><path d="M145 290V348"/>${K.heart(90, 320, .9)}${K.heart(200, 320, .9)}${line('M42 366V378M248 366V378', 8, CREAM)}${K.bow(145, 34, 1.35)}`],
    mirror: [180, 350, `
      ${line('M44 340L62 288M136 340L118 288', 7, CREAM)}
      <rect x="14" y="18" width="152" height="292" rx="76" fill="${P('rose')}"/><rect x="31" y="35" width="118" height="258" rx="59" fill="#EAF7FF"/><path d="M58 126L104 74M62 168L122 102" stroke="#fff" stroke-width="10"/>${K.bow(90, 24, 1.3, 'pink')}${K.heart(24, 210, .7, 'cream')}${K.heart(156, 210, .7, 'cream')}`],
    gacha: [210, 350, `
      <path d="M62 62C30 -14 84 -18 96 50ZM148 62C180 -14 126 -18 114 50Z" fill="${P('cream')}"/><path d="M69 38Q60 14 68 11M141 38Q150 14 142 11" stroke="${PINK}" stroke-width="10"/>
      ${line('M44 330V340M166 330V340', 10, CREAM)}<path d="M14 332V86Q16 46 60 42H150Q194 46 196 86V332Z" fill="${P('rose')}"/>
      <path d="M8 74Q10 44 40 42H170Q200 44 202 74Z" fill="${P('cream')}"/>${[8, 72.67, 137.33].map(x => `<path d="M${x} 74H${x + 32.33}V82Q${x + 16} 100 ${x} 82Z" fill="${P('pink')}"/><path d="M${x + 32.33} 74H${x + 64.67}V82Q${x + 48.500} 100 ${x + 32.33} 82Z" fill="#fff"/>`).join('')}
      <path d="M40 55V74M72 45V74M105 44V74M138 45V74M170 55V74" stroke="${PINK}"/>
      <rect x="32" y="104" width="146" height="124" rx="18" fill="#FFF7FA"/>${pack(66, 142, .62, 'pink', -7)}${pack(105, 140, .62, 'lav', 4)}${pack(144, 143, .62, 'pink', 8)}${pack(66, 192, .62, 'lav', 6)}${pack(105, 193, .62, 'rose', -4)}${pack(144, 193, .62, 'gold', -9)}<path d="M44 140V120Q45 114 52 113" stroke="#fff" stroke-width="7"/>
      <rect x="46" y="250" width="76" height="58" rx="14" fill="#9A5B6C"/><path d="M54 262H114" stroke="#C99AAE"/><circle cx="152" cy="266" r="15" fill="${P('gold')}"/>${K.heart(152, 267, .62)}<path d="M142 298H162" stroke-width="7"/>`],
    podium: [420, 90, `${lace([10, 48], [210, 100], [410, 48], 20, 10)}<path d="M8 36V46Q20 76 210 76Q400 76 412 46V36Z" fill="${P('rose')}"/><ellipse cx="210" cy="36" rx="202" ry="30" fill="${P('pink')}"/><ellipse cx="210" cy="36" rx="176" ry="23" stroke="#fff" stroke-width="3" stroke-dasharray="2 11"/>${dots([[46, 60], [92, 66], [146, 69], [274, 69], [328, 66], [374, 60]], 3.6)}${K.bow(210, 68, .8, 'cream')}`],

    /* ===== Đồ ăn ===== */
    strawberry: [100, 100, `<path d="M50 92Q14 68 16 40Q22 22 50 26Q78 22 84 40Q86 68 50 92Z" fill="${P('red')}"/><path d="M34 46v4M50 44v4M66 46v4M42 62v4M58 62v4M50 76v3" stroke="#FFE9B0"/><path d="M50 28Q34 34 26 22Q40 22 50 28Q60 22 74 22Q66 34 50 28L50 12" fill="${P('mint')}"/>`],
    bao: [100, 100, `${`<path d="M34 34C20 2 42 -2 46 28ZM66 34C80 2 58 -2 54 28Z" fill="${P('cream')}"/>`}<path d="M10 70Q8 34 50 26Q92 34 90 70Q88 84 50 84Q12 84 10 70Z" fill="${P('cream')}"/><g stroke="none"><circle cx="36" cy="56" r="4" fill="${INK}"/><circle cx="64" cy="56" r="4" fill="${INK}"/><ellipse cx="25" cy="65" rx="7" ry="5" fill="#FFBCCB"/><ellipse cx="75" cy="65" rx="7" ry="5" fill="#FFBCCB"/></g><path d="M45 63Q48 67 50 63Q52 67 55 63" stroke-width="3"/><path d="M16 84H84L78 92H22Z" fill="${P('pink')}"/>`],
    banhmi: [100, 100, `<path d="M10 66Q8 40 50 34Q92 40 90 66Z" fill="#F0BE80"/><path d="M34 42L28 52M52 40L46 50M70 43L64 53" stroke="#FFF1CF"/><path d="M8 66Q18 58 28 66T48 66T68 66T92 66L88 74H12Z" fill="${P('mint')}"/><path d="M12 74H88Q88 88 50 88Q12 88 12 74Z" fill="#F7D3A2"/><path d="M22 74H54" stroke="${ROSE}" stroke-width="7"/>`],
    milk: [100, 100, `<path d="M26 38L38 18H66L76 38V90H26Z" fill="${P('cream')}"/><path d="M26 38H76"/><path d="M26 56Q50 46 76 56V90H26Z" fill="${P('pink')}"/><path d="M42 18V8H62V18"/>${K.heart(51, 72, .85)}`],
    cake: [100, 100, `<path d="M10 52L64 30Q90 36 90 54V84H10Z" fill="${P('cream')}"/><path d="M10 66H90V74H10Z" fill="${P('rose')}"/><path d="M10 52L64 30Q90 36 90 54Q84 64 77 54Q70 64 63 54Q56 64 49 54Q42 64 35 54Q28 64 21 54Q15 60 10 52Z" fill="${P('pink')}"/><path d="M56 34Q44 22 48 14Q56 8 64 14Q70 22 62 34Z" fill="${P('red')}"/><path d="M56 13L60 6" stroke="${MINT}"/>`],
    flan: [100, 100, `<ellipse cx="50" cy="82" rx="44" ry="10" fill="${P('pink')}"/><path d="M30 34H70L82 78Q50 88 18 78Z" fill="${P('gold')}"/><path d="M30 34Q50 26 70 34L74 48Q68 58 62 48Q54 62 46 50Q36 60 26 48Z" fill="${P('choco')}"/>${K.heart(50, 22, .7, 'red')}`],
    candy: [100, 100, `<path d="M28 44L6 26Q2 50 8 68L28 58ZM72 44L94 26Q98 50 92 68L72 58Z" fill="${P('rose')}"/><circle cx="50" cy="50" r="27" fill="${P('pink')}"/><path d="M38 27Q52 50 40 75M56 24Q70 50 58 76" stroke="#fff" stroke-width="7"/><circle cx="50" cy="50" r="27"/>`],
    donut: [100, 100, `<circle cx="50" cy="52" r="40" fill="#F5CFA0"/><path d="M50 14Q88 16 88 50Q82 62 74 56Q68 74 56 68Q46 80 38 68Q24 72 24 58Q14 60 12 48Q16 14 50 14Z" fill="${P('rose')}"/><circle cx="50" cy="48" r="13" fill="${CREAM}"/><path d="M28 36l5 4M46 24l6-2M70 32l-4 5M74 50l-6-1M34 56l5-3" stroke="#fff"/>`],

    /* ===== Dụng cụ & đồ chơi ===== */
    soap: [100, 100, `<rect x="10" y="38" width="80" height="48" rx="22" fill="${P('pink')}"/>${K.heart(50, 63, 1.05)}<circle cx="26" cy="28" r="11" fill="#fff"/><circle cx="48" cy="20" r="8" fill="#fff"/><circle cx="66" cy="28" r="6" fill="#fff"/>`],
    can: [100, 100, `${line('M88 88Q92 44 62 34', 6, GOLD)}<path d="M20 20Q34 4 54 14Q72 26 66 44L24 58Q8 40 20 20Z" fill="${P('rose')}"/><path d="M28 24Q36 14 48 18" stroke="#fff"/><path d="M24 58L66 44" stroke-width="9"/><path d="M24 58L66 44" stroke="#fff" stroke-width="3"/><path d="M26 70v10M42 66v14M58 62v10" stroke="${SKY}"/>`],
    towel: [100, 100, `<path d="M14 26H78Q90 26 90 40V80H26Q14 80 14 68Z" fill="${P('pink')}"/><path d="M26 80Q14 80 14 68T26 56H90"/><path d="M74 28V54M74 58V78" stroke="#fff" stroke-width="7"/>${K.bow(44, 40, .7)}`],
    ball: [100, 100, `<circle cx="50" cy="50" r="42" fill="#fff"/><path d="M50 8Q20 40 26 84A42 42 0 0 1 50 8Z" fill="${P('rose')}"/><path d="M50 8Q80 40 74 84A42 42 0 0 0 50 8Z" fill="${P('lav')}"/><path d="M26 84Q50 72 74 84A42 42 0 0 1 26 84Z" fill="${P('gold')}"/><circle cx="50" cy="50" r="42"/>${K.heart(50, 50, .85)}<path d="M24 36Q30 24 38 20" stroke="#fff"/>`],
    drum: [100, 100, `<path d="M12 42V76Q50 96 88 76V42Z" fill="${P('rose')}"/><path d="M12 46L32 84L50 52L68 84L88 46" stroke="#fff"/><path d="M12 42V76Q50 96 88 76V42"/><ellipse cx="50" cy="42" rx="38" ry="14" fill="${P('cream')}"/>${line('M34 36L14 12M62 36L84 13', 4, GOLD)}`],
    wand: [100, 100, `${line('M56 58L30 92', 5, ROSE)}<path d="M66 68C30 44 40 20 54 22C62 22 66 30 66 34C66 30 70 22 78 22C92 20 102 44 66 68Z" fill="#EAF7FF"/><path d="M50 34Q50 30 55 29" stroke="#fff"/><circle cx="22" cy="28" r="13" fill="#EAF7FF"/><circle cx="18" cy="56" r="7" fill="#EAF7FF"/>`],
    toBed: [100, 100, `<path d="M12 84V40Q14 22 32 22H68Q86 22 88 40V84" fill="${P('pink')}"/><rect x="26" y="34" width="48" height="24" rx="11" fill="#fff"/><path d="M8 60Q50 46 92 60V80H8Z" fill="${P('rose')}"/>${K.heart(50, 67, .7, 'cream')}`],
    light: [100, 100, `${line('M50 52V82', 6, CREAM)}<path d="M14 58L30 18Q50 10 70 18L86 58Q50 70 14 58Z" fill="${P('pink')}"/><path d="M30 88H70"/>${dots([[40, 32], [58, 28], [50, 48], [32, 50], [68, 48]], 4)}`],
    musicbox: [100, 100, `<rect x="12" y="46" width="68" height="40" rx="12" fill="${P('rose')}"/><path d="M80 64H90V50"/><circle cx="90" cy="46" r="5" fill="${GOLD}"/>${K.heart(46, 67, .9, 'cream')}<path d="M36 34V12L58 8V28"/><ellipse cx="30" cy="35" rx="7" ry="5" fill="${LAV}"/><ellipse cx="52" cy="29" rx="7" ry="5" fill="${LAV}"/>`],
    sack: [100, 100, pack(50, 51, .98, 'rose', -5)],
    burr: [100, 100, `<path d="M50 6L59 26L78 14L76 37L96 40L80 55L94 74L71 73L68 94L50 80L32 94L29 73L6 74L20 55L4 40L24 37L22 14L41 26Z" fill="#8E77BE"/><path d="M34 46L44 52M66 46L56 52" stroke="#fff"/><path d="M40 68Q50 60 60 68" stroke="#fff"/>`],
    basket: [160, 90, `<path d="M8 22H152L132 82H28Z" fill="${P('wood')}"/><path d="M44 26L54 80M80 26V80M116 26L106 80M18 52H142" stroke="#DDA184"/><path d="M8 22H152L132 82H28Z"/>${lace([6, 24], [80, 24], [154, 24], 9, 8)}<rect x="4" y="10" width="152" height="18" rx="9" fill="${P('pink')}"/>${K.bow(80, 24, .95)}`],

    /* ===== Hạt hiệu ứng ===== */
    heart: [40, 40, K.heart(20, 20, 1.05)],
    star: [40, 40, K.star(20, 20, 1.35, '#FFE08A')],
    ribbon: [40, 40, K.bow(20, 16, .55)],
    note: [40, 40, `<path d="M14 30V8L32 5V26"/><ellipse cx="10" cy="31" rx="6" ry="4" fill="${ROSE}"/><ellipse cx="28" cy="27" rx="6" ry="4" fill="${ROSE}"/>`],
    bubble: [40, 40, `<circle cx="20" cy="20" r="16" fill="#F4FBFF" fill-opacity=".85" stroke="#A9D3F0"/><path d="M12 16Q14 11 19 10" stroke="#fff"/>`],
    drop: [40, 40, `<path d="M20 5Q6 24 20 34Q34 24 20 5Z" fill="#B5DEF8"/>`],
    crumb: [40, 40, `<path d="M10 14L26 10L32 24L18 32Z" fill="#F0BE80"/>`],

    /* ===== Icon giao diện ===== */
    i_hunger: [40, 40, `<path d="M20 36Q5 27 7 17Q10 9 20 12Q30 9 33 17Q35 27 20 36Z" fill="${P('red')}"/><path d="M12 11Q20 16 28 11Q24 4 20 8Q16 4 12 11Z" fill="${MINT}"/>`],
    i_hygiene: [40, 40, `<path d="M18 4Q3 24 18 35Q33 24 18 4Z" fill="${P('sky')}"/><circle cx="31" cy="11" r="5" fill="#fff"/>`],
    i_energy: [40, 40, `<path d="M26 5a16 16 0 1 0 9 22a14 14 0 0 1-9-22z" fill="${P('lav')}"/>`],
    i_fun: [40, 40, K.heart(20, 21, 1.15)],
    coin: [40, 40, `<circle cx="20" cy="20" r="16" fill="${P('gold')}"/>${K.heart(20, 21, .62)}`],
    gem: [40, 40, `<path d="M10 7H30L37 16L20 36L3 16Z" fill="${P('lav')}"/><path d="M3 16H37M10 7L15 16L20 36L25 16L30 7" stroke-width="2.5"/>`],
    i_gear: [40, 40, `<circle cx="20" cy="20" r="11" fill="#fff"/><path d="M20 3v6M20 31v6M3 20h6M31 20h6M8 8l4 4M28 28l4 4M32 8l-4 4M12 28l-4 4" stroke-width="5"/><circle cx="20" cy="20" r="4"/>`],
    i_plus: [40, 40, `<path d="M20 9V31M9 20H31" stroke-width="7"/>`],
    i_note: [40, 40, `<path d="M14 30V8L32 5V26" stroke-width="4"/><ellipse cx="10" cy="31" rx="5" ry="4" fill="${INK}"/><ellipse cx="28" cy="27" rx="5" ry="4" fill="${INK}"/>`],
    i_track: [40, 40, `<path d="M5 13H28L22 7M35 27H12L18 33" stroke-width="4"/>`],
    i_sound: [40, 40, `<path d="M5 15H12L21 7V33L12 25H5Z" fill="${INK}"/><path d="M27 14Q31 20 27 26M32 9Q39 20 32 31"/>`],
    i_back: [40, 40, `<path d="M14 7L5 16L14 25M6 16H25Q35 17 35 26Q34 34 24 34H14" stroke-width="4"/>`],
    i_quest: [40, 40, `<rect x="7" y="6" width="26" height="30" rx="6" fill="#fff"/><path d="M13 16L16 19L21 13M25 17h3M13 27h15"/>`],
    r_bedroom: [56, 56, `<path d="M8 46V22Q9 11 20 11H36Q47 11 48 22V46" fill="${P('pink')}"/><rect x="16" y="18" width="24" height="13" rx="6" fill="#fff"/><path d="M5 33Q28 25 51 33V44H5Z" fill="${P('rose')}"/>`],
    r_bathroom: [56, 56, `<path d="M6 28H50L46 46Q28 52 10 46Z" fill="${P('rose')}"/>${K.heart(28, 38, .48, 'cream')}<circle cx="17" cy="22" r="8" fill="#fff"/><circle cx="30" cy="18" r="10" fill="#fff"/><circle cx="41" cy="23" r="6" fill="#fff"/>`],
    r_kitchen: [56, 56, `<path d="M9 26H47V40Q46 48 36 48H20Q10 48 9 40Z" fill="${P('rose')}"/><path d="M3 30h6M47 30h6"/><path d="M7 26Q9 15 28 15Q47 15 49 26Z" fill="${P('cream')}"/>${K.heart(28, 37, .5, 'cream')}<path d="M28 15V9"/>`],
    r_playroom: [56, 56, `<path d="M20 20C8 -2 24 -4 26 16ZM36 20C48 -2 32 -4 30 16Z" fill="${CREAM}"/><circle cx="28" cy="32" r="18" fill="${P('cream')}"/><g stroke="none"><circle cx="21" cy="31" r="2.4" fill="${INK}"/><circle cx="35" cy="31" r="2.4" fill="${INK}"/><circle cx="16" cy="37" r="3.6" fill="#FFBCCB"/><circle cx="40" cy="37" r="3.6" fill="#FFBCCB"/></g><path d="M25 37Q26.500 39 28 37Q29.500 39 31 37" stroke-width="2"/>`],
    r_dressup: [56, 56, `<path d="M20 8Q28 17 36 8L42 16L37 26L46 47Q28 53 10 47L19 26L14 16Z" fill="${P('rose')}"/><path d="M19 27H37" stroke="#fff"/><path d="M12 44Q28 49 44 44" stroke="#fff"/>`],
  };

  const svg = ([w, h, body], cls = '', px = '') =>
    `<svg class="${cls}" ${px} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none" stroke="${INK}" stroke-width="${w <= 60 ? 2.6 : 4}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

  /* ---------- Asset manager: PNG nếu có khai báo, không thì SVG ---------- */
  const canvasCache = {};
  BO.assets = {
    size(id) { const o = BO.ASSET_OVERRIDES[id]; return o ? [o.w, o.h] : ART[id]; },
    html(id, cls = '') {
      const o = BO.ASSET_OVERRIDES[id];
      return o ? `<img class="${cls}" src="${o.src}" width="${o.w}" height="${o.h}" alt="" draggable="false">` : svg(ART[id], cls);
    },
    /* Ảnh cho canvas: SVG được raster hoá một lần rồi dùng lại */
    image(id) {
      if (canvasCache[id]) return canvasCache[id];
      const [w, h, body] = this.size(id), o = BO.ASSET_OVERRIDES[id], img = new Image();
      img.src = o ? o.src : 'data:image/svg+xml,' + encodeURIComponent(svg([w, h, BO.DEFS + body], '', `width="${w * 2}" height="${h * 2}"`));
      return canvasCache[id] = { img, w, h };
    },
    /* Tải và giải mã trước mọi ảnh để không khựng khi đổi phòng hay thay đồ */
    preload() {
      const list = [...Object.values(BO.RIG), ...Object.values(BO.WEAR_IMG), ...Object.values(BO.SPRITES).map(s => s.src), ...Object.values(BO.ASSET_OVERRIDES).map(o => o.src)];
      return Promise.allSettled(list.map(src => { const i = new Image(); i.src = src; return i.decode(); }));
    },
  };
}
