/* Qushlar: plyajda ko'k chag'ay (chaykalar), shaharda kaptarlar. Vertolyot/samolyot yaqinlashsa uchib ketadi. */
'use strict';
(function () {
const M4 = CC.M4;
let mesh = null;
function build(R) {
  if (mesh) return mesh;
  const body = new CC.MeshBuilder(), L = new CC.MeshBuilder(), Rw = new CC.MeshBuilder(), white = { color: [1, 1, 1] }, tip = { color: [.35, .37, .42] }, beak = { color: [1, .75, .1] };
  body.blob(0, 0, 0, .09, .08, .26, white, 12, 7); body.blob(0, .06, .27, .06, .06, .07, white, 10, 5); body.tri([-.015, .06, .33], [.015, .06, .33], [0, .05, .43], beak); body.tri([.015, .06, .33], [-.015, .06, .33], [0, .05, .43], beak);
  body.tri([-.07, 0, -.22], [.07, 0, -.22], [0, .02, -.5], white); body.tri([.07, 0, -.22], [-.07, 0, -.22], [0, .02, -.5], white);
  for (const [m, s] of [[L, 1], [Rw, -1]]) {
    const A = [0, .02, .12], B = [s * .6, .05, .1], C = [s * 1.15, .1, -.18], D = [0, .02, -.2];
    m.quad(A, B, C, D, white); m.quad(D, C, B, A, white); m.tri([s * .6, .05, .1], [s * 1.15, .1, -.18], [s * 1.2, .1, .02], tip); m.tri([s * 1.2, .1, .02], [s * 1.15, .1, -.18], [s * .6, .05, .1], tip);
  }
  return mesh = { body: R.mesh(body), L: R.mesh(L), R: R.mesh(Rw) };
}
CC.Birds = class {
  constructor(g) {
    this.g = g; this.list = []; const rnd = CC.rng(5);
    const S = 960;
    for (let i = 0; i < 16; i++) this.list.push({ kind: 'gull', hx: 120 + rnd() * 760, hz: S + 90 + rnd() * 60, r: 18 + rnd() * 50, y: 14 + rnd() * 26, w: (rnd() < .5 ? -1 : 1) * (.18 + rnd() * .2), a: rnd() * 6.3, ph: rnd() * 9, sc: 1.4 + rnd() * .4 });
    for (let i = 0; i < 10; i++) this.list.push({ kind: 'pigeon', hx: 120 + rnd() * 720, hz: 100 + rnd() * 760, r: 14 + rnd() * 30, y: 18 + rnd() * 30, w: (rnd() < .5 ? -1 : 1) * (.25 + rnd() * .25), a: rnd() * 6.3, ph: rnd() * 9, sc: 1.1 });
    for (const b of this.list) { b.cx = b.hx; b.cz = b.hz; b.lift = 0; b.x = b.cx; b.z = b.cz; b.yaw = 0; }
  }
  update(dt) {
    const p = this.g.player, c = p.craft;
    for (const b of this.list) {
      b.a += b.w * dt;
      if (c && !c.boat && CC.dist(b.x, b.z, c.x, c.z) < 40 + Math.abs(c.y - b.y) * 0 && Math.abs(c.y - b.y) < 30) { const dx = b.x - c.x, dz = b.z - c.z, d = Math.hypot(dx, dz) || 1; b.cx += dx / d * 26 * dt; b.cz += dz / d * 26 * dt; b.lift = Math.min(25, b.lift + 20 * dt); }
      else { b.cx += (b.hx - b.cx) * .12 * dt; b.cz += (b.hz - b.cz) * .12 * dt; b.lift = Math.max(0, b.lift - 5 * dt); }
      const nx = b.cx + Math.cos(b.a) * b.r, nz = b.cz + Math.sin(b.a) * b.r; b.yaw = Math.atan2(nx - b.x, nz - b.z); if (!b.init) { b.init = 1; b.yaw = 0; } b.x = nx; b.z = nz;
    }
  }
  draw(R, time) {
    const M = build(R), f = this.g.cam.focus;
    for (const b of this.list) {
      if (CC.dist(b.x, b.z, f[0], f[2]) > 260) continue;
      const y = b.y + b.lift + Math.sin(time * .7 + b.ph) * 2, bank = -Math.sign(b.w) * .35, fl = Math.sin(time * (b.kind === 'gull' ? 5.5 : 12) + b.ph) * .6 + (Math.sin(time * .35 + b.ph) > .6 ? -.5 : 0);
      const body = M4.compose(b.x, y, b.z, b.yaw, 0, bank, b.sc, b.sc, b.sc), tint = b.kind === 'gull' ? null : [.5, .54, .62];
      R.draw(M.body, body, tint, 0, 1, false);
      R.draw(M.L, M4.mul(body, M4.compose(0, 0, 0, 0, 0, fl)), tint, 0, 1, false); R.draw(M.R, M4.mul(body, M4.compose(0, 0, 0, 0, 0, -fl)), tint, 0, 1, false);
    }
  }
};
})();
