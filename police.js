/* Politsiya: 5 darajali Wanted, patrul mashinalari, zobitlar, vertolyot, hibsga olish. */
'use strict';
CC.Police = class {
  constructor(game) {
    this.g = game; this.heat = 0; this.stars = 0; this.hidden = 0; this.seen = false; this.arrest = 0; this.spawnT = 0; this.seeT = 0; this.heliA = 0; this.heli = null; this.shootT = 3;
    const R = game.renderer, C = CC.hex, b = new CC.MeshBuilder();
    b.blob(0, 0, .3, 1.1, 1, 2, { color: C('#1c2c52') }); b.box(0, .15, -2.8, .35, .35, 3, { color: C('#1c2c52') }); b.box(0, .8, -4.2, .12, 1.3, .6, { color: C('#e8e8ee') });
    b.blob(0, .15, 1.55, .75, .65, .85, { color: C('#8fd0ff') });
    for (const s of [-1, 1]) { b.box(s * .9, -1.35, .3, .12, .12, 3, { color: C('#222222') }); b.box(s * .75, -1.05, .9, .08, .6, .08, { color: C('#222222') }); }
    b.cylinder(0, 1.1, .2, .12, .4, 6, { color: C('#444444') });
    this.body = R.mesh(b); this.rotor = R.mesh(new CC.MeshBuilder().box(0, 0, 0, 9, .05, .28, { color: C('#15161a') }).box(0, 0, 0, .28, .05, 9, { color: C('#15161a') }));
  }
  static starsFor(h) { return h >= 6 ? 5 : h >= 4 ? 4 : h >= 2.4 ? 3 : h >= 1.2 ? 2 : h >= .3 ? 1 : 0; }
  crime(a) {
    if (this.g.state !== 'play') return;
    this.heat = Math.min(8, this.heat + a * (this.copNear(this.g.player.x, this.g.player.z, 45) ? 1.5 : 1)); this.apply();
  }
  setWanted(n) { this.heat = Math.max(this.heat, [0, .35, 1.25, 2.5, 4.1, 6.1][n]); this.apply(); }
  apply() {
    const s = CC.Police.starsFor(this.heat);
    if (s > this.stars) { this.hidden = 0; this.g.ui.toast('Qidiruv darajasi: ' + '★'.repeat(s)); }
    this.stars = Math.max(this.stars, s);
  }
  clear() {
    this.heat = 0; this.stars = 0; this.hidden = 0; this.arrest = 0; this.heli = null;
    for (const c of this.cars()) { c.siren = false; c.mode = 'parked'; c.vx *= .3; c.vz *= .3; c.type = 'police'; }
    this.g.crowd.officers.length = 0;
  }
  cars() { return this.g.traffic.cars.filter(c => c.type === 'police' && c.mode === 'police'); }
  copNear(x, z, r) { return this.cars().some(c => CC.dist(c.x, c.z, x, z) < r) || this.g.crowd.officers.some(o => !o.down && CC.dist(o.x, o.z, x, z) < r); }
  spawn() {
    const t = this.g.traffic, car = t.spawnAI(55, 150); if (!car) return;
    car.type = 'police'; car.spec = CC.DATA.vehicles.police; car.hp = car.spec.hp; car.mode = 'police'; car.color = '#f4f4f6'; car.siren = true; car.cop = { path: [], t: 0, stuck: 0, rev: 0, crew: this.stars >= 3 ? 2 : 1 };
  }
  drive(c, dt) {
    const g = this.g, p = g.player, W = g.world, k = c.cop, d = CC.dist(c.x, c.z, p.x, p.z);
    k.t -= dt;
    if (k.t <= 0) { k.t = .5; k.los = d < 70 && W.ray(c.x, 1, c.z, p.x, 1, p.z) > .95; k.path = k.los ? null : W.route(c.x, c.z, p.x, p.z); }
    let tx = p.x, tz = p.z;
    if (k.path) { let i = 1; while (i < k.path.length - 1 && CC.dist(c.x, c.z, k.path[i][0], k.path[i][1]) < 12) k.path.splice(i, 1); tx = k.path[i][0]; tz = k.path[i][1]; }
    else if (p.car) { const lead = Math.min(.7, d / 40); tx += p.car.vx * lead; tz += p.car.vz * lead; }
    const err = CC.angleDiff(Math.atan2(tx - c.x, tz - c.z), c.yaw), v = c.speed();
    let gas = 1, steer = CC.clamp(-err * 2.2, -1, 1), hand = false;
    const limit = (Math.abs(err) > .6 ? 11 : k.path && CC.dist(c.x, c.z, tx, tz) < 30 ? 17 : 22 + this.stars * 4);
    if (v > limit) gas = v > limit + 4 ? -1 : 0;
    if (!p.car && d < 22 && k.los) { gas = v > 3 ? -1 : d > 9 ? .4 : 0; if (d < 9) hand = true; }
    if (k.rev > 0) { k.rev -= dt; gas = -1; steer = -steer; }
    else if (Math.abs(v) < 1.5 && gas > 0) { k.stuck += dt; if (k.stuck > 1.6) { k.rev = 1.3; k.stuck = 0; } } else k.stuck = 0;
    c.physics(dt, { gas, steer, hand });
    if (!p.car && k.crew > 0 && d < 20 && Math.abs(v) < 5) { k.crew--; g.crowd.officer(c.x + Math.cos(c.yaw) * 2 * (k.crew ? -1 : 1), c.z - Math.sin(c.yaw) * 2 * (k.crew ? -1 : 1)); }
    if (d > 230) g.traffic.remove(c);
    if (c.dead) { c.mode = 'parked'; c.siren = false; }
  }
  update(dt) {
    const g = this.g, p = g.player, W = g.world;
    for (const c of this.cars()) this.drive(c, dt);
    if (!this.stars) { this.heat = Math.max(0, this.heat - dt * .012); return; }
    const want = [0, 1, 2, 3, 5, 6][this.stars];
    this.spawnT -= dt; if (this.spawnT <= 0 && this.cars().length < want) { this.spawn(); this.spawnT = 4 - this.stars * .5; }
    this.seeT -= dt;
    if (this.seeT <= 0) {
      this.seeT = .25;
      const sees = (x, z) => CC.dist(x, z, p.x, p.z) < 65 && W.ray(x, 1.6, z, p.x, 1.4, p.z) > .95;
      this.seen = this.cars().some(c => sees(c.x, c.z)) || g.crowd.officers.some(o => !o.down && sees(o.x, o.z)) || (this.heli && CC.dist(this.heli.x, this.heli.z, p.x, p.z) < 45 && W.ray(this.heli.x, this.heli.y, this.heli.z, p.x, 1.4, p.z) > .95);
    }
    this.hidden = this.seen ? 0 : this.hidden + dt;
    if (this.hidden > this.escapeTime()) { this.clear(); g.economy.xp(60 + 20 * this.stars); g.ui.toast('Politsiyadan qutuldingiz!'); return; }
    /* hibsga olish */
    let grabbing = false;
    if (!p.car) grabbing = g.crowd.officers.some(o => !o.down && CC.dist(o.x, o.z, p.x, p.z) < 2.1) && this.stars < 4;
    else grabbing = Math.abs(p.car.speed()) < 2.5 && this.cars().some(c => CC.dist(c.x, c.z, p.x, p.z) < 7);
    this.arrest = grabbing ? this.arrest + dt : Math.max(0, this.arrest - dt * 2);
    if (this.arrest > (p.car ? 3.5 : 1.6)) { this.arrest = 0; g.busted(); return; }
    if (this.stars >= 4) {
      if (!this.heli) this.heli = { x: p.x - 120, y: 55, z: p.z - 120 };
      this.heliA += dt * .45; const h = this.heli, tx = p.x + Math.cos(this.heliA) * 22, tz = p.z + Math.sin(this.heliA) * 22;
      const dx = tx - h.x, dz = tz - h.z, l = Math.hypot(dx, dz) || 1, s = Math.min(l, 30 * dt); h.x += dx / l * s; h.z += dz / l * s; h.y = 38; h.yaw = Math.atan2(p.x - h.x, p.z - h.z);
      this.shootT -= dt; if (this.stars >= 5 && this.shootT <= 0 && this.seen) { this.shootT = 1.6; CC.Audio.sfx('shot'); g.fx.tracer(h.x, h.y - 1, h.z, p.x + CC.rand(-2, 2), 1, p.z + CC.rand(-2, 2)); if (Math.random() < .35) p.damage(8); }
    }
  }
  escapeTime() { return 7 + this.stars * 4; }
  draw(R, time) {
    const h = this.heli; if (!h) return;
    R.draw(this.body, M4.compose(h.x, h.y, h.z, h.yaw || 0, .12)); R.draw(this.rotor, M4.compose(h.x, h.y + 1.35, h.z, time * 22));
    const p = this.g.player; R.draw(this.g.fx.beam, M4.compose(p.x, .15, p.z, 0, 0, 0, 3.5, .05, 3.5), [1, 1, .85], 0, .5, false);
  }
};
