/* Rig nhân vật: các lớp ảnh cắt từ artwork gốc (bím tóc, thân, đầu, mắt, miệng) xếp trong
   khung 300x340, pivot giữa hai bàn chân (150,325). Trang phục dùng cùng hệ toạ độ nên khớp ngay. */
{
  const INK = BO.INK = '#7B3B47';
  /* Màu chuyển sắc dùng chung cho mọi hình SVG trong game */
  const G = { pink: ['#FFDCE4', '#FFA9BE'], rose: ['#FFA9BE', '#F27C99'], cream: ['#FFFFFF', '#FCE6DF'], red: ['#FF9CA8', '#EB5F78'], sky: ['#E3F4FF', '#A6D3F5'],
    lav: ['#F1E8FF', '#CBB3F2'], gold: ['#FFF3C2', '#F8C869'], mint: ['#E3F8E6', '#A4DDB6'], wood: ['#FFE9DA', '#F3C3AA'], choco: ['#C98A78', '#9A5B52'], night: ['#6A6BA8', '#9C8CCB'] };
  BO.DEFS = `<defs>${Object.entries(G).map(([k, [a, b]]) => `<linearGradient id="g-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}</defs>`;
  BO.globalDefs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${BO.DEFS}</svg>`;

  /* ---------- Hoạ tiết dùng lại: nơ, tim, sao, mặt thỏ ---------- */
  const at = (x, y, s, r, body) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
  const K = BO.kit = {
    bow: (x, y, s = 1, c = 'rose', r = 0) => at(x, y, s, r, `<path d="M-3 5L-17 25L-6 22L0 9L6 22L17 25L3 5Z" fill="url(#g-${c})"/><path d="M-3 0C-13 -18 -34 -18 -31 0C-34 18 -13 17 -3 0ZM3 0C13 -18 34 -18 31 0C34 18 13 17 3 0Z" fill="url(#g-${c})"/><path d="M-22 -5Q-16 -2 -10 0M22 -5Q16 -2 10 0" stroke-width="2"/><path d="M-26 -7Q-25 -11 -21 -11M20 -11Q24 -11 26 -8" stroke="#fff"/><ellipse rx="6.5" ry="7.5" fill="url(#g-${c})"/>`),
    heart: (x, y, s = 1, c = 'rose', r = 0) => at(x, y, s, r, `<path d="M0 14C-22 -1 -17 -16 -8 -15C-3 -15 0 -10 0 -8C0 -10 3 -15 8 -15C17 -16 22 -1 0 14Z" fill="url(#g-${c})"/><path d="M-11 -6Q-11 -10 -7 -11" stroke="#fff"/>`),
    star: (x, y, s = 1, f = '#fff') => at(x, y, s, 0, `<path d="M0 -13Q2 -2 11 0Q2 2 0 13Q-2 2 -11 0Q-2 -2 0 -13Z" fill="${f}"/>`),
    bunny: (x, y, s = 1, r = 0) => at(x, y, s, r, `<path d="M-6 -14C-22 -46 -3 -54 0 -16C3 -54 22 -46 6 -14" fill="url(#g-cream)"/><path d="M-7 -22Q-11 -36 -7 -38M7 -22Q11 -36 7 -38" stroke="#FFB3C4" stroke-width="5"/><ellipse rx="25" ry="20" fill="url(#g-cream)"/><g stroke="none"><circle cx="-10" cy="-1" r="2.8" fill="${INK}"/><circle cx="10" cy="-1" r="2.8" fill="${INK}"/><ellipse cx="-16" cy="6" rx="5" ry="3.4" fill="#FFBCCB"/><ellipse cx="16" cy="6" rx="5" ry="3.4" fill="#FFBCCB"/></g><path d="M-4 6Q-2 9 0 6Q2 9 4 6" stroke-width="2"/>`),
    daisy: (x, y, s = 1, c = '#fff') => at(x, y, s, 0, [0, 60, 120, 180, 240, 300].map(a => `<ellipse cy="-8" rx="4.6" ry="7" transform="rotate(${a})" fill="${c}" stroke-width="2"/>`).join('') + `<circle r="4.6" fill="#FFD36E" stroke-width="2"/>`),
  };
  const mir = s => `<g transform="translate(300 0) scale(-1 1)">${s}</g>`;
  const two = s => s + mir(s);
  const dots = (list, r = 2.4, c = '#fff') => `<g fill="${c}" stroke="none">${list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;

  /* ---------- Khuôn cắt may ---------- */
  const puff = c => two(`<path d="M121 209C104 210 86 226 80 243Q88 257 105 254Q116 240 120 224Z" fill="url(#g-${c})"/><path d="M92 234Q100 238 106 246M102 224Q108 230 111 238" stroke-width="2"/>`);
  const longSleeve = c => two(`<path d="M121 209C98 212 76 238 70 259Q80 273 100 270Q114 244 120 224Z" fill="url(#g-${c})"/>`);
  const collar = c => two(`<path d="M150 214Q136 206 121 207Q112 214 116 223Q134 231 150 216Z" fill="url(#g-${c})"/>`);

  /* box = khung nhìn cho icon. img = [ảnh, x, y, rộng, cao] nếu dùng ảnh cắt sẵn */
  const I = BO.WEAR_IMG;
  BO.WEAR = {
    /* Quần áo */
    shorts: { box: [88, 244, 124, 84], img: [[I.shorts, 95, 250, 110.5, 70]] },
    dress: { box: [58, 198, 184, 118], img: [[I.dress, 64, 203, 172, 110]] },
    sweater: { box: [62, 200, 176, 94], art: `
      ${longSleeve('cream')}<path d="M120 208Q150 220 180 208Q190 236 203 276Q150 294 97 276Q110 236 120 208Z" fill="url(#g-cream)"/>
      <path d="M99 270Q150 287 201 270" stroke="#FFA9BE" stroke-width="5"/>${two('<path d="M72 256Q84 268 101 264" stroke="#FFA9BE" stroke-width="5"/>')}
      <path d="M124 209Q150 226 176 209" stroke="#FFA9BE" stroke-width="7"/>${K.heart(150, 247, 1.15)}` },
    overalls: { box: [80, 200, 140, 124], art: `
      ${puff('cream')}<path d="M121 208Q150 220 179 208L190 246H110Z" fill="url(#g-cream)"/>
      <path d="M124 210L128 238M176 210L172 238" stroke="#7DB6E4" stroke-width="10"/>
      <path d="M122 234H178L184 254Q206 272 205 300Q190 312 157 306L151 288L143 306Q112 312 97 300Q96 272 116 254Z" fill="url(#g-sky)"/>
      <path d="M134 248H166V262Q150 274 134 262Z" fill="url(#g-cream)"/><path d="M98 294Q120 304 145 299M202 294Q180 304 155 299" stroke="#fff"/>${K.heart(150, 256, .42)}
      <circle cx="127" cy="239" r="4" fill="#FFD36E"/><circle cx="173" cy="239" r="4" fill="#FFD36E"/>` },
    berry: { box: [74, 200, 152, 116], art: `
      ${puff('cream')}<path d="M121 208Q150 220 179 208L186 246Q214 268 218 298Q150 322 82 298Q86 268 114 246Z" fill="url(#g-red)"/>
      <path d="M114 246Q150 256 186 246" stroke="#fff" stroke-width="5"/>
      ${dots([[132, 232], [150, 238], [168, 232], [112, 268], [132, 274], [152, 270], [172, 276], [190, 268], [100, 288], [122, 294], [144, 292], [164, 298], [184, 292], [204, 288]], 2.7, '#FFE9B0')}
      <path d="M118 208Q150 220 182 208L178 224L168 216L160 230L150 219L140 230L132 216L122 224Z" fill="url(#g-mint)"/>
      <path d="M82 298Q92 308 102 303Q112 313 124 307Q136 315 150 309Q164 315 176 307Q188 313 198 303Q208 308 218 298" stroke="#fff" stroke-width="5"/>` },
    pajamas: { box: [62, 200, 176, 126], art: `
      ${longSleeve('lav')}<path d="M116 262H184Q206 280 204 312Q180 322 155 314L150 294L145 314Q120 322 96 312Q94 280 116 262Z" fill="url(#g-lav)"/>
      <path d="M120 208Q150 220 180 208Q188 238 200 274Q150 288 100 274Q112 238 120 208Z" fill="url(#g-lav)"/>
      <path d="M150 219V281" stroke-width="2"/><circle cx="156" cy="238" r="3" fill="#fff" stroke-width="2"/><circle cx="156" cy="258" r="3" fill="#fff" stroke-width="2"/>
      <g stroke="none">${[[128, 240], [176, 250], [122, 264], [180, 230], [112, 292], [184, 292], [88, 250], [212, 250]].map(([x, y]) => K.star(x, y, .5, '#FFF3C2')).join('')}</g>${collar('cream')}` },
    gown: { box: [54, 198, 192, 134], art: `
      ${puff('lav')}<path d="M114 246Q74 270 62 316Q150 342 238 316Q226 270 186 246Z" fill="url(#g-lav)"/>
      <path d="M114 246Q92 276 88 306Q112 314 118 300Q130 314 150 304Q170 314 182 300Q188 314 212 306Q208 276 186 246Z" fill="url(#g-pink)"/>
      <path d="M62 316Q74 326 86 319Q98 331 112 324Q130 336 150 328Q170 336 188 324Q202 331 214 319Q226 326 238 316" stroke="#fff" stroke-width="5"/>
      <path d="M121 208Q150 222 179 208L186 246Q150 260 114 246Z" fill="url(#g-pink)"/><path d="M114 246Q150 260 186 246" stroke="#F3B63F" stroke-width="5"/>
      ${K.bow(150, 250, .62, 'gold')}<g stroke="none">${[[104, 284], [130, 278], [172, 280], [196, 286], [150, 292], [80, 304], [220, 304]].map(([x, y], i) => K.star(x, y, i % 2 ? .55 : .75)).join('')}</g>${K.heart(150, 228, .5, 'gold')}` },

    /* Giày dép */
    slippers: { box: [100, 280, 100, 58], img: [[I.slipL, 109, 283, 42, 52.4], [I.slipR, 154, 283, 42, 52.4]] },
    socks: { box: [94, 276, 114, 60], art: two(`<path d="M104 292Q128 300 148 292Q152 332 128 333Q102 330 104 292Z" fill="url(#g-cream)"/><path d="M102 291Q107 299 114 294Q121 302 128 296Q136 302 142 295Q147 298 150 290" stroke="#FFA9BE" stroke-width="5"/><path d="M110 322Q126 332 144 320" stroke="#FFC4D1"/>`) },
    janes: { box: [94, 282, 114, 54], art: two(`<path d="M104 312Q104 334 128 334Q150 334 149 312Q138 320 127 319Q114 320 104 312Z" fill="url(#g-rose)"/><path d="M107 306Q128 315 147 305" stroke-width="7"/><path d="M107 306Q128 315 147 305" stroke="#F27C99" stroke-width="3"/><circle cx="127" cy="310" r="3.6" fill="#FFF3C2" stroke-width="2"/><path d="M112 324Q116 328 122 328" stroke="#fff"/>`) },
    boots: { box: [92, 268, 118, 68], art: two(`<path d="M104 290L103 314Q103 334 128 334Q151 334 149 312L149 290Z" fill="url(#g-pink)"/><path d="M103 324Q127 336 150 322" stroke-width="3"/><path d="M99 288Q98 278 109 280Q116 273 125 279Q135 273 142 280Q154 278 153 289Q152 298 142 295Q134 301 126 296Q116 301 109 296Q99 298 99 288Z" fill="url(#g-cream)"/>${K.bow(127, 308, .45)}`) },
    glass: { box: [94, 280, 114, 56], art: two(`<path d="M104 308Q103 334 128 334Q151 334 149 308Q138 318 127 317Q114 318 104 308Z" fill="url(#g-sky)"/><path d="M111 323Q117 329 126 329M140 318Q144 322 142 327" stroke="#fff"/><path d="M104 308Q114 318 127 317Q138 318 149 308" stroke="#F3B63F" stroke-width="4"/>${K.heart(127, 313, .5, 'gold')}<g stroke="none">${K.star(108, 296, .5)}${K.star(146, 298, .42)}</g>`) },

    /* Phụ kiện: đầu */
    bow: { box: [170, 38, 80, 66], img: [[I.bow, 182, 46, 62, 46.6]] },
    band: { box: [66, 26, 168, 92], art: `<path d="M74 100Q92 40 150 40Q208 40 226 100L212 104Q196 58 150 58Q104 58 88 104Z" fill="url(#g-rose)"/>${dots([[86, 88], [98, 68], [118, 54], [182, 54], [202, 68], [214, 88]], 3)}${K.bow(150, 44, 1, 'pink')}` },
    beret: { box: [70, 8, 160, 88], art: `<path d="M84 76C58 34 110 14 158 18C214 20 244 50 216 78Q150 58 84 76Z" fill="url(#g-red)"/><path d="M84 76Q150 58 216 78Q214 90 208 90Q150 72 92 88Q86 86 84 76Z" fill="url(#g-rose)"/><path d="M160 18Q160 8 168 6" stroke-width="5"/><path d="M96 48Q104 34 122 30" stroke="#fff" stroke-width="4"/>${K.heart(196, 60, .6, 'cream')}` },
    daisies: { box: [58, 34, 184, 78], art: `<path d="M74 100Q96 48 150 48Q204 48 226 100" stroke="#7DBE8E" stroke-width="7"/>${[[78, 92, 1], [92, 72, 1.15], [114, 56, 1.2], [150, 50, 1.45], [186, 56, 1.2], [208, 72, 1.15], [222, 92, 1]].map(([x, y, s], i) => K.daisy(x, y, s, i % 2 ? '#FFD0DB' : '#fff')).join('')}` },
    hood: { box: [22, -6, 256, 218], art: `
      <path d="M62 112C34 118 22 168 34 198Q48 216 62 196C74 172 78 140 80 116ZM238 112C266 118 278 168 266 198Q252 216 238 196C226 172 222 140 220 116Z" fill="url(#g-cream)"/>
      <path d="M56 132C44 144 40 172 46 186Q52 192 57 182C64 164 66 148 66 134ZM244 132C256 144 260 172 254 186Q248 192 243 182C236 164 234 148 234 134Z" fill="#FFBCCB" stroke="none"/>
      <path d="M58 132C46 60 92 26 150 26C208 26 254 60 242 132Q232 140 226 128Q214 84 150 82Q86 84 74 128Q68 140 58 132Z" fill="url(#g-cream)"/>
      <g stroke="none"><circle cx="124" cy="56" r="4" fill="${INK}"/><circle cx="176" cy="56" r="4" fill="${INK}"/><ellipse cx="108" cy="66" rx="8" ry="5" fill="#FFBCCB"/><ellipse cx="192" cy="66" rx="8" ry="5" fill="#FFBCCB"/></g><path d="M144 64Q147 69 150 64Q153 69 156 64"/>${K.bow(206, 44, .95)}` },
    tiara: { box: [84, -4, 132, 74], art: `<path d="M98 60L92 22L118 40L150 6L182 40L208 22L202 60Q150 44 98 60Z" fill="url(#g-gold)"/><path d="M98 60Q150 44 202 60L200 68Q150 52 100 68Z" fill="url(#g-gold)"/>${K.heart(150, 34, .85)}<circle cx="92" cy="20" r="5" fill="#fff"/><circle cx="208" cy="20" r="5" fill="#fff"/><circle cx="150" cy="4" r="5.5" fill="#fff"/><circle cx="120" cy="50" r="3.6" fill="#CBB3F2" stroke-width="2"/><circle cx="180" cy="50" r="3.6" fill="#CBB3F2" stroke-width="2"/>` },
    /* Phụ kiện: mặt */
    shades: { box: [80, 128, 140, 70], art: `<g fill="#FF8FAA" fill-opacity=".34" stroke="#EB5F78" stroke-width="5.5"><path d="M115 192C80 170 88 142 102 142C111 142 115 149 115 153C115 149 119 142 128 142C142 142 150 170 115 192ZM185 192C150 170 158 142 172 142C181 142 185 149 185 153C185 149 189 142 198 142C212 142 220 170 185 192Z"/><path d="M137 154Q150 146 163 154"/></g><path d="M97 153Q98 149 103 149M167 153Q168 149 173 149" stroke="#fff" stroke-width="4"/>` },
    freckles: { box: [84, 168, 132, 34], art: `${K.heart(99, 186, .55)}${K.heart(201, 186, .55)}<g stroke-width="1.6">${K.star(86, 176, .45, '#FFF3C2')}${K.star(214, 176, .45, '#FFF3C2')}</g>` },
    /* Phụ kiện: tay */
    purse: { box: [192, 240, 64, 86], art: `<path d="M206 286Q206 254 224 254Q242 254 242 286" stroke-width="7"/><path d="M206 286Q206 254 224 254Q242 254 242 286" stroke="#FFD36E" stroke-width="3"/><path d="M198 284H250Q256 316 224 322Q192 316 198 284Z" fill="url(#g-red)"/>${dots([[210, 298], [224, 304], [238, 298], [217, 312], [231, 312]], 2.2, '#FFE9B0')}<path d="M198 284L208 294L216 284L224 295L232 284L240 294L250 284Z" fill="url(#g-mint)"/>` },
    balloon: { box: [194, 56, 100, 214], art: `<path d="M220 266Q250 218 246 142" stroke-width="2.6"/><path d="M246 142C194 108 206 66 228 68C240 68 246 80 246 86C246 80 252 68 264 68C286 66 298 108 246 142Z" fill="url(#g-rose)"/><path d="M222 90Q222 80 231 78" stroke="#fff" stroke-width="5"/><path d="M241 148L246 141L251 148Z" fill="#F27C99"/>` },
    plush: { box: [174, 232, 92, 92], img: [[BO.SPRITES.bunnyDoll.src, 180, 238, 82, 80]] },
  };

  const wrap = (box, body, cls = '', attr = '') =>
    `<svg class="${cls}" ${attr} xmlns="http://www.w3.org/2000/svg" viewBox="${box}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const image = (src, x, y, w, h) => `<image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const wear = id => { const o = BO.WEAR[id]; return o ? (o.img || []).map(i => image(...i)).join('') + (o.art || '') : ''; };
  const LAYER = [-3.4, 36.5, 295.3, 303.6];          // vị trí chung của mọi lớp rig trong khung 300x340
  const layer = k => image(BO.RIG[k], ...LAYER);
  const NECK = '<path d="M121 203H179L175 232Q150 226 125 232Z" fill="#FDEBDE" stroke="none"/>';

  BO.wearIcon = id => wrap(BO.WEAR[id].box.join(' '), wear(id));

  BO.petSVG = (worn = {}) => {
    const w = slot => wear(worn[slot]);
    return wrap('0 0 300 340', `
    <g class="rig">
      ${NECK}${layer('body')}
      <g class="dirt" stroke="none" fill="#B08968"><path d="M128 238q10-8 18 0t-4 11q-16 4-14-11z"/><path d="M170 292q10-10 18 0t-4 13q-16 3-14-13z"/><circle cx="92" cy="240" r="5"/><circle cx="118" cy="306" r="5"/></g>
      ${w('feet')}${w('body')}${w('hand')}
      <g class="head">
        <g class="braid left">${layer('braid')}</g>
        <g class="braid right"><g transform="translate(300.6 0) scale(-1 1)">${layer('braid')}</g></g>
        ${layer('head')}
        <g class="dirt" stroke="none" fill="#B08968"><path d="M92 92q11-9 20 0t-4 13q-18 4-16-13z"/><path d="M196 188q8-7 14 0t-3 9q-12 3-11-9z"/><circle cx="196" cy="80" r="6"/></g>
        <g class="e-open"><g class="eye">${layer('eyeL')}${layer('eyeR')}</g></g>
        <g class="e-happy" stroke-width="5"><path d="M101 168Q115 150 130 168M170 168Q185 150 199 168"/><path d="M101 168L94 165M199 168L206 165" stroke-width="3.6"/></g>
        <g class="e-shut" stroke-width="5"><path d="M101 162Q115 176 130 162M170 162Q185 176 199 162"/><path d="M104 167L99 172M111 170.500L109 177M196 167L201 172M189 170.500L191 177" stroke-width="3.6"/></g>
        <g class="brow" stroke-width="4"><path d="M103 141L122 135M197 141L178 135"/></g>
        <g class="m-smile">${layer('mouth')}</g>
        <path class="m-sad" d="M139 187Q150 175 161 187" stroke-width="4"/>
        <path class="m-cat" d="M138 178Q144 187 150 179Q156 187 162 178" stroke-width="4"/>
        <g class="m-open"><path d="M134 175Q150 168 166 175Q168 201 150 201Q132 201 134 175Z" fill="#C9414F"/><path d="M141 195Q150 184 159 195Q155 200 150 200Q145 200 141 195Z" fill="#FF9BA6" stroke="none"/><path d="M142 174.500Q150 171.500 158 174.500L156 179H144Z" fill="#fff" stroke="none"/></g>
        ${w('face')}${w('head')}
      </g>
      <g class="foam"></g>
      <g class="wet" stroke="#6FB2DE" stroke-width="2.4" fill="#CBEBFC"><path d="M96 216q-7 12 0 15 7-3 0-15z"/><path d="M206 222q-7 12 0 15 7-3 0-15z"/><path d="M176 60q-8 14 0 18 8-4 0-18z"/><path d="M110 74q-7 12 0 15 7-3 0-15z"/><path d="M132 288q-7 12 0 15 7-3 0-15z"/><path d="M176 296q-7 12 0 15 7-3 0-15z"/></g>
      <circle class="mouth-anchor" cx="150" cy="184" r="1" fill="none" stroke="none"/>
      <g class="hits" fill="transparent" stroke="none">
        <path data-zone="feet" d="M96 284H212V340H96Z"/>
        <path data-zone="belly" d="M112 206H188L238 262L214 286H88L64 262Z"/>
        <path data-zone="head" d="M52 180Q50 40 150 40Q250 40 248 180Q200 212 150 210Q100 212 52 180Z"/>
        <path data-zone="braid" d="M0 140L40 112L70 122V172L20 182ZM300 140L260 112L230 122V172L280 182Z"/>
      </g>
    </g>`, 'pet-svg');
  };

  /* Ghép nhân vật đang mặc đồ thành một ảnh phẳng cho mini-game */
  BO.petSprite = worn => {
    const Z = 2, cv = document.createElement('canvas'), out = { img: cv, w: 300, h: 340, ready: false };
    cv.width = 300 * Z; cv.height = 340 * Z;
    const load = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
    const rig = (k, flip) => load(BO.RIG[k]).then(i => [i, ...LAYER, flip]);
    const cloth = slot => {
      const o = BO.WEAR[worn[slot]];
      if (!o) return [];
      const jobs = (o.img || []).map(([src, ...r]) => load(src).then(i => [i, ...r]));
      if (o.art) jobs.push(load('data:image/svg+xml,' + encodeURIComponent(wrap('0 -40 300 380', BO.DEFS + o.art, '', 'width="600" height="760"'))).then(i => [i, 0, -40, 300, 380]));
      return jobs;
    };
    Promise.all([rig('braid'), rig('braid', true), rig('body'), ...cloth('feet'), ...cloth('body'), ...cloth('hand'), rig('head'), rig('eyeL'), rig('eyeR'), rig('mouth'), ...cloth('face'), ...cloth('head')]).then(all => {
      const g = cv.getContext('2d');
      g.setTransform(Z, 0, 0, Z, 0, 0);
      all.forEach(([i, x, y, w, h, flip], n) => {
        if (n === 2) { g.fillStyle = '#FDEBDE'; g.fillRect(123, 203, 54, 28); }
        if (!i) return;
        g.save();
        if (flip) { g.translate(300.6, 0); g.scale(-1, 1); }
        g.drawImage(i, x, y, w, h); g.restore();
      });
      out.ready = true;
    });
    return out;
  };
}
