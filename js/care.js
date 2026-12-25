/* Bệnh và chăm sóc. Để đói, để bẩn, thiếu ngủ hoặc tắm xong không lau khô thì nguy cơ (state.risk) tăng dần, tới 100 là ốm.
   Khỏi bệnh bằng cách làm hết các việc của bệnh đó (BO.SICK trong config.js). Bunny không bao giờ chết,
   và luôn chữa được dù hết xu: thuốc được tặng, nguyên liệu nấu cháo có trong giỏ thăm bệnh. */
{
  const A = id => BO.assets.html(id), sfx = n => BO.audio.sfx(n), N = BO.NAME, C = BO.CONFIG.sick;
  const btn = document.getElementById('sickBtn');
  const TASKS = {
    check: { name: 'Đo nhiệt độ', icon: 'thermo', note: () => 'Khám xem bị bệnh gì', go: 'Khám' },
    med:   { name: 'Uống thuốc', icon: 'aid', note: () => `Cần ${medOf().name}`, go: 'Chọn thuốc' },
    cloth: { name: 'Chườm khăn mát', icon: 'wetcloth', note: () => 'Đắp lên trán cho hạ sốt', go: 'Chườm' },
    bag:   { name: 'Chườm túi ấm', icon: 'icebag', note: () => 'Đặt lên bụng cho đỡ đau', go: 'Chườm' },
    food:  { name: 'Ăn cháo hoặc uống trà gừng', icon: 'porridge', note: () => 'Tự nấu ở nhà bếp', go: 'Nấu' },
    rest:  { name: 'Ngủ nghỉ trên giường', icon: 'toBed', note: () => `Ngủ khoảng ${C.rest} giây`, go: 'Đi ngủ' },
  };
  const ill = () => BO.state.sick, kind = () => BO.SICK[ill().type];
  const medOf = () => BO.MEDS.find(m => m.id === kind().med);
  const todo = () => kind().tasks.filter(t => !ill().done[t]);
  let nag = 5;

  function sync() {
    const s = ill();
    btn.hidden = !s;
    if (s) btn.querySelector('b').textContent = `${kind().tasks.length - todo().length}/${kind().tasks.length}`;
    BO.pet.syncLook();
  }
  function start(type) {
    const s = BO.state;
    s.sick = { type, done: {}, rest: 0 }; s.risk = 0; nag = 6;
    if (kind().tasks.includes('food')) for (const id of ['rice', 'carrot', 'veg']) s.pantry[id] = (s.pantry[id] || 0) + 1;      // giỏ thăm bệnh
    sfx(kind().sfx); sync(); BO.rooms.refreshTray(); BO.store.save();
    if (!BO.pet.fsm.is('sleep')) BO.pet.say('Mình thấy trong người khó chịu quá…', 4200);
    BO.ui.toast(`${N} bị ốm rồi! Chạm nút Chăm sóc để giúp nhé`);
  }
  function done(task) {
    const s = ill();
    if (!s || s.done[task]) return;
    s.done[task] = true;
    const c = BO.pet.center(); BO.fx.text('Khoẻ hơn rồi!', c.x, c.y - 80, 'food'); BO.fx.burst('heart', c.x, c.y - 40, 6);
    BO.eco.exp(8); sync(); BO.rooms.refreshTray(); BO.store.save();
    if (s.done.check && !todo().length) cure();
  }
  function cure() {
    const { coin, exp, fun } = C.reward, c = BO.pet.center();
    BO.state.sick = null; BO.state.risk = -C.immune;
    BO.eco.earn(coin); BO.eco.stat('fun', fun); BO.eco.exp(exp);
    sync(); BO.rooms.refreshTray(); BO.store.save(); sfx('rare');
    if (BO.pet.fsm.is('sleep')) BO.pet.wake(); else BO.pet.fsm.go('happy', 'dance');
    BO.fx.burst('star', c.x, c.y - 60, 14, { spread: 170, size: 32, ms: 1200 });
    BO.pet.say('Mình khoẻ lại rồi! Cảm ơn bạn nhiều nha!', 4200);
    BO.ui.toast(`${N} đã khỏi bệnh! Thưởng ${coin} xu và ${exp} EXP`);
  }

  /* ---------- Từng việc chăm sóc ---------- */
  const ready = () => { if (BO.pet.fsm.is('sleep')) BO.pet.wake(); return BO.pet.fsm.is('idle', 'happy', 'open'); };
  const acts = {
    check: () => ready() && BO.pet.treat('thermo', 'mouth', 1900, () => { done('check'); sfx('level'); BO.pet.say(`Mình bị ${kind().name.toLowerCase()}. ${kind().line}`, 4600); BO.ui.toast(`${N} bị ${kind().name.toLowerCase()}. Xem việc cần làm ở nút Chăm sóc`); }),
    cloth: () => ready() && BO.pet.treat('wetcloth', 'brow', 1300, () => { done('cloth'); ill() && BO.pet.say('Mát trán quá, dễ chịu ghê'); }),
    bag: () => ready() && BO.pet.treat('icebag', 'belly', 1800, () => { done('bag'); ill() && BO.pet.say('Ấm bụng rồi, đỡ đau hẳn'); }),
    med: () => sheet('meds'),
    food() {
      const d = BO.DISHES.find(d => d.heal && BO.state.dishes[d.id]);
      if (d) return ready() && BO.pet.feed(d);
      BO.rooms.go('kitchen', true); BO.kitchen.open('cook');
    },
    rest() { BO.rooms.go('bedroom', true); if (!BO.pet.fsm.is('sleep')) BO.pet.sleep(); },
  };
  function give(id) {
    const m = BO.MEDS.find(m => m.id === id), s = ill();
    if (!s || !ready()) return false;
    const no = text => { BO.pet.fsm.go('refuse'); sfx('no'); BO.pet.say(text, 3400); return false; };
    if (!s.done.check) return no('Đo nhiệt độ cho mình trước đã');
    if (s.done.med) return no('Mình uống thuốc rồi mà');
    if (medOf() !== m) return no(`Thuốc này không trị ${kind().name.toLowerCase()} đâu`);
    const free = BO.state.coin < m.price;            // hết xu thì được tặng, để lúc nào cũng chữa được
    if (!free) BO.eco.spend(m.price);
    return BO.pet.treat(id, 'mouth', 1500, () => { sfx('gulp'); done('med'); ill() && BO.pet.say(free ? 'Thuốc được tặng nè, cảm ơn cô y tá!' : 'Đắng quá… nhưng mình uống hết rồi!'); });
  }

  /* ---------- Bảng chăm sóc ---------- */
  function sheet(view) {
    const s = ill();
    if (!s) return BO.ui.sheet('Tủ thuốc', `<p class="center"><b>${N} đang khoẻ mạnh!</b><br>Giữ các chỉ số trên 25% và lau khô sau khi tắm để không bị ốm.</p>
      <ul class="recipes ills">${Object.values(BO.SICK).map(k => { const m = BO.MEDS.find(m => m.id === k.med); return `<li><span class="pic">${A(m.id)}</span><div><strong>${k.name}</strong><small>${k.why}</small><small>Chữa bằng ${m.name}</small></div></li>`; }).join('')}</ul>`);
    if (view === 'meds') return BO.ui.sheet('Chọn thuốc', `<p class="center">${s.done.check ? `${N} bị <b>${kind().name.toLowerCase()}</b>. Chọn đúng loại thuốc nhé.` : 'Đo nhiệt độ trước để biết cần thuốc nào.'}</p>
      <div class="stalls meds">${BO.MEDS.map(m => `<button type="button" class="stall" data-med="${m.id}" ${s.done.check ? '' : 'disabled'}><span class="pic">${A(m.id)}</span><b>${m.name}</b><small>${m.note}</small><span class="rew">${BO.state.coin < m.price ? 'Được tặng' : A('coin') + m.price}</span></button>`).join('')}</div>
      <div class="row tight"><button type="button" class="btn plain" id="careBack">Quay lại</button></div>`, root => {
      root.querySelectorAll('[data-med]').forEach(b => b.onclick = () => { BO.ui.closeSheet(); give(b.dataset.med); });
      root.querySelector('#careBack').onclick = () => sheet();
    });
    const k = kind(), known = s.done.check, list = known ? k.tasks : ['check'];
    BO.ui.sheet(`Chăm sóc ${N}`, `<p class="center">${known ? `${N} bị <b>${k.name.toLowerCase()}</b>. ${k.why}.<br>Làm hết các việc dưới đây là khỏi.` : `${N} đang mệt. Khám trước để biết cần chăm sóc thế nào.`}</p>
      <ul class="recipes care">${list.map(t => `<li class="${s.done[t] ? 'ok' : ''}"><span class="pic">${A(t === 'med' && known ? k.med : TASKS[t].icon)}</span><div><strong>${TASKS[t].name}</strong><small>${s.done[t] ? 'Đã xong' : TASKS[t].note()}</small></div>${s.done[t] ? `<span class="tick">${A('i_check')}</span>` : `<button type="button" class="btn" data-task="${t}">${TASKS[t].go}</button>`}</li>`).join('')}</ul>`, root => {
      root.querySelectorAll('[data-task]').forEach(b => b.onclick = () => { BO.audio.unlock(); const t = b.dataset.task; if (t !== 'med') BO.ui.closeSheet(); acts[t](); });
    });
  }
  btn.onclick = () => { BO.audio.unlock(); sfx('click'); sheet(); };

  BO.care = {
    start, sync, open: sheet, done,
    /* Món trong khay phòng ngủ: việc nào chưa làm thì hiện món đó, kéo lên người Bunny hoặc chạm */
    tray() {
      const s = ill(), list = [{ id: 'aid', name: s ? 'Chăm sóc' : 'Tủ thuốc', tap: () => sheet() }];
      if (!s) return list;
      const t = todo();
      if (!s.done.check) return [...list, { id: 'thermo', name: 'Nhiệt kế', tap: acts.check }];
      if (t.includes('med')) list.push(...BO.MEDS.map(m => ({ id: m.id, name: m.name, price: m.price, gift: BO.state.coin < m.price, dose: () => give(m.id) })));
      for (const k of ['cloth', 'bag']) if (t.includes(k)) list.push({ id: TASKS[k].icon, name: TASKS[k].name, tap: acts[k] });
      if (t.includes('food')) list.push(...BO.kitchen.dishes(true));
      return list;
    },
    update(dt) {                    // gọi mỗi nửa giây khi đang ở trong phòng
      const s = BO.state, P = BO.pet;
      if (s.sick) {
        if (P.fsm.is('sleep') && todo().includes('rest') && (s.sick.rest += dt) >= C.rest) { done('rest'); if (s.sick && s.stats.energy > 90) P.wake(); }
        if (!P.fsm.is('idle') || BO.ui.busy() || (nag -= dt) > 0) return;
        nag = 13; const c = P.mouth(), k = kind();
        sfx(k.sfx); P.play('shake'); BO.fx.text(k.cry, c.x + 50, c.y - 30, 'bad'); if (Math.random() < .5) P.say(s.sick.done.check ? k.line : 'Mình mệt quá, khám cho mình với', 3200);
        return;
      }
      const low = ['hunger', 'hygiene', 'energy'].filter(BO.eco.low);
      const add = low.reduce((n, k) => n + C.risk * (s.stats[k] < 10 ? 2 : 1), 0) + (P.wet ? C.wet : 0);
      s.risk = add ? s.risk + add * dt / 60 : s.risk > 0 ? Math.max(0, s.risk - C.ease * dt / 60) : s.risk;
      if (s.risk < 100 || !P.fsm.is('idle', 'sleep') || BO.ui.busy()) return;
      const worst = low.sort((a, b) => s.stats[a] - s.stats[b])[0];
      start(P.wet || !worst ? 'cold' : { hunger: 'tummy', hygiene: 'cold', energy: 'fever' }[worst]);
    },
  };
  BO.on('fed', d => { if (ill() && d.heal && kind().tasks.includes('food')) done('food'); });
}
