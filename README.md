# Bunny Blind Bag

<img src="logo/bunny-blind-bag.svg" width="420" alt="Logo Bunny Blind Bag">

Game nuôi thú ảo 2D chạy trên trình duyệt. HTML, CSS và JavaScript thuần, không cần build, không cần thư viện.

Có 5 mini-game kiếm xu (Hứng kẹo, Bắn gà không gian, Xếp khối kẹo, Bunny giao rau, Tiệm nail của Bunny), chợ và bếp để tự nấu 10 món ăn, 3 loại bệnh cần thuốc và chăm sóc, hộp mù quần áo, trang trí phòng ngủ với 4 bộ nội thất.

Toàn bộ hình theo kiểu 2D phẳng. Nhân vật dựng theo hình gốc chưa có tóc và quần áo (`tools/src/nhan-vat-goc.png`), có 11 kiểu tóc và 10 màu tóc đổi tự do. Có 54 món quần áo và phụ kiện, 26 món cắt từ tranh bạn vẽ, riêng áo thun thỏ (`tee.webp`) là hình bạn vẽ và chép thẳng vào. Phòng ốc, nhạc và hiệu ứng âm thanh làm riêng cho game này.

## Chạy game

Mở `Bunny-Blind-Bag.html` là chơi được, một file duy nhất, chép đi đâu cũng chạy. Sửa code xong thì chạy `tools\dong-goi.ps1` để gói lại file này.

