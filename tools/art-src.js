/* Hình vector gốc, chỉ dùng trong xưởng (bake.js). Game chạy bằng ảnh đã xuất trong assets/.
   Kiểu vẽ: 2D phẳng, một màu cho mỗi mảng, viền nâu hồng, không đổ bóng. Nhân vật và tóc nằm ở js/doll.js. */
{
  const INK = BO.INK;
  /* Bảng màu phẳng: fill="url(#g-pink)" là một màu duy nhất, đổi ở đây là đổi cả game */
  const G = { pink: '#FFD0D2', rose: '#F7A3AE', cream: '#FFFBF2', red: '#EE848C', sky: '#C2DFF2', lav: '#DCCFF1', gold: '#FBDF9A', mint: '#C3DFB3', wood: '#F2D2B4', choco: '#AE7A68', night: '#8488B8' };
  BO.DEFS = `<defs>${Object.entries(G).map(([k, c]) => `<linearGradient id="g-${k}"><stop stop-color="${c}"/></linearGradient>`).join('')}</defs>`;

  /* ---------- Hoạ tiết dùng lại: nơ, tim, sao, mặt thỏ ---------- */
  const at = (x, y, s, r, body) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
  const K = BO.kit = {
    bow: (x, y, s = 1, c = 'rose', r = 0) => at(x, y, s, r, `<path d="M-3 5L-17 25L-6 22L0 9L6 22L17 25L3 5Z" fill="url(#g-${c})"/><path d="M-3 0C-13 -18 -34 -18 -31 0C-34 18 -13 17 -3 0ZM3 0C13 -18 34 -18 31 0C34 18 13 17 3 0Z" fill="url(#g-${c})"/><path d="M-22 -5Q-16 -2 -10 0M22 -5Q16 -2 10 0" stroke-width="2"/><ellipse rx="6.5" ry="7.5" fill="url(#g-${c})"/>`),
    heart: (x, y, s = 1, c = 'rose', r = 0) => at(x, y, s, r, `<path d="M0 14C-22 -1 -17 -16 -8 -15C-3 -15 0 -10 0 -8C0 -10 3 -15 8 -15C17 -16 22 -1 0 14Z" fill="url(#g-${c})"/>`),
    /* Thỏ bông tai cụp, đứng trên (x, y) */
    plush: (x, y, s = 1) => at(x, y, s, 0, `<path d="M-24 -18C-34 0 -26 9 0 9C26 9 34 0 24 -18Z" fill="url(#g-cream)"/>${[1, -1].map(k => `<g transform="scale(${k} 1)"><path d="M-22 -62C-50 -62 -58 -24 -47 -8C-39 2 -29 -8 -27 -26Z" fill="url(#g-cream)"/><path d="M-38 -44C-46 -32 -46 -20 -42 -14" stroke="#FFC2C6" stroke-width="6"/></g>`).join('')}<path d="M0 -70C24 -70 34 -54 34 -40C34 -22 20 -13 0 -13C-20 -13 -34 -22 -34 -40C-34 -54 -24 -70 0 -70Z" fill="url(#g-cream)"/><g stroke="none"><circle cx="-13" cy="-41" r="3.4" fill="#6B4A48"/><circle cx="13" cy="-41" r="3.4" fill="#6B4A48"/><ellipse cx="-22" cy="-32" rx="6" ry="4" fill="#FFC2C6"/><ellipse cx="22" cy="-32" rx="6" ry="4" fill="#FFC2C6"/></g><path d="M-5 -34Q-2.500 -30 0 -34Q2.500 -30 5 -34" stroke-width="2.200"/><path d="M-13 9C-20 0 -10 -6 -4 2M13 9C20 0 10 -6 4 2"/>${K.bow(0, -11, .5)}`),    star: (x, y, s = 1, f = '#fff') => at(x, y, s, 0, `<path d="M0 -13Q2 -2 11 0Q2 2 0 13Q-2 2 -11 0Q-2 -2 0 -13Z" fill="${f}"/>`),
    bunny: (x, y, s = 1, r = 0) => at(x, y, s, r, `<path d="M-6 -14C-22 -46 -3 -54 0 -16C3 -54 22 -46 6 -14" fill="url(#g-cream)"/><path d="M-7 -22Q-11 -36 -7 -38M7 -22Q11 -36 7 -38" stroke="#FFC9CC" stroke-width="5"/><ellipse rx="25" ry="20" fill="url(#g-cream)"/><g stroke="none"><circle cx="-10" cy="-1" r="2.8" fill="#6B4A48"/><circle cx="10" cy="-1" r="2.8" fill="#6B4A48"/><ellipse cx="-16" cy="6" rx="5" ry="3.4" fill="#FFC2C6"/><ellipse cx="16" cy="6" rx="5" ry="3.4" fill="#FFC2C6"/></g><path d="M-4 6Q-2 9 0 6Q2 9 4 6" stroke-width="2"/>`),
    daisy: (x, y, s = 1, c = '#fff') => at(x, y, s, 0, [0, 60, 120, 180, 240, 300].map(a => `<ellipse cy="-8" rx="4.6" ry="7" transform="rotate(${a})" fill="${c}" stroke-width="2"/>`).join('') + `<circle r="4.6" fill="#FFD36E" stroke-width="2"/>`),
  };
  K.at = at;
  const slip = `<path d="M-23 34Q-25 4 0 4Q25 4 23 34L22 56Q20 78 0 78Q-20 78 -22 56Z" fill="url(#g-pink)"/><path d="M-23 40Q0 26 23 40L22 58Q20 79 0 79Q-20 79 -22 58Z" fill="url(#g-rose)"/>${K.bunny(0, 52, .72)}`;
  /* Viền ren: các múi tròn chạy dọc theo một đường cong */
  K.lace = ([x0, y0], [cx, cy], [x1, y1], n, h = 12, fill = 'url(#g-cream)') => {
    const at = t => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1].map(v => +v.toFixed(1));
    const scallops = Array.from({ length: n }, (_, i) => { const m = at((i + .5) / n), e = at((i + 1) / n); return `Q${m[0]} ${m[1] + h * 2} ${e}`; }).join('');
    return `<path d="M${x0} ${y0}${scallops}Q${cx} ${cy} ${x0} ${y0}Z" fill="${fill}"/>`;
  };
  const mir = s => `<g transform="translate(300 0) scale(-1 1)">${s}</g>`;
  const two = s => s + mir(s);
  /* Thân trong artwork nằm hơi lệch phải so với đầu, nên áo quần và giày có trục riêng */
  const torso = s => `<g transform="translate(1.5 0)">${s}</g>`;
  const FEET = 306.9, pair = s => `${s}<g transform="translate(${FEET} 0) scale(-1 1)">${s}</g>`;
  const dots = (list, r = 2.4, c = '#fff') => `<g fill="${c}" stroke="none">${list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;

  /* ---------- Khuôn cắt may ---------- */
  const puff = (c, cuff) => two(`<path d="M122 207C103 208 86 220 80 234Q92 249 112 252Q119 236 121 222Z" fill="url(#g-${c})"/><path d="M80 234Q92 249 112 252L114 244Q98 241 87 228Z" fill="url(#g-${cuff})"/><path d="M103 216Q107 221 107 228M113 213Q115 219 114 226" stroke-width="1.8"/>`);
  const longSleeve = (c, cuff) => two(`<path d="M122 207C100 209 81 226 72 241Q86 256 109 260Q117 241 121 222Z" fill="url(#g-${c})"/><path d="M72 241Q86 256 109 260L112 251Q92 247 78 232Z" fill="url(#g-${cuff})"/>`);
  const shoe = (c, extra) => pair(`<path d="M103 304Q95 336 127 336Q159 336 151.5 304Q148 320 127 320Q106 320 103 304Z" fill="url(#g-${c})"/><path d="M103 326Q127 341 151 326" stroke-width="1.8"/>${extra}`);
  const collar = c => two(`<path d="M150 214Q136 206 121 207Q112 214 116 223Q134 231 150 216Z" fill="url(#g-${c})"/>`);

  /* Giày và vớ tách khỏi chân thì khó nhận ra, nên icon của chúng vẽ nhìn nghiêng */
  const sideShoe = (c, extra) => `<path d="M14 26Q26 28 32 40Q44 54 60 40Q72 38 90 48Q106 56 104 68H14Q7 46 14 26Z" fill="url(#g-${c})"/>${extra}`;
  const sideSock = x => `<g transform="translate(${x} 0)"><path d="M12 12H38V40Q38 47 48 51L62 57Q70 61 66 69Q63 75 54 75H30Q12 75 12 57Z" fill="url(#g-cream)"/><path d="M52 53Q46 60 50 75" stroke="#FFB9CA"/>${K.lace([9, 11], [25, 11], [41, 11], 4, 5, 'url(#g-pink)')}${K.heart(25, 36, .6)}</g>`;

  /* box = khung nhìn cho icon, icon = [khung nhìn, hình] nếu icon cần vẽ khác lúc mặc. Tranh người chơi vẽ thì cắt ở bake.js */
  BO.WEAR = {
    /* Quần áo */
    shorts: { box: [91, 244, 124, 84], art: torso(`<path d="M110 262C96 274 92 294 97 311Q110 319 123 315Q137 319 148 311L150 298L152 311Q163 319 177 315Q190 319 203 311C208 294 204 274 190 262Z" fill="url(#g-rose)"/><path d="M96 304Q110 311 123 307Q137 311 149 303M151 303Q163 311 177 307Q190 311 204 304" stroke-width="1.800"/><path d="M109 250Q150 244 191 250L192 264Q150 257 108 264Z" fill="url(#g-pink)"/><path d="M120 251v7M132 249v7M144 248v7M156 248v7M168 249v7M180 251v7" stroke-width="1.800"/>${K.bow(150, 268, .42, 'cream')}`) },
    pleat: { box: [84, 240, 134, 74], art: torso(`<path d="M111 254L94 296Q104 302 113 298Q122 306 132 301Q141 308 150 303Q159 308 168 301Q178 306 187 298Q196 302 206 296L189 254Z" fill="url(#g-sky)"/><path d="M97 288Q105 294 114 290Q123 297 133 293Q141 299 150 295Q159 299 167 293Q177 297 186 290Q195 294 203 288" stroke="#FFFBF2" stroke-width="4"/><path d="M122 257L113 296M136 258L132 299M150 258V301M164 258L168 299M178 257L187 296" stroke-width="1.800"/><path d="M111 246Q150 240 189 246L190 258Q150 252 110 258Z" fill="url(#g-sky)"/><circle cx="150" cy="249" r="3.200" fill="#FBDF9A" stroke-width="1.800"/>`) },
    jeans: { box: [88, 240, 126, 84], art: torso(`<path d="M110 252Q150 246 190 252C200 270 204 290 203 306Q180 314 156 308L150 286L144 308Q120 314 97 306C96 290 100 270 110 252Z" fill="url(#g-sky)"/><path d="M97 298Q120 306 146 300L144 311Q120 317 96 309ZM203 298Q180 306 154 300L156 311Q180 317 204 309Z" fill="url(#g-cream)"/><path d="M108 262Q150 255 192 262M150 258V286M104 268Q116 272 120 262M196 268Q184 272 180 262" stroke-width="1.800"/><circle cx="150" cy="253" r="2.800" fill="#FBDF9A" stroke-width="1.800"/>${K.heart(176, 284, .42)}`) },
    stripe: { box: [62, 200, 180, 92], art: torso(`${longSleeve('cream', 'sky')}${two('<path d="M111 212L117 240M98 219L105 249M87 229L92 251" stroke="#C2DFF2" stroke-width="6"/>')}<path d="M120 207Q150 221 180 207Q186 240 194 276Q150 290 106 276Q114 240 120 207Z" fill="url(#g-cream)"/><path d="M119 227Q150 239 181 227M116 243Q150 255 184 243M112 259Q150 271 188 259" stroke="#C2DFF2" stroke-width="7"/><path d="M120 207Q150 221 180 207Q186 240 194 276Q150 290 106 276Q114 240 120 207Z"/><path d="M120 207Q150 221 180 207L181 214Q150 229 119 214Z" fill="url(#g-sky)"/>`) },
    tee: { box: [70, 200, 164, 92], art: torso(`${puff('cream', 'rose')}<path d="M121 207Q150 221 179 207Q186 240 193 276Q150 290 107 276Q114 240 121 207Z" fill="url(#g-cream)"/><path d="M121 207Q150 221 179 207L180 213Q150 228 120 213Z" fill="url(#g-rose)"/><path d="M150 270Q130 258 133 244Q138 236 150 239Q162 236 167 244Q170 258 150 270Z" fill="url(#g-red)"/><path d="M142 248v2M150 252v2M158 248v2M146 258v2M154 258v2" stroke="#FFE9B0" stroke-width="2"/><path d="M138 238Q150 246 162 238Q156 230 150 235Q144 230 138 238Z" fill="url(#g-mint)"/>`) },
    cardi: { box: [62, 200, 180, 96], art: torso(`<path d="M126 209Q150 221 174 209L178 272Q150 280 122 272Z" fill="url(#g-cream)"/>${longSleeve('lav', 'cream')}${two(`<path d="M121 207Q112 240 104 278Q122 286 140 284Q140 250 129 211Z" fill="url(#g-lav)"/><path d="M104 278Q122 286 140 284L139 276Q122 278 106 270Z" fill="url(#g-cream)"/><path d="M129 211Q140 250 140 284" stroke-width="7"/><path d="M129 211Q140 250 140 284" stroke="#FFFBF2" stroke-width="3"/><path d="M113 254l5 5l5-5" stroke="#B9A4DC" stroke-width="2"/>`)}${K.heart(150, 246, .5)}`) },
    vest: { box: [70, 200, 164, 96], art: torso(`${puff('cream', 'cream')}<path d="M121 207Q150 220 179 207L184 250H116Z" fill="url(#g-cream)"/><path d="M124 212L150 248L176 212L182 210Q186 244 194 278Q150 292 106 278Q114 244 118 210Z" fill="url(#g-gold)"/><path d="M106 278Q150 292 194 278L192 270Q150 284 108 270Z" fill="url(#g-cream)"/><path d="M150 219L142 226L146 246L150 254L154 246L158 226Z" fill="url(#g-red)"/>${collar('cream')}<circle cx="150" cy="264" r="2.600" fill="#FFFBF2" stroke-width="1.800"/>`) },
    dress: { box: [58, 198, 188, 124], art: torso(`
      ${two(`<path d="M86 236C76 246 66 256 64 264Q71 272 79 267Q86 277 95 269Q104 274 109 262L112 246Z" fill="url(#g-cream)"/><path d="M122 208C102 210 88 224 83 240Q96 250 112 252Q119 238 121 224Z" fill="url(#g-cream)"/>${K.bow(97, 246, .36, 'rose', 16)}`)}
      <path d="M112 254Q92 276 80 302Q90 315 104 308Q116 319 131 311Q141 319 150 313Q159 319 169 311Q184 319 196 308Q210 315 220 302Q208 276 188 254Z" fill="url(#g-cream)"/>
      <path d="M113 250Q98 268 87 292Q96 299 106 294Q116 302 128 296Q140 304 150 298Q160 304 172 296Q184 302 194 294Q204 299 213 292Q202 268 187 250Z" fill="url(#g-pink)"/><path d="M128 258L122 292M150 259V296M172 258L178 292" stroke-width="1.800"/>
      <path d="M121 207Q150 220 179 207L187 250Q150 261 113 250Z" fill="url(#g-pink)"/><path d="M114 246Q150 257 186 246L187 252Q150 263 113 252Z" fill="url(#g-cream)"/>
      ${two('<path d="M150 214Q136 206 121 207Q108 214 108 226Q114 231 118 226Q123 234 129 228Q135 233 141 227Q149 226 150 214Z" fill="url(#g-cream)"/>')}${K.bunny(150, 244, .52)}${K.bow(150, 218, .4)}`) },    sweater: { box: [62, 200, 180, 104], art: torso(`
      ${longSleeve('cream', 'pink')}<path d="M120 207Q150 221 180 207Q188 240 206 284Q150 304 94 284Q112 240 120 207Z" fill="url(#g-cream)"/>
      <path d="M94 284Q150 304 206 284L203 275Q150 295 97 275Z" fill="url(#g-pink)"/><path d="M120 207Q150 221 180 207L181 214Q150 229 119 214Z" fill="url(#g-pink)"/>
      ${K.heart(150, 254, 1.2)}<path d="M112 262l4 4l4-4M180 262l4 4l4-4M126 234l3 3l3-3M168 234l3 3l3-3" stroke="#FFC4D1" stroke-width="2"/>`) },
    overalls: { box: [76, 200, 154, 124], art: torso(`
      <path d="M121 209L125 238H134L130 212ZM179 209L175 238H166L170 212Z" fill="url(#g-sky)"/>
      <path d="M122 234H178L184 254Q207 272 207 302Q190 314 158 308L152 290L146 308Q114 314 97 302Q96 272 116 254Z" fill="url(#g-sky)"/>
      <path d="M134 250H166V264Q150 276 134 264Z" fill="url(#g-cream)"/><path d="M99 295Q120 305 147 300M205 295Q182 305 157 300" stroke-width="1.800"/>${K.heart(150, 258, .42)}
      <circle cx="128" cy="240" r="3.8" fill="#FFD36E"/><circle cx="172" cy="240" r="3.8" fill="#FFD36E"/>`) },
    berry: { box: [72, 200, 160, 120], art: torso(`
      ${puff('cream', 'pink')}${K.lace([82, 296], [150, 320], [219, 296], 10, 8)}<path d="M121 207Q150 220 179 207L186 246Q215 268 220 297Q150 322 81 297Q86 268 114 246Z" fill="url(#g-red)"/>
      <path d="M114 244Q150 255 186 244L187 250Q150 261 113 250Z" fill="url(#g-cream)"/>
      ${dots([[132, 232], [150, 238], [168, 232], [110, 270], [131, 276], [152, 271], [173, 277], [192, 270], [98, 290], [121, 296], [144, 293], [164, 299], [185, 293], [205, 290]], 2.7, '#FFE9B0')}
      <path d="M118 207Q150 220 182 207L178 224L168 216L160 230L150 219L140 230L132 216L122 224Z" fill="url(#g-mint)"/>${K.bow(150, 250, .5, 'pink')}`) },
    pajamas: { box: [62, 200, 180, 126], art: torso(`
      ${longSleeve('lav', 'cream')}<path d="M116 262H186Q207 280 206 313Q182 323 157 315L152 295L147 315Q122 323 97 313Q96 280 116 262Z" fill="url(#g-lav)"/>
      <path d="M97 313Q122 323 147 315L145 306Q121 313 97 304ZM206 313Q182 323 157 315L159 306Q183 313 206 304Z" fill="url(#g-cream)"/>
      <path d="M120 207Q150 220 180 207Q188 238 202 276Q150 290 98 276Q112 238 120 207Z" fill="url(#g-lav)"/>
      <path d="M150 218V283" stroke-width="1.8"/><circle cx="156" cy="240" r="3" fill="#fff" stroke-width="1.8"/><circle cx="156" cy="260" r="3" fill="#fff" stroke-width="1.8"/>
      <g stroke="none">${[[128, 242], [178, 246], [122, 266], [180, 268], [112, 294], [186, 294], [95, 234], [205, 234]].map(([x, y]) => K.star(x, y, .5, '#FFF3C2')).join('')}</g>${collar('cream')}`) },
    gown: { box: [54, 198, 196, 136], art: torso(`
      ${puff('lav', 'pink')}${K.lace([63, 313], [150, 340], [237, 313], 13, 8)}<path d="M114 246Q74 270 61 314Q150 341 239 314Q226 270 186 246Z" fill="url(#g-lav)"/>
      <path d="M114 246Q92 276 88 306Q112 314 118 300Q130 314 150 304Q170 314 182 300Q188 314 212 306Q208 276 186 246Z" fill="url(#g-pink)"/>
      <path d="M121 207Q150 221 179 207L186 246Q150 260 114 246Z" fill="url(#g-pink)"/><path d="M114 243Q150 256 186 243L187 250Q150 263 113 250Z" fill="url(#g-gold)"/>
      ${K.bow(150, 252, .62, 'gold')}<g stroke="none">${[[104, 284], [130, 278], [172, 280], [196, 286], [150, 292], [80, 304], [222, 304]].map(([x, y], i) => K.star(x, y, i % 2 ? .55 : .75)).join('')}</g>${K.heart(150, 230, .5, 'gold')}`) },

    /* Giày dép */
    slippers: { box: [94, 266, 120, 74], icon: ['0 0 120 84', K.at(33, 0, 1, 0, slip) + K.at(87, 0, 1, 0, slip)], art: pair(`<path d="M102 304Q94 336 127 336Q160 336 152 304Q148 318 127 318Q106 318 102 304Z" fill="url(#g-rose)"/>${K.bunny(127, 317, .62)}`) },    socks: { icon: ['0 0 120 84', sideSock(46) + sideSock(2)], art: pair(`<path d="M101 292Q127 301 153 292Q159 335 127 336Q95 334 101 292Z" fill="url(#g-cream)"/>${K.lace([99, 291], [127, 299], [155, 291], 5, 6, 'url(#g-pink)')}<path d="M105 322Q127 336 149 322" stroke="#FFB9CA"/>${K.heart(127, 315, .5)}`) },
    janes: { icon: ['0 0 114 84', sideShoe('rose', `<path d="M12 68H105V73Q105 77 100 77H17Q12 77 12 73Z" fill="url(#g-cream)"/><path d="M22 32Q42 16 62 42" stroke-width="9"/><path d="M22 32Q42 16 62 42" stroke="#F27C99" stroke-width="4"/>${K.bow(68, 42, .62, 'cream')}`)], art: shoe('rose', `<path d="M102.5 300Q127 311 152 300V307Q127 318 102.5 307Z" fill="url(#g-rose)"/>${K.bow(127, 310, .42, 'cream')}`) },
    boots: { box: [88, 270, 132, 70], art: pair(`<path d="M101 290L100 314Q99 336 127 336Q156 336 154 314L153 290Z" fill="url(#g-pink)"/><path d="M101 324Q127 339 153 324" stroke-width="1.8"/><path d="M97 289Q95 278 107 280Q114 272 124 279Q134 272 144 280Q158 277 157 289Q156 299 145 296Q136 302 126 297Q115 302 108 296Q97 300 97 289Z" fill="url(#g-cream)"/>${K.bow(127, 311, .5)}`) },
    glass: { icon: ['0 0 114 84', sideShoe('sky', `<path d="M12 66H30L26 81H17Z" fill="url(#g-gold)"/><path d="M30 68H104" stroke-width="5"/><path d="M14 26Q26 28 32 40Q44 54 60 40" stroke="#E9A93A" stroke-width="4"/>${K.heart(66, 45, .85, 'gold')}`)], art: shoe('sky', `<path d="M103 304Q106 320 127 320Q148 320 151.5 304" stroke="#E9A93A" stroke-width="3.4"/>${K.heart(127, 317, .62, 'gold')}`) },

    /* Phụ kiện: đầu */
    bow: { box: [170, 38, 80, 66], art: K.bow(213, 68, 1.05, 'rose', 12) },
    band: { box: [58, 18, 184, 96], art: `<path d="M64 106C72 62 106 38 150 38C194 38 228 62 236 106C216 76 188 59 150 59C112 59 84 76 64 106Z" fill="url(#g-rose)"/>${dots([[82, 78], [98, 64], [117, 54], [183, 54], [202, 64], [218, 78]], 2.8)}${K.bow(150, 42, 1.05, 'pink')}` },
    beret: { box: [70, 8, 160, 88], art: `<path d="M84 76C58 34 110 14 158 18C214 20 244 50 216 78Q150 58 84 76Z" fill="url(#g-red)"/><path d="M84 76Q150 58 216 78Q214 90 208 90Q150 72 92 88Q86 86 84 76Z" fill="url(#g-rose)"/><path d="M160 18Q160 8 168 6" stroke-width="5"/>${K.heart(196, 60, .6, 'cream')}` },
    daisies: { box: [58, 34, 184, 78], art: `<path d="M74 100Q96 48 150 48Q204 48 226 100" stroke="#7DBE8E" stroke-width="7"/>${[[78, 92, 1], [92, 72, 1.15], [114, 56, 1.2], [150, 50, 1.45], [186, 56, 1.2], [208, 72, 1.15], [222, 92, 1]].map(([x, y, s], i) => K.daisy(x, y, s, i % 2 ? '#FFD0DB' : '#fff')).join('')}` },
    hood: { box: [22, -6, 256, 218], art: `
      <path d="M62 112C34 118 22 168 34 198Q48 216 62 196C74 172 78 140 80 116ZM238 112C266 118 278 168 266 198Q252 216 238 196C226 172 222 140 220 116Z" fill="url(#g-cream)"/>
      <path d="M56 132C44 144 40 172 46 186Q52 192 57 182C64 164 66 148 66 134ZM244 132C256 144 260 172 254 186Q248 192 243 182C236 164 234 148 234 134Z" fill="#FFC2C6" stroke="none"/>
      <path d="M58 132C46 60 92 26 150 26C208 26 254 60 242 132Q232 140 226 128Q214 84 150 82Q86 84 74 128Q68 140 58 132Z" fill="url(#g-cream)"/>
      <g stroke="none"><circle cx="124" cy="56" r="4" fill="#6B4A48"/><circle cx="176" cy="56" r="4" fill="#6B4A48"/><ellipse cx="108" cy="66" rx="8" ry="5" fill="#FFC2C6"/><ellipse cx="192" cy="66" rx="8" ry="5" fill="#FFC2C6"/></g><path d="M144 64Q147 69 150 64Q153 69 156 64"/>${K.bow(206, 44, .95)}` },
    tiara: { box: [84, -4, 132, 74], art: `<path d="M98 60L92 22L118 40L150 6L182 40L208 22L202 60Q150 44 98 60Z" fill="url(#g-gold)"/><path d="M98 60Q150 44 202 60L200 68Q150 52 100 68Z" fill="url(#g-gold)"/>${K.heart(150, 34, .85)}<circle cx="92" cy="20" r="5" fill="#fff"/><circle cx="208" cy="20" r="5" fill="#fff"/><circle cx="150" cy="4" r="5.5" fill="#fff"/><circle cx="120" cy="50" r="3.6" fill="#CBB3F2" stroke-width="2"/><circle cx="180" cy="50" r="3.6" fill="#CBB3F2" stroke-width="2"/>` },
    /* Phụ kiện: mặt */
    shades: { box: [80, 128, 140, 70], art: `<g fill="#FF8FAA" fill-opacity=".34" stroke="#EB5F78" stroke-width="5.5"><path d="M115 192C80 170 88 142 102 142C111 142 115 149 115 153C115 149 119 142 128 142C142 142 150 170 115 192ZM185 192C150 170 158 142 172 142C181 142 185 149 185 153C185 149 189 142 198 142C212 142 220 170 185 192Z"/><path d="M137 154Q150 146 163 154"/></g>` },
    freckles: { icon: ['0 0 100 66', K.heart(34, 36, 1.35, 'rose', -8) + K.heart(70, 32, 1.05, 'red', 10) + K.star(54, 12, .8, '#FFF3C2') + K.star(86, 54, .7, '#FFF3C2')], art: `${K.heart(99, 186, .55)}${K.heart(201, 186, .55)}<g stroke-width="1.6">${K.star(86, 176, .45, '#FFF3C2')}${K.star(214, 176, .45, '#FFF3C2')}</g>` },
    /* Phụ kiện: tay */
    purse: { box: [192, 240, 64, 86], art: `<path d="M206 286Q206 254 224 254Q242 254 242 286" stroke-width="7"/><path d="M206 286Q206 254 224 254Q242 254 242 286" stroke="#FFD36E" stroke-width="3"/><path d="M198 284H250Q256 316 224 322Q192 316 198 284Z" fill="url(#g-red)"/>${dots([[210, 298], [224, 304], [238, 298], [217, 312], [231, 312]], 2.2, '#FFE9B0')}<path d="M198 284L208 294L216 284L224 295L232 284L240 294L250 284Z" fill="url(#g-mint)"/>` },
    balloon: { box: [234, 46, 108, 118], art: `<path d="M224 266Q276 220 288 124" stroke-width="2"/><g transform="translate(288 122) scale(.9) translate(-246 -142)"><path d="M246 142C194 108 206 66 228 68C240 68 246 80 246 86C246 80 252 68 264 68C286 66 298 108 246 142Z" fill="url(#g-rose)"/><path d="M241 148L246 141L251 148Z" fill="#F27C99"/></g>` },
    plush: { box: [174, 232, 92, 92], art: K.plush(221, 311, .84) },
  };

}

/* Đồ vật, đồ ăn, hạt và icon dạng SVG, vẽ theo phong cách của artwork: hồng pastel, viền nâu đỏ, nơ, tim, thỏ, ren.
   Mỗi sprite: [rộng, cao, nội dung]. Pivot mặc định: giữa cạnh đáy. */
{
  const K = BO.kit, INK = BO.INK;
  const P = k => `url(#g-${k})`;                       // màu chuyển sắc, chỉ dùng cho fill
  const PINK = '#FFC2C6', ROSE = '#EE848C', CREAM = '#FFFBF2', LAV = '#DCCFF1', SKY = '#8FC3E6', MINT = '#9CC98A', GOLD = '#F6CD74';
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const dots = (list, r = 4, c = '#fff') => `<g fill="${c}" stroke="none">${list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  const lace = K.lace;
  const line = (d, w, c) => `<path d="${d}" stroke-width="${w + 9}"/><path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
  const pot = (x, y, c = 'rose') => `<path d="M${x - 20} ${y - 32}H${x + 20}L${x + 14} ${y}H${x - 14}Z" fill="${P(c)}"/>`;
  const leaf = (x, y, r, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0Q-18 -22 0 -52Q18 -22 0 0Z" fill="${P('mint')}"/></g>`;
  const pack = (x, y, s = 1, c = 'rose', r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-30 -42L-22 -48L-15 -42L-7 -48L0 -42L7 -48L15 -42L22 -48L30 -42V38L22 44L15 38L7 44L0 38L-7 44L-15 38L-22 44L-30 38Z" fill="${P(c)}"/><path d="M-29 -33H29M-29 29H29" stroke="#fff" stroke-width="2.6"/>${K.bunny(0, 7, .74)}</g>`;
  const plush = (x, y, w) => K.plush(x + w / 2, y + w * .86, w / 112);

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

    decor: [100, 100, `<path d="M66 30H82Q88 30 88 36V48Q88 54 82 54H56Q50 54 50 60V68" stroke-width="5"/><rect x="43" y="66" width="14" height="26" rx="6" fill="${P('lav')}"/><rect x="12" y="14" width="56" height="32" rx="10" fill="${P('rose')}"/>${K.heart(40, 30, .72, 'cream')}`],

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
    bao: [100, 100, `${`<path d="M34 34C20 2 42 -2 46 28ZM66 34C80 2 58 -2 54 28Z" fill="${P('cream')}"/>`}<path d="M10 70Q8 34 50 26Q92 34 90 70Q88 84 50 84Q12 84 10 70Z" fill="${P('cream')}"/><g stroke="none"><circle cx="36" cy="56" r="4" fill="#6B4A48"/><circle cx="64" cy="56" r="4" fill="#6B4A48"/><ellipse cx="25" cy="65" rx="7" ry="5" fill="#FFC2C6"/><ellipse cx="75" cy="65" rx="7" ry="5" fill="#FFC2C6"/></g><path d="M45 63Q48 67 50 63Q52 67 55 63" stroke-width="3"/><path d="M16 84H84L78 92H22Z" fill="${P('pink')}"/>`],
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

    /* ===== Nguyên liệu ===== */
    flour: [100, 100, `<path d="M22 28Q50 20 78 28L84 82Q50 96 16 82Z" fill="${P('cream')}"/><path d="M22 28Q18 12 28 9Q50 17 72 9Q82 12 78 28Q50 36 22 28Z" fill="${P('pink')}"/><circle cx="50" cy="61" r="20" fill="${P('gold')}"/><path d="M50 75V48M50 58Q40 56 40 48Q49 49 50 58M50 58Q60 56 60 48Q51 49 50 58M50 69Q40 67 40 59Q49 60 50 69M50 69Q60 67 60 59Q51 60 50 69" stroke-width="3" fill="${P('cream')}"/>`],
    rice: [100, 100, `<path d="M20 48Q17 20 50 18Q83 20 80 48Z" fill="#fff"/><path d="M32 34l7 3M49 27l6 4M62 36l7-3M43 42l6 0M68 44l5 2" stroke-width="3"/><path d="M12 46H88Q88 88 50 90Q12 88 12 46Z" fill="${P('sky')}"/>${K.heart(50, 68, 1, 'cream')}`],
    noodle: [100, 100, `<path d="M10 54Q8 24 50 22Q92 24 90 54Q88 82 50 82Q12 82 10 54Z" fill="${P('gold')}"/><path d="M20 50Q35 32 50 50T80 50M22 64Q36 48 50 64T78 64M30 38Q40 26 50 38T70 38M36 75Q43 66 50 75T64 75" stroke-width="3.4"/>`],
    egg: [100, 100, `<path d="M50 8C71 8 85 38 85 60C85 81 70 92 50 92C30 92 15 81 15 60C15 38 29 8 50 8Z" fill="#FCE8D3"/><g stroke="none"><circle cx="38" cy="58" r="4" fill="#6B4A48"/><circle cx="62" cy="58" r="4" fill="#6B4A48"/><ellipse cx="28" cy="67" rx="6" ry="4" fill="#FFC2C6"/><ellipse cx="72" cy="67" rx="6" ry="4" fill="#FFC2C6"/></g><path d="M45 64Q48 68 50 64Q52 68 55 64" stroke-width="3"/>`],
    dairy: [100, 100, `<path d="M38 12H62V26L74 42V85Q74 93 65 93H35Q26 93 26 85V42L38 26Z" fill="#fff"/><path d="M26 52H74V78H26Z" fill="${P('sky')}"/>${K.heart(50, 65, .75, 'cream')}<rect x="33" y="6" width="34" height="14" rx="6" fill="${P('rose')}"/>`],
    honey: [100, 100, `<path d="M22 36Q12 46 12 64Q12 91 50 91Q88 91 88 64Q88 46 78 36Z" fill="${P('gold')}"/><path d="M26 58H74V79Q50 85 26 79Z" fill="${P('cream')}"/>${K.heart(50, 69, .65, 'rose')}<path d="M16 34Q16 16 30 16H70Q84 16 84 34Q80 48 72 36Q66 46 60 36Q50 52 42 36Q34 46 28 36Q20 46 16 34Z" fill="${P('cream')}"/>`],
    carrot: [100, 100, `<g transform="rotate(22 50 50)"><path d="M50 32Q28 26 30 6Q46 6 50 20Q54 6 70 6Q72 26 50 32Z" fill="${P('mint')}"/><path d="M32 36Q50 20 68 36Q78 48 55 90Q50 98 45 90Q22 48 32 36Z" fill="#F7B27A"/><path d="M34 50H45M61 60H51M41 71H50" stroke-width="3.400"/></g>`],
    veg: [100, 100, `<path d="M50 92Q28 92 33 64Q10 64 11 42Q12 23 31 26Q35 9 50 12Q65 9 69 26Q88 23 89 42Q90 64 67 64Q72 92 50 92Z" fill="${P('mint')}"/><path d="M38 66Q40 88 50 88Q60 88 62 66Q50 44 38 66Z" fill="${P('cream')}"/><path d="M50 50V28M36 50L26 40M64 50L74 40" stroke-width="3"/>`],
    tomato: [100, 100, `<path d="M50 28Q90 18 90 55Q88 90 50 90Q12 90 10 55Q10 18 50 28Z" fill="${P('red')}"/><path d="M50 31Q37 42 25 33Q34 22 47 24L50 10L54 24Q66 22 75 33Q63 42 50 31Z" fill="${P('mint')}"/><g stroke="none"><circle cx="37" cy="58" r="4" fill="#6B4A48"/><circle cx="63" cy="58" r="4" fill="#6B4A48"/></g><path d="M45 64Q48 68 50 64Q52 68 55 64" stroke-width="3"/>`],
    ginger: [100, 100, `<path d="M10 64Q6 47 24 45Q26 26 40 33Q42 11 58 16Q70 23 62 41Q73 33 84 41Q96 53 81 63Q92 74 79 83Q67 90 58 76Q46 88 35 76Q16 82 10 64Z" fill="#F5D9A8"/><path d="M33 53Q39 48 46 53M57 59Q64 54 70 59M50 33L57 30M27 66L36 63M66 72L73 70" stroke-width="3"/>`],
    meat: [100, 100, `<path d="M12 58Q6 26 42 18Q86 10 92 44Q95 78 64 86Q20 94 12 58Z" fill="${P('cream')}"/><path d="M23 56Q20 34 47 28Q76 23 81 46Q83 69 60 75Q28 81 23 56Z" fill="${P('rose')}"/><ellipse cx="58" cy="48" rx="11" ry="9" fill="${P('cream')}"/><path d="M34 50Q36 40 44 38M38 64Q48 68 58 64" stroke="#FFE3E4"/>`],
    fish: [100, 100, `<path d="M6 52Q26 22 58 34Q68 38 74 47L94 28Q88 51 95 74L74 57Q68 67 58 70Q26 82 6 52Z" fill="#F9BFA6"/><circle cx="25" cy="48" r="4" fill="#6B4A48" stroke="none"/><path d="M40 37Q48 52 40 68M54 43Q60 52 54 62" stroke="#FFF1E4"/><path d="M12 58Q17 61 21 58" stroke-width="3"/>`],

    /* ===== Món tự nấu (cùng với bao, banhmi, milk, cake, flan) ===== */
    porridge: [100, 100, `<path d="M38 26Q31 18 38 9M60 26Q53 18 60 9" stroke-width="4"/><path d="M8 50H92Q90 84 64 90H36Q10 84 8 50Z" fill="${P('pink')}"/><ellipse cx="50" cy="50" rx="42" ry="15" fill="${P('cream')}"/><g stroke-width="2.600"><circle cx="34" cy="49" r="6" fill="#F7B27A"/><circle cx="62" cy="54" r="6" fill="#F7B27A"/><circle cx="51" cy="45" r="5" fill="${P('mint')}"/><circle cx="73" cy="47" r="4.500" fill="${P('mint')}"/></g>${K.heart(50, 77, .65, 'cream')}`],
    onigiri: [100, 100, `<path d="M50 12Q59 12 66 24L89 66Q96 86 78 88H22Q4 86 11 66L34 24Q41 12 50 12Z" fill="#fff"/><path d="M33 64H67V88H33Z" fill="#7E9079"/><path d="M36 30Q50 20 64 30Q62 42 50 42Q38 42 36 30Z" fill="#F9BFA6"/><g stroke="none"><circle cx="38" cy="53" r="3.600" fill="#6B4A48"/><circle cx="62" cy="53" r="3.600" fill="#6B4A48"/><ellipse cx="28" cy="59" rx="5" ry="3.500" fill="#FFC2C6"/><ellipse cx="72" cy="59" rx="5" ry="3.500" fill="#FFC2C6"/></g>`],
    ramen: [100, 100, `${line('M62 44L86 8', 3, '#F2D2B4')}${line('M70 46L96 14', 3, '#F2D2B4')}<path d="M6 48H94Q92 84 64 90H36Q8 84 6 48Z" fill="${P('red')}"/><ellipse cx="50" cy="48" rx="44" ry="16" fill="${P('gold')}"/><path d="M16 50Q26 42 36 50T56 52" stroke-width="3"/><ellipse cx="68" cy="50" rx="13" ry="9" fill="#fff"/><circle cx="68" cy="50" r="5" fill="#F7B27A" stroke-width="2.600"/><path d="M30 42Q34 30 46 34Q48 44 38 47Z" fill="${P('mint')}"/><path d="M24 70Q50 82 76 70" stroke="#fff" stroke-width="5"/>`],
    gtea: [100, 100, `<path d="M38 24Q31 16 38 7M58 24Q51 16 58 7" stroke-width="4"/><path d="M74 50Q94 46 94 62Q94 78 72 75" stroke-width="4"/><path d="M16 38H78V74Q78 92 60 92H34Q16 92 16 74Z" fill="${P('pink')}"/><ellipse cx="47" cy="38" rx="31" ry="10" fill="${P('gold')}"/><circle cx="56" cy="37" r="6.500" fill="${P('cream')}" stroke-width="2.600"/>${K.heart(47, 69, .95, 'cream')}`],
    omurice: [100, 100, `<ellipse cx="50" cy="72" rx="46" ry="17" fill="${P('cream')}"/><path d="M14 66Q14 32 50 30Q86 32 86 66Q70 80 50 80Q30 80 14 66Z" fill="${P('gold')}"/>${K.heart(50, 54, 1, 'red')}<path d="M76 74Q86 60 92 72Q88 82 76 74Z" fill="${P('mint')}"/>`],

    /* ===== Bếp ===== */
    cook: [100, 100, `<path d="M18 48H82V74Q80 90 62 90H38Q20 90 18 74Z" fill="${P('rose')}"/><path d="M6 57H18M82 57H94" stroke-width="7"/><path d="M12 48Q14 26 50 25Q86 26 88 48Z" fill="${P('cream')}"/>${K.heart(50, 70, .9, 'cream')}<circle cx="50" cy="18" r="7" fill="${P('gold')}"/>`],
    market: [100, 100, `<path d="M18 44V92H82V44Z" fill="${P('wood')}"/><circle cx="32" cy="62" r="9" fill="${P('red')}"/><circle cx="50" cy="60" r="10" fill="${P('mint')}"/><circle cx="68" cy="62" r="9" fill="#F7B27A"/><path d="M12 68H88V84H12Z" fill="${P('cream')}"/><path d="M8 42L18 12H82L92 42Q82 54 75 42Q66 54 58.500 42Q50 54 41.500 42Q34 54 25 42Q17 54 8 42Z" fill="${P('cream')}"/><path d="M8 42L18 12H34L25 42Q17 54 8 42ZM41.500 42L45 12H55L58.500 42Q50 54 41.500 42ZM75 42L66 12H82L92 42Q82 54 75 42Z" fill="${P('rose')}"/>`],
    pot: [300, 210, `<path d="M8 92Q-2 92 -2 104T10 118H40V92ZM292 92Q302 92 302 104T290 118H260V92Z" transform="translate(6 0) scale(.96 1)" fill="${P('wood')}"/><path d="M34 60H266V160Q262 202 216 204H84Q38 202 34 160Z" fill="${P('rose')}"/><ellipse cx="150" cy="60" rx="122" ry="40" fill="${P('cream')}"/><ellipse cx="150" cy="62" rx="104" ry="30" fill="${P('gold')}"/><path d="M96 60Q108 52 120 60M172 70Q184 62 196 70" stroke-width="3"/>${K.heart(150, 146, 2, 'cream')}`],
    ladle: [60, 200, `${line('M30 34V178', 9, '#F2D2B4')}<ellipse cx="30" cy="182" rx="24" ry="8" fill="${P('cream')}"/><path d="M20 180H40" stroke="${GOLD}" stroke-width="6"/>${K.heart(30, 26, 1.4, 'red')}`],
    stove: [360, 90, `<path d="M96 22H264" stroke-width="12"/><rect x="8" y="26" width="344" height="58" rx="18" fill="${P('cream')}"/><circle cx="66" cy="56" r="16" fill="${P('pink')}"/><path d="M66 56V44"/><circle cx="294" cy="56" r="16" fill="${P('pink')}"/><path d="M294 56L304 50"/>${K.bow(180, 56, 1)}`],
    flame: [40, 40, `<path d="M20 4Q34 18 32 27Q30 37 20 37Q10 37 8 27Q7 20 14 14Q15 20 18 20Q22 13 20 4Z" fill="#F7B27A"/><path d="M20 22Q26 28 24 32Q20 36 16 32Q14 28 20 22Z" fill="${P('gold')}" stroke="none"/>`],
    chefhat: [160, 120, `<path d="M32 78Q4 72 10 48Q16 28 40 34Q50 6 80 8Q110 6 120 34Q144 28 150 48Q156 72 128 78V106Q80 118 32 106Z" fill="#fff"/><path d="M32 82Q80 94 128 82" stroke-width="3"/>${K.heart(80, 100, .7, 'red')}<path d="M58 72V52M102 72V52" stroke-width="3"/>`],

    /* ===== Tủ thuốc ===== */
    syrup: [100, 100, `<path d="M36 28H64V38Q80 44 80 58V84Q80 93 70 93H30Q20 93 20 84V58Q20 44 36 38Z" fill="${P('lav')}"/><path d="M20 56H80V80H20Z" fill="${P('cream')}"/><rect x="30" y="8" width="40" height="22" rx="7" fill="${P('rose')}"/><path d="M50 60V76M42 68H58" stroke="${ROSE}" stroke-width="6"/>`],
    coolpill: [100, 100, `<rect x="10" y="18" width="80" height="64" rx="14" fill="${P('sky')}"/>${[28, 50, 72].map(x => `<circle cx="${x}" cy="37" r="9" fill="#fff"/><circle cx="${x}" cy="63" r="9" fill="${P('pink')}"/>`).join('')}`],
    tumpill: [100, 100, `<g transform="rotate(-32 48 44)"><path d="M48 26H26Q8 26 8 44T26 62H48Z" fill="${P('red')}"/><path d="M48 26H70Q88 26 88 44T70 62H48Z" fill="#fff"/></g><circle cx="70" cy="76" r="15" fill="${P('gold')}"/><path d="M61 76H79" stroke-width="3"/>`],
    thermo: [100, 100, `<g transform="rotate(40 50 50)"><path d="M40 10Q40 2 50 2T60 10V62Q70 68 70 79Q68 96 50 96Q32 96 30 79Q30 68 40 62Z" fill="#fff"/><circle cx="50" cy="79" r="11" fill="${P('red')}"/><path d="M50 79V34" stroke="${ROSE}" stroke-width="7"/><path d="M60 20H54M60 32H56M60 44H54" stroke-width="3"/></g>`],
    icebag: [100, 100, `<path d="M36 26Q8 34 10 62Q14 92 50 92Q86 92 90 62Q92 34 64 26Z" fill="${P('sky')}"/><rect x="33" y="8" width="34" height="20" rx="8" fill="${P('rose')}"/><g stroke="none"><circle cx="37" cy="58" r="4" fill="#6B4A48"/><circle cx="63" cy="58" r="4" fill="#6B4A48"/><ellipse cx="27" cy="67" rx="6" ry="4" fill="#FFC2C6"/><ellipse cx="73" cy="67" rx="6" ry="4" fill="#FFC2C6"/></g><path d="M45 64Q48 68 50 64Q52 68 55 64" stroke-width="3"/><path d="M50 38V46M46 42H54" stroke="#fff"/>`],

    aid: [100, 100, `<path d="M34 28V20Q34 11 43 11H57Q66 11 66 20V28" stroke-width="6"/><rect x="8" y="28" width="84" height="60" rx="16" fill="${P('cream')}"/><path d="M8 50V44Q8 28 24 28H76Q92 28 92 44V50Z" fill="${P('rose')}"/><circle cx="50" cy="58" r="20" fill="#fff"/><path d="M50 47V69M39 58H61" stroke="${ROSE}" stroke-width="8"/>`],
    wetcloth: [120, 60, `<path d="M8 16Q60 -4 112 16L106 46Q60 34 14 46Z" fill="${P('sky')}"/><path d="M13 30Q60 14 107 30" stroke="#fff" stroke-width="5"/>${K.heart(60, 26, .55, 'cream')}`],

    /* ===== Mini-game ===== */
    hen: [100, 100, `<path d="M36 90V97M64 90V97" stroke="#D9964A" stroke-width="6"/><path d="M34 22Q28 8 40 10Q44 0 52 8Q64 2 66 22Z" fill="${P('red')}"/><path d="M16 46Q-4 50 4 76Q18 80 26 66ZM84 46Q104 50 96 76Q82 80 74 66Z" fill="${P('pink')}"/><path d="M50 16C76 16 86 40 86 60C86 82 70 91 50 91C30 91 14 82 14 60C14 40 24 16 50 16Z" fill="#fff"/><g stroke="none"><circle cx="35" cy="44" r="5" fill="#6B4A48"/><circle cx="65" cy="44" r="5" fill="#6B4A48"/><ellipse cx="26" cy="55" rx="7" ry="4.500" fill="#FFC2C6"/><ellipse cx="74" cy="55" rx="7" ry="4.500" fill="#FFC2C6"/></g><path d="M44 62Q50 76 56 62Z" fill="${P('red')}"/><path d="M39 49H61L50 63Z" fill="${P('gold')}"/>`],
    hen2: [100, 100, `<path d="M36 90V97M64 90V97" stroke="#D9964A" stroke-width="6"/><path d="M34 22Q28 8 40 10Q44 0 52 8Q64 2 66 22Z" fill="${P('red')}"/><path d="M16 46Q-4 50 4 76Q18 80 26 66ZM84 46Q104 50 96 76Q82 80 74 66Z" fill="${P('sky')}"/><path d="M50 16C76 16 86 40 86 60C86 82 70 91 50 91C30 91 14 82 14 60C14 40 24 16 50 16Z" fill="${P('lav')}"/><path d="M26 34L41 40M74 34L59 40"/><g stroke="none"><circle cx="35" cy="47" r="5" fill="#6B4A48"/><circle cx="65" cy="47" r="5" fill="#6B4A48"/></g><path d="M44 65Q50 78 56 65Z" fill="${P('red')}"/><path d="M39 52H61L50 66Z" fill="${P('gold')}"/>`],
    crown: [60, 40, `<path d="M6 34L4 10L18 20L30 5L42 20L56 10L54 34Q30 40 6 34Z" fill="${P('gold')}"/>${K.heart(30, 26, .5, 'red')}`],
    splat: [100, 50, `<path d="M6 32Q2 18 20 18Q30 2 50 8Q72 2 80 16Q98 18 95 32Q88 46 66 42Q48 50 32 42Q10 46 6 32Z" fill="#fff"/><ellipse cx="50" cy="26" rx="15" ry="10" fill="${P('gold')}"/>`],
    leg: [100, 100, `<path d="M58 62L78 80Q90 76 92 86Q92 93 84 92Q83 98 76 96Q68 92 74 84L54 66Z" fill="${P('cream')}"/><path d="M16 50Q4 18 34 10Q66 6 72 36Q74 58 60 68Q46 74 34 66Q22 62 16 50Z" fill="#E9AE76"/><path d="M28 32Q32 22 42 22" stroke="#FBE0BE"/>`],
    ufo: [200, 90, `<path d="M8 40Q12 10 100 10Q188 10 192 40Q188 66 146 74H54Q12 66 8 40Z" fill="${P('rose')}"/><path d="M10 34Q100 62 190 34" stroke="#fff" stroke-width="5"/><g fill="${P('gold')}"><circle cx="46" cy="58" r="7"/><circle cx="154" cy="58" r="7"/></g>${K.heart(100, 60, .95, 'cream')}<path d="M66 74Q72 88 82 74M118 74Q128 88 134 74" fill="${P('sky')}"/>`],
    gift: [100, 100, `<rect x="16" y="42" width="68" height="48" rx="8" fill="${P('sky')}"/><path d="M42 42H58V90H42Z" fill="${P('cream')}"/><rect x="9" y="30" width="82" height="20" rx="8" fill="${P('lav')}"/>${K.bow(50, 24, 1.05, 'red')}`],
    blocks: [100, 100, `${[[8, 58, 'red'], [36, 58, 'red'], [64, 58, 'gold'], [36, 30, 'red'], [64, 30, 'gold'], [64, 2, 'gold']].map(([x, y, c]) => `<rect x="${x}" y="${y + 6}" width="28" height="28" rx="7" fill="${P(c)}"/>${K.heart(x + 14, y + 21, .42, 'cream')}`).join('')}`],
    burr: [100, 100, `<path d="M50 6L59 26L78 14L76 37L96 40L80 55L94 74L71 73L68 94L50 80L32 94L29 73L6 74L20 55L4 40L24 37L22 14L41 26Z" fill="#8E77BE"/><path d="M34 46L44 52M66 46L56 52" stroke="#fff"/><path d="M40 68Q50 60 60 68" stroke="#fff"/>`],
    basket: [160, 90, `<path d="M8 22H152L132 82H28Z" fill="${P('wood')}"/><path d="M44 26L54 80M80 26V80M116 26L106 80M18 52H142" stroke="#DDA184"/><path d="M8 22H152L132 82H28Z"/>${lace([6, 24], [80, 24], [154, 24], 9, 8)}<rect x="4" y="10" width="152" height="18" rx="9" fill="${P('pink')}"/>${K.bow(80, 24, .95)}`],

    /* ===== Bunny giao rau =====
       Xe nhìn ngang, đầu xe bên phải, luôn 180x120. Bunny ngồi ở khoảng x 78-116, bánh xe vẽ riêng tại (42, 99) và (138, 99), xem js/game-race.js */
    car: [180, 120, `<g stroke-width="3.400"><path d="M16 48Q4 32 16 27Q21 14 33 20Q46 16 46 31Q54 42 42 50Z" fill="${P('mint')}"/><path d="M24 37L31 46L38 35"/><circle cx="60" cy="40" r="12" fill="${P('red')}"/><path d="M53 31Q60 36 67 31" stroke="#7DB38A" stroke-width="5"/></g>
      <path d="M6 44H72V68H6Z" fill="${P('wood')}"/><path d="M8 54H70" stroke="#DDA184" stroke-width="3"/>
      <path d="M118 64L128 41Q130 36 137 37Q149 41 151 64Z" fill="${P('sky')}"/><path d="M131 56L135 47" stroke="#fff" stroke-width="3.400"/>
      <path d="M4 70Q4 60 14 60H68Q76 60 78 66Q81 73 88 73H104Q111 73 114 66Q117 59 126 59H142Q172 60 176 84V93Q176 103 165 103H15Q4 103 4 93Z" fill="${P('rose')}"/>
      <path d="M17 103A25 25 0 0 1 67 103ZM113 103A25 25 0 0 1 163 103Z" fill="${P('red')}"/><path d="M75 74V102M106 74V102" stroke-width="3"/>${K.heart(90.500, 89, .7, 'cream')}
      <circle cx="164" cy="77" r="8" fill="${P('gold')}" stroke-width="3.400"/><rect x="161" y="92" width="18" height="12" rx="6" fill="${P('cream')}" stroke-width="3.400"/><rect x="1" y="92" width="18" height="12" rx="6" fill="${P('cream')}" stroke-width="3.400"/>`],
    wheel: [60, 60, `<circle cx="30" cy="30" r="26" fill="#8F6F78" stroke-width="5"/><circle cx="30" cy="30" r="14" fill="${P('cream')}" stroke-width="3.400"/><path d="M30 19V41M20.500 24.500L39.500 35.500M39.500 24.500L20.500 35.500" stroke-width="3"/>`],
    cone: [100, 100, `<rect x="8" y="78" width="84" height="16" rx="8" fill="#F7B27A"/><path d="M40 14Q50 2 60 14L78 82H22Z" fill="#F7B27A"/><path d="M36 28H64L69 48H31Z" fill="${CREAM}"/><g stroke="none"><circle cx="41" cy="61" r="4" fill="#6B4A48"/><circle cx="59" cy="61" r="4" fill="#6B4A48"/><ellipse cx="34" cy="69" rx="5" ry="3.500" fill="#EE848C"/><ellipse cx="66" cy="69" rx="5" ry="3.500" fill="#EE848C"/></g><path d="M46 70Q50 66 54 70" stroke-width="3"/>`],
    rock: [100, 100, `<path d="M8 82Q0 60 18 44Q26 16 52 18Q78 16 84 42Q100 58 92 82Q88 94 76 94H24Q12 94 8 82Z" fill="#CBC3DB"/><path d="M34 26Q22 32 24 42Q36 46 44 36Q56 34 58 20Q42 14 34 26Z" fill="${P('mint')}" stroke-width="3"/><path d="M30 56L42 60M70 56L58 60" stroke-width="3.400"/><g stroke="none"><circle cx="37" cy="66" r="4" fill="#6B4A48"/><circle cx="63" cy="66" r="4" fill="#6B4A48"/><ellipse cx="27" cy="75" rx="6" ry="4" fill="#F7A3AE"/><ellipse cx="73" cy="75" rx="6" ry="4" fill="#F7A3AE"/></g><path d="M45 77Q50 73 55 77" stroke-width="3"/>`],
    log: [150, 90, `<path d="M26 24H118Q142 26 142 54T118 84H26Z" fill="#DDB08C"/><path d="M58 40H88M70 70H112M104 46H122" stroke="#B98A6C" stroke-width="3.400"/><path d="M95 25Q80 22 81 6Q95 8 96 21Q100 8 114 9Q113 24 95 25Z" fill="${P('mint')}" stroke-width="3.400"/><ellipse cx="28" cy="54" rx="21" ry="30" fill="${P('wood')}"/><ellipse cx="28" cy="54" rx="11" ry="17" stroke="#C99A7A" stroke-width="3"/><path d="M28 48V58" stroke="#C99A7A" stroke-width="3"/>`],
    puddle: [150, 70, `<path d="M8 40Q2 20 34 18Q50 4 80 10Q116 2 124 24Q148 30 140 46Q130 62 96 58Q66 70 44 60Q14 62 8 40Z" fill="${P('sky')}"/><path d="M36 34Q50 24 66 28M92 42Q106 46 116 38" stroke="#fff" stroke-width="5"/>`],
    cottage: [240, 260, `<rect x="166" y="30" width="26" height="52" rx="5" fill="${P('wood')}"/><path d="M30 118H210V252H30Z" fill="${CREAM}"/><path d="M8 128L106 24Q120 10 134 24L232 128Q238 142 222 142H18Q2 142 8 128Z" fill="${P('red')}"/>${lace([20, 140], [120, 140], [220, 140], 10, 7)}${K.heart(120, 78, 1.5, 'cream')}
      <circle cx="80" cy="196" r="31" fill="${P('sky')}"/>${K.bunny(80, 208, .72)}<path d="M52 212Q80 230 108 212" stroke-width="3"/><path d="M132 252V196Q132 170 160 170Q188 170 188 196V252Z" fill="${P('rose')}"/><circle cx="176" cy="216" r="3" fill="${INK}" stroke="none"/>${K.heart(158, 198, .6, 'cream')}<path d="M16 254H224" stroke-width="6"/>`],
    tree: [160, 200, `<path d="M68 128H92L98 192H62Z" fill="${P('wood')}"/><path d="M80 8C106 6 122 26 118 46C144 48 156 74 146 96C140 122 112 134 80 134C48 134 20 122 14 96C4 74 16 48 42 46C38 26 54 6 80 8Z" fill="${P('mint')}"/>${K.heart(54, 80, .6, 'red')}${K.heart(104, 66, .6, 'red')}${K.heart(86, 108, .6, 'red')}`],
    shrub: [140, 80, `<path d="M10 72C-2 46 20 30 36 38C40 12 74 2 88 28C104 14 134 28 126 50C138 56 136 72 128 72Z" fill="#B3D6A6"/>${K.daisy(44, 54, .85)}${K.daisy(94, 48, .85, '#FFD0D2')}`],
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
    i_note: [40, 40, `<path d="M14 30V8L32 5V26" stroke-width="4"/><ellipse cx="10" cy="31" rx="5" ry="4" fill="#6B4A48"/><ellipse cx="28" cy="27" rx="5" ry="4" fill="#6B4A48"/>`],
    i_track: [40, 40, `<path d="M5 13H28L22 7M35 27H12L18 33" stroke-width="4"/>`],
    i_sound: [40, 40, `<path d="M5 15H12L21 7V33L12 25H5Z" fill="#6B4A48"/><path d="M27 14Q31 20 27 26M32 9Q39 20 32 31"/>`],
    i_back: [40, 40, `<path d="M14 7L5 16L14 25M6 16H25Q35 17 35 26Q34 34 24 34H14" stroke-width="4"/>`],
    i_quest: [40, 40, `<rect x="7" y="6" width="26" height="30" rx="6" fill="#fff"/><path d="M13 16L16 19L21 13M25 17h3M13 27h15"/>`],
    r_bedroom: [56, 56, `<path d="M8 46V22Q9 11 20 11H36Q47 11 48 22V46" fill="${P('pink')}"/><rect x="16" y="18" width="24" height="13" rx="6" fill="#fff"/><path d="M5 33Q28 25 51 33V44H5Z" fill="${P('rose')}"/>`],
    r_bathroom: [56, 56, `<path d="M6 28H50L46 46Q28 52 10 46Z" fill="${P('rose')}"/>${K.heart(28, 38, .48, 'cream')}<circle cx="17" cy="22" r="8" fill="#fff"/><circle cx="30" cy="18" r="10" fill="#fff"/><circle cx="41" cy="23" r="6" fill="#fff"/>`],
    r_kitchen: [56, 56, `<path d="M9 26H47V40Q46 48 36 48H20Q10 48 9 40Z" fill="${P('rose')}"/><path d="M3 30h6M47 30h6"/><path d="M7 26Q9 15 28 15Q47 15 49 26Z" fill="${P('cream')}"/>${K.heart(28, 37, .5, 'cream')}<path d="M28 15V9"/>`],
    r_playroom: [56, 56, `<path d="M20 20C8 -2 24 -4 26 16ZM36 20C48 -2 32 -4 30 16Z" fill="${CREAM}"/><circle cx="28" cy="32" r="18" fill="${P('cream')}"/><g stroke="none"><circle cx="21" cy="31" r="2.4" fill="#6B4A48"/><circle cx="35" cy="31" r="2.4" fill="#6B4A48"/><circle cx="16" cy="37" r="3.6" fill="#FFC2C6"/><circle cx="40" cy="37" r="3.6" fill="#FFC2C6"/></g><path d="M25 37Q26.500 39 28 37Q29.500 39 31 37" stroke-width="2"/>`],
    r_dressup: [56, 56, `<path d="M20 8Q28 17 36 8L42 16L37 26L46 47Q28 53 10 47L19 26L14 16Z" fill="${P('rose')}"/><path d="M19 27H37" stroke="#fff"/><path d="M12 44Q28 49 44 44" stroke="#fff"/>`],

    /* ===== Nút trong phòng thay đồ ===== */
    i_book: [40, 40, `<path d="M20 11Q13 5 4 8V31Q13 28 20 34Q27 28 36 31V8Q27 5 20 11Z" fill="#fff"/><path d="M20 11V33"/><path d="M9 15Q13 14 16 16M9 22Q13 21 16 23M24 16Q27 14 31 15M24 23Q27 21 31 22" stroke-width="2.500"/>`],
    i_shuffle: [40, 40, `<path d="M5 12H11Q17 12 20 20T29 28H34M5 28H11Q14 28 16 25M24 15Q26 12 29 12H34" stroke-width="4"/><path d="M30 7L35 12L30 17M30 23L35 28L30 33" stroke-width="4"/>`],
    i_left: [40, 40, `<path d="M25 7L11 20L25 33" stroke-width="6.500"/>`],
    i_turn: [40, 40, `<path d="M31 24A12 12 0 1 1 28 11" stroke-width="5"/><path d="M29 3V13H19" stroke-width="5"/>`],
    i_slam: [40, 40, `<path d="M20 5V24M11 16L20 25L29 16M8 34H32" stroke-width="5"/>`],
    i_pause: [40, 40, `<path d="M14 9V31M26 9V31" stroke-width="7"/>`],
    i_check: [40, 40, `<path d="M9 21L17 29L32 11" stroke="#EE848C" stroke-width="7"/>`],
    i_lock: [40, 40, `<path d="M13 18V13Q13 6 20 6T27 13V18" stroke-width="4"/><rect x="8" y="17" width="24" height="18" rx="6" fill="${P('gold')}"/><path d="M20 24V28" stroke-width="4"/>`],
  };

  BO.ART = ART;
  BO.pen = { P, dots, lace, line, leaf, pot, rep };      // dùng chung cho art-decor.js
}
