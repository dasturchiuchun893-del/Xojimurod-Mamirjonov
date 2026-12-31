/* Avtomobillar: 3D modellar, fizika, tirbandlik AI. */
'use strict';
(function () {
const C = CC.hex;
/* body: [z ulushi, yarim kenglik ulushi, pastki y, yelka y, tepa y]  (orqadan oldinga)
   cab: [z ulushi, pastki kenglik, tom kengligi, tepa y]   base = kabina asosi balandligi */
const CAR = {
  sedan: { base: .95, glassFrom: 0, body: [[-.5, .8, .5, .72, .82], [-.47, .95, .42, .75, .94], [-.3, 1, .34, .78, .99], [-.05, 1, .32, .8, .96], [.2, 1, .32, .78, .94], [.4, .98, .34, .74, .86], [.48, .9, .4, .66, .74], [.5, .78, .46, .6, .66]], cab: [[-.32, .94, .9, 1.0], [-.2, .95, .76, 1.46], [.03, .95, .76, 1.47], [.2, .94, .9, 1.0]], rear: true },
  hatch: { base: 1.0, glassFrom: 0, body: [[-.5, .84, .46, .72, .9], [-.48, .95, .4, .75, 1.0], [-.3, 1, .34, .78, 1.0], [0, 1, .32, .8, .96], [.25, 1, .32, .78, .92], [.42, .97, .34, .72, .82], [.49, .88, .4, .64, .72], [.5, .76, .46, .6, .66]], cab: [[-.485, .93, .82, 1.02], [-.43, .94, .78, 1.5], [.04, .94, .78, 1.52], [.22, .94, .9, 1.02]], rear: true },
  suv: { base: 1.2, glassFrom: 0, body: [[-.5, .9, .5, 1.0, 1.12], [-.48, 1, .42, 1.0, 1.18], [-.3, 1, .38, 1.02, 1.2], [.1, 1, .38, 1.04, 1.18], [.3, 1, .38, 1.02, 1.12], [.44, .98, .4, .98, 1.06], [.49, .92, .48, .9, .98], [.5, .84, .54, .86, .92]], cab: [[-.49, .96, .9, 1.22], [-.46, .97, .86, 1.82], [.08, .97, .86, 1.84], [.24, .96, .9, 1.24]], rear: true },
  van: { base: 1.25, glassFrom: 2, body: [[-.5, .92, .5, 1.05, 1.2], [-.49, 1, .42, 1.08, 1.24], [0, 1, .4, 1.1, 1.25], [.3, 1, .4, 1.08, 1.2], [.46, .97, .42, .95, 1.02], [.5, .9, .5, .85, .92]], cab: [[-.5, .97, .93, 1.27], [-.49, .97, .92, 2.2], [.08, .97, .92, 2.22], [.2, .97, .92, 2.2], [.36, .96, .92, 1.3]], rear: true },
  sport: { base: .72, glassFrom: 0, body: [[-.5, .82, .42, .62, .7], [-.46, .97, .34, .68, .86], [-.3, 1, .3, .7, .88], [-.1, 1, .28, .7, .84], [.15, 1, .28, .66, .74], [.36, .98, .28, .6, .66], [.47, .9, .3, .52, .56], [.5, .76, .34, .48, .5]], cab: [[-.26, .92, .84, .76], [-.18, .9, .72, 1.17], [0, .9, .7, 1.19], [.17, .92, .86, .76]] },
  super: { base: .64, glassFrom: 0, body: [[-.5, .84, .36, .55, .62], [-.45, .98, .28, .62, .82], [-.28, 1, .26, .66, .84], [-.05, 1, .24, .64, .78], [.2, .97, .24, .58, .64], [.4, .9, .24, .5, .52], [.49, .72, .28, .42, .44], [.5, .5, .32, .4, .4]], cab: [[-.22, .94, .86, .66], [-.12, .92, .6, 1.08], [.02, .92, .56, 1.1], [.24, .94, .86, .66]] },
  muscle: { base: .98, glassFrom: 0, body: [[-.5, .82, .42, .78, .9], [-.47, .97, .36, .8, 1.0], [-.28, 1, .32, .82, 1.02], [0, 1, .32, .82, 1.0], [.25, 1, .32, .82, 1.02], [.42, .99, .34, .78, .96], [.49, .9, .4, .7, .8], [.5, .78, .46, .64, .7]], cab: [[-.3, .94, .9, 1.0], [-.16, .95, .8, 1.42], [.06, .95, .8, 1.42], [.22, .94, .9, 1.02]], rear: true },
  pickup: { base: 1.0, glassFrom: 0, body: [[-.5, .95, .46, .9, .95], [-.48, 1, .4, .92, .98], [-.1, 1, .38, .92, .98], [0, 1, .38, .95, 1.1], [.3, 1, .38, .95, 1.08], [.44, .98, .4, .9, 1.0], [.49, .9, .46, .82, .9], [.5, .8, .5, .78, .84]], cab: [[-.04, .95, .92, 1.04], [0, .96, .86, 1.7], [.14, .96, .86, 1.72], [.28, .95, .92, 1.06]], bed: true }
};
CAR.police = CAR.sedan; CAR.classic = CAR.muscle; CAR.moto = CAR.hatch; CAR.tank = CAR.pickup;
for (const [k, s] of Object.entries(CC.DATA.vehicles)) if (!CAR[k]) CAR[k] = s.len > 5 ? CAR.suv : s.len < 3.9 ? CAR.hatch : CAR.sedan;
const cache = {};
const bodyRing = (z, hw, yb, ys, yt) => [[0, yb], [hw * .84, yb], [hw * .985, yb + (ys - yb) * .4], [hw, ys], [hw * .9, yt - (yt - ys) * .28], [hw * .55, yt], [0, yt], [-hw * .55, yt], [-hw * .9, yt - (yt - ys) * .28], [-hw, ys], [-hw * .985, yb + (ys - yb) * .4], [-hw * .84, yb]].map(([x, y]) => [x, y, z]);
const cabRing = (z, hB, hT, yb, yt) => [[hB, yb], [(hB + hT) / 2, yb + (yt - yb) * .5], [hT, yt - .05], [0, yt], [-hT, yt - .05], [-(hB + hT) / 2, yb + (yt - yb) * .5], [-hB, yb]].map(([x, y]) => [x, y, z]);

CC.Cars = {
  meshes(R, type) {
    const md = CC.Chars && CC.Chars.vehicle(R, type); if (md) return md;
    if (cache[type]) return cache[type];
    const spec = CC.DATA.vehicles[type], S = CAR[type], L = spec.len, W = spec.wid, hw0 = W / 2, base = S.base;
    const paint = new CC.MeshBuilder(), trim = new CC.MeshBuilder(), lights = new CC.MeshBuilder(), glass = new CC.MeshBuilder(), inter = new CC.MeshBuilder();
    const dark = [.07, .07, .08], chrome = [.78, .8, .84];
    /* kuzov */
    paint.loft(S.body.map(([z, h, yb, ys, yt]) => bodyRing(z * L, h * hw0, yb, ys, yt)), true, () => ({ em: 3 }), true);
    /* kabina */
    const rows = S.cab, cabRings = rows.map(([z, hB, hT, yt]) => cabRing(z * L, hB * hw0, hT * hw0, base - .03, yt)), roofy = base + .25;
    const isRoof = i => rows[i][3] > roofy && rows[i + 1][3] > roofy;
    const gl = (i, j) => j === 6 ? false : (j === 2 || j === 3) ? !isRoof(i) : i >= S.glassFrom;
    paint.loft(cabRings, true, (i, j) => (j === 6 || gl(i, j)) ? { skip: true } : { em: 3 }, false);
    glass.loft(cabRings, true, (i, j) => gl(i, j) ? { em: 4, color: [.42, .52, .6] } : { skip: true }, false);
    const zc = (rows[1][0] + rows[2][0]) / 2 * L, yTop = rows[1][3], hwMid = (rows[1][1] + rows[1][2]) / 2 * hw0;
    for (const s of [-1, 1]) { paint.box(s * hwMid * .98, (base + yTop) / 2, zc, .1, yTop - base - .08, .16); trim.box(s * (hwMid + .1), base + .18, rows[2][0] * L - .05, .16, .1, .2, { color: dark }); }
    /* g'ildirak archalari, eshik chiziqlari, tutqichlar */
    const wz = L * .3, wr = .37, wy = wr, wx = hw0 * .9;
    for (const sx of [-1, 1]) for (const z of [wz, -wz]) trim.cylinder(sx * hw0 * .9, wy, z, .47, .16, 14, { color: [.03, .03, .04] }, 'x');
    for (const z of [zc + 1.05, zc - .05, zc - 1.1]) for (const sx of [-1, 1]) if (z > -L * .3 && z < L * .3) trim.box(sx * (hw0 + .004), (S.body[3][2] + base) / 2 + .05, z, .02, base - S.body[3][2] - .1, .02, { color: [.03, .03, .03] });
    for (const sx of [-1, 1]) for (const z of [zc + .5, zc - .6]) trim.box(sx * (hw0 + .01), base - .12, z, .04, .04, .22, { color: chrome });
    /* bamperlar, panjara, faralar, stoplar, nomer */
    const nose = S.body[S.body.length - 3], yb0 = S.body[2][2], tail = S.body[1];
    trim.box(0, yb0 + .13, L * .5 + .01, W * .86, .24, .14, { color: dark }); trim.box(0, yb0 + .13, -L * .5 - .01, W * .86, .24, .14, { color: dark });
    trim.box(0, S.body[S.body.length - 2][2] + .22, L * .5 + .04, W * .4, .16, .06, { color: [.1, .1, .12] });
    for (let k = 0; k < 3; k++) trim.box(0, S.body[S.body.length - 2][2] + .17 + k * .05, L * .5 + .075, W * .38, .014, .02, { color: chrome });
    trim.box(0, yb0 + .09, L * .5 + .07, .52, .12, .02, { color: [.96, .96, .92] }); trim.box(0, yb0 + .11, -L * .5 - .07, .52, .12, .02, { color: [.96, .96, .92] });
    const fy = S.body[S.body.length - 2][3] - .07, ty = S.body[1][3] - .1;
    for (const s of [-1, 1]) {
      lights.box(s * hw0 * .64, fy, L * .475, W * .22, .12, .2, { color: [1, .96, .82], em: 1 }); trim.box(s * hw0 * .64, fy, L * .47, W * .25, .16, .16, { color: chrome });
      lights.box(s * hw0 * .66, ty, -L * .487, W * .22, .12, .1, { color: [1, .1, .1], em: 1 });
      trim.box(s * hw0 * .52, yb0 + .06, -L * .5 - .06, .1, .1, .22, { color: chrome });
    }
    /* realistik tafsilotlar: pastki yubka, egzoz, tormoz kaliperi, nomer, wayper */
    for (const s of [-1, 1]) { trim.box(s * (hw0 + .005), yb0 + .06, zc, .05, .1, L * .5, { color: dark }); trim.box(s * hw0 * .42, yb0 - .03, -L * .5 - .1, .11, .11, .22, { color: chrome }); }
    for (const s of [-1, 1]) for (const z of [wz, -wz]) trim.box(s * (hw0 * .9 + .12), wy + .12, z + .14, .05, .17, .14, { color: [.8, .08, .1] });
    trim.box(0, yb0 + .03, L * .5 + .02, W * .7, .05, .1, { color: [.05, .05, .06] });
    for (let k = 0; k < 2; k++) trim.box(-.3 + k * .3, rows[0][3] + .02, rows[0][0] * L - .12, .02, .02, .55, { color: [.02, .02, .02] });
    const extra = {};
    /* salon */
    const sh = Math.max(.42, base - .43), zf = zc + .4, zr = zc - .75;
    for (const [z, rear] of [[zf, false], [zr, true]]) if (!rear || S.rear || type === 'police') {
      for (const x of rear ? [0] : [-.42, .42]) { const wd = rear ? hw0 * 1.5 : .6; inter.box(x * hw0 / .975 * (rear ? 0 : 1) + (rear ? 0 : 0), sh - .1, z, wd, .2, .6, { color: [.17, .17, .2], em: 5 }); inter.box(x * (rear ? 0 : 1), sh + .24, z - .26, wd, .62, .14, { color: [.19, .19, .22], em: 5 }); }
    }
    inter.box(0, base - .18, rows[3][0] * L - .55, W * .82, .3, .5, { color: [.1, .1, .12], em: 5 }); inter.box(0, base - .02, rows[3][0] * L - .45, W * .78, .06, .3, { color: [.04, .04, .05], em: 5 });
    inter.box(0, sh - .25, zc - .2, W * .86, .1, 2.6, { color: [.12, .12, .14], em: 5 });
    const sw = new CC.MeshBuilder(); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.2832; sw.box(Math.cos(a) * .17, Math.sin(a) * .17, 0, .06, .06, .05, { color: [.05, .05, .06], em: 5 }); } sw.box(0, 0, 0, .12, .12, .06, { color: [.2, .2, .22], em: 5 });
    extra.steer = R.mesh(sw); { let mx = 0; for (const b of [paint, glass]) for (let i = 1; i < b.v.length; i += 13) if (b.v[i] > mx) mx = b.v[i]; extra.roof = mx; }
    const seat = [hw0 * .43, sh - .12, zf]; extra.seat = seat; extra.wheelPos = [hw0 * .43, base - .02, rows[3][0] * L - .62];
    /* tafsilotlar */
    for (const s of [-1, 1]) { paint.box(s * (hw0 + .08), base - .02, rows[2][0] * L + .05, .16, .1, .22); }
    if (type === 'muscle' || type === 'classic') {
      const B = S.body, K = S.cab, sd = [.05, .05, .06], seg = (z0, z1, y0, y1, x, w) => trim.box(x, (y0 + y1) / 2 + .02, (z0 + z1) / 2, w, .03, Math.abs(z1 - z0) + .02, { color: sd });
      if (type === 'muscle') {
        for (const x of [-.22, .22]) { for (let i = 4; i < B.length - 2; i++) seg(B[i][0] * L, B[i + 1][0] * L, B[i][4], B[i + 1][4], x, .17); for (let i = 0; i < 3; i++) seg(B[i][0] * L, B[i + 1][0] * L, B[i][4], B[i + 1][4], x, .17); }
        trim.box(0, B[5][4] + .06, B[5][0] * L, .55, .09, .7, { color: sd });
        for (const s of [-1, 1]) for (const k of [.5, .78]) { lights.blob(s * hw0 * k, fy, L * .49, .1, .1, .04, { color: [1, .96, .82], em: 1 }, 8, 4); trim.blob(s * hw0 * k, fy, L * .487, .125, .125, .03, { color: chrome }, 8, 4); }
      } else {
        for (const s of [-1, 1]) { lights.blob(s * hw0 * .62, fy, L * .49, .15, .15, .05, { color: [1, .96, .82], em: 1 }, 8, 4); trim.blob(s * hw0 * .62, fy, L * .486, .19, .19, .04, { color: chrome }, 8, 4); }
        trim.box(0, yb0 + .12, L * .5 + .1, W * .92, .14, .1, { color: chrome }); trim.box(0, yb0 + .12, -L * .5 - .1, W * .92, .14, .1, { color: chrome });
        trim.box(0, yb0 + .5, L * .5 + .02, W * .5, .3, .05, { color: chrome });
      }
    }
    if (type === 'police') {
      for (const s of [-1, 1]) { trim.box(s * (hw0 + .008), yb0 + .45, zc + .3, .014, .55, 2.1, { color: [.05, .06, .09] }); trim.box(s * (hw0 + .01), yb0 + .78, zc + .3, .014, .06, 3.2, { color: [.1, .25, .75] }); }
      trim.box(0, yTop + .08, zc - .1, 1.15, .08, .34, { color: [.12, .13, .16] });
      const mk = (x, c) => R.mesh(new CC.MeshBuilder().box(x, yTop + .15, zc - .1, .5, .12, .3, { color: C(c), em: 1 }));
      extra.red = mk(.28, '#ff1530'); extra.blue = mk(-.28, '#1550ff');
    }
    if (S.bed) {
      const z0 = -L * .5, z1 = -L * .06, ty2 = S.body[2][4];
      for (const s of [-1, 1]) paint.box(s * (hw0 - .06), ty2 + .22, (z0 + z1) / 2, .1, .46, z1 - z0);
      paint.box(0, ty2 + .22, z0 + .05, W * .96, .46, .1); paint.box(0, ty2 + .22, z1, W * .96, .46, .1);
      trim.box(0, ty2 + .02, (z0 + z1) / 2, W * .86, .02, z1 - z0 - .15, { color: [.06, .06, .07] });
    }
    const rear = S.body[2][4], spl = new CC.MeshBuilder(); spl.box(0, rear + .3, -L * .46, W * .94, .07, .42, { color: [1, 1, 1], em: 3 }); for (const s of [-1, 1]) spl.box(s * W * .32, rear + .14, -L * .46, .08, .32, .18, { color: [.1, .1, .1] });
    extra.spoiler = R.mesh(spl);
    extra.neon = R.mesh(new CC.MeshBuilder().plane(-W / 2 - .25, -L / 2, W / 2 + .25, L / 2, .06, { em: 1 }));
    if (!cache.wheel) {
      const wm = new CC.MeshBuilder();
      wm.cylinder(0, 0, 0, .37, .27, 28, { color: [.08, .08, .09] }, 'x'); wm.cylinder(0, 0, 0, .3, .285, 28, { color: [.14, .14, .16] }, 'x'); wm.cylinder(0, 0, 0, .235, .295, 24, { color: [.82, .85, .9] }, 'x'); wm.cylinder(0, 0, 0, .17, .3, 16, { color: [.2, .21, .24] }, 'x');
      for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI; wm.box(0, 0, 0, .31, Math.abs(Math.cos(a)) * .4 + .06, Math.abs(Math.sin(a)) * .4 + .06, { color: [.72, .75, .8] }); }
      wm.cylinder(0, 0, 0, .06, .32, 8, { color: [.95, .95, .98] }, 'x');
      cache.wheel = R.mesh(wm);
    }
    return cache[type] = Object.assign({ paint: R.mesh(paint), trim: R.mesh(trim), lights: R.mesh(lights), glass: R.mesh(glass), inter: R.mesh(inter), wheel: cache.wheel, wz, wx, wy }, extra);
  }
};