Bản nhiều file: mở `index.html`. Để cài như app và chơi offline thì chạy qua localhost. Lệnh này dùng PowerShell có sẵn trên Windows, không cần cài gì thêm:

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```

Trình duyệt sẽ mở http://localhost:8124. Muốn đổi cổng thì thêm `-Port 8130`.

## Cài như app

1. Chạy lệnh trên, mở game bằng Chrome hoặc Edge.
2. Ở màn hình chính, bấm **Cài lên máy**.
3. Sau đó mở Bunny Blind Bag từ Start menu. Không cần chạy máy chủ nữa, không cần mạng.

Muốn cài trên điện thoại thì đưa thư mục này lên một nơi lưu trữ web có HTTPS (service worker chỉ chạy trên HTTPS hoặc localhost). Trên iPhone, nút **Cài lên máy** sẽ hướng dẫn thêm vào Màn hình chính.

- Có mạng thì game lấy bản mới nhất. Mất mạng hoặc chờ quá 3 giây thì dùng bản đã lưu. Sửa code xong chỉ cần tải lại trang.
- Thêm file mới vào game thì thêm tên vào `FILES` trong `sw.js`. Ảnh có tên trong `BO.IMAGES` được lưu tự động.
- Tiến trình chơi gắn với địa chỉ web: đổi cổng hoặc đổi tên miền là bắt đầu lại từ đầu.

## Đưa lên GitHub và Vercel

Game là web tĩnh, không có bước build. Riêng phần tài khoản có một máy chủ nhỏ trong `api/`.

1. **GitHub**: mở GitHub Desktop, chọn File > Add local repository, chọn thư mục này, bấm "create a repository", rồi **Publish repository**. Giữ dấu chọn **Keep this code private** nếu không muốn người khác xem code và tranh gốc trong `tools/src`.
2. **Vercel**: Add New > Project, chọn repository vừa tạo. Framework Preset để **Other**, Build Command để trống, bấm **Deploy**.
3. Game đang ở https://bunnyblindbox.vercel.app. Đổi sang địa chỉ khác thì sửa dòng `og:image` trong `index.html` để ảnh hiện khi gửi link.

Các thư mục `css`, `js`, `assets`, `fonts`, `icons` phải giữ nguyên trên GitHub. Nếu mọi file nằm chung ở gốc thì web chỉ hiện chữ, không có hình.

Lần sau sửa game: trong GitHub Desktop bấm **Commit** rồi **Push**, Vercel tự cập nhật.

`.vercelignore` liệt kê những thứ không đưa lên web (`tools`, `logo`, bản một file). `.gitignore` bỏ `Bunny-Blind-Bag.html` khỏi GitHub vì gói lại lúc nào cũng được. Trên Vercel tên file phân biệt chữ hoa, chữ thường.

## Tài khoản (chưa mở cho người chơi)

Người chơi đặt tên và mật khẩu, không cần email hay số điện thoại. Quên mật khẩu thì dùng mã khôi phục. Bản lưu trong máy vẫn là chính nên mất mạng vẫn chơi được. Hai máy cùng có xu, đồ mới khác nhau thì game hỏi chọn bản nào, bản kia được cất 30 ngày.

- `js/account.js` là phần trong game. Chưa có máy chủ tài khoản thì nó không hiện nút nào.
- `api/index.py` là máy chủ. Trên web, Vercel chạy file này và dữ liệu nằm ở Turso. `vercel.json` đặt nơi chạy ở Tokyo.
- `tools/tai-khoan.py` chạy cùng máy chủ đó trên máy này để thử.

**Chạy thử**: bấm đúp `tools\thu-tai-khoan.cmd` rồi mở http://localhost:8140 ở hai trình duyệt khác nhau, coi như hai máy. Cần Python 3 (máy này đã có). Đóng cửa sổ đen là dừng. Tài khoản thử nằm trong `tools/du-lieu-thu/`, không lên GitHub, xoá thư mục đó là xoá sạch.

**Mở trên web**:

1. Trên Vercel, mở project của game, vào **Storage**, tạo kho **Turso Cloud** gói miễn phí, chọn vùng Tokyo nếu có.
2. Nối kho với project, chỉ chọn môi trường **Production**. Vercel tự thêm `TURSO_DATABASE_URL` và `TURSO_AUTH_TOKEN`. Đừng chép hai giá trị này vào code hay gửi cho ai.
3. Deploy lại. Các bảng dữ liệu tự tạo ở lần gọi đầu, nút **Đăng nhập** tự hiện.

**Đóng lại**: gỡ hai biến đó rồi Deploy lại. Người chơi vẫn chơi bằng bản lưu trong máy.

Trước khi mở, hỏi rõ thủ tục pháp lý: Nghị định 147/2024/NĐ-CP có quy định riêng cho game có máy chủ và tài khoản.

## Logo

Có hai bản, đều nền trong suốt: `logo/bunny-blind-bag.png` là bản đủ, dùng ở màn hình chính và ảnh chia sẻ `icons/share.jpg`; `logo/bunny-blind-bag-chu.png` là bản chỉ có chữ, in lên hộp mù và túi mù vì chỗ đó nhỏ. Logo cũ còn giữ ở `logo/logo-cu.svg`.

Đổi logo khác: chép đè hai file trên cùng tên, chạy `tools\bake.ps1`, mở http://localhost:8130/tools/bake.html rồi gọi `Bake.logo(true)`, `Bake.box(true)`, `Bake.share(true)` trong Console.

## Kiến trúc thư mục

```
index.html          Khung giao diện, thứ tự nạp script
css/style.css       Bảng màu, bố cục, animation của rig, đáp ứng màn hình
js/config.js        Số liệu cân bằng: chỉ số, nguyên liệu, món ăn, bệnh, thuốc, trang phục, nhiệm vụ, vùng chạm
js/core.js          Event bus, lớp FSM, lưu/đọc save, kinh tế (không đụng DOM)
js/sounds.js        Chỗ ghi tên file nhạc và tiếng của bạn
js/news.js          Tin cập nhật game, sửa mỗi lần ra bản mới
js/audio.js         Bộ phát nhạc, 3 bài và các tiếng có sẵn tổng hợp bằng Web Audio
js/art-data.js      Vị trí, kích thước và danh sách ảnh (do tools/bake.js sinh ra)
js/doll.js          Hình vector của Bunny: cơ thể, khuôn mặt, 11 kiểu tóc
js/art.js           Ghép cơ thể, tóc và quần áo thành Bunny; hình đồ vật, icon
js/stage.js         Scale thế giới, hạt và chữ bay, kéo-thả
js/pet.js           State machine của Bunny, vùng chạm, ăn, tắm, ngủ
js/rooms.js         Dữ liệu 5 phòng, khay đồ, luật mặc đồ, vật lý quả bóng
js/closet.js        Tủ đồ: hàng ngăn, lưới món, màu tóc, mũi tên, phối ngẫu nhiên
js/decor.js         Trang trí phòng: xem thử nội thất, mua bằng xu
js/minigame.js      Khung chung của mini-game (điểm, tạm dừng, thưởng, chọn game) và game Hứng kẹo
js/game-hens.js     Mini-game Bắn gà không gian
js/game-blocks.js   Mini-game Xếp khối kẹo
js/game-race.js     Mini-game Bunny giao rau (lái xe né chướng ngại vật)
js/game-nail.js     Mini-game Tiệm nail của Bunny (đón khách, làm móng theo mẫu)
js/kitchen.js       Đi chợ, công thức và màn nấu ăn
js/care.js          Bệnh, tủ thuốc và việc chăm sóc
js/guide.js         Hướng dẫn 4 trang trước khi vào game
js/notice.js        Chuông và bảng Thông báo: thanh trạng thái của Bunny, tin mới, cập nhật
js/ui.js            HUD, khung mây có ruy băng, Cài đặt, nhiệm vụ, kiếm xu
js/unbox.js         Màn khui hộp: xé dải giấy, bật nắp, xé túi
css/unbox.css       Hộp giấy và màn khui hộp
js/gacha.js         Hộp mù: chọn hộp, bộ sưu tập, tỉ lệ
assets/             Ảnh .webp: wear (quần áo), art (đồ vật, icon), box, ui. gui là khung mây, nút tai thỏ, mái hiên (.svg). Nhạc của bạn: sound
tools/              Xưởng xuất hình và script gói một file, game không cần tới khi chạy
js/main.js          State machine cấp game và vòng lặp chính
js/pwa.js           Đăng ký service worker, nút Cài lên máy
js/account.js       Tài khoản: đăng nhập, giữ cho mọi máy cùng một bản lưu
api/index.py        Máy chủ tài khoản, chạy trên Vercel
js/compat.js        Bù lệnh còn thiếu cho iOS 15 (iPhone 7), hiện bảng báo lỗi khi game bị kẹt
sw.js               Service worker: lưu file để chơi offline
manifest.json       Tên, icon, màu khi cài như app
icons/              Icon app, dựng từ hình Bunny, và ảnh hiện khi gửi link (share.jpg)
logo/               Logo gốc: SVG và PNG lớn
fonts/              Baloo 2 (tiếng Việt và latin), giấy phép SIL OFL
serve.ps1           Máy chủ localhost cho Windows
```

Mỗi file trong `js/` bọc trong `(() => { ... })();`. Đừng bọc bằng ngoặc `{ }` trần: Safari trên iPhone chưa cập nhật (trước cuối năm 2023) sẽ báo `Can't find variable` và game đứng ở màn hình bìa.

