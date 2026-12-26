/* Toàn bộ số liệu cân bằng game nằm ở đây. Chỉnh gameplay thì sửa file này trước. */
window.BO = window.BO || {};

BO.NAME = 'Bunny';        // tên nhân vật, đổi ở đây là đổi trong mọi câu thoại

BO.CONFIG = {
  saveKey: 'bo-oi.save.v1',
  lowStat: 25,            // dưới mức này thì cảnh báo
  offlineRate: 0.15,      // khi tắt game, chỉ số giảm chậm hơn (15% tốc độ)
  offlineCapHours: 12,
  offlineFloor: 15,       // vắng nhà lâu cũng không tụt quá mức này
  expFor: level => 100 + (level - 1) * 60,
  levelReward: { coin: 50, gem: 3 },
  gemToCoin: { gem: 5, coin: 100 },
  tapCooldown: 900,       // ms giữa hai lần chạm có thưởng
  miniCoin: 3,            // xu cho mỗi điểm trong Hứng kẹo (game khác đặt ở dòng coin trong file game)
  /* Bệnh: mỗi phút một chỉ số thấp thêm risk điểm nguy cơ, để người ướt thêm wet điểm, hết thấp thì bớt ease điểm. Đủ 100 là ốm.
     immune = điểm miễn dịch sau khi khỏi, rest = số giây cần ngủ, decay = chỉ số tụt nhanh hơn bao nhiêu lần lúc ốm */
  setOff: 10,             // mua cho đủ bộ nội thất thì giảm bao nhiêu phần trăm
  sick: { risk: 14, wet: 80, ease: 20, immune: 80, rest: 12, decay: 1.25, reward: { coin: 30, exp: 60, fun: 20 } },
};

/* decay = điểm mất mỗi phút khi đang chơi */
BO.STATS = {
  hunger:  { name: 'No bụng',    decay: 1.6, room: 'kitchen',  color: '#F5975A', warn: `${BO.NAME} đói bụng quá…` },
  hygiene: { name: 'Sạch sẽ',    decay: 1.1, room: 'bathroom', color: '#5DB7E8', warn: `${BO.NAME} lấm lem rồi, tắm nha!` },
  energy:  { name: 'Năng lượng', decay: 1.0, room: 'bedroom',  color: '#A98BE0', warn: `Oáp… ${BO.NAME} buồn ngủ` },
  fun:     { name: 'Vui vẻ',     decay: 1.9, room: 'playroom', color: '#F2698A', warn: `Chơi với ${BO.NAME} đi mà!` },
};

/* ---------- Nhà bếp ---------- Nguyên liệu bán ở chợ, giá tính bằng xu */
BO.GROCERY = {
  rice:       { name: 'Gạo',       price: 3 },
  flour:      { name: 'Bột mì',    price: 3 },
  noodle:     { name: 'Mì sợi',    price: 4 },
  egg:        { name: 'Trứng gà',  price: 3 },
  dairy:      { name: 'Sữa tươi',  price: 4 },
  carrot:     { name: 'Cà rốt',    price: 2 },
  veg:        { name: 'Rau cải',   price: 2 },
  tomato:     { name: 'Cà chua',   price: 2 },
  strawberry: { name: 'Dâu tây',   price: 3 },
  honey:      { name: 'Mật ong',   price: 5 },
  ginger:     { name: 'Gừng',      price: 2 },
  meat:       { name: 'Thịt',      price: 6 },
  fish:       { name: 'Cá hồi',    price: 6 },
};
/* need = nguyên liệu cho một lần nấu. heal = món dễ tiêu, tính là "ăn cháo hoặc uống trà" lúc Bunny ốm */
BO.DISHES = [
  { id: 'porridge', name: 'Cháo rau củ',      need: ['rice', 'carrot', 'veg'],                hunger: 24, fun: 2,  heal: true },
  { id: 'gtea',     name: 'Trà gừng mật ong', need: ['ginger', 'honey'],                      hunger: 5,  energy: 8, heal: true },
  { id: 'omurice',  name: 'Cơm cuộn trứng',   need: ['rice', 'egg', 'tomato'],                hunger: 30, fun: 8 },
  { id: 'onigiri',  name: 'Cơm nắm cá hồi',   need: ['rice', 'fish'],                         hunger: 28, fun: 6 },
  { id: 'milk',     name: 'Sữa dâu',          need: ['dairy', 'strawberry'],                  hunger: 12, energy: 10 },
  { id: 'bao',      name: 'Bánh bao',         need: ['flour', 'meat'],                        hunger: 26, fun: 4 },
  { id: 'banhmi',   name: 'Bánh mì kẹp',      need: ['flour', 'meat', 'veg'],                 hunger: 34, fun: 4 },
  { id: 'ramen',    name: 'Mì ramen',         need: ['noodle', 'egg', 'meat'],                hunger: 38, fun: 6 },
  { id: 'flan',     name: 'Bánh flan',        need: ['egg', 'dairy', 'honey'],                hunger: 14, fun: 16 },
  { id: 'cake',     name: 'Bánh kem dâu',     need: ['flour', 'egg', 'dairy', 'strawberry'],  hunger: 20, fun: 20 },
];

