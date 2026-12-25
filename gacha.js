/* Gacha túi mù: mở túi, bộ sưu tập, tỉ lệ.
   BO.eco.pull() quyết định và lưu kết quả trước, phần ở đây chỉ diễn lại cho người chơi xem. */
{
  const A = id => BO.assets.html(id), sfx = n => BO.audio.sfx(n);
  const R = BO.RARITY, G = BO.GACHA, bag = BO.SPRITES.bag, sheet = document.getElementById('sheet');
  let tab = 'bag', timer = 0, pending = null;

  const card = (o, note = '', cls = '') => `<span class="pic">${BO.wearIcon(o.id)}</span><b>${o.name}</b><small class="tier">${R[o.rarity].name}</small>${note ? `<em class="${cls}">${note}</em>` : ''}`;
  const tint = o => `style="--t:${R[o.rarity].color}"`;
  const bagImg = '<img src="' + bag.src + '" width="' + bag.w + '" height="' + bag.h + '" alt="" draggable="false">';
  const seg = () => `<div class="seg" role="group" aria-label="Chọn mục">${[['bag', 'Mở túi'], ['album', 'Bộ sưu tập'], ['rates', 'Tỉ lệ']].map(([id, name]) => `<button type="button" data-gtab="${id}" aria-pressed="${tab === id}">${name}</button>`).join('')}</div>`;
  const count = () => `${BO.state.owned.length}/${BO.OUTFITS.length}`;

  /* Hai nút mở túi, dùng cả ở màn chính lẫn sau khi xem kết quả */
  const pullButtons = () => {
    const c = BO.state.coin;
    return `<p class="purse-line">${A('coin')}<b>${c.toLocaleString('vi-VN')}</b> xu</p>
      <div class="row">
        <button type="button" class="btn" data-pull="1" ${c < G.price ? 'disabled' : ''}>Mở 1 túi ${A('coin')}${G.price}</button>
        <button type="button" class="btn" data-pull="5" ${c < G.five ? 'disabled' : ''}>Mở 5 túi ${A('coin')}${G.five}</button>
      </div>
      <div class="row tight">${c < G.price ? `<p>Còn thiếu ${G.price - c} xu để mở một túi.</p>` : ''}<button type="button" class="btn plain" id="toMini">Chơi Hứng kẹo kiếm xu</button></div>`;
  };
  const views = {
    bag: () => `<div class="bagbox">${bagImg}</div>
      <p class="center">Còn tối đa <b>${G.pity - BO.state.pity}</b> túi nữa là chắc chắn có đồ Hiếm trở lên.</p>${pullButtons()}`,
    album: () => `<p class="center">Đã có <b>${count()}</b> món. Chạm vào món đã có để mặc.</p>
      <div class="cards album">${BO.OUTFITS.map(o => BO.state.owned.includes(o.id)
        ? `<button type="button" class="card" data-wear="${o.id}" ${tint(o)}>${card(o, BO.state.worn[o.slot] === o.id ? 'Đang mặc' : '', 'new')}</button>`
        : `<div class="card locked" ${tint(o)}><span class="pic">${BO.wearIcon(o.id)}</span><b>Chưa có</b><small class="tier">${R[o.rarity].name}</small></div>`).join('')}</div>`,
    rates: () => `<table class="rates"><thead><tr><th>Độ hiếm</th><th>Tỉ lệ</th><th>Số món</th><th>Hoàn xu khi trùng</th></tr></thead><tbody>${Object.entries(R).map(([k, r]) =>
      `<tr><td><i style="background:${r.color}"></i>${r.name}</td><td>${r.rate}%</td><td>${BO.OUTFITS.filter(o => o.rarity === k).length}</td><td>${r.refund}</td></tr>`).join('')}</tbody></table>
      <p class="note">Mọi món cùng độ hiếm có cơ hội như nhau. Mở ${G.pity} túi liên tiếp chắc chắn có ít nhất một món Hiếm hoặc Huyền thoại. Túi mù chỉ mở bằng xu kiếm trong game, không dùng tiền thật.</p>`,
  };

  function show(which = tab) {
    tab = which;
    BO.ui.sheet('Túi mù Bunny', seg() + views[tab](), bind);
  }
  function bind(root) {
    const on = (sel, fn) => root.querySelectorAll(sel).forEach(b => b.onclick = () => { BO.audio.unlock(); fn(b); });
    on('[data-gtab]', b => { sfx('click'); show(b.dataset.gtab); root.querySelector(`[data-gtab=${tab}]`).focus(); });
    on('[data-pull]', b => pull(+b.dataset.pull));
    on('#toMini', () => { BO.ui.closeSheet(); BO.game.startMini(); });
    on('[data-wear]', b => {
      BO.ui.closeSheet(); BO.rooms.go('dressup', true);
      BO.rooms.wear(BO.OUTFITS.find(o => o.id === b.dataset.wear), true);
    });
    on('#again', () => show('bag'));
  }

  function pull(n) {
    if (pending || !BO.eco.spend(n === 5 ? G.five : G.price * n)) return;
    pending = Array.from({ length: n }, () => BO.eco.pull());
    BO.store.save();
    BO.ui.sheet('Túi mù Bunny', `<button type="button" class="bagbox shaking" id="tear" aria-label="Xé túi">${bagImg}</button><p class="center">Chạm để xé túi!</p>`, root => { root.querySelector('#tear').onclick = reveal; });
    document.getElementById('tear').focus();
    sfx('rustle');
    timer = setTimeout(reveal, BO.reduced.matches ? 300 : 1500);
  }
  function reveal() {
    clearTimeout(timer);
    const got = pending;
    if (!got) return;
    pending = null;
    const best = got.some(g => g.tier === 'rare' || g.tier === 'legendary'), one = got.length === 1;
    sfx('tear'); setTimeout(() => sfx(best ? 'rare' : 'coin'), 260);
    const fresh = got.filter(g => !g.dup).length, back = got.reduce((s, g) => s + g.refund, 0);
    BO.ui.sheet(one ? (got[0].dup ? 'Trùng món cũ rồi' : 'Có đồ mới!') : 'Năm túi có gì nào?', `
      <div class="cards ${one ? 'one' : 'five'}" role="status">${got.map((g, i) =>
        `<button type="button" class="card pop ${g.tier}" data-wear="${g.item.id}" ${tint(g.item).replace('"', `"--i:${i};`)} aria-label="${g.item.name}, ${R[g.tier].name}, ${g.dup ? `trùng, hoàn ${g.refund} xu` : 'món mới'}. Nhấn để mặc">${card(g.item, g.dup ? `Trùng, +${g.refund} xu` : 'Mới!', g.dup ? 'dup' : 'new')}</button>`).join('')}</div>
      <p class="center">${one ? '' : `${fresh} món mới${back ? `, hoàn ${back} xu` : ''}. `}Chạm vào món đồ để mặc ngay.</p>
      ${pullButtons()}<div class="row tight"><button type="button" class="link" id="again">Xem bộ túi</button></div>`, bind);
    sheet.querySelector('.card').focus({ preventScroll: true });
    BO.rooms.refreshTray();
  }
  /* Đóng hộp khi túi còn đang rung: đồ đã được lưu, chỉ cần báo lại */
  sheet.addEventListener('close', () => {
    clearTimeout(timer);
    if (!pending) return;
    BO.ui.toast(`Đã cất vào tủ: ${pending.map(g => g.item.name).join(', ')}`);
    pending = null; BO.rooms.refreshTray();
  });

  BO.gacha = { open: () => { sfx('click'); show('bag'); } };
}