## State machine

Có hai máy trạng thái độc lập, dùng chung lớp `BO.FSM`.

**Game**

| State | Đi tới | Ghi chú |
|---|---|---|
| `boot` | `menu` | Đọc save, dựng rig |
| `menu` | `play` | Nút Back trong Cài đặt quay về đây |
| `play` | `menu`, `mini` | Chỉ số chỉ giảm ở state này |
| `mini` | `play` | Vòng lặp riêng cho mini-game |

**Bunny**

| State | Đi tới | Khi nào |
|---|---|---|
| `idle` | mọi state khác | Mặc định |
| `happy` | gần như mọi state | Chạm, chơi đồ chơi, thay đồ |
| `open` | `idle`, `eat`, `refuse` | Đồ ăn lại gần miệng |
| `eat` | `idle`, `happy` | Nhai 3 miếng |
| `care` | `idle`, `happy` | Đang đo nhiệt độ, uống thuốc, chườm |
| `refuse` | `idle`, `open` | No bụng, chưa buồn ngủ, sai thuốc |
| `wash` | `idle`, `happy` | Đang chà hoặc xả nước |
| `sleep` | `idle` | Hồi 3 năng lượng/giây khi tắt đèn, 1 khi bật đèn |
| `held` | `idle`, `sleep` | Đang bị nhấc lên |

`go()` từ chối bước chuyển không có trong bảng. Timer đăng ký bằng `after()` tự huỷ khi rời state.

"Buồn" không phải là state mà là `data-mood`, vì Bunny có thể vừa buồn vừa ăn hoặc ngủ. "Ốm" cũng vậy, là `data-sick`.

## Nấu ăn và bệnh

