/* Janubiy sohil: aeroport (uchish yo'lagi, vertolyot maydonchalari), plyaj, pirs va dengiz. */
'use strict';
(function () {
const S = 960, Z0 = S + 56, Z1 = S + 150, ZW = S + 166, PIER = { x0: 470, x1: 486, z0: S + 100, z1: S + 245 };
const sand = (f) => [1 - f * .2, 1 - f * .27, 1 - f * .42].map((v, i) => v * [.96, .89, .69][i] * 1.02);
CC.Coast = {
  pois: [{ x: 150, z: S + 16, t: 'S', c: '#9ad0ff', name: 'Aeroport' }, { x: 480, z: S + 70, t: 'V', c: '#9ad0ff', name: 'Vertolyot maydoni' }, { x: 478, z: S + 200, t: 'Q', c: '#35e0ff', name: 'Qayiq pirsi' }, { x: 380, z: S + 100, t: 'P', c: '#ffd23f', name: 'Plyaj' }],
  PIER, RUN: { x0: 70, x1: 890, z: S + 34, w: 20 }, spots: [], girlSpots: [], boats: [], pads: [],
  onPier(x, z) { return x > PIER.x0 && x < PIER.x1 && z > PIER.z0 && z < PIER.z1; },
  /* shahar to'rining tashqarisi uchun yer balandligi (suv = pastroq) */
  ground(x, z) {
    if (this.onPier(x, z)) return .45;
    if (x > S + 40 && x <= S + 520 && z >= -40 && z <= S + 40) return 0;
    if (x >= -40 && x <= S + 40) {
      if (z >= -40 && z <= Z1) return 0;
      if (z > Z1 && z < ZW) return -.6 * (z - Z1) / (ZW - Z1);
    }
    return -.55;
  },
  isWater(x, z) { return !this.onPier(x, z) && this.ground(x, z) < -.3; },
  /* qayiq quruqlikka tegmasligi uchun: true bo'lsa quruqlik */
  isLand(x, z) { return (x > -44 && x < S + 44 && z > -44 && z < Z1 + 4) || (x >= S + 44 && x < S + 524 && z > -44 && z < S + 44); },
  build(world, R) {
    const T = CC.TEX, C = CC.hex, rnd = CC.rng(77), pick = a => a[(rnd() * a.length) | 0], m = new CC.MeshBuilder();
    /* plyaj qumi: quruq → nam */
    const strips = 14, dz = (Z1 - Z0) / strips;
    for (let k = 0; k < strips; k++) m.plane(-40, Z0 + k * dz, S + 40, Z0 + (k + 1) * dz + .01, .015, { color: sand(Math.pow(k / strips, 2.2) * .9) });
    for (let k = 0; k < 4; k++) { const a = Z1 + k * (ZW - Z1) / 4, b = Z1 + (k + 1) * (ZW - Z1) / 4, ya = -.6 * k / 4, yb = -.6 * (k + 1) / 4, c = { color: sand(.95 + k * .03) };
      m.quad([-40, yb, b], [S + 40, yb, b], [S + 40, ya, a], [-40, ya, a], c); }
    R.addStatic(m);
    const w = new CC.MeshBuilder();
    /* uchish yo'lagi */
    const rw = this.RUN, as = { layer: T.ASPHALT, uv: 8, color: [.9, .9, .92] }, wh = { color: C('#eeeeee') };
    w.plane(rw.x0, rw.z - rw.w / 2, rw.x1, rw.z + rw.w / 2, .03, as);
    for (let x = rw.x0 + 30; x < rw.x1 - 30; x += 24) w.plane(x, rw.z - .5, x + 12, rw.z + .5, .05, wh);
    for (const sx of [rw.x0 + 4, rw.x1 - 24]) for (let k = -4; k <= 4; k++) if (k) w.plane(sx, rw.z + k * 1.9 - .6, sx + 14, rw.z + k * 1.9 + .6, .05, wh);
    for (const e of [-1, 1]) w.plane(rw.x0, rw.z + e * (rw.w / 2 - .5) - .12, rw.x1, rw.z + e * (rw.w / 2 - .5) + .12, .05, wh);
    /* vertolyot maydonchalari */
    for (const px of [420, 480, 540]) {
      const z = Z0 + 14; this.pads.push({ x: px, z });
      w.cylinder(px, .05, z, 10, .1, 28, { layer: T.ASPHALT, uv: 6, color: [1.3, 1.3, 1.3] });
      w.cylinder(px, .11, z, 8.6, .04, 28, { color: C('#e8e8e8') }); w.cylinder(px, .13, z, 8.2, .04, 28, { color: C('#2b4a8a') });
      w.box(px - 2.2, .17, z, .8, .05, 5, wh); w.box(px + 2.2, .17, z, .8, .05, 5, wh); w.box(px, .17, z, 4.4, .05, .8, wh);
    }
    /* samolyotlar turar joyi + boshqaruv minorasi + angar */
    w.plane(70, S + 8, 300, rw.z - rw.w / 2, .03, as); this.pads.push({ x: 150, z: S + 16 }); this.pads.push({ x: 230, z: S + 16 });
    w.box(930, 8, Z0 + 8, 6, 16, 6, { layer: T.OFFICE, uv: 6 }); w.box(930, 17.2, Z0 + 8, 9, 3, 9, { color: C('#7fb7d8'), em: 2 }); w.box(930, 19, Z0 + 8, 10, .5, 10, { color: C('#555a63') });
    world.addBox(927, Z0 + 5, 933, Z0 + 11, 20);
    w.box(870, 5, Z0 + 12, 40, 10, 22, { layer: T.METAL, uv: 5, color: C('#c9d2da'), top: { layer: T.ROOF } }); w.box(870, 4, Z0 + .8, 28, 8, .3, { color: C('#4b5560') });
    world.addBox(850, Z0 + 1, 890, Z0 + 23, 10);
    /* shamol rukavi */
    w.cylinder(60, 4, S + 50, .12, 8, 5, { color: C('#aaaaaa') }); for (let k = 0; k < 4; k++) w.cylinder(60 + (k + .5) * .5 + .15, 7.6 - k * .15, S + 50, .45 - k * .07, 1, 8, { color: C(k % 2 ? '#ffffff' : '#ff6a1a') }, 'x');
    /* plyaj bezaklari */
    const palm = (x, z, s = 1) => {
      w.cylinder(x, 3 * s, z, .26 * s, 6 * s, 6, { layer: T.WOOD });
      for (let a = 0; a < 7; a++) { const an = a / 7 * Math.PI * 2, ex = x + Math.cos(an) * 3.4 * s, ez = z + Math.sin(an) * 3.4 * s, px = -Math.sin(an) * .6, pz = Math.cos(an) * .6, o = { layer: T.GRASS, color: [.9, 1.25, .8] };
        const A = [x, 6.2 * s, z], B = [(x + ex) / 2 + px, 6.6 * s, (z + ez) / 2 + pz], D = [ex, 5 * s, ez], E2 = [(x + ex) / 2 - px, 6.6 * s, (z + ez) / 2 - pz];
        w.quad(A, B, D, E2, o); w.quad(A, E2, D, B, o); }
      world.addBox(x - .3, z - .3, x + .3, z + .3, 6);
    };
    for (let x = 20; x < S; x += 38) { const px = x + rnd() * 12, pz = Z0 + 12 + rnd() * 10, sc = .9 + rnd() * .3; if ((px > 400 && px < 560) || (px > 840 && px < 960)) continue; palm(px, pz, sc); }
    for (let i = 0; i < 24; i++) {
      const x = 40 + (i + rnd() * .6) * ((S - 80) / 24), z = Z0 + 26 + rnd() * 34, kind = i % 4, col = pick(['#ff3b5c', '#ffb703', '#00b4d8', '#ff7b00', '#7bd957', '#e63aff']);
      if (kind === 3) { /* ko'rpa */
        w.box(x, .08, z, 2.2, .04, 1, { color: C(col) }); this.girlSpots.push({ x, z: z + 3.2, yaw: Math.PI });
      } else {
        w.cylinder(x, 1.35, z, .05, 2.7, 5, { color: C('#e8e8e8') });
        for (let a = 0; a < 8; a++) { const a0 = a / 8 * Math.PI * 2, a1 = (a + 1) / 8 * Math.PI * 2, c = { color: C(a % 2 ? col : '#ffffff') }; w.tri([x, 2.9, z], [x + Math.cos(a1) * 1.9, 2.25, z + Math.sin(a1) * 1.9], [x + Math.cos(a0) * 1.9, 2.25, z + Math.sin(a0) * 1.9], c); w.tri([x, 2.9, z], [x + Math.cos(a0) * 1.9, 2.25, z + Math.sin(a0) * 1.9], [x + Math.cos(a1) * 1.9, 2.25, z + Math.sin(a1) * 1.9], c); }
        for (const o of [-1.1, 1.1]) w.box(x + o, .22, z + 1.6, .7, .14, 1.9, { color: C('#fafafa') });
        w.box(x, .1, z + 3.4, 1.2, .04, 1.9, { color: C(col) });
        if (kind === 0) this.girlSpots.push({ x: x + 2.4, z: z + 2.1, yaw: -Math.PI / 2 });
      }
    }
    /* voleybol to'ri */
    const vx = 700, vz = Z0 + 70;
    for (const s of [-1, 1]) w.cylinder(vx + s * 4.5, 1.2, vz, .07, 2.4, 6, { color: C('#dddddd') });
    w.box(vx, 2, vz, 9, .9, .04, { color: C('#f2f2f2') }); w.box(vx, 2.4, vz, 9, .06, .06, { color: C('#ff2e93') });
    /* qutqaruvchi minorasi */
    w.box(250, 2.2, Z0 + 82, 3.2, .3, 3.2, { layer: T.WOOD }); w.box(250, 3.8, Z0 + 82, 3, 2.6, 3, { color: C('#ff4d4d') }); w.box(250, 5.3, Z0 + 82, 3.8, .3, 3.8, { color: C('#ffffff') });
    for (const [sx, sz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) w.cylinder(250 + sx, 1.1, Z0 + 82 + sz, .1, 2.2, 5, { layer: T.WOOD });
    world.addBox(248.5, Z0 + 93.5, 251.5, Z0 + 96.5, 5);
    /* plyaj bari */
    const bx = 400, bz = Z0 + 62;
    w.box(bx, 1.5, bz, 9, 3, 5, { layer: T.WOOD, uv: 2, color: [1.3, 1.1, .9] }); w.box(bx, 3.2, bz, 11, .4, 7, { color: C('#e63946') }); w.box(bx, 1.2, bz + 2.6, 8.6, .15, .8, { layer: T.WOOD });
    w.box(bx, 2.3, bz + 2.55, 8, .9, .05, { color: C('#ffd23f'), em: 2 });
    for (let k = -2; k <= 2; k++) w.cylinder(bx + k * 1.8, .45, bz + 4.6, .35, .9, 8, { layer: T.WOOD });
    world.addBox(bx - 4.5, bz - 2.5, bx + 4.5, bz + 2.5, 3.4); this.bar = { x: bx, z: bz + 6.5 };
    /* pirs */
    const P = PIER, pm = (P.x0 + P.x1) / 2, pl = P.z1 - P.z0, pc = (P.z0 + P.z1) / 2;
    w.box(pm, .3, pc, P.x1 - P.x0, .3, pl, { layer: T.WOOD, uv: 3, color: [1.25, 1.1, .95] });
    for (let z = P.z0 + 4; z < P.z1; z += 10) for (const x of [P.x0 + .6, P.x1 - .6]) w.cylinder(x, -.7, z, .22, 2.4, 6, { layer: T.WOOD, color: [.7, .6, .5] });
    for (const x of [P.x0 + .15, P.x1 - .15]) { w.box(x, 1.0, P.z0 + 55, .12, .1, 110, { layer: T.WOOD }); for (let z = P.z0 + 2; z < P.z0 + 110; z += 5) w.box(x, .8, z, .12, .7, .12, { layer: T.WOOD }); world.addBox(x - .1, P.z0, x + .1, P.z0 + 110, 1.2); }
    w.box(pm, 2.7, P.z1 - 4, 7, .25, 4, { color: C('#2a6f97') }); for (const x of [-3, 3]) w.cylinder(pm + x, 1.4, P.z1 - 4, .1, 2.2, 5, { layer: T.WOOD });
    for (const z of [P.z0 + 25, P.z0 + 70]) { w.cylinder(pm, 2.6, z, .08, 4.2, 5, { color: C('#2d3239') }); w.box(pm, 4.7, z, .5, .2, .5, { color: C('#ffd899'), em: 1 }); }
    R.addStatic(w);
    /* qayiq stantsiyalari (Fleet ishlatadi) */
    this.boats = [{ type: 'speedboat', x: 458, z: P.z1 - 22, yaw: 0, color: '#d7263d' }, { type: 'speedboat', x: 498, z: P.z1 - 12, yaw: 0, color: '#1b6ca8' }, { type: 'jetski', x: 498, z: P.z1 - 34, yaw: 0, color: '#f2b705' }, { type: 'jetski', x: 458, z: P.z1 - 40, yaw: 0, color: '#2ee6d6' }];
    this.air = [{ type: 'heli', x: this.pads[0].x, z: this.pads[0].z, yaw: Math.PI, color: '#e63946' }, { type: 'heli', x: this.pads[1].x, z: this.pads[1].z, yaw: Math.PI, color: '#1d3557' }, { type: 'plane', x: 150, z: S + 16, yaw: Math.PI / 2, color: '#f1faee' }, { type: 'plane', x: 230, z: S + 16, yaw: Math.PI / 2, color: '#ffb703' }];
  }
};
})();
