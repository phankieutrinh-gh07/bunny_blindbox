/* Hệ thống thông báo: chuông trên thanh chỉ số, đám mây báo tin thả xuống, và bảng Thông báo ba ngăn
   (Bunny: thanh trạng thái, Tin mới: việc vừa xảy ra, Cập nhật: nội dung trong js/news.js).
   Tin lưu trong BO.state.notes dạng { k: loại, v: chi tiết, at: lúc nào }, lời văn viết ở KIND. */
(() => {
  const $ = id => document.getElementById(id), A = id => BO.assets.html(id), sfx = n => BO.audio.sfx(n), N = BO.NAME, C = BO.CONFIG;
  const bell = $('bellBtn'), badge = bell.querySelector('.count');
  const NEWS = Array.isArray(BO.NEWS) ? BO.NEWS.filter(n => n?.title) : [];
  const stats = Object.keys(BO.STATS), room = k => BO.rooms.list[BO.STATS[k].room], cap = s => s[0].toUpperCase() + s.slice(1);
  const list = a => a.length > 1 ? `${a.slice(0, -1).join(', ')} và ${a.at(-1)}` : a[0];
  const go = k => { BO.ui.closeSheet(); BO.rooms.go(BO.STATS[k].room); };
  let tab = 'pet';

  /* Mỗi loại tin: icon, tên, lời, và nút bấm (chỉ hiện khi việc đó còn cần làm). Trả về null là tin hỏng, bỏ qua */
  const KIND = {
    low(v) {
      const ks = String(v).split(',').filter(k => stats.includes(k)), now = ks.find(BO.eco.low);
      return ks.length ? { icon: 'i_' + ks[0], title: `${N} cần bạn nè`, text: `${cap(list(ks.map(k => BO.STATS[k].name.toLowerCase())))} xuống dưới ${C.lowStat}%`, btn: now && `Tới ${room(now).name}`, act: () => go(now || ks[0]) } : null;
    },
    quest(v) {
      const q = BO.QUESTS.find(q => q.id === v), Q = BO.state.quests;
      return q ? { icon: 'i_quest', title: 'Xong nhiệm vụ', text: q.name, btn: (Q.done[v] || 0) >= q.goal && !Q.claimed[v] && 'Nhận quà', act: () => BO.ui.hub('quests') } : null;
    },
    level: v => ({ icon: 'star', title: `Lên cấp ${+v || 1}`, text: `Tặng ${C.levelReward.coin} xu và ${C.levelReward.gem} đá quý` }),
    sick: () => ({ icon: 'thermo', title: `${N} bị ốm rồi`, text: 'Khám rồi chăm để mau khoẻ lại nhé', btn: BO.state.sick && 'Chăm sóc', act: () => BO.care.open() }),
    well: () => ({ icon: 'heart', title: `${N} khoẻ lại rồi`, text: `Thưởng ${C.sick.reward.coin} xu và ${C.sick.reward.exp} EXP` }),
  };
  const letters = () => BO.state.notes.filter(n => Object.hasOwn(KIND, n.k)).map(n => ({ ...n, ...KIND[n.k](n.v) })).filter(n => n.title);
  const unread = () => letters().filter(n => n.at > BO.state.seen).length;
  const unseen = () => { const i = NEWS.findIndex(n => n.title === BO.state.news); return i < 0 ? NEWS.length : i; };      // số bản cập nhật chưa đọc

  function sync() {
    const n = unread() + unseen();
    badge.hidden = !n; badge.textContent = n > 9 ? '9+' : n;
    bell.setAttribute('aria-label', n ? `Thông báo, ${n} tin chưa đọc` : 'Thông báo');
  }
  function add(k, v = '') {
    const s = BO.state;
    s.notes = [{ k, v, at: Date.now() }, ...s.notes.filter(n => n.k !== k || n.v !== v)].slice(0, 20);      // tin trùng thì chỉ giữ lần mới nhất
    const n = KIND[k](v);
    BO.ui.pop({ ...n, act: n.btn ? n.act : () => open('log') });
    sync();
  }

  /* ---------- Theo dõi chỉ số: vừa tụt xuống mức thấp thì báo một lần, hồi lại rồi tụt nữa mới báo tiếp ---------- */
  const low = new Set();
  function watch() {
    if (!BO.game?.fsm.is('play') || BO.ui.busy()) return;
    const now = stats.filter(k => BO.eco.low(k) && !low.has(k));
    for (const k of stats) if (BO.state.stats[k] > C.lowStat + 10) low.delete(k);
    now.forEach(k => low.add(k));
    if (now.length) add('low', now.join());
  }

  /* ---------- Bảng Thông báo ---------- */
  const ago = at => { const m = Math.floor((Date.now() - at) / 6e4); return m < 1 ? 'Vừa xong' : m < 60 ? `${m} phút trước` : m < 1440 ? `${Math.floor(m / 60)} giờ trước` : `${Math.floor(m / 1440)} ngày trước`; };
  const bar = (v, c) => `<span class="bar" style="--c:${c}"><i style="width:${v}%"></i></span>`;
  const views = {
    pet() {
      const s = BO.state, ill = s.sick, bad = stats.filter(BO.eco.low), fit = Math.round(100 - Math.max(0, s.risk));
      const mood = ill ? [`${N} đang ốm`, 'Làm hết các việc trong bảng Chăm sóc là khỏi.'] : bad.length ? [`${N} cần bạn chăm`, `${cap(list(bad.map(k => BO.STATS[k].name.toLowerCase())))} đang thấp.`] : [`${N} đang rất ổn`, 'Mọi thứ đều tốt, chơi vui nhé!'];
      return `<div class="care-card"><span id="face"></span><p><b>${mood[0]}</b>${mood[1]}</p></div>
        <ul class="vitals">${stats.map(k => { const v = Math.round(s.stats[k]), l = BO.eco.low(k), S = BO.STATS[k]; return `<li><button type="button" data-care="${k}" aria-label="${S.name} ${v}%. Tới ${room(k).name}"><span class="face">${A('i_' + k)}</span><span><span class="top"><span>${S.name}</span><span class="${l ? 'bad' : ''}">${v}%</span></span>${bar(v, S.color)}</span><span class="go">Chăm</span></button></li>`; }).join('')}
          <li><button type="button" data-aid><span class="face">${A('thermo')}</span><span><span class="top"><span>Sức khoẻ</span><span class="${ill || fit < 50 ? 'bad' : ''}">${ill ? 'Đang ốm' : fit < 50 ? 'Dễ ốm' : 'Khoẻ mạnh'}</span></span>${bar(ill ? 12 : fit, '#8CCB9B')}</span><span class="go">Xem</span></button></li></ul>`;
    },
    log() {
      const all = letters();
      return all.length ? `<ul class="letters">${all.map((n, i) => `<li class="${n.at > since ? 'fresh' : ''}"><span class="pic">${A(n.icon)}</span><div><strong>${n.title}</strong><small>${n.text}</small><small>${ago(n.at)}</small></div>${n.btn ? `<button type="button" class="btn" data-act="${i}">${n.btn}</button>` : ''}</li>`).join('')}</ul>`
        : `<div class="empty">${A('i_bell')}<p>Chưa có tin nào. Khi ${N} cần gì hoặc bạn xong nhiệm vụ, tin sẽ nằm ở đây.</p></div>`;
    },
    news: () => `<div class="news">${NEWS.map((n, i) => `<article><header>${A(BO.ART[n.icon] ? n.icon : 'gift')}<div><h3>${n.title}${i < fresh ? '<span class="new-tag">Mới</span>' : ''}</h3><time>${n.date || ''}</time></div></header><ul>${(n.lines || []).map(l => `<li>${l}</li>`).join('')}</ul></article>`).join('')}</div>`,
  };
  let since = 0, fresh = 0;      // mốc đã đọc trước khi mở bảng, để còn đánh dấu tin mới
  function show(which) {
    tab = which;
    const s = BO.state;
    if (tab === 'log') { since = s.seen; s.seen = Date.now(); }
    if (tab === 'news') { fresh = unseen(); s.news = NEWS[0]?.title || ''; }
    BO.store.save(); sync();
    const dot = { log: unread(), news: unseen() }, all = tab === 'log' ? letters() : [];
    BO.ui.sheet('Thông báo', `<div class="seg" role="group" aria-label="Chọn mục">${[['pet', N], ['log', 'Tin mới'], ['news', 'Cập nhật']].map(([id, name]) => `<button type="button" data-ntab="${id}" aria-pressed="${tab === id}">${name}${dot[id] ? `<i class="count">${dot[id]}</i>` : ''}</button>`).join('')}</div>${views[tab]()}`, root => {
      const on = (sel, fn) => root.querySelectorAll(sel).forEach(b => b.onclick = () => { BO.audio.unlock(); fn(b); });
      on('[data-ntab]', b => { sfx('click'); show(b.dataset.ntab); root.querySelector(`[data-ntab=${tab}]`).focus(); });
      on('[data-care]', b => go(b.dataset.care));
      on('[data-aid]', () => BO.care.open());
      on('[data-act]', b => { BO.ui.closeSheet(); all[b.dataset.act].act(); });
      root.querySelector('#face')?.append(BO.petSprite(s, 1).img);
    });
  }
  function open(which = unread() ? 'log' : unseen() ? 'news' : 'pet') { sfx('click'); show(which); }
  bell.onclick = () => { BO.audio.unlock(); open(); };

  BO.on('stats', watch);
  BO.on('questdone', q => add('quest', q.id));
  BO.on('levelup', lv => add('level', lv));
  BO.notice = {
    add, open, sync,
    /* Vừa vào phòng: có bản cập nhật chưa đọc thì mở ra một lần */
    hello() { if (unseen()) open('news'); },
  };
})();
