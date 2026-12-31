/* Bino ichlari: ichi bo'sh (kirsa bo'ladigan) qobiq + jihozlar + xodimlar + namoyish mashinalari.
   Statik jihozlar tizim meshiga yig'iladi; xodimlar va mashinalar world.dyn[id] orqali har kadr chiziladi. */
'use strict';
(function () {
const C = CC.hex, T = CC.TEX, FL = .17;
const GLASS_FRONT = new Set(['pets', 'grocery', 'gym', 'dealer', 'clothing', 'gunshop', 'pizza', 'bank', 'casino', 'hospital', 'tuning']);
const THEME = {
  dealer: { fl: [T.PAVE, '#e6eaf0'], wall: '#f3f5f8', ceil: '#ffffff' }, clothing: { fl: [T.WOOD, [1.7, 1.5, 1.3]], wall: '#f7e9ee', ceil: '#fffaf5' },
  gunshop: { fl: [T.ASPHALT, '#b7b2a8'], wall: '#8a8f94', ceil: '#d9d9d9' }, tuning: { fl: [T.ASPHALT, '#a9a9ad'], wall: '#9aa0a8', ceil: '#cfd3d8' },
  hospital: { fl: [T.PAVE, '#eef6f6'], wall: '#eaf6f6', ceil: '#ffffff' }, police: { fl: [T.PAVE, '#b8bfcc'], wall: '#a5b4d0', ceil: '#e5e8ef' },
  bank: { fl: [T.PAVE, '#efe4cc'], wall: '#f1e8d4', ceil: '#fff8e6' }, pizza: { fl: [T.PAVE, '#d94a3a'], wall: '#fff0d6', ceil: '#fff7e8' },
  club: { fl: [T.ASPHALT, '#403060'], wall: '#2a1d44', ceil: '#1d1530' }, casino: { fl: [T.STUCCO, '#7a1d4a'], wall: '#5a1236', ceil: '#2a0a1c' },
  grocery: { fl: [T.PAVE, '#e9efe6'], wall: '#f2f7ee', ceil: '#ffffff' }, gym: { fl: [T.ASPHALT, '#7a7f86'], wall: '#cfd6e0', ceil: '#c9ced6' }, mma: { fl: [T.ASPHALT, '#6a5f5f'], wall: '#d8c8c8', ceil: '#bbbbbb' }, school: { fl: [T.PAVE, '#d9d2b8'], wall: '#f4efd9', ceil: '#ffffff' },
  pets: { fl: [T.WOOD, [1.6, 1.45, 1.3]], wall: '#fff0e0', ceil: '#ffffff' },
  warehouse: { fl: [T.ASPHALT, '#9a9a9a'], wall: '#b8bec6', ceil: '#d8dce0' }, house: { fl: [T.WOOD, [1.5, 1.35, 1.2]], wall: '#f1e7d6', ceil: '#ffffff' }
};
const KINDS = { bank: 'suit', hospital: 'doctor', police: 'cop' };

CC.Interiors = {
  ceilH(id, h) { return h < 8 ? 5.2 : 6.2; },
  shell(world, m, renderer, o) {
    const { id, cx, bz0, bz1, w, h, layer, uv } = o, tint = C(o.tint), t = .5, IH = o.IH, dw = 4.4, DH = 4.2, th = THEME[id] || THEME.house, gf = GLASS_FRONT.has(id);
    const xa = cx - w / 2, xb = cx + w / 2, mid = (bz0 + bz1) / 2, depth = bz1 - bz0, ext = { layer, uv, color: tint };
    const L2 = cx - dw / 2, R1 = cx + dw / 2, wc = C(th.wall), vt = .06, yv = (FL + IH) / 2, hv = IH - FL;
    m.box(cx, h / 2, bz1 - t / 2, w, h, t, ext); m.box(xa + t / 2, h / 2, mid, t, h, depth, ext); m.box(xb - t / 2, h / 2, mid, t, h, depth, ext);
    m.box(cx, (DH + h) / 2, bz0 + t / 2, w, h - DH, t, ext);
    m.box(cx, h - .25, mid, w, .5, depth, { layer: T.STUCCO, color: C('#8a8a90'), top: { layer: T.ROOF, uv: 6 } });
    const piers = gf ? [[xa, xa + 1.6], [L2 - .6, L2], [R1, R1 + .6], [xb - 1.6, xb]] : [[xa, L2], [R1, xb]];
    for (const [a, b] of piers) m.box((a + b) / 2, DH / 2, bz0 + t / 2, b - a, DH, t, ext);
    if (gf) {
      const gm = new CC.MeshBuilder();
      for (const [a, b] of [[xa + 1.6, L2 - .6], [R1 + .6, xb - 1.6]]) {
        gm.box((a + b) / 2, (.35 + DH - .15) / 2, bz0 + t / 2, b - a, DH - .5, .08, { color: [.72, .86, .97], em: 4 });
        const n = Math.max(1, Math.round((b - a) / 3.6));
        for (let k = 0; k <= n; k++) m.box(a + (b - a) * k / n, DH / 2, bz0 + t / 2, .12, DH, .2, { color: [.12, .13, .15] });
        m.box((a + b) / 2, .18, bz0 + t / 2, b - a, .36, .3, { color: [.15, .16, .18] }); m.box((a + b) / 2, DH - .1, bz0 + t / 2, b - a, .2, .3, { color: [.15, .16, .18] });
      }
      renderer.addGlass(gm);
    }
    world.addBox(xa, bz1 - t, xb, bz1, h); world.addBox(xa, bz0, xa + t, bz1, h); world.addBox(xb - t, bz0, xb, bz1, h); world.addBox(xa, bz0, L2, bz0 + t, h); world.addBox(R1, bz0, xb, bz0 + t, h);
    const V = (x, z, sx, sz) => m.box(x, yv, z, sx, hv, sz, { color: wc, em: 5 }), iw = w - 2 * t;
    V(cx, bz1 - t - vt / 2, iw, vt); V(xa + t + vt / 2, mid, vt, depth - 2 * t); V(xb - t - vt / 2, mid, vt, depth - 2 * t);
    const fv = (x0, x1, y0, y1) => m.box((x0 + x1) / 2, (y0 + y1) / 2, bz0 + t + vt / 2, x1 - x0, y1 - y0, vt, { color: wc, em: 5 });
    fv(xa + t, xb - t, DH, IH);
    if (!gf) { fv(xa + t, L2, FL, DH); fv(R1, xb - t, FL, DH); } else { fv(xa + t, xa + 1.6, FL, DH); fv(L2 - .6, L2, FL, DH); fv(R1, R1 + .6, FL, DH); fv(xb - 1.6, xb - t, FL, DH); }
    m.plane(xa + t, bz0 + t, xb - t, bz1 - t, FL, { layer: th.fl[0], color: typeof th.fl[1] === 'string' ? C(th.fl[1]) : th.fl[1], em: 5, uv: 5 });
    m.plane(L2, bz0 - .8, R1, bz0 + t, FL + .01, { layer: T.PAVE, color: C('#b0b0b0'), uv: 3 });
    m.quad([xa + t, IH, bz0 + t], [xb - t, IH, bz0 + t], [xb - t, IH, bz1 - t], [xa + t, IH, bz1 - t], { color: C(th.ceil), em: 5 });
    m.box(cx, FL + .06, bz0 + t + .05, iw, .12, .1, { color: C('#444a52'), em: 5 });
    const lc = id === 'club' ? null : C(id === 'casino' ? '#ffd9a0' : '#fff6dc');
    if (lc) for (let z = bz0 + 5; z < bz1 - 2; z += 7) for (let x = xa + 6; x < xb - 3; x += 9) m.box(x, IH - .05, z, 4, .08, .5, { color: lc, em: 1 });
    this.fill(world, m, id, { cx, xa: xa + t, xb: xb - t, zf: bz0 + t, zb: bz1 - t, iw: iw, IH, depth: depth - 2 * t, door: { x: cx, z: bz0 } });
  },
  fill(world, m, id, r) {
    const P = CC.People, D = CC.DATA, dyn = { people: [], cars: [] }, pal = ['#c1121f', '#1d4ed8', '#15803d', '#eab308', '#7e22ce', '#f1f1f1', '#20232b', '#ec4899', '#f97316', '#0ea5a4'];
    const U = u => r.cx + u * r.iw / 2, Vz = v => r.zf + v * (r.zb - r.zf), rnd = CC.rng(id.length * 77 + 5), pk = a => a[(rnd() * a.length) | 0];
    const col = c => typeof c === 'string' ? C(c) : c;
    const bx = (x, z, sx, sz, sy, c, solid = true, y0 = FL, lay = 0, em = 5) => { m.box(x, y0 + sy / 2, z, sx, sy, sz, { color: col(c), em, layer: lay, uv: 2 }); if (solid) world.addBox(x - sx / 2, z - sz / 2, x + sx / 2, z + sz / 2, y0 + sy); };
    const mod = (n, x, z, w, d, sx, sz, sy, yaw, ht) => { (world.hprops = world.hprops || []).push({ n, x, y: FL, z, yaw, s: [sx, sy, sz] }); world.addBox(x - w / 2, z - d / 2, x + w / 2, z + d / 2, FL + ht); };
    const cy = (x, z, rr, hh, c, solid = true, y0 = FL, em = 5, seg = 14) => { m.cylinder(x, y0 + hh / 2, z, rr, hh, seg, { color: col(c), em }); if (solid) world.addBox(x - rr, z - rr, x + rr, z + rr, y0 + hh); };
    const person = (look, x, z, yaw, pose) => dyn.people.push({ look: P.look(look), x, z, yaw, pose: pose || 'stand' });
    const staff = (kind, x, z, yaw, extra) => {
      const f = rnd() < .5, base = { gender: f ? 'f' : 'm', hairStyle: f ? pk([1, 4, 6]) : pk([0, 0, 3]), hair: pk(['#16110d', '#4a2f1b', '#a9742f']), skin: pk(D.skins), build: pk([0, 1, 1, 2]) };
      const kinds = { suit: { top: 'suit', bottom: 'suit', shirt: '#1f2937', pants: '#1f2937', shoeType: 'dress', shoes: '#111' }, doctor: { top: 'long', bottom: 'chinos', shirt: '#f4fbfb', pants: '#f4fbfb', shoeType: 'sneakers', shoes: '#fff' }, cop: { top: 'long', bottom: 'chinos', shirt: '#173a7a', pants: '#0f1b33', shoeType: 'boots', shoes: '#101010', hat: 1 }, shop: { top: 'tee', bottom: 'jeans', shirt: pk(pal), pants: '#1d4ed8', shoeType: 'sneakers', shoes: '#f1f1f1' }, chef: { top: 'long', bottom: 'chinos', shirt: '#f1f1f1', pants: '#20232b', shoeType: 'sneakers', shoes: '#111', hat: 3 }, mech: { top: 'long', bottom: 'jeans', shirt: '#2563eb', pants: '#1e3a8a', shoeType: 'boots', shoes: '#3a2a1a', hat: 1 }, dj: { top: 'hoodie', bottom: 'jeans', shirt: '#ec4899', pants: '#20232b', shoeType: 'sneakers', shoes: '#fff', glasses: 2 }, dealer: { top: 'suit', bottom: 'suit', shirt: '#7a1d4a', pants: '#111', shoeType: 'dress', shoes: '#111' } };
      const SL = Object.assign({}, base, kinds[kind] || kinds.shop, extra); if (kind === 'suit' || kind === 'shop') SL.glb = SL.glb || (SL.gender === 'f' ? pk(CC.Chars.names.f) : kind === 'suit' ? 'business' : pk(CC.Chars.names.m));
      person(SL, x, z, yaw);
    };
    const lamp = (x, z, c) => m.box(x, r.IH - .06, z, 2.6, .08, .4, { color: col(c), em: 1 });
    const table = (x, z, rr, c = '#8a5d3b') => { cy(x, z, rr, .08, c, false, FL + .72); cy(x, z, .12, .72, '#3b2a1a', true); };
    const chair = (x, z, c = '#2b3340') => { bx(x, z, .5, .5, .45, c, false); bx(x, z + .22, .5, .08, .5, c, false, FL + .45); };
    let inner = { x: r.cx, z: r.zf + 5 };

    if (id === 'dealer') {
      const types = Object.keys(D.vehicles).filter(k => D.vehicles[k].price);
      m.plane(r.xa + 1, r.zf + 1, r.xb - 1, r.zb - 1, FL + .02, { color: C('#dfe5ec'), em: 5, layer: T.PAVE, uv: 6 });
      types.slice(0, 6).forEach((tp, i) => {
        const x = U((i % 3 - 1) * .62), z = Vz(i < 3 ? .3 : .64);
        cy(x, z, 3.7, .26, '#f6f8fb', true); m.cylinder(x, FL + .27, z, 3.55, .02, 24, { color: C('#18d4ff'), em: 1 }); cy(x, z, 3.3, .02, '#eef1f5', false, FL + .27);
        dyn.cars.push({ type: tp, x, z, yaw: Math.PI * (1 - .12 * (i % 3 - 1)), y: FL + .27 });
        bx(x, z - 4.6, 1.7, .12, 1.1, '#18d4ff', false); m.box(x, FL + 1.2, z - 4.62, 1.4, .8, .05, { color: C('#0b1620'), em: 5 });
      });
      bx(U(-.55), Vz(.88), 8, 1.6, 1.1, '#2b3340'); bx(U(-.55), Vz(.88) - .1, 8.2, 1.7, .08, '#d9dde3', false, FL + 1.1);
      bx(U(-.55), Vz(.88) - .4, .8, .5, .5, '#111', false, FL + 1.2, 0, 1);
      staff('suit', U(-.55), Vz(.88) + 1.7, Math.PI); staff('suit', U(.7), Vz(.9), Math.PI + .3, { gender: 'f' });
      m.box(U(.0), 3.6, r.zb - .12, 18, 1.4, .1, { color: C('#18d4ff'), em: 1 });
      inner = { x: U(-.55), z: Vz(.88) - 2.4 };
    } else if (id === 'clothing') {
      const outs = D.outfits.slice(0, 6), spots = [[-.84, .35], [-.84, .55], [-.84, .75], [-.6, .93], [-.28, .93], [.04, .93]];
      m.plane(r.xa + 1, r.zf + 1, r.xb - 1, r.zb - 1, FL + .02, { color: [1.7, 1.5, 1.3], em: 5, layer: T.WOOD, uv: 3 });
      outs.forEach((o, i) => { const x = U(spots[i][0]), z = Vz(spots[i][1]), back = i > 2; cy(x, z, .9, .28, '#ffffff', true); m.cylinder(x, FL + .29, z, .85, .02, 16, { color: C('#ff7ac8'), em: 1 });
        person(Object.assign({ gender: i % 2 ? 'f' : 'm', skin: '#d6d1ca', hair: '#9a9a9a', hairStyle: 3, build: 1 }, o.look), x, z, back ? Math.PI : Math.PI / 2 * 1.0 + (i % 3 - 1) * .1 - 0, 'mannequin'); dyn.people[dyn.people.length - 1].y = FL + .28;
        bx(x, z + (back ? .95 : 0), back ? 2 : .1, back ? .1 : 2, 3.2, '#f6f6f6', false, FL, 0, 5); m.box(x, 3.5, z + (back ? 1.0 : 0), back ? 2 : .05, .3, back ? .05 : 2, { color: C('#ff2e93'), em: 1 }); });
      const rack = (x, z, n) => { bx(x, z, n * .38 + .5, .12, .08, '#c9ced6', false, FL + 1.7); bx(x - n * .19, z, .08, .08, 1.7, '#c9ced6', false); bx(x + n * .19, z, .08, .08, 1.7, '#c9ced6', false);
        for (let k = 0; k < n; k++) bx(x - n * .19 + .2 + k * .38, z, .3, .12, 1.0, pk(pal), false, FL + .7); world.addBox(x - n * .19 - .3, z - .3, x + n * .19 + .3, z + .3, 1.7); };
      [[.15, .22], [.55, .22], [.15, .42], [.55, .42], [.35, .62], [-.2, .28], [-.2, .48]].forEach(([u, v]) => rack(U(u), Vz(v), 7));
      bx(U(.62), Vz(.82), 7, 1.5, 1.1, '#6b4a33'); bx(U(.62), Vz(.82) - .05, 7.2, 1.6, .08, '#f1f1f1', false, FL + 1.1); bx(U(.62) - 1.5, Vz(.82) - .3, .6, .45, .35, '#222', false, FL + 1.2, 0, 1);
      staff('shop', U(.62), Vz(.82) + 1.6, Math.PI, { gender: 'f', top: 'tee', shirt: '#ff2e93' });
      bx(U(.55), r.zb - .3, 9, .12, 3.2, '#bfe6ff', false, FL + .5, 0, 5); m.box(U(.55), FL + 2.2, r.zb - .36, 9.3, 3.4, .05, { color: C('#8a5d3b'), em: 5 });
      inner = { x: U(.62), z: Vz(.82) - 2.4 };
    } else if (id === 'gunshop') {
      for (const s of [-1, 1]) { m.box(s > 0 ? r.xb - .15 : r.xa + .15, 2.6, Vz(.5), .1, 3.6, r.depth * .7, { color: C('#c47f2a'), em: 5 });
        for (let k = 0; k < 12; k++) { const z = Vz(.2) + k * (r.depth * .6 / 11), x = s > 0 ? r.xb - .45 : r.xa + .45; m.box(x, 3.0 + (k % 2) * .6, z, .3, .12, 1.1, { color: C('#15161a'), em: 5 }); m.box(x, 2.3 - (k % 2) * .2, z, .25, .1, .8, { color: C('#2a2c30'), em: 5 }); } }
      for (const u of [-.4, .4]) { bx(U(u), Vz(.45), 6, 1.3, 1.0, '#222831'); bx(U(u), Vz(.45), 5.6, 1.0, .05, '#9fd7ff', false, FL + 1.0); for (let k = 0; k < 4; k++) m.box(U(u) - 2 + k * 1.3, FL + 1.1, Vz(.45), .9, .08, .25, { color: C('#15161a'), em: 5 }); }
      bx(U(0), Vz(.85), 12, 1.6, 1.15, '#3a3f47'); staff('shop', U(0), Vz(.85) + 1.8, Math.PI, { top: 'jacket', shirt: '#2b2f36', hat: 1, build: 2, gender: 'm' });
      inner = { x: U(0), z: Vz(.85) - 2.3 };
    } else if (id === 'tuning') {
      for (const s of [-1, 1]) { const x = U(s * .45), z = Vz(.45); bx(x, z, 5.4, 9, .35, '#e8a000', false); for (const q of [-1, 1]) bx(x + q * 2.2, z, .4, 8.4, 2.2, '#4a4f58'); world.addBox(x - 2.7, z - 4.5, x + 2.7, z + 4.5, .4); m.box(x, FL + .1, z, 5.6, .02, 9.2, { color: C('#ffd000'), em: 1 }); }
      dyn.cars.push({ type: 'sport', x: U(-.45), z: Vz(.45), yaw: Math.PI / 2 + .0, y: FL + .35, color: '#ff6b1a' });
      for (let k = 0; k < 5; k++) { cy(U(.82), Vz(.15 + k * .1), .5, .35, '#1a1a1c', false, FL + 0, 5, 12); cy(U(.82), Vz(.15 + k * .1), .5, .35, '#1a1a1c', false, FL + .35, 5, 12); }
      world.addBox(U(.82) - .6, Vz(.12), U(.82) + .6, Vz(.62), .7);
      bx(U(-.85), Vz(.8), 2, 7, 1.0, '#c1121f'); bx(U(0), Vz(.9), 9, 1.4, 1.0, '#55606e'); for (let k = 0; k < 3; k++) cy(U(.55 + k * .12), Vz(.92), .45, 1.0, k % 2 ? '#1d4ed8' : '#c1121f', true);
      staff('mech', U(0), Vz(.9) + 1.7, Math.PI); m.box(U(0), 3.2, r.zb - .15, 10, 1.2, .08, { color: C('#a25cff'), em: 1 });
      inner = { x: U(0), z: Vz(.9) - 2.3 };
    } else if (id === 'hospital') {
      bx(U(-.4), Vz(.15), 10, 1.5, 1.1, '#2e86c1'); staff('doctor', U(-.4), Vz(.15) + 1.6, Math.PI, { gender: 'f', shirt: '#dff6ff' });
      for (let k = 0; k < 4; k++) { const x = U(.1 + k * .22), z = Vz(.8); bx(x, z, 1.7, 3.2, .6, '#f4f8f8'); bx(x, z - .5, 1.7, 2.1, .2, '#4aa3df', false, FL + .6); bx(x, z + 1.45, 1.6, .5, .25, '#ffffff', false, FL + .6);
        if (k === 1) { person({ gender: 'f', top: 'tee', shirt: '#9ad0ff', bottom: 'chinos', pants: '#9ad0ff', skin: '#d9a57e' }, x, z + .4, 0); dyn.people[dyn.people.length - 1].y = FL + .75; dyn.people[dyn.people.length - 1].pose = 'lie'; } }
      for (let k = 0; k < 5; k++) { bx(U(-.8), Vz(.35 + k * .1), .6, .6, .45, '#2e86c1', false); }
      m.box(U(0), 4.6, r.zb - .1, 4, 1.2, .08, { color: C('#ff2f4b'), em: 1 }); staff('doctor', U(.5), Vz(.45), Math.PI, { shirt: '#9be7c4', pants: '#9be7c4' });
      inner = { x: U(-.4), z: Vz(.15) - 2.2 };
    } else if (id === 'police') {
      bx(U(-.2), Vz(.2), 11, 1.6, 1.1, '#44546e'); staff('cop', U(-.2), Vz(.2) + 1.7, Math.PI, { build: 2 });
      for (const s of [-1, 0, 1]) bx(U(.55), Vz(.55 + s * .15), 5, 2.4, 1.0, '#7c8aa5');
      for (let k = -5; k <= 5; k++) bx(U(.7) + k * .7, r.zb - 7, .08, .08, 3.6, '#2a2e36', false);
      bx(U(.7), r.zb - 7, 8, .08, .08, '#2a2e36', false, FL + 3.5); world.addBox(U(.7) - 4, r.zb - 7.2, U(.7) + 4, r.zb - 6.8, 3.6);
      person({ top: 'tee', bottom: 'jeans', shirt: '#e67e22', pants: '#e67e22', skin: '#b57b52', hairStyle: 3 }, U(.7), r.zb - 3.5, Math.PI + .3);
      m.box(U(-.6), 3.4, r.zb - .12, 5, 2.4, .08, { color: C('#ffffff'), em: 5 }); for (let k = 0; k < 6; k++) m.box(U(-.6) - 2 + k * .8, 3.4 + (k % 2) * .3, r.zb - .18, .55, .7, .04, { color: C(pal[k]), em: 5 });
      staff('cop', U(-.7), Vz(.6), Math.PI / 2, { gender: 'f' });
      inner = { x: U(-.2), z: Vz(.2) - 2.4 };
    } else if (id === 'bank') {
      m.plane(r.xa + 1, r.zf + 1, r.xb - 1, r.zb - 1, FL + .02, { color: C('#f3e9d2'), em: 5, layer: T.PAVE, uv: 6 });
      bx(U(0), Vz(.32), r.iw * .8, 1.4, 1.15, '#5b3a1f');
      for (let k = -2; k <= 2; k++) { if (!k) continue; bx(U(k * .28), Vz(.32) + .1, 2.6, .08, 1.4, '#9fd7ff', false, FL + 1.15, 0, 5); staff('suit', U(k * .28), Vz(.32) + 1.8, Math.PI); }
      cy(U(0), r.zb - 2.4, 3.2, 5.2, '#8e9aa6', false, FL, 5, 24); cy(U(0), r.zb - 2.45, 2.2, 5.3, '#c8d0d8', false, FL, 5, 24); cy(U(0), r.zb - 2.5, .5, 5.4, '#ffd23f', false, FL, 5, 8); world.addBox(U(0) - 3.2, r.zb - 5.6, U(0) + 3.2, r.zb - 1, 5.2);
      for (let k = 0; k < 6; k++) { cy(U(-.5 + k * .18), Vz(.62), .1, 1.0, '#caa13a', true); if (k) m.box(U(-.5 + k * .18) - r.iw * .09, FL + .9, Vz(.62), r.iw * .18, .05, .05, { color: C('#8a1c2b'), em: 5 }); }
      staff('suit', U(.7), Vz(.85), Math.PI, { build: 2 }); inner = { x: U(0), z: Vz(.32) - 2.2 };
    } else if (id === 'pizza') {
      bx(U(-.25), Vz(.88), 14, 1.5, 1.1, '#8a1c1c'); bx(U(-.25), Vz(.88), 14.2, 1.6, .08, '#f1f1f1', false, FL + 1.1);
      bx(U(.6), r.zb - 2, 4, 3, 3.4, '#a0522d'); m.box(U(.6), FL + 1.5, r.zb - 3.55, 2.2, 1.1, .1, { color: C('#ff6a00'), em: 1 });
      staff('chef', U(-.25), Vz(.88) + 1.8, Math.PI); staff('chef', U(.3), Vz(.88) + 1.8, Math.PI, { gender: 'f' });
      for (let i = 0; i < 6; i++) { const x = U(-.7 + (i % 3) * .42), z = Vz(.28 + Math.floor(i / 3) * .28); table(x, z, 1.1, '#f1f1f1'); chair(x - 1.5, z, '#c1121f'); chair(x + 1.5, z, '#c1121f'); }
      m.box(U(-.25), 3.4, r.zb - .12, 9, 1.6, .08, { color: C('#ffd23f'), em: 5 }); inner = { x: U(-.25), z: Vz(.88) - 2.3 };
    } else if (id === 'club') {
      for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) m.box(U(-.62 + i * .18), FL + .02, Vz(.2 + j * .09), r.iw * .16, .03, r.depth * .08, { color: C(pal[(i + j) % pal.length]), em: 1 });
      bx(U(0), r.zb - 2.6, 10, 2.2, 1.2, '#111'); m.box(U(0), FL + 1.25, r.zb - 2.7, 7, .05, 1.2, { color: C('#18d4ff'), em: 1 }); staff('dj', U(0), r.zb - 1.2, Math.PI);
      for (const s of [-1, 1]) { bx(U(s * .5), r.zb - 1.6, 1.6, 1.4, 3.4, '#15161a'); cy(U(s * .5), r.zb - 2.4, .5, .05, '#444', false, FL + 1.4, 5); }
      bx(U(.8), Vz(.55), 2, 14, 1.15, '#3b1f5e'); staff('shop', U(.8) + 1.7, Vz(.55), -Math.PI / 2, { top: 'tank', shirt: '#ff2e93' });
      for (let i = 0; i < 6; i++) { const L = P.randomLook(); dyn.people.push({ look: L, x: U(-.4 + (i % 3) * .3), z: Vz(.35 + Math.floor(i / 3) * .2), yaw: i * 1.1, pose: 'dance' }); }
      for (let k = 0; k < 6; k++) m.box(U(-.8 + k * .32), r.IH - .1, Vz(.45), 1, .1, 1, { color: C(pal[k]), em: 1 });
      inner = { x: U(.8) - 2.5, z: Vz(.55) };
    } else if (id === 'casino') {
      for (let k = 0; k < 8; k++) for (const s of [0, 1]) { const x = U(-.85 + k * .17), z = Vz(.15 + s * .12); bx(x, z, 1.2, 1.0, 2.0, '#2a2a30'); m.box(x, FL + 1.5, z - .52, .9, .7, .04, { color: C(pal[(k + s * 3) % pal.length]), em: 1 }); }
      for (let k = 0; k < 4; k++) { const x = U(-.6 + k * .4), z = Vz(.6); cy(x, z, 2, .95, '#0b6b3a', true); cy(x, z, 2.2, .08, '#5a3a1a', false, FL + .95); staff('dealer', x, z + 2.8, Math.PI, { gender: k % 2 ? 'f' : 'm' }); for (let q = 0; q < 3; q++) person(P.randomLook(), x - 1.5 + q * 1.5, z - 2.6, 0); }
      bx(U(.85), Vz(.85), 2, 8, 1.1, '#caa13a'); staff('suit', U(.85) + 1.7, Vz(.85), -Math.PI / 2);
      for (let k = 0; k < 3; k++) m.box(U(-.5 + k * .5), r.IH - .6, Vz(.5), .4, 1.2, .4, { color: C('#ffd23f'), em: 1 });
      inner = { x: U(.85) - 2.5, z: Vz(.85) };
    } else if (CC.Life && CC.Life.ids.has(id)) {
      inner = CC.Life.fill(id, r, { m, world, bx, cy, staff, U, Vz, chair, FL, pk, pal, dyn });
    } else if (id === 'warehouse') {
      for (let k = 0; k < 3; k++) { const x = U(-.7 + k * .5); for (let l = 0; l < 3; l++) bx(x, Vz(.45), 2.4, 14, .15, '#d1495b', false, FL + 1 + l * 1.8); for (const z of [.0, 1]) for (const q of [-1, 1]) bx(x + q * 1.1, Vz(.45) + (z - .5) * 14, .2, .2, 5.6, '#2e86ab', false);
        for (let l = 0; l < 3; l++) for (let q = 0; q < 6; q++) bx(x, Vz(.45) - 6 + q * 2.4, 1.8, 1.7, 1.2, pk(['#c68642', '#a9712f', '#8d5a24']), false, FL + 1.15 + l * 1.8); world.addBox(x - 1.2, Vz(.45) - 7, x + 1.2, Vz(.45) + 7, 5.6); }
      for (let k = 0; k < 6; k++) bx(U(.72), Vz(.2 + k * .1), 2.2, 2.2, 1.6, pk(['#c68642', '#a9712f']), true);
      bx(U(.7), r.zb - 3, 6, 2.2, 1.1, '#3a4048'); staff('mech', U(.7), r.zb - 5, 0, { shirt: '#e0a100' }); inner = { x: U(.7), z: r.zb - 5.8 };
    } else {
      const big = id === 'penthouse', lux = big ? 1.4 : 1;
      m.plane(r.xa + 1, r.zf + 1, r.xb - 1, r.zb - 1, FL + .02, { color: big ? [1.1, .9, .75] : [1.5, 1.35, 1.2], em: 5, layer: T.WOOD, uv: 3 });
      mod('bed', U(-.6), Vz(.82), 4.4 * lux, 6 * lux, 4.4 * lux / 1.65, 6 * lux / 2.1, 1.5, Math.PI, 1.1);
      mod('couch', U(.3), Vz(.55), 8 * lux, 2.4, 4 * lux, 2.4, 1.5, 0, 1.0); bx(U(.3), Vz(.2), 4, 1.2, .5, '#8a5d3b');
      bx(U(.3), Vz(.12), 4.6, .2, 2.4, '#111', false, FL + .8, 0, 5); m.box(U(.3), FL + 2.0, Vz(.12) - .12, 4.2, 2.0, .05, { color: C('#2a7bff'), em: 1 });
      bx(U(.85), Vz(.85), .8, 8, 1.1, '#e8e2d6'); bx(U(.85), Vz(.85), .9, 8.2, .08, '#555', false, FL + 1.1); bx(U(.55), r.zb - 1.2, 2.2, .9, 2.6, '#c9ced6', false);
      if (big) { for (let k = 0; k < 4; k++) m.box(U(-.9) + .05, FL + 3.5, Vz(.2 + k * .2), .1, 3.2, 3, { color: C('#7ec8ff'), em: 5 }); bx(U(.2), Vz(.9), 9, 1.4, 1.1, '#2a1b10'); }
      { const cx = r.xa + 2.2, cz = Vz(.34); world.addBox(cx - .8, cz - .7, cx + .8, cz + .7, 1.6); (world.hprops = world.hprops || []).push({ n: 'desk', x: cx, y: FL, z: cz, yaw: Math.PI / 2, s: 1.4 }); bx(cx + 1.7, cz, .8, .8, .5, '#1f2937', false); (world.computers = world.computers || []).push({ x: cx + 1.1, z: cz }); }
      { const kx = r.xb - 2.2, kz = Vz(.34); mod('counter', kx, kz, 1.6, 3.4, 1.74, 3.4, 1, Math.PI / 2, .9); m.box(kx - .2, FL + .93, kz - .7, .7, .05, .7, { color: C('#222'), em: 5 }); m.box(kx - .2, FL + .96, kz + .7, .6, .04, .6, { color: C('#ff7b00'), em: 1 }); (world.kitchens = world.kitchens || []).push({ x: kx - 1.8, z: kz }); }
      inner = { x: U(-.6) + 4.2 * lux / 2 + 1.8, z: Vz(.82) };
      if (id === 'safehouse') inner = { x: U(-.6) + 3.8, z: Vz(.82) };
    }
    dyn.inner = inner; world.dyn[id] = dyn; world.places[id].inner = inner;
  }
};
})();