- Giá nguyên liệu ở `BO.GROCERY`, công thức ở `BO.DISHES`. Thêm món mới: thêm một dòng công thức và một hình 100x100 cùng tên trong `tools/art-src.js`.
- Tắt bếp khi kim ở vùng xanh thì được 2 phần. Thoát giữa chừng không mất nguyên liệu.
- Nguy cơ bệnh tăng khi No bụng, Sạch sẽ hoặc Năng lượng dưới 25%, và khi tắm xong không lau khô. Đủ 100 điểm là ốm. Các con số nằm ở `BO.CONFIG.sick`.
- Mỗi bệnh có 4 việc phải làm (`BO.SICK[...].tasks`), làm hết là khỏi. Hết xu thì thuốc được tặng, nên không bao giờ bị kẹt.

## Trang trí phòng

Hiện có phòng ngủ: 7 chỗ đổi được (tường và sàn, giường, cửa sổ, thảm, đèn, tranh, kệ) và 4 bộ, bộ Thỏ hồng có sẵn.

- **Giá** từng chỗ nằm ở `BO.DECOR` trong `js/config.js`. Mua cho đủ bộ được giảm `BO.CONFIG.setOff` phần trăm, chỉ tính những món chưa có.
- **Thêm bộ mới**: thêm một dòng vào `BO.SETS`, thêm màu tường và sàn `[data-wall=<bộ>]` trong `css/style.css`, thêm hình `<món>_<bộ>` cùng kích thước món gốc (ví dụ `lamp_moon`) trong `tools/art-decor.js`. Xuất hình bằng `Bake.only(['lamp_moon'])` ở trang xưởng hình.
- **Mở thêm phòng**: thêm phòng đó vào `BO.DECOR` và một nút Trang trí vào khay của phòng trong `js/rooms.js`.

## Nhạc và tiếng của bạn

1. Chép file nhạc vào `assets/sound/` (.mp3, .m4a, .wav, .ogg).
2. Mở `js/sounds.js`, ghi tên file vào `music` (nhạc nền), `at` (nhạc riêng từng phòng, từng game) hoặc `sfx` (tiếng động).
3. Tải lại trang. Muốn có bản một file thì chạy lại `tools\dong-goi.ps1`, nhạc được nhúng luôn vào trong.

Thiếu file hoặc ghi sai tên thì game báo trên màn hình và phát nhạc có sẵn.

## Thông báo và tin cập nhật

- **Ra bản mới**: mở `js/news.js`, chép một khối `{ ... }` lên đầu danh sách, sửa ngày, tên bản và các dòng nội dung. Người đang chơi sẽ thấy chuông có số đỏ, bảng **Cập nhật** tự mở một lần. Mỗi bản phải có tên khác nhau.
- **Tin về Bunny**: lời, icon và nút của từng loại tin nằm ở `KIND` trong `js/notice.js`. Mức báo chỉ số thấp là `lowStat` trong `js/config.js`.
- Thông báo chỉ hiện khi đang mở game, chưa có thông báo đẩy về điện thoại.

## Khung và nút giao diện

Hình khung nằm ở `assets/gui/`, là file SVG nên phóng to không vỡ. Muốn thay thì vẽ đè cùng tên và cùng khuôn: `cloud.svg` (bảng) cắt viền 40 40 44 40, `pill.svg` (nhãn) cắt viền 21 21 24 21, phần giữa tự kéo dài. Màu giao diện nằm ở `:root` đầu file `css/style.css`. Icon trên nút vẽ trong `tools/art-gui.js`.

## Hướng dẫn trong game

Lời nằm ở `PAGES` trong `js/guide.js`. Con số, tên bệnh và tên thuốc lấy từ `js/config.js`. Bảng tự hiện một lần trước khi vào game, mở lại bằng **Cách chơi** hoặc trong Cài đặt.

## Thêm mini-game

Tạo một file gọi `BO.mini.add({ id, name, icon, tip, about, coin, start, update })`, thêm vào `index.html`, `sw.js` và danh sách kỷ lục trong `sanitize()` của `js/core.js`. Game tự hiện trong máy chọn game.

Bunny giao rau: loại chướng ngại vật nằm ở `BUMPS`, tốc độ ở `speed()`, cách xếp hàng ở `row()` trong `js/game-race.js`. Muốn đổi hình xe thì vẽ `car` trong `tools/art-src.js` theo cùng khuôn 180x120, giữ chỗ ngồi và tâm bánh xe như ghi chú ở đó.