/* ---------- Bệnh ---------- tasks = các việc phải làm hết thì mới khỏi, xem js/care.js */
BO.MEDS = [
  { id: 'syrup',    name: 'Siro trị cảm',    price: 20, note: 'Trị hắt xì, sổ mũi' },
  { id: 'coolpill', name: 'Thuốc hạ sốt',    price: 20, note: 'Trị nóng sốt' },
  { id: 'tumpill',  name: 'Thuốc đau bụng',  price: 20, note: 'Trị đau bụng' },
];
BO.SICK = {
  cold:  { name: 'Cảm lạnh',  med: 'syrup',    tasks: ['check', 'med', 'food', 'rest'],  why: 'Do người ướt lâu hoặc lấm lem lâu', line: 'Mũi mình nghẹt hết rồi…',       cry: 'Hắt xì!',  sfx: 'sneeze' },
  fever: { name: 'Sốt',       med: 'coolpill', tasks: ['check', 'med', 'cloth', 'rest'], why: 'Do thiếu ngủ lâu ngày',            line: 'Người mình nóng quá…',          cry: 'Khụ khụ…', sfx: 'cough' },
  tummy: { name: 'Đau bụng',  med: 'tumpill',  tasks: ['check', 'med', 'bag', 'food'],   why: 'Do để bụng đói lâu',               line: 'Bụng mình đau quá…',            cry: 'Ọt ọt…',   sfx: 'rumble' },
};

/* ---------- Gacha hộp mù ----------
   rate cộng lại phải bằng 100. refund = xu hoàn lại khi trúng món đã có. */
BO.RARITY = {
  common:    { name: 'Thường',      rate: 60, refund: 15,  color: '#F7A8BB' },
  uncommon:  { name: 'Khá hiếm',    rate: 27, refund: 20,  color: '#8CC9F2' },
  rare:      { name: 'Hiếm',        rate: 10, refund: 35,  color: '#B795EE' },
  legendary: { name: 'Huyền thoại', rate: 3,  refund: 100, color: '#F6BE4B' },
};
BO.GACHA = { price: 50, five: 225, pity: 10 };   // đủ 10 hộp chắc chắn có đồ Hiếm trở lên

/* slot: top | body | feet | head | face | hand. Mỗi slot chỉ mặc được một món.
   top là áo, phối được với quần, chân váy, yếm. full = váy hoặc nguyên bộ có sẵn tay áo, mặc vào thì cởi top ra.
   low = quần hoặc chân váy, vạt áo phủ ra ngoài.  cap = mũ trùm kín đầu, che búi tóc trên đỉnh; cap: 2 = mũ trùm cả hai bên đầu.
   Hình của từng món là assets/wear/<id>.webp, vị trí nằm trong art-data.js (BO.FIT). */
