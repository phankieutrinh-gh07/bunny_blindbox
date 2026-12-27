/* Hướng dẫn cách chăm Bunny: tự hiện một lần trước khi vào game, xem lại ở màn hình chính hoặc trong Cài đặt.
   Muốn đổi lời thì sửa PAGES. Con số và tên bệnh, thuốc lấy từ config.js nên chỉnh gameplay là hướng dẫn tự đúng theo. */
(() => {
  const A = id => BO.assets.html(id), N = BO.NAME, C = BO.CONFIG, S = C.sick;
  const med = k => BO.MEDS.find(m => m.id === k.med);
  const list = a => a.length > 1 ? `${a.slice(0, -1).join(', ')} và ${a.at(-1)}` : a[0];

  const WORK = { check: () => 'đo nhiệt độ', med: k => `uống <b>${med(k).name}</b>`, cloth: () => 'chườm khăn mát', bag: () => 'chườm túi ấm', food: () => 'ăn cháo hoặc uống trà gừng', rest: () => `ngủ ${S.rest} giây` };
  const CAUSE = {
    cold: `Tắm xong để người ướt quá ${Math.round(6000 / S.wet)} giây, hoặc <b>Sạch sẽ</b> thấp lâu.`,
    fever: '<b>Năng lượng</b> thấp lâu vì thiếu ngủ.',
    tummy: '<b>No bụng</b> thấp lâu vì bị bỏ đói.',
  };
  const row = (icon, name, text) => `<li><span class="pic">${A(icon)}</span><div><strong>${name}</strong><small>${text}</small></div></li>`;
  const rows = a => `<ul class="recipes">${a.map(r => row(...r)).join('')}</ul>`;
  const ills = Object.entries(BO.SICK);

  const PAGES = [
    { title: `${N} cần gì?`, html: () => rows([
      ['i_hunger', 'No bụng', 'Vào Nhà bếp, đi chợ mua nguyên liệu, nấu món rồi kéo vào miệng.'],
      ['i_hygiene', 'Sạch sẽ', 'Vào Phòng tắm, dùng xà phòng, vòi sen rồi lau khô bằng khăn.'],
      ['i_energy', 'Năng lượng', 'Vào Phòng ngủ, kéo lên giường và tắt đèn cho mau khoẻ.'],
      ['i_fun', 'Vui vẻ', 'Vào Phòng chơi, chơi đồ chơi và mini-game, hoặc xoa đầu, cù bụng.'],
    ]) + `<p class="tipbox">Giữ cả bốn trên <b>${C.lowStat}%</b>. Phòng nào hiện dấu <b>!</b> là ${N} đang cần bạn ở đó.</p>` },

    { title: `Khi nào ${N} bị ốm?`, html: () => rows(ills.map(([id, k]) => [id === 'cold' ? 'can' : id === 'fever' ? 'i_energy' : 'i_hunger', k.name, `${CAUSE[id]}<br>Dấu hiệu: “${k.cry}”`]))
      + `<p class="tipbox">Một chỉ số dưới ${C.lowStat}% trong khoảng <b>${Math.round(100 / S.risk)} phút</b> là ốm. Dưới 10%, hoặc nhiều chỉ số cùng thấp, thì nhanh hơn nữa. Kém vui thì chỉ buồn chứ không ốm.</p>` },

    { title: 'Ốm thì chữa sao?', html: () => `<p>Bấm nút <b>Chăm sóc</b> ở góc trái, <b>đo nhiệt độ trước</b> để biết bệnh, rồi làm hết các việc:</p>`
      + rows(ills.map(([, k]) => [k.med, k.name, `${list(k.tasks.filter(t => t !== 'check').map(t => WORK[t](k)))}.`.replace(/^./, c => c.toUpperCase())]))
      + `<p class="tipbox">Mỗi liều thuốc ${BO.MEDS[0].price} xu. Cho sai thuốc thì ${N} không uống và bạn không mất xu. Hết xu thì thuốc được tặng.</p>` },

    { title: 'Mẹo nhỏ', html: () => rows([
      ['towel', 'Tắm xong lau khô ngay', 'Đây là cách dễ nhất để không bị cảm lạnh.'],
      ['porridge', 'Nấu sẵn một phần cháo', 'Món đã nấu cất được trong bếp, lúc ốm có ăn liền.'],
      ['pot', 'Tắt bếp đúng vùng xanh', 'Một lần nấu được tới 2 phần.'],
      ['coin', 'Hết xu thì chơi mini-game', 'Nhận thêm xu và đá quý ở Nhiệm vụ mỗi ngày.'],
      ['decor', 'Trang trí phòng ngủ', 'Đổi tường, giường, đèn bằng xu. Chạm để xem thử trước, đủ bộ thì được giảm giá.'],
      ['i_quest', 'Chăm kỹ trước khi thoát game', 'Tắt game rồi các chỉ số vẫn giảm chậm.'],
    ]) },
  ];

  BO.guide = {
    /* then: việc làm sau khi đóng hướng dẫn, dùng cho lần đầu vào game */
    open(then) {
      const sheet = document.getElementById('sheet'), body = document.getElementById('sheetBody'), last = PAGES.length - 1;
      BO.state.guided = true; BO.store.save();
      const show = i => BO.ui.sheet(PAGES[i].title, `<div class="guide">${PAGES[i].html()}</div>
        <div class="steps"><button type="button" class="btn plain" data-go="${i - 1}">${i ? 'Quay lại' : 'Bỏ qua'}</button>
          <span class="dots" role="img" aria-label="Trang ${i + 1} trên ${PAGES.length}">${PAGES.map((_, n) => `<i class="${n === i ? 'on' : ''}"></i>`).join('')}</span>
          <button type="button" class="btn" data-go="${i + 1}">${i < last ? 'Tiếp' : then ? 'Vào chơi' : 'Đã hiểu'}</button></div>`, root => {
        root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
          const to = +b.dataset.go;
          if (!PAGES[to]) return BO.ui.closeSheet();
          BO.audio.sfx('click'); show(to); body.scrollTop = 0; body.querySelector('.steps .btn:last-child').focus({ preventScroll: true });
        });
      });
      show(0);
      if (then) sheet.addEventListener('close', then, { once: true });
    },
  };
})();
