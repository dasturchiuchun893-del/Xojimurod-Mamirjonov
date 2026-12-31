/* Yo'l qoidalari: svetoforlar, tezlik chegarasi (80 km/soat). Buzilsa jarima $25. */
'use strict';
(function () {
const FINE = 25, LIMIT = 80 / 3.6, CYCLE = 20;
let poleM = null, lampM = null;
CC.Rules = class {
  constructor(g) { this.g = g; this.reset(); }
  reset() { this.cool = 0; this.over = 0; this.inside = false; this.fines = 0; }
  /* 'z' yoki 'x' bo'ylab harakat uchun chiroq holati */
  state(axis, time) { const t = time % CYCLE; if (axis === 'z') return t < 8 ? 'g' : t < 10 ? 'y' : 'r'; return t < 10 ? 'r' : t < 18 ? 'g' : 'y'; }
  fine(why) {
    const g = this.g, e = g.economy; if (this.cool > 0) return; this.cool = 8; this.fines++;
    e.money = Math.max(0, e.money - FINE); CC.Audio.sfx('horn'); g.ui.banner('JARIMA −$' + FINE, why, '#ff5555');
  }
  update(dt) {
    const g = this.g, p = g.player, c = p.car, W = g.world; this.cool -= dt;
    if (!c || c.dead || g.police.stars > 0) { this.over = 0; this.inside = false; return; }
    const CELL = W.CELL, ROAD = W.ROAD, S = W.SIZE, ix = Math.round(c.x / CELL), iz = Math.round(c.z / CELL);
    const inGrid = c.x > -ROAD && c.x < S + ROAD && c.z > -ROAD && c.z < S + ROAD;
    const onRoad = inGrid && (Math.abs(c.x - ix * CELL) < ROAD || Math.abs(c.z - iz * CELL) < ROAD);
    const sp = Math.abs(c.speed());
    if (onRoad && sp > LIMIT) { this.over += dt; if (this.over > 1.2) { this.fine('Tezlik chegarasi 80 km/soat'); this.over = 0; } } else this.over = Math.max(0, this.over - dt);
    const inter = inGrid && ix >= 0 && ix <= W.N && iz >= 0 && iz <= W.N && Math.abs(c.x - ix * CELL) < ROAD && Math.abs(c.z - iz * CELL) < ROAD;
    if (inter && !this.inside && sp > 4) { const axis = Math.abs(c.vz) > Math.abs(c.vx) ? 'z' : 'x'; if (this.state(axis, g.time) === 'r') this.fine('Qizil chiroqda o‘tdingiz'); }
    this.inside = inter;
  }
  draw(R, time) {
    const g = this.g, W = g.world, f = g.cam.focus, CELL = W.CELL, O = W.ROAD + 1.4;
    if (!poleM) { const m = new CC.MeshBuilder(), l = new CC.MeshBuilder(); m.box(0, 1.6, 0, .18, 3.2, .18, { color: [.15, .16, .18] }); m.box(0, 3.3, 0, .5, .8, .35, { color: [.08, .08, .09] }); l.box(0, 3.3, .2, .34, .5, .12, { color: [1, 1, 1], em: 1 }); poleM = R.mesh(m); lampM = R.mesh(l); }
    const x0 = Math.max(0, Math.floor((f[0] - 120) / CELL)), x1 = Math.min(W.N, Math.ceil((f[0] + 120) / CELL)), z0 = Math.max(0, Math.floor((f[2] - 120) / CELL)), z1 = Math.min(W.N, Math.ceil((f[2] + 120) / CELL));
    const col = { g: [.1, 1.5, .3], y: [1.8, 1.3, .1], r: [1.8, .12, .08] };
    for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) for (const [sx, sz] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const axis = sx * sz > 0 ? 'z' : 'x', st = this.state(axis, time), yaw = axis === 'z' ? (sz > 0 ? Math.PI : 0) : (sx > 0 ? -Math.PI / 2 : Math.PI / 2), M = CC.M4.compose(i * CELL + sx * O, 0, j * CELL + sz * O, yaw, 0, 0);
      R.draw(poleM, M, null, 0, 1, false); R.draw(lampM, M, col[st], 0, 1, false);
    }
  }
};
})();
