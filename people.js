/* CC.People — odam modellari: tana, kiyim, soch, animatsiya.
   Har bir "look" uchun mesh bir marta yig'iladi (vertex ranglar pishirilgan) va keshlanadi:
   upper (tana+bosh), aU/aF (qo'l: yelka/bilak), tH/sH (oyoq: son/boldir). Har odam ~9 draw call. */
'use strict';
(function () {
const C = CC.hex, TAU = Math.PI * 2, M = CC.M4;
const sh = (c, k) => c.map(v => Math.min(1, v * k));
const ring = (cx, y, cz, rx, rz, seg) => { const p = []; for (let i = 0; i < seg; i++) { const a = i / seg * TAU; p.push([cx + Math.cos(a) * rx, y, cz + Math.sin(a) * rz]); } return p; };
const lerp = (a, b, t) => a + (b - a) * t;

CC.People = {
  cache: new Map(), pool: null, R: null, gun: null,
  init(R) {
    this.R = R; this.cache.clear();
    const g = new CC.MeshBuilder(), d = [.07, .07, .08];
    g.box(0, -.36, .0, .045, .16, .06, { color: d }); g.box(0, -.46, .0, .035, .1, .035, { color: [.2, .2, .22] }); g.box(0, -.3, -.02, .03, .07, .05, { color: [.15, .15, .17] });
    this.gun = R.mesh(g); this.makePool();
  },
  look(o) { return Object.assign({ gender: 'm', build: 1, height: 1, skin: '#d9a57e', hair: '#16110d', hairStyle: 0, top: 'tee', shirt: '#c1121f', bottom: 'jeans', pants: '#1d4ed8', shoeType: 'sneakers', shoes: '#20232b', hat: 0, glasses: 0 }, o); },
  sig(L) { return [L.gender, L.build, (+L.height).toFixed(2), L.skin, L.hair, L.hairStyle, L.top, L.shirt, L.bottom, L.pants, L.shoeType, L.shoes, L.hat, L.glasses === true ? 1 : L.glasses | 0].join('|'); },
  makePool() {
    const r = CC.rng(4242), D = CC.DATA, pick = a => a[(r() * a.length) | 0], pool = [];
    const cloth = ['#20232b', '#f1f1f1', '#c1121f', '#1d4ed8', '#15803d', '#eab308', '#7e22ce', '#6b4a33', '#475569', '#ec4899', '#0ea5a4', '#f97316', '#94a3b8'];
    const pantsC = ['#20232b', '#1d4ed8', '#475569', '#6b4a33', '#334155', '#0f172a', '#a8a29e', '#1e3a8a'];
    const hairs = ['#16110d', '#2b1b12', '#4a2f1b', '#a9742f', '#e5cf8a', '#8c1c13', '#d8d8d8', '#111827'];
    for (let i = 0; i < 60; i++) {
      const f = r() < .45, kind = r();
      const L = { gender: f ? 'f' : 'm', build: pick([0, 1, 1, 1, 2]), height: .95 + r() * .1, skin: pick(D.skins), hair: pick(hairs), hairStyle: f ? pick([1, 1, 4, 6, 6, 0]) : pick([0, 0, 0, 2, 3, 5, 0]),
        shirt: pick(cloth), pants: pick(pantsC), shoes: pick(['#20232b', '#f1f1f1', '#6b4a33', '#c1121f', '#1d4ed8']), top: pick(['tee', 'tee', 'long', 'hoodie', 'tank', 'jacket']),
        bottom: pick(['jeans', 'jeans', 'chinos', 'shorts']), shoeType: pick(['sneakers', 'sneakers', 'boots', 'dress']), hat: r() < .15 ? pick([1, 3]) : 0, glasses: r() < .15 ? pick([1, 2]) : 0 };
      if (f && r() < .4) { L.bottom = 'skirt'; L.shoeType = pick(['heels', 'sneakers', 'boots']); }
      if (kind > .86) { L.top = 'suit'; L.bottom = 'suit'; L.shoeType = 'dress'; L.shirt = pick(['#20232b', '#334155', '#1f2937', '#475569']); L.pants = L.shirt; L.shoes = '#16110d'; }
      if (L.bottom === 'shorts' && L.top === 'jacket') L.top = 'tee';
      L.glb = CC.Chars.pick(f); if (kind > .86 && !f) L.glb = 'business';
      pool.push(this.look(L));
    }
    const sp = [{ gender: 'm', top: 'tank', shirt: '#e8e8e8', bottom: 'chinos', pants: '#3f5a2c', shoeType: 'boots', shoes: '#20232b', build: 2, hairStyle: 0, hair: '#2b1b12' },
      { gender: 'f', top: 'long', shirt: '#ec4899', bottom: 'jeans', pants: '#5b3f9a', shoeType: 'sneakers', shoes: '#f1f1f1', build: 0, hairStyle: 6, hair: '#3b2415' },
      { gender: 'f', top: 'tank', shirt: '#f4d9d0', bottom: 'shorts', pants: '#6a8fb8', shoeType: 'sneakers', shoes: '#f1f1f1', build: 0, hairStyle: 1, hair: '#e5cf8a', glasses: 2 }];
    for (let k = 0; k < 9; k++) pool.push(this.look(Object.assign({ skin: pick(D.skins), height: .97 + r() * .06, glb: CC.Chars.pick(sp[k % 3].gender === 'f') }, sp[k % 3])));
    this.pool = pool;
  },
  randomLook() { return this.pool[(Math.random() * this.pool.length) | 0]; },
  get(L) {
    const k = this.sig(L); let P = this.cache.get(k);
    if (P) { this.cache.delete(k); this.cache.set(k, P); return P; }
    P = this.build(L); this.cache.set(k, P);
    if (this.cache.size > 140) { const old = this.cache.keys().next().value, o = this.cache.get(old); for (const m of [o.upper, o.aU, o.aF, o.tH, o.sH]) this.R.free(m); this.cache.delete(old); }
    return P;
  },

  build(L) {
    const R = this.R, f = L.gender === 'f', bd = L.build | 0, gl = L.glasses === true ? 1 : L.glasses | 0;
    const sw = (f ? .86 : 1) * [.92, 1, 1.13][bd], hw = (f ? 1.1 : 1) * [.93, 1, 1.12][bd], ls = [.93, 1, 1.12][bd], belly = bd === 2 ? 1.1 : 1;
    const skin = C(L.skin), skinD = sh(skin, .78), shirt = C(L.shirt), pants = C(L.pants), shoe = C(L.shoes), hair = C(L.hair), dark = [.07, .07, .08];
    const top = L.top, bot = L.bottom, sty = L.shoeType;
    const tube = (b, secs, col, seg = 18) => b.loft(secs.map(s => ring(s.cx || 0, s.y, s.cz || 0, s.rx, s.rz, seg)), true, () => ({ color: col }), true);
    const ell = (b, cx, cy, cz, rx, ry, rz, col, seg = 18, n = 12) => {
      const rings = []; for (let i = 0; i <= n; i++) { const t = -Math.PI / 2 + i / n * Math.PI, rr = Math.max(.02, Math.cos(t)); rings.push(ring(cx, cy + Math.sin(t) * ry, cz, rx * rr, rz * rr, seg)); }
      b.loft(rings, true, () => ({ color: col }), true);
    };
    /* torso jadvali: y, rx, rz */
    const T = [[-.22, .16 * hw, .1], [-.06, .165 * hw, .105], [0, .175 * hw, .11], [.17, (f ? .125 : .15) * sw, .1], [.38, (f ? .16 : .18) * sw, f ? .125 : .115], [.54, .2 * sw, .1], [.62, .13 * sw, .08], [.68, .055, .055]];
    const rad = y => { for (let i = 0; i < T.length - 1; i++) if (y <= T[i + 1][0]) { const t = (y - T[i][0]) / (T[i + 1][0] - T[i][0]); return [lerp(T[i][1], T[i + 1][1], t), lerp(T[i][2], T[i + 1][2], t)]; } return [T[T.length - 1][1], T[T.length - 1][2]]; };
    const band = (y0, y1, k, n = 20) => { const o = []; for (let i = 0; i < n; i++) { const y = lerp(y0, y1, i / (n - 1)), [rx, rz] = rad(y), bl = y < .22 ? belly : 1; o.push({ y, rx: rx * k * bl, rz: rz * k * bl }); } return o; };
    const frontTri = (b, p0, p1, p2, col) => { const cz = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p1[1] - p0[1]) * (p2[0] - p0[0]); b.tri(...(cz >= 0 ? [p0, p1, p2] : [p0, p2, p1]), { color: col }); };

    /* ---------- tana + bosh ---------- */
    const U = new CC.MeshBuilder();
    tube(U, band(-.22, .66, .96, 22), skin);
    tube(U, [{ y: .6, rx: .05, rz: .05 }, { y: .72, rx: .046, rz: .05 }], skin, 8);
    const lc = top === 'suit' ? shirt.map(v => v * .95) : shirt;
    if (top === 'tee' || top === 'long' || top === 'tank') { tube(U, band(-.03, .62, 1.07), shirt); if (top !== 'tank') tube(U, [{ y: .6, rx: .075, rz: .075 }, { y: .68, rx: .068, rz: .07 }], shirt, 8); else tube(U, band(.5, .63, 1.0, 4), skin, 10); }
    if (top === 'hoodie') {
      tube(U, band(-.1, .62, 1.13), shirt); tube(U, [{ y: .62, rx: .1, rz: .095 }, { y: .72, rx: .09, rz: .09, cz: -.02 }, { y: .78, rx: .06, rz: .07, cz: -.05 }], shirt, 10);
      U.box(0, .05, .13, .22, .09, .03, { color: sh(shirt, .85) });
    }
    if (top === 'jacket') {
      tube(U, band(-.13, .63, 1.12), shirt); for (const s of [-1, 1]) U.box(s * .06, .68, .02, .06, .05, .09, { color: sh(shirt, 1.1) });
      U.box(0, .27, .125, .012, .8, .02, { color: [.75, .75, .78] }); U.box(-.1, .0, .13, .08, .06, .02, { color: sh(shirt, .8) }); U.box(.1, .0, .13, .08, .06, .02, { color: sh(shirt, .8) });
    }
    if (top === 'suit') {
      tube(U, band(-.2, .63, 1.1), lc); U.box(0, .38, .122, .09, .5, .012, { color: [.93, .93, .95] });
      frontTri(U, [.045, .6, .13], [.045, .13, .14], [.12, .5, .13], sh(lc, .8)); frontTri(U, [-.045, .6, .13], [-.12, .5, .13], [-.045, .13, .14], sh(lc, .8));
      U.box(0, .34, .129, .03, .42, .012, { color: [.6, .08, .12] }); for (const s of [-1, 1]) U.box(s * .06, .68, .0, .06, .04, .1, { color: sh(lc, .9) });
    }
    /* pastki kiyim (belbog' qismi) */
    if (bot === 'skirt') { tube(U, [{ y: .06, rx: rad(.05)[0] * 1.06, rz: rad(.05)[1] * 1.06 }, { y: -.1, rx: .22 * hw, rz: .16 }, { y: -.3, rx: .28 * hw, rz: .21 }], pants, 12); }
    else { tube(U, band(-.22, .04, 1.05, 4), pants); if (top !== 'suit') tube(U, band(.02, .06, 1.075, 2), [.1, .09, .08]); }
    /* bosh */
    const hy = .8;
    ell(U, 0, hy, .008, .092, .115, .104, skin, 14, 10);
    ell(U, 0, hy - .075, .05, .05, .04, .052, skin, 10, 5);
    for (const s of [-1, 1]) {
      ell(U, s * .036, hy + .018, .094, .015, .011, .01, [.96, .96, .96], 8, 4); ell(U, s * .036, hy + .018, .102, .008, .008, .006, f ? [.2, .35, .25] : [.12, .08, .06], 6, 3);
      U.box(s * .036, hy + .05, .097, .042, .008, .012, { color: sh(hair, .8) }); ell(U, s * .094, hy, -.002, .011, .024, .017, skinD, 6, 4);
      if (f) U.box(s * .036, hy + .034, .1, .036, .004, .008, [.05, .04, .04]);
    }
    ell(U, 0, hy - .02, .106, .012, .022, .02, skinD, 6, 4); U.box(0, hy - .06, .097, .038, .009, .014, { color: f ? [.72, .18, .25] : [.5, .22, .2] });
    /* soch */
    const hs = L.hairStyle | 0, hc = hair;
    if (hs === 0 || hs === 1 || hs === 4 || hs === 6) ell(U, 0, hy + .035, -.014, .103, .098, .112, hc, 14, 8);
    if (hs === 0) { for (const s of [-1, 1]) ell(U, s * .09, hy + .0, -.01, .016, .045, .06, hc, 6, 4); }
    if (hs === 1) { ell(U, 0, hy - .12, -.075, .1, .2, .05, hc, 12, 7); for (const s of [-1, 1]) ell(U, s * .088, hy - .06, -.02, .02, .11, .07, hc, 8, 5); }
    if (hs === 2) { for (let i = 0; i < 6; i++) U.box(0, hy + .12 + (i === 2 || i === 3 ? .015 : 0), .085 - i * .035, .03, .07, .035, { color: hc }); }
    if (hs === 4) { tube(U, [{ y: hy + .06, rx: .03, rz: .03, cz: -.1 }, { y: hy - .06, rx: .035, rz: .035, cz: -.16 }, { y: hy - .22, rx: .02, rz: .02, cz: -.15 }], hc, 8); }
    if (hs === 5) ell(U, 0, hy + .06, -.02, .15, .14, .15, hc, 14, 8);
    if (hs === 6) { ell(U, 0, hy - .055, -.065, .1, .1, .06, hc, 12, 6); for (const s of [-1, 1]) ell(U, s * .09, hy - .035, -.015, .022, .07, .08, hc, 8, 5); }
    /* bosh kiyim */
    const hat = L.hat | 0, hcol = shirt;
    if (hat === 1) { ell(U, 0, hy + .075, -.008, .106, .075, .115, hcol, 12, 6); U.box(0, hy + .058, .125, .15, .012, .1, { color: sh(hcol, .8) }); }
    if (hat === 2) { ell(U, 0, hy + .085, 0, .21, .012, .21, [.1, .09, .09], 16, 3); tube(U, [{ y: hy + .085, rx: .11, rz: .12 }, { y: hy + .15, rx: .095, rz: .105 }], [.12, .11, .11], 14); tube(U, [{ y: hy + .09, rx: .113, rz: .123 }, { y: hy + .105, rx: .113, rz: .123 }], [.5, .1, .12], 14); }
    if (hat === 3) { ell(U, 0, hy + .06, -.006, .107, .09, .118, hcol, 12, 7); tube(U, [{ y: hy + .03, rx: .108, rz: .12 }, { y: hy + .065, rx: .11, rz: .122 }], sh(hcol, .85), 12); }
    /* ko'zoynak */
    if (gl) for (const s of [-1, 1]) {
      if (gl === 2) { U.box(s * .042, hy + .016, .108, .056, .036, .01, { color: [.03, .03, .04] }); }
      else { const fc = [.08, .08, .09]; U.box(s * .042, hy + .034, .108, .056, .006, .008, { color: fc }); U.box(s * .042, hy - .002, .108, .056, .006, .008, { color: fc }); U.box(s * .015, hy + .016, .108, .006, .04, .008, { color: fc }); U.box(s * .07, hy + .016, .108, .006, .04, .008, { color: fc }); }
    }
    if (gl) U.box(0, hy + .02, .108, .02, .006, .008, { color: [.05, .05, .06] });

    /* ---------- qo'l ---------- */
    const ar = .05 * ls, AU = new CC.MeshBuilder(), AF = new CC.MeshBuilder();
    const longSl = top === 'long' || top === 'hoodie' || top === 'jacket' || top === 'suit', slCol = top === 'suit' ? lc : shirt;
    tube(AU, [{ y: .03, rx: ar * 1.2, rz: ar * 1.2 }, { y: 0, rx: ar * 1.15, rz: ar * 1.15 }, { y: -.15, rx: ar, rz: ar }, { y: -.3, rx: ar * .86, rz: ar * .86 }], skin, 8);
    if (top !== 'tank') ell(AU, 0, .0, 0, ar * 1.35, ar * 1.25, ar * 1.3, slCol, 8, 5);
    if (top !== 'tank') tube(AU, longSl ? [{ y: .0, rx: ar * 1.3, rz: ar * 1.3 }, { y: -.15, rx: ar * 1.2, rz: ar * 1.2 }, { y: -.3, rx: ar * 1.14, rz: ar * 1.14 }] : [{ y: .0, rx: ar * 1.3, rz: ar * 1.3 }, { y: -.07, rx: ar * 1.27, rz: ar * 1.27 }, { y: -.14, rx: ar * 1.2, rz: ar * 1.2 }], slCol, 8);
    tube(AF, [{ y: .01, rx: ar * .86, rz: ar * .86 }, { y: -.12, rx: ar * .78, rz: ar * .78 }, { y: -.27, rx: ar * .62, rz: ar * .62 }], skin, 8);
    if (longSl) tube(AF, [{ y: .015, rx: ar * 1.15, rz: ar * 1.15 }, { y: -.24, rx: ar * .98, rz: ar * .98 }], slCol, 8);
    if (top === 'suit') tube(AF, [{ y: -.23, rx: ar * .99, rz: ar * .99 }, { y: -.26, rx: ar * .99, rz: ar * .99 }], [.93, .93, .95], 8);
    ell(AF, 0, -.325, .008, .036 * ls, .062, .026 * ls, skin, 8, 5); ell(AF, .03 * ls, -.3, .015, .012, .032, .014, skin, 6, 3);
    /* ---------- oyoq ---------- */
    const lr = .088 * ls, TH = new CC.MeshBuilder(), SH = new CC.MeshBuilder();
    tube(TH, [{ y: .04, rx: lr * 1.05, rz: lr * 1.05 }, { y: -.1, rx: lr, rz: lr }, { y: -.3, rx: lr * .82, rz: lr * .82 }, { y: -.47, rx: lr * .7, rz: lr * .7 }], skin, 9);
    tube(SH, [{ y: .02, rx: lr * .72, rz: lr * .72 }, { y: -.1, rx: lr * .68, rz: lr * .72 }, { y: -.3, rx: lr * .5, rz: lr * .5 }, { y: -.44, rx: lr * .45, rz: lr * .45 }], skin, 9);
    const pc = pants;
    if (bot === 'jeans' || bot === 'chinos' || bot === 'suit') {
      const k = bot === 'jeans' ? 1.12 : 1.1;
      tube(TH, [{ y: .045, rx: lr * 1.08 * k, rz: lr * 1.08 * k }, { y: -.1, rx: lr * k, rz: lr * k }, { y: -.3, rx: lr * .86 * k, rz: lr * .86 * k }, { y: -.475, rx: lr * .78 * k, rz: lr * .78 * k }], pc, 9);
      tube(SH, [{ y: .02, rx: lr * .78 * k, rz: lr * .78 * k }, { y: -.15, rx: lr * .62 * k, rz: lr * .62 * k }, { y: -.42, rx: lr * .58 * k, rz: lr * .6 * k }], pc, 9);
    } else if (bot === 'shorts') tube(TH, [{ y: .045, rx: lr * 1.2, rz: lr * 1.2 }, { y: -.14, rx: lr * 1.1, rz: lr * 1.12 }, { y: -.27, rx: lr * 1.06, rz: lr * 1.08 }], pc, 9);
    /* poyabzal */
    const sc = shoe, sole = sty === 'sneakers' ? [.94, .94, .94] : [.06, .06, .07];
    if (sty === 'boots') tube(SH, [{ y: -.2, rx: lr * .72, rz: lr * .72 }, { y: -.44, rx: lr * .68, rz: lr * .7 }], sc, 9);
    if (sty === 'heels') { SH.box(0, -.465, .045, .06, .03, .16, { color: sc }); ell(SH, 0, -.475, .09, .036, .03, .06, sc, 8, 4); SH.box(0, -.495, -.03, .014, .06, .014, { color: sc }); }
    else {
      ell(SH, 0, -.47, .06, .043 * ls, .036, .1, sc, 10, 5);
      SH.box(0, -.495, .055, .09 * ls, .022, .22, { color: sole });
      if (sty === 'sneakers') ell(SH, 0, -.47, .13, .036, .026, .05, [.96, .96, .96], 8, 4);
    }
    return { upper: R.mesh(U), aU: R.mesh(AU), aF: R.mesh(AF), tH: R.mesh(TH), sH: R.mesh(SH), sx: .19 * sw + .02 * ls, hx: .085 * hw + .01, hipY: -.02 };
  },

  /* ---------- animatsiya ---------- */
  pose(s, t) {
    const mv = s.move || 0, ph = s.phase || 0;
    const A = mv < .3 ? 0 : Math.min(1.35, mv < 5 ? .75 * mv / 4.4 : .75 + (mv - 4.4) / 5 * .55);
    const o = { lean: A * .1, bob: Math.abs(Math.cos(ph)) * .035 * A, thL: Math.sin(ph) * A * .65, thR: -Math.sin(ph) * A * .65, knL: A ? Math.max(0, -Math.cos(ph)) * A * .85 + .05 * A : 0, knR: A ? Math.max(0, Math.cos(ph)) * A * .85 + .05 * A : 0, elL: -(.18 + A * .5), elR: -(.18 + A * .5), rl: .07, rr: .07, yawU: 0, gun: false };
    o.shL = -o.thL * 1.1; o.shR = -o.thR * 1.1;
    if (!A) { o.bob = Math.sin(t * 1.7) * .004; o.shL = o.shR = Math.sin(t * 1.3) * .03; o.elL = o.elR = -.16; }
    if (s.air) { o.thL = -.8; o.knL = .9; o.thR = -.15; o.knR = .5; o.shL = o.shR = -2.2; o.elL = o.elR = -.3; o.lean = .05; }
    if ((s.punch || 0) > 0) { const k = Math.sin(Math.min(1, s.punch / .35) * Math.PI); o.shR = -1.45 * k; o.elR = -.15 - .1 * k; o.yawU = -.25 * k; o.shL = -.5 * k; o.elL = -1.1 * k; }
    if (s.aim) { o.shR = -Math.PI / 2 + .04; o.elR = -.08; o.shL = -1.2; o.elL = -1.2; o.rr = -.02; o.rl = -.18; o.gun = true; o.yawU = -.2; }
    return o;
  },
  /* rend: root matritsa + pose */
  render(R, P, root, o, down) {
    const b = o.bob, hipY = .95 + b, M4 = CC.M4, up = M4.mul(root, M4.compose(0, hipY, 0, o.yawU, o.lean));
    R.draw(P.upper, up);
    for (const sd of [1, -1]) {
      const L = sd > 0, sh1 = L ? o.shL : o.shR, el = L ? o.elL : o.elR, roll = (L ? o.rl : o.rr) * sd;
      const am = M4.mul(up, M4.compose(sd * P.sx, .56, 0, 0, sh1, roll)); R.draw(P.aU, am);
      const fm = M4.mul(am, M4.compose(0, -.29, 0, 0, el)); R.draw(P.aF, fm);
      if (!L && o.gun) R.draw(this.gun, fm);
      const th = M4.mul(root, M4.compose(sd * P.hx, hipY - .02, 0, 0, L ? o.thL : o.thR)); R.draw(P.tH, th);
      R.draw(P.sH, M4.mul(th, M4.compose(0, -.46, 0, 0, L ? o.knL : o.knR)));
    }
  },
  t() { return CC.game ? CC.game.time : 0; },
  draw(R, L, s) {
    if (!L.glb) CC.Chars.assign(L);
    if (CC.Chars.draw(R, L, s)) return;
    const P = this.get(L), h = L.height || 1, down = Math.min(1, s.down || 0);
    const root = M4.compose(s.x, s.y + down * .2, s.z, s.yaw, -Math.PI / 2 * down, 0, h, h, h);
    const o = this.pose(down ? { move: 0 } : s, this.t() + (s.x * 7.3 + s.z * 3.1)); if (down) { o.shL = o.shR = .3; o.elL = o.elR = -.2; }
    this.render(R, P, root, o);
  },
  drawStatic(R, L, x, y, z, yaw, pose) {
    if (!L.glb) CC.Chars.assign(L);
    if (CC.Chars.drawStatic(R, L, x, y, z, yaw)) return;
    const P = this.get(L), h = L.height || 1, root = M4.compose(x, y, z, yaw, 0, 0, h, h, h), o = this.pose({ move: 0 }, pose === 'mannequin' ? 0 : this.t() + x * 5 + z * 3);
    if (pose === 'mannequin') { o.bob = 0; o.shL = o.shR = 0; o.elL = o.elR = -.12; o.rl = o.rr = .12; }
    this.render(R, P, root, o);
  },
  drawSeated(R, L, x, y, z, yaw, steer = 0, hs = 1) {
    if (!L.glb) CC.Chars.assign(L);
    if (CC.Chars.drawStatic(R, L, x, y - .85 * (L.height || 1) * hs, z, yaw, hs)) return;
    const P = this.get(L), h = (L.height || 1) * hs, root = M4.compose(x, y - .94 * h + .12 * h, z, yaw, 0, 0, h, h, h);
    const o = { lean: -.1, bob: 0, thL: -Math.PI / 2 + .12, thR: -Math.PI / 2 + .12, knL: 1.35, knR: 1.35, shL: -.95 - steer * .15, shR: -.95 + steer * .15, elL: -.95, elR: -.95, rl: .05, rr: .05, yawU: -steer * .18, gun: false };
    this.render(R, P, root, o);
  }
};
})();