BO.OUTFITS = [
  { id: 'blouse',   name: 'Sơ mi cổ sen',     slot: 'top',  rarity: 'common' },
  { id: 'tee',      name: 'Áo thun thỏ',      slot: 'top',  rarity: 'common' },
  { id: 'stripe',   name: 'Áo kẻ sọc',        slot: 'top',  rarity: 'common' },
  { id: 'cardi',    name: 'Áo khoác len',     slot: 'top',  rarity: 'uncommon' },
  { id: 'vest',     name: 'Gile cà vạt',      slot: 'top',  rarity: 'rare' },
  { id: 'rosetee',  name: 'Áo hoa hồng nhí',  slot: 'top',  rarity: 'common' },
  { id: 'bunblouse', name: 'Sơ mi túi thỏ',   slot: 'top',  rarity: 'uncommon' },
  { id: 'shorts',   name: 'Quần bí hồng',     slot: 'body', rarity: 'common', low: true },
  { id: 'jeans',    name: 'Quần jean ngắn',   slot: 'body', rarity: 'common', low: true },
  { id: 'pleat',    name: 'Chân váy xếp ly',  slot: 'body', rarity: 'common', low: true },
  { id: 'bloomer',  name: 'Quần bồng dâu',    slot: 'body', rarity: 'common', low: true },
  { id: 'bearpina', name: 'Yếm gấu nâu',      slot: 'body', rarity: 'uncommon' },
  { id: 'overalls', name: 'Yếm trời xanh',    slot: 'body', rarity: 'uncommon' },
  { id: 'romper',   name: 'Yếm bèo chấm bi',  slot: 'body', rarity: 'uncommon' },
  { id: 'berry',    name: 'Đầm dâu tây',      slot: 'body', rarity: 'uncommon', full: true },
  { id: 'pajamas',  name: 'Đồ ngủ sao đêm',   slot: 'body', rarity: 'uncommon', full: true },
  { id: 'sailor',   name: 'Váy thủy thủ',     slot: 'body', rarity: 'rare', full: true },
  { id: 'dress',    name: 'Váy thỏ cổ bèo',   slot: 'body', rarity: 'rare', full: true },
  { id: 'hanfu',    name: 'Váy lụa oải hương', slot: 'body', rarity: 'rare', full: true },
  { id: 'lacedress', name: 'Váy ren nơ hồng', slot: 'body', rarity: 'rare', full: true },
  { id: 'violet',   name: 'Váy tím tạp dề hoa', slot: 'body', rarity: 'legendary', full: true },
  { id: 'asters',   name: 'Váy cúc nơ vàng',  slot: 'body', rarity: 'legendary', full: true },
  { id: 'gown',     name: 'Váy công chúa',    slot: 'body', rarity: 'legendary', full: true },
  { id: 'socks',    name: 'Vớ ren',           slot: 'feet', rarity: 'common' },
  { id: 'heartie',  name: 'Giày lười tim',    slot: 'feet', rarity: 'common' },
  { id: 'janes',    name: 'Giày búp bê',      slot: 'feet', rarity: 'common' },
  { id: 'lacey',    name: 'Giày vớ bèo',      slot: 'feet', rarity: 'uncommon' },
  { id: 'slippers', name: 'Dép thỏ bông',     slot: 'feet', rarity: 'uncommon' },
  { id: 'boots',    name: 'Bốt lông hồng',    slot: 'feet', rarity: 'rare' },
  { id: 'frillshoe', name: 'Giày bèo hồng',   slot: 'feet', rarity: 'common' },
  { id: 'bearshoe', name: 'Dép gấu nâu',      slot: 'feet', rarity: 'uncommon' },
  { id: 'bunshoe',  name: 'Dép mặt thỏ',      slot: 'feet', rarity: 'uncommon' },
  { id: 'bunmule',  name: 'Dép thỏ quai hậu', slot: 'feet', rarity: 'rare' },
  { id: 'glass',    name: 'Giày pha lê',      slot: 'feet', rarity: 'legendary' },
  { id: 'bow',      name: 'Nơ hồng',          slot: 'head', rarity: 'common' },
  { id: 'puffs',    name: 'Cột tóc bông',     slot: 'head', rarity: 'common' },
  { id: 'ribbons',  name: 'Cặp nơ cột tóc',   slot: 'head', rarity: 'common' },
  { id: 'bowviolet', name: 'Cặp nơ tím',      slot: 'head', rarity: 'common' },
  { id: 'bowpink',  name: 'Cặp nơ hồng',      slot: 'head', rarity: 'common' },
  { id: 'band',     name: 'Băng đô chấm bi',  slot: 'head', rarity: 'common' },
  { id: 'beret',    name: 'Mũ nồi',           slot: 'head', rarity: 'common', cap: true },
  { id: 'daisies',  name: 'Vòng hoa cúc',     slot: 'head', rarity: 'uncommon' },
  { id: 'turban',   name: 'Khăn turban chấm bi', slot: 'head', rarity: 'uncommon', cap: true },
  { id: 'loppink',  name: 'Tai thỏ tua hồng', slot: 'head', rarity: 'rare' },
  { id: 'bearband', name: 'Tai gấu nơ tím',   slot: 'head', rarity: 'rare' },
  { id: 'hood',     name: 'Mũ thỏ tai cụp',   slot: 'head', rarity: 'rare', cap: 2 },
  { id: 'lopblue',  name: 'Tai thỏ nơ tím',   slot: 'head', rarity: 'legendary' },
  { id: 'bunhood',  name: 'Mũ thỏ choàng nơ', slot: 'head', rarity: 'legendary', cap: 2 },
  { id: 'tiara',    name: 'Vương miện tim',   slot: 'head', rarity: 'legendary' },
  { id: 'shades',   name: 'Kính trái tim',    slot: 'face', rarity: 'uncommon' },
  { id: 'freckles', name: 'Sticker má',       slot: 'face', rarity: 'common' },
  { id: 'purse',    name: 'Túi dâu nhỏ',      slot: 'hand', rarity: 'uncommon' },
  { id: 'balloon',  name: 'Bóng bay trái tim', slot: 'hand', rarity: 'rare' },
  { id: 'plush',    name: 'Thỏ bông ôm',      slot: 'hand', rarity: 'rare' },
];

