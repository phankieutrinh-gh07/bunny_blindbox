/* HUD, thanh phòng, menu Cài đặt, nhiệm vụ, kiếm xu, thông báo */
(() => {
  const $ = id => document.getElementById(id);
  const A = id => BO.assets.html(id);
  const sheet = $('sheet'), menu = $('settings'), gear = $('gear'), cloud = $('toast');
  const LEN = 2 * Math.PI * 24;
  let toastTimer = 0, tab = 'quests', live = null, queue = [];

  document.querySelectorAll('[data-art]').forEach(n => n.insertAdjacentHTML('afterbegin', A(n.dataset.art)));

  /* ---------- HUD ---------- */
  $('gauges').innerHTML = Object.entries(BO.STATS).map(([k, s]) => `
    <button type="button" class="gauge" data-stat="${k}" style="--c:${s.color}">
      <span class="ring"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="24"/><circle class="val" cx="30" cy="30" r="24" stroke-dasharray="${LEN}"/></svg>${A('i_' + k)}</span>
      <span class="lbl"><span>${s.name}</span><b></b></span>
    </button>`).join('');
  const gauges = Object.fromEntries([...$('gauges').children].map(n => [n.dataset.stat, { n, val: n.querySelector('.val'), b: n.querySelector('b'), shown: -1 }]));
  $('gauges').onclick = e => { const g = e.target.closest('.gauge'); if (g) BO.rooms.go(BO.STATS[g.dataset.stat].room); };

  $('tabs').innerHTML = Object.entries(BO.rooms.list).map(([id, r]) =>
    `<button type="button" data-room="${id}">${A('r_' + id)}<span>${r.name.replace(/^(Phòng|Nhà) /, '<u>$&</u>')}</span><i aria-hidden="true">!</i></button>`).join('');
  $('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { BO.audio.unlock(); BO.rooms.go(b.dataset.room); } };

  function drawStats() {
    for (const k in gauges) {
      const g = gauges[k], v = Math.round(BO.state.stats[k]);
      if (g.shown === v) continue;      // chỉ chạm DOM khi con số đổi
      g.shown = v;
      g.val.style.strokeDashoffset = LEN * (1 - v / 100);
      g.b.textContent = v + '%';
      const low = BO.eco.low(k);
      g.n.classList.toggle('low', low);
      g.n.setAttribute('aria-label', `${BO.STATS[k].name} ${v}%${low ? ', đang thấp' : ''}. Tới ${BO.rooms.list[BO.STATS[k].room].name}`);
      $('tabs').querySelector(`[data-room=${BO.STATS[k].room}]`).classList.toggle('need', low);
    }
    BO.pet.syncLook();
  }
  function drawWallet() {
    const s = BO.state, need = BO.CONFIG.expFor(s.level);
    $('lv').textContent = s.level;
    $('expBar').style.transform = `scaleX(${s.exp / need})`;
    $('expTxt').textContent = `${s.exp}/${need} EXP`;
    for (const k of ['coin', 'gem']) { const b = $(k + 'Txt'); b.textContent = s[k].toLocaleString('vi-VN'); b.classList.toggle('long', b.textContent.length > 6); }
  }

  /* ---------- Thông báo & hộp thoại ---------- */
  function drop(n) {
    live = n; cloud.classList.toggle('rich', !!n.title);
    if (n.title) cloud.innerHTML = `${A(n.icon)}<span><b>${n.title}</b><small>${n.text}</small></span>`; else cloud.textContent = n.text;
    cloud.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(hide, n.title ? 3800 : 2600);
  }
  function hide() {
    live = null; cloud.classList.remove('show'); next();
  }
  /* Đang chơi mini-game thì giữ tin lại, chơi xong mới thả */
  const playing = () => BO.game.fsm.is('mini') && BO.mini.running;
  function next() {
    clearTimeout(toastTimer);
    if (queue.length) toastTimer = setTimeout(() => playing() ? next() : drop(queue.shift()), playing() ? 800 : 320);
  }
  const toast = text => drop({ text });
  /* Tin có hình và tên { icon, title, text, act }: xếp hàng hiện lần lượt, chạm vào thì làm act */
  const pop = n => { if (live?.title || queue.length || playing()) { queue = [...queue, n].slice(-3); if (!live) next(); } else drop(n); };
  cloud.onclick = () => { const act = live?.act; if (!act) return; hide(); BO.audio.unlock(); if (!playing()) act(); };

  /* Ruy băng tên bảng. Chữ uốn theo dải, tên dài thì chữ nhỏ lại */
  const ribbon = (text, id) => `<span class="sr">${text}</span><svg class="ribbon" viewBox="0 0 340 78" fill="none" stroke="#97666E" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true">
    ${['translate(0 0)', 'translate(340 0) scale(-1 1)'].map(t => `<g transform="${t}"><path d="M50 28Q26 28 9 34L22 49L13 68Q42 60 70 59Z" fill="#FDB4C1"/><path d="M42 53L70 49V61Z" fill="#E58799"/></g>`).join('')}
    <path d="M42 15Q170 -5 298 15L300 54Q170 34 40 54Z" fill="#FFC1CB"/><path d="M41 47Q170 27 299 47L300 54Q170 34 40 54Z" fill="#F99FB0" stroke="none"/><path d="M42 15Q170 -5 298 15L300 54Q170 34 40 54Z"/>
    <path d="M58 24Q59 31 66 32Q59 33 58 40Q57 33 50 32Q57 31 58 24ZM282 24Q283 31 290 32Q283 33 282 40Q281 33 274 32Q281 31 282 24Z" fill="#fff" stroke="none" opacity=".85"/>
    <path id="${id}" d="M40 42Q170 22 300 42" stroke="none"/><text font-size="${text.length > 21 ? 14.5 : text.length > 16 ? 17 : 21}"><textPath href="#${id}" startOffset="50%">${text.toLocaleUpperCase('vi')}</textPath></text></svg>`;
  /* look = 'shop' thì thay ruy băng bằng mái hiên và bảng tên */
  function openSheet(title, html, bind, look = '') {
    sheet.className = 'cloud ' + look;
    if (look) $('sheetTitle').textContent = title; else $('sheetTitle').innerHTML = ribbon(title, 'rbSheet');
    $('sheetBody').innerHTML = html;
    bind?.($('sheetBody'));
    if (!sheet.open) { sheet.showModal(); $('sheetBody').scrollTop = 0; }
  }
  const closeSheet = () => sheet.open && sheet.close();
  $('sheetClose').onclick = closeSheet;
  /* Chạm ra ngoài đám mây thì đóng */
  const outside = (d, close) => d.addEventListener('click', e => { const r = d.getBoundingClientRect(); if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) close(); });
  outside(sheet, closeSheet);

  /* ---------- Nhiệm vụ & kiếm xu ---------- */
  function openHub(which) {
    tab = which; BO.eco.rollDay();
    const s = BO.state, Q = s.quests, x = BO.CONFIG.gemToCoin;
    const reward = q => `${A('coin')}${q.coin}${q.gem ? A('gem') + q.gem : ''}`;
    const body = tab === 'quests' ? `
      <ul class="quests">${BO.QUESTS.map(q => {
        const d = Q.done[q.id] || 0, ok = d >= q.goal, got = Q.claimed[q.id];
        return `<li class="${got ? 'got' : ''}"><div><strong>${q.name}</strong><span class="bar"><i style="width:${d / q.goal * 100}%"></i></span><small>${d}/${q.goal}</small></div>
          <span class="rew">${reward(q)}</span><button class="btn" data-claim="${q.id}" ${ok && !got ? '' : 'disabled'}>${got ? 'Đã nhận' : 'Nhận'}</button></li>`;
      }).join('')}</ul><p class="note">Nhiệm vụ làm mới mỗi ngày.</p>` : `
      <div class="deal"><span class="pic">${A('hen')}</span><span class="grow"><strong>Chơi mini-game</strong><small>Tiệm nail, hứng kẹo, bắn gà, giao rau</small></span><button class="btn" id="goMini">Chọn game</button></div>
      <div class="deal"><span class="pic">${A('sack')}</span><span class="grow"><strong>Hộp mù quần áo</strong><small>Quần áo, giày dép, phụ kiện</small></span><button class="btn" id="goBag">Mở hộp</button></div>
      <div class="deal"><span class="rew">${A('gem')}${x.gem}</span><span>đổi lấy</span><span class="rew">${A('coin')}${x.coin}</span><button class="btn" id="swap" ${s.gem < x.gem ? 'disabled' : ''}>Đổi</button></div>
      <p class="note">Xu và đá quý chỉ kiếm trong game, không dùng tiền thật.</p>`;
    openSheet('Nhiệm vụ và xu', `<div class="seg" role="group" aria-label="Chọn mục"><button data-tab="quests" aria-pressed="${tab === 'quests'}">Nhiệm vụ</button><button data-tab="shop" aria-pressed="${tab === 'shop'}">Kiếm xu</button></div>${body}`, root => {
      root.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => openHub(b.dataset.tab));
      root.querySelectorAll('[data-claim]').forEach(b => b.onclick = () => {
        if (BO.eco.claim(b.dataset.claim)) { BO.audio.sfx('coin'); BO.store.save(); openHub('quests'); }
      });
      const swap = root.querySelector('#swap'), mini = root.querySelector('#goMini'), bag = root.querySelector('#goBag');
      if (swap) swap.onclick = () => { if (BO.eco.spend(0, x.gem)) { BO.eco.earn(x.coin); BO.audio.sfx('coin'); BO.store.save(); openHub('shop'); } };
      if (mini) mini.onclick = () => { closeSheet(); BO.game.startMini(); };
      if (bag) bag.onclick = () => BO.gacha.open();
    });
  }
  $('addCoin').onclick = () => openHub('shop');
  $('addGem').onclick = $('questBtn').onclick = () => openHub('quests');

  /* ---------- Cài đặt ---------- */
  function drawSettings() {
    const s = BO.state.settings;
    $('bgm').setAttribute('aria-checked', s.bgm); $('bgm').querySelector('b').textContent = s.bgm ? 'Bật' : 'Tắt';
    $('sfx').setAttribute('aria-checked', s.sfx); $('sfx').querySelector('b').textContent = s.sfx ? 'Bật' : 'Tắt';
    $('trackName').textContent = BO.audio.tracks[s.track];
    for (const k of ['bgm', 'sfx']) { const i = $(k + 'Vol'); i.value = s[k + 'Vol']; i.style.setProperty('--v', s[k + 'Vol'] + '%'); }
  }
  $('setTitle').innerHTML = ribbon('Cài đặt', 'rbSet');
  function toggleMenu(open = !menu.open) {
    if (open && !menu.open) { drawSettings(); menu.showModal(); } else if (!open && menu.open) menu.close();
  }
  $('setClose').onclick = () => toggleMenu(false);
  outside(menu, () => toggleMenu(false));
  for (const k of ['bgm', 'sfx']) {
    const i = $(k + 'Vol');
    i.oninput = () => { BO.audio.unlock(); BO.audio.setVol(k, +i.value); drawSettings(); };      // kéo thanh là tự bật tiếng, kéo về 0 là tắt
    i.onchange = () => { if (k === 'sfx') BO.audio.sfx('pop'); BO.store.save(); };
  }
  gear.onclick = () => { BO.audio.unlock(); BO.audio.sfx('click'); toggleMenu(); };
  $('bgm').onclick = () => { BO.audio.unlock(); BO.audio.setBgm(!BO.state.settings.bgm); drawSettings(); };
  $('sfx').onclick = () => { BO.audio.unlock(); BO.audio.setSfx(!BO.state.settings.sfx); BO.audio.sfx('pop'); drawSettings(); };
  $('trackNext').onclick = () => { BO.audio.unlock(); BO.audio.changeTrack(1); drawSettings(); };
  $('backBtn').onclick = () => { toggleMenu(false); BO.game.fsm.go('menu'); };
  addEventListener('keydown', e => {
    const i = +e.key - 1, ids = Object.keys(BO.rooms.list);
    if (ids[i] && BO.game.fsm.is('play') && !BO.ui.busy() && !e.target.closest('input')) BO.rooms.go(ids[i]);
  });

  /* ---------- Menu chính ---------- */
  const enter = () => { BO.audio.sfx('level'); BO.game.fsm.go('play'); BO.notice.hello(); };
  $('playBtn').onclick = () => { BO.audio.unlock(); if (BO.state.guided) enter(); else BO.guide.open(enter); };      // lần đầu thì xem hướng dẫn trước
  $('howBtn').onclick = () => { BO.audio.unlock(); BO.audio.sfx('click'); BO.guide.open(); };
  $('guideBtn').onclick = () => { toggleMenu(false); BO.audio.sfx('click'); BO.guide.open(); };
  $('resetBtn').onclick = () => openSheet('Chơi lại từ đầu?', `<p>Cấp độ, xu và tủ đồ của ${BO.NAME} sẽ bị xoá và không lấy lại được.${BO.account?.name ? ' Tài khoản cũng bắt đầu lại trên mọi máy.' : ''}</p><div class="row"><button class="btn plain" id="noReset">Giữ lại</button><button class="btn danger" id="yesReset">Xoá và chơi lại</button></div>`, root => {
    root.querySelector('#noReset').onclick = closeSheet;
    root.querySelector('#yesReset').onclick = () => { closeSheet(); BO.store.reset(); BO.ui.redraw(); toast(`${BO.NAME} đã sẵn sàng cho khởi đầu mới`); };
  });

  /* ---------- Sự kiện từ lõi ---------- */
  BO.on('stats', drawStats);
  BO.on('wallet', drawWallet);
  BO.on('quests', () => $('questBtn').classList.toggle('need', BO.QUESTS.some(q => (BO.state.quests.done[q.id] || 0) >= q.goal && !BO.state.quests.claimed[q.id])));
  BO.on('levelup', lv => {
    const c = BO.pet.center();
    BO.audio.sfx('level');
    BO.fx.burst('star', c.x, c.y - 60, 16, { spread: 190, size: 34, ms: 1300 });
  });
  BO.on('room', id => {
    $('tabs').querySelectorAll('button').forEach(b => {
      const on = b.dataset.room === id;
      b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    });
    $('roomHint').textContent = BO.rooms.list[id].hint;
  });

  BO.ui = {
    toast, pop, hub: openHub, sheet: openSheet, closeSheet, closeMenu: () => toggleMenu(false),
    busy: () => sheet.open || menu.open || BO.unbox.active || BO.kitchen.active,      // đang có màn khác che phòng
    refresh() { for (const k in gauges) gauges[k].shown = -1; drawStats(); drawWallet(); drawSettings(); BO.emit('quests'); },
    redraw() { BO.pet.render(); BO.ui.refresh(); BO.care.sync(); BO.rooms.redress(); BO.rooms.refreshTray(); BO.notice.sync(); },      // sau khi đổi cả bản lưu
  };
})();
