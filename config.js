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
  miniCoin: 3,            // xu cho mỗi điểm trong mini-game
};

/* decay = điểm mất mỗi phút khi đang chơi */
BO.STATS = {
  hunger:  { name: 'No bụng',    decay: 1.6, room: 'kitchen',  color: '#F5975A', warn: `${BO.NAME} đói bụng quá…` },
  hygiene: { name: 'Sạch sẽ',    decay: 1.1, room: 'bathroom', color: '#5DB7E8', warn: `${BO.NAME} lấm lem rồi, tắm nha!` },
  energy:  { name: 'Năng lượng', decay: 1.0, room: 'bedroom',  color: '#A98BE0', warn: `Oáp… ${BO.NAME} buồn ngủ` },
  fun:     { name: 'Vui vẻ',     decay: 1.9, room: 'playroom', color: '#F2698A', warn: `Chơi với ${BO.NAME} đi mà!` },
};

BO.FOODS = [
  { id: 'strawberry', name: 'Dâu tây',   price: 0,  hunger: 8,  fun: 2 },
  { id: 'bao',        name: 'Bánh bao',  price: 8,  hunger: 20, fun: 0 },
  { id: 'banhmi',     name: 'Bánh mì',   price: 12, hunger: 30, fun: 2 },
  { id: 'milk',       name: 'Sữa dâu',   price: 6,  hunger: 12, energy: 6 },
  { id: 'cake',       name: 'Bánh kem',  price: 9,  hunger: 14, fun: 8 },
  { id: 'flan',       name: 'Bánh flan', price: 10, hunger: 12, fun: 12 },
];

/* ---------- Gacha túi mù ----------
   rate cộng lại phải bằng 100. refund = xu hoàn lại khi trúng món đã có. */
BO.RARITY = {
  common:    { name: 'Thường',      rate: 60, refund: 15,  color: '#F7A8BB' },
  uncommon:  { name: 'Khá hiếm',    rate: 27, refund: 20,  color: '#8CC9F2' },
  rare:      { name: 'Hiếm',        rate: 10, refund: 35,  color: '#B795EE' },
  legendary: { name: 'Huyền thoại', rate: 3,  refund: 100, color: '#F6BE4B' },
};
BO.GACHA = { price: 50, five: 225, pity: 10 };   // đủ 10 túi chắc chắn có đồ Hiếm trở lên

/* slot: body | feet | head | face | hand. Mỗi slot chỉ mặc được một món.
   Hình của từng món nằm trong art-pet.js (BO.WEAR), cùng id. */
BO.SLOTS = { body: 'Quần áo', feet: 'Giày dép', head: 'Phụ kiện', face: 'Phụ kiện', hand: 'Phụ kiện' };
BO.OUTFITS = [
  { id: 'shorts',   name: 'Quần bí hồng',     slot: 'body', rarity: 'common' },
  { id: 'sweater',  name: 'Áo len trái tim',  slot: 'body', rarity: 'common' },
  { id: 'overalls', name: 'Yếm trời xanh',    slot: 'body', rarity: 'common' },
  { id: 'berry',    name: 'Đầm dâu tây',      slot: 'body', rarity: 'uncommon' },
  { id: 'pajamas',  name: 'Đồ ngủ sao đêm',   slot: 'body', rarity: 'uncommon' },
  { id: 'dress',    name: 'Váy thỏ cổ bèo',   slot: 'body', rarity: 'rare' },
  { id: 'gown',     name: 'Váy công chúa',    slot: 'body', rarity: 'legendary' },
  { id: 'socks',    name: 'Vớ ren',           slot: 'feet', rarity: 'common' },
  { id: 'janes',    name: 'Giày búp bê',      slot: 'feet', rarity: 'common' },
  { id: 'slippers', name: 'Dép thỏ bông',     slot: 'feet', rarity: 'uncommon' },
  { id: 'boots',    name: 'Bốt lông hồng',    slot: 'feet', rarity: 'rare' },
  { id: 'glass',    name: 'Giày pha lê',      slot: 'feet', rarity: 'legendary' },
  { id: 'bow',      name: 'Nơ hồng',          slot: 'head', rarity: 'common' },
  { id: 'band',     name: 'Băng đô chấm bi',  slot: 'head', rarity: 'common' },
  { id: 'beret',    name: 'Mũ nồi',           slot: 'head', rarity: 'common' },
  { id: 'daisies',  name: 'Vòng hoa cúc',     slot: 'head', rarity: 'uncommon' },
  { id: 'hood',     name: 'Mũ thỏ tai cụp',   slot: 'head', rarity: 'rare' },
  { id: 'tiara',    name: 'Vương miện tim',   slot: 'head', rarity: 'legendary' },
  { id: 'shades',   name: 'Kính trái tim',    slot: 'face', rarity: 'uncommon' },
  { id: 'freckles', name: 'Sticker má',       slot: 'face', rarity: 'common' },
  { id: 'purse',    name: 'Túi dâu nhỏ',      slot: 'hand', rarity: 'uncommon' },
  { id: 'balloon',  name: 'Bóng bay trái tim', slot: 'hand', rarity: 'rare' },
  { id: 'plush',    name: 'Thỏ bông ôm',      slot: 'hand', rarity: 'rare' },
];

