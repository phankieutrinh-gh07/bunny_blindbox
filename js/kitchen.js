/* Nhà bếp: chợ nguyên liệu, công thức và màn nấu ăn (bỏ nguyên liệu, khuấy nồi, tắt bếp đúng lúc).
   Nguyên liệu chỉ bị trừ khi nấu xong, nên thoát giữa chừng không mất gì. Món và giá nằm ở config.js. */
(() => {
  const A = id => BO.assets.html(id), sfx = n => BO.audio.sfx(n), N = BO.NAME;
  const root = document.getElementById('cook');
  const xu = n => `${A('coin')}${n}`;
  const effects = d => ['hunger', 'fun', 'energy'].filter(k => d[k]).map(k => `+${d[k]} ${BO.STATS[k].name}`).join(', ');
  const cost = list => list.reduce((n, id) => n + BO.GROCERY[id].price, 0);
  let tab = 'cook', msg = '', st = null, raf = 0;

  /* ---------- Bảng nấu ăn và chợ ---------- */
  const views = {
    cook() {
      const s = BO.state, need = !!s.sick && BO.SICK[s.sick.type].tasks.includes('food') && !s.sick.done.food;
      const list = [...BO.DISHES].sort((a, b) => need * (!!b.heal - !!a.heal) || BO.eco.missing(a).length - BO.eco.missing(b).length);      // đang ốm thì món dễ tiêu lên đầu, rồi tới món đủ đồ
      return `<ul class="recipes">${list.map(d => {
        const miss = BO.eco.missing(d), price = cost(miss);
        return `<li><span class="pic">${A(d.id)}</span><div><strong>${d.name}${s.dishes[d.id] ? ` <em>có ${s.dishes[d.id]} phần</em>` : ''}</strong><small>${effects(d)}${d.heal ? '. <b>Tốt cho người ốm</b>' : ''}</small>
          <span class="need">${d.need.map(id => `<i class="${miss.includes(id) ? 'no' : ''}" title="${BO.GROCERY[id].name}">${A(id)}<span class="sr">${BO.GROCERY[id].name}${miss.includes(id) ? ', còn thiếu' : ''}</span></i>`).join('')}</span></div>
          ${miss.length ? `<button type="button" class="btn plain" data-fill="${d.id}">Mua đủ ${xu(price)}</button>` : `<button type="button" class="btn" data-cook="${d.id}">Nấu</button>`}</li>`;
      }).join('')}</ul>`;
    },
    market: () => `<div class="stalls">${Object.entries(BO.GROCERY).map(([id, x]) =>
      `<button type="button" class="stall" data-buy="${id}"><span class="pic">${A(id)}</span><b>${x.name}</b><span class="rew">${xu(x.price)}</span><small>Đang có ${BO.state.pantry[id] || 0}</small></button>`).join('')}</div>`,
  };
  function show(which = tab, focus) {
    tab = which;
    const sheet = document.getElementById('sheetBody'), y = sheet.scrollTop;
    const seg = `<div class="seg" role="group" aria-label="Chọn mục">${[['cook', 'Nấu ăn'], ['market', 'Đi chợ']].map(([id, name]) => `<button type="button" data-ktab="${id}" aria-pressed="${tab === id}">${name}</button>`).join('')}</div>`;
    const poor = msg ? `<div class="row tight" role="status"><p>${msg}</p><button type="button" class="btn plain" id="kMini">Chơi mini-game kiếm xu</button></div>` : '';
    BO.ui.sheet(tab === 'market' ? 'Cửa hàng đi chợ' : 'Nhà bếp của ' + N, `${seg}<p class="purse-line">${A('coin')}<b>${BO.state.coin.toLocaleString('vi-VN')}</b> xu</p>${poor}${views[tab]()}`, body => {
      const on = (sel, fn) => body.querySelectorAll(sel).forEach(b => b.onclick = () => { BO.audio.unlock(); msg = ''; fn(b); });
      on('[data-ktab]', b => { sfx('click'); sheet.scrollTop = 0; show(b.dataset.ktab, `[data-ktab=${b.dataset.ktab}]`); });
      on('[data-buy]', b => { buy([b.dataset.buy]); show('market', `[data-buy=${b.dataset.buy}]`); });
      on('[data-fill]', b => { const d = BO.DISHES.find(d => d.id === b.dataset.fill), ok = buy(BO.eco.missing(d)); show('cook', `[data-${ok ? 'cook' : 'fill'}=${d.id}]`); });
      on('[data-cook]', b => start(BO.DISHES.find(d => d.id === b.dataset.cook)));
      on('#kMini', () => BO.game.startMini());
    }, tab === 'market' ? 'shop' : '');
    sheet.scrollTop = focus?.includes('ktab') ? 0 : y;
    if (focus) sheet.querySelector(focus)?.focus({ preventScroll: true });
  }
  function buy(ids) {
    const price = cost(ids);
    if (!BO.eco.buy(ids, price)) { sfx('no'); msg = `Còn thiếu ${price - BO.state.coin} xu.`; return false; }
    sfx('coin'); BO.store.save(); return true;
  }

  /* ---------- Màn nấu ăn ---------- */
  const el = sel => root.querySelector(sel);
  const step = text => { el('.cookStep').textContent = text; };
  function start(dish) {
    if (BO.eco.missing(dish).length) return show('cook');
    BO.ui.closeSheet(); BO.rooms.go('kitchen', true); BO.pet.reset();
    st = { dish, step: 'add', left: dish.need.length, stir: 0, spin: 0, last: null, t: 0, zone: 52 + Math.random() * 26 };
    root.innerHTML = `
      <div class="cookTop"><h2>${dish.name}</h2><button type="button" class="btn plain" data-quit>Thoát</button></div>
      <p class="cookStep" role="status"></p>
      <div class="bench"><div class="chef"></div><span class="toque">${A('chefhat')}</span><div class="table"></div>
        <span class="stove">${A('stove')}</span><span class="flames">${A('flame').repeat(3)}</span>
        <button type="button" class="pot" aria-label="Khuấy nồi">${A('pot')}<span class="soup"></span></button><span class="ladle">${A('ladle')}</span></div>
      <div class="cookDeck"></div>`;
    const s = BO.state; el('.chef').append(BO.petSprite({ ...s, worn: { ...s.worn, head: null, face: null, hand: null } }).img);      // bỏ mũ để đội mũ đầu bếp
    el('.cookDeck').innerHTML = `<div class="basketRow">${dish.need.map(id => `<button type="button" class="ingr" data-in="${id}">${A(id)}<span>${BO.GROCERY[id].name}</span></button>`).join('')}</div>`;
    root.querySelectorAll('[data-in]').forEach(b => b.onclick = () => toss(b));
    el('[data-quit]').onclick = close;
    el('.pot').onclick = e => { if (e.detail === 0) stir(.12); };      // bàn phím
    root.hidden = false; root.dataset.step = 'add';
    step('Chạm vào từng nguyên liệu để bỏ vào nồi'); sfx('whoosh'); el('.ingr').focus({ preventScroll: true });
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function toss(b) {
    if (b.disabled) return;
    b.disabled = true;
    const from = b.querySelector('img').getBoundingClientRect(), soup = el('.soup').getBoundingClientRect(), fly = document.createElement('div');
    fly.className = 'fly'; fly.innerHTML = A(b.dataset.in); fly.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px`;
    root.append(fly); sfx('pop'); b.classList.add('used');
    const dx = soup.left + soup.width / 2 - from.left - from.width / 2, dy = soup.top - from.top - from.height / 2;
    const land = () => {
      if (!fly.isConnected) return;
      fly.remove(); if (!st) return;
      const i = document.createElement('i'); i.innerHTML = A(b.dataset.in); el('.soup').append(i);
      sfx('bubble'); BO.fx.burst('drop', soup.left + soup.width / 2, soup.top + 6, 4, { spread: 50, size: 16, ms: 600 });
      if (!--st.left) { st.step = root.dataset.step = 'stir'; step('Giữ và khuấy vòng vòng trong nồi'); el('.cookDeck').innerHTML = '<span class="bar big"><i style="width:0"></i></span>'; el('.pot').focus({ preventScroll: true }); }
    };
    fly.animate([{ transform: 'none' }, { transform: `translate(${dx * .55}px,${dy - 90}px) rotate(160deg)`, offset: .55 }, { transform: `translate(${dx}px,${dy}px) scale(.6) rotate(300deg)` }], { duration: BO.reduced.matches ? 1 : 460, easing: 'ease-in' }).onfinish = land;
    setTimeout(land, 700);
  }
  function stir(n) {
    if (st?.step !== 'stir') return;
    const before = Math.floor(st.stir * 12);
    st.stir = Math.min(1, st.stir + n); st.spin += n * 26;
    el('.bar i').style.width = st.stir * 100 + '%';
    if (Math.floor(st.stir * 12) > before) { sfx(before % 2 ? 'bubble' : 'sizzle'); }
    if (st.stir < 1) return;
    st.step = root.dataset.step = 'heat'; st.t = 0; sfx('level');
    step('Tắt bếp khi kim vào vùng xanh để được 2 phần');
    el('.cookDeck').innerHTML = `<div class="heat" style="--z:${st.zone}%"><i></i></div><button type="button" class="btn big" data-off>Tắt bếp!</button>`;
    const off = el('[data-off]'); off.onclick = serve; off.focus({ preventScroll: true });
  }
  const needle = () => 50 - 48 * Math.cos(st.t * 2.1);
  function serve() {
    if (st?.step !== 'heat') return;
    const good = Math.abs(needle() - st.zone) <= 9, d = st.dish, n = good ? 2 : 1;
    if (!BO.eco.cook(d, n)) return close();
    st.step = root.dataset.step = 'done'; BO.store.save(); BO.rooms.refreshTray();
    sfx(good ? 'rare' : 'level'); step(good ? 'Hoàn hảo! Món này được tới 2 phần' : 'Chín rồi, thơm quá!');
    const c = el('.pot').getBoundingClientRect(); BO.fx.burst(good ? 'star' : 'heart', c.left + c.width / 2, c.top, good ? 14 : 7, { spread: 130, size: 30 });
    el('.cookDeck').innerHTML = `<p class="served"><span class="pic">${A(d.id)}</span><span><b>${n} phần ${d.name}</b><small>${effects(d)}</small></span></p>
      <div class="row tight"><button type="button" class="btn plain" data-more>Nấu tiếp</button><button type="button" class="btn" data-eat>Cho ${N} ăn</button></div>`;
    el('[data-more]').onclick = () => { close(); msg = ''; show('cook'); };
    el('[data-eat]').onclick = () => { close(); BO.pet.feed(d); };
    el('[data-eat]').focus({ preventScroll: true });
  }
  function close() { st = null; cancelAnimationFrame(raf); root.hidden = true; root.replaceChildren(); }
  function loop() {
    if (!st) return;
    raf = requestAnimationFrame(loop);
    st.t += Math.min(.05, (performance.now() - (st.at || performance.now())) / 1000); st.at = performance.now();
    const items = el('.soup').children, spin = st.spin + st.t * .4;
    for (let i = 0; i < items.length; i++) { const a = spin + i * 6.283 / st.dish.need.length; items[i].style.transform = `translate(-50%,-50%) translate(${Math.cos(a) * 95}%,${Math.sin(a) * 22}%) scale(${.92 + Math.sin(a) * .12})`; items[i].style.zIndex = Math.sin(a) > 0 ? 2 : 1; }
    if (st.step !== 'done') { const a = st.spin * 1.4; el('.ladle').style.transform = `translate(${Math.cos(a) * 60}%,${Math.sin(a) * 5}%) rotate(${Math.cos(a) * 10}deg)`; }
    if (st.step === 'heat') el('.heat i').style.left = needle() + '%';
  }
  root.addEventListener('pointerdown', e => { if (st?.step === 'stir' && e.target.closest('.bench')) { e.preventDefault(); st.last = { x: e.clientX, y: e.clientY, id: e.pointerId }; } });
  root.addEventListener('pointermove', e => {
    if (!st?.last || st.last.id !== e.pointerId) return;
    const d = Math.hypot(e.clientX - st.last.x, e.clientY - st.last.y); st.last.x = e.clientX; st.last.y = e.clientY;
    stir(d / (el('.bench')?.offsetWidth || 300) / 5.5);
  });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (st) st.last = null; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && st) close(); });

  BO.kitchen = {
    get active() { return !!st; },
    open(which = 'cook') { sfx('click'); msg = ''; tab = which; show(which); document.getElementById('sheetBody').scrollTop = 0; },
    close, start,
    tray: () => [
      { id: 'cook', name: 'Nấu ăn', tap: () => BO.kitchen.open('cook') },
      { id: 'market', name: 'Đi chợ', tap: () => BO.kitchen.open('market') },
      ...BO.kitchen.dishes(),
    ],
    dishes: only => BO.DISHES.filter(d => BO.state.dishes[d.id] && (!only || d.heal)).map(d => ({ id: d.id, name: d.name, count: BO.state.dishes[d.id], food: d })),
  };
})();
