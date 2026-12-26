/* ============================================================
   NHẠC VÀ TIẾNG CỦA BẠN: chỉ cần sửa file này.

   1. Chép file nhạc vào thư mục  assets/sound/
   2. Ghi tên file vào bên dưới, đúng từng chữ, có cả đuôi .mp3
      (dòng mẫu đang có // ở đầu, xoá // đi là dòng đó có hiệu lực)
   3. Lưu lại rồi tải lại trang game.

   Dùng được: .mp3 .m4a .wav .ogg   Nên chọn .mp3 vì máy nào cũng phát được.
   Mỗi dòng phải kết thúc bằng dấu phẩy.
   Đặt tên file bằng chữ thường, không dấu, không khoảng trắng: nhac-nen.mp3
   Khi đưa lên Vercel thì Nhac.mp3 và nhac.mp3 là hai file khác nhau, ghi lệch là không có tiếng.
   ============================================================ */
BO.SOUND = {

  /* NHẠC NỀN: phát lặp lại. Bài đầu tiên tự phát khi vào game,
     các bài sau người chơi đổi trong Cài đặt > Đổi bài. */
  music: [
    // { name: 'Tên bài hiện trong game', file: 'nhac-nen.mp3' },
    // { name: 'Bài thứ hai',             file: 'nhac-nen-2.mp3' },
  ],

  /* NHẠC RIÊNG CHO TỪNG NƠI: không bắt buộc. Nơi nào không ghi thì phát nhạc nền ở trên.
     Nơi có nhạc riêng thì nút Đổi bài không đổi nhạc của nơi đó. */
  at: {
    // menu:     'nhac-man-hinh-chinh.mp3',
    // bedroom:  'nhac-phong-ngu.mp3',
    // bathroom: 'nhac-phong-tam.mp3',
    // kitchen:  'nhac-nha-bep.mp3',
    // playroom: 'nhac-phong-choi.mp3',
    // dressup:  'nhac-thay-do.mp3',
    // candy:    'nhac-hung-keo.mp3',
    // hens:     'nhac-ban-ga.mp3',
    // blocks:   'nhac-xep-khoi.mp3',
    // race:     'nhac-giao-rau.mp3',
    // nail:     'nhac-tiem-nail.mp3',
  },

  /* TIẾNG ĐỘNG: thay từng tiếng một, tiếng nào không ghi thì giữ tiếng có sẵn.
     Nên dùng file ngắn dưới 2 giây. Tên bên trái phải giữ nguyên, danh sách đầy đủ:

     Nút bấm     click bấm nút          pop chọn món, mặc đồ     whoosh chuyển phòng
                 no không được          coin nhận xu             level lên cấp, vào game
     Chạm Bunny  coo xoa đầu            flutter chạm tóc         giggle cù bụng        boing chạm chân, nảy bóng
     Chăm sóc    chew nhai              gulp nuốt                bubble bong bóng      water vòi sen
                 rub xà phòng, lau      yawn ngáp                snore ngáy            lullaby hộp nhạc
     Nấu ăn      sizzle bếp sôi
     Bị ốm       sneeze hắt xì          cough ho                 rumble bụng kêu
     Mini-game   pew bắn cà rốt         cluck trúng gà           ouch bị trúng trứng   tick xoay khối, đổi làn    thump khối rơi
                 honk giao rau xong         bell khách vào tiệm nail
     Hộp mù      rip xé hộp giấy        foil xé túi              lid bật nắp           rare ra đồ hiếm, khỏi bệnh
     Đồ chơi     drum trống */
  sfx: {
    // click: 'tieng-bam.mp3',
    // coin:  'tieng-xu.mp3',
  },

  musicVolume: 0.5,     // to nhỏ của nhạc, từ 0 tới 1
  sfxVolume: 0.8,       // to nhỏ của tiếng động, từ 0 tới 1
  builtIn: true,        // false = bỏ 3 bài có sẵn của game, chỉ phát nhạc của bạn
};
