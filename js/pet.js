/* Thú cưng: state machine, hitbox, ăn, tắm, ngủ. CSS đọc data-state/data-mood/data-anim để diễn. */
(() => {
  const el = document.getElementById('pet'), say = document.getElementById('say');
  const sfx = n => BO.audio.sfx(n), N = BO.NAME;
  let foam = [], wet = false, washed = 0, lastReward = 0, combo = 0, lastTap = 0, sayTimer = 0;
  let home = { x: 640, y: 520, w: 300 }, offset = { x: 0, y: 0 }, snoreT = 0;

  const enterState = name => () => { el.dataset.state = name; };
  const clearEat = () => { el.querySelector('.bite')?.remove(); };
  const F = new BO.FSM({
    idle:   { to: ['happy', 'open', 'eat', 'refuse', 'wash', 'sleep', 'held', 'care'], enter: enterState('idle') },
    happy:  { to: ['idle', 'happy', 'open', 'eat', 'refuse', 'wash', 'sleep', 'held', 'care'],
              enter(anim) { el.dataset.state = 'happy'; play(anim || 'nod'); F.after(1100, () => F.go('idle')); } },
    open:   { to: ['idle', 'eat', 'refuse', 'care'], enter: enterState('open') },          // há miệng chờ ăn
    care:   { to: ['idle', 'happy'], enter: enterState('care'), exit: clearEat },          // đang được khám, uống thuốc, chườm
    eat:    { to: ['idle', 'happy'], enter: enterState('eat'), exit: clearEat },
    refuse: { to: ['idle', 'open'], enter() { el.dataset.state = 'refuse'; play('shake'); F.after(900, () => F.go('idle')); } },
    wash:   { to: ['idle', 'happy', 'wash'], enter: enterState('wash') },
    sleep:  { to: ['idle'], enter() { el.dataset.state = 'sleep'; snoreT = 0; BO.emit('sleep', true); }, exit() { BO.emit('sleep', false); } },
    held:   { to: ['idle', 'sleep'], enter: enterState('held') },
  }, 'idle');

  function play(anim) {               // khởi động lại animation CSS dù trùng tên
    el.dataset.anim = '';
    void el.offsetWidth;
    el.dataset.anim = anim;
  }
  const rectOf = sel => {
    const r = el.querySelector(sel).getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  const place = () => {
    el.style.width = home.w + 'px';
    el.style.transform = `translate(${home.x - home.w / 2 + offset.x}px,${home.y - home.w * 340 / 300 + offset.y}px)`;
  };

  /* ---------- Chạm vào từng vùng ---------- */
  function touch(zone, pt) {
    if (F.is('sleep')) { P.wake(); return; }
    if (!F.is('idle', 'happy')) return;
    const Z = BO.ZONES[zone], now = performance.now();
    combo = now - lastTap < 700 ? combo + 1 : 0; lastTap = now;
    const wild = combo >= 5 && !BO.state.sick;          // chạm liên tục: cười lăn lộn
    if (wild) combo = 0;
    F.go('happy', wild ? 'roll' : BO.state.sick ? 'nod' : Z.anim);
    sfx(wild ? 'giggle' : Z.sfx);
    BO.fx.burst(zone === 'feet' ? 'star' : zone === 'hair' ? 'ribbon' : 'heart', pt.x, pt.y, wild ? 9 : 4);
    navigator.vibrate?.(12);
    if (now - lastReward < BO.CONFIG.tapCooldown) return;
    lastReward = now;
    BO.eco.quest('tickle');
    const full = BO.state.stats.fun >= 100;
    BO.eco.stat('fun', Z.fun);
    BO.eco.exp(full ? 1 : Z.exp);     // Fun đầy thì chỉ +1 EXP, tránh cày vô hạn
    BO.fx.text(BO.pick(Z.text), pt.x - 50, pt.y - 40, 'word');
    BO.fx.text(full ? '+1 EXP' : `+${Z.fun} Vui  +${Z.exp} EXP`, pt.x + 30, pt.y - 6, 'fun');
  }

  function onDown(e) {
    BO.audio.unlock();
    const zone = e.target.dataset?.zone;
    if (!zone) return;
    e.preventDefault();
    let grab;
    BO.drag(e, {
      tap: pt => touch(zone, pt),
      start: pt => {
        if (F.is('sleep')) F.go('idle');
        grab = F.go('held') ? pt : null;
        if (grab) sfx('whoosh');
      },
      move: pt => {
        if (!grab || !F.is('held')) return;
        offset = { x: (pt.x - grab.x) / BO.stage.scale, y: (pt.y - grab.y) / BO.stage.scale };
        place();
      },
      drop: () => release(),
      cancel: () => release(),
    });
  }
  function release() {
    if (!F.is('held')) return;
    const over = BO.rooms.isOverBed?.(home.x + offset.x, home.y + offset.y - home.w * .5);
    if (over) return P.sleep();
    offset = { x: 0, y: 0 };
    F.go('idle'); place(); play('bounce'); sfx('boing');
  }

  const P = BO.pet = {
    el, fsm: F, play,
    get wet() { return wet; },
    get foam() { return foam.length; },
    render() {
      el.innerHTML = BO.petSVG(BO.state);
      this.syncLook(); this.syncFoam();
    },
    syncLook() {
      const e = BO.eco;
      const ill = BO.state.sick;
      el.dataset.mood = ill || Object.keys(BO.STATS).some(e.low) ? 'sad' : 'ok';
      el.dataset.sick = ill?.type || ''; el.classList.toggle('patched', !!ill?.done.cloth);
      el.style.setProperty('--dirt', BO.clamp((50 - BO.state.stats.hygiene) / 30, 0, .85));
      el.classList.toggle('is-wet', wet);
    },
    moveTo(pos, instant) {
      home = pos; offset = { x: 0, y: 0 };
      el.classList.toggle('jump', !!instant);
      place();
      if (instant) { void el.offsetWidth; el.classList.remove('jump'); }
    },
    reset() { F.force('idle'); offset = { x: 0, y: 0 }; combo = 0; el.dataset.anim = ''; this.hush(); },
    center: () => rectOf('.rig'),
    mouth: () => rectOf('.mouth-anchor'),
    hits(pt, pad = 0) {
      const r = el.getBoundingClientRect();
      return pt.x > r.left + r.width * .1 - pad && pt.x < r.right - r.width * .1 + pad && pt.y > r.top - pad && pt.y < r.bottom + pad;
    },
    look(pt) {                        // mắt nhìn theo con trỏ
      const c = pt ? this.mouth() : null;
      const a = c ? Math.atan2(pt.y - c.y, pt.x - c.x) : 0, d = c ? Math.min(3, Math.hypot(pt.x - c.x, pt.y - c.y) / 40) : 0;
      el.style.setProperty('--lx', Math.cos(a) * d + 'px');
      el.style.setProperty('--ly', Math.sin(a) * d + 'px');
    },

    say(text, ms = 2400) {
      const r = el.getBoundingClientRect();
      say.textContent = text;
      say.hidden = false;
      // Đủ chỗ thì đặt bên phải, không thì đặt phía trên đầu
      const half = say.offsetWidth / 2 + 10, side = r.right - r.width * .06 + half;
      const beside = side + half < innerWidth;
      say.style.left = (beside ? side : BO.clamp(r.left + r.width * .5, half, innerWidth - half)) + 'px';
      say.style.top = Math.max(60, beside ? r.top + r.height * .3 : r.top - say.offsetHeight * .6) + 'px';
      clearTimeout(sayTimer);
      sayTimer = setTimeout(() => this.hush(), ms);
    },
    hush() { clearTimeout(sayTimer); say.hidden = true; },

    /* ---------- Ăn ---------- */
    anticipate(on) { on ? F.go('open') : F.is('open') && F.go('idle'); },
    feed(food) {
      const s = BO.state.stats;
      if (F.is('eat', 'sleep', 'held')) return false;
      if (s.hunger >= 97 && !(food.heal && BO.state.sick)) { F.go('refuse'); sfx('no'); this.say(`${N} no căng bụng rồi!`); return false; }
      const D = BO.state.dishes;
      if (!D[food.id] || !F.go('eat')) return false;
      if (!--D[food.id]) delete D[food.id];
      // Cộng chỉ số ngay, nên đổi phòng giữa chừng cũng không mất món ăn
      const gains = ['hunger', 'fun', 'energy'].filter(k => food[k]).map(k => { BO.eco.stat(k, food[k]); return `+${food[k]} ${BO.STATS[k].name}`; });
      BO.eco.exp(10); BO.eco.quest('feed'); BO.rooms.refreshTray();
      const bite = document.createElement('div');
      bite.className = 'bite'; bite.innerHTML = BO.assets.html(food.id);
      el.append(bite);
      const chew = (i = 0) => {
        const m = this.mouth();
        if (i < 3) {
          bite.style.transform = `translate(-50%,-50%) scale(${1 - i * .28})`;
          sfx('chew'); BO.fx.burst('crumb', m.x, m.y, 4, { spread: 50, size: 14, gravity: 20, ms: 600 });
          return F.after(360, () => chew(i + 1));
        }
        bite.remove(); sfx('gulp');
        gains.forEach((g, j) => BO.fx.text(g, m.x + 40, m.y - 30 - j * 30, 'food'));
        BO.fx.burst('heart', m.x, m.y - 40, 4);
        F.go('happy', 'bounce'); BO.emit('fed', food);
        if (Math.random() < .5 && !BO.state.sick) this.say(BO.pick(['Ngon quá đi!', 'Măm măm!', 'Thêm miếng nữa nha?']));
      };
      chew();
      return true;
    },

    /* Đặt một món chăm sóc lên miệng, trán hoặc bụng trong ms mili giây rồi gọi then() */
    treat(id, spot, ms, then) {
      if (!F.go('care')) return false;
      const n = document.createElement('div');
      n.className = 'bite treat ' + spot; n.innerHTML = BO.assets.html(id); el.append(n); sfx('pop');
      F.after(ms, () => { F.go('happy', 'nod'); then(); });
      return true;
    },

    /* ---------- Tắm: xà phòng → vòi sen → khăn ---------- */
    syncFoam() {
      const g = el.querySelector('.foam');
      if (g) g.innerHTML = foam.map(f => `<g fill="#fff" stroke="#A9D0E6" stroke-width="2" transform="translate(${f.x} ${f.y})"><circle r="${f.r}"/><circle cx="${f.r}" cy="${f.r * .5}" r="${f.r * .7}"/><circle cx="${-f.r * .9}" cy="${f.r * .4}" r="${f.r * .6}"/></g>`).join('');
    },
    toLocal(pt) {
      const m = el.querySelector('.pet-svg').getScreenCTM();
      const p = new DOMPoint(pt.x, pt.y).matrixTransform(m.inverse());
      return { x: BO.clamp(p.x, 66, 234), y: BO.clamp(p.y, 70, 290) };
    },
    soap(pt) {
      if (!F.go('wash')) return;
      const p = this.toLocal(pt);
      sfx('rub'); BO.fx.burst('bubble', pt.x, pt.y, 2, { spread: 60, size: 22 });
      if (foam.length >= 14 || foam.some(f => Math.hypot(f.x - p.x, f.y - p.y) < 24)) return;
      foam.push({ ...p, r: 13 + Math.random() * 9 });
      BO.eco.stat('hygiene', 1); sfx('bubble'); this.syncFoam();
      if (foam.length === 8) this.say('Thơm quá! Xả nước cho mình nha');
    },
    shower(pt) {
      if (!F.go('wash')) return;
      sfx('water'); BO.fx.burst('drop', pt.x, pt.y + 30, 3, { spread: 34, size: 18, gravity: 70, ms: 600 });
      wet = true;
      const p = this.toLocal({ x: pt.x, y: pt.y + 40 }), n = foam.length;
      foam = foam.filter(f => Math.hypot(f.x - p.x, f.y - p.y) > 56);
      const gone = n - foam.length;
      if (gone) {
        washed += gone;
        BO.eco.stat('hygiene', gone * 4); this.syncFoam();
        const c = this.center();
        BO.fx.text(`+${gone * 4} Sạch sẽ`, c.x + 60, c.y - 40, 'wash');
        if (!foam.length) this.say('Lạnh lạnh… lau khô cho mình với!');
      }
      this.syncLook();
    },
    dry() {
      if (!wet) { this.say('Mình đang khô mà'); return; }
      if (foam.length) { this.say('Còn bọt kìa, xả nước đã!'); return; }
      const c = this.center();
      wet = false; sfx('coo');
      BO.eco.stat('hygiene', 10); BO.eco.exp(washed >= 6 ? 25 : 5);
      BO.fx.text('+10 Sạch sẽ', c.x, c.y - 60, 'wash'); BO.fx.burst('star', c.x, c.y - 40, 8);
      if (washed >= 6) BO.eco.quest('bath');
      washed = 0; this.syncLook();
      F.is('wash') && F.go('happy', 'nod');
      this.say('Sạch bong, thơm phức!');
    },
    endWash() { if (F.is('wash')) F.go('idle'); },

    /* ---------- Ngủ ---------- */
    sleep() {
      const rest = !!BO.state.sick;      // đang ốm thì lúc nào cũng nằm nghỉ được
      if (BO.state.stats.energy >= 98 && !rest) {
        if (F.is('held')) { offset = { x: 0, y: 0 }; F.go('idle'); place(); }
        F.go('refuse'); this.say('Mình chưa buồn ngủ đâu!'); return false;
      }
      if (!F.is('held', 'sleep') && !F.can('sleep')) return false;
      if (!F.go('sleep')) return false;
      this.moveTo(BO.rooms.bedPose()); sfx('yawn');
      BO.eco.quest('sleep', BO.rooms.dark ? 1 : 0);
      this.say(BO.rooms.dark ? 'Chúc ngủ ngon…' : 'Chói mắt quá, tắt đèn giùm mình nha');
      return true;
    },
    wake() {
      if (!F.is('sleep')) return;
      F.go('idle'); this.moveTo(BO.rooms.petPose()); play('bounce'); sfx('boing');
      this.say(BO.state.sick ? 'Mình dậy rồi, còn hơi mệt xíu' : BO.state.stats.energy > 80 ? 'Khoẻ re rồi!' : 'Ơ… sáng rồi hả?');
    },
    update(dt) {
      if (!F.is('sleep')) return;
      BO.eco.stat('energy', (BO.rooms.dark ? 3 : 1) * dt);
      if ((snoreT += dt) > 2.4) {
        snoreT = 0; sfx('snore');
        const m = this.mouth(); BO.fx.text('z Z', m.x + 50, m.y - 40, 'sleep');
      }
      if (BO.state.stats.energy >= 100 && !BO.state.sick) { BO.eco.exp(20); this.wake(); }
    },
  };
  el.addEventListener('pointerdown', onDown);
  el.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); BO.audio.unlock();
    touch('belly', P.center());
  });
})();
