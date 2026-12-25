/* Trang trí phòng: chọn ngăn, chạm một món để xem thử ngay trong phòng, ưng thì mua bằng xu.
   Bộ nội thất, chỗ đổi được và giá nằm ở BO.SETS, BO.DECOR (config.js). Luật mua nằm ở BO.eco.furnish.
   Hình của một món là <món gốc>_<bộ>, ví dụ lamp_moon; tường và sàn là màu trong style.css ([data-wall]). */
{
  const $ = id => document.getElementById(id), sfx = n => BO.audio.sfx(n);
  const app = $('app'), root = $('decor'), cats = $('dcats'), grid = $('dgrid'), bar = $('dbar');
  let active = false, slot = 'set', trial = {};      // trial = các món đang xem thử, chưa mua

  const room = () => BO.rooms.current, slots = () => BO.DECOR[room()] || {}, keys = () => Object.keys(slots());
  const used = () => BO.state.decor[room()], look = k => trial[k] || used()?.[k], has = (k, set) => BO.eco.hasDecor(room(), k, set);
  const slotOf = id => keys().find(k => slots()[k].art.includes(id));

  /* Icon ngăn, một màu, ăn theo màu chữ của nút */
  const ICON = {
    set: 'M30 7L56 30H49V52H11V30H4ZM24 52V36H36V52Z',
    wall: 'M10 8H50V43H10ZM10 47H50V53H10ZM30 37C14 28 17 15 24 15C28 15 30 19 30 21C30 19 32 15 36 15C43 15 46 28 30 37Z',
    bed: 'M6 12H13V28H54V49H47V42H13V49H6ZM17 17H34V25H17Z',
    window: 'M11 52V27Q11 7 30 7T49 27V52ZM17 46H27V33H17ZM33 46H43V33H33ZM17 27H27V14Q17 16 17 27ZM33 14V27H43Q43 16 33 14Z',
    rug: 'M30 16C47 16 58 22 58 30C58 38 47 44 30 44C13 44 2 38 2 30C2 22 13 16 30 16ZM30 22C18 22 9 25 9 30C9 35 18 38 30 38C42 38 51 35 51 30C51 25 42 22 30 22ZM30 26A9 4 0 1 1 29.900 26Z',
    lamp: 'M20 7H40L51 30H9ZM27 33H33V46H43V53H17V46H27Z',
    picture: 'M8 11H52V50H8ZM14 17V44H46V17ZM17 42L26 28L32 36L37 30L43 42ZM37 20A4 4 0 1 1 36.900 20Z',
    shelf: 'M4 36H56V43H50V51H43V43H17V51H10V43H4ZM12 14H20V34H12ZM22 9H31V34H22ZM42 15A9.500 9.500 0 1 1 41.900 15Z',
  };
  const glyph = d => `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="${d}" fill="currentColor" fill-rule="evenodd"/></svg>`;

  /* ---------- Hình trong ô: ảnh món đồ, mẫu tường, hoặc một góc phòng thu nhỏ ---------- */
  const art = (id, set) => BO.ART[`${id}_${set}`] ? `${id}_${set}` : id;
  const pic = (id, set) => BO.assets.pic(art(id, set), id);
  const mini = (set, body = '') => `<span class="mini"><span data-wall="${set}"><u></u>${body}</span></span>`;
  function thumb(k, set) {
    if (k === 'wall') return mini(set);
    if (k === 'set') return mini(set, keys().filter(s => s !== 'rug').flatMap(s => slots()[s].art).map(id => pic(id, set)).join(''));
    return slots()[k].art.length > 1 ? `<span class="pair">${slots()[k].art.map(id => pic(id, set)).join('')}</span>` : pic(slots()[k].art[0], set);
  }

  function render() {
    const focus = grid.contains(document.activeElement) ? document.activeElement.dataset.id : null;
    cats.innerHTML = ['set', ...keys()].map(k => { const name = k === 'set' ? 'Trọn bộ' : slots()[k].name, on = k === slot; return `<button type="button" class="${on ? 'on' : ''}" data-slot="${k}" aria-pressed="${on}" aria-label="${name}" title="${name}">${glyph(ICON[k])}</button>`; }).join('');
    const mine = slot === 'set' ? keys() : [slot];
    grid.innerHTML = Object.entries(BO.SETS).map(([set, s]) => {
      const on = mine.every(k => used()[k] === set && !trial[k]), test = mine.every(k => trial[k] === set), price = BO.eco.decorCost(room(), Object.fromEntries(mine.map(k => [k, set])), slot === 'set');
      const note = on ? 'Đang dùng' : price ? `${BO.assets.html('coin')}${price}` : 'Đã có';
      return `<button type="button" class="tile${on ? ' on' : ''}${test ? ' test' : ''}" data-id="${set}" aria-pressed="${on || test}"><span class="pic">${thumb(slot, set)}</span><span class="nm">${s.name}</span><span class="cost">${note}</span></button>`;
    }).join('');
    if (focus) grid.querySelector(`[data-id="${focus}"]`)?.focus({ preventScroll: true });
    drawBar();
  }
  function drawBar() {
    const list = Object.keys(trial).filter(k => !has(k, trial[k])), price = BO.eco.decorCost(room(), trial), lack = price - BO.state.coin;
    if (!list.length) { bar.innerHTML = `<p>${slot === 'set' ? 'Trọn bộ' : slots()[slot].name}: chạm một ô để xem thử ngay trong phòng</p>`; return; }
    const full = BO.eco.oneSet(room(), trial), one = list.length === 1, name = full && !one ? `Bộ ${BO.SETS[full].name}` : one ? BO.SETS[trial[list[0]]].name : `${list.length} món`;
    bar.innerHTML = `<p role="status"><b>${name}</b><small>${lack > 0 ? `Còn thiếu ${lack} xu` : full ? `Đủ bộ, giảm ${BO.CONFIG.setOff}%` : one ? slots()[list[0]].name : 'Đang xem thử'}</small></p>
      <button type="button" class="btn plain" data-do="drop">Bỏ thử</button>${lack > 0 ? '<button type="button" class="btn" data-do="earn">Kiếm xu</button>' : `<button type="button" class="btn" data-do="buy">Mua ${BO.assets.html('coin')}${price}</button>`}`;
  }
  const redraw = () => { BO.rooms.redress(); render(); };
  function tab(k) { slot = k; sfx('click'); render(); }

  function choose(set) {
    const mine = slot === 'set' ? keys() : [slot];
    if (mine.every(k => trial[k] === set)) { mine.forEach(k => delete trial[k]); sfx('click'); return redraw(); }      // chạm lần nữa thì thôi thử
    if (mine.every(k => has(k, set))) { mine.forEach(k => { delete trial[k]; used()[k] = set; }); BO.store.save(); }
    else mine.forEach(k => trial[k] = set);
    sfx('pop'); redraw();
  }
  function buy() {
    if (!BO.eco.furnish(room(), trial)) { sfx('no'); return drawBar(); }
    trial = {}; BO.store.save(); sfx('coin'); sfx('rare'); redraw();
    const c = BO.pet.center(); BO.eco.stat('fun', 10);
    BO.fx.burst('star', c.x, c.y - 60, 14, { spread: 190, size: 32, ms: 1200 }); BO.fx.text('+10 Vui', c.x, c.y - 90, 'fun');
    BO.pet.fsm.go('happy', 'bounce'); BO.pet.say(BO.pick(['Phòng mình xinh quá!', 'Mình thích lắm luôn!', 'Cảm ơn bạn nha!']), 2200);
  }

  function toggle(on) {
    active = on; trial = {}; slot = 'set';
    app.classList.toggle('studio', on); app.classList.toggle('decorating', on);
    root.hidden = !on; $('tray').hidden = on; $('doneBtn').hidden = !on;
    BO.rooms.redress(); if (on) render(); BO.stage.layout();
  }
  const act = fn => e => { const b = e.target.closest('button'); if (b) { BO.audio.unlock(); fn(b); } };
  cats.onclick = act(b => { tab(b.dataset.slot); cats.querySelector('.on').focus({ preventScroll: true }); });
  grid.onclick = act(b => choose(b.dataset.id));
  bar.onclick = act(b => ({ buy, drop() { trial = {}; sfx('click'); redraw(); }, earn: () => BO.game.startMini() })[b.dataset.do]());      // chơi xong quay lại vẫn còn món đang thử
  BO.on('wallet', () => { if (active) drawBar(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && active && $('settings').hidden && !BO.ui.busy() && BO.game.fsm.is('play')) BO.decor.close(); }, true);

  BO.decor = {
    get active() { return active; },
    get wall() { return look('wall'); },
    slotOf, tab,
    label: k => `Đổi ${slots()[k].name.toLowerCase()}`,
    skin: id => { const k = slotOf(id); return k ? art(id, look(k)) : id; },
    open() { if (!active && BO.DECOR[room()]) { sfx('whoosh'); BO.pet.hush(); toggle(true); } },
    close() { if (active) { sfx('click'); toggle(false); } },
  };
}
