/* Yangi tuman: maktab, zal, MMA, yegulik magazini, stadion. Hayot tizimlari: ochlik, ovqat pishirish, zal, MMA,
   politsiya ishi, maktab (darslar, uy vazifa, telefon, sinf chati). */
'use strict';
(function () {
const C = CC.hex, T = CC.TEX;
const IDS = new Set(['grocery', 'gym', 'mma', 'school', 'pets']);
const BREEDS = {
  shiba: { gems: 120, name: 'Shiba Inu', price: 1800, col: '#d9a066', dark: '#6b4a2a', s: .9, ear: .1, model: 'shiba' },
  husky: { gems: 150, name: 'Husky', price: 2200, col: '#b9bcc4', dark: '#2b2d33', s: 1.05, ear: .12, model: 'husky' },
  pug: { name: 'Mops (pug)', price: 900, col: '#d8bf94', dark: '#3a2a1c', s: .75, ear: .05, model: 'pug' }
};
const dogCache = {};
function dogMesh(R, k) {
  if (dogCache[k]) return dogCache[k];
  const B = BREEDS[k], s = B.s, c = CC.hex(B.col), d = CC.hex(B.dark), b = new CC.MeshBuilder(), K = { color: c }, D = { color: d };
  const lite = c.map(v => Math.min(1, v * 1.18)), Lt = { color: lite };
  b.blob(0, 0, -.02 * s, .19 * s, .21 * s, .46 * s, K, 18, 12); b.blob(0, .03 * s, .24 * s, .22 * s, .25 * s, .24 * s, K, 16, 10); b.blob(0, -.02 * s, -.3 * s, .2 * s, .21 * s, .22 * s, K, 16, 10);
  b.blob(0, -.12 * s, .1 * s, .13 * s, .1 * s, .3 * s, Lt, 12, 8);
  if (k === 'shepherd') { b.blob(0, .12 * s, -.04 * s, .2 * s, .12 * s, .36 * s, D, 16, 8); b.blob(0, .06 * s, -.34 * s, .17 * s, .12 * s, .14 * s, D, 12, 6); }
  b.blob(0, .15 * s, .36 * s, .12 * s, .16 * s, .16 * s, K, 14, 8);
  b.blob(0, .27 * s, .5 * s, .14 * s, .15 * s, .17 * s, K, 18, 12);
  b.blob(0, .21 * s, .68 * s, .075 * s, .07 * s, .14 * s, k === 'bull' ? K : D, 14, 8); b.blob(0, .2 * s, .81 * s, .04 * s, .035 * s, .03 * s, { color: [.04, .04, .04] }, 10, 6);
  b.box(0, .15 * s, .74 * s, .045 * s, .02 * s, .1 * s, { color: [.8, .25, .3] });
  for (const sx of [-1, 1]) {
    b.blob(sx * .065 * s, .31 * s, .6 * s, .022, .022, .018, { color: [.05, .04, .03] }, 8, 5); b.blob(sx * .065 * s, .31 * s, .603 * s, .008, .008, .006, { color: [.95, .95, .9] }, 6, 4);
    b.box(sx * .085 * s, .43 * s, .44 * s, .04, B.ear * 1.6 * s + .1, .07, D); b.box(sx * .085 * s, .43 * s + B.ear * .9 * s + .06, .44 * s, .03, .06, .045, D);
  }
  b.blob(0, .2 * s, -.62 * s, .045, .05, .2 * s, K, 10, 6); b.blob(0, .26 * s, -.8 * s, .04, .05, .16 * s, D, 10, 6);
  const L = new CC.MeshBuilder(), ll = .4 * s; L.box(0, -ll / 2 + .04, 0, .085 * s, ll - .06, .085 * s, D); L.blob(0, -ll + .03, .03, .07 * s, .04 * s, .09 * s, { color: [.12, .09, .07] }, 10, 6);
  return dogCache[k] = { body: R.mesh(b), leg: R.mesh(L), ll, s };
}
function drawDog(R, k, x, y, z, yaw, ph, mv) {
  if (CC.Chars.drawAnimal(R, BREEDS[k].model, x, y, z, yaw, mv, ph)) return;
  const m = dogMesh(R, k), M = CC.M4, fx = Math.sin(yaw), fz = Math.cos(yaw), rx = -Math.cos(yaw), rz = Math.sin(yaw), hip = y + m.ll + .05;
  R.draw(m.body, M.compose(x, y + m.ll + .12 * m.s + .1, z, yaw, 0, 0), null, 0, 1, true);
  for (const [lx, lz, o] of [[-1, 1, 0], [1, 1, 3.14], [-1, -1, 3.14], [1, -1, 0]]) R.draw(m.leg, M.compose(x + rx * lx * .12 * m.s + fx * lz * .32 * m.s, hip, z + rz * lx * .12 * m.s + fz * lz * .32 * m.s, yaw, Math.sin(ph + o) * .7 * mv, 0), null, 0, 1, false);
}
const DAYS = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'];
const SUBJ = ['Matematika', 'Ona tili', 'Ingliz tili', 'Tarix', 'Biologiya', 'Geografiya', 'Fizika'];
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const money = n => '$' + Math.round(n).toLocaleString('en-US');
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const POOL = {
  'Ona tili': [['“Kitob” so‘zida nechta unli harf bor?', ['2', '1', '3'], 0], ['Qaysi gap to‘g‘ri yozilgan?', ['Men maktabga bordim', 'men Maktabga bordim', 'Men maktapga bordim'], 0], ['Sifat nimani bildiradi?', ['Belgini', 'Harakatni', 'Sonni'], 0]],
  'Ingliz tili': [['“Apple” o‘zbekchada?', ['Olma', 'Nok', 'Uzum'], 0], ['“Book” nima?', ['Kitob', 'Daftar', 'Ruchka'], 0], ['“Thank you” nima degani?', ['Rahmat', 'Salom', 'Xayr'], 0]],
  'Tarix': [['Amir Temur qaysi shaharda tug‘ilgan?', ['Kesh (Shahrisabz)', 'Xiva', 'Qo‘qon'], 0], ['Ulug‘bek nima bilan mashhur?', ['Astronomiya', 'Dengiz savdosi', 'Dehqonchilik'], 0], ['O‘zbekiston mustaqilligi qaysi yili?', ['1991', '1985', '2001'], 0]],
  'Biologiya': [['O‘simliklar nafas oladigan joy?', ['Barg og‘izchalari', 'Ildiz', 'Gul'], 0], ['Odam yuragi nechta kamerali?', ['4', '2', '3'], 0], ['Fotosintez uchun nima kerak?', ['Quyosh nuri', 'Qorong‘ulik', 'Tuz'], 0]],
  'Geografiya': [['Eng katta okean?', ['Tinch', 'Atlantika', 'Hind'], 0], ['O‘zbekiston poytaxti?', ['Toshkent', 'Samarqand', 'Buxoro'], 0], ['Everest qaysi tog‘ tizmasida?', ['Himolay', 'Alp', 'Ural'], 0]],
  'Fizika': [['Suvning qaynash harorati (°C)?', ['100', '50', '150'], 0], ['Kuch birligi?', ['Nyuton', 'Joul', 'Vatt'], 0], ['Yorug‘lik qayerda eng tez?', ['Vakuumda', 'Suvda', 'Shishada'], 0]]
};
const TOPIC = { 'Matematika': 'Hisoblash', 'Ona tili': 'Imlo va gap', 'Ingliz tili': 'Words & Phrases', 'Tarix': 'Buyuk bobolar', 'Biologiya': 'Tirik tabiat', 'Geografiya': 'Yer va okeanlar', 'Fizika': 'Fizik kattaliklar' };
function mkQ(subj, age) {
  let q, opts, a;
  if (subj === 'Matematika') {
    let ans;
    if (age < 10) { const x = ri(2, 12), y = ri(2, 9); q = `${x} + ${y} = ?`; ans = x + y; }
    else if (age < 14) { const x = ri(3, 12), y = ri(3, 12); q = `${x} × ${y} = ?`; ans = x * y; }
    else { const x = ri(2, 9), m = ri(2, 9), b = ri(1, 20); q = `${m}x + ${b} = ${m * x + b},  x = ?`; ans = x; }
    const s = new Set([ans]); while (s.size < 3) s.add(Math.max(0, ans + ri(-4, 4)));
    opts = shuffle([...s].map(String)); a = opts.indexOf(String(ans));
  } else {
    const it = POOL[subj][ri(0, POOL[subj].length - 1)], ca = it[1][it[2]]; q = it[0]; opts = shuffle(it[1].slice()); a = opts.indexOf(ca);
  }
  return { q, opts, a };
}
const RECIPES = [
  { n: 'Palov', need: { guruch: 2, gosht: 1, sabzi: 1 }, f: 60 }, { n: 'Sho‘rva', need: { gosht: 1, sabzi: 2 }, f: 45 },
  { n: 'Somsa', need: { un: 1, gosht: 1 }, f: 40 }, { n: 'Tuxum qovurma', need: { tuxum: 2 }, f: 22 }, { n: 'Non', need: { un: 1 }, f: 18 }
];
const ING = { guruch: ['Guruch', 8], gosht: ['Go‘sht', 20], sabzi: ['Sabzi', 4], un: ['Un', 6], tuxum: ['Tuxum', 5] };
const READY = [['Non', 5, 12], ['Somsa', 12, 28], ['Lag‘mon', 25, 45], ['Cola', 4, 6]];
const OPP = [
  { n: 'Yangi boshlovchi', hp: 80, dmg: [5, 11], fee: 50, prize: 220, xp: 80 }, { n: 'Havaskor', hp: 120, dmg: [8, 15], fee: 100, prize: 520, xp: 150 },
  { n: 'Professional', hp: 170, dmg: [12, 21], fee: 250, prize: 1500, xp: 320 }, { n: 'CHEMPION', hp: 240, dmg: [17, 28], fee: 600, prize: 4500, xp: 700 }
];
const VIDEOS = ['😹 Eng kulgili mushuklar', '🚗 Super mashinalar sinovi', '📐 Matematika oson!', '⚽ Eng yaxshi gollar', '🍚 Palov pishirish siri', '🥊 MMA nokautlar'];
const NAMES = ['Aziza', 'Jasur', 'Madina', 'Bobur', 'Sevara', 'Otabek', 'Dilnoza', 'Sardor'];
const SMALL = ['Bugun matematikadan test bormi? 😰', 'Kim uy vazifani qildi?', 'Stadionga futbolga boramizmi?', 'Ustoz bugun jahldor 😅', 'Kim menga ruchka beradi? 🖊', 'Yangi video ko‘rdingmi? 😂', 'Ertaga dars bormi?'];

CC.Life = class {
  constructor(g) { this.g = g; this.rv = p => this.view && this.view(p); this.reset(); }
  reset() {
    const p = this.g.player; if (this.cop && p) { p.look = this.cop.old; p.frozen = false; }
    this.hunger = 90; this.inv = { guruch: 0, gosht: 0, sabzi: 0, un: 0, tuxum: 0 }; this.str = 0; this.sta = 0; this.mma = 0; this.age = 0; this.pend = 10; this.enrolled = false; this.kit = false;
    this.grades = []; this.att = {}; this.hw = null; this.lesKey = 0; this.les = null; this.chat = []; this.chatT = 25; this.cop = null; this.cook = null; this.cheer = 0; this.goals = 0; this.goalT = 0;
    this.ball = { x: 1150, z: 640, y: .3, vx: 0, vz: 0, vy: 0 }; this.view = null; this.ret = null; this.tap = null; this.warn = 0; this.honor = false; this.fight = null; this.hwQ = 0; this.dog = null; this.dg = null; this.bite = 0;
    this.clearTimer();
  }
  ser() { return { hunger: this.hunger, inv: this.inv, str: this.str, sta: this.sta, mma: this.mma, age: this.age, enrolled: this.enrolled, kit: this.kit, grades: this.grades.slice(-30), att: this.att, honor: this.honor, goals: this.goals, hw: this.hw, dog: this.dog }; }
  restore(d) {
    this.reset(); if (!d) return;
    const n = (v, a, b, f) => Number.isFinite(v) ? CC.clamp(v, a, b) : f;
    this.hunger = n(d.hunger, 0, 100, 90); this.str = n(d.str, 0, 50, 0); this.sta = n(d.sta, 0, 50, 0); this.mma = n(d.mma, 0, 999, 0); this.age = n(d.age, 0, 18, 0); this.goals = n(d.goals, 0, 99999, 0);
    for (const k in this.inv) this.inv[k] = n(d.inv && d.inv[k], 0, 999, 0);
    this.enrolled = !!d.enrolled && this.age >= 7; this.kit = !!d.kit; this.honor = !!d.honor;
    this.grades = Array.isArray(d.grades) ? d.grades.filter(x => x && Number.isFinite(x.g)).slice(-30) : []; this.att = d.att && typeof d.att === 'object' ? d.att : {};
    this.hw = d.hw && d.hw.qs ? d.hw : null; this.dog = BREEDS[d.dog] ? d.dog : null;
  }
  mul(weapon) { return weapon ? 1 : 1 + this.str * .025; }
  /* ---------------- vaqt / maktab jadvali ---------------- */
  wd() { return (((this.g.social.day | 0) % 7) + 7) % 7; }
  schoolKey() { const h = this.g.world.time; return this.wd() < 6 && h >= 9 && h < 13 ? 1 + Math.min(4, Math.floor((h - 9) / .8)) : 0; }
  subjFor(i) { return SUBJ[(this.wd() * 5 + i) % SUBJ.length]; }
  avg() { return this.grades.length ? this.grades.reduce((s, x) => s + x.g, 0) / this.grades.length : 0; }
  timeStr() { const t = this.g.world.time, h = Math.floor(t), m = Math.floor((t - h) * 60); return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }
  addGrade(s, gr) { this.grades.push({ s, g: gr, d: this.g.social.day | 0 }); if (this.grades.length > 60) this.grades.shift(); }
  /* ---------------- har kadr ---------------- */
  update(dt) {
    const g = this.g, p = g.player, W = g.world;
    this.hunger = Math.max(0, this.hunger - dt * .05 * (1 - this.sta * .004));
    if (this.hunger < 20 && (this.warn -= dt) <= 0) { this.warn = 45; g.ui.toast('🍽 Qorningiz och — ovqat yeng!'); }
    if (this.hunger <= 0 && p.health > 6) p.health = Math.max(6, p.health - dt * .8);
    const k = this.schoolKey();
    if (k !== this.lesKey) {
      const sc = W.places.school;
      if (sc && CC.dist(sc.x, sc.z, p.x, p.z) < 500) { CC.Audio.sfx('cash'); setTimeout(() => CC.Audio.sfx('cash'), 220); }
      if (this.enrolled) g.ui.toast(k ? `🔔 Qo‘ng‘iroq! ${k}-dars: ${this.subjFor(k - 1)}` : '🔔 Qo‘ng‘iroq! Darslar tugadi');
      this.lesKey = k;
    }
    if (this.enrolled && (this.chatT -= dt) <= 0) { this.chatT = ri(30, 60); this.addChat(); }
    if (this.cook) { p.frozen = true; if ((this.cook.t -= dt) <= 0) { const r = this.cook.r; this.cook = null; p.frozen = false; this.hunger = Math.min(100, this.hunger + r.f); g.economy.xp(12); CC.Audio.sfx('cash'); g.ui.toast(`🍽 ${r.n} yeyildi (+${r.f}% to‘qlik)`); } }
    this.tickBall(dt); this.tickCop(dt); this.tickDog(dt);
    if (this.cheer > 0) this.cheer -= dt;
  }
  tickBall(dt) {
    const b = this.ball;
    if (this.goalT > 0) { if ((this.goalT -= dt) <= 0) Object.assign(b, { x: 1150, z: 640, y: .3, vx: 0, vz: 0, vy: 0 }); return; }
    if (Math.hypot(b.vx, b.vz) < .05 && b.y <= .31 && Math.abs(b.vy) < .1) { b.vx = b.vz = 0; return; }
    b.x += b.vx * dt; b.z += b.vz * dt; b.vy -= 22 * dt; b.y += b.vy * dt;
    if (b.y < .3) { b.y = .3; b.vy = b.vy < -1.5 ? -b.vy * .5 : 0; }
    const f = Math.pow(b.y <= .31 ? .4 : .9, dt); b.vx *= f; b.vz *= f;
    if (b.z < 584) { b.z = 584; b.vz *= -.6; } if (b.z > 696) { b.z = 696; b.vz *= -.6; }
    const inGoal = Math.abs(b.z - 640) < 3.6 && b.y < 2.6;
    if (b.x < 1050 || b.x > 1250) {
      if (inGoal && !this.goalT) { this.goalT = 2; this.cheer = 7; this.goals++; this.g.economy.earn(40, '⚽ GOOOL!'); this.g.economy.xp(10); CC.Audio.sfx('horn'); }
      else if (!inGoal) { b.x = b.x < 1050 ? 1050 : 1250; b.vx *= -.6; }
    }
  }
  tickDog(dt) {
    if (!this.dog) return; const g = this.g, p = g.player;
    if (!this.dg) this.dg = { x: p.x + 1.5, z: p.z + 1.5, yaw: 0, ph: 0, mv: 0, y: p.y };
    const d = this.dg; d.y = p.y; let tx = p.x, tz = p.z, sp = 0, dist = CC.dist(d.x, d.z, p.x, p.z);
    if (dist > 40 || ((p.car || p.craft) && dist > 6)) { d.x = p.x + 1.5; d.z = p.z + 1.5; dist = 2; }
    if (p.car || p.craft) { d.mv = 0; return; }
    let target = null, best = 18; for (const h of g.crowd.hostiles) if (!h.down && CC.dist(h.x, h.z, d.x, d.z) < best) { best = CC.dist(h.x, h.z, d.x, d.z); target = h; }
    if (target) { tx = target.x; tz = target.z; sp = 9; if (best < 2.2 && (this.bite -= dt) <= 0) { this.bite = .8; g.crowd.hurt(target, 12); CC.Audio.sfx('hit'); } }
    else if (dist > 3) sp = dist > 10 ? 9 : 5.5;
    const dx = tx - d.x, dz = tz - d.z, dd = Math.hypot(dx, dz) || 1;
    if (sp) { d.x += dx / dd * sp * dt; d.z += dz / dd * sp * dt; d.yaw += CC.clamp(CC.angleDiff(Math.atan2(dx, dz), d.yaw), -dt * 8, dt * 8); d.ph += dt * sp * 1.9; d.mv = 1; d.sp = sp; } else d.mv = Math.max(0, d.mv - dt * 4);
  }
  /* ---------------- politsiya ishi ---------------- */
  startCop() {
    const p = this.g.player; if (this.cop) return;
    this.cop = { old: p.look, arrests: 0, fines: 0, task: null, t: 4, tt: 0 };
    p.look = CC.People.look(Object.assign({}, p.look, { top: 'long', shirt: '#173a7a', pants: '#0f1b33', shoeType: 'boots', shoes: '#101010', hat: 1 }));
    this.g.ui.toast('👮 Siz endi politsiyachisiz. Gumondorlarni qidiring!');
  }
  stopCop() { const p = this.g.player; if (!this.cop) return; p.look = this.cop.old; this.cop = null; this.g.ui.toast('Xizmat tugadi'); }
  tickCop(dt) {
    const c = this.cop, g = this.g, p = g.player; if (!c || g.police.stars > 0) return;
    if (!c.task) {
      if ((c.t -= dt) > 0) return;
      const pool = g.crowd.peds.filter(n => !n.down && CC.dist(n.x, n.z, p.x, p.z) > 35 && CC.dist(n.x, n.z, p.x, p.z) < 120);
      if (!pool.length) { c.t = 3; return; }
      const n = CC.pick(pool); n.crim = true; c.task = n; c.tt = 0; g.ui.toast('🚨 Gumondor ko‘rindi! Xaritada belgilandi — hibsga oling (F)');
    } else {
      const n = c.task; c.tt += dt;
      if (!g.crowd.peds.includes(n) || n.down || c.tt > 150) { c.task = null; c.t = 6; g.ui.toast('Gumondor qo‘ldan chiqdi'); return; }
      if (CC.dist(n.x, n.z, p.x, p.z) < 30) n.flee = Math.max(n.flee, 2.5);
    }
  }
  /* ---------------- F bilan harakatlar ---------------- */
  interact(p) {
    const g = this.g, W = g.world;
    if (p.car) return null;
    for (const k of W.kitchens || []) if (CC.dist(k.x, k.z, p.x, p.z) < 2.8 && Math.abs(p.y - .17) < 1) return { text: '<kbd>F</kbd> Ovqat pishirish', run: () => this.go(v => this.cookView(v), null) };
    const c = this.cop;
    if (c && c.task && CC.dist(c.task.x, c.task.z, p.x, p.z) < 2.8) return { text: '<kbd>F</kbd> Hibsga olish', run: () => { const n = c.task, i = g.crowd.peds.indexOf(n); if (i >= 0) g.crowd.peds.splice(i, 1); c.task = null; c.t = 8; c.arrests++; g.economy.earn(180 + c.arrests * 10, 'Gumondor hibsga olindi'); g.economy.xp(60); CC.Audio.sfx('door'); } };
    if (c) for (const car of g.traffic.cars) if (car.viol > 0 && CC.dist(car.x, car.z, p.x, p.z) < 12) return { text: '<kbd>F</kbd> Jarima yozish (qizil chiroqda o‘tgan)', run: () => { car.viol = 0; if (car.ai) car.ai.run = false; c.fines++; g.economy.earn(40, 'Jarima yozildi'); g.economy.xp(25); CC.Audio.sfx('horn'); } };
    const b = this.ball;
    if (CC.dist(b.x, b.z, p.x, p.z) < 2.6 && !this.goalT) return { text: '<kbd>F</kbd> To‘pni tepish', run: () => { let dx = b.x - p.x, dz = b.z - p.z; const d = Math.hypot(dx, dz) || 1; b.vx = dx / d * 17; b.vz = dz / d * 17; b.vy = 6; CC.Audio.sfx('hit'); } };
    return null;
  }
  /* ---------------- ko'rsatkichlar ---------------- */
  hud() {
    const c = this.cop, g = this.g; let s = '';
    if (c) s += `<h4>POLITSIYA XIZMATI</h4>${c.task ? `Gumondorni toping va hibsga oling (F) • ${Math.round(CC.dist(c.task.x, c.task.z, g.player.x, g.player.z))} m` : 'Patrul… gumondor qidirilmoqda'}<br><small>Hibsga olindi: ${c.arrests} • Jarimalar: ${c.fines}</small>`;
    else if (this.enrolled) { const k = this.schoolKey(); if (k && !this.att[(g.social.day | 0) + ':' + (k - 1)]) s += `<h4>MAKTAB — ${k}-dars</h4>${this.subjFor(k - 1)} • maktabga boring (qabulxona, F)`; }
    if (this.hunger < 50) s += `${s ? '<br>' : ''}<small>🍽 Ochlik: ${Math.round(this.hunger)}%</small>`;
    return s;
  }
  markers(R, fx, time) { const c = this.cop; if (c && c.task) fx.marker(R, c.task.x, c.task.z, 1.6, '#ff3355', time, .6); }
  /* ---------------- panel tizimi ---------------- */
  go(v, ret) { this.view = v; if (ret !== undefined) this.ret = ret; const g = this.g; if (g.state === 'play') g.pause(() => g.ui.open(this.rv, false)); else g.ui.open(this.rv, false); }
  back() { this.clearTimer(); const r = this.ret; this.ret = null; if (r) r(); else this.g.resume(); }
  clearTimer() { if (this.timer) { clearInterval(this.timer); this.timer = null; } }
  row(p, t, s, ...b) { return this.g.ui.row(p, t, s, ...b); }
  btn(l, f, o) { return this.g.ui.btn(l, f, o); }
  head(p, t) { p.appendChild(el('h2', '', t)); p.appendChild(el('small', '', `Naqd: ${money(this.g.economy.money)} • Ochlik: ${Math.round(this.hunger)}% • ${DAYS[this.wd()]} ${this.timeStr()}`)); }
  /* bosish (tap) mini-o'yini: tugmani tez-tez bosing */
  tapGame(title, secs, need, cb) {
    this.tap = { title, t: secs, n: 0, need, secs, cb };
    this.go(p => {
      const t = this.tap; p.appendChild(el('h2', '', title)); p.appendChild(el('p', '', `${secs} soniyada ${need} marta bosing!`));
      const info = el('h3', '', ''), big = el('button', '', 'BOS! BOS! BOS!'); big.style.cssText = 'font-size:28px;padding:26px 10px;width:100%;margin-top:10px';
      const upd = () => { info.textContent = `${t.n} / ${t.need}   •   ${Math.max(0, t.t).toFixed(1)} s`; }; upd(); p.appendChild(info); p.appendChild(big);
      const fin = () => { if (this.tap !== t) return; this.clearTimer(); this.tap = null; t.cb(t.n >= t.need, t.n, t.need); };
      big.onclick = () => { t.n++; upd(); if (t.n >= t.need) fin(); };
      this.clearTimer(); this.timer = setInterval(() => { if (this.g.state === 'play') return this.clearTimer(); t.t -= .1; upd(); if (t.t <= 0) fin(); }, 100);
    });
  }
  /* ---------------- ovqat ---------------- */
  meat() { const l = this.g.economy.loot || {}; return this.inv.gosht + 2 * Object.values(l).reduce((s, v) => s + v, 0); }
  have(k) { return k === 'gosht' ? this.meat() : this.inv[k]; }
  take(k, n) {
    if (k !== 'gosht') { this.inv[k] -= n; return; }
    const use = Math.min(this.inv.gosht, n); this.inv.gosht -= use; let rem = n - use; const l = this.g.economy.loot || {};
    for (const t in l) while (rem > 0 && l[t] > 0) { l[t]--; rem -= 2; }
    if (rem < 0) this.inv.gosht += -rem;
  }
  cookView(p) {
    const u = this.g.ui; this.head(p, '🍳 Oshxona');
    p.appendChild(el('small', '', 'Masalliqlar: ' + Object.entries(ING).map(([k, v]) => `${v[0]} ${this.have(k)}`).join(' • ') + ' (ovlangan hayvonlar ham go‘sht hisoblanadi)'));
    for (const r of RECIPES) {
      const ok = Object.entries(r.need).every(([k, n]) => this.have(k) >= n);
      this.row(p, r.n, Object.entries(r.need).map(([k, n]) => `${ING[k][0]} ×${n}`).join(', ') + ` → +${r.f}% to‘qlik`, this.btn('Pishirish', () => { Object.entries(r.need).forEach(([k, n]) => this.take(k, n)); this.cook = { t: 3, r }; this.back(); u.toast('🍳 Pishirilmoqda…'); }, { disabled: !ok || this.hunger > 97 }));
    }
    this.row(p, '', 'Masalliqlarni “Yegulik magazini”dan oling', this.btn('Chiqish', () => this.back()));
  }
  /* ---------------- do'kon/zal/MMA/maktab/politsiya paneli (ui.shop ichida) ---------------- */
  shop(u, p, id, act) {
    const g = this.g, e = g.economy, back = () => g.ui.shop(id);
    if (id === 'grocery') {
      p.appendChild(el('small', '', `Ochlik: ${Math.round(this.hunger)}% • Sizda: ` + Object.entries(ING).map(([k, v]) => `${v[0]} ${this.inv[k]}`).join(', ')));
      for (const [n, pr, f] of READY) u.row(p, n, `Hozir yeyiladi • +${f}% to‘qlik`, u.btn(money(pr), act(() => { if (this.hunger > 96) return u.toast('Qorningiz to‘q'); if (e.spend(pr)) { this.hunger = Math.min(100, this.hunger + f); e.xp(3); } })));
      for (const [k, v] of Object.entries(ING)) u.row(p, v[0], `Uyda pishirish uchun (hozir: ${this.inv[k]})`, u.btn(money(v[1]), act(() => { if (e.spend(v[1])) this.inv[k]++; })));
    }
    if (id === 'gym') {
      p.appendChild(el('small', '', `Kuch: ${this.str}/50 • Chidamlilik: ${this.sta}/50 • Musht zarbasi ×${this.mul(0).toFixed(2)}`));
      const ex = [['🏋 Shtanga', 'kuch', 2, 0], ['🏃 Yugurish yo‘lakchasi', 'chidamlilik', 0, 2], ['💪 Press', 'kuch + chidamlilik', 1, 1]];
      for (const [n, d, ds, dt] of ex) u.row(p, n, d + ' • $20 • ochlik −8%', u.btn('Mashq', () => {
        if (this.hunger < 15) return u.toast('Juda ochsiz — avval ovqatlaning'); if (!e.spend(20)) return;
        this.tapGame(n, 8, 28, (ok, c) => { const f = ok ? 1 : c > 16 ? .5 : 0; this.hunger = Math.max(0, this.hunger - 8); this.str = Math.min(50, this.str + Math.ceil(ds * f)); this.sta = Math.min(50, this.sta + Math.ceil(dt * f)); if (f) e.xp(15); u.toast(f ? `Mashq bajarildi! Kuch ${this.str}, chidamlilik ${this.sta}` : 'Kuchingiz yetmadi'); back(); });
      }, { disabled: false }));
      p.appendChild(el('small', '', 'Kuch oshgan sari musht zarbasi va MMA’dagi zarar ortadi.'));
    }
    if (id === 'mma') {
      p.appendChild(el('small', '', `G‘alabalar: ${this.mma} • Kuch ${this.str} • Chidamlilik ${this.sta}`));
      OPP.forEach((o, i) => u.row(p, `${o.n}`, `Jon ${o.hp} • kirish $${o.fee} • sovrin ${money(o.prize)}`, u.btn('Jang', () => { if (this.hunger < 20) return u.toast('Ochsiz jang qilib bo‘lmaydi'); if (i > 0 && this.mma < i * 2) return u.toast(`Avval ${i * 2} ta g‘alaba kerak`); if (e.spend(o.fee)) this.startFight(i, back); }, { disabled: i > 0 && this.mma < i * 2 })));
    }
    if (id === 'school') this.schoolShop(u, p, act);
    if (id === 'pets') {
      p.appendChild(el('small', '', this.dog ? `Sizning itingiz: ${BREEDS[this.dog].name} (u sizga ergashadi va dushmanlarni tishlaydi)` : 'It sotib oling — u sizga ergashadi va dushmanlarni tishlaydi'));
      for (const [k, B] of Object.entries(BREEDS)) u.row(p, B.name, this.dog === k ? 'Sizda bor' : 'Sodiq do‘st', u.btn(B.gems ? '💎 ' + B.gems : money(B.price), act(() => { if (this.dog === k) return; if (e.pay(B)) { this.dog = k; this.dg = null; u.toast('🐕 ' + B.name + ' endi sizniki!'); e.xp(80); } }), { disabled: this.dog === k }));
      if (this.dog) u.row(p, 'Itni qaytarish', 'Narxning yarmi qaytariladi', u.btn(money(BREEDS[this.dog].price / 2), act(() => { if (!BREEDS[this.dog].gems) e.earn(BREEDS[this.dog].price / 2); this.dog = null; this.dg = null; })));
    }
    if (id === 'stadium') p.appendChild(el('p', '', 'Stadion: maydondagi to‘pni F bilan tepib, darvozaga kiriting — har gol uchun $40. Tribunadagi muxlislar xursand bo‘ladi!'));
    if (id === 'police') {
      const c = this.cop;
      this.row(p, c ? 'Politsiya xizmati' : 'Politsiyaga ishga kirish', c ? `Hibsga olindi: ${c.arrests} • Jarimalar: ${c.fines}` : 'Gumondorlarni hibsga oling ($180+) va qoida buzgan haydovchilarga jarima yozing ($40)', c ? u.btn('Xizmatni tugatish', act(() => this.stopCop())) : u.btn('Ishga kirish', act(() => { if (g.police.stars) return u.toast('Avval qidiruvni bekor qiling'); this.startCop(); })));
    }
  }
  schoolShop(u, p, act) {
    const g = this.g, e = g.economy, wd = this.wd(), k = this.schoolKey(), day = g.social.day | 0;
    p.appendChild(el('small', '', 'Dushanbadan shanbagacha, 09:00–13:00, 5 ta dars. Yakshanba — dam olish.'));
    p.appendChild(el('p', '', wd === 6 ? 'Bugun yakshanba — maktab yopiq.' : 'Bugungi darslar: ' + [0, 1, 2, 3, 4].map(i => `${i + 1}) ${this.subjFor(i)}`).join(' • ')));
    if (!this.enrolled) {
      this.row(p, 'Maktabga yozilish', 'Yoshingizni tanlang (qaysi sinfda o‘qishingiz shunga bog‘liq)', ...[7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map(a => u.btn(a, act(() => { this.pend = a; }), { on: this.pend === a })));
      this.row(p, `${this.pend} yosh — ${Math.max(1, this.pend - 6)}-sinf`, 'Direktor ro‘yxatga oladi', u.btn('Yozilish', act(() => { this.age = this.pend; this.enrolled = true; g.ui.toast(`🏫 Siz ${Math.max(1, this.age - 6)}-sinfga qabul qilindingiz!`); e.xp(40); })));
      return;
    }
    this.row(p, `${Math.max(1, this.age - 6)}-sinf o‘quvchisi`, `${this.age} yosh • o‘rtacha baho: ${this.avg() ? this.avg().toFixed(1) : '—'} • darslar: ${Object.keys(this.att).length}`, u.btn('📱 Telefon', () => this.phone(() => g.ui.shop('school'))));
    this.row(p, '🎒 Maktab to‘plami', 'Sumka, kitoblar, ruchkalar', this.kit ? u.btn('Sizda bor', () => { }, { disabled: true }) : u.btn('$25', act(() => { if (e.spend(25)) { this.kit = true; } })));
    const can = k && this.kit && !this.att[day + ':' + (k - 1)];
    this.row(p, k ? `${k}-dars: ${this.subjFor(k - 1)}` : 'Hozir dars yo‘q', !this.kit ? 'Avval maktab to‘plamini oling' : this.att[day + ':' + (k - 1)] ? 'Bu darsda qatnashdingiz' : k ? 'Dars boshlandi!' : 'Darslar 09:00–13:00', u.btn('Darsga kirish', () => this.startLesson(k - 1, () => g.ui.shop('school')), { disabled: !can }));
    this.row(p, '📝 Uy vazifasi', this.hw ? (this.hw.done ? `${this.hw.subj}: bajarilgan ✔` : `${this.hw.subj}: bajarilmagan — telefon → Vazifa`) : 'Vazifa yo‘q', u.btn('Bajarish', () => this.phone(() => g.ui.shop('school'), 'hw'), { disabled: !this.hw || this.hw.done }));
    const n = this.grades.length, ok = n >= 10 && this.avg() >= 4.4;
    this.row(p, '👔 Direktor', ok ? 'A’lochi o‘quvchi mukofoti!' : `A’lochi mukofoti: 10+ dars va o‘rtacha ≥4.4 (hozir ${n} dars, ${this.avg() ? this.avg().toFixed(1) : '—'})`, u.btn('$500', act(() => { this.honor = true; e.earn(500, 'A’lochi mukofoti'); e.xp(200); }), { disabled: !ok || this.honor }));
  }
  /* ---------------- dars ---------------- */
  startLesson(idx, ret) {
    const day = this.g.social.day | 0; this.att[day + ':' + idx] = true;
    const subj = this.subjFor(idx), q = mkQ(subj, this.age);
    this.les = { idx, subj, q, step: 'write', shown: 0, full: `Mavzu: ${TOPIC[subj]}\n${subj === 'Matematika' ? 'Misol: ' + mkQ(subj, this.age).q : 'Bugun yangi mavzuni o‘rganamiz.'}`, phone: false, res: '', caught: false };
    this.clearTimer(); this.timer = setInterval(() => { const L = this.les; if (!L || this.g.state === 'play') return this.clearTimer(); if (L.shown < L.full.length) { L.shown += 2; this.liveBoard(); } else this.clearTimer(); }, 70);
    this.go(v => this.lessonView(v), ret);
  }
  liveBoard() { const b = document.getElementById('lesboard'); if (b && this.les) { b.textContent = this.les.full.slice(0, this.les.shown); if (this.les.shown >= this.les.full.length) this.g.ui.refresh(); } }
  lessonView(p) {
    const L = this.les, u = this.g.ui, nm = this.g.player.name || 'o‘quvchi'; if (!L) return this.back();
    p.appendChild(el('h2', '', `📚 ${L.subj} — ${L.idx + 1}-dars`));
    const b = el('div', '', ''); b.id = 'lesboard'; b.style.cssText = 'background:#1f5a3a;border:8px solid #8a5d3b;color:#f4f4f4;font:20px "Comic Sans MS",cursive;padding:14px;min-height:80px;white-space:pre-line;border-radius:6px;margin:8px 0';
    b.textContent = L.full.slice(0, L.shown); p.appendChild(b);
    const done = L.shown >= L.full.length, say = t => p.appendChild(el('p', '', '👩‍🏫 ' + t));
    if (L.phone) {
      p.appendChild(el('h3', '', '📱 YouTube (parta ostida)'));
      for (const v of VIDEOS.slice(0, 4)) this.row(p, v, '', this.btn('▶', () => { if (Math.random() < .4) { L.phone = false; L.caught = true; this.addGrade(L.subj, 2); this.g.ui.toast('😠 Ustoz telefoningizni oldi! Baho: 2'); } else this.g.ui.toast('🎬 ' + v + ' — ko‘rdingiz'); u.refresh(); }));
      this.row(p, '', '', this.btn('Telefonni yashirish', () => { L.phone = false; u.refresh(); }));
      return;
    }
    if (L.step === 'write') { say(done ? 'Hammaga tushunarlimi? Davom etamiz.' : 'Ustoz doskaga yozmoqda…'); if (done) this.row(p, '', '', this.btn('Tinglash', () => { L.step = 'hw'; u.refresh(); })); }
    else if (L.step === 'hw') {
      const hw = this.hw;
      if (!hw) { say('Uy vazifasi berilmagan edi. Keyingisiga o‘tamiz.'); this.row(p, '', '', this.btn('Davom', () => { L.step = 'board'; u.refresh(); })); }
      else if (hw.done) { say(`“${nm}, uy vazifani qilibsan, barakalla!”`); this.row(p, '', '', this.btn('Rahmat', () => { this.addGrade(hw.subj, 5); this.hw = null; this.g.economy.xp(20); L.step = 'board'; u.refresh(); })); }
      else { say(`“${nm}, uy vazifang qani?! Stolni ko‘tar!”`); this.row(p, '', '', this.btn('Stol ko‘targazish (25 marta bos)', () => this.tapGame('Stol ko‘tarish', 8, 25, ok => { this.addGrade(this.hw.subj, ok ? 3 : 2); this.hw = null; L.step = 'board'; this.go(v => this.lessonView(v)); }))); }
    }
    else if (L.step === 'board') {
      say(`“${nm}, doskaga chiq!”  ${L.q.q}`);
      if (!L.res) L.q.opts.forEach((o, i) => this.row(p, o, '', this.btn('Javob', () => { const ok = i === L.q.a; L.res = ok ? 'To‘g‘ri! Baho: 5' : `Noto‘g‘ri. To‘g‘ri javob: ${L.q.opts[L.q.a]}. Baho: 3`; this.addGrade(L.subj, ok ? 5 : 3); this.g.economy.xp(ok ? 25 : 8); u.refresh(); })));
      else { p.appendChild(el('p', '', '✍ ' + L.res)); this.row(p, '', '', this.btn('O‘tirish', () => { L.step = 'end'; u.refresh(); })); }
    }
    else {
      say('Uy vazifa: 3 ta savol. Telefon → “Vazifa” ilovasida bajaring. Ertangi darsda tekshiraman!');
      this.row(p, '', '', this.btn('Darsdan chiqish (+$30)', () => { this.hw = { subj: L.subj, done: false, qs: [0, 1, 2].map(() => mkQ(L.subj, this.age)) }; this.hwQ = 0; this.g.economy.earn(30, 'Dars qatnashgani uchun stipendiya'); this.les = null; this.back(); }));
    }
    if (L.step !== 'end') this.row(p, '', 'Darsda telefon taqiqlangan 😉', this.btn('📱 Telefon', () => { L.phone = true; u.refresh(); }));
  }
  /* ---------------- telefon ---------------- */
  phone(ret, app) {
    if (this.g.player.frozen || this.g.player.craft) return;
    this.ph = app || 'home'; this.ph_v = null; this.go(v => this.phoneView(v), ret === undefined ? null : ret);
  }
  addChat() {
    const k = Math.random() < .55, who = CC.pick(NAMES);
    const m = k ? { who, txt: '', q: mkQ(CC.pick(SUBJ), this.age), ans: null } : { who, txt: CC.pick(SMALL) };
    if (k) m.txt = 'Yordam bering: ' + m.q.q;
    this.chat.push(m); if (this.chat.length > 40) this.chat.shift(); this.g.ui.toast(`💬 Sinf chat — ${who}`);
  }
  phoneView(p) {
    const u = this.g.ui, g = this.g, app = this.ph;
    p.appendChild(el('h2', '', '📱 Telefon')); p.appendChild(el('small', '', `${DAYS[this.wd()]} • ${this.timeStr()} • Naqd ${money(g.economy.money)}`));
    const home = () => { this.ph = 'home'; u.refresh(); };
    if (app === 'home') {
      this.row(p, '📺 YouTube', 'Videolar', this.btn('Ochish', () => { this.ph = 'yt'; u.refresh(); }));
      this.row(p, '💬 Sinf chati', this.enrolled ? `${this.chat.length} xabar` : 'Maktabga yoziling', this.btn('Ochish', () => { this.ph = 'chat'; u.refresh(); }, { disabled: !this.enrolled }));
      this.row(p, '📝 Vazifa', this.hw ? (this.hw.done ? 'Bajarilgan ✔' : `${this.hw.subj} — bajarilmagan`) : 'Vazifa yo‘q', this.btn('Ochish', () => { this.ph = 'hw'; this.hwQ = 0; u.refresh(); }, { disabled: !this.hw || this.hw.done }));
      this.row(p, '', '', this.btn('Yopish', () => this.back()));
    } else if (app === 'yt') {
      if (this.ytNow) { p.appendChild(el('div', '', `<div style="background:#000;color:#fff;padding:34px;text-align:center;font-size:20px;border-radius:8px">▶ ${this.ytNow}<div style="height:6px;background:#444;margin-top:18px"><div style="height:6px;width:40%;background:#f33"></div></div></div>`)); this.row(p, '', '', this.btn('To‘xtatish', () => { this.ytNow = null; u.refresh(); })); return; }
      for (const v of VIDEOS) this.row(p, v, '', this.btn('▶', () => { this.ytNow = v; u.refresh(); }));
      this.row(p, '', '', this.btn('Orqaga', home));
    } else if (app === 'chat') {
      for (const m of this.chat.slice(-10)) {
        p.appendChild(el('div', '', `<b>${m.who}:</b> ${m.txt}${m.mine ? ' <i>(siz)</i>' : ''}`));
        if (m.q && m.ans == null) m.q.opts.forEach((o, i) => this.row(p, o, '', this.btn('Javob', () => { m.ans = i; const ok = i === m.q.a; this.chat.push({ who: g.player.name || 'Siz', txt: o, mine: true }); this.chat.push({ who: m.who, txt: ok ? 'Rahmat, to‘g‘ri! 👍' : `Yo‘q, ${m.q.opts[m.q.a]} bo‘lishi kerak 😅` }); if (ok) { g.economy.xp(10); g.economy.earn(5); } u.refresh(); })));
      }
      if (!this.chat.length) p.appendChild(el('p', '', 'Hozircha xabar yo‘q…'));
      this.row(p, '', '', this.btn('Orqaga', home));
    } else if (app === 'hw') {
      const hw = this.hw; if (!hw || hw.done) { this.ph = 'home'; return u.refresh(); }
      const q = hw.qs[this.hwQ]; p.appendChild(el('h3', '', `${hw.subj}: ${this.hwQ + 1}/3`)); p.appendChild(el('p', '', q.q));
      q.opts.forEach((o, i) => this.row(p, o, '', this.btn('Tanlash', () => { if (i === q.a) { this.hwQ++; if (this.hwQ >= 3) { hw.done = true; g.economy.xp(30); u.toast('✔ Uy vazifa bajarildi!'); this.ph = 'home'; } else u.toast('To‘g‘ri!'); } else { u.toast('Noto‘g‘ri, qayta urinib ko‘ring'); } u.refresh(); })));
      this.row(p, '', '', this.btn('Orqaga', home));
    }
  }
  /* ---------------- MMA jangi ---------------- */
  startFight(i, ret) {
    const o = OPP[i]; this.fight = { i, o, hp: Math.round(100 + this.sta * 1.2), ohp: o.hp, log: 'Jang boshlandi! Raund 1.', guard: false, over: 0 }; this.fight.max = this.fight.hp;
    this.go(v => this.fightView(v), ret);
  }
  fightView(p) {
    const F = this.fight, u = this.g.ui, e = this.g.economy; if (!F) return this.back();
    p.appendChild(el('h2', '', `🥊 MMA: ${F.o.n}`));
    const bar = (n, v, m, c) => `<div>${n}: ${Math.max(0, Math.round(v))}<div style="height:12px;background:#333;border-radius:6px"><div style="height:12px;width:${CC.clamp(v / m * 100, 0, 100)}%;background:${c};border-radius:6px"></div></div></div>`;
    p.appendChild(el('div', '', bar('Siz', F.hp, F.max, '#4caf50') + bar(F.o.n, F.ohp, F.o.hp, '#e53935')));
    p.appendChild(el('p', '', F.log));
    if (F.over) { this.row(p, F.over > 0 ? 'G‘ALABA!' : 'MAG‘LUBIYAT', F.over > 0 ? `Sovrin: ${money(F.o.prize)}` : 'Kirish to‘lovi yo‘qoldi', this.btn('Chiqish', () => { this.fight = null; this.back(); })); return; }
    const sm = 1 + this.str * .03;
    const hit = (pr, lo, hi, nm) => () => {
      let d = 0, t = ''; if (Math.random() < pr + this.sta * .002) { d = Math.round(ri(lo, hi) * sm); F.ohp -= d; t = `${nm}: −${d}. `; } else t = `${nm} xato ketdi. `;
      F.guard = false; this.oppTurn(F, t);
    };
    this.row(p, 'Jab', 'Tez, aniq', this.btn('Zarba', hit(.88, 7, 12, 'Jab')));
    this.row(p, 'Kuchli zarba', 'Xavfli, lekin xato ketishi mumkin', this.btn('Zarba', hit(.55, 18, 27, 'Kuchli zarba')));
    this.row(p, 'Past tepish', '', this.btn('Zarba', hit(.72, 12, 17, 'Past tepish')));
    this.row(p, 'Himoya', 'Keyingi zarar 70% kam, +4 jon', this.btn('Himoya', () => { F.guard = true; F.hp = Math.min(F.max, F.hp + 4); this.oppTurn(F, 'Siz himoyalandingiz. '); }));
  }
  oppTurn(F, t) {
    const e = this.g.economy;
    if (F.ohp <= 0) { F.over = 1; F.log = t + 'Raqib yiqildi — nokaut!'; this.mma++; e.earn(F.o.prize, 'MMA g‘alabasi'); e.xp(F.o.xp); this.hunger = Math.max(0, this.hunger - 10); CC.Audio.sfx('cash'); }
    else {
      if (Math.random() < .72) { let d = ri(F.o.dmg[0], F.o.dmg[1]); if (F.guard) d = Math.round(d * .3); F.hp -= d; t += `${F.o.n}: −${d}.`; } else t += `${F.o.n} xato qildi.`;
      F.guard = false; F.log = t;
      if (F.hp <= 0) { F.over = -1; F.log = t + ' Siz yiqildingiz…'; this.hunger = Math.max(0, this.hunger - 10); this.g.player.health = Math.max(20, this.g.player.health - 25); }
    }
    this.g.ui.refresh();
  }
  /* ---------------- chizish ---------------- */
  draw(R, time) {
    const p = this.g.player, P = CC.People;
    const pg = this.g.world.places.gym, ps = this.g.world.places.school;
    for (const o of this.g.world.hprops || []) if (CC.dist(o.x, o.z, p.x, p.z) < 40) CC.Chars.drawProp(R, o.n, o.x, o.y, o.z, o.yaw, o.s || 1);
    for (const o of CC.Life.props || []) { const q = o.sch ? ps : pg; if (q && CC.dist(q.x, q.z, p.x, p.z) < 70) CC.Chars.drawProp(R, o.n, o.x, o.y, o.z, o.yaw, o.s || 1); }
    if (this.dog && this.dg && !p.car && !p.craft) drawDog(R, this.dog, this.dg.x, this.dg.y, this.dg.z, this.dg.yaw, time, this.dg.mv ? this.dg.sp : 0);
    const pq = this.g.world.places.pets;
    if (pq && CC.dist(pq.x, pq.z, p.x, p.z) < 70) for (const kd of CC.Life.kennels || []) drawDog(R, kd.k, kd.x, .17 + .3, kd.z, kd.yaw, time, 0);
    if (CC.dist(1150, 640, p.x, p.z) > 170) return;
    if (!this.bm) { const b = new CC.MeshBuilder(); b.blob(0, 0, 0, .28, .28, .28, { color: [.95, .95, .95] }, 8, 5); b.blob(0, .22, 0, .12, .09, .12, { color: [.1, .1, .1] }, 6, 3); b.blob(.2, 0, .12, .1, .1, .1, { color: [.1, .1, .1] }, 6, 3); this.bm = R.mesh(b); }
    const b = this.ball; R.draw(this.bm, CC.M4.compose(b.x, b.y, b.z, 0, 0, 0), null, 0, 1, true);
    if (!this.fans) {
      this.fans = []; const rnd = CC.rng(77);
      for (let t = 0; t < 3; t++) for (let i = 0; i < 12; i++) { const L = P.randomLook(); L.shirt = (i + t) % 2 ? '#c1121f' : '#1d4ed8'; this.fans.push({ look: L, x: 1066 + i * 15 + rnd() * 3, z: 586 - t * 4.6 - 1, y: t * 1 + 1, yaw: 0, i: i + t }); }
    }
    for (const f of this.fans) {
      if (this.cheer > 0) P.draw(R, f.look, { x: f.x, y: f.y, z: f.z, yaw: f.yaw, phase: time * 8 + f.i, move: 2.4 });
      else P.drawStatic(R, f.look, f.x, f.y, f.z, f.yaw, 'stand');
    }
  }
  /* ---------------- tuman qurilishi ---------------- */
  static build(world, R) {
    const m = new CC.MeshBuilder(), I = CC.Interiors; CC.Life.props = [];
    /* yo'l: shahar chetidan tumangacha (z=720 — katakning yo'li bilan tutashadi) */
    m.plane(952, 712, 1390, 728, .03, { layer: T.ASPHALT, uv: 24, color: [.9, .9, .92] });
    for (let x = 960; x < 1385; x += 14) m.plane(x, 719.8, x + 6, 720.2, .05, { color: C('#e8e8e8') });
    m.plane(1020, 728, 1385, 742, .04, { layer: T.PAVE, uv: 30, color: [.9, .9, .92] });
    m.plane(1020, 698, 1385, 712, .04, { layer: T.PAVE, uv: 30, color: [.9, .9, .92] });
    const specs = [
      { id: 'grocery', name: 'Yegulik magazini', letter: 'Y', color: '#7bd957', cx: 1050, w: 32, d: 30, h: 8, layer: T.STUCCO, tint: '#cfe9c2' },
      { id: 'gym', name: 'Sport zali (ZAL)', letter: 'Z', color: '#ff7a3c', cx: 1096, w: 32, d: 30, h: 8, layer: T.BRICK, tint: '#c9d2e0' },
      { id: 'mma', name: 'MMA klubi', letter: 'B', color: '#ff3355', cx: 1142, w: 32, d: 30, h: 9, layer: T.BRICK, tint: '#e0a8a8' },
      { id: 'pets', name: 'Itlar do‘koni', letter: 'I', color: '#ffb36b', cx: 1186, w: 28, d: 26, h: 7, layer: T.STUCCO, tint: '#ffd9b0' },
      { id: 'school', name: 'Maktab', letter: 'K', color: '#ffd23f', cx: 1250, w: 84, d: 58, h: 12, layer: T.STUCCO, tint: '#f1e2b0' }
    ];
    for (const s of specs) {
      const bz0 = 742, bz1 = bz0 + s.d, mid = (bz0 + bz1) / 2;
      world.places[s.id] = { id: s.id, name: s.name, letter: s.letter, color: s.color, x: s.cx, z: bz0 - 6, park: { x: s.cx - 9, z: 735, yaw: Math.PI / 2 }, road: { x: s.cx, z: 720 } };
      I.shell(world, m, R, { id: s.id, cx: s.cx, bz0, bz1, w: s.w, h: s.h, layer: s.layer, tint: s.tint, uv: 6, IH: I.ceilH(s.id, s.h) });
      m.box(s.cx, s.h + .3, mid, s.w + .8, .6, bz1 - bz0 + .8, { layer: T.STUCCO, color: C('#8a8a90') });
      m.box(s.cx, 5.4, bz0 - .3, s.w * .6, 1.1, .3, { color: C(s.color), em: 1 });
      world.buildings.push([s.cx - s.w / 2, bz0, s.cx + s.w / 2, bz1]);
    }
    /* maktab: bayroq, zinapoya, to'siq */
    m.cylinder(1250 + 30, 8, 736, .12, 16, 6, { color: C('#ddd') }); m.box(1250 + 31.4, 14.5, 736, 2.6, 1.6, .06, { color: C('#2a7bff'), em: 1 });
    for (let k = 0; k < 3; k++) m.box(1250, .1 + k * .1, 740 - k * .5, 8, .1, .5, { layer: T.PAVE, color: C('#cfcfcf') });
    /* stadion: maydon, chiziqlar, darvozalar, tribuna */
    m.plane(1040, 580, 1260, 700, .03, { layer: T.GRASS, uv: 40, color: [.45, 1.0, .4] });
    const L = { color: C('#ffffff') };
    m.plane(1050, 584, 1250, 585, .05, L); m.plane(1050, 695, 1250, 696, .05, L); m.plane(1050, 584, 1051, 696, .05, L); m.plane(1249, 584, 1250, 696, .05, L); m.plane(1149.5, 584, 1150.5, 696, .05, L);
    m.plane(1050, 628, 1062, 629, .05, L); m.plane(1050, 651, 1062, 652, .05, L); m.plane(1062, 628, 1063, 652, .05, L); m.plane(1238, 628, 1250, 629, .05, L); m.plane(1238, 651, 1250, 652, .05, L); m.plane(1237, 628, 1238, 652, .05, L);
    for (const [gx, s] of [[1050, -1], [1250, 1]]) {
      for (const dz of [-3.6, 3.6]) m.box(gx, 1.25, 640 + dz, .2, 2.5, .2, L); m.box(gx, 2.5, 640, .2, .2, 7.4, L);
      m.box(gx + s * 1.4, 1.2, 640, .05, 2.4, 7.2, { color: [.9, .9, .9], em: 1 });
    }
    for (let t = 0; t < 3; t++) { const hh = t + 1; m.box(1150, hh / 2, 586 - t * 4.6 - 1.1, 190, hh, 4.6, { layer: T.STUCCO, color: C(t % 2 ? '#8a8f98' : '#9aa0aa') }); world.addBox(1055, 586 - t * 4.6 - 3.4, 1245, 586 - t * 4.6 + 1.2, hh); }
    for (let i = 0; i < 6; i++) m.box(1060 + i * 36, 6, 572, .4, 12, .4, { layer: T.METAL, color: [1, 1, 1] });
    m.box(1150, 12.2, 572.5, 190, .4, 16, { layer: T.METAL, color: [.5, .6, .8] });
    for (const [x, z] of [[1040, 580], [1260, 580], [1040, 700], [1260, 700]]) { m.box(x, 7, z, .4, 14, .4, { layer: T.METAL }); m.box(x, 14.2, z, 2.4, .5, .6, { color: C('#fff6dc'), em: 1 }); }
    world.places.stadium = { id: 'stadium', name: 'Stadion', letter: 'S', color: '#35e0ff', x: 1150, z: 704, inner: { x: 1150, z: 704 }, park: { x: 1130, z: 735, yaw: Math.PI / 2 }, road: { x: 1150, z: 720 } };
    R.addStatic(m);
  }
  /* ---------------- ichki jihozlar (Interiors.fill dan chaqiriladi) ---------------- */
  static fill(id, r, h) {
    const { m, world, bx, cy, staff, U, Vz, chair, FL, pk, pal } = h, D = CC.People;
    const disc = (x, z) => m.cylinder(x, FL + .03, z, .9, .04, 16, { color: C('#ffd23f'), em: 1 });
    let inner;
    if (id === 'grocery') {
      for (const z of [.3, .5, .7]) for (const sd of [-1, 1]) {
        const x = U(sd * .5), zz = Vz(z); bx(x, zz, 9, 1, 2.2, '#c9ced6');
        for (let t = 0; t < 3; t++) for (let k = 0; k < 8; k++) bx(x - 4 + k * 1.1, zz - .45, .8, .3, .45, pk(pal), false, FL + .45 + t * .65);
      }
      bx(r.xa + 1, Vz(.5), 1.4, 6, 2.2, '#bfe6ff'); m.box(r.xa + 1.75, FL + 1.1, Vz(.5), .06, 2, 5.6, { color: C('#e8fbff'), em: 5 });
      bx(U(.6), Vz(.88), 9, 1.6, 1.1, '#2b3340'); staff('shop', U(.6), Vz(.88) + 1.6, Math.PI);
      m.box(U(0), 3.6, r.zb - .12, 16, 1.2, .1, { color: C('#7bd957'), em: 1 });
      inner = { x: U(.6), z: Vz(.88) - 2.2 };
    } else if (id === 'gym') {
      for (let k = 0; k < 4; k++) { const x = U(-.7 + k * .22), z = Vz(.25); world.addBox(x - .5, z - 1, x + .5, z + 1, 1.4); CC.Life.props.push({ n: 'treadmill', x, y: FL, z, yaw: 0 }); }
      for (let k = 0; k < 2; k++) { const x = U(.45 + k * .3), z = Vz(.55); bx(x, z, 1.2, 2.6, .5, '#222'); bx(x, z - .4, 3, .1, .1, '#bbb', false, FL + 1.4); bx(x - 1.4, z - .4, .15, .7, .7, '#222', false, FL + 1.05); bx(x + 1.4, z - .4, .15, .7, .7, '#222', false, FL + 1.05); }
      bx(U(.85), Vz(.2), 1, 7, 1.1, '#333'); for (let k = 0; k < 6; k++) CC.Life.props.push({ n: 'dumbbell', x: U(.85), y: FL + 1.1, z: Vz(.2) - 3 + k * 1.2, yaw: 0 });
      m.box(U(-.3), FL + 2.2, r.zb - .12, 18, 3.2, .06, { color: C('#bfe3ff'), em: 5 }); m.box(U(0), 4.6, r.zb - .12, 14, 1, .1, { color: C('#ff7a3c'), em: 1 });
      staff('shop', U(-.6), Vz(.6), 0.5, { shirt: '#ff7a3c' }); staff('shop', U(.35), Vz(.52), -0.4, { shirt: '#222' });
      inner = { x: U(-.2), z: Vz(.45) }; disc(inner.x, inner.z);
    } else if (id === 'mma') {
      const x = U(0), z = Vz(.6); bx(x, z, 10, 10, .7, '#2a2f3a'); m.box(x, FL + .72, z, 9.6, .04, 9.6, { color: C('#c1121f'), em: 5 });
      for (const [sx, sz, c] of [[-1, -1, '#c1121f'], [1, -1, '#1d4ed8'], [-1, 1, '#1d4ed8'], [1, 1, '#c1121f']]) cy(x + sx * 4.8, z + sz * 4.8, .18, 2.4, c, false, FL + .7);
      for (const y of [1.2, 1.7, 2.2]) for (const s of [-1, 1]) { bx(x + s * 4.8, z, .06, 9.6, .06, '#eee', false, FL + y); bx(x, z + s * 4.8, 9.6, .06, .06, '#eee', false, FL + y); }
      staff('shop', x - 1.4, z, Math.PI / 2, { shirt: '#c1121f' }); h.dyn.people[h.dyn.people.length - 1].y = FL + .72; staff('shop', x + 1.4, z, -Math.PI / 2, { shirt: '#1d4ed8' }); h.dyn.people[h.dyn.people.length - 1].y = FL + .72;
      for (const sx of [-.75, .75]) { cy(U(sx), Vz(.3), .35, 1.5, '#222', false, FL + .6); m.box(U(sx), FL + 3.2, Vz(.3), .05, 1.6, .05, { color: C('#aaa'), em: 5 }); }
      bx(U(.7), Vz(.9), 9, 1.5, 1.1, '#2b3340'); staff('shop', U(.7), Vz(.9) + 1.5, Math.PI);
      m.box(U(0), 4.6, r.zb - .12, 14, 1, .1, { color: C('#ff3355'), em: 1 });
      inner = { x: U(.7), z: Vz(.9) - 2.3 };
    } else if (id === 'pets') {
      CC.Life.kennels = [];
      ['shiba', 'husky', 'pug', 'husky', 'pug', 'shiba'].forEach((k, i) => { const x = i < 3 ? r.xa + 2.4 : r.xb - 2.4, z = Vz(.18 + (i % 3) * .22); bx(x, z, 3, 3, .3, '#6b4a2f', false); for (const dz of [-1.5, 1.5]) bx(x, z + dz, 3, .08, 1.1, '#b9c0c9', false, FL + .3); bx(x + (i < 3 ? -1.5 : 1.5), z, .08, 3, 1.1, '#b9c0c9', false, FL + .3); CC.Life.kennels.push({ k, x, z, yaw: i < 3 ? Math.PI / 2 : -Math.PI / 2 }); });
      bx(U(0), Vz(.85), 9, 1.5, 1.1, '#2b3340'); staff('shop', U(0), Vz(.85) + 1.6, Math.PI);
      m.box(U(0), 3.6, r.zb - .12, 14, 1.1, .1, { color: C('#ffb36b'), em: 1 });
      inner = { x: U(0), z: Vz(.85) - 2.3 }; disc(inner.x, inner.z);
    } else if (id === 'school') {
      const wall = '#efe7cf', H = r.IH - FL - .1, cx = r.cx, zb = r.zb, zf = r.zf;
      const PW = (x, z, sx, sz) => bx(x, z, sx, sz, H, wall);
      /* sinf xonasi: devor + eshik */
      PW(cx - 27, zb - 31, 20, .4); PW(cx - 4.5, zb - 31, 17, .4); PW(cx + 4, zb - 15.5, .4, 31);
      /* dars stollari, o'quvchilar, sumkalar, kitoblar */
      for (let c = 0; c < 8; c++) for (let k = 0; k < 4; k++) {
        const x = cx - 33 + c * 3.6, z = zb - 26 + k * 4.4;
        world.addBox(x - .55, z - .3, x + .55, z + .3, .8); CC.Life.props.push({ n: 'desk', x, y: FL, z, yaw: Math.PI, s: .75, sch: 1 }); bx(x - .2, z, .4, .28, .05, pk(pal), false, FL + .78);
        if ((c + k * 3) % 3 !== 2) { staff('shop', x, z - .85, 0, { height: .85, shirt: pk(pal) }); bx(x + .75, z - .85, .5, .3, .55, pk(pal), false); } else chair(x, z - .9);
      }
      m.box(cx - 20, FL + 2.7, zb - .15, 18, 2.8, .08, { color: C('#1f5a3a'), em: 5 }); m.box(cx - 20, FL + 1.25, zb - .2, 18.4, .15, .15, { color: C('#8a5d3b'), em: 5 });
      for (let k = 0; k < 4; k++) m.box(cx - 25 + k * 3, FL + 3 - k % 2 * .5, zb - .22, 2.2, .06, .03, { color: C('#f4f4f4'), em: 5 });
      m.box(cx - 20, FL + 4.9, zb - .15, .9, .9, .05, { color: C('#fff'), em: 1 });
      bx(cx - 27, zb - 8, 4, 1.4, 1.0, '#5a3b22'); staff('suit', cx - 20, zb - 5.5, Math.PI, { gender: 'f' });
      /* direktor xonasi */
      const ox = cx + 15; PW(ox - 3.5, zb - 24, 5, .4); PW(ox + 5, zb - 24, 4, .4); PW(cx + 8, zb - 13, .4, 22); PW(cx + 22, zb - 13, .4, 22);
      m.box(ox + 1, FL + 4.4, zb - 24.2, 4, .7, .1, { color: C('#ffd23f'), em: 1 });
      bx(ox, zb - 10, 5, 1.8, 1.0, '#5a3b22'); staff('suit', ox, zb - 7.8, Math.PI); chair(ox - 2, zb - 16); chair(ox + 2, zb - 16);
      /* kutubxona: kitob javonlari */
      for (let k = 0; k < 4; k++) { const z = zb - 8 - k * 5.5; bx(r.xb - 1, z, 1, 4, 2.8, '#6b4a2f'); for (let t = 0; t < 3; t++) bx(r.xb - 1.7, z, .3, 3.6, .5, pk(pal), false, FL + .45 + t * .8); }
      /* shkaflar */
      for (let k = 0; k < 12; k++) bx(r.xa + 1, zf + 8 + k * 1.2, .9, .9, 2.2, k % 2 ? '#1d4ed8' : '#3b82f6');
      /* qabulxona + qorovul */
      bx(cx + 6, zf + 5, 7, 1.5, 1.1, '#2b3340'); staff('suit', cx + 6, zf + 6.8, Math.PI, { gender: 'f' });
      staff('cop', cx - 4, zf + 3.2, .4); staff('cop', cx + 5, r.door.z - 3.5, Math.PI);
      m.box(cx, 4.6, zf + .1, 12, 1, .1, { color: C('#ffd23f'), em: 1 });
      inner = { x: cx + 6, z: zf + 2.6 }; disc(inner.x, inner.z);
    }
    return inner;
  }
};
CC.Life.ids = IDS;
})();