/* Ngăn trong tủ đồ. of = món nào thuộc ngăn này; ngăn tóc lấy từ BO.HAIRS. Icon nằm trong closet.js */
BO.CATS = [
  { id: 'hair',   name: 'Kiểu tóc' },
  { id: 'top',    name: 'Áo',               of: o => o.slot === 'top' },
  { id: 'bottom', name: 'Quần, yếm, chân váy', of: o => o.slot === 'body' && !o.full },
  { id: 'dress',  name: 'Váy và nguyên bộ', of: o => o.slot === 'body' && o.full },
  { id: 'feet',   name: 'Giày, dép, vớ',    of: o => o.slot === 'feet' },
  { id: 'head',   name: 'Mũ, cài tóc',      of: o => o.slot === 'head' },
  { id: 'extra',  name: 'Phụ kiện',         of: o => o.slot === 'face' || o.slot === 'hand' },
];
/* Kiểu tóc và màu tóc: đổi miễn phí. Nét vẽ của từng kiểu nằm trong doll.js.
   c = [màu tóc, mảng tối, nét viền, dây cột, viền dây cột] */
BO.HAIRS = [
  { id: 'buns',   name: 'Hai chùm thấp' },
  { id: 'bob',    name: 'Tóc bob' },
  { id: 'long',   name: 'Dài suôn' },
  { id: 'wavy',   name: 'Xoăn bồng' },
  { id: 'hime',   name: 'Dài mái ngố' },
  { id: 'bubble', name: 'Bím bong bóng' },
  { id: 'twin',   name: 'Hai đuôi cao' },
  { id: 'space',  name: 'Búi đôi' },
  { id: 'braids', name: 'Tết bím' },
  { id: 'pony',   name: 'Đuôi ngựa' },
  { id: 'short',  name: 'Ngắn xù' },
];
BO.HAIR_COLORS = {
  lav:    { name: 'Tím khói',     c: ['#DED1E3', '#C9B7D2', '#A086AC', '#C3A6E6', '#8F73AE'] },
  pink:   { name: 'Hồng dâu',     c: ['#F9C6CF', '#EDA9B7', '#BE7486', '#F28C9C', '#B4586A'] },
  brown:  { name: 'Nâu caramel',  c: ['#DFA878', '#C98E5F', '#8F5B3C', '#F6B0B0', '#B8686C'] },
  choco:  { name: 'Nâu hạt dẻ',   c: ['#A37765', '#865C4D', '#5E3D34', '#F6B0B0', '#B8686C'] },
  black:  { name: 'Đen khói',     c: ['#716570', '#584D59', '#3B3140', '#F4A9B4', '#A95E6E'] },
  blonde: { name: 'Vàng bơ',      c: ['#F8E0A6', '#E8C67F', '#B28D4E', '#F6B0B0', '#B8686C'] },
  honey:  { name: 'Vàng mật ong', c: ['#FFDE90', '#F5C96E', '#D59A6C', '#C3B1DE', '#8F73AE'] },
  blush:  { name: 'Hồng phấn',    c: ['#FFDCE3', '#F6C3CF', '#CF9DB0', '#D9CDF0', '#A08CC4'] },
  mint:   { name: 'Xanh bạc hà',  c: ['#C5E5D3', '#A3CFB8', '#64987F', '#FBDD92', '#B08C46'] },
  blue:   { name: 'Xanh trời',    c: ['#C5DCF1', '#A4C3E0', '#6887AB', '#FFFDF6', '#8FA6C0'] },
};