let nextId = 1;
CC.Car = class {
  constructor(game, type, x, z, yaw, color) {
    this.id = nextId++; this.g = game; this.type = type; this.spec = CC.DATA.vehicles[type]; this.x = x; this.z = z; this.yaw = yaw; this.color = color || CC.pick(CC.DATA.paints);
    this.vx = 0; this.vz = 0; this.steer = 0; this.spin = 0; this.hp = this.spec.hp; this.tune = {}; this.mode = 'parked'; this.owned = null; this.keep = false;
    this.nitro = 100; this.boost = false; this.ai = null; this.bump = 0; this.hitCool = 0; this.skid = false;
  }
  speed() { return this.vx * Math.sin(this.yaw) + this.vz * Math.cos(this.yaw); }
  lvl(k) { return this.tune[k] || 0; }
  maxHp() { return this.spec.hp * (1 + this.lvl('armor') * .35); }
  hurt(n) {
    this.hp -= n / (1 + this.lvl('armor') * .35);
    if (this.hp <= 0 && !this.dead) { this.hp = 0; this.dead = true; this.deadT = 0; if (this.g.player.car === this) { this.g.ui.toast('Mashina ishdan chiqdi!'); this.g.exitCar(); this.g.player.damage(22); } this.mode = 'parked'; this.ai = null; CC.Audio.sfx('crash'); }
  }
  /* doira (piyoda) bilan to'qnashuv */
  pushCircle(p, r) {
    const dx = p.x - this.x, dz = p.z - this.z; if (Math.abs(dx) > 5 || Math.abs(dz) > 5) return false;
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw), lz = dx * s + dz * c, lx = dx * c - dz * s, hw = this.spec.wid / 2 + r, hl = this.spec.len / 2 + r;
    if (Math.abs(lx) >= hw || Math.abs(lz) >= hl) return false;
    let nx = lx, nz = lz; if (hw - Math.abs(lx) < hl - Math.abs(lz)) nx = Math.sign(lx || 1) * hw; else nz = Math.sign(lz || 1) * hl;
    p.x = this.x + nx * c + nz * s; p.z = this.z - nx * s + nz * c; return true;
  }
  /* ctl: {gas:-1..1, steer:-1..1 (o'ng musbat), hand:bool} */
  physics(dt, ctl) {
    const sp = this.spec, W = this.g.world;
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), rx = -fz, rz = fx;
    let vf = this.vx * fx + this.vz * fz, vr = this.vx * rx + this.vz * rz;
    const boost = this.boost && this.nitro > 0; if (boost) this.nitro = Math.max(0, this.nitro - 28 * dt); else this.nitro = Math.min(100, this.nitro + 5 * dt);
    const power = (1 + this.lvl('engine') * .13) * (this.dead ? 0 : this.hp < sp.hp * .25 ? .65 : 1), top = sp.top * (1 + this.lvl('engine') * .08) * (boost ? 1.4 : 1), brake = 26 + this.lvl('brakes') * 8;
    if (ctl.gas > 0) { if (vf < -.5) vf += brake * dt; else vf += sp.acc * power * ctl.gas * (boost ? 2 : 1) * Math.max(0, 1 - Math.pow(Math.max(0, vf) / top, 2)) * dt; }
    else if (ctl.gas < 0) { if (vf > .5) vf -= brake * -ctl.gas * dt; else vf = Math.max(-11, vf + sp.acc * .6 * ctl.gas * dt); }
    vf -= vf * (ctl.gas ? .06 : .35) * dt;
    if (ctl.hand) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 9 * dt);
    if (!ctl.gas && Math.abs(vf) < .4) vf = 0;
    this.steer = CC.lerp(this.steer, ctl.steer, 1 - Math.exp(-dt * 9));
    const turn = sp.turn * (1 + this.lvl('grip') * .08) * CC.clamp(vf / 9, -1, 1) / (1 + Math.max(0, Math.abs(vf) - 18) * .028) * (ctl.hand ? 1.45 : 1);
    this.yaw -= this.steer * turn * dt;
    const wet = this.g.world.wx.wet, grip = (sp.grip + this.lvl('grip') * 1.4) * (1 - wet * .35) * (ctl.hand ? .2 : 1);
    /* tezlik vektori yangi yo'nalishga asta moslashadi (drift) */
    let wvx = fx * vf + rx * vr, wvz = fz * vf + rz * vr;
    const nfx = Math.sin(this.yaw), nfz = Math.cos(this.yaw), nrx = -nfz, nrz = nfx;
    vf = wvx * nfx + wvz * nfz; vr = (wvx * nrx + wvz * nrz) * Math.exp(-grip * dt);
    this.vx = nfx * vf + nrx * vr; this.vz = nfz * vf + nrz * vr;
    this.skid = Math.abs(vr) > 4;
    this.x += this.vx * dt; this.z += this.vz * dt; this.spin += vf * dt / .39;
    /* devorlar */
    const off = sp.len * .3, rad = sp.wid * .52;
    for (const s of [1, -1]) {
      const ax = Math.sin(this.yaw) * off * s, az = Math.cos(this.yaw) * off * s, p = { x: this.x + ax, z: this.z + az };
      const hit = W.collide(p, rad);
      if (hit) {
        this.x = p.x - ax; this.z = p.z - az;
        const into = this.vx * hit.nx + this.vz * hit.nz;
        if (into < 0) {
          this.vx -= hit.nx * into * 1.25; this.vz -= hit.nz * into * 1.25; this.vx *= .96; this.vz *= .96;
          this.yaw += (ax * hit.nz - az * hit.nx) * -into * .0025 * s * s;
          if (into < -7 && this.hitCool <= 0) { this.hitCool = .4; this.hurt((-into - 5) * 1.2); CC.Audio.sfx('crash'); if (this === this.g.player.car && into < -22) this.g.player.damage((-into - 20) * .7); }
        }
      }
    }
    this.hitCool -= dt;
  }
  draw(R, time, night) {
    const M = CC.Cars.meshes(R, this.type), C = CC.hex, g = this.g;
    const roll = CC.clamp(this.steer * this.speed() * .0016, -.05, .05);
    const body = M4.compose(this.x, this.y || 0, this.z, this.yaw, 0, -roll);
    const dim = this.dead ? .22 : 1, tint = C(this.color).map(v => v * dim);
    R.draw(M.paint, body, tint); R.draw(M.trim, body, [dim, dim, dim]); R.draw(M.inter, body, [dim, dim, dim]);
    if (!this.dead) R.draw(M.lights, body, null, 0, 1, false);
    R.draw(M.glass, body, [dim, dim, dim], 0, .42, false);
    R.draw(M.steer, M4.mul(body, M4.compose(M.wheelPos[0], M.wheelPos[1], M.wheelPos[2], 0, -.55, -this.steer * 2.2)), null, 0, 1, false);
    for (const sx of [-1, 1]) for (const sz of [1, -1]) R.draw(M.wheel, M4.mul(body, M4.compose(sx * M.wx, M.wy, sz * M.wz, sz > 0 ? -this.steer * .45 : 0, this.spin)), null);
    if (this.tune.spoiler) R.draw(M.spoiler, body, C(this.color));
    if (this.tune.neon) R.draw(M.neon, body, C(this.color === '#15161a' ? '#00e5ff' : this.color), .3, .55, false);
    if (this.type === 'police') { const on = this.siren ? (Math.floor(time * 6) % 2) : -1; R.draw(M.red, body, on === 0 ? [1.6, 1.6, 1.6] : [.45, .45, .45]); R.draw(M.blue, body, on === 1 ? [1.6, 1.6, 1.6] : [.45, .45, .45]); }
    /* haydovchi */
    const driven = this.mode === 'driven' || this.mode === 'ai' || this.mode === 'bumped' || this.mode === 'police';
    if (driven && !this.dead && !this.display && CC.People.drawSeated && g.cam && CC.dist(this.x, this.z, g.cam.pos[0], g.cam.pos[2]) < 55) {
      const look = g.player.car === this ? g.player.look : this.type === 'police' ? (this._cop || (this._cop = CC.People.look({ top: 'long', shirt: '#173a7a', bottom: 'chinos', pants: '#0f1b33', shoeType: 'boots', shoes: '#101010', hat: 1 }))) : (this.driver || (this.driver = CC.People.randomLook()));
      const sn = Math.sin(this.yaw), cs = Math.cos(this.yaw), lx = M.seat[0], lz = M.seat[2];
      const hL = look.height || 1, hs = CC.clamp((((M.roof || 1.4) - M.seat[1] - .1) / .93) / hL, .7, 1);
      CC.People.drawSeated(R, look, this.x + lx * cs + lz * sn, (this.y || 0) + M.seat[1] - (hs < .8 ? .04 : 0), this.z - lx * sn + lz * cs, this.yaw, this.steer, hs);
    }
    if (this.hp < this.spec.hp * .35) for (let k = 0; k < 4; k++) { const t = (time * .8 + k / 4 + this.id * .37) % 1; g.fx.puff(R, this.x + Math.sin(this.yaw) * this.spec.len * .35 + Math.sin(k * 3) * t, 1 + t * 3, this.z + Math.cos(this.yaw) * this.spec.len * .35, .18 + t * .6, this.dead ? [.08, .08, .08] : [.5, .5, .52], (1 - t) * .55); }
  }
};

