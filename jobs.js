/* Taksi chaqirish (T) va qurilish ishchisi ishi. */
'use strict';
(function () {
const S = 960;
const SITE = { pile: { x: 1022, z: 172 }, wall: [0, 1, 2, 3, 4].map(i => ({ x: 1046 + i * 8, z: 166 })), office: { x: 1025, z: 193 } };
CC.Jobs = class {
  constructor(g) { this.g = g; this.job = null; this.carry = false; this.trip = null; this.car = null; }
  reset() { this.job = null; this.carry = false; this.trip = null; this.car = null; const p = this.g.player; if (p) p.frozen = false; if (this.fade) this.fade.style.opacity = 0; }
  /* ------------ taksi ------------ */
  dests() {
    const g = this.g, W = g.world, out = [], home = W.places[g.social.home()];
    out.push({ n: 'Uy', x: home.x, z: home.z });
    for (const q of Object.values(W.places)) if (q.id !== g.social.home() && q.id !== 'build' && q.id !== 'hunter') out.push({ n: q.name, x: q.x, z: q.z });
    out.push({ n: 'Qurilish maydoni', x: SITE.office.x, z: SITE.office.z + 1 }, { n: 'Ovchi uyi (o‘rmon)', x: W.places.hunter.x, z: W.places.hunter.z + 1 }, { n: 'Aeroport', x: 150, z: S + 22 }, { n: 'Vertolyot maydoni', x: 480, z: S + 82 }, { n: 'Plyaj', x: 400, z: S + 80 }, { n: 'Qayiq pirsi', x: 478, z: S + 112 });
    return out;
  }
  callTaxi() {
    const g = this.g, p = g.player;
    if (p.car || p.craft) return g.ui.toast('Taksi chaqirish uchun transportdan tushing');
    if (g.police.stars > 0) return g.ui.toast('Politsiya sizni qidirmoqda — taksi to‘xtamaydi!');
    if (this.trip) return;
    g.pause(() => g.ui.taxi());
  }
  start(d) {
    const g = this.g, p = g.player, fare = Math.max(20, Math.round(CC.dist(d.x, d.z, p.x, p.z) * .05));
    if (!g.economy.spend(fare)) return;
    g.resume(); p.frozen = true; this.trip = { t: 0, d, fare, moved: false };
    this.car = new CC.Car(g, 'sedan', p.x + Math.cos(p.yaw) * 3.2, p.z - Math.sin(p.yaw) * 3.2, p.yaw, '#f2c500'); this.car.mode = 'ai'; this.car.display = false;
    g.ui.toast(`🚕 Taksi yo‘lda... ($${fare})`); CC.Audio.sfx('horn');
  }
  fadeEl() { if (!this.fade) { const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:50;transition:opacity .7s'; document.body.appendChild(f); this.fade = f; } return this.fade; }
  update(dt) {
    const g = this.g, p = g.player, tr = this.trip; if (!tr) return;
    tr.t += dt;
    if (tr.t > 2.6 && tr.t < 3.3) this.fadeEl().style.opacity = 1;
    if (tr.t >= 3.3 && !tr.moved) {
      tr.moved = true; const d = tr.d; p.teleport(d.x, d.z + 1.5, 0); p.camYaw = 0; this.car = new CC.Car(g, 'sedan', d.x - 5, d.z + 3, Math.PI / 2, '#f2c500'); this.car.mode = 'ai'; CC.Audio.sfx('door');
    }
    if (tr.t > 3.6) this.fadeEl().style.opacity = 0;
    if (this.car && tr.moved) { this.car.x += 10 * dt * Math.min(1, (tr.t - 3.6) * .6 > 0 ? (tr.t - 3.6) : 0); }
    if (tr.t > 5.6) { p.frozen = false; this.trip = null; this.car = null; g.ui.toast('Manzilga yetib keldingiz'); }
  }
  draw(R, time) { if (this.car) { this.car.draw(R, time); } }
  /* ------------ qurilish ------------ */
  hud() {
    const j = this.job; if (!j) return '';
    return `<h4>QURILISH ISHI</h4>${this.carry ? 'Gishtni devorga olib boring (F)' : 'Gisht uyumidan gisht oling (F)'}<br><small>Yetkazildi: ${j.n}/${j.target} • Ish haqi $${j.n * 110}</small>`;
  }
  interact(p) {
    const j = this.job, g = this.g; if (!j) return null;
    if (!this.carry && CC.dist(p.x, p.z, SITE.pile.x, SITE.pile.z) < 4) return { text: '<kbd>F</kbd> Gisht olish', run: () => { this.carry = true; CC.Audio.sfx('door'); } };
    const w = SITE.wall[j.n % 5];
    if (this.carry && CC.dist(p.x, p.z, w.x, w.z) < 3.2) return { text: '<kbd>F</kbd> Gisht terish', run: () => { this.carry = false; j.n++; g.economy.earn(110, null); g.economy.xp(15); CC.Audio.sfx('cash'); if (j.n >= j.target) { g.economy.earn(600, 'Smena tugadi! Bonus'); g.economy.xp(150); g.ui.banner('SMENA TUGADI', '8 ta gisht yetkazildi. Bonus $600', '#ffb703'); this.job = null; } } };
    return null;
  }
  start_job() { if (this.job) return; this.job = { n: 0, target: 8 }; this.carry = false; this.g.ui.toast('Ish boshlandi: gisht uyumidan devorga gisht tashing'); }
  stop_job() { this.job = null; this.carry = false; this.g.ui.toast('Ish tugatildi'); }
  markers(R, fx, time) {
    const j = this.job; if (!j) return;
    if (!this.carry) fx.marker(R, SITE.pile.x, SITE.pile.z, 1.6, '#ffb703', time, .6); else { const w = SITE.wall[j.n % 5]; fx.marker(R, w.x, w.z, 1.6, '#35e0ff', time, .6); }
  }
  drawCarry(R) { if (this.carry && !this.g.player.car) { const p = this.g.player; if (!this.brick) { const m = new CC.MeshBuilder(); m.box(0, 0, 0, .5, .25, .3, { color: [.7, .27, .2] }); m.box(0, .26, 0, .5, .25, .3, { color: [.65, .25, .18] }); this.brick = R.mesh(m); } R.draw(this.brick, CC.M4.compose(p.x + Math.sin(p.yaw) * .35, p.y + 1.15, p.z + Math.cos(p.yaw) * .35, p.yaw, 0, 0), null); } }
  static build(world, R) {
    const T = CC.TEX, C = CC.hex, m = new CC.MeshBuilder(), bx = 1060, bz = 150;
    m.box(bx, .2, bz, 46, .4, 34, { layer: T.PAVE, uv: 12, color: [.85, .85, .88] });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = bx - 15 + i * 10, z = bz - 10 + j * 10; m.box(x, 4.7, z, .7, 9, .7, { layer: T.METAL, uv: 2, color: [1.1, .8, .5] }); world.addBox(x - .4, z - .4, x + .4, z + .4, 9); }
    for (const y of [4.6, 9]) for (let j = 0; j < 3; j++) m.box(bx, y, bz - 10 + j * 10, 30.6, .5, .5, { layer: T.METAL, uv: 2, color: [1.1, .8, .5] });
    for (let i = 0; i < 4; i++) for (const y of [4.6, 9]) m.box(bx - 15 + i * 10, y, bz, .5, .5, 20.6, { layer: T.METAL, uv: 2, color: [1.1, .8, .5] });
    for (let i = 0; i < 3; i++) m.box(bx - 10 + i * 10, 4.9, bz, 9.6, .3, 19.6, { layer: T.PAVE, uv: 8, color: [.8, .8, .85] });
    /* qisman qurilgan devor */
    m.box(1066, .9, 166, 42, 1.8, .6, { layer: T.BRICK, uv: 10, color: [1.2, .8, .7] }); m.box(1056, 1.7, 166, 24, .9, .6, { layer: T.BRICK, uv: 8, color: [1.2, .8, .7] });
    /* kran */
    m.box(1090, 15, 140, 1.4, 30, 1.4, { layer: T.METAL, uv: 3, color: [1.5, 1.2, .3] }); m.box(1080, 30, 140, 30, .9, .9, { layer: T.METAL, uv: 3, color: [1.5, 1.2, .3] }); m.box(1098, 29.2, 140, 4, 2, 2.4, { color: C('#555') }); m.box(1076, 31, 140, 1.4, 2, 1.4, { color: C('#ffb703') }); m.box(1070, 26, 140, .08, 8, .08, { color: C('#222') }); m.box(1070, 22, 140, .8, .5, .8, { color: C('#c1121f') });
    m.box(1090, 32.2, 140, .5, 1, .5, { color: C('#ff2200'), em: 1 }); world.addBox(1089, 139, 1091, 141, 30);
    /* gisht uyumi + poddon */
    const P = SITE.pile; m.box(P.x, .15, P.z, 4, .3, 3, { layer: T.WOOD }); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) m.box(P.x - 1.2 + i * 1.2, .8, P.z - .7 + j * 1.4, 1.1, 1.0, 1.3, { layer: T.BRICK, uv: 2, color: [1.3, .8, .6] });
    m.box(P.x - 1.2, 1.6, P.z, 1.1, .6, 1.3, { layer: T.BRICK, uv: 2, color: [1.3, .8, .6] });
    /* ofis konteyner */
    const o = SITE.office; m.box(o.x, 1.5, o.z - 2, 6.2, 3, 2.6, { layer: T.METAL, uv: 3, color: [.6, .8, 1.5] }); m.box(o.x, 1.5, o.z - .68, 3, 2, .1, { color: C('#7ec8ff'), em: 2 }); m.box(o.x, 3.4, o.z - .6, 4, .8, .1, { color: C('#ffb703'), em: 2 }); world.addBox(o.x - 3.1, o.z - 3.3, o.x + 3.1, o.z - .7, 3);
    for (let i = 0; i < 6; i++) { const x = 1018 + (i % 3) * 3, z = 150 + Math.floor(i / 3) * 3; m.box(x, .4, z, .9, .8, .9, { color: C(i % 2 ? '#ff7b00' : '#e8e8e8') }); }
    R.addStatic(m); world.addBox(P.x - 2, P.z - 1.6, P.x + 2, P.z + 1.6, 2);
    world.places.build = { id: 'build', name: 'Qurilish maydoni', x: o.x, z: o.z, color: '#ffb703', letter: 'Q' };
  }
};
CC.Jobs.SITE = SITE;
})();
