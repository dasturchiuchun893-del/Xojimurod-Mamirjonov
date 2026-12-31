/* O'rmon (sharqda), hayvonlar, ov va ovchi uyi. */
'use strict';
(function () {
const S = 960, M4 = CC.M4;
const SP = {
  rabbit: { name: 'Quyon', price: 60, hp: 20, speed: 7, flee: 15, size: .5, r: .35, n: 26, x: [.0, .5], col: '#b9a58a' },
  fox: { name: 'Tulki', price: 140, hp: 35, speed: 8.5, flee: 13, size: .8, r: .45, n: 14, x: [.0, .6], col: '#d9722b' },
  deer: { name: 'Kiyik', price: 320, hp: 70, speed: 11, flee: 26, size: 1.5, r: .8, n: 22, x: [.25, .8], col: '#9a6b3f', glb: 'stag' },
  cow: { name: 'Sigir', price: 420, hp: 110, speed: 7, flee: 14, size: 1.6, r: .9, n: 10, x: [.0, .45], col: '#e6e2da', glb: 'cow' },
  horse: { name: 'Ot', price: 700, hp: 130, speed: 13, flee: 28, size: 1.7, r: .9, n: 7, x: [.2, .7], col: '#7a4a28', glb: 'horse' },
  bull: { name: 'Buqa', price: 650, hp: 170, speed: 10, aggro: 15, dmg: 20, size: 1.7, r: 1.0, n: 5, x: [.5, 1], col: '#3a2a22', glb: 'bull' },
  boar: { name: 'Yovvoyi cho‘chqa', price: 260, hp: 90, speed: 8, aggro: 14, dmg: 12, size: 1.1, r: .7, n: 14, x: [.4, 1], col: '#4a3a33' },
  wolf: { name: 'Bo‘ri', price: 380, hp: 70, speed: 11.5, aggro: 24, dmg: 14, size: 1.1, r: .6, n: 10, x: [.55, 1], col: '#7d8087' },
  bear: { name: 'Ayiq', price: 900, hp: 260, speed: 8, aggro: 20, dmg: 26, size: 1.9, r: 1.2, n: 6, x: [.7, 1], col: '#4a2f1e' }
};
const X0 = S + 60, X1 = S + 495;
const cache = {};
function mesh(R, t) {
  if (cache[t]) return cache[t];
  const sp = SP[t], c = CC.hex(sp.col), dk = c.map(v => v * .55), lt = c.map(v => Math.min(1, v * 1.5 + .12)), b = new CC.MeshBuilder(), K = { color: c }, D = { color: dk }, Lg = { color: lt }, W = { color: [.95, .95, .95] }, N = { color: [.06, .05, .05] };
  let legL = .3, hwx = .1, hz = .3;
  if (t === 'rabbit') { legL = .14; hwx = .07; hz = .13; b.blob(0, 0, 0, .12, .13, .24, K, 14, 9); b.blob(0, .1, .26, .08, .08, .1, K, 12, 7); for (const s of [-1, 1]) { b.box(s * .04, .27, .24, .025, .17, .05, K); b.blob(s * .09, .02, -.04, .05, .07, .12, D, 10, 5); } b.blob(0, .06, -.26, .05, .05, .05, W, 10, 5); b.box(0, .12, .34, .02, .02, .02, N); }
  if (t === 'fox') { legL = .3; hwx = .09; hz = .28; b.blob(0, 0, 0, .13, .15, .38, K, 14, 9); b.blob(0, .1, .42, .09, .09, .11, K, 12, 7); b.box(0, .07, .55, .05, .05, .12, Lg); for (const s of [-1, 1]) b.tri([s * .07, .2, .42], [s * .02, .2, .4], [s * .05, .32, .41], D), b.tri([s * .02, .2, .4], [s * .07, .2, .42], [s * .05, .32, .41], D); b.blob(0, .04, -.55, .08, .09, .3, K, 12, 7); b.blob(0, .04, -.78, .06, .06, .1, W, 10, 5); b.box(0, .12, .6, .03, .03, .03, N); }
  if (t === 'deer') { legL = .72; hwx = .12; hz = .46; b.blob(0, 0, 0, .21, .26, .62, K, 16, 10); b.blob(0, .05, 0, .22, .1, .55, Lg, 14, 5); b.blob(0, .38, .6, .09, .27, .09, K, 10, 7); b.blob(0, .62, .72, .1, .1, .17, K, 12, 7); b.box(0, .6, .9, .05, .05, .1, N);
    for (const s of [-1, 1]) { b.box(s * .07, .8, .64, .02, .26, .02, W); b.box(s * .13, .98, .66, .02, .2, .02, W); b.box(s * .08, .95, .75, .02, .02, .18, W); b.tri([s * .09, .68, .68], [s * .16, .72, .64], [s * .13, .8, .66], D); } b.blob(0, .1, -.66, .06, .09, .05, W, 10, 5); }
  if (t === 'boar') { legL = .38; hwx = .16; hz = .34; b.blob(0, 0, 0, .3, .32, .56, K, 16, 10); b.blob(0, .06, .6, .2, .2, .22, K, 14, 9); b.box(0, .02, .84, .12, .1, .14, D); for (const s of [-1, 1]) { b.tri([s * .06, .0, .9], [s * .1, .12, .84], [s * .06, .1, .78], W); b.tri([s * .1, .12, .84], [s * .06, .0, .9], [s * .06, .1, .78], W); b.tri([s * .12, .24, .6], [s * .06, .24, .56], [s * .09, .36, .58], D); } b.blob(0, .22, 0, .1, .08, .45, D, 10, 5); }
  if (t === 'wolf') { legL = .52; hwx = .11; hz = .38; b.blob(0, 0, 0, .17, .22, .56, K, 16, 10); b.blob(0, .06, .15, .18, .2, .25, Lg, 12, 7); b.blob(0, .16, .58, .12, .13, .16, K, 14, 9); b.box(0, .1, .78, .07, .07, .16, Lg); for (const s of [-1, 1]) b.tri([s * .09, .28, .58], [s * .03, .28, .55], [s * .06, .42, .56], D), b.tri([s * .03, .28, .55], [s * .09, .28, .58], [s * .06, .42, .56], D); b.blob(0, -.08, -.68, .07, .1, .3, K, 12, 7); b.box(0, .16, .85, .03, .03, .03, N); }
  if (t === 'bear') { legL = .55; hwx = .24; hz = .5; b.blob(0, 0, 0, .44, .48, .86, K, 18, 12); b.blob(0, .46, .26, .3, .25, .3, K, 14, 9); b.blob(0, .22, .88, .24, .24, .26, K, 16, 10); b.blob(0, .12, 1.12, .12, .1, .1, Lg, 12, 7); for (const s of [-1, 1]) b.blob(s * .17, .46, .86, .07, .07, .05, D, 10, 5); b.box(0, .2, 1.22, .05, .04, .03, N); }
  const L = new CC.MeshBuilder(); L.box(0, -legL / 2, 0, hwx * .8, legL, hwx * .8, D);
  return cache[t] = { body: R.mesh(b), leg: R.mesh(L), legL, hx: Math.max(.09, hwx * 1.1), hz };
}

CC.Wild = {
  SP,
  build(world, R) {
    const T = CC.TEX, C = CC.hex, rnd = CC.rng(31), m = new CC.MeshBuilder();
    m.plane(S + 40, -40, S + 520, S + 40, .012, { layer: T.GRASS, uv: 90, color: [.62, .85, .52] });
    /* yo'l: shahardan ovchi uyigacha */
    m.plane(S - 8, 474, S + 120, 486, .03, { layer: T.ASPHALT, uv: 14, color: [.9, .9, .92] });
    for (let x = S + 4; x < S + 112; x += 14) m.plane(x, 479.8, x + 6, 480.2, .05, { color: C('#e8e8e8') });
    const clear = (x, z) => (x > 1000 && x < 1400 && z > 545 && z < 945) || (Math.abs(z - 480) < 14 && x < S + 150) || CC.dist(x, z, 1062, 490) < 38 || CC.dist(x, z, 1060, 150) < 78;
    const leafs = ['#2f6b3a', '#2a5f33', '#3a7a3f', '#24552e'], oaks = ['#4a8a3a', '#5a9a40', '#3f7d34'];
    let trees = 0;
    for (let z = 8; z < S; z += 15) for (let x = S + 52; x < X1 + 20; x += 15) {
      const px = x + rnd() * 11 - 5, pz = z + rnd() * 11 - 5; if (rnd() < .38 || clear(px, pz)) continue;
      const s = .75 + rnd() * .75; trees++;
      if (rnd() < .68) {
        const col = CC.hex(leafs[(rnd() * 4) | 0]);
        m.cylinder(px, 1.2 * s, pz, .28 * s, 2.4 * s, 6, { layer: T.WOOD, color: [.8, .65, .5] });
        for (let k = 0; k < 3; k++) { const y0 = (1.8 + k * 2.1) * s, rr = (2.5 - k * .7) * s, ap = [px, y0 + 3.1 * s, pz], g = k * .08;
          for (let a = 0; a < 7; a++) { const a0 = a / 7 * 6.2832, a1 = (a + 1) / 7 * 6.2832, p0 = [px + Math.cos(a0) * rr, y0, pz + Math.sin(a0) * rr], p1 = [px + Math.cos(a1) * rr, y0, pz + Math.sin(a1) * rr], c = { color: col.map(v => v * (.85 + g + (a % 2) * .08)) }; m.tri(ap, p1, p0, c); m.tri(ap, p0, p1, c); } }
      } else {
        const col = CC.hex(oaks[(rnd() * 3) | 0]);
        m.cylinder(px, 1.6 * s, pz, .36 * s, 3.2 * s, 7, { layer: T.WOOD, color: [.85, .7, .55] });
        m.blob(px, 4.6 * s, pz, 2.5 * s, 2.1 * s, 2.5 * s, { color: col }, 14, 9); m.blob(px + 1.1 * s, 3.9 * s, pz + .6 * s, 1.6 * s, 1.4 * s, 1.6 * s, { color: col.map(v => v * .9) }, 12, 7);
      }
      world.addBox(px - .4 * s, pz - .4 * s, px + .4 * s, pz + .4 * s, 8);
    }
    for (let i = 0; i < 90; i++) { const x = S + 60 + rnd() * 430, z = 10 + rnd() * 940; if (clear(x, z)) continue; const s = .5 + rnd() * 1.4; m.blob(x, .25 * s, z, s, .6 * s, s * .9, { color: [.45 + rnd() * .1, .46 + rnd() * .1, .48 + rnd() * .1] }, 12, 7); if (s > 1.1) world.addBox(x - s * .7, z - s * .7, x + s * .7, z + s * .7, .7 * s); }
    for (let i = 0; i < 160; i++) { const x = S + 55 + rnd() * 440, z = 5 + rnd() * 950; if (clear(x, z)) continue; m.blob(x, .25, z, .5 + rnd() * .4, .3, .5 + rnd() * .4, { color: [.25 + rnd() * .2, .5 + rnd() * .2, .25] }, 10, 5); }
    R.addStatic(m);
    /* ovchi uyi */
    const h = new CC.MeshBuilder(), hx = 1062, hz = 470;
    h.box(hx, 1.6, hz, 11, 3.2, 7, { layer: T.WOOD, uv: 3, color: [1.15, .9, .75] });
    for (let k = 0; k < 2; k++) { const s = k ? 1 : -1; h.quad([hx - 6.4, 3.1, hz + s * 4], [hx + 6.4, 3.1, hz + s * 4], [hx + 6.4, 4.6, hz], [hx - 6.4, 4.6, hz], { color: C('#6b3a1e') }); h.quad([hx - 6.4, 4.6, hz], [hx + 6.4, 4.6, hz], [hx + 6.4, 3.1, hz + s * 4], [hx - 6.4, 3.1, hz + s * 4], { color: C('#6b3a1e') }); }
    h.box(hx, 1.2, hz + 3.55, 1.4, 2.4, .12, { color: C('#3a2414') }); h.box(hx - 3.2, 1.8, hz + 3.55, 1.6, 1.2, .1, { color: C('#7ec8ff'), em: 2 }); h.box(hx + 3.2, 1.8, hz + 3.55, 1.6, 1.2, .1, { color: C('#7ec8ff'), em: 2 });
    h.box(hx, 3.9, hz + 4.2, 6, .9, .15, { color: C('#2d5a27') }); h.box(hx, 3.9, hz + 4.3, 5.6, .6, .05, { color: C('#ffd23f'), em: 2 });
    h.box(hx, .6, hz + 5.2, 5, 1.2, .8, { layer: T.WOOD, color: [1.2, 1, .8] });
    for (const s of [-1, 1]) { h.box(hx + s * 3.6, 3.3, hz + 3.6, .5, .1, .1, { color: C('#e8e2d6') }); h.cylinder(hx + s * 7.5, .4, hz + 3, .8, .8, 8, { layer: T.WOOD }); }
    h.cylinder(hx + 9, .15, hz + 5, .9, .3, 8, { color: C('#444') }); 
    for (let a = 0; a < 6; a++) h.box(hx + 9 + Math.cos(a) * .5, .45, hz + 5 + Math.sin(a) * .5, .12, .9, .12, { layer: T.WOOD });
    h.box(hx + 9, .55, hz + 5, .5, .6, .5, { color: C('#ff7b00'), em: 1 });
    R.addStatic(h); world.addBox(hx - 5.6, hz - 3.6, hx + 5.6, hz + 3.6, 4.6); world.addBox(hx - 2.6, hz + 4.8, hx + 2.6, hz + 5.6, 1.2);
    world.places.hunter = { id: 'hunter', name: 'Ovchi uyi', x: hx, z: hz + 8, color: '#7bd957', letter: 'O' };
  },
  rand() { return Math.random(); }
};

CC.Animals = class {
  constructor(g) { this.g = g; this.list = []; this.spawnAll(); }
  reset() { this.spawnAll(); }
  spawnAll() {
    this.list = [];
    for (const [t, sp] of Object.entries(SP)) for (let i = 0; i < sp.n; i++) this.spawn(t);
  }
  spawn(t, far) {
    const sp = SP[t], W = this.g.world; let x, z, n = 0;
    do { const f = sp.x[0] + Math.random() * (sp.x[1] - sp.x[0]); x = X0 + f * (X1 - X0); z = 20 + Math.random() * 920; n++; } while (n < 20 && ((x > 1000 && x < 1400 && z > 540 && z < 950) || CC.dist(x, z, 1062, 490) < 60 || CC.dist(x, z, this.g.player.x, this.g.player.z) < (far ? 120 : 15)));
    const a = { t, sp, x, z, yaw: Math.random() * 6.28, hp: sp.hp, dead: false, tdead: 0, state: 'idle', st: Math.random() * 3, tx: x, tz: z, ph: Math.random() * 9, mv: 0, bite: 0, home: [x, z], pan: 0 };
    this.list.push(a); return a;
  }
  near(x, z, r) { return this.list.filter(a => !a.dead && CC.dist(a.x, a.z, x, z) < r); }
  hurt(a, dmg) { if (a.dead) return; a.hp -= dmg; a.pan = 6; if (a.hp <= 0) this.kill(a); }
  kill(a) { a.dead = true; a.tdead = 0; CC.Audio.sfx('hit'); }
  update(dt) {
    const g = this.g, p = g.player, W = g.world, alive = g.state === 'play' && p.health > 0;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const a = this.list[i], d = CC.dist(a.x, a.z, p.x, p.z);
      if (a.dead) {
        a.tdead += dt;
        if (d < 2.6 && !p.car && !p.craft && alive && a.tdead > .3) { const e = g.economy; e.loot = e.loot || {}; e.loot[a.t] = (e.loot[a.t] || 0) + 1; g.ui.toast(`+ ${a.sp.name} (${a.sp.price}$ turadi). Ovchi uyida soting`); e.xp(12); CC.Audio.sfx('cash'); this.list.splice(i, 1); setTimeout(() => this.spawn(a.t, true), 25000); continue; }
        if (a.tdead > 240) { this.list.splice(i, 1); this.spawn(a.t, true); }
        continue;
      }
      if (d > 230) continue;
      const sp = a.sp, car = p.car;
      /* mashina urib yuborish */
      if (car && Math.hypot(car.vx, car.vz) > 6 && CC.dist(a.x, a.z, car.x, car.z) < sp.r + 1.6) { this.hurt(a, 999); continue; }
      let mode = 'wander', tx = a.tx, tz = a.tz, spd = sp.speed * .3;
      if (alive && !p.craft) {
        if (sp.flee && (d < sp.flee || a.pan > 0)) { const dx = a.x - p.x, dz = a.z - p.z, l = Math.hypot(dx, dz) || 1; tx = a.x + dx / l * 30 + Math.sin(a.ph) * 8; tz = a.z + dz / l * 30; mode = 'flee'; spd = sp.speed; }
        else if (sp.aggro && (d < sp.aggro || a.pan > 0)) { tx = p.x; tz = p.z; mode = 'chase'; spd = sp.speed; }
      }
      a.pan = Math.max(0, a.pan - dt);
      if (mode === 'wander') { a.st -= dt; if (a.st <= 0) { a.st = 2 + Math.random() * 5; if (Math.random() < .5) { a.tx = a.x; a.tz = a.z; } else { a.tx = CC.clamp(a.home[0] + (Math.random() - .5) * 40, X0, X1); a.tz = CC.clamp(a.home[1] + (Math.random() - .5) * 40, 10, 950); } } tx = a.tx; tz = a.tz; }
      const dx = tx - a.x, dz = tz - a.z, dl = Math.hypot(dx, dz);
      if (dl > .6) { const want = Math.atan2(dx, dz); a.yaw += CC.angleDiff(want, a.yaw) * Math.min(1, dt * 7); a.mv = spd; } else a.mv = 0;
      if (mode === 'chase' && d < sp.r + .9) {
        a.mv = 0; a.bite -= dt; if (a.bite <= 0 && !p.car) { a.bite = .8; p.damage(sp.dmg); CC.Audio.sfx('hit'); if (p.health > 0 && Math.random() < .3) g.ui.toast(sp.name + ' hujum qilmoqda!'); }
      }
      if (a.mv) { a.x += Math.sin(a.yaw) * a.mv * dt; a.z += Math.cos(a.yaw) * a.mv * dt; W.collide(a, sp.r * .6, 0); a.x = CC.clamp(a.x, X0 - 20, X1 + 10); a.z = CC.clamp(a.z, 5, 955); a.ph += dt * (3 + a.mv * .9); }
    }
  }
  draw(R, time) {
    const f = this.g.cam.focus;
    for (const a of this.list) {
      if (CC.dist(a.x, a.z, f[0], f[2]) > 170) continue;
      if (a.sp.glb && CC.Chars.hasModel(a.sp.glb)) { CC.Chars.drawAnimal(R, a.sp.glb, a.x, 0, a.z, a.yaw, a.dead ? 0 : a.mv, time + a.ph, 1, a.dead); continue; }
      const M = mesh(R, a.t), s = a.sp.size, sw = Math.sin(a.ph) * (a.mv > 0 ? .6 : 0), lg = M.legL * s, by = lg, bob = a.mv > 3 ? Math.abs(Math.sin(a.ph)) * .06 * s : 0;
      let root;
      if (a.dead) root = M4.compose(a.x, Math.max(.12, .3 * s) * .9, a.z, a.yaw, 0, Math.PI / 2 * .93, s, s, s); else root = M4.compose(a.x, by + bob, a.z, a.yaw, 0, 0, s, s, s);
      R.draw(M.body, root, null);
      if (a.dead) continue;
      for (const [lx, lz, ph] of [[-1, 1, 1], [1, 1, -1], [-1, -1, -1], [1, -1, 1]]) R.draw(M.leg, M4.mul(root, M4.compose(lx * M.hx, 0, lz * M.hz, 0, sw * ph * (a.mv > 3 ? 1.2 : 1), 0)), null);
    }
  }
};
})();
