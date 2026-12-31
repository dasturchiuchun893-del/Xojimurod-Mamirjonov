/* CC.Chars — haqiqiy (Quaternius, CC0) 3D qahramon modellari. Animatsiya oldindan "pishirilgan" kadrlar: 0 = tik turish, 1..8 = yurish. */
'use strict';
(function () {
const M4 = CC.M4, M = {}, M2 = {}, vcache = {};
const b64 = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
async function inflate(u8) {
  const rs = new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw')));
  return new Uint8Array(await rs.arrayBuffer());
}
CC.Chars = {
  names: { f: ['woman1', 'woman2'], m: ['worker', 'farmer', 'business', 'punk', 'man', 'adventurer'] },
  ready(n) { return !!(M[n] && M[n].frames); },
  async build(R, d, em) {
    const gl = R.gl, raw = await inflate(b64(d.b)), V = d.v, F = d.f, T = d.t;
    let o = 0; const idx = new Uint16Array(raw.buffer.slice(raw.byteOffset + o, raw.byteOffset + o + T * 6)); o += T * 6;
    const col = raw.subarray(o, o + V * 3); o += V * 3; const nor = new Int8Array(raw.buffer.slice(raw.byteOffset + o, raw.byteOffset + o + V * 3)); o += V * 3;
    const q = new Uint16Array(raw.buffer.slice(raw.byteOffset + o, raw.byteOffset + o + F * V * 3 * 2));
    const ibo = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    const frames = [];
    for (let f = 0; f < F; f++) {
      const a = new Float32Array(V * 13); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y1 = 0;
      for (let i = 0; i < V; i++) {
        const k = (f * V + i) * 3, p = i * 13, x = d.mn[0] + q[k] / 65535 * d.rng[0], y = d.mn[1] + q[k + 1] / 65535 * d.rng[1], z = d.mn[2] + q[k + 2] / 65535 * d.rng[2];
        a[p] = x; a[p + 1] = y; a[p + 2] = z; a[p + 3] = nor[i * 3] / 127; a[p + 4] = nor[i * 3 + 1] / 127; a[p + 5] = nor[i * 3 + 2] / 127;
        a[p + 8] = col[i * 3] / 255; a[p + 9] = col[i * 3 + 1] / 255; a[p + 10] = col[i * 3 + 2] / 255; a[p + 12] = em || 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; if (y > y1) y1 = y;
      }
      frames.push(R.meshIdx(a, ibo, idx.length, { cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, cy: y1 / 2, r: Math.hypot(x1 - x0, z1 - z0, y1) / 2 }));
    }
    return frames;
  },
  async init(R) {
    if (typeof DecompressionStream === 'undefined') return;
    for (const name of Object.keys(CC.MODELS || {})) { try { const fr = await this.build(R, CC.MODELS[name]); M[name] = { frames: fr, n: fr.length - 1 }; } catch (e) { console.warn('model', name, e); } }
    const EM = { paint: 3, glass: 4, lights: 1, red: 1, blue: 1, trim: 0 };
    const ALL2 = Object.assign({}, CC.MODELS2 || {}, CC.MODELS3 || {});
    for (const name of Object.keys(ALL2)) {
      try {
        const d = ALL2[name];
        if (d.parts) { const e = { parts: {}, h: d.h, w: d.w }; for (const k in d.parts) e.parts[k] = (await this.build(R, d.parts[k], EM[k]))[0]; M2[name] = e; }
        else { const fr = await this.build(R, d); M2[name] = { frames: fr, walk: d.walk, gallop: d.gallop }; }
      } catch (e) { console.warn('model2', name, e); }
    }
  },
  drawProp(R, n, x, y, z, yaw, sc = 1) { const m = M2[n]; if (!m || !m.parts) return false; const a = Array.isArray(sc) ? sc : [sc, sc, sc]; R.draw(m.parts.trim, M4.compose(x, y, z, yaw, 0, 0, a[0], a[1], a[2]), null, 0, 1, true); return true; },
  hasModel(n) { return !!M2[n]; },
  /* hayvon: skinned (idle/walk/gallop) yoki statik (lug'at bilan) */
  drawAnimal(R, name, x, y, z, yaw, speed, t, scale = 1, dead = 0) {
    const m = M2[name]; if (!m) return false; let fr, pitch = 0, bob = 0;
    if (m.parts) { fr = m.parts.trim; if (speed > 0.3 && !dead) { bob = Math.abs(Math.sin(t * 9)) * .05 * scale; pitch = Math.sin(t * 9) * .04; } R.draw(fr, M4.compose(x, y + bob + (dead ? .25 * scale : 0), z, yaw, pitch, dead ? Math.PI / 2 * .93 : 0, scale, scale, scale), null, 0, 1, true); return true; }
    if (m.frames && m.frames.length > 1) {
      if (speed > 0.3 && !dead) { const g = speed > 5.5 && m.gallop; const n = g ? m.gallop : m.walk, c = (t * (g ? 2.4 : 1.5 + speed * .12)) % 1; fr = m.frames[(g ? 1 + m.walk : 1) + Math.floor(c * n) % n]; } else fr = m.frames[0];
    } else if (m.frames) fr = m.frames[0]; else return false;
    if (!m.frames) return false;
    if (speed > 0.3 && !dead && m.frames.length === 1) { bob = Math.abs(Math.sin(t * 9)) * .05 * scale; pitch = Math.sin(t * 9) * .04; }
    R.draw(fr, M4.compose(x, y + bob + (dead ? .25 * scale : 0), z, yaw, pitch, dead ? Math.PI / 2 * .93 : 0, scale, scale, scale), null, 0, 1, true); return true;
  },
  /* mashina modeli (CC.Cars.meshes o'rniga) */
  vehicle(R, type) {
    if (vcache[type]) return vcache[type]; const m = M2[type]; if (!m || !m.parts) return null;
    const E = new CC.MeshBuilder(), e = R.mesh(E), P = m.parts, spec = CC.DATA.vehicles[type] || { len: 4.5, wid: 2 }, h = m.h, w = m.w;
    const o = { paint: P.paint || e, trim: P.trim || e, lights: P.lights || e, glass: P.glass || e, inter: e, steer: e, wheel: e, spoiler: e, red: P.red || e, blue: P.blue || e, wz: 0, wx: 0, wy: 0, wheelPos: [0, 0, 0], seat: [w * .2, h * .38, spec.len * .02], roof: h };
    if (type === 'moto') o.seat = [0, h * .55, -spec.len * .06];
    o.neon = R.mesh(new CC.MeshBuilder().plane(-w / 2 - .25, -spec.len / 2, w / 2 + .25, spec.len / 2, .06, { em: 1 }));
    return vcache[type] = o;
  },
  assign(L) { const k = CC.People.sig(L); let h = 0; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; const a = L.gender === 'f' ? this.names.f : this.names.m; L.glb = a[h % a.length]; },
  pick(f) { const a = (f ? this.names.f : this.names.m).filter(n => M[n] || !Object.keys(M).length); return CC.pick(f ? this.names.f : this.names.m); },
  /* kadrni tanlash: move > 0 bo'lsa yurish sikli */
  frame(m, move, t) { if (!move || move < .12) return 0; const c = (t * (1.1 + Math.min(move, 2) * .9)) % 1; return 1 + Math.floor(c * m.n) % m.n; },
  draw(R, L, s) {
    const m = M[L.glb]; if (!m) return false; const h = L.height || 1, down = Math.min(1, s.down || 0);
    const fr = m.frames[this.frame(m, down ? 0 : s.move, CC.People.t() + (s.x * .7 + s.z * .3))];
    R.draw(fr, M4.compose(s.x, s.y + down * .2, s.z, s.yaw, -Math.PI / 2 * down, 0, h, h, h), null, 0, 1, true); return true;
  },
  drawStatic(R, L, x, y, z, yaw, hs = 1) { const m = M[L.glb]; if (!m) return false; const h = (L.height || 1) * hs; R.draw(m.frames[0], M4.compose(x, y, z, yaw, 0, 0, h, h, h), null, 0, 1, true); return true; }
};
})();
