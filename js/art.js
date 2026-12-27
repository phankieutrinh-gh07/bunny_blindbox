/* Hình của game, kiểu 2D phẳng. Nhân vật và tóc là vector (doll.js). Quần áo, đồ vật, icon là ảnh .webp trong assets/,
   muốn đổi món nào thì thay đúng file đó. Quần áo dùng chung khung 300x340 với nhân vật, vị trí ở BO.FIT. */
(() => {
  const F = BO.FIT, D = BO.doll;
  /* Quần và chân váy nằm dưới vạt áo, yếm thì đeo ngoài áo */
  const mid = worn => BO.OUTFITS.find(o => o.id === worn.body)?.low ? ['body', 'top'] : ['top', 'body'];
  BO.INK = '#9A6766';
  const src = BO.src = p => BO.INLINE?.[p] || p;      // bản một file nhúng ảnh sẵn trong BO.INLINE
  const cloth = id => src(`assets/wear/${id}.webp`), prop = id => src(`assets/art/${id}.webp`);
  const wear = id => id && F[id] ? `<image href="${cloth(id)}" x="${F[id][0]}" y="${F[id][1]}" width="${F[id][2]}" height="${F[id][3]}"/>` : '';
  const isCap = id => BO.OUTFITS.find(o => o.id === id)?.cap || false;

  /* s cần worn, hair, hairColor (chính là BO.state) */
  BO.petSVG = s => {
    const w = slot => wear(s.worn[slot]), E = D.FACE;
    return `<svg class="pet-svg" style="${D.vars(s.hairColor)}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 340" fill="none" stroke="${D.LINE}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g class="rig">
      <g class="hairback">${D.back(s.hair)}</g>
      ${D.body}
      <g class="dirt" stroke="none" fill="#B08968"><path d="M128 238q10-8 18 0t-4 11q-16 4-14-11z"/><path d="M170 292q10-10 18 0t-4 13q-16 3-14-13z"/><circle cx="92" cy="240" r="5"/><circle cx="118" cy="306" r="5"/></g>
      ${w('feet')}${mid(s.worn).map(w).join('')}
      <g class="head">
        ${D.tails(s.hair, isCap(s.worn.head))}
        ${D.skull}
        <g class="e-open">${D.eyes}</g>${E.happy}${E.shut}
        <g class="m-smile">${D.mouth}</g>${E.sad}${E.cat}${E.open}
        <g class="ill" stroke="none" fill="#F2777F" opacity=".5"><ellipse cx="93" cy="185" rx="21" ry="11"/><ellipse cx="207" cy="185" rx="21" ry="11"/></g><path class="runny" d="M150 172q-6 9 0 12 6-3 0-12z" fill="#D3EBFA" stroke="#8DBFE0" stroke-width="2"/>
        ${D.front(s.hair)}${E.brow}
        <g class="patch"><path d="M104 116Q150 100 196 116L191 146Q150 132 109 146Z" fill="#C2DFF2"/><path d="M107 130Q150 115 193 130" stroke="#fff" stroke-width="4"/></g>
        <g class="dirt" stroke="none" fill="#B08968"><path d="M82 82q11-9 20 0t-4 13q-18 4-16-13z"/><path d="M196 192q8-7 14 0t-3 9q-12 3-11-9z"/><circle cx="206" cy="80" r="6"/></g>
        ${w('face')}${w('head')}
      </g>
      ${w('hand')}
      <g class="foam"></g>
      <g class="wet" stroke="#8DBFE0" stroke-width="2" fill="#D3EBFA"><path d="M96 216q-7 12 0 15 7-3 0-15z"/><path d="M206 222q-7 12 0 15 7-3 0-15z"/><path d="M176 60q-8 14 0 18 8-4 0-18z"/><path d="M110 74q-7 12 0 15 7-3 0-15z"/><path d="M132 288q-7 12 0 15 7-3 0-15z"/><path d="M176 296q-7 12 0 15 7-3 0-15z"/></g>
      <circle class="mouth-anchor" cx="150" cy="184" r="1" fill="none" stroke="none"/>
      <g class="hits" fill="transparent" stroke="none">
        <path data-zone="feet" d="M96 282H204V338H96Z"/>
        <path data-zone="belly" d="M112 206H188L242 262L214 284H86L58 262Z"/>
        <path data-zone="head" d="M36 190V146H50V104H250V146H264V190Q246 212 150 212Q54 212 36 190Z"/>
        <path data-zone="hair" d="M34 146Q28 22 150 20Q272 22 266 146H250V104H50V146ZM-4 166H36V190L62 206V238H-4ZM304 166H264V190L238 206V238H304Z"/>
      </g>
    </g></svg>`;
  };

  /* Ghép nhân vật đang mặc đồ thành một ảnh phẳng, dùng cho mini-game và bao bì hộp mù */
  const load = url => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; });
  BO.petSprite = (s, Z = 2) => {
    const X = -40, Y = -50, W = 380, H = 390;            // rộng hơn khung để chứa mũ và đuôi tóc
    const cv = document.createElement('canvas'), out = { img: cv, w: W, h: H, pad: [X, Y, W, H], ready: false };
    cv.width = W * Z; cv.height = H * Z;
    const vec = body => load('data:image/svg+xml,' + encodeURIComponent(D.svg(`<g style="${D.vars(s.hairColor)}">${body}</g>`, `${X} ${Y} ${W} ${H}`, `width="${W * Z}" height="${H * Z}"`))).then(i => [i, X, Y, W, H]);
    const put = slot => F[s.worn[slot]] ? load(cloth(s.worn[slot])).then(i => [i, ...F[s.worn[slot]]]) : null;
    out.done = Promise.all([vec(D.back(s.hair) + D.body), put('feet'), ...mid(s.worn).map(put), vec(D.tails(s.hair, isCap(s.worn.head)) + D.skull + D.eyes + D.mouth + D.front(s.hair)), put('face'), put('head'), put('hand')]).then(list => {
      const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.setTransform(Z, 0, 0, Z, -X * Z, -Y * Z);
      for (const l of list) if (l?.[0]) g.drawImage(...l);
      out.ready = true; return out;
    });
    return out;
  };

  const img = (url, cls = '', w = '', h = '') => `<img class="${cls}" src="${url}"${w && ` width="${w}" height="${h}"`} alt="" draggable="false">`;
  BO.wearSrc = id => cloth(BO.IMAGES.includes(`assets/wear/${id}_i.webp`) ? id + '_i' : id);   // vài món có hình icon riêng
  BO.wearIcon = id => img(BO.wearSrc(id));

  /* ---------- Đồ vật ----------
     Món có trạng thái thì chồng thêm ảnh <id>_on, CSS đổi độ mờ theo lớp night, glow, tv-on */
  const STATES = { window: 'night', lamp: 'glow', tv: 'tv-on' }, cache = {};
  BO.assets = {
    size: id => BO.ART[id],
    pic: (id, cls = '') => img(prop(id), cls, ...BO.ART[id]),      // ảnh tĩnh, không có trạng thái đêm hay sáng đèn
    html(id, cls = '') {
      const [w, h] = BO.ART[id], base = img(prop(id), cls, w, h), on = STATES[id.split('_')[0]];      // lamp_moon cũng sáng tắt như lamp
      return on ? `<span class="stack">${base}${img(prop(id + '_on'), on, w, h)}</span>` : base;
    },
    image(id) {                                       // ảnh cho canvas
      if (!cache[id]) { const [w, h] = BO.ART[id], i = new Image(); i.src = prop(id); cache[id] = { img: i, w, h }; }
      return cache[id];
    },
    /* Tải và giải mã trước mọi ảnh để không khựng khi đổi phòng hay thay đồ. Mỗi lượt 6 ảnh, làm hết một lúc thì máy ít bộ nhớ như iPhone 7 dễ bị quá tải */
    preload() {
      const list = [...BO.IMAGES], run = async () => { for (let p; p = list.shift();) { const i = new Image(); i.src = src(p); await i.decode().catch(() => {}); } };
      return Promise.all(Array.from({ length: 6 }, run));
    },
  };
})();
