/* Nhân vật gốc và tóc, vẽ vector phẳng trong khung 300x340, trục giữa x=150, gót chân y=332.
   Tóc tách khỏi đầu: back nằm sau lưng, tails là chùm tóc hai bên (đung đưa), front phủ lên trán, top là búi trên đỉnh.
   Màu tóc là bốn màu trong BO.HAIR_COLORS, đường nét không đổi, nên thêm màu mới chỉ cần thêm một dòng ở config.js. */
(() => {
  const SKIN = '#FFF4F1', LINE = '#D68C90', BLUSH = '#FFB9BD', LASH = '#5E4F54';

  /* Viết nửa trái (bắt đầu và kết thúc trên trục giữa), máy tự soi gương thành đường khép kín */
  const sym = d => {
    const t = d.match(/[MCQL]|-?[\d.]+/g), seg = [];
    let i = 0, op = '', p = [0, 0], start;
    const n = () => +t[i++], third = (a, b) => a + (b - a) * 2 / 3;
    while (i < t.length) {
      if (/[MCQL]/.test(t[i])) op = t[i++];
      if (op === 'M') { start = p = [n(), n()]; op = 'L'; continue; }
      let c1, c2, e;
      if (op === 'C') { c1 = [n(), n()]; c2 = [n(), n()]; e = [n(), n()]; }
      else if (op === 'Q') { const q = [n(), n()]; e = [n(), n()]; c1 = [third(p[0], q[0]), third(p[1], q[1])]; c2 = [third(e[0], q[0]), third(e[1], q[1])]; }
      else { e = [n(), n()]; c1 = p; c2 = e; }
      seg.push([p, c1, c2, e]); p = e;
    }
    const f = v => v.map(x => +x.toFixed(1)).join(' '), m = ([x, y]) => [300 - x, y];
    return `M${f(start)}${seg.map(([, a, b, e]) => `C${f(a)} ${f(b)} ${f(e)}`).join('')}${seg.slice().reverse().map(([s, a, b]) => `C${f(m(b))} ${f(m(a))} ${f(m(s))}`).join('')}Z`;
  };
  const mir = s => `<g transform="matrix(-1 0 0 1 300 0)">${s}</g>`, two = s => s + mir(s);
  const fill = (d, c) => `<path d="${d}" fill="var(--${c})"/>`;
  const strand = (d, w = 2) => `<path d="${d}" stroke-width="${w}" opacity=".75"/>`;

  /* ---------- Tóc ---------- */
  const DOME = 'M150 21C102 21 62 42 47 78C38 101 36 127 42 150';
  const CROWN = two(strand('M134 40Q92 54 72 102') + strand('M118 66Q96 86 88 116'));
  const BANGS = two(strand('M133 92Q128 114 130 132')) + strand('M150 24Q146 32 150 42Q152 48 150 56');
  /* Mái bằng, hở vành tai, có hai lọn trước tai: dùng chung cho các kiểu cột tóc */
  const TIED = fill(sym(`${DOME}Q55 139 67 142C66 166 71 190 85 207Q92 210 98 206C86 188 83 166 91 146C99 126 113 106 128 85C121 102 113 116 107 130Q128 137 150 136`), 'h') + CROWN + BANGS + two(strand('M78 150Q78 180 90 202'));
  const tie = (x, y, r = 0) => `<rect x="${x - 6}" y="${y - 9}" width="12" height="18" rx="6" fill="var(--t)" stroke="var(--tl)" transform="rotate(${r} ${x} ${y})"/>`;
  const knot = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="var(--t)" stroke="var(--tl)"><path d="M-3 0C-13 -18 -33 -17 -30 0C-33 17 -13 16 -3 0ZM3 0C13 -18 33 -17 30 0C33 17 13 16 3 0Z"/><path d="M-22 -4Q-15 -2 -10 0M22 -4Q15 -2 10 0" stroke-width="2"/><ellipse rx="6" ry="7"/></g>`;

  const HAIR = {
    /* Hai chùm tóc thấp, kiểu gốc trong tranh */
    buns: { tail: fill('M58 186C42 162 8 164 3 190C0 206 9 215 18 215C16 222 20 229 27 231C29 224 34 220 41 219C43 226 48 230 54 229C52 218 58 206 61 195Z', 'h') + strand('M52 188Q30 181 14 197') + strand('M52 193Q36 197 27 214') + strand('M54 198Q46 206 45 218') + tie(59, 189, -18), front: TIED },
    bob: {
      back: fill(sym('M150 44C70 44 36 90 35 150C34 180 40 204 54 216Q100 226 150 224'), 's'),
      front: fill(sym('M150 21C98 21 56 42 41 82C29 116 29 160 35 194C38 209 47 218 60 217C76 215 86 206 92 194C84 178 82 160 91 142C99 124 113 105 128 85C121 102 113 116 106 130Q128 137 150 136'), 'h') + CROWN + BANGS + two(strand('M62 108Q48 150 56 204') + strand('M78 122Q66 156 74 204')),
    },
    long: {
      back: fill(sym('M150 40C70 40 30 86 28 150C27 205 30 258 40 300Q50 310 62 304Q76 312 90 304L150 304'), 's') + two(strand('M44 214Q42 262 54 300') + strand('M60 220Q62 262 76 302')),
      front: fill(sym('M150 21C98 21 56 42 41 82C29 116 27 160 30 206C32 222 36 236 44 246C50 236 55 224 58 208L62 209Q76 213 91 209C84 190 82 164 91 144C99 125 113 105 128 85C121 102 113 116 106 130Q128 138 150 137'), 'h') + CROWN + BANGS + two(strand('M58 112Q46 160 58 206') + strand('M76 126Q68 160 74 208')),
    },
    /* Rẽ ngôi giữa, gợn sóng */
    wavy: {
      back: fill(sym('M150 40C70 40 34 90 34 150C20 168 36 186 25 204C15 224 33 236 24 254C20 274 42 284 60 275C72 290 96 287 104 272L150 272'), 's') + two(strand('M42 210Q34 232 46 262') + strand('M62 220Q54 246 72 272')),
      front: fill(sym('M150 21C98 21 56 42 42 82C29 104 41 122 31 142C21 163 40 177 30 198C27 216 43 226 58 218C76 216 77 201 86 193C79 176 94 162 89 144C113 134 138 112 150 74'), 'h') + two(strand('M138 34Q94 50 74 100') + strand('M144 58Q118 84 90 104Q78 118 82 138') + strand('M60 104Q48 122 54 142Q60 162 48 182Q44 198 54 208') + strand('M74 138Q68 156 74 172Q78 186 70 200')) + strand('M150 24Q147 46 150 72'),
    },
    /* Tóc trong tranh gấu tím: dài bồng, mái ngố, hở tai, hai lọn uốn trước tai */
    hime: {
      back: fill(sym('M150 21C98 21 56 42 41 82C31 108 28 130 27 152C26 172 26 184 21 200C13 214 10 228 18 242C25 256 20 268 15 282C12 299 25 309 37 303Q31 297 32 289Q39 304 52 304Q60 304 66 301Q56 297 53 288Q63 301 80 304Q97 305 106 296L150 296'), 'h') + two(strand('M53 196Q45 214 54 236Q60 256 49 274') + strand('M88 212Q82 236 90 262')),
      front: `<path d="${sym('M150 21C98 21 56 42 41 82C31 108 28 130 27 152Q40 144 50 146C52 160 63 160 62 176C61 186 58 197 72 203C66 196 67 190 71 184C79 172 66 164 67 151C79 138 88 126 96 108C94 118 91 126 97 129Q109 131 121 129Q134 131 150 130')}" fill="var(--h)" stroke="none"/>` + two('<path d="M150 21C98 21 56 42 41 82C31 108 28 130 27 152M64 124Q51 133 50 146C52 160 63 160 62 176C61 186 58 197 72 203C66 196 67 190 71 184C79 172 66 164 67 151C79 138 88 126 96 108C94 118 91 126 97 129Q109 131 121 129M138 84C126 95 119 110 121 124Q123 131 131 130Q140 130.500 150 130"/>' + strand('M90 58Q64 76 56 112')) + strand('M139 38Q146 33 150 39Q154 33 161 38'),
    },
    /* Tóc trong tranh thỏ hồng: bob phồng che tai, hai bím bong bóng chĩa ngang */
    bubble: { wide: true,
      back: fill(sym('M150 44C70 44 40 90 40 140C38 170 44 194 60 200Q100 214 150 212'), 's'),
      tail: fill('M8 160C-4 154 -19 145 -24 150C-32 159 -27 178 -14 183C-5 181 4 174 10 167Z', 'h') + strand('M-22 152Q-9 165 -13 181') + fill('M22 143C7 137 -6 147 -4 160C-2 173 14 177 24 168Z', 'h') + strand('M6 152Q0 160 8 167') + fill('M44 132C27 126 13 137 15 152C17 167 34 171 46 160Z', 'h') + strand('M27 142Q20 151 29 160') + tie(43, 146, -12),
      front: fill(sym('M150 24Q143 20 134 20C92 22 56 46 44 86C38 108 41 122 43 133C39 148 33 160 34 176C34 189 43 193 55 190Q61 197 72 196Q80 195 83 190C74 180 72 164 79 149Q99 142 112 124Q109 134 116 135Q119 139 125 136Q138 138 150 137'), 'h') + two('<path d="M129 98C116 104 110 114 112 126"/>' + strand('M54 138Q46 146 44 158') + strand('M58 174Q53 183 57 191') + strand('M92 52Q66 70 58 104')),
    },
    /* Hai đuôi tóc cột cao */
    twin: { tail: fill('M70 62C42 34 4 52 -6 98C-14 142 -8 192 12 236C17 226 20 216 22 206C26 220 33 231 43 238C41 196 44 152 58 118C66 98 70 80 70 62Z', 'h') + strand('M56 72Q14 88 10 160') + strand('M60 86Q30 120 26 196'), front: TIED + two(knot(63, 72, .62, -32)) },
    space: { top: two(fill('M84 60C56 62 42 40 52 20C62 0 92 -4 104 14C114 32 106 56 84 60Z', 'h') + strand('M66 40Q62 20 80 17Q94 18 91 32Q86 42 77 36')), front: TIED },
    /* Tóc ngắn xù, hở tai */
    short: {
      top: fill('M146 26C138 10 148 -2 166 -2C158 6 160 14 170 24Z', 'h'),
      front: fill('M150 21C104 21 62 40 47 78C38 101 39 122 29 146Q41 147 49 139Q48 155 39 166Q59 164 70 146C73 134 79 122 88 112C87 128 91 141 100 148C101 133 109 119 119 109C119 125 126 139 138 147C140 131 149 115 161 105C163 121 172 137 186 145C186 133 190 121 196 111C202 127 213 140 230 146Q241 164 261 166Q252 155 251 139Q259 147 271 146C261 122 262 101 253 78C238 40 196 21 150 21Z', 'h') + CROWN + strand('M124 74Q118 90 119 107') + strand('M166 72Q160 88 161 103') + strand('M150 24Q146 32 150 42'),
    },
    /* Bím tết thả trước vai */
    braids: { tail: ['M70 188C54 186 44 198 46 210C52 222 68 222 74 210Z', 'M69 211C54 208 43 218 45 230C51 241 66 241 72 230Z', 'M66 232C53 229 44 238 46 249C51 259 63 258 68 249Z'].map(d => fill(d, 'h')).join('') + strand('M50 208Q58 198 68 198') + strand('M49 229Q57 219 67 220') + strand('M50 248Q56 240 64 240') + fill('M52 262Q40 274 46 290Q53 284 56 290Q62 284 67 288Q70 272 60 262Z', 'h') + knot(56, 260, .5), front: TIED },
    pony: { tailR: fill('M176 30C192 -14 252 -14 280 28C304 68 300 126 280 170C277 156 273 146 267 138C265 154 258 166 246 174C254 124 244 74 190 44Z', 'h') + strand('M200 24Q258 18 272 120') + strand('M202 34Q246 60 254 140'), front: TIED + knot(187, 28, .72, 24) },
  };
  const wrapHair = s => s ? `<g class="hr" stroke="var(--l)" stroke-width="3">${s}</g>` : '';
  const vars = c => { const [h, s, l, t, tl] = (BO.HAIR_COLORS[c] || BO.HAIR_COLORS.lav).c; return `--h:${h};--s:${s};--l:${l};--t:${t};--tl:${tl}`; };

  /* ---------- Đầu: vẽ theo toạ độ của tranh mẫu rồi phóng vào khung ---------- */
  const H = s => `<g transform="translate(150 208) scale(1.225) translate(-102 -150.5)" stroke-width="2.6">${s}</g>`;
  const pair = s => `${s}<g transform="matrix(-1 0 0 1 204 0)">${s}</g>`;
  /* Má hồng mềm: vài elip mờ chồng nhau, khỏi cần gradient */
  const soft = (x, y, rx, ry) => `<g fill="${BLUSH}" opacity=".24" stroke="none">${[1, .82, .64, .44].map(k => `<ellipse cx="${x}" cy="${y}" rx="${rx * k}" ry="${ry * k}"/>`).join('')}</g>`;
  const skull = H(`
    ${pair(`<path d="M36 102C30 97 22 97 17 102C10 108 9 114 11 121C13 130 21 134.500 30 134.500C35 134.500 39.500 132.500 42.500 129" fill="${SKIN}"/>${soft(22, 110, 9, 9)}`)}
    <path d="M28 99C24 90 22.500 82 22.800 75C23 36 56 8.500 102 8.500C148 8.500 181 36 181.200 75C181.500 82 180 90 176 99L175 118L162 129C156 143 135 150.500 102 150.500C69 150.500 48 143 42 129L29 118Z" fill="${SKIN}" stroke="none"/>
    <path d="M28 99C24 90 22.500 82 22.800 75C23 36 56 8.500 102 8.500C148 8.500 181 36 181.200 75C181.500 82 180 90 176 99M42.500 129C48 143 69 150.500 102 150.500C135 150.500 156 143 161.500 129"/>
    ${pair(`<path d="M24.500 116Q30 113.500 35.500 117"/>${soft(57, 125.500, 17, 11.500)}<path d="M53 129.500L55.500 126M58.500 130.500L61 127M64 131L66 128" stroke="#E58F96" stroke-width="1.3"/>`)}
    ${soft(102, 113, 9, 4.500)}`);
  const eyes = H(pair(`<g stroke="none"><path d="M56 112C58 121 64 127 71 128.500L82 127L86 107C80 102 65 103 56 112Z" fill="#fff"/><g class="eye"><ellipse cx="75.500" cy="115.500" rx="12" ry="13" fill="#DE8AA3"/><path d="M63.500 117Q75.500 111.500 87.500 117A12 13 0 0 1 63.500 117Z" fill="#F2BCCB"/><circle cx="79.500" cy="110.500" r="3.700" fill="#fff"/><circle cx="72.500" cy="116" r="2" fill="#fff"/></g>
    <path d="M51.500 101.200C54 103 57 103.200 59.500 102C66 97.500 79 97.500 85 105C86.800 107 86 108 84.500 106.800C79 103 70 102.500 64 106.500C60 109 58 113.500 55 117C52.500 118.800 50.800 114 52 110.500C52.600 108.600 54 107 55.500 105.800C53.500 104.800 52 103.300 51.500 101.200Z" fill="${LASH}"/></g>`));
  const mouth = H('<path d="M96.500 128Q97 123.500 102 123.500Q107 123.500 107.500 128Q107.500 133.800 102 133.800Q96.500 133.800 96.500 128Z" fill="#F59AA0" stroke="#B9777B" stroke-width="1.5"/><path d="M98.300 125.800Q102 123.300 105.700 125.800Q102 127.800 98.300 125.800Z" fill="#fff" stroke="none"/>');

  /* ---------- Thân, luôn mặc sẵn bộ đồ lót kem ---------- */
  const TORSO = 'M150 206L118 206C110 216 107 232 106 246C100 262 98 282 99 298C99 309 100 317 104 323C109 330 119 332 130 332C141 332 147.500 328 147.500 318L147 302L150 300';
  const body = `<path d="M124 196H176V216H124Z" fill="${SKIN}" stroke="none"/>
    ${two(`<path d="M119 205C100 218 79 231 68 245C61 253 60 261 62.500 268C65 276 74 279.500 84 277.500C91 276 97 273.500 102 271L112 236Z" fill="${SKIN}"/><g fill="#EF9198" stroke="none"><ellipse cx="83" cy="259.500" rx="6.300" ry="7" transform="rotate(20 83 259.500)"/><ellipse cx="71.500" cy="259" rx="2.900" ry="3.300"/><ellipse cx="71.800" cy="267" rx="2.800" ry="3"/><ellipse cx="79.500" cy="271" rx="2.800" ry="2.700"/></g>`)}
    <path d="${sym(TORSO)}" fill="${SKIN}" stroke="none"/><path d="M103 264C99.500 276 98.500 288 99 298C99 309 100 317 104 323C109 330 119 332 130 332C141 332 147.500 328 147.500 318L147 302M153 302L152.500 318C152.500 328 159 332 170 332C181 332 191 330 196 323C200 317 201 309 201 298C201.500 288 200.500 276 197 264"/>
    ${two(soft(126, 322, 18, 8))}
    <g stroke="#DCA9A4" stroke-width="2.200"><path d="M124 206L126 228M176 206L174 228" stroke="#DCA9A4" stroke-width="8"/><path d="M124 206L126 228M176 206L174 228" stroke="#FFFBF2" stroke-width="4"/>
      <path d="${sym('M150 233Q138 222 121 226Q111 240 106 254C102 268 100 282 99.500 292Q122 296 136 306Q142 310 150 310')}" fill="#FFFBF2"/><path d="M99.500 292Q122 296 136 306Q142 310 150 310Q158 310 164 306Q178 296 200.500 292" stroke-width="2.200"/>
      <path d="M150 241C143 236 145 231 148 231.500Q150 232 150 234Q150 232 152 231.500C155 231 157 236 150 241Z" fill="#F7A6AE" stroke="none"/></g>`;

  const FACE = {
    happy: `<g class="e-happy" stroke="${LASH}" stroke-width="5"><path d="M100 170Q116 151 133 170M167 170Q184 151 200 170"/></g>`,
    shut: `<g class="e-shut" stroke="${LASH}" stroke-width="4.500"><path d="M99 162Q116 177 133 162M167 162Q184 177 201 162"/><path d="M102 168L96 173M110 172L106 178M198 168L204 173M190 172L194 178" stroke-width="3.200"/></g>`,
    brow: `<g stroke="${LASH}" stroke-width="2.600"><path d="M107 131.500Q116 127 125 130M193 131.500Q184 127 175 130" class="brow-ok"/><g class="brow"><path d="M105 133L122 127M195 133L178 127"/></g></g>`,
    sad: '<path class="m-sad" d="M141 187Q150 177 159 187" stroke="#B5656C" stroke-width="3.600"/>',
    cat: '<path class="m-cat" d="M138 179Q144 187 150 180Q156 187 162 179" stroke="#B5656C" stroke-width="3.600"/>',
    open: '<g class="m-open" stroke="#B5656C"><path d="M135 175Q150 169 165 175Q167 199 150 199Q133 199 135 175Z" fill="#DD6670"/><path d="M141 194Q150 184 159 194Q155 198 150 198Q145 198 141 194Z" fill="#FFABB0" stroke="none"/><path d="M142 174.500Q150 171.500 158 174.500L156 179H144Z" fill="#fff" stroke="none"/></g>',
  };

  const get = id => HAIR[id] || HAIR.buns;
  BO.doll = {
    LINE, skull, eyes, mouth, body, FACE, vars,
    has: id => id in HAIR,
    back: id => wrapHair(get(id).back),
    /* cap = mũ trùm kín đầu thì giấu búi trên đỉnh, cap 2 = mũ trùm cả hai bên thì giấu luôn bím chĩa ngang */
    tails(id, cap) { const h = get(id); if (h.wide && cap === 2) return ''; return `<g class="braid left">${wrapHair(h.tail)}</g><g class="braid right">${h.tailR ? cap ? '' : wrapHair(h.tailR) : h.tail ? wrapHair(mir(h.tail)) : ''}</g>${cap ? '' : wrapHair(h.top)}`; },
    front: id => wrapHair(get(id).front),
    svg: (body, box, attr = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" fill="none" stroke="${LINE}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" ${attr}>${body}</svg>`,
    /* Đầu đội tóc, dùng làm hình chọn kiểu tóc */
    icon: (id, color) => BO.doll.svg(`<g style="${vars(color)}">${BO.doll.back(id)}${BO.doll.tails(id)}${skull}${eyes}${mouth}${BO.doll.front(id)}</g>`, '-16 -14 332 330', 'class="hair-icon" aria-hidden="true"'),
  };
})();
