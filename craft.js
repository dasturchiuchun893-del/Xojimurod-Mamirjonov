/* Qayiq, jet-ski, vertolyot va samolyot: modellar, fizika va boshqaruv. */
'use strict';
(function () {
const M4 = CC.M4, C = CC.hex, WATER_Y = -.6;
const SPEC = {
  speedboat: { name: 'Marlin tezyurar qayig‘i', top: 34, acc: 11, turn: 1.55, len: 7, wid: 2.4, enter: 9, cam: 11, camH: 2.4, seat: [0, .86, -.35], r: 2.2 },
  jetski: { name: 'Wave jet-ski', top: 31, acc: 15, turn: 2.5, len: 2.9, wid: 1.1, enter: 6, cam: 7.5, camH: 1.8, seat: [0, .68, -.3], r: 1.2 },
  heli: { name: 'Falcon vertolyoti', top: 42, acc: 8, turn: 1.5, len: 9, wid: 2.4, enter: 7, cam: 17, camH: 2.5, seat: [.5, 1.12, .75], r: 2.6 },
  plane: { name: 'Skylark samolyoti', top: 78, acc: 18, turn: 1, len: 8.5, wid: 11, enter: 8, cam: 20, camH: 2.8, seat: [.42, 1.02, .55], r: 3.5 }
};
const cache = {};
const hullRing = (z, hw, k, t, yo) => [[0, k], [hw * .55, k + .18], [hw * .97, .2 + yo * .5], [hw, t - .1], [hw * .8, t], [0, t + .05], [-hw * .8, t], [-hw, t - .1], [-hw * .97, .2 + yo * .5], [-hw * .55, k + .18]].map(([x, y]) => [x, y, z]);
const T = () => CC.TEX;
function build(R, kind) {
  if (cache[kind]) return cache[kind];
  const paint = new CC.MeshBuilder(), trim = new CC.MeshBuilder(), glass = new CC.MeshBuilder(), M = { };
  const dark = { color: [.1, .1, .12] }, white = { color: [.95, .95, .97] }, chrome = { color: [.75, .78, .82] };
  const hull = (zs, hwF, ky, ty, hw0, k0, t0) => paint.loft(zs.map((z, i) => hullRing(z, Math.max(.03, hw0 * hwF[i]), k0 + ky[i], t0 + ty[i], ky[i])), true, (i, j) => (j <= 1 || j >= 8) ? { em: 3, color: [.2, .22, .26] } : { em: 3 }, true);
  if (kind === 'speedboat') {
    hull([-3.5, -3.2, -1.5, .5, 2.2, 3.2, 3.9], [.85, 1, 1, .95, .6, .25, .02], [0, 0, 0, .08, .35, .7, .95], [0, 0, 0, 0, .1, .25, .42], 1.2, -.25, .78);
    trim.box(0, .87, -1.1, 2, .06, 3.2, { layer: T().WOOD, uv: 1.5, color: [1.3, 1.1, .9] }); trim.box(0, .85, 1.4, 1.5, .05, 1.8, { layer: T().WOOD, uv: 1.5, color: [1.3, 1.1, .9] });
    trim.box(0, 1.1, -2.1, 1.7, .5, .55, { color: [.92, .92, .95] }); trim.box(0, 1.35, -2.1, 1.7, .08, .7, dark);
    trim.box(0, 1.0, .55, 1.2, .5, .9, dark); trim.box(0, 1.33, .45, 1.1, .12, .5, white);
    trim.box(0, .98, -3.7, .7, 1.1, .5, dark); trim.box(0, .3, -3.95, .35, 1.1, .5, chrome); trim.cylinder(0, -.35, -4.05, .07, .5, 6, dark); trim.box(0, -.52, -4.1, .08, .5, .5, dark);
    trim.box(0, 1.28, .8, 1.35, .05, .06, chrome);
    glass.quad([-.78, 1.0, .85], [.78, 1.0, .85], [.74, 1.62, .35], [-.74, 1.62, .35], { color: [.55, .8, .95] }); glass.quad([-.74, 1.62, .35], [.74, 1.62, .35], [.78, 1.0, .85], [-.78, 1.0, .85], { color: [.55, .8, .95] });
  } else if (kind === 'jetski') {
    hull([-1.4, -1.2, -.2, .8, 1.45], [.8, 1, 1, .75, .05], [0, 0, 0, .1, .35], [0, 0, .05, .1, .22], .55, -.2, .45);
    trim.box(0, .62, -.45, .5, .18, 1.3, dark); trim.box(0, .75, -1.0, .55, .1, .3, dark);
    trim.cylinder(0, .86, .3, .03, .4, 5, chrome); trim.box(0, 1.04, .3, .8, .05, .05, dark);
    glass.quad([-.28, .8, .55], [.28, .8, .55], [.25, 1.12, .38], [-.25, 1.12, .38], { color: [.6, .85, 1] }); glass.quad([-.25, 1.12, .38], [.25, 1.12, .38], [.28, .8, .55], [-.28, .8, .55], { color: [.6, .85, 1] });
  } else if (kind === 'heli') {
    paint.blob(0, 1.55, .5, 1.15, 1.05, 2.0, { em: 3 }, 10, 6); paint.blob(0, 1.5, -1.6, .8, .75, 1.6, { em: 3 }, 8, 4);
    for (let i = 0; i < 6; i++) { const t = i / 5, z = -2.2 - t * 4.6, r = .6 - t * .4; paint.box(0, 1.9 - t * .1, z - .4, r * 1.3, r * 1.3, 1.1, { em: 3 }); }
    paint.box(0, 2.45, -6.9, .2, 1.4, 1.0, { em: 3 }); paint.box(0, 2.75, -6.8, 1.5, .1, .55, { em: 3 });
    trim.box(0, 2.45, .2, .8, .55, 1.3, dark); trim.cylinder(0, 2.85, .2, .12, .5, 6, chrome);
    for (const s of [-1, 1]) { trim.box(s * 1.2, .22, .3, .12, .1, 4.2, dark); trim.box(s * 1.1, .12, 1.8, .12, .3, .2, dark); trim.box(s * 1.18, .65, 1.1, .1, .95, .1, dark); trim.box(s * 1.18, .65, -.55, .1, .95, .1, dark); }
    trim.box(.5, 1.0, .75, .6, .22, .6, dark); trim.box(-.5, 1.0, .75, .6, .22, .6, dark); trim.box(0, 1.55, .35, 1.8, .06, .7, dark);
    glass.blob(0, 1.75, 1.05, 1.0, .78, 1.28, { color: [.6, .85, .98] }, 10, 5);
    const rot = new CC.MeshBuilder(); for (let a = 0; a < 4; a++) { const an = a * Math.PI / 2; rot.quad([Math.sin(an) * .15 - Math.cos(an) * .12, 0, Math.cos(an) * .15 + Math.sin(an) * .12], [Math.sin(an) * 5.6 - Math.cos(an) * .12, 0, Math.cos(an) * 5.6 + Math.sin(an) * .12], [Math.sin(an) * 5.6 + Math.cos(an) * .12, 0, Math.cos(an) * 5.6 - Math.sin(an) * .12], [Math.sin(an) * .15 + Math.cos(an) * .12, 0, Math.cos(an) * .15 - Math.sin(an) * .12], { color: [.08, .08, .1] }); rot.quad([Math.sin(an) * .15 + Math.cos(an) * .12, .01, Math.cos(an) * .15 - Math.sin(an) * .12], [Math.sin(an) * 5.6 + Math.cos(an) * .12, .01, Math.cos(an) * 5.6 - Math.sin(an) * .12], [Math.sin(an) * 5.6 - Math.cos(an) * .12, .01, Math.cos(an) * 5.6 + Math.sin(an) * .12], [Math.sin(an) * .15 - Math.cos(an) * .12, .01, Math.cos(an) * .15 + Math.sin(an) * .12], { color: [.08, .08, .1] }); }
    rot.cylinder(0, 0, 0, .25, .2, 8, dark);
    const tr = new CC.MeshBuilder(); tr.box(0, 0, 0, .06, 1.6, .12, dark); tr.box(0, 0, 0, .06, .12, 1.6, dark);
    const disc = new CC.MeshBuilder(); disc.cylinder(0, 0, 0, 5.6, .02, 24, { color: [.85, .88, .9] });
    M.rotor = R.mesh(rot); M.tail = R.mesh(tr); M.disc = R.mesh(disc);
  } else if (kind === 'plane') {
    const rr = [.12, .5, .72, .78, .72, .55, .36, .14], zz = [3.9, 3.2, 2.2, .6, -1.2, -3, -4.2, -4.6];
    paint.loft(zz.map((z, i) => Array.from({ length: 10 }, (_, k) => { const a = k / 10 * Math.PI * 2; return [Math.cos(a) * rr[i], 1.0 + Math.sin(a) * rr[i] * (a > Math.PI ? .85 : 1), z]; })), true, null, true);
    paint.box(0, 1.55, .5, 11, .14, 1.45, { em: 3 }); paint.box(0, 1.1, -4.3, 3.8, .1, 1.0, { em: 3 }); paint.box(0, 1.75, -4.1, .12, 1.5, 1.2, { em: 3 });
    trim.box(0, 1.55, .5, 11.02, .15, .22, white); trim.box(0, 1.0, .6, 1.6, .06, 3, dark);
    for (const s of [-1, 1]) { trim.box(s * 1.6, 1.15, .35, .08, 1.1, .1, dark); trim.box(s * 5.4, 1.55, .5, .12, .16, 1.46, { color: C(s < 0 ? '#ff2233' : '#22dd55'), em: 1 }); trim.box(s * .9, .35, 1.0, .1, .9, .1, dark); }
    trim.cylinder(0, .12, 2.0, .09, .16, 6, dark); trim.box(0, .55, 2.0, .1, .9, .1, dark); trim.box(0, .3, -3.9, .1, .5, .12, dark);
    for (const [x, z] of [[-.9, .95], [.9, .95], [0, -3.9]]) trim.cylinder(x, .32, z, .32, .2, 12, dark, 'x');
    trim.cylinder(0, 1.0, 3.95, .22, .3, 10, chrome, 'y');
    glass.blob(0, 1.35, 1.05, .72, .45, 1.2, { color: [.55, .82, .95] }, 10, 5);
    const pr = new CC.MeshBuilder(); pr.box(0, 0, 0, 2.4, .16, .05, dark); pr.box(0, 0, 0, .16, 2.4, .05, dark); pr.cylinder(0, 0, 0, .16, .12, 8, chrome, 'x');
    const pd = new CC.MeshBuilder(); pd.cylinder(0, 0, 0, 1.2, .02, 20, { color: [.8, .82, .85] }, 'y');
    M.prop = R.mesh(pr);
  }
  M.paint = R.mesh(paint); M.trim = R.mesh(trim); if (glass.v.length) M.glass = R.mesh(glass);
  if (kind === 'boat') return M;
  return cache[kind] = M;
}

let nid = 1;
CC.Craft = class {
  constructor(g, kind, x, z, yaw, color) {
    this.id = nid++; this.g = g; this.kind = kind; this.spec = SPEC[kind]; this.x = x; this.z = z; this.yaw = yaw; this.color = color || '#d7263d';
    this.vx = this.vz = this.vy = 0; this.pitch = this.roll = 0; this.steer = 0; this.rotor = 0; this.thr = 0; this.spin = 0; this.air = false; this.driven = false; this.t = 0; this.hit = 0;
    this.home = { x, z, yaw }; this.boat = kind === 'speedboat' || kind === 'jetski'; this.y = this.boat ? -.45 : this.support(x, z);
  }
  speed() { return this.vx * Math.sin(this.yaw) + this.vz * Math.cos(this.yaw); }
  alt() { return Math.max(0, this.y - this.support(this.x, this.z)); }
  support(x, z) {
    const W = this.g.world; let h = W.ground(x, z);
    for (const b of W.near(x, z)) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.h > h) h = b.h;
    return h;
  }
  reset() { Object.assign(this, { x: this.home.x, z: this.home.z, yaw: this.home.yaw, vx: 0, vz: 0, vy: 0, pitch: 0, roll: 0, rotor: 0, thr: 0, air: false, driven: false }); this.y = this.boat ? -.45 : this.support(this.x, this.z); }
  crash(why) {
    const g = this.g, p = g.player; CC.Audio.sfx('crash');
    if (p.craft === this) { g.exitCraft(true); p.damage(this.boat ? 25 : 70); g.ui.toast(why || 'Halokat!'); if (p.health > 0) g.police.crime(.2); }
    this.reset();
  }
  /* ctl: {gas, steer, up (-1..1)} */
  update(dt, ctl) {
    this.t += dt; const W = this.g.world, sp = this.spec, driven = this.driven && ctl, gas = driven ? ctl.gas : 0, st = driven ? ctl.steer : 0, up = driven ? ctl.up : 0;
    this.steer = CC.lerp(this.steer, st, 1 - Math.exp(-dt * 6));
    const ox = this.x, oz = this.z, fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), rx = -fz, rz = fx;
    let vf = this.vx * fx + this.vz * fz, vr = this.vx * rx + this.vz * rz;
    if (this.boat) {
      if (gas > 0) vf += sp.acc * gas * Math.max(0, 1 - Math.pow(Math.max(0, vf) / sp.top, 2)) * dt; else if (gas < 0) vf += (vf > 1 ? gas * 16 : gas * sp.acc * .45 * (vf > -8 ? 1 : 0)) * dt;
      vf -= vf * (gas ? .18 : .5) * dt; vr *= Math.exp(-(1.7 + Math.abs(vf) * .02) * dt);
      this.yaw -= this.steer * sp.turn * (.25 + Math.min(1, Math.abs(vf) / 9)) * Math.sign(vf || 1) * dt * (Math.abs(vf) > .3 || gas ? 1 : 0);
      const nfx = Math.sin(this.yaw), nfz = Math.cos(this.yaw);
      this.vx = nfx * vf - nfz * vr; this.vz = nfz * vf + nfx * vr;
      this.x += this.vx * dt; this.z += this.vz * dt; this.spin += Math.abs(vf) * dt;
      const P = CC.Coast;
      if (P.isLand(this.x, this.z)) { this.x = ox; this.z = oz; const s = Math.abs(vf); this.vx *= -.15; this.vz *= -.15; if (s > 12 && this.hit <= 0) { this.hit = 1; CC.Audio.sfx('crash'); if (this.g.player.craft === this) this.g.player.damage(s * .5); } }
      const pr = CC.Coast.PIER, r = sp.r * .7;
      if (this.x > pr.x0 - r && this.x < pr.x1 + r && this.z > pr.z0 - r && this.z < pr.z1 + r) { if (ox <= pr.x0 - r + .01 || ox >= pr.x1 + r - .01) this.x = ox; else this.z = oz; this.vx *= .3; this.vz *= .3; }
      this.x = CC.clamp(this.x, -2600, 3500); this.z = CC.clamp(this.z, -2600, 3500);
      this.hit -= dt; const sv = Math.abs(vf);
      this.pitch = CC.lerp(this.pitch, CC.clamp(sv * .007, 0, .13) * Math.sign(vf || 0), 1 - Math.exp(-dt * 3));
      this.roll = CC.lerp(this.roll, -this.steer * Math.min(sv, 25) * .014, 1 - Math.exp(-dt * 4));
      this.y = -.45 + Math.sin(this.t * 2.1 + this.id) * .035 + Math.sin(this.t * 3.3 + this.id * 2) * .015 - Math.min(sv, 30) * .004;
      return;
    }
    const gy = this.support(this.x, this.z);
    if (this.kind === 'heli') {
      const run = this.driven ? 1 : 0; this.rotor += (run - this.rotor) * (1 - Math.exp(-dt * (run ? .7 : .35)));
      this.spin += (this.rotor * 36) * dt;
      const lift = this.rotor > .75, vyT = lift ? (up > 0 ? up * 12 : up * 7) : (this.y > gy + .1 ? -14 : 0), vfT = lift ? (gas > 0 ? gas * sp.top : gas * 14) : 0;
      if (this.y > gy + .1 || vyT > 0) this.air = true;
      this.vy += (vyT - this.vy) * (1 - Math.exp(-dt * 1.6));
      vf += (vfT - vf) * (1 - Math.exp(-dt * .9)); vr *= Math.exp(-2.5 * dt);
      if (this.air || this.y > gy + .1) this.yaw -= this.steer * sp.turn * dt * (lift ? 1 : 0);
      const nfx = Math.sin(this.yaw), nfz = Math.cos(this.yaw); this.vx = nfx * vf - nfz * vr; this.vz = nfz * vf + nfx * vr;
      this.x += this.vx * dt; this.z += this.vz * dt; this.y += this.vy * dt;
      const wy = this.y + 1.2, p = { x: this.x, z: this.z }, hit = W.collide(p, sp.r, wy);
      if (hit) { const into = -(this.vx * hit.nx + this.vz * hit.nz); this.x = p.x; this.z = p.z; if (into > 15) return this.crash('Vertolyot binoga urildi!'); this.vx *= .5; this.vz *= .5; }
      const sup = this.support(this.x, this.z);
      if (this.y <= sup) { if (sup < -.3 && this.air && this.driven) return this.crash('Vertolyot suvga tushdi!'); if (this.vy < -9) return this.crash('Qattiq qo‘ndi!'); this.y = sup; this.vy = Math.max(0, this.vy); this.air = false; vf *= .9; }
      this.y = Math.min(this.y, 320);
      this.pitch = CC.lerp(this.pitch, this.air ? CC.clamp(vf * .008, -.12, .32) : 0, 1 - Math.exp(-dt * 2.5)); this.roll = CC.lerp(this.roll, this.air ? -this.steer * .3 * Math.min(1, Math.abs(vf) / 12 + .3) : 0, 1 - Math.exp(-dt * 2.5));
      if (Math.abs(this.x) > 3400 || Math.abs(this.z) > 3400) this.crash('Juda uzoqlashdingiz');
      return;
    }
    /* samolyot */
    const STALL = 24, brake = gas < 0 && !this.air;
    if (driven) this.thr = CC.clamp(this.thr + (gas > 0 ? .55 : gas < 0 ? -.9 : 0) * dt, 0, 1); else { this.thr = 0; }
    this.spin += (this.thr * 70 + 6) * dt * (this.driven ? 1 : 0);
    const sup = this.support(this.x, this.z); if (this.y > sup + .25) this.air = true;
    let v = Math.max(0, vf);
    v += (this.thr * 30 - v * v * .0042 - (this.air ? 0 : 1.6 + v * .05) - (brake ? 14 : 0) - Math.sin(this.pitch) * 9.8) * dt; v = Math.max(0, v);
    const cmd = up, rot = this.air || v > 28;
    this.pitch = CC.lerp(this.pitch, rot ? cmd * (this.air ? .52 : .34) : 0, 1 - Math.exp(-dt * (this.air ? 1.8 : 2.6)));
    if (!this.air) this.pitch = Math.max(this.pitch, 0);
    if (this.air) {
      const bank = this.steer * .75; this.roll = CC.lerp(this.roll, bank, 1 - Math.exp(-dt * 2.4));
      this.yaw -= Math.tan(this.roll) * 9.8 / Math.max(v, 18) * dt * 1.4;
      this.vy = Math.sin(this.pitch) * v - Math.max(0, STALL - v) * .9; if (v < STALL) this.pitch = CC.lerp(this.pitch, -.35, 1 - Math.exp(-dt * .8));
    } else {
      this.roll = CC.lerp(this.roll, 0, 1 - Math.exp(-dt * 5)); this.yaw -= this.steer * .55 * Math.min(1, v / 8) * dt * (v > .5 ? 1 : 0);
      this.vy = 0; if (v > 31 && this.pitch > .1) { this.air = true; this.vy = 3; this.y += .3; }
    }
    const nfx = Math.sin(this.yaw), nfz = Math.cos(this.yaw), cp = Math.cos(this.pitch);
    this.vx = nfx * v * cp; this.vz = nfz * v * cp; this.x += this.vx * dt; this.z += this.vz * dt; this.y += this.vy * dt;
    const p = { x: this.x, z: this.z }, hit = W.collide(p, sp.r, this.y + 1.2);
    if (hit) { const into = -(this.vx * hit.nx + this.vz * hit.nz); if (into > 8 || this.air) return this.crash('Samolyot binoga urildi!'); this.x = p.x; this.z = p.z; this.vx *= .3; this.vz *= .3; }
    const s2 = this.support(this.x, this.z);
    if (this.y <= s2) {
      if (this.air) {
        if (s2 < -.3) return this.crash('Samolyot suvga tushdi!');
        if (this.vy < -8 || this.pitch < -.25 || Math.abs(this.roll) > .45 || v > 62) return this.crash('Qo‘nish muvaffaqiyatsiz!');
        this.air = false; this.vy = 0;
      }
      this.y = s2; this.pitch = Math.max(0, this.pitch);
    }
    this.y = Math.min(this.y, 700);
    if (Math.abs(this.x) > 3400 || Math.abs(this.z) > 3400) this.crash('Juda uzoqlashdingiz');
  }
  /* o'rindiq (jahon koordinatalarida) */
  seatPos() {
    const s = this.spec.seat, sn = Math.sin(this.yaw), cs = Math.cos(this.yaw); return [this.x + s[0] * cs + s[2] * sn, this.y + s[1], this.z - s[0] * sn + s[2] * cs];
  }
  draw(R, time) {
    const M = build(R, this.kind), g = this.g, root = M4.compose(this.x, this.y, this.z, this.yaw, -this.pitch, this.roll), C3 = CC.hex(this.color);
    R.draw(M.paint, root, C3); R.draw(M.trim, root, null); if (M.glass) R.draw(M.glass, root, null, 0, .45, false);
    if (this.kind === 'heli') {
      const top = M4.mul(root, M4.compose(0, 2.95, .15, this.spin, 0, 0)), tail = M4.mul(root, M4.compose(.12, 2.5, -6.9, 0, this.spin * 1.6, 0));
      if (this.rotor > .55) { R.draw(M.disc, M4.mul(root, M4.compose(0, 2.95, .15)), null, 0, .22, false); R.draw(M.rotor, top, null, 0, .35, false); } else R.draw(M.rotor, top, null);
      R.draw(M.tail, tail, null, 0, this.rotor > .55 ? .5 : 1, false);
    } else if (this.kind === 'plane') {
      const pr = M4.mul(root, M4.compose(0, 1.0, 4.1, 0, 0, this.spin)); R.draw(M.prop, pr, null, 0, this.thr > .15 || this.driven && this.spin > 20 ? .35 : 1, false);
    }
    if (this.boat && Math.abs(this.speed()) > 3) for (let k = 0; k < 7; k++) {
      const sv = Math.abs(this.speed()), back = (this.kind === 'jetski' ? 1.3 : 3.6) + k * (this.kind === 'jetski' ? 1.1 : 1.7), sx = (k % 2 ? 1 : -1) * k * .18;
      g.fx.puff(R, this.x - Math.sin(this.yaw) * back + Math.cos(this.yaw) * sx, -.5, this.z - Math.cos(this.yaw) * back - Math.sin(this.yaw) * sx, .8 + k * .3, [.92, .96, 1], Math.min(.55, sv * .02) * (1 - k / 8));
    }
    if (this.driven && !this.dead) {
      const sp = this.seatPos(), look = g.player.look;
      if (this.kind === 'speedboat' || this.kind === 'jetski' || this.kind === 'heli' || this.kind === 'plane') CC.People.drawSeated(R, look, sp[0], sp[1], sp[2], this.yaw, this.steer);
    }
  }
};