/* ---------- Trang trí phòng ----------
   SETS = các bộ nội thất, bunny là bộ có sẵn. DECOR[phòng][chỗ] = tên, giá một món (xu), các hình bị thay.
   Thêm bộ mới: thêm một dòng ở đây, vẽ hình <món>_<bộ> trong tools/art-decor.js, thêm màu tường trong style.css.
   Mở thêm phòng khác: thêm phòng đó vào DECOR và một nút Trang trí trong khay của phòng (rooms.js). */
BO.SETS = {
  bunny:  { name: 'Thỏ hồng' },
  cloud:  { name: 'Mây trời' },
  forest: { name: 'Vườn nấm' },
  moon:   { name: 'Đêm trăng' },
};
BO.DECOR = {
  bedroom: {
    wall:    { name: 'Tường và sàn', price: 120, art: [] },
    bed:     { name: 'Giường',       price: 200, art: ['bedBack', 'bedFront'] },
    window:  { name: 'Cửa sổ',       price: 100, art: ['window'] },
    rug:     { name: 'Thảm',         price: 80,  art: ['rug'] },
    lamp:    { name: 'Đèn',          price: 80,  art: ['lamp'] },
    picture: { name: 'Tranh',        price: 60,  art: ['picture'] },
    shelf:   { name: 'Kệ',           price: 90,  art: ['shelf'] },
  },
};

BO.QUESTS = [
  { id: 'mini',   name: 'Chơi một ván mini-game',      goal: 1,  coin: 40, gem: 1 },
  { id: 'gacha',  name: 'Mở 3 hộp mù',                 goal: 3,  coin: 30, gem: 1 },
  { id: 'cook',   name: 'Nấu 2 món ăn',                goal: 2,  coin: 30 },
  { id: 'feed',   name: `Cho ${BO.NAME} ăn 3 món`,     goal: 3,  coin: 30 },
  { id: 'tickle', name: `Chạm vào ${BO.NAME} 10 lần`,  goal: 10, coin: 20 },
  { id: 'bath',   name: `Tắm và lau khô cho ${BO.NAME}`, goal: 1, coin: 25, gem: 1 },
  { id: 'sleep',  name: `Cho ${BO.NAME} ngủ khi tắt đèn`, goal: 1, coin: 15, gem: 1 },
];

/* Phản ứng theo vùng cơ thể */
BO.ZONES = {
  head:  { anim: 'nod',    fun: 6,  exp: 6,  sfx: 'coo',     text: ['Ưm~', 'Thích ghê!'] },
  hair:  { anim: 'flick',  fun: 5,  exp: 5,  sfx: 'flutter', text: ['Tóc của mình!', 'Tung tẩy~'] },
  belly: { anim: 'giggle', fun: 10, exp: 10, sfx: 'giggle',  text: ['Hi hi!', 'Ha ha ha!'] },
  feet:  { anim: 'bounce', fun: 8,  exp: 8,  sfx: 'boing',   text: ['Tưng!', 'Nhảy nè!'] },
};