CC.Traffic = class {
  constructor(game) { this.g = game; this.cars = []; this.target = 26; this.timer = 0; }
  add(car) { this.cars.push(car); return car; }
  remove(car) { const i = this.cars.indexOf(car); if (i >= 0) this.cars.splice(i, 1); }
  lanePoint(i, j, d, along) { const W = this.g.world, rx = -d[1], rz = d[0]; return { x: i * W.CELL + d[0] * along + rx * 3.8, z: j * W.CELL + d[1] * along + rz * 3.8 }; }
  spawnAI(minD = 70, maxD = 240) {
    const W = this.g.world, p = this.g.player;
    for (let tries = 0; tries < 20; tries++) {
      const i = Math.random() * (W.N + 1) | 0, j = Math.random() * (W.N + 1) | 0, d = CC.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
      const ni = i + d[0], nj = j + d[1]; if (ni < 0 || nj < 0 || ni > W.N || nj > W.N) continue;
      const along = CC.rand(14, W.CELL - 14), pos = this.lanePoint(i, j, d, along), dist = CC.dist(pos.x, pos.z, p.x, p.z);
      if (dist < minD || dist > maxD || this.cars.some(c => CC.dist(c.x, c.z, pos.x, pos.z) < 12)) continue;
      const car = new CC.Car(this.g, CC.pick(['nexia', 'nexia', 'cobalt', 'cobalt', 'gentra', 'damas', 'damas', 'spark', 'matiz', 'malibu', 'onix', 'tracker', 'captiva', 'labo', 'sedan', 'hatch', 'suv', 'van', 'sport', 'pickup', 'muscle']), pos.x, pos.z, Math.atan2(d[0], d[1]));
      if (car.type === 'super' && Math.random() < .7) car.type = 'sedan', car.spec = CC.DATA.vehicles.sedan, car.hp = car.spec.hp;
      car.mode = 'ai'; car.ai = { i: ni, j: nj, d, pts: [this.lanePoint(ni, nj, d, -9)], v: 8, cruise: CC.rand(8, 14), wait: 0, run: Math.random() < .08 };
      return this.add(car);
    }
    return null;
  }
  drive(car, dt) {
    const a = car.ai, W = this.g.world;
    let t = a.pts[0];
    if (CC.dist(car.x, car.z, t.x, t.z) < 1.6) {
      a.pts.shift();
      if (!a.pts.length) {
        const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(d => !(d[0] === -a.d[0] && d[1] === -a.d[1]) && a.i + d[0] >= 0 && a.i + d[0] <= W.N && a.j + d[1] >= 0 && a.j + d[1] <= W.N);
        const straight = opts.find(d => d[0] === a.d[0] && d[1] === a.d[1]);
        const nd = straight && Math.random() < .6 ? straight : CC.pick(opts);
        const out = this.lanePoint(a.i, a.j, nd, 9);
        if (nd !== straight && !(nd[0] === a.d[0] && nd[1] === a.d[1])) {
          const p0 = this.lanePoint(a.i, a.j, a.d, -9), r1 = [-a.d[1] * 3.8, a.d[0] * 3.8], r2 = [-nd[1] * 3.8, nd[0] * 3.8];
          const corner = { x: a.i * W.CELL + r1[0] + r2[0], z: a.j * W.CELL + r1[1] + r2[1] };
          for (const k of [.33, .66]) a.pts.push({ x: (1 - k) * (1 - k) * p0.x + 2 * k * (1 - k) * corner.x + k * k * out.x, z: (1 - k) * (1 - k) * p0.z + 2 * k * (1 - k) * corner.z + k * k * out.z });
        }
        a.pts.push(out); a.i += nd[0]; a.j += nd[1]; a.d = nd; a.pts.push(this.lanePoint(a.i, a.j, nd, -9));
      }
      t = a.pts[0];
    }
    const want = Math.atan2(t.x - car.x, t.z - car.z);
    const fx = Math.sin(car.yaw), fz = Math.cos(car.yaw);
    let blocked = false;
    const ahead = (x, z, w) => { const dx = x - car.x, dz = z - car.z, f = dx * fx + dz * fz; return f > 0 && f < 5 + a.v * .7 && Math.abs(dx * fz - dz * fx) < w; };
    for (const o of this.cars) if (o !== car && ahead(o.x, o.z, 2.2)) { blocked = true; break; }
    const p = this.g.player; if (!p.car && ahead(p.x, p.z, 1.8)) { blocked = true; if (a.wait > 1.5 && Math.random() < dt) CC.Audio.sfx('horn'); }
    a.wait = blocked ? a.wait + dt : 0;
    if (a.wait > 7) blocked = false;
    if (car.viol > 0) car.viol -= dt;
    { const ax = a.d[0] !== 0, pos = ax ? car.x : car.z, dir = ax ? a.d[0] : a.d[1], nxt = (dir > 0 ? Math.ceil(pos / W.CELL) : Math.floor(pos / W.CELL)) * W.CELL, dist = (nxt - pos) * dir;
      const st = this.g.rules.state(ax ? 'x' : 'z', this.g.time);
      if (!a.run) { if (st !== 'g' && dist > W.ROAD + 1 && dist < W.ROAD + 11 && !(st === 'y' && dist < W.ROAD + 4)) blocked = true; }
      else if (st === 'r' && dist < W.ROAD + 1.5 && dist > 0) car.viol = 6; }
    const sharp = Math.abs(CC.angleDiff(want, car.yaw));
    const target = blocked ? 0 : sharp > .35 ? 5.5 : a.cruise;
    a.v += CC.clamp(target - a.v, -22 * dt, 6 * dt);
    car.yaw += CC.clamp(CC.angleDiff(want, car.yaw), -dt * (1 + a.v * .32), dt * (1 + a.v * .32));
    car.steer = CC.clamp(-CC.angleDiff(want, car.yaw) * 1.5, -1, 1);
    car.vx = Math.sin(car.yaw) * a.v; car.vz = Math.cos(car.yaw) * a.v;
    car.x += car.vx * dt; car.z += car.vz * dt; car.spin += a.v * dt / .39;
  }
  collisions() {
    const cars = this.cars, p = this.g.player;
    for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) {
      const A = cars[i], B = cars[j];
      if (Math.abs(A.x - B.x) > 6 || Math.abs(A.z - B.z) > 6) continue;
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        const ax = A.x + Math.sin(A.yaw) * A.spec.len * .28 * a, az = A.z + Math.cos(A.yaw) * A.spec.len * .28 * a, bx = B.x + Math.sin(B.yaw) * B.spec.len * .28 * b, bz = B.z + Math.cos(B.yaw) * B.spec.len * .28 * b;
        let nx = bx - ax, nz = bz - az; const d = Math.hypot(nx, nz), min = (A.spec.wid + B.spec.wid) * .5;
        if (d >= min || d < 1e-4) continue; nx /= d; nz /= d;
        const push = (min - d) * .5; A.x -= nx * push; A.z -= nz * push; B.x += nx * push; B.z += nz * push;
        const rel = (A.vx - B.vx) * nx + (A.vz - B.vz) * nz;
        if (rel > 0) {
          const k = rel * .65; A.vx -= nx * k; A.vz -= nz * k; B.vx += nx * k; B.vz += nz * k;
          if (rel > 4) {
            for (const c of [A, B]) { if (c.mode === 'ai') { c.mode = 'bumped'; c.bump = 2.5; } if (c.hitCool <= 0) { c.hitCool = .5; c.hurt(rel * .8); } }
            if (A === p.car || B === p.car) { CC.Audio.sfx('crash'); const o = A === p.car ? B : A; if (o.type === 'police') this.g.police.crime(.25); else if (rel > 9) this.g.police.crime(.12); }
          }
        }
      }
    }
  }
  update(dt) {
    const p = this.g.player;
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = .35;
      for (let i = this.cars.length - 1; i >= 0; i--) {
        const c = this.cars[i]; if (c === p.car || c.keep || c.type === 'police' && c.mode === 'police') continue;
        const d = CC.dist(c.x, c.z, p.x, p.z);
        if (d > 300 || (c.dead && (c.deadT += .35) > 25 && d > 40) || (c.mode === 'parked' && d > 200)) this.cars.splice(i, 1);
      }
      if (this.cars.filter(c => c.mode === 'ai').length < this.target) this.spawnAI();
    }
    for (const c of this.cars) {
      if (c === p.car) continue;
      if (c.mode === 'ai') this.drive(c, dt);
      else if (c.mode !== 'police') {
        c.physics(dt, { gas: 0, steer: 0, hand: true });
        if (c.mode === 'bumped' && (c.bump -= dt) <= 0) { c.mode = 'ai'; c.ai.v = 0; }
      }
    }
  }
};
})();
