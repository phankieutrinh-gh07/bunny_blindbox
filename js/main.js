/* Khởi động, state machine cấp game và vòng lặp chính */
(() => {
  const app = document.getElementById('app'), title = document.getElementById('title');
  const show = name => { app.dataset.screen = name; };

  const G = new BO.FSM({
    boot: { to: ['menu'] },
    menu: { to: ['play'],
      enter() { show('menu'); title.hidden = false; BO.pet.reset(); BO.rooms.go('bedroom', true); BO.pet.moveTo(BO.rooms.petPose(), true); BO.audio.place('menu'); BO.store.save(); },
      exit() { title.hidden = true; } },
    play: { to: ['menu', 'mini'], enter(hello) { show('play'); BO.audio.place(BO.state.room); if (hello !== false) BO.pet.say('Chào bạn! Hôm nay mình chơi gì?'); } },
    mini: { to: ['play'],
      enter(id) { show('mini'); BO.pet.reset(); BO.audio.place(id); BO.mini.start(id); },
      exit() { BO.mini.stop(); } },
  }, 'boot');

  BO.game = {
    fsm: G,
    noMini: () => BO.state.sick ? 'Mình đang ốm, chăm mình khoẻ lại rồi chơi nha' : BO.state.stats.energy < 10 ? 'Mình mệt quá, cho mình ngủ chút đã' : '',      // lý do chưa chơi được, rỗng là chơi được
    /* Không nói rõ game nào thì mở máy chọn game */
    startMini(id) {
      const no = this.noMini();
      if (no) { BO.ui.closeSheet(); return BO.pet.say(no, 3600); }
      if (!id) return BO.mini.menu();
      G.go('mini', id);
    },
  };

  let last = 0, statT = 0, saveT = 0, nagT = 12;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || 0);   // chặn bước nhảy lớn khi tab bị khựng
    last = now;
    if (G.is('mini')) { BO.mini.update(dt); return; }
    if (!G.is('play')) return;
    BO.pet.update(dt); BO.rooms.update(dt);
    if ((statT += dt) >= .5) { BO.eco.tick(statT, BO.pet.fsm.is('sleep')); BO.care.update(statT); statT = 0; }
    if ((saveT += dt) >= 5) { BO.store.save(); saveT = 0; }
    if ((nagT += dt) >= 24 && BO.pet.fsm.is('idle') && !BO.ui.busy() && !BO.state.sick) {    // nhắc khi có chỉ số thấp
      const low = Object.keys(BO.STATS).filter(BO.eco.low).sort((a, b) => BO.state.stats[a] - BO.state.stats[b])[0];
      if (low) { BO.pet.say(BO.STATS[low].warn, 3200); nagT = 0; }
    }
  }

  BO.on('room', id => { if (G.is('play')) BO.audio.place(id); });
  for (const type of ['click', 'keydown']) addEventListener(type, () => BO.audio.unlock(), true);      // chạm đâu cũng bật được nhạc

  BO.store.load();
  BO.pet.render();
  BO.ui.refresh();
  BO.care.sync();
  BO.notice.sync();
  BO.stage.layout();
  G.go('menu');
  BO.stage.layout();
  BO.assets.preload().then(() => app.classList.add('ready'));
  if (!BO.store.persistent) BO.ui.toast('Trình duyệt chặn lưu trữ, tiến trình sẽ mất khi đóng trang');
  if (BO.audio.trouble()) BO.ui.toast(BO.audio.trouble());
  requestAnimationFrame(frame);

  let rt = 0;
  new ResizeObserver(() => { cancelAnimationFrame(rt); rt = requestAnimationFrame(BO.stage.layout); }).observe(document.getElementById('stage'));
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' && !app.classList.contains('dragging') && G.is('play', 'menu')) BO.pet.look({ x: e.clientX, y: e.clientY });
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    BO.audio.hidden(document.hidden);
    if (document.hidden) { BO.store.save(); return; }
    if (BO.store.persistent) { BO.store.load(); BO.ui.refresh(); BO.care.sync(); BO.notice.sync(); }   // trừ chỉ số cho thời gian tab bị ẩn
  });
  addEventListener('pagehide', () => { if (!document.hidden) BO.store.save(); });      // tab đã ẩn thì lưu từ lúc ẩn rồi, lưu nữa là đè lên tab đang chơi

  /* Mở nhiều tab: chỉ tab dùng sau cùng được ghi. Tab kia nghỉ, chạm vào thì đọc bản mới nhất rồi chơi tiếp */
  const TAB = BO.CONFIG.saveKey + '.tab';
  const claim = () => { try { localStorage.setItem(TAB, Math.random()); } catch { /* bị chặn lưu trữ */ } };
  const wake = () => { if (!BO.store.away) return; BO.store.away = false; claim(); BO.store.load(); BO.ui.redraw(); };
  addEventListener('storage', e => { if (e.key === TAB) BO.store.away = true; });
  addEventListener('focus', wake); addEventListener('pointerdown', wake, true);
  claim();
})();
