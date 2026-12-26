/* HUD, thanh phòng, menu Cài đặt, nhiệm vụ, kiếm xu, thông báo */
{
  const $ = id => document.getElementById(id);
  const A = id => BO.assets.html(id);
  const sheet = $('sheet'), menu = $('settings'), gear = $('gear');
  const LEN = 2 * Math.PI * 24;
  let toastTimer = 0, tab = 'quests';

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
    $('coinTxt').textContent = s.coin.toLocaleString('vi-VN');
    $('gemTxt').textContent = s.gem.toLocaleString('vi-VN');
  }

  /* ---------- Thông báo & hộp thoại ---------- */
  function toast(text) {
    $('toast').textContent = text; $('toast').classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2600);
  }
  function openSheet(title, html, bind) {
    $('sheetTitle').textContent = title; $('sheetBody').innerHTML = html;
    bind?.($('sheetBody'));
    if (!sheet.open) sheet.showModal();
  }
  const closeSheet = () => sheet.open && sheet.close();
  $('sheetClose').onclick = closeSheet;
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });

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
  }
  function toggleMenu(open = menu.hidden) {
    menu.hidden = !open; gear.setAttribute('aria-expanded', open);
    if (open) { drawSettings(); $('bgm').focus({ preventScroll: true }); }
  }
  gear.onclick = () => { BO.audio.unlock(); BO.audio.sfx('click'); toggleMenu(); };
  $('bgm').onclick = () => { BO.audio.unlock(); BO.audio.setBgm(!BO.state.settings.bgm); drawSettings(); };
  $('sfx').onclick = () => { BO.audio.unlock(); BO.audio.setSfx(!BO.state.settings.sfx); BO.audio.sfx('pop'); drawSettings(); };
  $('trackPrev').onclick = () => { BO.audio.unlock(); BO.audio.changeTrack(-1); drawSettings(); };
  $('trackNext').onclick = () => { BO.audio.unlock(); BO.audio.changeTrack(1); drawSettings(); };
  $('backBtn').onclick = () => { toggleMenu(false); BO.game.fsm.go('menu'); };
  addEventListener('pointerdown', e => { if (!menu.hidden && !e.target.closest('#settings,#gear')) toggleMenu(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { toggleMenu(false); gear.focus(); }
    const i = +e.key - 1, ids = Object.keys(BO.rooms.list);
    if (ids[i] && BO.game.fsm.is('play') && !BO.ui.busy() && !e.target.closest('input')) BO.rooms.go(ids[i]);
  });

  /* ---------- Menu chính ---------- */
  const enter = () => { BO.audio.sfx('level'); BO.game.fsm.go('play'); };
  $('playBtn').onclick = () => { BO.audio.unlock(); if (BO.state.guided) enter(); else BO.guide.open(enter); };      // lần đầu thì xem hướng dẫn trước
  $('howBtn').onclick = () => { BO.audio.unlock(); BO.audio.sfx('click'); BO.guide.open(); };
  $('guideBtn').onclick = () => { toggleMenu(false); BO.audio.sfx('click'); BO.guide.open(); };
  $('resetBtn').onclick = () => openSheet('Chơi lại từ đầu?', `<p>Cấp độ, xu và tủ đồ của ${BO.NAME} sẽ bị xoá và không lấy lại được.</p><div class="row"><button class="btn plain" id="noReset">Giữ lại</button><button class="btn danger" id="yesReset">Xoá và chơi lại</button></div>`, root => {
    root.querySelector('#noReset').onclick = closeSheet;
    root.querySelector('#yesReset').onclick = () => { closeSheet(); BO.store.reset(); BO.pet.render(); BO.ui.refresh(); BO.care.sync(); BO.rooms.redress(); BO.rooms.refreshTray(); toast(`${BO.NAME} đã sẵn sàng cho khởi đầu mới`); };
  });

  /* ---------- Sự kiện từ lõi ---------- */
  BO.on('stats', drawStats);
  BO.on('wallet', drawWallet);
  BO.on('quests', () => $('questBtn').classList.toggle('need', BO.QUESTS.some(q => (BO.state.quests.done[q.id] || 0) >= q.goal && !BO.state.quests.claimed[q.id])));
  BO.on('questdone', q => { toast(`Xong nhiệm vụ: ${q.name}. Vào Nhiệm vụ nhận quà nhé!`); });
  BO.on('levelup', lv => {
    const c = BO.pet.center();
    BO.audio.sfx('level'); toast(`Lên cấp ${lv}! Tặng ${BO.CONFIG.levelReward.coin} xu và ${BO.CONFIG.levelReward.gem} đá quý`);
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
    toast, sheet: openSheet, closeSheet, closeMenu: () => toggleMenu(false),
    busy: () => sheet.open || BO.unbox.active || BO.kitchen.active,      // đang có màn khác che phòng
    refresh() { for (const k in gauges) gauges[k].shown = -1; drawStats(); drawWallet(); drawSettings(); BO.emit('quests'); },
  };
}