BO.QUESTS = [
  { id: 'mini',   name: 'Chơi một ván Hứng kẹo',       goal: 1,  coin: 40, gem: 1 },
  { id: 'gacha',  name: 'Mở 3 túi mù',                 goal: 3,  coin: 30, gem: 1 },
  { id: 'feed',   name: `Cho ${BO.NAME} ăn 3 món`,     goal: 3,  coin: 30 },
  { id: 'tickle', name: `Chạm vào ${BO.NAME} 10 lần`,  goal: 10, coin: 20 },
  { id: 'bath',   name: `Tắm và lau khô cho ${BO.NAME}`, goal: 1, coin: 25, gem: 1 },
  { id: 'sleep',  name: `Cho ${BO.NAME} ngủ khi tắt đèn`, goal: 1, coin: 15, gem: 1 },
];

/* Phản ứng theo vùng cơ thể */
BO.ZONES = {
  head:  { anim: 'nod',    fun: 6,  exp: 6,  sfx: 'coo',     text: ['Ưm~', 'Thích ghê!'] },
  braid: { anim: 'flick',  fun: 5,  exp: 5,  sfx: 'flutter', text: ['Bím tóc của mình!', 'Tung tẩy~'] },
  belly: { anim: 'giggle', fun: 10, exp: 10, sfx: 'giggle',  text: ['Hi hi!', 'Ha ha ha!'] },
  feet:  { anim: 'bounce', fun: 8,  exp: 8,  sfx: 'boing',   text: ['Tưng!', 'Nhảy nè!'] },
};

/* Ảnh cắt từ bộ artwork của bạn. w, h là tỉ lệ khung. */
BO.SPRITES = {
  bunnyDoll: { src: 'assets/props/bunny.webp', w: 267, h: 261 },
  bag:       { src: 'assets/ui/bag.webp',      w: 433, h: 562 },
};
/* Các lớp của rig, cùng một khung nên chồng lên nhau là khớp */
BO.RIG = Object.fromEntries(['braid', 'body', 'head', 'eyeL', 'eyeR', 'mouth'].map(k => [k, `assets/doll/${k}.webp`]));
BO.WEAR_IMG = Object.fromEntries(['dress', 'shorts', 'slipL', 'slipR', 'bow'].map(k => [k, `assets/wear/${k}.webp`]));

/* Thay hình đồ vật bằng PNG trong suốt của bạn. Ví dụ:
   BO.ASSET_OVERRIDES = { strawberry: { src: 'assets/items/strawberry.png', w: 256, h: 256 } };
   Id nào không khai báo thì tiếp tục dùng hình có sẵn. */
BO.ASSET_OVERRIDES = {};
