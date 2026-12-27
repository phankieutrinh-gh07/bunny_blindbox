/* Cài như app: đăng ký service worker và nút "Cài lên máy" ở màn hình chính.
   Mở thẳng bằng file:// hoặc trong khung bị chặn thì phần này tự bỏ qua, game vẫn chạy. */
(() => {
  const btn = document.getElementById('installBtn');
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let ask = null;                      // sự kiện cài đặt mà Chrome và Edge gửi tới

  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; btn.hidden = false; });
  addEventListener('appinstalled', () => { ask = null; btn.hidden = true; BO.ui.toast('Đã cài Bunny Blind Bag lên máy'); });

  btn.onclick = async () => {
    if (!ask) {                        // iOS không có hộp thoại cài đặt, phải làm bằng tay
      BO.ui.sheet('Cài Bunny Blind Bag lên máy', '<p>Mở menu Chia sẻ của trình duyệt, chọn “Thêm vào Màn hình chính”, rồi bấm Thêm.</p>');
      return;
    }
    const e = ask; ask = null;         // mỗi sự kiện chỉ dùng được một lần
    btn.hidden = true;
    await e.prompt();
  };

  if (location.protocol.startsWith('http')) (async () => {
    try {
      await navigator.serviceWorker.register('sw.js');
      if (ios && !installed) btn.hidden = false;
    } catch (err) { console.info('Không bật được chế độ offline:', err.message); }
  })();
})();
