/* Shahar generatsiyasi, to'qnashuvlar, yo'l grafigi (GPS), kun-tun va ob-havo. */
'use strict';
(function () {
const N = 12, CELL = 80, ROAD = 8, SIZE = N * CELL;
const SPECIALS = [
  /* id, i, j, nomi, belgi, rang */
  ['safehouse', 1, 1, 'Eski kvartira', 'U', '#5ee66a'], ['cottage', 10, 1, 'Sohil uyi', 'U', '#5ee66a'], ['penthouse', 5, 4, 'Pentxaus', 'U', '#5ee66a'],
  ['pizza', 3, 2, 'Pitsaxona', 'B', '#ff9f1c'], ['club', 8, 6, 'Neon klub', 'B', '#ff9f1c'], ['warehouse', 10, 8, 'Ombor', 'B', '#ff9f1c'], ['casino', 6, 9, 'Oltin kazino', 'B', '#ff9f1c'],
  ['bank', 6, 5, 'Kristall Bank', '$', '#ffd23f'], ['police', 3, 6, 'Politsiya bo‘limi', 'P', '#4d9bff'], ['hospital', 8, 3, 'Shifoxona', 'H', '#ff5d73'],
  ['dealer', 4, 3, 'Avtosalon', 'A', '#2ee6d6'], ['tuning', 7, 8, 'Tuning ustaxonasi', 'T', '#c88bff'], ['clothing', 5, 7, 'Kiyim do‘koni', 'K', '#ff7ac8'], ['gunshop', 2, 4, 'Qurol do‘koni', 'Q', '#d0d6de']
];
const SIGN = { safehouse: '#5ee66a', cottage: '#5ee66a', penthouse: '#5ee66a', pizza: '#ff7b00', club: '#ff00c8', warehouse: '#ffaa00', casino: '#ffd000', bank: '#ffd23f', police: '#2f7bff', hospital: '#ff2f4b', dealer: '#00f0ff', tuning: '#a25cff', clothing: '#ff5ac0', gunshop: '#dfe6ee' };

CC.World = class {
  constructor(renderer) {
    this.N = N; this.CELL = CELL; this.ROAD = ROAD; this.SIZE = SIZE; this.min = -34; this.max = SIZE + 34; this.zmax = SIZE + 140; this.xmax = SIZE + 500; this.mapMax = SIZE + 560;
    this.boxes = []; this.dyn = {}; this.hash = new Map(); this.buildings = []; this.places = {};
    this.time = 9; this.weather = 'clear'; this.weatherTimer = 150; this.wx = { cloud: .2, rain: 0, fog: 0, wet: 0 };
    this.rnd = CC.rng(20261204);
    this.build(renderer);
  }
  district(i, j) {
    if (i >= 4 && i <= 7 && j >= 3 && j <= 7) return 'downtown';
    if (i >= 9 && j >= 7) return 'industrial';
    if (j <= 1 || (i >= 10 && j <= 3)) return 'suburb';
    return 'midtown';
  }
  districtName(x, z) {
    const i = CC.clamp(Math.floor(x / CELL), 0, N - 1), j = CC.clamp(Math.floor(z / CELL), 0, N - 1);
    if (this.isPark(i, j)) return 'Yashil bog‘';
    return { downtown: 'Markaz', industrial: 'Sanoat zonasi', suburb: 'Shahar chekkasi', midtown: 'O‘rta shahar' }[this.district(i, j)];
  }
  isPark(i, j) { return (i === 2 && j === 8) || (i === 3 && j === 8) || (i === 9 && j === 4) || (i === 6 && j === 2) || (i === 0 && j === 5); }
  addBox(x0, z0, x1, z1, h) {
    const b = { x0, z0, x1, z1, h }; this.boxes.push(b);
    for (let i = Math.floor(x0 / 20); i <= Math.floor(x1 / 20); i++) for (let j = Math.floor(z0 / 20); j <= Math.floor(z1 / 20); j++) {
      const k = i * 1000 + j; let a = this.hash.get(k); if (!a) this.hash.set(k, a = []); a.push(b);
    }
  }
  near(x, z) { return this.hash.get(Math.floor(x / 20) * 1000 + Math.floor(z / 20)) || []; }
  /* doirani devorlardan itarib chiqaradi; urilgan normalni qaytaradi */
  collide(pos, r, y = 0, ext = 0) {
    let hit = null;
    for (const dx of [-r, r]) for (const dz of [-r, r]) for (const b of this.near(pos.x + dx, pos.z + dz)) {
      if (y > b.h) continue;
      const cx = CC.clamp(pos.x, b.x0, b.x1), cz = CC.clamp(pos.z, b.z0, b.z1); let nx = pos.x - cx, nz = pos.z - cz; const d = Math.hypot(nx, nz);
      if (d >= r) continue;
      let push;
      if (d > 1e-4) { nx /= d; nz /= d; push = r - d; }
      else {
        const o = [[pos.x - b.x0, -1, 0], [b.x1 - pos.x, 1, 0], [pos.z - b.z0, 0, -1], [b.z1 - pos.z, 0, 1]].sort((p, q) => p[0] - q[0])[0];
        nx = o[1]; nz = o[2]; push = o[0] + r;
      }
      pos.x += nx * push; pos.z += nz * push; hit = { nx, nz };
    }
    const cx = CC.clamp(pos.x, this.min - ext, this.xmax + ext), cz = CC.clamp(pos.z, this.min - ext, this.zmax + ext);
    if (cx !== pos.x || cz !== pos.z) { hit = { nx: Math.sign(cx - pos.x), nz: Math.sign(cz - pos.z) }; pos.x = cx; pos.z = cz; }
    return hit;
  }
  solid(x, y, z) { for (const b of this.near(x, z)) if (y < b.h && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return true; return false; }
  /* a nuqtadan b nuqtagacha to'siqsiz ulush (0..1) */
  ray(ax, ay, az, bx, by, bz) {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / .7) + 1;
    for (let k = 1; k <= n; k++) { const t = k / n; if (this.solid(ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t)) return (k - 1) / n; }
    return 1;
  }
  ground(x, z) {
    if (x < -ROAD || z < -ROAD || x > SIZE + ROAD || z > SIZE + ROAD) return CC.Coast.ground(x, z);
    const mx = ((x % CELL) + CELL) % CELL, mz = ((z % CELL) + CELL) % CELL;
    return (mx > ROAD && mx < CELL - ROAD && mz > ROAD && mz < CELL - ROAD) ? .17 : 0;
  }
  node(i, j) { return { x: i * CELL, z: j * CELL }; }
  nearestNode(x, z) { return { i: CC.clamp(Math.round(x / CELL), 0, N), j: CC.clamp(Math.round(z / CELL), 0, N) }; }
  /* GPS: yo'llar bo'ylab marshrut (panjara grafigida eng qisqa yo'l) */
  route(ax, az, bx, bz) {
    const snap = (x, z) => {
      const ix = CC.clamp(Math.round(x / CELL), 0, N), iz = CC.clamp(Math.round(z / CELL), 0, N);
      if (Math.abs(x - ix * CELL) < Math.abs(z - iz * CELL)) { const zz = CC.clamp(z, 0, SIZE); return { x: ix * CELL, z: zz, ends: [[ix, Math.floor(zz / CELL)], [ix, Math.ceil(zz / CELL)]], axis: 'x', line: ix }; }
      const xx = CC.clamp(x, 0, SIZE); return { x: xx, z: iz * CELL, ends: [[Math.floor(xx / CELL), iz], [Math.ceil(xx / CELL), iz]], axis: 'z', line: iz };
    };
    const s = snap(ax, az), t = snap(bx, bz);
    const sameSeg = s.axis === t.axis && s.line === t.line && Math.abs((s.axis === 'x' ? s.z - t.z : s.x - t.x)) < CELL && s.ends.join() === t.ends.join();
    if (sameSeg) return [[ax, az], [s.x, s.z], [t.x, t.z], [bx, bz]];
    let best = null;
    for (const a of s.ends) for (const b of t.ends) {
      const len = Math.hypot(a[0] * CELL - s.x, a[1] * CELL - s.z) + (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])) * CELL + Math.hypot(b[0] * CELL - t.x, b[1] * CELL - t.z);
      if (!best || len < best.len) best = { a, b, len };
    }
    const pts = [[ax, az], [s.x, s.z]]; let [i, j] = best.a; pts.push([i * CELL, j * CELL]);
    const [ti, tj] = best.b;
    while (i !== ti) { i += Math.sign(ti - i); pts.push([i * CELL, j * CELL]); }
    while (j !== tj) { j += Math.sign(tj - j); pts.push([i * CELL, j * CELL]); }
    pts.push([t.x, t.z], [bx, bz]); return pts;
  }

  build(renderer) {
    const T = CC.TEX, C = CC.hex, rnd = this.rnd, pick = a => a[(rnd() * a.length) | 0];
    const special = new Map(SPECIALS.map(s => [s[1] + ',' + s[2], s]));
    /* yer, suv va yo'llar */
    let g = new CC.MeshBuilder();
    g.plane(-3200, -3200, SIZE + 3200, SIZE + 3200, -.6, { layer: T.WATER, uv: 14 });
    renderer.addStatic(g);
    g = new CC.MeshBuilder();
    const E = 40;
    g.box(SIZE / 2, -.35, SIZE / 2, SIZE + E * 2, .7, SIZE + E * 2, { layer: T.PAVE, uv: 5, color: C('#d8c39a') });
    renderer.addStatic(g);
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
      const m = new CC.MeshBuilder(), x = i * CELL, z = j * CELL, as = { layer: T.ASPHALT, uv: 8 };
      const white = { color: C('#e8e8e2') }, yellow = { color: C('#f0b81c') };
      m.plane(x - ROAD, z - ROAD, x + ROAD, z + ROAD, .01, as);
      if (i < N) {
        m.plane(x + ROAD, z - ROAD, x + CELL - ROAD, z + ROAD, .01, as);
        for (const o of [-.22, .22]) m.plane(x + 12, z + o - .09, x + CELL - 12, z + o + .09, .03, yellow);
        for (const o of [-7.3, 7.3]) m.plane(x + ROAD, z + o - .08, x + CELL - ROAD, z + o + .08, .03, white);
        for (let k = -6; k <= 6; k += 2) { m.plane(x + ROAD + .6, z + k - .45, x + ROAD + 3.2, z + k + .45, .03, white); m.plane(x + CELL - ROAD - 3.2, z + k - .45, x + CELL - ROAD - .6, z + k + .45, .03, white); }
      }
      if (j < N) {
        m.plane(x - ROAD, z + ROAD, x + ROAD, z + CELL - ROAD, .01, as);
        for (const o of [-.22, .22]) m.plane(x + o - .09, z + 12, x + o + .09, z + CELL - 12, .03, yellow);
        for (const o of [-7.3, 7.3]) m.plane(x + o - .08, z + ROAD, x + o + .08, z + CELL - ROAD, .03, white);
        for (let k = -6; k <= 6; k += 2) { m.plane(x + k - .45, z + ROAD + .6, x + k + .45, z + ROAD + 3.2, .03, white); m.plane(x + k - .45, z + CELL - ROAD - 3.2, x + k + .45, z + CELL - ROAD - .6, .03, white); }
      }
      renderer.addStatic(m);
    }
    const tree = (m, x, z, s = 1) => {
      m.cylinder(x, 1.4 * s, z, .28 * s, 2.8 * s, 6, { layer: T.WOOD, color: C('#9a7456') });
      const col = C(pick(['#3f8f3a', '#5aa843', '#2f7a45', '#86a83a']));
      m.blob(x, 3.7 * s, z, 1.9 * s, 1.6 * s, 1.9 * s, { layer: T.GRASS, color: col.map(v => v * 1.35), uv: 2 }, 7, 4);
      m.blob(x + .4 * s, 4.9 * s, z - .3 * s, 1.2 * s, 1.1 * s, 1.2 * s, { layer: T.GRASS, color: col.map(v => v * 1.6), uv: 2 }, 7, 4);
      this.addBox(x - .3, z - .3, x + .3, z + .3, 3);
    };
    const lamp = (m, x, z, dx, dz) => {
      const dark = { color: C('#2d3239') };
      m.cylinder(x, 3.2, z, .13, 6.4, 6, dark); m.box(x + dx * .7, 6.4, z + dz * .7, dx ? 1.5 : .14, .12, dz ? 1.5 : .14, dark);
      m.box(x + dx * 1.35, 6.28, z + dz * 1.35, .5, .18, .5, { color: C('#ffd899'), em: 2 });
      this.addBox(x - .15, z - .15, x + .15, z + .15, 6);
    };
    const tower = (m, x0, z0, x1, z1, h, kind) => {
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
      let layer, tint, uv = 13;
      if (kind === 'glass') { layer = T.GLASS; tint = pick(['#ffffff', '#bfe8ff', '#ffe0bd', '#c9ffe4', '#d9d2ff']); }
      else if (kind === 'office') { layer = T.OFFICE; tint = pick(['#ffffff', '#ffe4c4', '#d3dde8', '#f3cfc0', '#d8e6cf']); }
      else { layer = T.BRICK; tint = pick(['#ffffff', '#ffd9c0', '#d9c4b0', '#f0e0d0']); }
      const roof = { layer: T.ROOF, uv: 6 };
      m.box(cx, 2.1, cz, w + .3, 4.2, d + .3, { layer: T.STUCCO, color: C(pick(['#6d625c', '#4e5964', '#8a7766', '#3f4a52'])), uv: 4, top: roof });
      for (const s of [-1, 1]) { m.box(cx, 1.5, cz + s * (d / 2 + .18), w * .8, 2.4, .08, { layer: T.GLASS, uv: 9, color: C('#cfeaff') }); }
      m.box(cx, 4.2 + (h - 4.2) / 2, cz, w, h - 4.2, d, { layer, uv, color: C(tint), top: roof });
      m.box(cx, h + .2, cz, w + .5, .4, d + .5, { layer: T.STUCCO, color: C('#8f8f94'), top: roof });
      if (h > 38) { m.box(cx, h + 4, cz, w * .6, 8, d * .6, { layer, uv, color: C(tint), top: roof }); m.cylinder(cx, h + 13, cz, .22, 10, 5, { color: C('#c9ced6') }); m.box(cx, h + 18.2, cz, .6, .6, .6, { color: C('#ff2233'), em: 1 }); }
      else for (let k = 0; k < 3; k++) m.box(x0 + 2 + rnd() * (w - 4), h + 1, z0 + 2 + rnd() * (d - 4), 2, 1.3, 2, { layer: T.METAL, uv: 2 });
      if (rnd() < .3) m.box(cx, 5, z0 - .35, w * .5, .9, .2, { color: C(pick(['#ff2e93', '#00e5ff', '#ffd000', '#7cff4f'])), em: 1 });
      this.addBox(x0 - .15, z0 - .15, x1 + .15, z1 + .15, h);
      this.buildings.push([x0, z0, x1, z1]);
    };
    const house = (m, cx, cz, w, d) => {
      const h = 4 + rnd() * 1.5, col = C(pick(['#f2e3c6', '#cfe3f0', '#f4c9b8', '#d6ecc9', '#ffffff', '#e8d0f0']));
      m.box(cx, h / 2, cz, w, h, d, { layer: T.STUCCO, color: col, uv: 4 });
      const roof = { layer: T.ROOF, color: C(pick(['#c0533b', '#5b6472', '#8c4a36', '#3f6a58'])).map(v => v * 1.5), uv: 4 };
      const x0 = cx - w / 2 - .5, x1 = cx + w / 2 + .5, z0 = cz - d / 2 - .5, z1 = cz + d / 2 + .5, t = h + 2.8;
      m.quad([x0, h, z1], [x1, h, z1], [x1, t, cz], [x0, t, cz], roof); m.quad([x1, h, z0], [x0, h, z0], [x0, t, cz], [x1, t, cz], roof);
      m.tri([x1, h, z1], [x1, h, z0], [x1, t, cz], roof); m.tri([x0, h, z0], [x0, h, z1], [x0, t, cz], roof);
      m.box(cx, 1.2, cz - d / 2 - .05, 1.3, 2.4, .12, { layer: T.WOOD });
      for (const s of [-1, 1]) { m.box(cx + s * w * .3, 2.2, cz - d / 2 - .05, 1.8, 1.4, .1, { color: C('#8fc4e8'), em: 2 }); m.box(cx + s * w * .3, 2.2, cz + d / 2 + .05, 1.8, 1.4, .1, { color: C('#ffd27a'), em: 2 }); }
      this.addBox(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2, h + 2);
      this.buildings.push([cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2]);
    };
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const m = new CC.MeshBuilder(), x0 = i * CELL + ROAD, z0 = j * CELL + ROAD, x1 = x0 + CELL - ROAD * 2, z1 = z0 + CELL - ROAD * 2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      const sp = special.get(i + ',' + j), park = this.isPark(i, j), d = this.district(i, j);
      m.box(cx, .04, cz, x1 - x0, .2, z1 - z0, { layer: T.PAVE, uv: 5, bottom: false });
      const ix0 = x0 + 4, iz0 = z0 + 4, ix1 = x1 - 4, iz1 = z1 - 4;
      if (park || d === 'suburb') m.plane(ix0, iz0, ix1, iz1, .16, { layer: T.GRASS, uv: 7 });
      for (let k = 0; k < 2; k++) {
        const t = 18 + k * 28;
        lamp(m, x0 + t, z0 + .7, 0, -1); lamp(m, x0 + t, z1 - .7, 0, 1); lamp(m, x0 + .7, z0 + t, -1, 0); lamp(m, x1 - .7, z0 + t, 1, 0);
      }
      if (sp) this.buildSpecial(m, sp, x0, z0, x1, z1, renderer);
      else if (park) {
        m.plane(cx - 2, iz0, cx + 2, iz1, .18, { layer: T.PAVE, uv: 3 }); m.plane(ix0, cz - 2, ix1, cz + 2, .19, { layer: T.PAVE, uv: 3 });
        m.cylinder(cx, .55, cz, 6, .8, 18, { layer: T.PAVE, color: C('#cccccc') }); m.cylinder(cx, 1, cz, 5.2, .1, 18, { layer: T.WATER, uv: 5 });
        m.cylinder(cx, 2, cz, .7, 2.4, 8, { layer: T.PAVE }); m.blob(cx, 3.8, cz, 1, 1, 1, { color: C('#ffd466') });
        this.addBox(cx - 4.5, cz - 4.5, cx + 4.5, cz + 4.5, 1.1);
        for (let k = 0; k < 22; k++) { const tx = ix0 + 3 + rnd() * (ix1 - ix0 - 6), tz = iz0 + 3 + rnd() * (iz1 - iz0 - 6); if (Math.abs(tx - cx) > 7 && Math.abs(tz - cz) > 7) tree(m, tx, tz, .8 + rnd() * .6); }
        for (const s of [-1, 1]) { m.box(cx + s * 3.2, .65, cz + 16, .7, .15, 3, { layer: T.WOOD }); m.box(cx + s * 3.55, 1.05, cz + 16, .12, .6, 3, { layer: T.WOOD }); }
      } else if (d === 'suburb') {
        for (const [fx, fz] of [[.25, .25], [.75, .25], [.25, .75], [.75, .75]]) {
          const hx = CC.lerp(ix0, ix1, fx), hz = CC.lerp(iz0, iz1, fz);
          house(m, hx, hz, 11 + rnd() * 4, 9 + rnd() * 3); tree(m, hx + 10, hz + (rnd() - .5) * 12, .8);
          m.box(hx - 3, .55, hz - 10, 12, .8, .5, { layer: T.GRASS, color: C('#8ab070') });
        }
      } else if (d === 'industrial') {
        for (const s of [0, 1]) {
          const bz0 = iz0 + 2 + s * 29, h = 9 + rnd() * 6;
          m.box(cx - 7, h / 2, bz0 + 11, 32, h, 22, { layer: T.METAL, uv: 5, color: C(pick(['#c9d2da', '#d8b89a', '#a8c4b0'])), top: { layer: T.ROOF } });
          m.box(cx - 7, 2.4, bz0 - .05, 8, 4.8, .2, { layer: T.METAL, color: C('#6a6f75'), uv: 1.5 });
          this.addBox(cx - 23, bz0, cx + 9, bz0 + 22, h); this.buildings.push([cx - 23, bz0, cx + 9, bz0 + 22]);
        }
        for (let k = 0; k < 6; k++) { const bx = ix1 - 8, bz = iz0 + 5 + k * 9, lv = 1 + (rnd() * 2 | 0); for (let l = 0; l < lv; l++) m.box(bx, 1.4 + l * 2.7, bz, 9, 2.6, 3.4, { layer: T.METAL, uv: 2, color: C(pick(['#d1495b', '#2e86ab', '#e0a100', '#3a7d44'])) }); this.addBox(bx - 4.5, bz - 1.7, bx + 4.5, bz + 1.7, lv * 2.7); }
        m.cylinder(ix1 - 3, 14, cz, 1.6, 28, 10, { layer: T.BRICK, uv: 16 }); this.addBox(ix1 - 4.6, cz - 1.6, ix1 - 1.4, cz + 1.6, 28);
      } else {
        const dt = d === 'downtown', gap = 3;
        const sx = CC.lerp(.38, .62, rnd()), sz = CC.lerp(.38, .62, rnd());
        const mx = CC.lerp(ix0, ix1, sx), mz = CC.lerp(iz0, iz1, sz);
        for (const [a, b, c2, e] of [[ix0, iz0, mx, mz], [mx, iz0, ix1, mz], [ix0, mz, mx, iz1], [mx, mz, ix1, iz1]]) {
          const h = dt ? 24 + rnd() * 46 : 10 + rnd() * 16;
          tower(m, a + gap / 2, b + gap / 2, c2 - gap / 2, e - gap / 2, h, dt ? (rnd() < .65 ? 'glass' : 'office') : (rnd() < .5 ? 'brick' : 'office'));
        }
        if (!dt) for (let k = 0; k < 4; k++) tree(m, x0 + 9 + k * 17, z0 + 2.6, .65);
      }
      renderer.addStatic(m);
    }
    /* sohil palmalari */
    for (let k = 0; k < 4; k++) {
      if (k === 1) continue;
      const m = new CC.MeshBuilder();
      for (let t = 15; t < SIZE; t += 34) {
        const x = k === 0 ? t : k === 1 ? t : k === 2 ? -24 : SIZE + 24, z = k === 0 ? -24 : k === 1 ? SIZE + 24 : t;
        m.cylinder(x, 3, z, .28, 6, 6, { layer: T.WOOD });
        for (let a = 0; a < 6; a++) { const an = a / 6 * Math.PI * 2, ex = x + Math.cos(an) * 3, ez = z + Math.sin(an) * 3, px = -Math.sin(an) * .6, pz = Math.cos(an) * .6, o = { layer: T.GRASS, color: [.9, 1.25, .8] };
          const A = [x, 6.2, z], B = [(x + ex) / 2 + px, 6.5, (z + ez) / 2 + pz], D = [ex, 5.1, ez], E2 = [(x + ex) / 2 - px, 6.5, (z + ez) / 2 - pz];
          m.quad(A, B, D, E2, o); m.quad(A, E2, D, B, o); }
        this.addBox(x - .3, z - .3, x + .3, z + .3, 6);
      }
      renderer.addStatic(m);
    }
    CC.Coast.build(this, renderer); CC.Wild.build(this, renderer); CC.Jobs.build(this, renderer); CC.Life.build(this, renderer);
  }
  buildSpecial(m, sp, x0, z0, x1, z1, renderer) {
    const [id, i, j, name, letter, color] = sp, T = CC.TEX, C = CC.hex, cx = (x0 + x1) / 2;
    const bz0 = z0 + 26, bz1 = z1 - 5;
    let h = 11, w = 40, layer = T.OFFICE, tint = '#ffffff';
    if (id === 'bank') { h = 18; w = 46; layer = T.STUCCO; tint = '#efe6cf'; }
    if (id === 'penthouse') { h = 56; w = 30; layer = T.GLASS; tint = '#ffe6b8'; }
    if (id === 'safehouse') { h = 12; w = 26; layer = T.BRICK; }
    if (id === 'cottage') { h = 7; w = 24; layer = T.STUCCO; tint = '#cfeaf4'; }
    if (id === 'warehouse') { layer = T.METAL; }
    if (id === 'club') { layer = T.STUCCO; tint = '#4a2a6a'; }
    if (id === 'casino') { h = 20; layer = T.GLASS; tint = '#ffd27a'; }
    if (id === 'hospital') { h = 22; tint = '#ffffff'; }
    if (id === 'police') { h = 14; tint = '#b8ccf0'; }
    if (id === 'dealer' || id === 'clothing') { layer = T.GLASS; h = 9; }
    m.plane(x0 + 3, z0 + 3, x1 - 3, bz0 - 1, .17, { layer: T.ASPHALT, uv: 8, color: [1.25, 1.25, 1.25] });
    this.places[id] = { id, name, letter, color, x: cx, z: z0 + 20, park: { x: cx - 9, z: z0 + 12, yaw: Math.PI / 2 }, road: { x: cx, z: j * CELL + 3.8 } };
    CC.Interiors.shell(this, m, renderer, { id, cx, bz0, bz1, w, h, layer, tint, uv: layer === T.STUCCO ? 5 : 12, IH: CC.Interiors.ceilH(id, h) });
    m.box(cx, h + .3, (bz0 + bz1) / 2, w + .8, .6, bz1 - bz0 + .8, { layer: T.STUCCO, color: C('#8a8a90') });
    const neon = { color: C(SIGN[id]), em: 1 };
    m.box(cx, 5.4, bz0 - .3, w * .75, 1.1, .3, neon);
    if (id === 'bank') {
      for (let k = -4; k <= 4; k++) if (k) m.cylinder(cx + k * 5, 4.5, bz0 - 2, .75, 9, 10, { layer: T.STUCCO, color: C('#fff6e0') });
      m.box(cx, 9.6, bz0 - 1.4, w, 1.2, 3.4, { layer: T.STUCCO, color: C('#e4d8b8') });
      m.tri([cx + w / 2, 10.2, bz0 - 3], [cx - w / 2, 10.2, bz0 - 3], [cx, 15, bz0 - 3], { layer: T.STUCCO, color: C('#fff0cc') });
      m.blob(cx, h + 4, (bz0 + bz1) / 2, 3, 4, 3, { color: C('#7ef0ff'), em: 1 }, 6, 3);
      for (let k = -4; k <= 4; k++) if (k) this.addBox(cx + k * 5 - .7, bz0 - 2.7, cx + k * 5 + .7, bz0 - 1.3, 9);
    }
    if (id === 'hospital') { m.box(cx, 15, bz0 - .2, 2, 7, .3, { color: C('#ff2f4b'), em: 1 }); m.box(cx, 15, bz0 - .21, 7, 2, .3, { color: C('#ff2f4b'), em: 1 }); }
    if (id === 'police') for (const s of [-1, 1]) m.box(cx + s * 16, h + 1.2, bz0 + 1, 2, 1.2, 2, { color: C(s < 0 ? '#ff2233' : '#2255ff'), em: 1 });
    if (id === 'dealer') { m.cylinder(x0 + 12, .45, z0 + 15, 3.4, .5, 20, { color: C('#d8dde3') }); m.cylinder(x1 - 12, .45, z0 + 15, 3.4, .5, 20, { color: C('#d8dde3') }); }
    if (id === 'cottage' || id === 'penthouse' || id === 'safehouse') { m.box(cx + w / 2 + 7, 2.2, bz0 + 7, 11, 4.4, 12, { layer: T.STUCCO, color: C('#b9b0a4') }); m.box(cx + w / 2 + 7, 1.7, bz0 + .9, 8, 3.4, .2, { layer: T.METAL, uv: 1.6 }); this.addBox(cx + w / 2 + 1.5, bz0 + 1, cx + w / 2 + 12.5, bz0 + 13, 4.4); }
    this.buildings.push([cx - w / 2, bz0, cx + w / 2, bz1]);
  }
  /* bino ichidagi xodimlar, manekenlar va namoyish mashinalari */
  drawDyn(R, time, g) {
    const p = g.player, P = CC.People;
    for (const id in this.dyn) {
      const pl = this.places[id], d = this.dyn[id]; if (CC.dist(pl.x, pl.z, p.x, p.z) > 85) continue;
      d.cars.forEach((c, i) => {
        if (!c.obj) { c.obj = new CC.Car(g, c.type, c.x, c.z, c.yaw, c.color || CC.DATA.paints[i % 6]); c.obj.y = c.y; c.obj.display = true; }
        if (id === 'dealer') c.obj.color = g.economy.paintChoice || CC.DATA.paints[i % 6];
        c.obj.draw(R, time, 0);
      });
      d.people.forEach((q, i) => {
        const y = q.y || .17;
        if (q.pose === 'dance') P.draw(R, q.look, { x: q.x, y, z: q.z, yaw: q.yaw + Math.sin(time * 2 + i) * .6, phase: time * 6 + i, move: 2.6 });
        else if (q.pose === 'lie') P.draw(R, q.look, { x: q.x, y: y + .0, z: q.z, yaw: q.yaw, down: 1 });
        else P.drawStatic(R, q.look, q.x, y, q.z, q.yaw, q.pose);
      });
    }
  }

  setWeather(w) { this.weather = w; this.weatherTimer = CC.rand(120, 260); }
  update(dt) {
    this.time = (this.time + dt / 60) % 24;
    this.weatherTimer -= dt;
    if (this.weatherTimer <= 0) this.setWeather(CC.pick(['clear', 'clear', 'clear', 'cloudy', 'rain', 'fog']));
    const t = { clear: [.18, 0, 0, 0], cloudy: [.75, 0, .15, 0], rain: [1, 1, .35, 1], fog: [.6, 0, 1, .25] }[this.weather];
    const k = 1 - Math.exp(-dt * .25), w = this.wx;
    w.cloud += (t[0] - w.cloud) * k; w.rain += (t[1] - w.rain) * k; w.fog += (t[2] - w.fog) * k; w.wet += (t[3] - w.wet) * k * .6;
  }
  env() {
    const a = (this.time - 6) / 24 * Math.PI * 2, elev = Math.sin(a);
    const day = CC.clamp((elev + .22) / .42, 0, 1), night = 1 - day, dusk = CC.clamp(1 - Math.abs(elev) / .32, 0, 1);
    const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), w = this.wx, dim = 1 - w.cloud * .6;
    let sun = [Math.cos(a) * .85, elev, .42];
    if (elev < -.05) sun = [-Math.cos(a) * .6, Math.max(.35, -elev), .5];
    sun[1] = Math.max(sun[1], .09); const l = Math.hypot(...sun); sun = sun.map(v => v / l);
    const sunCol = mix([.1, .14, .27], mix([2.7, 2.45, 2.1], [2.6, 1.15, .45], dusk), day).map(v => v * dim);
    let fog = mix([.014, .019, .042], mix([.52, .68, .86], [1.0, .46, .5], dusk), day);
    const grey = mix([.018, .022, .032], [.34, .37, .41], day); fog = mix(fog, grey, Math.max(w.cloud - .2, w.fog));
    const zenith = mix(mix([.003, .006, .022], mix([.09, .26, .66], [.3, .14, .5], dusk), day), grey, w.cloud * .85);
    return {
      sunDir: sun, sunCol, fog, zenith, night, cloud: w.cloud, rain: w.rain, wet: w.wet,
      sky: mix([.085, .11, .21], mix([.55, .67, .88], [.78, .52, .72], dusk * .8), day).map(v => v * (1 - w.cloud * .15)), ground: mix([.045, .04, .055], [.3, .26, .22], day),
      fogD: .0021 + w.fog * .0105 + w.rain * .0012
    };
  }
};
CC.SPECIALS = SPECIALS;
})();