Tiệm nail: đầu file `js/game-nail.js` có sẵn các bảng để chỉnh. `SHIFT` là số khách mỗi ca, `PAY` là điểm thưởng, `PATIENCE` là thời gian khách chờ, `POLISH` là màu sơn, `SHAPES` là dáng móng, `PATTERNS` là hoạ tiết, `STICKERS` là hạt đính, `CLIENTS` là khách. Hình khách và dụng cụ nằm trong `tools/art-nail.js`.

## Các lớp hình

| Lớp | Nội dung |
|---|---|
| 0 | `.wall`, `.floor`: nền tĩnh, phủ kín màn hình |
| 1 | `#back`: nội thất phía sau Bunny |
| 2 | `#pet`: rig nhiều lớp (tóc sau, thân, trang phục, đầu, mắt, miệng, tóc trước) |
| 3 | `#front`: vật che trước Bunny (chăn, thành bồn tắm, quả bóng) |
| 4 | `#fx`: vật đang kéo, hạt, chữ bay |
| 5 | HUD, khay đồ, hộp thoại |

## Thay hình của bạn

Mọi hình là một file `.webp` nền trong suốt. Muốn đổi món nào thì chép đè đúng file đó, giữ cùng tỉ lệ khung.

- Đồ vật, đồ ăn, icon: `assets/art/<id>.webp`. Nội thất có pivot ở giữa cạnh đáy.
- Trang phục: `assets/wear/<id>.webp`, vị trí trong khung 300x340 nằm ở `BO.FIT` trong `js/art-data.js`. Có thêm `<id>_i.webp` thì icon dùng hình đó.
- Bunny và tóc: hình vector trong `js/doll.js`. Tên kiểu tóc nằm ở `BO.HAIRS`, màu tóc ở `BO.HAIR_COLORS` trong `js/config.js`. Xem trước bằng `tools/doll.html`.
- Thêm món mới: thêm một dòng vào `BO.OUTFITS`, thêm hình và vị trí. Món tự vào đúng ngăn tủ theo `slot`.
- Hộp mù: `assets/box/`. Dải xé nằm từ y 56 tới 90 trên mặt hộp 240x320.
- Sửa hình trong `tools/art-src.js` thì xuất lại: chạy `tools\bake.ps1`, mở http://localhost:8130/tools/bake.html rồi gọi lần lượt `Bake.run(0)` tới `Bake.run(4)` trong Console. Chỉ sửa vài đồ vật thì gọi `Bake.only(['bedBack', 'lamp'])`.
- Tỉ lệ rơi, giá hộp và xu hoàn lại nằm ở `BO.RARITY` và `BO.GACHA` trong `js/config.js`.

## Checklist tối ưu

Đã có trong code:

- [x] Pointer Events dùng chung cho chuột, cảm ứng, bút; bỏ qua ngón tay thứ hai khi đang kéo
- [x] `touch-action` để khay đồ vẫn cuộn ngang trong khi kéo món lên trên
- [x] Di chuyển bằng `transform`, gộp cập nhật kéo-thả theo khung hình
- [x] HUD chỉ ghi vào DOM khi con số đổi
- [x] Giới hạn 60 hạt hiệu ứng; mini-game dùng object pool; canvas tối đa 2x DPR
- [x] Khung thiết kế riêng cho màn hình dọc và ngang, có safe-area cho máy tai thỏ
- [x] Âm thanh chỉ khởi động sau thao tác đầu tiên; tạm dừng khi ẩn tab
- [x] Save có phiên bản, kiểm tra từng trường, vẫn chơi được khi localStorage bị chặn
- [x] Cài như app, chơi offline, font đi kèm nên không gọi ra máy chủ ngoài
- [x] Phím 1-5 đổi phòng, Enter chạm Bunny, Esc đóng Cài đặt; tôn trọng `prefers-reduced-motion`

Nên làm trước khi phát hành:

- [ ] Đo FPS trên máy Android tầm thấp và iPhone thật
- [ ] Đưa lên nơi lưu trữ có HTTPS rồi thử cài trên Android và iPhone thật
- [ ] Đưa save lên server nếu sau này bán vật phẩm: localStorage sửa được dễ dàng
