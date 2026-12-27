/* Gacha hộp mù: chọn mở hộp, bộ sưu tập, tỉ lệ. Màn xé hộp nằm ở unbox.js.
   BO.eco.pull() quyết định và lưu kết quả trước khi hoạt cảnh chạy, nên tắt game giữa chừng không mất đồ. */
(() => {
  const A = id => BO.assets.html(id), sfx = n => BO.audio.sfx(n);
  const R = BO.RARITY, G = BO.GACHA;
  let tab = 'box';

  const card = (o, note = '', cls = '') => `<span class="pic">${BO.wearIcon(o.id)}</span><b>${o.name}</b><small class="tier">${R[o.rarity].name}</small>${note ? `<em class="${cls}">${note}</em>` : ''}`;
  const tint = o => `style="--t:${R[o.rarity].color}"`;
  const seg = () => `<div class="seg" role="group" aria-label="Chọn mục">${[['box', 'Mở hộp'], ['album', 'Bộ sưu tập'], ['rates', 'Tỉ lệ']].map(([id, name]) => `<button type="button" data-gtab="${id}" aria-pressed="${tab === id}">${name}</button>`).join('')}</div>`;

  const views = {
    box: () => {
      const c = BO.state.coin;
      return `<div class="pack"><img src="${BO.src('assets/box/pouch.webp')}" alt="" draggable="false"></div>
      <p class="center">Còn tối đa <b>${G.pity - BO.state.pity}</b> món nữa là chắc chắn có đồ Hiếm trở lên.</p>
      <p class="purse-line">${A('coin')}<b>${c.toLocaleString('vi-VN')}</b> xu</p>
      <div class="row">
        <button type="button" class="btn" data-pull="1" ${c < G.price ? 'disabled' : ''}>Mở ngay! ${A('coin')}${G.price}</button>
        <button type="button" class="btn" data-pull="5" ${c < G.five ? 'disabled' : ''}>Hộp 5 món ${A('coin')}${G.five}</button>
      </div>
      <div class="row tight">${c < G.price ? `<p>Còn thiếu ${G.price - c} xu để mở một hộp.</p>` : ''}<button type="button" class="btn plain" id="toMini">Chơi mini-game kiếm xu</button></div>`;
    },
    album: () => `<p class="center">Đã có <b>${BO.state.owned.length}/${BO.OUTFITS.length}</b> món. Chạm vào món đã có để mặc.</p>
      <div class="cards album">${BO.OUTFITS.map(o => BO.state.owned.includes(o.id)
        ? `<button type="button" class="card" data-wear="${o.id}" ${tint(o)}>${card(o, BO.state.worn[o.slot] === o.id ? 'Đang mặc' : '', 'new')}</button>`
        : `<div class="card locked" ${tint(o)}><span class="pic">${BO.wearIcon(o.id)}</span><b>Chưa có</b><small class="tier">${R[o.rarity].name}</small></div>`).join('')}</div>`,
    rates: () => `<table class="rates"><thead><tr><th>Độ hiếm</th><th>Tỉ lệ</th><th>Số món</th><th>Hoàn xu khi trùng</th></tr></thead><tbody>${Object.entries(R).map(([k, r]) =>
      `<tr><td><i style="background:${r.color}"></i>${r.name}</td><td>${r.rate}%</td><td>${BO.OUTFITS.filter(o => o.rarity === k).length}</td><td>${r.refund}</td></tr>`).join('')}</tbody></table>
      <p class="note">Mọi món cùng độ hiếm có cơ hội như nhau. Cứ ${G.pity} món liên tiếp chắc chắn có ít nhất một món Hiếm hoặc Huyền thoại. Hộp mù chỉ mở bằng xu kiếm trong game, không dùng tiền thật.</p>`,
  };

  function show(which = tab) {
    tab = which;
    BO.ui.sheet('Xé túi mù', seg() + views[tab](), root => {
      const on = (sel, fn) => root.querySelectorAll(sel).forEach(b => b.onclick = () => { BO.audio.unlock(); fn(b); });
      on('[data-gtab]', b => { sfx('click'); show(b.dataset.gtab); root.querySelector(`[data-gtab=${tab}]`).focus(); });
      on('[data-pull]', b => pull(+b.dataset.pull));
      on('#toMini', () => { BO.ui.closeSheet(); BO.game.startMini(); });
      on('[data-wear]', b => {
        const o = BO.OUTFITS.find(o => o.id === b.dataset.wear);
        BO.ui.closeSheet(); BO.rooms.go('dressup', true); BO.closet.reveal(o); BO.rooms.wear(o, true);
      });
    });
  }
  function pull(n) {
    const price = n === 5 ? G.five : G.price * n;
    if (!BO.eco.spend(price)) return;
    const got = Array.from({ length: n }, () => BO.eco.pull());
    BO.store.save(); BO.ui.closeSheet();
    BO.unbox.open(got, { price, again: () => pull(n) });
  }
  BO.gacha = { open: () => { sfx('click'); show('box'); } };
})();