CC.Fleet = class {
  constructor(g) { this.g = g; this.list = []; this.made = false; }
  make() {
    if (this.made) return; this.made = true; const P = CC.Coast;
    for (const d of P.boats.concat(P.air)) this.list.push(new CC.Craft(this.g, d.type, d.x, d.z, d.yaw, d.color));
  }
  reset() { this.make(); for (const c of this.list) c.reset(); }
  nearest(p) {
    let best = null, bd = 1e9;
    for (const c of this.list) { if (c.driven) continue; const d = CC.dist(c.x, c.z, p.x, p.z); if (d < c.spec.enter && d < bd && Math.abs(c.y - p.y) < 6) { bd = d; best = c; } }
    return best ? { c: best, d: bd } : null;
  }
  update(dt) {
    this.make();
    for (const c of this.list) {
      if (c.driven) continue;
      c.update(dt, null);
      if (CC.dist(c.x, c.z, c.home.x, c.home.z) > 60 && CC.dist(c.x, c.z, this.g.player.x, this.g.player.z) > 400) c.reset();
    }
  }
  draw(R, time) { const f = this.g.cam.focus; for (const c of this.list) if (CC.dist(c.x, c.z, f[0], f[2]) < 420) c.draw(R, time); }
};
CC.Craft.SPEC = SPEC;
})();
