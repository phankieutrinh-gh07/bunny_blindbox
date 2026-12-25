/* Tủ đồ trong phòng Thay đồ: hàng ngăn, lưới món, màu tóc, mũi tên đổi nhanh, phối ngẫu nhiên.
   Luật mặc đồ (món nào cởi món nào) nằm ở BO.rooms.wear, ở đây chỉ chọn và vẽ. */
{
  const $ = id => document.getElementById(id), sfx = n => BO.audio.sfx(n);
  const cats = $('cats'), grid = $('grid'), swatches = $('swatches');
  const outfit = id => BO.OUTFITS.find(o => o.id === id);
  let cat = BO.CATS[0], back = 'bedroom';

  /* Icon ngăn tủ: hình một màu, ăn theo màu chữ của nút */
  const ICON = {
    hair: 'M12 46V27Q12 8 30 8Q48 8 48 27V46Q41 49 38 41V30Q30 30 24 21Q23 29 22 31V41Q19 49 12 46Z',
    top: 'M21 11Q30 18 39 11L53 19L47 31L41 28V49H19V28L13 31L7 19Z',
    bottom: 'M15 13H45L50 46Q43 50 34 47L30 28L26 47Q17 50 10 46Z',
    dress: 'M22 9Q30 18 38 9L43 14L38 26L50 48Q30 55 10 48L22 26L17 14Z',
    feet: 'M6 13H21V30Q23 35 32 37Q43 39 44 48H6ZM27 12H41V27Q43 32 51 34Q58 36 58 44H48Q46 34 33 33Q27 32 27 26Z',
    head: 'M10 40Q8 14 29 13Q48 13 48 37Q55 38 56 43Q42 48 30 45Q18 44 10 40Z',
    extra: 'M20 26Q20 9 30 9Q40 9 40 26H35.500Q35.500 14 30 14Q24.500 14 24.500 26ZM11 27H49L45 48Q30 52 15 48Z',
  };
  const glyph = d => `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="${d}" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>`;

  cats.innerHTML = BO.CATS.map(c => `<button type="button" data-cat="${c.id}" aria-label="${c.name}">${glyph(ICON[c.id])}</button>`).join('');
  swatches.innerHTML = Object.entries(BO.HAIR_COLORS).map(([id, c]) => `<button type="button" data-color="${id}" aria-label="Màu tóc ${c.name}" title="${c.name}" style="--c:${c.c[0]};--e:${c.c[2]}"></button>`).join('');

  const isHair = () => cat.id === 'hair';
  const owned = o => BO.state.owned.includes(o.id), worn = o => BO.state.worn[o.slot] === o.id;
  /* Món đã có xếp trước, món chưa có hiện bóng mờ phía sau */
  const list = () => BO.OUTFITS.filter(cat.of).sort((a, b) => owned(b) - owned(a));

  function tile(id, name, pic, { on = false, locked = false } = {}) {
    return `<button type="button" class="tile${on ? ' on' : ''}${locked ? ' locked' : ''}" data-id="${id}" ${locked ? '' : `aria-pressed="${on}"`} ${locked ? 'aria-label="Món chưa có, mở hộp mù để nhận"' : ''}>
      <span class="pic">${pic}</span><span class="nm">${name}</span>${locked ? BO.assets.html('i_lock', 'lock') : ''}</button>`;
  }
  function render() {
    const s = BO.state, top = grid.scrollTop, focus = grid.contains(document.activeElement) ? document.activeElement.dataset.id : null;
    cats.querySelectorAll('button').forEach(b => { const on = b.dataset.cat === cat.id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    swatches.hidden = !isHair();
    swatches.querySelectorAll('button').forEach(b => { const on = b.dataset.color === s.hairColor; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    grid.innerHTML = isHair()
      ? BO.HAIRS.map(h => tile(h.id, h.name, BO.doll.icon(h.id, s.hairColor), { on: s.hair === h.id })).join('')
      : list().map(o => owned(o) ? tile(o.id, o.name, BO.wearIcon(o.id), { on: worn(o) }) : tile(o.id, 'Chưa có', BO.wearIcon(o.id), { locked: true })).join('');
    grid.scrollTop = top;
    if (focus) grid.querySelector(`[data-id="${focus}"]`)?.focus({ preventScroll: true });
  }
  function pick(id) { cat = BO.CATS.find(c => c.id === id) || cat; grid.scrollTop = 0; render(); grid.scrollTop = 0; }

  function hair(id, color = BO.state.hairColor) {
    Object.assign(BO.state, { hair: id, hairColor: color });
    sfx('pop'); BO.pet.render(); BO.pet.fsm.go('happy', 'nod');
    const c = BO.pet.center(); BO.fx.burst('star', c.x, c.y - 60, 5);
    BO.store.save(); render();
  }
  /* Mũi tên hai bên nhân vật: đổi sang món trước hoặc sau trong ngăn đang mở */
  function step(dir) {
    const next = (a, i) => a[((i < 0 && dir < 0 ? 0 : i) + dir + a.length) % a.length];
    if (isHair()) return hair(next(BO.HAIRS, BO.HAIRS.findIndex(h => h.id === BO.state.hair)).id);
    const mine = list().filter(owned);
    if (!mine.length) { sfx('no'); return BO.ui.toast('Ngăn này chưa có món nào. Mở hộp mù để có đồ mới nhé!'); }
    const now = mine.findIndex(worn), to = next(mine, now);
    if (mine.length === 1 && now === 0) return BO.ui.toast('Ngăn này mới có một món thôi');
    if (now >= 0 && mine[now].slot !== to.slot) BO.state.worn[mine[now].slot] = null;       // ngăn phụ kiện gồm cả mặt lẫn tay
    BO.rooms.wear(to, true);
    grid.querySelector(`[data-id="${to.id}"]`)?.scrollIntoView({ block: 'nearest' });
  }
  function shuffle() {
    const s = BO.state, w = s.worn, have = f => BO.OUTFITS.filter(o => owned(o) && f(o));
    const one = (f, chance) => { const a = have(f); return a.length && Math.random() < chance ? BO.pick(a).id : null; };
    const full = one(o => o.slot === 'body' && o.full, .5);
    w.body = full || one(o => o.slot === 'body' && !o.full, 1) || one(o => o.slot === 'body', 1);
    w.top = outfit(w.body)?.full ? null : one(o => o.slot === 'top', 1);
    w.feet = one(o => o.slot === 'feet', 1); w.head = one(o => o.slot === 'head', .8);
    w.face = one(o => o.slot === 'face', .35); w.hand = one(o => o.slot === 'hand', .5);
    hair(BO.pick(BO.HAIRS.filter(h => h.id !== s.hair)).id, BO.pick(Object.keys(BO.HAIR_COLORS)));
    BO.pet.say(BO.pick(['Ta-da!', 'Phong cách mới nè!', 'Xinh hông?']), 1500);
  }

  const act = fn => e => { const b = e.target.closest('button'); if (b) { BO.audio.unlock(); fn(b); } };
  cats.onclick = act(b => { sfx('click'); pick(b.dataset.cat); });
  swatches.onclick = act(b => hair(BO.state.hair, b.dataset.color));
  grid.onclick = act(b => {
    if (isHair()) return hair(b.dataset.id);
    if (b.classList.contains('locked')) { sfx('no'); return BO.ui.toast('Món này đang ở trong hộp mù. Mở hộp để tìm nhé!'); }
    BO.rooms.wear(outfit(b.dataset.id));
  });
  $('prevItem').onclick = act(() => step(-1)); $('nextItem').onclick = act(() => step(1));
  $('mixBtn').onclick = act(shuffle); $('bagBtn').onclick = act(() => BO.gacha.open());
  $('doneBtn').onclick = act(() => { if (BO.decor.active) return BO.decor.close(); BO.rooms.go(back); BO.pet.say(BO.pick(['Lên đồ xong rồi!', 'Xinh quá đi!', 'Mình đi chơi thôi!']), 2000); });

  BO.closet = {
    render,
    /* Mở đúng ngăn chứa món vừa nhận */
    reveal(o) { pick(BO.CATS.find(c => c.of?.(o)).id); },
    from(room) { if (room && room !== 'dressup') back = room; },
  };
}
