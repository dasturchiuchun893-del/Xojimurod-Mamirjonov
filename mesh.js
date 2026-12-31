/* Mesh quruvchi. Vertex: pos3 normal3 uv2 color3 layer1 emissive1 = 13 float. */
'use strict';
CC.MeshBuilder = class {
  constructor() { this.v = []; }
  vert(p, n, uv, c, layer, em) { this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], uv[0], uv[1], c[0], c[1], c[2], layer, em); }
  tri(a, b, c, o = {}) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; const n = [nx / l, ny / l, nz / l];
    const col = o.color || [1, 1, 1], layer = o.layer || 0, em = o.em || 0, s = o.uv || 4;
    const uvOf = p => Math.abs(n[1]) > .7 ? [p[0] / s, p[2] / s] : Math.abs(n[0]) > Math.abs(n[2]) ? [p[2] / s, -p[1] / s] : [p[0] / s, -p[1] / s];
    for (const p of [a, b, c]) this.vert(p, n, uvOf(p), col, layer, em);
  }
  /* soat miliga teskari (tashqaridan qaralganda) */
  quad(a, b, c, d, o) { this.tri(a, b, c, o); this.tri(a, c, d, o); }
  box(cx, cy, cz, sx, sy, sz, o = {}) {
    const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
    const top = o.top || o;
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], top);
    if (o.bottom !== false) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], o);
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], o);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], o);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], o);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], o);
    return this;
  }
  /* yassi to'rtburchak, tepaga qaragan */
  plane(x0, z0, x1, z1, y, o) { this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], o); return this; }
  cylinder(cx, cy, cz, r, h, seg, o = {}, axis = 'y') {
    const P = (a, t, rr = r) => { const u = Math.cos(a) * rr, w = Math.sin(a) * rr; return axis === 'y' ? [cx + u, cy + t, cz - w] : [cx + t, cy + u, cz + w]; };
    for (let i = 0; i < seg; i++) {
      const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2;
      this.quad(P(a, -h / 2), P(b, -h / 2), P(b, h / 2), P(a, h / 2), o);
      this.tri(P(0, h / 2, 0), P(a, h / 2), P(b, h / 2), o);
      this.tri(P(0, -h / 2, 0), P(b, -h / 2), P(a, -h / 2), o);
    }
    return this;
  }
  /* Silliq sirt: rings = bir xil nuqta sonli [x,y,z] halqalar; closed = halqa yopiqmi;
     opt(i,j) -> {color,em,layer} (ixtiyoriy); cap = uchlarini yopish. Normallar silliqlanadi. */
  loft(rings, closed, opt, cap) {
    const S = rings.length, n = rings[0].length, segs = closed ? n : n - 1, V = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cen = rings.map(r => { const c = [0, 0, 0]; for (const p of r) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; } return c.map(v => v / n); });
    const N = rings.map(r => r.map(() => [0, 0, 0])), quads = [];
    for (let i = 0; i < S - 1; i++) for (let j = 0; j < segs; j++) {
      const j1 = (j + 1) % n, a = rings[i][j], b = rings[i][j1], c = rings[i + 1][j1], d = rings[i + 1][j];
      const u = V(c, a), w = V(d, b); let f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const mid = [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4, (a[2] + b[2] + c[2] + d[2]) / 4], cc = [(cen[i][0] + cen[i + 1][0]) / 2, (cen[i][1] + cen[i + 1][1]) / 2, (cen[i][2] + cen[i + 1][2]) / 2];
      const o = V(mid, cc); let flip = f[0] * o[0] + f[1] * o[1] + f[2] * o[2] < 0; if (flip) f = f.map(v => -v);
      for (const [ii, jj] of [[i, j], [i, j1], [i + 1, j1], [i + 1, j]]) { const t = N[ii][jj]; t[0] += f[0]; t[1] += f[1]; t[2] += f[2]; }
      quads.push([i, j, j1, flip]);
    }
    const nn = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    for (const [i, j, j1, flip] of quads) {
      const o = (opt && opt(i, j)) || {}, col = o.color || [1, 1, 1], layer = o.layer || 0, em = o.em || 0;
      if (o.skip) continue;
      const P = [rings[i][j], rings[i][j1], rings[i + 1][j1], rings[i + 1][j]], Q = [N[i][j], N[i][j1], N[i + 1][j1], N[i + 1][j]].map(nn);
      for (const k of flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) this.vert(P[k], Q[k], [0, 0], col, layer, em);
    }
    if (cap) for (const [i, k] of [[0, 1], [S - 1, S - 2]]) {
      const r = rings[i], c = cen[i], d = nn(V(cen[i], cen[k])), o = (opt && opt(i, -1)) || {};
      for (let j = 0; j < (closed ? n : n - 1); j++) {
        const a = r[j], b2 = r[(j + 1) % n], u = V(a, c), w = V(b2, c), cr = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
        for (const p of (cr[0] * d[0] + cr[1] * d[1] + cr[2] * d[2] > 0) ? [c, a, b2] : [c, b2, a]) this.vert(p, d, [0, 0], o.color || [1, 1, 1], o.layer || 0, o.em || 0);
      }
    }
    return this;
  }
  /* past poligonli shar */
  blob(cx, cy, cz, rx, ry, rz, o, seg = 8, rings = 5) {
    const P = (i, j) => { const a = i / seg * Math.PI * 2, b = j / rings * Math.PI - Math.PI / 2; return [cx + Math.cos(a) * Math.cos(b) * rx, cy + Math.sin(b) * ry, cz - Math.sin(a) * Math.cos(b) * rz]; };
    for (let i = 0; i < seg; i++) for (let j = 0; j < rings; j++) {
      if (j > 0) this.tri(P(i, j), P(i + 1, j), P(i + 1, j + 1), o);
      if (j < rings - 1) this.tri(P(i, j), P(i + 1, j + 1), P(i, j + 1), o);
    }
    return this;
  }
  /* yon profil [z,y] nuqtalarini (soat miliga teskari, z o'ngga) x bo'yicha cho'zish */
  extrude(profile, w, o, wTop) {
    const ys = profile.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
    const hw = y => (wTop == null ? w : CC.lerp(w, wTop, (y - lo) / (hi - lo || 1))) / 2;
    const L = p => [hw(p[1]), p[1], p[0]], R = p => [-hw(p[1]), p[1], p[0]];
    for (let i = 0; i < profile.length; i++) { const a = profile[i], b = profile[(i + 1) % profile.length]; this.quad(L(a), L(b), R(b), R(a), o); }
    for (let i = 1; i < profile.length - 1; i++) { this.tri(L(profile[0]), L(profile[i + 1]), L(profile[i]), o); this.tri(R(profile[0]), R(profile[i]), R(profile[i + 1]), o); }
    return this;
  }
};
