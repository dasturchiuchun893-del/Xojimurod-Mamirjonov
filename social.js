/* Plyajdagi qizlar bilan tanishuv: suhbat, sovg'a, uchrashuv, turmush va farzandlar. */
'use strict';
(function () {
const GIRLS = [
  { id: 'madina', name: 'Madina', look: { gender: 'f', build: 0, skin: '#e0b08a', hair: '#16110d', hairStyle: 1, top: 'tank', shirt: '#ff5d8f', bottom: 'shorts', pants: '#f4f4f6', shoeType: 'sneakers', shoes: '#f1f1f1', glasses: 1 } },
  { id: 'zilola', name: 'Zilola', look: { gender: 'f', build: 1, skin: '#f2cdb0', hair: '#a9742f', hairStyle: 4, top: 'tee', shirt: '#35e0ff', bottom: 'skirt', pants: '#1d4ed8', shoeType: 'heels', shoes: '#f1f1f1' } },
  { id: 'nodira', name: 'Nodira', look: { gender: 'f', build: 1, skin: '#d9a57e', hair: '#2b1b12', hairStyle: 6, top: 'tank', shirt: '#ffd23f', bottom: 'shorts', pants: '#1d4ed8', shoeType: 'sneakers', shoes: '#20232b', hat: 2 } },
  { id: 'sevara', name: 'Sevara', look: { gender: 'f', build: 0, skin: '#b57b52', hair: '#111827', hairStyle: 1, top: 'tee', shirt: '#7e22ce', bottom: 'shorts', pants: '#f4f4f6', shoeType: 'sneakers', shoes: '#c1121f' } }
];
const CHAT = [
  'Salom! Bugun dengiz juda chiroyli, shunday emasmi?', 'Men bu plyajga har kuni kelaman. Sizni birinchi marta ko‘ryapman.', 'Shamol salqin, lekin suv issiq. Cho‘milib ko‘rdingizmi?',
  'Ko‘ngil ochishni yaxshi ko‘raman: musiqa, sayr va dengiz.', 'Shahar shovqinli, shuning uchun plyajda dam olaman.', 'Siz bu yerlik emassiz shekilli. Shaharni yoqtirdingizmi?',
  'Orzuyim — dengiz bo‘yida kichkina uy va katta oila.', 'Pirsdan kechqurun quyosh botishini ko‘rish — eng yaxshi narsa.'
];
const BOYS = ['Aziz', 'Jasur', 'Bobur', 'Sardor', 'Omar'], GIRLS_N = ['Aysha', 'Laylo', 'Dilnoza', 'Malika', 'Hilola'];
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
CC.Social = class {
  constructor(g) { this.g = g; this.girls = GIRLS.map((d, i) => ({ id: d.id, name: d.name, look: CC.People.look(Object.assign({ glb: CC.pick(['woman1', 'woman2']) }, d.look)), aff: 0, state: 'single', last: -99, a: i * 1.7, x: 0, z: 0, yaw: 0, move: 0, phase: 0 })); this.reset(); }
  reset() { this.spouse = null; this.kids = []; this.day = 0; this.preg = null; this.lastDay = {}; this.lastT = 0; for (const gl of this.girls) { gl.aff = 0; gl.state = 'single'; gl.last = -99; } this.chat = null; }
  spot(i) { const s = CC.Coast.girlSpots; return s.length ? s[(i * 5 + 1) % s.length] : { x: 480, z: 1040, yaw: 0 }; }
  home() { const e = this.g.economy; return ['penthouse', 'cottage', 'safehouse'].find(h => e.has(h)) || 'safehouse'; }
  homePos(k) { const pl = this.g.world.places[this.home()], q = pl.inner || { x: pl.x, z: pl.z }; return { x: q.x + 3.4, z: q.z + (k === 0 ? 0 : (k % 2 ? -1 : 1) * (1 + Math.ceil(k / 2) * .5)) + (k === 0 ? 0 : 0), yaw: -Math.PI / 2 }; }
  update(dt) {
    const g = this.g, W = g.world; if (g.state !== 'play') return; this.chat = null;
    const t = W.time; if (t < this.lastT - 12) { this.day++; this.tickDay(); } this.lastT = t;
    this.girls.forEach((gl, i) => {
      if (this.spouse === gl.id) { const h = this.homePos(0); gl.x = h.x; gl.z = h.z; gl.yaw = h.yaw; gl.move = 0; return; }
      const s = this.spot(i); gl.a += dt * .22; const nx = s.x + Math.cos(gl.a) * 2.2, nz = s.z + Math.sin(gl.a) * 2.2;
      if (this.chat === gl.id) { gl.yaw = Math.atan2(g.player.x - gl.x, g.player.z - gl.z); gl.move = 0; return; }
      if (gl.x) gl.yaw = Math.atan2(nx - gl.x, nz - gl.z); gl.x = nx; gl.z = nz; gl.move = .9; gl.phase += dt * 1.6;
    });
  }
  tickDay() {
    if (this.preg != null && this.day >= this.preg) {
      this.preg = null; const boy = Math.random() < .5, name = CC.pick(boy ? BOYS : GIRLS_N);
      this.kids.push({ name, boy, born: this.day, look: this.kidLook(boy, .4) });
      this.g.ui.banner('FARZAND TUG‘ILDI!', `${name} — ${boy ? 'o‘g‘il' : 'qiz'}. Tabriklaymiz!`, '#ff7ac8'); this.g.economy.xp(200); CC.Audio.sfx('win');
    }
    for (const k of this.kids) k.look.height = Math.min(.8, .4 + (this.day - k.born) * .035);
  }
  kidLook(boy, h) { return CC.People.look({ gender: boy ? 'm' : 'f', build: 1, height: h, skin: this.g.player.look.skin, hair: CC.pick(['#16110d', '#2b1b12', '#a9742f']), hairStyle: boy ? 0 : 4, top: 'tee', shirt: boy ? '#35a7ff' : '#ff7ac8', bottom: boy ? 'shorts' : 'skirt', pants: '#f4f4f6', shoeType: 'sneakers', shoes: '#f1f1f1' }); }
  restore(d) {
    this.reset(); if (!d) return; this.spouse = d.spouse || null; this.preg = d.preg == null ? null : d.preg; this.day = d.day | 0;
    this.kids = (d.kids || []).slice(0, 3).map(k => ({ name: String(k.name).slice(0, 20), boy: !!k.boy, born: k.born | 0, look: this.kidLook(!!k.boy, Math.min(.8, .4 + (this.day - (k.born | 0)) * .035)) }));
    for (const x of d.girls || []) { const gl = this.find(x.id); if (gl) { gl.aff = CC.clamp(+x.aff || 0, 0, 100); gl.state = ['single', 'dating', 'married'].includes(x.state) ? x.state : 'single'; } }
  }
  find(id) { return this.girls.find(x => x.id === id); }
  spouseG() { return this.spouse && this.find(this.spouse); }
  interact(p) {
    for (const gl of this.girls) {
      if (CC.dist(gl.x, gl.z, p.x, p.z) < 2.6 && (this.spouse !== gl.id || this.atHome())) return { text: `<kbd>F</kbd> ${gl.name} bilan gaplashish`, run: () => { this.chat = gl.id; this.line = null; gl.yaw = Math.atan2(p.x - gl.x, p.z - gl.z); this.g.pause(() => this.open(gl)); } };
    }
    return null;
  }
  atHome() { const pl = this.g.world.places[this.home()], q = pl && pl.inner; return !!q && CC.dist(q.x, q.z, this.g.player.x, this.g.player.z) < 14; }
  draw(R, time) {
    const g = this.g, P = CC.People, f = g.cam.focus;
    for (const gl of this.girls) {
      if (!gl.x) continue; const home = this.spouse === gl.id, d = CC.dist(gl.x, gl.z, f[0], f[2]); if (d > 150) continue;
      if (home) { if (!this.atHome()) continue; P.drawStatic(R, gl.look, gl.x, .17, gl.z, gl.yaw); } else P.draw(R, gl.look, { x: gl.x, y: 0, z: gl.z, yaw: gl.yaw, phase: gl.phase, move: gl.move });
    }
    if (this.spouse && this.atHome()) this.kids.forEach((k, i) => { const h = this.homePos(i + 1); P.drawStatic(R, k.look, h.x + .8, .17, h.z, h.yaw + Math.sin(time * .4 + i) * .4); });
  }
  labels() {
    const g = this.g, out = [];
    for (const gl of this.girls) if (gl.x && (this.spouse !== gl.id || this.atHome()) && CC.dist(gl.x, gl.z, g.player.x, g.player.z) < 24) out.push([`♥ ${gl.name}${this.spouse === gl.id ? ' (turmush o‘rtog‘i)' : gl.state === 'dating' ? ' (sevgilingiz)' : ''}`, gl.x, 2.3, gl.z, '#ff7ac8']);
    return out;
  }
  blips() { return this.girls.filter(gl => gl.x && this.spouse !== gl.id && CC.dist(gl.x, gl.z, this.g.player.x, this.g.player.z) < 200).map(gl => ({ x: gl.x, z: gl.z, t: '♥', c: '#ff7ac8', name: gl.name })); }
  /* ---------- suhbat oynasi ---------- */
  say(t) { this.line = t; this.g.ui.refresh(); }
  open(gl) {
    const g = this.g, ui = g.ui, e = g.economy, me = this, W = g.world;
    ui.open(p => {
      const married = this.spouse === gl.id, other = this.spouse && !married, hours = (this.day * 24 + W.time);
      p.appendChild(el('h2', '', `${married ? '💍' : '♥'} ${gl.name}`)); p.appendChild(el('small', '', `Muhabbat: ${Math.round(gl.aff)}/100 • ${married ? 'Turmush o‘rtog‘ingiz' : gl.state === 'dating' ? 'Sevgilingiz' : 'Tanish'} • Naqd: $${e.money.toLocaleString('en-US')}`));
      const bar = el('div', 'bar xp'); bar.style.margin = '8px 0'; bar.appendChild(el('i')); bar.firstChild.style.width = gl.aff + '%'; bar.firstChild.style.background = '#ff7ac8'; p.appendChild(bar);
      p.appendChild(el('p', '', `“${this.line || (married ? 'Salom, azizim! Sizni ko‘rganimdan xursandman.' : CC.pick(CHAT))}”`));
      const add = (n) => { gl.aff = Math.min(100, gl.aff + n); }, act = fn => () => { fn(); ui.refresh(); }, row = (t, s, b) => ui.row(p, t, s, b);
      row('Suhbatlashish', 'Bepul • har soatda +', ui.btn('Gaplashish', act(() => { if (hours - gl.last < 1) return me.say('Hozirgina gaplashdik-ku 😊 Biroz keyinroq.'); gl.last = hours; add(married ? 2 : 5); me.say(CC.pick(CHAT)); })));
      if (!other) {
        row('Gul sovg‘a qilish', 'Muhabbat +10', ui.btn('$150', act(() => { if (e.spend(150)) { add(10); me.say('Voy, rahmat! Gullar juda chiroyli 💐'); } })));
        row('Kafega taklif qilish', gl.aff < 20 ? 'Kamida 20 muhabbat kerak' : 'Muhabbat +15', ui.btn('$400', act(() => { if (gl.aff < 20) return me.say('Hali bir-birimizni yaxshi bilmaymiz... keyinroq.'); if (e.spend(400)) { add(15); W.time = (W.time + 2) % 24; me.say('Kafe juda yoqdi! Vaqt qanday o‘tganini bilmay qoldim.'); } })));
        row('Plyajda sayr qilish', gl.aff < 35 ? 'Kamida 35 muhabbat kerak' : 'Bepul • muhabbat +12', ui.btn('Sayr', act(() => { if (gl.aff < 35) return me.say('Sayrga chiqish uchun hali erta, keling biroz tanishaylik.'); add(12); W.time = (W.time + 1) % 24; e.xp(30); me.say('Qum ustida yurish zo‘r bo‘ldi! Siz bilan vaqt tez o‘tadi.'); })));
        if (!married && gl.state === 'single') row('Sevgi izhor qilish', 'Kamida 50 muhabbat', ui.btn('Izhor', act(() => { if (gl.aff < 50) return me.say('Siz yaxshi insonsiz, lekin hali bir-birimizni kam bilamiz...'); gl.state = 'dating'; me.say('Men ham sizni yoqtiraman! Endi biz sevgilimiz 💖'); g.ui.toast(`${gl.name} sizning sevgilingiz`); })));
        if (!married && gl.state === 'dating') row('Turmush qurishni taklif qilish', 'Kamida 80 muhabbat • uzuk $8,000 + to‘y $4,000', ui.btn('$12,000', act(() => {
          if (gl.aff < 80) return me.say('Men sizni yaxshi ko‘raman, lekin hali tayyor emasman. Yana birga vaqt o‘tkazaylik.');
          if (e.money < 12000) return ui.toast('Uzuk va to‘y uchun $12,000 kerak');
          if (!e.spend(12000)) return; me.spouse = gl.id; gl.state = 'married'; me.preg = null; add(100); e.xp(500);
          ui.banner('TURMUSH QURDINGIZ! 💍', `${gl.name} endi sizning turmush o‘rtog‘ingiz. U ${CC.DATA.properties[me.home()].name}da yashaydi`, '#ff7ac8'); CC.Audio.sfx('win'); me.say('Ha! Albatta roziman! Eng baxtli kunim 💍');
        })));
      } else row('', `${this.find(this.spouse).name} bilan turmush qurgansiz. ${gl.name} do‘stona suhbatlashadi.`, el('span'));
      if (married) {
        const homeName = CC.DATA.properties[this.home()].name;
        row('Uy taomi', 'Sog‘liq to‘liq tiklanadi', ui.btn('Yeyish', act(() => { if (!me.atHome()) return me.say(`Ovqat uyda (${homeName}) tayyor bo‘ladi.`); g.player.health = 100; me.say('Mazali palov tayyorladim, to‘yib yeng!'); })));
        row('Farzand ko‘rish', this.preg != null ? `Kutilmoqda (${Math.max(0, this.preg - this.day)} kun)` : this.kids.length >= 3 ? 'Oilangiz katta: 3 farzand' : `Hozir ${this.kids.length} farzand`, ui.btn('Rejalash', act(() => {
          if (this.kids.length >= 3) return me.say('Uchta farzand — mana bu katta oila! 😊'); if (this.preg != null) return me.say('Biroz sabr qiling, farzandimizni kutayapmiz.');
          if (gl.aff < 60) return me.say('Avval munosabatlarimizni mustahkamlaylik.'); this.preg = this.day + 2; me.say('Biz farzand kutamiz! 2 kundan keyin xushxabar bo‘ladi 👶');
        })));
        row('Oilaviy sayr', 'Bepul • kuniga bir marta • XP', ui.btn('Chiqish', act(() => { if (this.lastDay.walk === this.day) return me.say('Bugun sayr qildik, ertaga yana!'); this.lastDay.walk = this.day; add(5); e.xp(60 + this.kids.length * 40); W.time = (W.time + 2) % 24; me.say('Oila bilan sayr — eng yaxshi dam olish!'); })));
        if (this.kids.length) p.appendChild(el('p', '', '👶 Farzandlar: ' + this.kids.map(k => `${k.name} (${k.boy ? 'o‘g‘il' : 'qiz'})`).join(', ')));
      }
      row('', '', ui.btn('Xayrlashish', () => { me.chat = null; g.resume(); }));
    }, false);
  }
};
})();
