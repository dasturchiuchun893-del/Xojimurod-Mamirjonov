/* Missiyalar. Yangi missiya qo'shish: CC.MISSIONS massiviga obyekt qo'shing.
   Qadam turlari: goto, car, deliver, hold, collect, escape, fight, race, pickup */
'use strict';
(function () {
const at = (g, id, dx = 0, dz = 0) => ({ x: g.world.places[id].x + dx, z: g.world.places[id].z + dz });
const R = (i, j, dx = 0, dz = 3.8) => ({ x: i * 80 + dx, z: j * 80 + dz });
CC.MISSIONS = [
  { id: 'm1', main: true, name: '1. Yangi hayot', desc: 'Shaharga yangi keldingiz. Atrof bilan tanishing.', start: g => at(g, 'safehouse', 8), money: 1500, xp: 200,
    steps: g => [{ t: 'goto', at: at(g, 'clothing'), text: 'Kiyim do‘koniga boring (GPS chizig‘i bo‘ylab). Yo‘ldagi istalgan mashinaga E bilan chiqing.' }, { t: 'goto', at: at(g, 'dealer'), text: 'Endi avtosalonni ko‘ring' }] },
  { id: 'm2', main: true, name: '2. Birinchi buyurtma', desc: 'Ustaga sport mashinasi kerak. Savol bermang.', start: g => at(g, 'dealer', 10), money: 4000, xp: 350,
    steps: g => [{ t: 'car', car: 'sport', color: '#f2b705', at: R(6, 3, 30), text: 'Sariq Falcon GT ni egallang', wanted: 1 }, { t: 'deliver', at: at(g, 'tuning'), text: 'Mashinani tuning ustaxonasiga yetkazing' }] },
  { id: 'm3', main: true, name: '3. Sirli posilkalar', desc: 'Vaqt tugamasidan uchta posilkani yig‘ing.', start: g => at(g, 'pizza', 10), money: 6000, xp: 400,
    steps: g => [{ t: 'car', car: 'van', color: '#f4f4f6', at: at(g, 'pizza', -12, -8), text: 'Furgonga o‘tiring' }, { t: 'collect', pts: [R(5, 2, 20), R(8, 4, 3.8, 30), R(7, 7, 40)], limit: 150, text: 'Posilkalarni yig‘ing' }, { t: 'deliver', at: at(g, 'warehouse'), text: 'Furgonni omborga olib boring' }] },
  { id: 'm4', main: true, name: '4. Ko‘cha qiroli', desc: 'Neon klub egasi poyga uyushtirdi. Mashinada boring!', start: g => at(g, 'club', 10), money: 9000, xp: 450,
    steps: () => [{ t: 'goto', at: R(8, 7), needCar: true, text: 'Mashinada start chizig‘iga boring' }, { t: 'race', pts: [R(8, 10), R(4, 10), R(4, 8), R(1, 8), R(1, 4), R(5, 4), R(5, 7), R(8, 7)], limit: 105, text: 'Nazorat nuqtalaridan o‘ting' }] },
  { id: 'm5', main: true, name: '5. Ombor uchun jang', desc: '“Qizil Ilonlar” bandasi omborni egallab oldi. LMB — zarba/otish, 2 — blaster.', start: g => at(g, 'gunshop', 10), money: 11000, xp: 500, gift: true,
    steps: g => [{ t: 'goto', at: at(g, 'warehouse', 0, -30), text: 'Omborga yaqinlashing' }, { t: 'fight', pts: [[-14, -6], [-7, 2], [3, -4], [11, 1], [15, -8]].map(o => at(g, 'warehouse', o[0], o[1])), text: 'Banda a’zolarini yeng' }] },
  { id: 'm6', main: true, name: '6. Bankni razvedka qilish', desc: 'Katta ishdan oldin Kristall Bankni o‘rganish kerak.', start: g => at(g, 'penthouse', 10), money: 8000, xp: 500,
    steps: g => [{ t: 'collect', pts: [at(g, 'bank', -26, -8), at(g, 'bank', 26, -8), R(6, 5, 3.8, 40), R(7, 5, -3.8, 40)], text: 'Bank atrofidagi 4 nuqtani skanerlang' }, { t: 'goto', at: at(g, 'safehouse'), text: 'Kvartiraga qaytib reja tuzing' }] },
  { id: 'm7', main: true, level: 4, name: '7. FINAL: Kristall seyf', desc: 'Afsonaviy energiya kristallari bank seyfida. Tayyorlaning: 4 yulduz!', start: g => at(g, 'safehouse', 8), money: 60000, xp: 2000,
    steps: g => [{ t: 'car', car: 'van', color: '#15161a', at: at(g, 'safehouse', -4, -14), text: 'Qora furgonga o‘tiring' }, { t: 'goto', at: at(g, 'bank', 0, -6), text: 'Kristall Bankka boring' }, { t: 'hold', at: at(g, 'bank', 0, 2), secs: 20, r: 6, wanted: 4, onFoot: true, text: 'Piyoda tushing va kvant seyfni buzing (doira ichida turing)' }, { t: 'collect', pts: [at(g, 'bank', -11, -2), at(g, 'bank', 10, -5), at(g, 'bank', 2, -10)], text: 'Sochilgan kristallarni yig‘ing' }, { t: 'escape', text: 'Politsiyadan qutuling! (Tuning ustaxonasi yordam beradi)' }, { t: 'goto', at: at(g, 'safehouse'), text: 'Kristallarni uyga olib keling' }] },
  { id: 'taxi', name: 'Taksi', desc: 'Yo‘lovchini manziliga yetkazing (mashina kerak).', start: g => at(g, 'hospital', 12), xp: 90,
    steps(g) { const a = randomRoad(g.player, 80, 250), b = randomRoad(a, 200, 500); this.money = 300 + CC.dist(a.x, a.z, b.x, b.z) * 3 | 0; return [{ t: 'goto', at: a, needCar: true, stop: true, r: 6, text: 'Yo‘lovchini oling (to‘xtang)' }, { t: 'goto', at: b, needCar: true, stop: true, r: 6, limit: 100, text: 'Yo‘lovchini manzilga yetkazing' }]; } },
  { id: 'order', name: 'Mashina buyurtmasi', desc: 'Tasodifiy mashinani topib ustaxonaga haydang.', start: g => at(g, 'tuning', 12), xp: 160,
    steps(g) { const type = CC.pick(['suv', 'sport', 'super', 'sedan']); this.money = 1500 + CC.DATA.vehicles[type].price * .06 | 0; return [{ t: 'car', car: type, color: CC.pick(CC.DATA.paints), at: randomRoad(g.player, 150, 450), wanted: 2, text: CC.DATA.vehicles[type].name + ' ni egallang' }, { t: 'deliver', at: at(g, 'tuning'), text: 'Ustaxonaga yetkazing' }]; } },
  { id: 'courier', name: 'Pitsa kuryeri', desc: '3 manzilga issiq pitsa yetkazing.', start: g => at(g, 'pizza', -10), money: 1200, xp: 120,
    steps(g) { return [{ t: 'collect', pts: [randomRoad(g.player, 60, 200), randomRoad(g.player, 100, 300), randomRoad(g.player, 100, 300)], limit: 160, text: 'Pitsalarni yetkazing' }]; } },
  { id: 'brawl', name: 'Ko‘cha tartibi', desc: 'Bog‘dagi bezorilarni quvib chiqaring.', start: g => at(g, 'police', 12), money: 2200, xp: 200,
    steps: () => [{ t: 'goto', at: { x: 2 * 80 + 40, z: 8 * 80 + 20 }, text: 'Bog‘ga boring' }, { t: 'fight', pts: [[-12, 0], [10, 4], [-4, 12], [8, -6]].map(o => ({ x: 200 + o[0], z: 672 + o[1] })), text: 'Bezorilarni yeng' }] }
];
function randomRoad(from, min, max) {
  for (let k = 0; k < 60; k++) { const p = R(Math.random() * 12 | 0, Math.random() * 13 | 0, CC.rand(15, 65)); const d = CC.dist(p.x, p.z, from.x, from.z); if (d > min && d < max) return p; }
  return R(6, 6, 40);
}

CC.Missions = class {
  constructor(game) { this.g = game; this.done = []; this.active = null; this.cool = 0; }
  nextMain() { return CC.MISSIONS.find(m => m.main && !this.done.includes(m.id)); }
  available() { const n = this.nextMain(); return CC.MISSIONS.filter(m => !m.main || m === n); }
  start(m) {
    const g = this.g; if (this.active) return g.ui.toast('Avval joriy missiyani tugating yoki bekor qiling');
    if (m.level && g.economy.level < m.level) return g.ui.toast(`Bu missiya uchun ${m.level}-level kerak. Qo‘shimcha topshiriqlarni bajaring.`);
    const inst = Object.assign({}, m); inst.list = inst.steps(g);
    this.active = { m: inst, i: -1, car: null, foes: [] };
    if (m.gift) { const p = g.player; p.hasGun = true; p.ammo = Math.max(p.ammo, 45); p.weapon = 1; p.armor = 100; }
    g.ui.banner(m.name, m.desc, '#ffd23f'); this.next(); g.net.emit('mission:start', { id: m.id });
  }
  next() {
    const g = this.g, a = this.active; a.i++;
    if (a.i >= a.m.list.length) return this.complete();
    const s = a.step = Object.assign({}, a.m.list[a.i]); s.time = s.limit; s.held = 0; s.index = 0;
    if (s.pts) s.pts = s.pts.slice();
    if (s.t === 'car') {
      for (const c of g.traffic.cars.slice()) if (c !== g.player.car && CC.dist(c.x, c.z, s.at.x, s.at.z) < 7) g.traffic.remove(c);
      const car = new CC.Car(g, s.car, s.at.x, s.at.z, Math.PI / 2, s.color); car.keep = car.mission = true; a.car = g.traffic.add(car);
    }
    if (s.t === 'fight') a.foes = s.pts.map(p => g.crowd.hostile(p.x, p.z));
    if (s.t === 'hold' && s.wanted) g.police.setWanted(s.wanted);
    this.route();
  }
  target() {
    const a = this.active;
    if (!a) return null;
    const s = a.step, p = this.g.player;
    if (s.t === 'car') return a.car;
    if (s.t === 'race') return s.pts[s.index];
    if (s.t === 'collect') return s.pts.slice().sort((q, r) => CC.dist(q.x, q.z, p.x, p.z) - CC.dist(r.x, r.z, p.x, p.z))[0];
    if (s.t === 'fight') return a.foes.find(f => !f.down) || null;
    if (s.t === 'escape') return null;
    return s.at;
  }
  route() { this.g.routeT = 0; }
  update(dt) {
    const g = this.g, p = g.player; this.cool -= dt;
    const a = this.active; if (!a) return;
    const s = a.step, near = (q, r) => CC.dist(p.x, p.z, q.x, q.z) < r;
    if (a.car && (a.car.dead || !g.traffic.cars.includes(a.car))) return this.fail('Mashina yo‘q qilindi');
    if (s.limit) { s.time -= dt; if (s.time <= 0) return this.fail('Vaqt tugadi'); }
    if (s.t === 'goto') { if (near(s.at, s.r || 5) && (!s.needCar || p.car) && (!s.stop || Math.abs(p.car.speed()) < 3)) this.next(); }
    else if (s.t === 'car') { if (p.car === a.car) { if (s.wanted) g.police.setWanted(s.wanted); this.next(); } }
    else if (s.t === 'deliver') { if (near(s.at, 7) && p.car === a.car && Math.abs(p.car.speed()) < 4) { const c = a.car; g.exitCar(); g.traffic.remove(c); a.car = null; this.next(); } }
    else if (s.t === 'hold') {
      if (near(s.at, s.r || 5) && (!s.onFoot || !p.car)) s.held += dt;
      g.ui.progress(s.held / s.secs);
      if (s.held >= s.secs) { g.ui.progress(0); CC.Audio.sfx('win'); this.next(); }
    } else if (s.t === 'collect') {
      const i = s.pts.findIndex(q => near(q, p.car ? 6 : 3)); if (i >= 0) { s.pts.splice(i, 1); CC.Audio.sfx('cash'); this.route(); if (!s.pts.length) this.next(); }
    } else if (s.t === 'race') { if (near(s.pts[s.index], 10) && p.car) { s.index++; CC.Audio.sfx('cash'); this.route(); if (s.index >= s.pts.length) this.next(); } }
    else if (s.t === 'fight') { if (a.foes.every(f => f.down)) this.next(); }
    else if (s.t === 'escape') { if (!g.police.stars) this.next(); }
  }
  complete() {
    const g = this.g, m = this.active.m; this.cleanup();
    if (m.main && !this.done.includes(m.id)) this.done.push(m.id);
    g.economy.earn(m.money, 'Missiya mukofoti'); g.ui.banner('MISSIYA BAJARILDI', `+$${m.money.toLocaleString('en-US')}  •  +${m.xp} XP`, '#7dff8a'); CC.Audio.sfx('win'); g.economy.xp(m.xp);
    this.cool = 3; g.save.write(true);
  }
  fail(why) { this.cleanup(); this.g.ui.banner('MISSIYA BARBOD', why, '#ff4d5e'); CC.Audio.sfx('fail'); this.cool = 3; }
  cleanup() {
    const a = this.active; if (!a) return; this.active = null; this.g.ui.progress(0); this.g.crowd.hostiles.length = 0;
    if (a.car) { a.car.mission = false; a.car.keep = false; }
    this.g.routeT = 0;
  }
  hud() {
    const a = this.active; if (!a) return '';
    const s = a.step; let extra = '';
    if (s.t === 'collect') extra = ` (qoldi: ${s.pts.length})`;
    if (s.t === 'race') extra = ` (${s.index}/${s.pts.length})`;
    if (s.t === 'fight') extra = ` (qoldi: ${a.foes.filter(f => !f.down).length})`;
    if (s.limit) extra += ` — ⏱ ${Math.ceil(s.time)} s`;
    return `<h4>${a.m.name}</h4>${s.text}${extra}`;
  }
  draw(R, time) {
    const g = this.g, a = this.active;
    if (!a) { if (this.cool <= 0) for (const m of this.available()) { const q = m.start(g); if (CC.dist(q.x, q.z, g.player.x, g.player.z) < 200) g.fx.marker(R, q.x, q.z, 1.5, m.main ? '#ffd23f' : '#35e0ff', time, 3); } return; }
    const s = a.step;
    if (s.t === 'collect') for (const q of s.pts) g.fx.marker(R, q.x, q.z, 1.5, '#7ef0ff', time, 4);
    else if (s.t === 'fight') for (const f of a.foes) { if (!f.down) g.fx.marker(R, f.x, f.z, .6, '#ff3344', time, 2.4); }
    else { const t = this.target(); if (t) g.fx.marker(R, t.x, t.z, s.t === 'race' ? 6 : s.r || (s.t === 'car' ? 2.6 : 4), '#ffd23f', time, s.t === 'car' ? 2 : 5); }
  }
};
})();
