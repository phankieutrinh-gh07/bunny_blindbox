/* Cho máy đời cũ (iPhone 7 chạy iOS 15): bù lệnh trình duyệt còn thiếu, và khi game bị kẹt thì hiện lỗi lên màn hình để người chơi chụp gửi.
   Nạp trước mọi file khác và chỉ viết bằng cú pháp cũ để máy nào cũng đọc được. Không gửi gì đi đâu. */
(function () {
  /* iOS 15 chưa có roundRect (khung bo góc), thiếu nó thì Xếp khối, Giao rau và Tiệm nail chỉ hiện mỗi cái nền */
  var P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (P && !P.roundRect) P.roundRect = function (x, y, w, h, r) {
    r = Math.max(0, Math.min(r || 0, w / 2, h / 2));
    this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
  };

  var KEY = 'bo-oi.playing', errs = [], last = '', times = 0, at = 0, early = false, loaded = false, box = null;
  function $(id) { return document.getElementById(id); }
  function ready() { return !!(window.BO && BO.game && BO.game.fsm.current !== 'boot'); }

  /* ---------- Ghi lỗi. Cùng một lỗi lặp liên tục nghĩa là màn đang chơi đã đứng ---------- */
  function note(text) {
    if (/ResizeObserver/.test(text)) return;
    var now = Date.now();
    times = text === last && now - at < 1000 ? times + 1 : 1; last = text; at = now;
    if (errs.indexOf(text) < 0 && errs.length < 5) errs.push(text);
    if (times === 40) show('Game đang bị đứng');
  }
  addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'SCRIPT') note('Không tải được ' + t.src.split('/').pop());
    else if (e.message) note(e.message + ' (' + String(e.filename).split('/').pop().slice(0, 40) + ':' + e.lineno + ')');
  }, true);
  addEventListener('unhandledrejection', function (e) { note(String(e.reason && e.reason.message || e.reason)); });

  /* ---------- Nút Chơi: bấm lúc game còn đang tải thì tải xong tự vào, bấm mà không vào được thì tự gỡ ---------- */
  addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#playBtn');
    if (!b) return;
    if (ready()) { mark(true); setTimeout(function () { unstick(false); }, 700); }
    else if (loaded) show('Game chưa mở được');
    else if (!early) { early = b.textContent; b.textContent = 'Đang mở…'; }
  }, true);
  function unstick(again) {
    var d = $('sheet'), r = d.getBoundingClientRect();
    if (!$('title').offsetHeight) return;                                                  // đã vào phòng
    if (d.open && r.height > 99 && r.top < innerHeight && r.bottom > 0) return;            // đang xem hướng dẫn
    if (again) return show('Bấm chơi mà chưa vào được');
    setTimeout(function () { unstick(true); }, 700);
    if (d.open) d.close(); else BO.game.fsm.go('play');
  }

  /* ---------- Máy hết bộ nhớ thì Safari tự tải lại trang, nhìn như bị đá về bìa: ghi dấu lúc đang chơi để lần mở sau biết ---------- */
  function mark(on) { try { if (on) sessionStorage.setItem(KEY, '1'); else sessionStorage.removeItem(KEY); } catch (e) { /* bị chặn lưu trữ */ } }
  var killed = false;
  try { killed = !!sessionStorage.getItem(KEY); } catch (e) { /* bị chặn lưu trữ */ }
  mark(false);
  addEventListener('pagehide', function () { mark(false); });
  document.addEventListener('visibilitychange', function () { mark(!document.hidden && ready() && BO.game.fsm.current !== 'menu'); });

  document.addEventListener('DOMContentLoaded', function () {
    var b = $('playBtn');
    loaded = true;
    if (early) b.textContent = early;
    if (!ready()) return show('Game chưa mở được');
    if (killed) { errs.push('Trang tự tải lại lúc đang chơi, có thể máy hết bộ nhớ'); show('Trang vừa tự tải lại'); }
    else if (early) b.click();
  });

  /* ---------- Bảng báo lỗi. Tự viết kiểu dáng ở đây vì có khi style.css cũng chưa tải được ---------- */
  function show(title) {
    if (box) return;
    var os = /OS (\d+[_\d]*) like Mac/.exec(navigator.userAgent), sw = navigator.serviceWorker, old = !window.HTMLDialogElement || !Object.hasOwn;
    var info = 'Máy: ' + (os ? 'iOS ' + os[1].replace(/_/g, '.') : navigator.userAgent.slice(0, 90)) + ', màn hình ' + innerWidth + 'x' + innerHeight
      + ', ở ' + (ready() ? BO.game.fsm.current + (BO.mini.running ? ' ' + BO.mini.id : '') : 'lúc khởi động') + ', bản lưu ' + (sw && sw.controller ? 'có' : 'không');
    var btn = 'min-height:46px;margin:12px 5px 0;padding:8px 20px;border:2px solid #97666E;border-radius:23px;font:inherit;font-weight:700;color:#5A343D;background:';
    box = document.createElement('div');
    box.id = 'trouble'; box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-label', title);
    box.style.cssText = 'position:fixed;left:12px;right:12px;top:50%;transform:translateY(-50%);z-index:99;max-width:460px;max-height:90%;overflow:auto;margin:0 auto;padding:18px;box-sizing:border-box;border:2px solid #97666E;border-radius:24px;background:#FFFBF0;color:#5A343D;font:600 16px/1.4 "Baloo 2",-apple-system,"Segoe UI",sans-serif;text-align:center';
    box.innerHTML = '<b style="font-size:20px"></b><p style="margin:6px 0"></p><pre style="margin:8px 0 0;padding:10px;border-radius:12px;background:#FDE7E9;font:13px/1.45 monospace;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text"></pre>'
      + '<button type="button" style="' + btn + '#FDBCC7">Tải lại bản mới</button><button type="button" style="' + btn + '#FFFBF0">Đóng</button>';
    box.children[0].textContent = title;
    box.children[1].textContent = old ? 'Máy này cần cập nhật iOS 15.4 trở lên: vào Cài đặt, Cài đặt chung, Cập nhật phần mềm.' : 'Bấm “Tải lại bản mới”. Vẫn bị thì chụp màn hình này gửi cho người làm game nhé. Đồ và xu của bạn không mất.';
    box.children[2].textContent = (errs.length ? errs.join('\n') : 'Không ghi được lỗi nào') + '\n' + info;
    box.children[3].onclick = renew;
    box.children[4].onclick = function () { box.parentNode.removeChild(box); box = null; times = 0; };
    [].forEach.call(document.querySelectorAll('dialog[open]'), function (d) { if (d.close) d.close(); });      // bảng đang mở sẽ che mất bảng này
    document.body.appendChild(box);
  }
  /* Bỏ bản lưu offline rồi tải lại từ mạng. Đồ và xu nằm chỗ khác nên không bị đụng tới */
  function renew() {
    var go = function () { location.reload(); };
    this.disabled = true; this.textContent = 'Đang tải…';
    if (!navigator.onLine || !window.caches || !navigator.serviceWorker) return go();
    setTimeout(go, 4000);
    navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); })
      .then(function () { return caches.keys(); })
      .then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('bo-oi-') === 0; }).map(function (k) { return caches.delete(k); })); })
      .then(go, go);
  }
})();
