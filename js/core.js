/* Lõi: event bus, state machine, lưu trữ, kinh tế. Không đụng tới DOM. */
(() => {
  const C = BO.CONFIG;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  BO.clamp = clamp;
  BO.pick = a => a[Math.floor(Math.random() * a.length)];
  BO.reduced = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Event bus ---------- */
  const subs = {};
  BO.on = (name, fn) => (subs[name] ||= []).push(fn);
  BO.emit = (name, data) => (subs[name] || []).forEach(fn => fn(data));

  /* ---------- State machine ----------
     states = { ten: { to: ['trangThaiKe'], enter(data), exit() } }
     go() trả về false nếu bước chuyển không hợp lệ, nên nơi gọi không cần tự kiểm tra. */
  BO.FSM = class {
    constructor(states, initial) {
      this.states = states;
      this.current = initial;
      this.timers = new Set();
    }
    is(...names) { return names.includes(this.current); }
    can(next) { return this.states[this.current].to.includes(next); }
    go(next, data) {
      if (!this.can(next)) return false;
      this.force(next, data);
      return true;
    }
    force(next, data) {               // dùng khi đổi phòng hoặc về menu
      this.timers.forEach(clearTimeout);
      this.timers.clear();
      this.states[this.current].exit?.();
      this.current = next;
      this.states[next].enter?.(data);
    }
    after(ms, fn) {                   // timer tự huỷ khi rời state
      const id = setTimeout(() => { this.timers.delete(id); fn(); }, ms);
      this.timers.add(id);
    }
  };

  /* ---------- Save ---------- */
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  };
  const STARTER = ['bow', 'tee', 'shorts', 'socks'];      // bộ đồ tặng sẵn, ai cũng có
  const fresh = () => ({
    v: 1,
    stats: { hunger: 62, hygiene: 38, energy: 55, fun: 48 },
    level: 1, exp: 0, coin: 150, gem: 6,
    room: 'bedroom',
    owned: [...STARTER],
    worn: { top: 'tee', body: 'shorts', feet: 'socks', head: 'bow', face: null, hand: null },
    hair: 'buns', hairColor: 'lav',
    pity: 0,                          // số hộp liên tiếp chưa ra đồ Hiếm
    pantry: { rice: 2, carrot: 2, veg: 2, egg: 2, tomato: 1, dairy: 1, strawberry: 1 },      // nguyên liệu tặng lúc mới chơi
    dishes: { milk: 1 },              // món đã nấu, cất trong tủ lạnh
    furni: [],                        // nội thất đã mua, ghi dạng phòng.chỗ.bộ
    decor: Object.fromEntries(Object.entries(BO.DECOR).map(([r, slots]) => [r, Object.fromEntries(Object.keys(slots).map(k => [k, 'bunny']))])),
    risk: 0, sick: null,              // nguy cơ bệnh, và { type, done, rest } khi đang ốm
    settings: { bgm: true, sfx: true, bgmVol: 100, sfxVol: 100, track: 0, songs: BO.audio.songs },
    guided: false,                    // đã xem hướng dẫn chưa
    quests: { date: today(), done: {}, claimed: {} },
    bests: {},                        // kỷ lục từng mini-game
    notes: [], seen: 0,               // tin trong hộp thông báo và lúc đọc gần nhất
    news: BO.NEWS?.[0]?.title || '',  // bản cập nhật đã đọc, người mới chơi coi như đọc rồi
    lastSeen: Date.now(),
  });

  const num = (v, d, a, b) => Number.isFinite(v) ? clamp(v, a, b) : d;
  const counts = (raw, ids, d) => raw && typeof raw === 'object' ? Object.fromEntries(ids.map(id => [id, Math.floor(num(raw[id], 0, 0, 99))]).filter(e => e[1])) : d;

  /* Dữ liệu trong localStorage có thể cũ hoặc hỏng: đọc từng trường, sai thì dùng mặc định */
  function sanitize(raw) {
    const s = fresh();
    if (!raw || typeof raw !== 'object') return s;
    for (const k in s.stats) s.stats[k] = num(raw.stats?.[k], s.stats[k], 0, 100);
    s.level = Math.floor(num(raw.level, 1, 1, 999));
    s.exp = num(raw.exp, 0, 0, 1e6);
    s.coin = Math.floor(num(raw.coin, s.coin, 0, 1e9));
    s.gem = Math.floor(num(raw.gem, s.gem, 0, 1e9));
    for (const id of ['candy', 'hens', 'blocks', 'race', 'nail']) s.bests[id] = Math.floor(num(raw.bests?.[id] ?? (id === 'candy' ? raw.best : 0), 0, 0, 1e6));      // save cũ chỉ có best của Hứng kẹo
    s.pity = Math.floor(num(raw.pity, 0, 0, BO.GACHA.pity - 1));
    s.pantry = counts(raw.pantry, Object.keys(BO.GROCERY), s.pantry);
    s.dishes = counts(raw.dishes, BO.DISHES.map(d => d.id), s.dishes);
    for (const r in s.decor) for (const k in s.decor[r]) {
      for (const set in BO.SETS) if (set !== 'bunny' && Array.isArray(raw.furni) && raw.furni.includes(`${r}.${k}.${set}`)) s.furni.push(`${r}.${k}.${set}`);
      if (s.furni.includes(`${r}.${k}.${raw.decor?.[r]?.[k]}`)) s.decor[r][k] = raw.decor[r][k];
    }
    s.risk = num(raw.risk, 0, -100, 100);
    const ill = Object.hasOwn(BO.SICK, raw.sick?.type) && BO.SICK[raw.sick.type];
    if (ill) s.sick = { type: raw.sick.type, rest: num(raw.sick.rest, 0, 0, 999), done: Object.fromEntries(ill.tasks.filter(t => raw.sick.done?.[t] === true).map(t => [t, true])) };
    s.lastSeen = num(raw.lastSeen, Date.now(), 0, Date.now());
    if (['bedroom', 'bathroom', 'kitchen', 'playroom', 'dressup'].includes(raw.room)) s.room = raw.room;
    if (Array.isArray(raw.owned)) s.owned = BO.OUTFITS.map(o => o.id).filter(id => STARTER.includes(id) || raw.owned.includes(id));
    if (raw.worn && typeof raw.worn === 'object') {
      const start = s.worn; s.worn = { top: null, body: null, feet: null, head: null, face: null, hand: null };
      if (raw.worn.top === 'sweater') s.worn.top = 'tee';      // áo len đã gỡ khỏi game, ai đang mặc thì đổi sang áo thun
      for (const id of Object.values(raw.worn)) { const o = BO.OUTFITS.find(o => o.id === id); if (o && s.owned.includes(id)) s.worn[o.slot] = id; }      // theo ngăn hiện tại của món
      if (BO.OUTFITS.find(o => o.id === s.worn.body)?.full) s.worn.top = null;
      if (!raw.hair && !s.worn.body) { s.worn.body = start.body; s.worn.top ||= start.top; }      // save cũ, lúc nhân vật còn mặc sẵn váy
    }
    if (BO.HAIRS.some(h => h.id === raw.hair)) s.hair = raw.hair;
    if (Object.hasOwn(BO.HAIR_COLORS, raw.hairColor)) s.hairColor = raw.hairColor;
    if (typeof raw.settings?.bgm === 'boolean') s.settings.bgm = raw.settings.bgm;
    if (typeof raw.settings?.sfx === 'boolean') s.settings.sfx = raw.settings.sfx;
    if ((raw.settings?.songs ?? '') === BO.audio.songs) s.settings.track = Math.floor(num(raw.settings?.track, 0, 0, BO.audio.tracks.length - 1));      // vừa thêm nhạc trong js/sounds.js thì phát lại từ bài đầu
    for (const k of ['bgmVol', 'sfxVol']) s.settings[k] = num(raw.settings?.[k], 100, 0, 100);
    s.guided = raw.guided === true;
    if (Array.isArray(raw.notes)) s.notes = raw.notes.filter(n => n && typeof n.k === 'string' && ['string', 'number'].includes(typeof n.v) && Number.isFinite(n.at)).slice(0, 20).map(({ k, v, at }) => ({ k, v, at }));
    s.seen = num(raw.seen, 0, 0, Date.now());
    s.news = typeof raw.news === 'string' ? raw.news : '';
    if (raw.quests?.date === today()) {
      for (const q of BO.QUESTS) {
        s.quests.done[q.id] = num(raw.quests.done?.[q.id], 0, 0, q.goal);
        s.quests.claimed[q.id] = raw.quests.claimed?.[q.id] === true;
      }
    }
    return s;
  }

  BO.store = {
    persistent: true,
    away: false,                      // tab khác đang chơi thì tab này không ghi, xem main.js
    clean: sanitize, fresh,
    load(raw = null) {                // không đưa gì thì đọc bản lưu trong máy
      if (!raw) try { raw = JSON.parse(localStorage.getItem(C.saveKey)); }
      catch { /* bị chặn hoặc JSON hỏng: bắt đầu mới */ }
      const s = BO.state = sanitize(raw);
      // Trừ chỉ số cho khoảng thời gian vắng mặt
      const mins = Math.min((Date.now() - s.lastSeen) / 6e4, C.offlineCapHours * 60);
      for (const k in s.stats) {
        const floor = Math.min(s.stats[k], C.offlineFloor);
        s.stats[k] = Math.max(floor, s.stats[k] - BO.STATS[k].decay * C.offlineRate * mins);
      }
      // Vắng nhà lâu mà chỉ số thấp thì dễ ốm, nhưng luôn còn kịp chăm sau khi mở game
      if (!s.sick && mins > 30) s.risk = Math.max(s.risk, Math.min(85, s.risk + mins * .1 * ['hunger', 'hygiene', 'energy'].filter(k => s.stats[k] < C.lowStat).length));
    },
    save() {
      if (this.away) return;
      BO.state.lastSeen = Date.now();
      try { localStorage.setItem(C.saveKey, JSON.stringify(BO.state)); this.persistent = true; }
      catch { this.persistent = false; }
    },
    reset(quiet) {
      const { settings, guided } = BO.state;
      BO.state = fresh();
      BO.state.settings = settings;
      if (quiet) BO.state.guided = guided;
      this.save();
      if (!quiet) BO.emit('reset');
    },
  };

  /* ---------- Kinh tế & chỉ số ---------- */
  const eco = BO.eco = {
    stat(key, amount) {
      const s = BO.state.stats, before = s[key];
      s[key] = clamp(before + amount, 0, 100);
      BO.emit('stats');
      return s[key] - before;
    },
    exp(n) {
      const s = BO.state;
      s.exp += n;
      while (s.exp >= C.expFor(s.level)) {
        s.exp -= C.expFor(s.level);
        s.level++;
        s.coin += C.levelReward.coin;
        s.gem += C.levelReward.gem;
        BO.emit('levelup', s.level);
      }
      BO.emit('wallet');
    },
    earn(coin = 0, gem = 0) {
      BO.state.coin += coin;
      BO.state.gem += gem;
      BO.emit('wallet');
    },
    spend(coin = 0, gem = 0) {
      const s = BO.state;
      if (s.coin < coin || s.gem < gem) return false;
      s.coin -= coin; s.gem -= gem;
      BO.emit('wallet');
      return true;
    },
    quest(id, n = 1) {
      eco.rollDay();
      const q = BO.QUESTS.find(q => q.id === id), d = BO.state.quests.done;
      const before = d[id] || 0;
      d[id] = Math.min(q.goal, before + n);
      if (before < q.goal && d[id] === q.goal) BO.emit('questdone', q);
      BO.emit('quests');
    },
    claim(id) {
      eco.rollDay();
      const q = BO.QUESTS.find(q => q.id === id), Q = BO.state.quests;
      if (Q.claimed[id] || (Q.done[id] || 0) < q.goal) return false;
      Q.claimed[id] = true;
      eco.earn(q.coin, q.gem);
      BO.emit('quests');
      return true;
    },
    /* ---------- Bếp ---------- */
    buy(ids, price) {
      if (!eco.spend(price)) return false;
      const p = BO.state.pantry; for (const id of ids) p[id] = Math.min(99, (p[id] || 0) + 1);
      return true;
    },
    missing: dish => dish.need.filter(id => !BO.state.pantry[id]),
    cook(dish, portions) {
      const { pantry: p, dishes: d } = BO.state;
      if (eco.missing(dish).length) return false;
      for (const id of dish.need) if (!--p[id]) delete p[id];
      d[dish.id] = Math.min(99, (d[dish.id] || 0) + portions);
      eco.exp(8 + portions * 4); eco.quest('cook');
      return true;
    },
    /* ---------- Nội thất ---------- looks = { chỗ: bộ } */
    hasDecor: (room, slot, set) => set === 'bunny' || BO.state.furni.includes(`${room}.${slot}.${set}`),
    /* Mua xong mà cả phòng cùng một bộ thì trả về tên bộ đó */
    oneSet(room, looks) {
      const all = Object.values({ ...BO.state.decor[room], ...looks });
      return all[0] !== 'bunny' && all.every(s => s === all[0]) ? all[0] : '';
    },
    decorCost(room, looks, whole = !!eco.oneSet(room, looks)) {
      const sum = Object.entries(looks).reduce((n, [k, set]) => n + (eco.hasDecor(room, k, set) ? 0 : BO.DECOR[room][k].price), 0);
      return whole ? Math.round(sum * (1 - C.setOff / 100) / 5) * 5 : sum;
    },
    furnish(room, looks) {
      if (!eco.spend(eco.decorCost(room, looks))) return false;
      const s = BO.state;
      for (const [k, set] of Object.entries(looks)) {
        if (!eco.hasDecor(room, k, set)) { s.furni.push(`${room}.${k}.${set}`); eco.exp(8); }
        s.decor[room][k] = set;
      }
      return true;
    },
    /* Mở một hộp mù. Kết quả được ghi vào save ngay, hoạt cảnh chỉ để xem,
       nên tắt game giữa chừng cũng không mất đồ. Gọi sau khi đã trừ xu. */
    pull(roll = Math.random() * 100) {
      const s = BO.state, R = BO.RARITY;
      let tier = Object.keys(R).find(k => (roll -= R[k].rate) < 0) || 'common';
      const good = t => t === 'rare' || t === 'legendary';
      if (!good(tier) && s.pity + 1 >= BO.GACHA.pity) tier = 'rare';
      s.pity = good(tier) ? 0 : s.pity + 1;
      const item = BO.pick(BO.OUTFITS.filter(o => o.rarity === tier));
      const dup = s.owned.includes(item.id), refund = dup ? R[tier].refund : 0;
      if (dup) eco.earn(refund); else s.owned.push(item.id);
      eco.exp(5);
      eco.quest('gacha');
      return { item, tier, dup, refund };
    },
    rollDay() {
      if (BO.state.quests.date !== today()) BO.state.quests = { date: today(), done: {}, claimed: {} };
    },
    tick(dt, sleeping) {              // dt tính bằng giây
      const s = BO.state.stats;
      for (const k in s) {
        if (k === 'energy' && sleeping) continue;
        const slow = (sleeping ? 0.4 : 1) * (BO.state.sick ? C.sick.decay : 1);
        s[k] = clamp(s[k] - BO.STATS[k].decay * slow * dt / 60, 0, 100);
      }
      BO.emit('stats');
    },
    low: k => BO.state.stats[k] < C.lowStat,
  };
})();
