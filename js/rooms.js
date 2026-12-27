/* Năm phòng. Mỗi phòng là dữ liệu: đồ đạc (toạ độ ngang/dọc), vị trí nhân vật, khay đồ, và vài hook. */
(() => {
  const $ = id => document.getElementById(id);
  const back = $('back'), front = $('front'), tray = $('tray'), app = $('app');
  const CLOSET = ['closet', 'closetNav', 'doneBtn'];      // chỉ hiện trong phòng thay đồ
  const sfx = n => BO.audio.sfx(n), N = BO.NAME;
  const PET = { l: [640, 535, 300], p: [380, 860, 330] };
  let room = null, dark = false, tvOn = false, tvTime = 0, musicAt = -1e9;

  /* Prop: [asset, {l:[x, đáy, rộng], p:[...] hoặc bỏ trống = ẩn}, tuỳ chọn] */
  const ROOMS = {
    bedroom: {
      name: 'Phòng ngủ', pet: { l: [660, 540, 300], p: [510, 865, 320] },
      props: [
        ['picture', { l: [470, 190, 105], p: [600, 440, 110] }],
        ['window', { l: [820, 215, 190], p: [250, 290, 240] }],
        ['shelf', { l: [1080, 180, 250], p: [560, 250, 230] }],
        ['rug', { l: [660, 556, 470], p: [500, 884, 400] }],
        ['lamp', { l: [1010, 480, 125], p: [385, 610, 110] }, { label: 'Bật hoặc tắt đèn', act: () => toggleLight() }],
        ['bedBack', { l: [240, 505, 410], p: [195, 740, 350] }, { label: `Cho ${N} lên giường`, act: () => bed() }],
        ['bedFront', { l: [240, 520, 410], p: [195, 753, 350] }, { front: true, label: `Cho ${N} lên giường`, act: () => bed() }],
      ],
      bed: { l: [240, 462, 226], p: [195, 702, 194] },
      tray: () => [
        ...(BO.state.sick ? BO.care.tray() : []),      // đang ốm thì đồ chăm sóc lên đầu khay
        { id: 'decor', name: 'Trang trí', tap: () => BO.decor.open() },
        { id: 'toBed', name: 'Đi ngủ', tap: () => bed() },
        { id: 'light', name: dark ? 'Bật đèn' : 'Tắt đèn', tap: () => toggleLight() },
        { id: 'musicbox', name: 'Hộp nhạc', tap: () => musicbox() },
        ...(BO.state.sick ? [] : BO.care.tray()),
      ],
      hint: `Kéo ${N} lên giường rồi tắt đèn`,
    },
    bathroom: {
      name: 'Phòng tắm', pet: { l: [640, 512, 290], p: [360, 815, 320] },
      props: [
        ['window', { l: [430, 200, 150], p: [230, 260, 200] }],
        ['bottles', { l: [900, 170, 210], p: [540, 230, 210] }],
        ['sink', { l: [210, 490, 195], p: [110, 645, 180] }],
        ['towelrack', { l: [1090, 340, 170], p: [600, 450, 160] }],
        ['tubBack', { l: [640, 548, 450], p: [360, 860, 480] }],
        ['tubFront', { l: [640, 548, 450], p: [360, 860, 480] }, { front: true }],
      ],
      tray: () => [
        { id: 'soap', name: '1. Xà phòng', scrub: pt => BO.pet.soap(pt) },
        { id: 'can', name: '2. Vòi sen', scrub: pt => BO.pet.shower(pt) },
        { id: 'towel', name: '3. Khăn', scrub: rubDry(), end: () => {} },
      ],
      hint: `Kéo xà phòng, vòi sen rồi khăn lên người ${N}`,
    },
    kitchen: {
      name: 'Nhà bếp', pet: PET,
      props: [
        ['pans', { l: [390, 170, 220], p: [560, 190, 220] }],
        ['window', { l: [640, 190, 170], p: [270, 280, 220] }],
        ['jars', { l: [1010, 190, 230], p: [560, 375, 210] }],
        ['fridge', { l: [180, 490, 195], p: [115, 680, 190] }, { label: 'Mở tủ lạnh, đi chợ', act: () => BO.kitchen.open('market') }],
        ['counter', { l: [1030, 490, 400], p: [530, 640, 350] }, { label: 'Nấu ăn', act: () => BO.kitchen.open('cook') }],
        ['rug', { l: [640, 556, 470], p: [380, 884, 440] }],
      ],
      tray: () => BO.kitchen.tray(),
      hint: `Đi chợ, nấu món rồi kéo vào miệng ${N}`,
    },
    playroom: {
      name: 'Phòng chơi', pet: PET,
      props: [
        ['bunting', { l: [640, 100, 560], p: [360, 110, 620] }],
        ['window', { l: [470, 260, 150], p: [350, 340, 200] }],
        ['bookcase', { l: [885, 440, 160] }],
        ['tv', { l: [220, 480, 290], p: [160, 655, 260] }, { label: 'Bật hoặc tắt TV', act: () => toggleTv() }],
        ['arcade', { l: [1090, 495, 200], p: [610, 645, 180] }, { label: 'Mở máy chơi game', act: () => BO.game.startMini() }],
        ['rug', { l: [640, 556, 470], p: [380, 884, 440] }],
      ],
      tray: () => [
        { id: 'nail', name: 'Tiệm nail', tap: () => BO.game.startMini('nail') },
        { id: 'candy', name: 'Hứng kẹo', tap: () => BO.game.startMini('candy') },
        { id: 'hen', name: 'Bắn gà', tap: () => BO.game.startMini('hens') },
        { id: 'blocks', name: 'Xếp khối', tap: () => BO.game.startMini('blocks') },
        { id: 'car', name: 'Giao rau', tap: () => BO.game.startMini('race') },
        { id: 'ball', name: 'Bóng', throws: true },
        { id: 'drum', name: 'Trống', toy: ['drum', 'note', 6, 'Tùng tùng xèng!'] },
        { id: 'wand', name: 'Thổi bóng', toy: ['bubble', 'bubble', 14, 'Bong bóng kìa!'] },
      ],
      hint: 'Chơi mini-game để kiếm xu đi chợ và mở hộp mù',
    },
    dressup: {
      name: 'Thay đồ', closet: true, pet: { d: [280, 452, 300] },
      props: [
        ['window', { d: [130, 268, 206] }],
        ['picture', { d: [424, 176, 84] }],
        ['wardrobe', { d: [54, 368, 164] }],
        ['gacha', { d: [508, 370, 112] }, { label: 'Mở hộp mù quần áo', act: () => BO.gacha.open() }],
        ['podium', { d: [280, 484, 330] }],
      ],
      tray: () => [],
      hint: 'Chạm vào món đồ để mặc, chạm lần nữa để cởi',
    },
  };
  /* ---------- Hành vi riêng từng phòng ---------- */
  function toggleLight(force) {
    dark = force ?? !dark;
    app.classList.toggle('dark', dark);
    sfx('click'); renderTray();
    if (dark && BO.pet.fsm.is('sleep')) { BO.eco.quest('sleep'); BO.pet.say('Tối rồi, ngủ ngon…'); }
  }
  const bed = () => BO.pet.fsm.is('sleep') ? BO.pet.wake() : BO.pet.sleep();
  function musicbox() {
    const now = performance.now();
    if (now - musicAt < 20000) return BO.pet.say('Để hộp nhạc nghỉ chút nha');
    musicAt = now; sfx('lullaby');
    const c = BO.pet.center();
    BO.eco.stat('energy', 5); BO.eco.stat('fun', 3);
    BO.fx.burst('note', c.x, c.y - 60, 7); BO.fx.text('+5 Năng lượng', c.x, c.y - 80, 'sleep');
  }
  function toggleTv(force) {
    tvOn = force ?? !tvOn; tvTime = 0;
    app.classList.toggle('tv', tvOn);
    if (force === undefined) { sfx('click'); if (tvOn) BO.pet.say('Tới giờ hoạt hình!'); }
  }
  function rubDry() {                 // phải chà khăn vài nhịp mới khô
    let n = 0;
    return () => { sfx('rub'); BO.pet.play('nod'); if (++n >= 6) { n = 0; BO.pet.dry(); } };
  }
  const tired = () => { if (!BO.state.sick) return false; BO.pet.say('Mình đang ốm, khoẻ lại rồi chơi nha', 3000); return true; };
  function useToy([sound, bit, fun, line]) {
    const F = BO.pet.fsm, c = BO.pet.center();
    if (tired()) return false;
    if (!F.is('idle', 'happy') || !F.go('happy', 'dance')) return false;
    sfx(sound); BO.fx.burst(bit, c.x, c.y - 50, 9, { spread: 130, size: 32 });
    BO.eco.stat('fun', fun); BO.eco.exp(5); BO.fx.text(`+${fun} Vui  +5 EXP`, c.x + 40, c.y - 60, 'fun');
    BO.pet.say(line, 1500);
    return true;
  }
  function wear(o, on = BO.state.worn[o.slot] !== o.id) {
    const s = BO.state;
    if (!s.owned.includes(o.id)) return false;
    sfx('pop');
    s.worn[o.slot] = on ? o.id : null;
    const under = BO.OUTFITS.find(x => x.id === s.worn.body);      // đồ có sẵn tay áo thì không mặc chồng lên áo trong
    if (on && under?.full) { if (o.slot === 'body') s.worn.top = null; if (o.slot === 'top') s.worn.body = 'shorts'; }      // cởi váy liền ra thì mặc quần có sẵn
    BO.pet.render(); BO.pet.fsm.go('happy', 'nod');
    const c = BO.pet.center();
    if (on) { BO.fx.burst('star', c.x, c.y - 40, 6); if (Math.random() < .4) BO.pet.say(BO.pick(['Xinh hông?', 'Mình thích món này!', 'Ta-da!']), 1500); }
    BO.store.save(); renderTray();
    return true;
  }

  /* ---------- Quả bóng: vật lý đơn giản trong toạ độ thế giới ---------- */
  const ball = { el: null, x: 0, y: 0, vx: 0, vy: 0, r: 38, held: false, rot: 0, cool: 0 };
  function spawnBall(x, y, vx, vy) {
    if (!ball.el) {
      ball.el = document.createElement('div');
      ball.el.className = 'ball'; ball.el.innerHTML = BO.assets.html('ball');
      ball.el.addEventListener('pointerdown', e => {
        e.preventDefault();
        BO.drag(e, {
          start: () => ball.held = true,
          move: pt => Object.assign(ball, BO.stage.toWorld(pt.x, pt.y)),
          drop: (_, v) => { ball.held = false; ball.vx = v.x * 900; ball.vy = v.y * 900; },
          cancel: () => ball.held = false,
          tap: () => { ball.vy = -900; ball.vx = (petPose().x - ball.x) * 1.2; sfx('pop'); },
        });
      });
      front.append(ball.el);
    }
    Object.assign(ball, { x, y, vx: BO.clamp(vx, -1500, 1500), vy: BO.clamp(vy, -1500, 1500), held: false });
  }
  function dropBall() { ball.el?.remove(); ball.el = null; }
  function stepBall(dt) {
    if (!ball.el) return;
    const f = BO.stage.frame, p = petPose();
    if (!ball.held) {
      ball.vy += 1900 * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      const ground = p.y + 5 - ball.r;
      if (ball.y > ground) { ball.y = ground; if (ball.vy > 160) sfx('pop'); ball.vy *= -.62; ball.vx *= .8; if (Math.abs(ball.vy) < 90) ball.vy = 0; }
      if (ball.x < ball.r || ball.x > f.w - ball.r) { ball.x = BO.clamp(ball.x, ball.r, f.w - ball.r); ball.vx *= -.8; }
      ball.cool -= dt;
      const hx = p.x, hy = p.y - p.w * .7, d = Math.hypot(ball.x - hx, ball.y - hy);   // đầu nhân vật là một hình tròn
      if (d < p.w * .33 + ball.r && ball.cool <= 0 && BO.pet.fsm.is('idle', 'happy') && Math.hypot(ball.vx, ball.vy) > 120) {
        const nx = (ball.x - hx) / (d || 1);
        ball.cool = .7; ball.vx = nx * 380 + (Math.random() - .5) * 200; ball.vy = -950;
        BO.pet.fsm.go('happy', 'bounce'); sfx('boing');
        const c = BO.pet.center();
        BO.eco.stat('fun', 10); BO.eco.exp(BO.state.stats.fun >= 100 ? 1 : 6);
        BO.fx.text('Tâng bóng! +10 Vui', c.x, c.y - 90, 'fun'); BO.fx.burst('star', c.x, c.y - 70, 5);
      }
      ball.rot += ball.vx * dt * .8;
    }
    ball.el.style.transform = `translate(${ball.x - ball.r}px,${ball.y - ball.r}px) rotate(${ball.rot}deg)`;
  }

  /* ---------- Dựng phòng ---------- */
  const pose = a => ({ x: a[BO.stage.mode][0], y: a[BO.stage.mode][1], w: a[BO.stage.mode][2] });
  const petPose = () => pose(ROOMS[room].pet);

  /* Dựng lại mà vẫn dùng hình đang hiện sẵn, để hình không nháy trắng */
  function rebuild(boxes, make) {
    const imgs = () => boxes.flatMap(b => [...b.querySelectorAll('img')]), old = imgs();
    make();
    for (const n of imgs()) { const i = old.findIndex(o => o.src === n.src && o.className === n.className); if (i >= 0) n.replaceWith(old.splice(i, 1)[0]); }
  }
  function build() {
    back.replaceChildren(); front.replaceChildren(); ball.el = null;
    app.dataset.wall = BO.decor.wall || '';
    for (const [id, , opt = {}] of ROOMS[room].props) {
      const edit = BO.decor.active && BO.decor.slotOf(id);      // đang trang trí thì chạm món nào là mở ngăn của món đó
      const act = edit ? () => BO.decor.tab(edit) : opt.act;
      const n = document.createElement(act ? 'button' : 'div');
      n.className = 'prop ' + id; n.innerHTML = BO.assets.html(BO.decor.skin(id));
      if (act) {
        n.type = 'button'; n.setAttribute('aria-label', edit ? BO.decor.label(edit) : opt.label);
        if (opt.front) n.tabIndex = -1;
        n.onclick = () => { BO.audio.unlock(); act(); };
      }
      (opt.front ? front : back).append(n);
    }
  }
  function layout() {
    if (!room) return;
    BO.pet.hush();                    // vị trí nhân vật sắp đổi, bong bóng cũ sẽ lệch chỗ
    const seen = { back: 0, front: 0 };
    for (const [id, pos, opt = {}] of ROOMS[room].props) {
      const side = opt.front ? 'front' : 'back', n = (opt.front ? front : back).children[seen[side]++];
      const at = pos[BO.stage.mode];
      n.hidden = !at;
      if (!at) continue;
      const [w, h] = BO.assets.size(id), [x, y, width] = at;
      n.style.cssText = `width:${width}px;left:${x - width / 2}px;top:${y - width * h / w}px`;
    }
    BO.pet.moveTo(BO.pet.fsm.is('sleep') ? R.bedPose() : petPose(), true);
    if (ball.el) Object.assign(ball, { x: petPose().x + 180, y: petPose().y - 60, vx: 0, vy: 0 });
  }

  /* ---------- Khay đồ ---------- */
  function renderTray() {
    if (ROOMS[room].closet) return BO.closet.render();
    const items = ROOMS[room].tray(), scroll = tray.scrollLeft, n = items.length;
    app.classList.toggle('crowd', n > 5); app.classList.toggle('spill', n > 10);      // cách xếp khay trên điện thoại nằm trong style.css
    tray.style.setProperty('--c', n > 10 ? 4.5 : n > 5 ? Math.ceil(n / 2) : n || 1);
    tray.replaceChildren(...items.map(it => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'item';
      const price = it.gift ? '<em>Được tặng</em>' : it.price ? `<em>${BO.assets.html('coin')}${it.price}</em>` : it.count ? `<em>${it.count}<span>&nbsp;phần</span></em>` : '';
      b.innerHTML = `<span class="pic">${BO.assets.html(it.id)}</span><span>${it.name}</span>${price}`;
      wire(b, it);
      return b;
    }));
    tray.scrollLeft = scroll;
  }
  function wire(b, it) {
    const nearMouth = pt => { const m = BO.pet.mouth(), r = BO.pet.el.getBoundingClientRect().width * .42; return Math.hypot(pt.x - m.x, pt.y - m.y) < r; };
    let lastScrub = 0;
    const spec = {
      ghost: it.id,
      tap: () => {
        BO.pet.look(null);
        if (it.tap) return it.tap();
        if (it.food) return BO.pet.feed(it.food);
        if (it.dose) return it.dose();
        if (it.toy) return useToy(it.toy);
        if (it.throws) { if (tired()) return; const p = petPose(); return spawnBall(p.x + 260, p.y - 200, -520, -700); }
        if (it.scrub) BO.ui.toast(`Giữ và kéo lên người ${N} nhé`);
      },
      start: () => sfx('pop'),
      move: pt => {
        BO.pet.look(pt);
        if (it.food || it.dose) BO.pet.anticipate(nearMouth(pt));
        const now = performance.now();
        if (it.scrub && now - lastScrub > 90 && BO.pet.hits(it.id === 'can' ? { x: pt.x, y: pt.y + 40 } : pt)) { lastScrub = now; it.scrub(pt); }
      },
      drop: (pt, v) => {
        BO.pet.look(null);
        if (it.food) { const ok = nearMouth(pt) && BO.pet.feed(it.food); BO.pet.anticipate(false); return ok; }
        if (it.dose) { const ok = nearMouth(pt) && it.dose(); BO.pet.anticipate(false); return ok; }
        if (it.scrub) { BO.pet.endWash(); return false; }
        if (it.throws) { if (tired()) return false; const w = BO.stage.toWorld(pt.x, pt.y); spawnBall(w.x, w.y, v.x * 900, v.y * 900); return true; }
        if (!BO.pet.hits(pt, 20)) return false;
        if (it.toy) return useToy(it.toy);
        it.tap?.(); return true;
      },
      cancel: () => { BO.pet.look(null); BO.pet.anticipate(false); BO.pet.endWash(); },
    };
    b.addEventListener('pointerdown', e => {
      BO.audio.unlock();
      BO.drag(e, spec);
    });
    // Bàn phím và trình đọc màn hình: click không đi kèm pointer
    b.addEventListener('click', e => { if (e.detail === 0) { BO.audio.unlock(); spec.tap(); } });
  }

  const R = BO.rooms = {
    list: ROOMS,
    get current() { return room; },
    get dark() { return dark; },
    petPose,
    bedPose: () => pose(ROOMS.bedroom.bed),
    isOverBed(x, y) {
      if (room !== 'bedroom') return false;
      const b = R.bedPose();
      return Math.abs(x - b.x) < b.w * .95 && y > b.y - b.w * 1.7 && y < b.y + 90;
    },
    go(id, quiet) {
      BO.decor.close();
      if (id === room) return;
      if (dark) toggleLight(false);
      toggleTv(false); dropBall(); BO.pet.reset();
      const closet = !!ROOMS[id].closet;
      if (closet) BO.closet.from(room);
      room = BO.state.room = id;
      app.dataset.room = id;
      tray.hidden = closet; app.classList.toggle('studio', closet); CLOSET.forEach(k => $(k).hidden = !closet);
      build(); renderTray(); tray.scrollLeft = 0;
      BO.stage.layout();                // phòng thay đồ có khung hình riêng nên tính lại sân khấu
      BO.emit('room', id);
      if (!quiet) { sfx('whoosh'); BO.pet.play('bounce'); if (!$('roomHint').offsetHeight) BO.pet.say(ROOMS[id].hint, 3200); }
      BO.store.save();
    },
    refreshTray: () => rebuild([tray], renderTray),
    redress() { rebuild([back, front], build); layout(); },      // vẽ lại đồ đạc sau khi đổi nội thất
    wear,
    update(dt) {
      stepBall(dt);
      if (tvOn && BO.pet.fsm.is('idle', 'happy') && (tvTime += dt) > 2) {
        tvTime = 0;
        if (BO.eco.stat('fun', 2) > 0) { const c = BO.pet.center(); BO.fx.text('+2 Vui', c.x + 60, c.y - 60, 'fun'); }
      }
    },
  };
  BO.on('layout', layout);
})();
