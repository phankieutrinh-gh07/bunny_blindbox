/* Service worker: chơi được khi mất mạng.
   Có mạng thì lấy bản mới nhất, mất mạng hoặc quá 3 giây thì dùng bản đã lưu.
   Trang chính đã phải dùng bản lưu thì các file còn lại cũng lấy bản lưu, khỏi chờ từng file và không lẫn hai bản.
   Nhờ vậy sửa code xong chỉ cần tải lại trang, không phải đổi số phiên bản.
   Thêm file mới vào game thì thêm vào FILES để có sẵn ngay từ lần cài đầu. */
self.window = self;
importScripts('js/config.js', 'js/art-data.js');   // để biết các ảnh game dùng
try { importScripts('js/sounds.js'); } catch { /* ghi sai thì game tự báo, vẫn cài phần còn lại */ }
const { music = [], at = {}, sfx = {} } = BO.SOUND || {};
const SOUNDS = [...music.map(m => m.file), ...Object.values(at), ...Object.values(sfx)].filter(Boolean).map(f => 'assets/sound/' + f.split('/').map(encodeURIComponent).join('/'));

const CACHE = 'bo-oi-v8', TIMEOUT = 3000;
const FILES = [
  './', 'index.html', 'manifest.json', 'css/style.css', 'css/unbox.css',
  ...['compat', 'config', 'sounds', 'news', 'art-data', 'core', 'audio', 'doll', 'art', 'stage', 'pet', 'rooms', 'minigame', 'game-hens', 'game-blocks', 'game-race', 'game-nail', 'ui', 'unbox', 'gacha', 'closet', 'decor', 'kitchen', 'care', 'guide', 'notice', 'main', 'account', 'pwa'].map(f => `js/${f}.js`),
  ...['cloud', 'pill', 'puff', 'puff-bow', 'ears', 'ears-pink', 'ears-lav', 'badge', 'edge', 'star', 'note', 'bow', 'heart', 'sparks', 'awning'].map(f => `assets/gui/${f}.svg`),
  'fonts/baloo2-latin.woff2', 'fonts/baloo2-vietnamese.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
  ...BO.IMAGES,
];
const fresh = url => new Request(url, { cache: 'reload' });

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(FILES.map(fresh));   // thiếu một file lõi thì không cài, tránh bản offline bị hỏng
  await Promise.allSettled([...new Set(SOUNDS)].map(u => c.add(fresh(u))));      // thiếu file nhạc thì vẫn chơi được
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('bo-oi-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

let weak = false;      // lần mở trang gần nhất không tải được từ mạng
self.addEventListener('fetch', e => {
  const { request: r } = e;
  const url = new URL(r.url);
  if (r.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;      // tài khoản luôn hỏi thẳng máy chủ
  e.respondWith((async () => {
    const c = await caches.open(CACHE), page = r.mode === 'navigate';
    const saved = async () => await c.match(r) || c.match(r, { ignoreSearch: true });      // ignoreSearch phải dò cả kho nên rất chậm, chỉ dùng khi không có đúng địa chỉ
    if (weak && !page) { const s = await saved(); if (s) return s; }
    const net = fetch(r, { cache: 'no-cache' }).then(async res => {
      if (res.ok) await c.put(r, res.clone()).catch(() => {});   // hết dung lượng thì bỏ qua
      return res;
    });
    e.waitUntil(net.catch(() => {}));
    const late = new Promise((_, no) => setTimeout(no, TIMEOUT));
    const live = await Promise.race([net, late]).catch(() => null);
    if (page) weak = !live?.ok;
    if (live?.ok) return live;
    return await saved() || (page && await c.match('./')) || live || net;
  })());
});
