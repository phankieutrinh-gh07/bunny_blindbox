/* Âm thanh. Nhạc và tiếng có sẵn được tổng hợp bằng Web Audio, không cần file.
   Muốn dùng file nhạc riêng thì sửa js/sounds.js, không cần sửa file này. */
(() => {
  const CFG = { music: [], at: {}, sfx: {}, musicVolume: .5, sfxVolume: .8, builtIn: true, ...BO.SOUND };
  CFG.sfx = { ...CFG.sfx };
  let ctx = null, mute = false, master, bgmBus, sfxBus, noiseBuf;      // mute = máy này không mở được âm thanh
  let timer = 0, step = 0, nextAt = 0, tune = null, place = 'menu';      // tune = bài đang phát, place = đang ở phòng hoặc game nào
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);

  /* mel: nốt MIDI theo từng bước, 0 = nghỉ. bass: mỗi ô nhịp một nốt gốc + kiểu hợp âm */
  const TRACKS = [
    { name: 'Nắng trên lá', bpm: 104, div: 2, bar: 8, wave: 'triangle',
      mel: [76,0,79,81, 0,79,76,0,  74,0,76,79, 0,74,72,0,  69,0,72,74, 0,76,74,0,  71,0,74,79, 0,78,74,0],
      bass: [[48,4,7],[45,3,7],[41,4,7],[43,4,7]] },
    { name: 'Giọt mưa nhỏ', bpm: 126, div: 1, bar: 3, wave: 'sine',
      mel: [81,0,77, 74,0,77, 79,76,0, 72,0,0,  77,0,74, 70,0,74, 76,79,76, 77,0,0],
      bass: [[53,4,7],[50,3,7],[48,4,7],[48,4,7],[46,4,7],[43,3,7],[48,4,7],[53,4,7]] },
    { name: 'Đêm đom đóm', bpm: 72, div: 2, bar: 8, wave: 'sine',
      mel: [74,0,0,78, 0,0,81,0,  79,0,0,78, 0,74,0,0,  71,0,0,74, 0,0,79,0,  78,0,76,0, 73,0,0,0],
      bass: [[50,4,7],[47,3,7],[43,4,7],[45,4,7]] },
  ];

  const MINE = CFG.music.map(m => typeof m === 'string' ? { file: m } : m).filter(m => m?.file).map(m => ({ name: m.name || m.file.replace(/\.\w+$/, ''), file: m.file, volume: m.volume }));
  const LIST = [...MINE, ...(CFG.builtIn || !MINE.length ? TRACKS : [])];

  function tone(f, t, d, { type = 'sine', g = 0.2, to = f, out = sfxBus, a = 0.008 } = {}) {
    const o = ctx.createOscillator(), v = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + d);
    v.gain.setValueAtTime(0.0001, t);
    v.gain.exponentialRampToValueAtTime(g, t + a);
    v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(out);
    o.start(t); o.stop(t + d + 0.02);
  }
  function noise(t, d, freq, g = 0.2, q = 1) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), v = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true;
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    v.gain.setValueAtTime(g, t);
    v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(v).connect(sfxBus);
    s.start(t, Math.random()); s.stop(t + d);
  }

  const SFX = {
    click:   t => tone(620, t, 0.07, { to: 880, g: 0.12 }),
    pop:     t => tone(380, t, 0.1, { to: 1100, g: 0.2 }),
    coo:     t => { tone(520, t, 0.22, { to: 700, g: 0.16 }); tone(700, t + 0.18, 0.26, { to: 560, g: 0.14 }); },
    giggle:  t => [880, 990, 830, 1040, 880].forEach((f, i) => tone(f, t + i * 0.085, 0.08, { to: f * 1.18, type: 'triangle', g: 0.2 })),
    flutter: t => { for (let i = 0; i < 6; i++) noise(t + i * 0.05, 0.04, 1500 + i * 150, 0.25, 2); tone(900, t, 0.3, { to: 1300, g: 0.08 }); },
    boing:   t => { tone(180, t, 0.16, { to: 520, type: 'triangle', g: 0.28 }); tone(520, t + 0.15, 0.24, { to: 210, type: 'triangle', g: 0.2 }); },
    chew:    t => { noise(t, 0.09, 900, 0.5, 1.4); noise(t + 0.09, 0.07, 1700, 0.3, 1.4); },
    gulp:    t => tone(300, t, 0.18, { to: 130, g: 0.3 }),
    bubble:  t => tone(300 + Math.random() * 500, t, 0.08, { to: 1200 + Math.random() * 500, g: 0.08 }),
    water:   t => noise(t, 0.22, 2600, 0.14, 0.6),
    rub:     t => noise(t, 0.1, 700, 0.18, 0.8),
    coin:    t => { tone(988, t, 0.08, { type: 'square', g: 0.06 }); tone(1319, t + 0.08, 0.26, { type: 'square', g: 0.06 }); },
    level:   t => [72, 76, 79, 84, 88].forEach((n, i) => tone(hz(n), t + i * 0.1, 0.35, { type: 'triangle', g: 0.2 })),
    no:      t => { tone(320, t, 0.12, { to: 260, type: 'triangle', g: 0.2 }); tone(260, t + 0.13, 0.18, { to: 190, type: 'triangle', g: 0.2 }); },
    yawn:    t => tone(360, t, 0.8, { to: 200, a: 0.25, g: 0.18 }),
    snore:   t => { noise(t, 0.6, 220, 0.18, 3); tone(620, t + 0.75, 0.35, { to: 480, g: 0.04 }); },
    rustle:  t => { for (let i = 0; i < 7; i++) noise(t + i * 0.09, 0.07, 2600 + (i % 3) * 700, 0.2, 0.9); },
    tear:    t => { noise(t, 0.28, 3200, 0.4, 0.7); tone(300, t + 0.05, 0.2, { to: 1400, g: 0.12 }); },
    /* Tiếng xé: nhiều hạt ngắn phát theo tốc độ tay kéo */
    rip:     t => { noise(t, .055, 1500 + Math.random() * 1500, .42, .7); noise(t + .012, .03, 4200 + Math.random() * 1800, .2, 1); },
    foil:    t => { noise(t, .04, 5200 + Math.random() * 2600, .3, 1.3); noise(t + .015, .025, 2600 + Math.random() * 900, .16, 2); },
    thump:   t => { tone(130, t, .16, { to: 48, g: .5 }); noise(t, .07, 420, .4, .8); },
    lid:     t => { noise(t, .1, 800, .35, .7); tone(210, t + .03, .16, { to: 520, type: 'triangle', g: .16 }); noise(t + .12, .2, 1500, .1, .5); },
    rare:    t => [76, 81, 85, 88, 93].forEach((n, i) => tone(hz(n), t + i * 0.09, 0.5, { type: 'triangle', g: 0.18 })),
    whoosh:  t => noise(t, 0.2, 900, 0.16, 0.5),
    drum:    t => { tone(170, t, 0.16, { to: 60, g: 0.5 }); noise(t + 0.18, 0.09, 2400, 0.25); tone(170, t + 0.32, 0.16, { to: 60, g: 0.5 }); },
    lullaby: t => [79, 76, 72, 74, 76, 72].forEach((n, i) => tone(hz(n), t + i * 0.26, 0.6, { g: 0.14 })),
    sizzle:  t => noise(t, 0.26, 3800, 0.13, 0.6),
    sneeze:  t => { tone(420, t, 0.3, { to: 760, a: 0.18, g: 0.14 }); noise(t + 0.32, 0.16, 2400, 0.45, 0.7); tone(700, t + 0.32, 0.14, { to: 260, type: 'triangle', g: 0.2 }); },
    cough:   t => { for (const d of [0, 0.24]) { noise(t + d, 0.11, 900, 0.4, 0.9); tone(300, t + d, 0.1, { to: 180, type: 'triangle', g: 0.16 }); } },
    rumble:  t => { for (let i = 0; i < 4; i++) tone(120 + (i % 2) * 40, t + i * 0.13, 0.14, { to: 70, g: 0.32 }); },
    tick:    t => tone(520, t, 0.04, { to: 600, g: 0.07 }),
    pew:     t => tone(900, t, 0.09, { to: 380, type: 'triangle', g: 0.07 }),
    cluck:   t => { tone(620, t, 0.06, { to: 900, type: 'triangle', g: 0.2 }); tone(760, t + 0.07, 0.12, { to: 420, type: 'triangle', g: 0.2 }); },
    honk:    t => { for (const d of [0, 0.17]) { tone(466, t + d, 0.12, { type: 'square', g: 0.05 }); tone(587, t + d, 0.12, { type: 'square', g: 0.04 }); } },
    bell:    t => { tone(1319, t, 0.3, { g: 0.12 }); tone(1047, t + 0.16, 0.5, { g: 0.12 }); },
    ouch:    t => tone(500, t, 0.25, { to: 150, type: 'sawtooth', g: 0.08 }),
  };

  /* ---------- File nhạc và tiếng của người làm game (js/sounds.js) ---------- */
  const DIR = 'assets/sound/', blobs = {}, urls = {}, broken = new Set();
  const pathOf = file => DIR + file.split('/').map(encodeURIComponent).join('/');
  /* Đọc cả file để tua và lặp được trên mọi máy chủ. Trả về null khi mở bằng cách bấm đúp index.html:
     lúc đó trình duyệt không cho đọc nội dung, chỉ cho thẻ Audio phát thẳng file. */
  const read = file => blobs[file] ||= (async () => {
    const data = BO.INLINE?.[DIR + file];
    if (data) {
      const raw = atob(data.slice(data.indexOf(',') + 1)), bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      return new Blob([bytes], { type: data.slice(5, data.indexOf(';')) });
    }
    if (location.protocol === 'file:') return null;
    const r = await fetch(pathOf(file));
    if (!r.ok) throw new Error(r.status);
    return r.blob();
  })();
  function warn(file) {
    if (broken.has(file)) return;
    broken.add(file); console.warn(`Không phát được ${DIR}${file}`);
    BO.ui?.toast(`Không mở được ${DIR}${file}. Xem lại tên và đuôi file`);
  }

  let song = null, ticket = 0;
  const HUSH = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';      // tiếng câm, để iPhone cho phép phát nhạc về sau
  async function playFile(tr) {
    const mine = ++ticket;
    try {
      const b = await read(tr.file);
      if (mine !== ticket || document.hidden) return;
      if (song.dataset.file !== tr.file) { song.src = b ? urls[tr.file] ||= URL.createObjectURL(b) : pathOf(tr.file); song.dataset.file = tr.file; }
      song.loop = true; song.volume = songVolume(tr);
      await song.play();
    } catch (e) {
      if (mine !== ticket || e.name === 'AbortError' || e.name === 'NotAllowedError') return;      // bị chặn thì lần chạm sau phát lại
      warn(tr.file); playBgm();                                                                    // file hỏng thì quay về nhạc có sẵn
    }
  }

  const clips = {}, loading = {};      // clips[tên] = AudioBuffer, hoặc mảng thẻ Audio khi mở bằng bấm đúp
  function drop(name) { warn(CFG.sfx[name]); delete CFG.sfx[name]; delete clips[name]; }
  async function loadClip(name) {
    try {
      const b = await read(CFG.sfx[name]);
      if (b) { clips[name] = await ctx.decodeAudioData(await b.arrayBuffer()); return; }
      const a = new Audio(pathOf(CFG.sfx[name])); a.preload = 'auto'; a.onerror = () => drop(name); clips[name] = [a];
    } catch { drop(name); }
  }
  function playClip(c) {
    if (!Array.isArray(c)) {
      const s = ctx.createBufferSource(), v = ctx.createGain();
      s.buffer = c; v.gain.value = CFG.sfxVolume; s.connect(v).connect(sfxBus); s.start(); return;
    }
    let a = c.find(a => a.paused || a.ended);
    if (!a) { if (c.length < 4) a = c[0].cloneNode(); else a = c.shift(); c.push(a); }      // tối đa 4 tiếng giống nhau cùng lúc
    a.currentTime = 0; a.volume = BO.clamp(CFG.sfxVolume * vol('sfx'), 0, 1); a.play().catch(() => {});
  }

  function schedule() {
    const tr = tune, dur = 60 / tr.bpm / tr.div;
    while (nextAt < ctx.currentTime + 0.35) {
      const i = step % tr.mel.length, bar = Math.floor(step / tr.bar) % tr.bass.length, b = step % tr.bar;
      const [root, third, fifth] = tr.bass[bar];
      if (tr.mel[i]) tone(hz(tr.mel[i]), nextAt, dur * 2.2, { type: tr.wave, g: 0.13, out: bgmBus, a: 0.015 });
      if (b === 0) tone(hz(root), nextAt, dur * tr.bar * 0.8, { g: 0.2, out: bgmBus, a: 0.03 });
      else if (tr.bar === 3 || b % 2 === 0) {
        const n = b % 4 === 0 ? fifth : third;
        tone(hz(root + 12 + n), nextAt, dur * 1.3, { g: 0.06, out: bgmBus, a: 0.02 });
      }
      nextAt += dur; step++;
    }
  }
  function choose() {
    const s = BO.state.settings, own = CFG.at[place], t = LIST[s.track] || LIST[0];
    if (!s.bgm) return null;
    if (own && !broken.has(own)) return { name: own, file: own };
    return t.file && broken.has(t.file) ? TRACKS[0] : t;
  }
  function playBgm() {
    if (!ctx) return;
    const next = choose();
    if (next?.name === tune?.name && next?.file === tune?.file) return;      // vẫn bài đó thì phát tiếp, không quay lại từ đầu
    tune = next; ticket++; clearInterval(timer); timer = 0; song?.pause();
    if (!tune) return;
    if (tune.file) { playFile(tune); return; }
    step = 0; nextAt = ctx.currentTime + 0.1;
    timer = setInterval(schedule, 100);
  }
  const ramp = (bus, v, t = 0.15) => bus.gain.setTargetAtTime(v, ctx.currentTime, t);
  const vol = k => BO.state.settings[k + 'Vol'] / 100;      // thanh kéo trong Cài đặt, 0 tới 1
  const songVolume = tr => BO.clamp((tr.volume ?? CFG.musicVolume) * vol('bgm'), 0, 1);

  function build(AC) {
    ctx = new AC();
    master = ctx.createDynamicsCompressor(); master.connect(ctx.destination);
    bgmBus = ctx.createGain(); bgmBus.gain.value = 0.55 * vol('bgm'); bgmBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = vol('sfx'); sfxBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ctx.resume().catch(() => {});
    if (MINE.length || Object.keys(CFG.at).length) { song = new Audio(HUSH); song.play().catch(() => {}); }
    for (const name in CFG.sfx) if (SFX[name]) loading[name] = loadClip(name);
  }

  BO.audio = {
    tracks: LIST.map(t => t.name),
    songs: MINE.map(t => t.file).join('|'),      // để biết danh sách nhạc riêng vừa đổi
    /* Ghi sai trong js/sounds.js thì báo để dễ sửa, rỗng là ổn */
    trouble() {
      if (!BO.SOUND) return 'File js/sounds.js ghi sai nên chưa đọc được. Xem lại dấu phẩy và dấu nháy';
      const bad = [...Object.keys(CFG.sfx).filter(k => !SFX[k]), ...Object.keys(CFG.at).filter(k => !['menu', ...Object.keys(BO.rooms.list), ...Object.keys(BO.mini.games)].includes(k))];
      return bad.length ? `js/sounds.js: không có tên “${bad.join(', ')}”, xem lại danh sách trong file` : '';
    },
    /* Trình duyệt chỉ cho phát tiếng sau thao tác đầu tiên của người chơi */
    unlock() {
      if (ctx) {
        if (document.hidden) return;
        if (ctx.state !== 'running') ctx.resume().catch(() => {});
        if (tune?.file && song.paused) playFile(tune);
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC || mute) return;
      try { build(AC); } catch (e) { ctx = null; mute = true; console.warn('Không mở được âm thanh:', e.message); return; }      // im lặng nhưng vẫn vào chơi được
      playBgm();
    },
    sfx(name) {
      if (!ctx || ctx.state !== 'running' || !BO.state.settings.sfx) return;
      if (clips[name]) return playClip(clips[name]);
      if (!CFG.sfx[name]) return SFX[name](ctx.currentTime + 0.005);
      const t = performance.now(); loading[name].then(() => { if (performance.now() - t < 600) BO.audio.sfx(name); });      // tiếng đầu tiên, file còn đang mở
    },
    /* Đổi nơi: tên phòng, tên mini-game hoặc 'menu' */
    place(name) { place = name; playBgm(); },
    setBgm(on) { const s = BO.state.settings; s.bgm = on; if (on) s.bgmVol ||= 50; if (ctx) { ramp(bgmBus, on ? 0.55 * vol('bgm') : 0, 0.05); playBgm(); } BO.store.save(); },
    setSfx(on) { const s = BO.state.settings; s.sfx = on; if (on) s.sfxVol ||= 50; if (ctx) ramp(sfxBus, vol('sfx'), 0.05); BO.store.save(); },
    /* k = 'bgm' hoặc 'sfx', v từ 0 tới 100 */
    setVol(k, v) {
      const s = BO.state.settings, on = v > 0, was = s[k];
      s[k + 'Vol'] = v; s[k] = on;
      if (!ctx) return;
      ramp(k === 'bgm' ? bgmBus : sfxBus, (k === 'bgm' ? 0.55 : 1) * v / 100, 0.05);
      if (k === 'bgm') { if (was !== on) playBgm(); if (tune?.file) song.volume = songVolume(tune); }
    },
    changeTrack(dir) {
      const s = BO.state.settings, n = LIST.length;
      s.track = (s.track + dir + n) % n;
      playBgm(); BO.store.save();
    },
    hidden(h) {
      if (!ctx) return;
      (h ? ctx.suspend() : ctx.resume()).catch(() => {});
      if (h) song?.pause(); else if (tune?.file) playFile(tune);
    },
  };
})();
