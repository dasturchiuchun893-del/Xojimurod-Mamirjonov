/* Kompyuter: ichida mini o'yinlar — Horror (Qorong'u uy), Ilon, Mini Block World. */
'use strict';
(function () {
const W = 800, H = 500;
const rr = (a, b) => a + Math.random() * (b - a);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('cc_' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('cc_' + k, JSON.stringify(v)); } catch (e) { } } };

/* =============== HORROR (raycaster) =============== */
function Horror() {
  const N = 21, map = [], cells = [];
  for (let y = 0; y < N; y++) { map.push(new Array(N).fill(1)); }
  const carve = (cx, cy) => { map[cy][cx] = 0; const dirs = [[2, 0], [-2, 0], [0, 2], [0, -2]].sort(() => Math.random() - .5); for (const [dx, dy] of dirs) { const nx = cx + dx, ny = cy + dy; if (nx > 0 && ny > 0 && nx < N - 1 && ny < N - 1 && map[ny][nx]) { map[cy + dy / 2][cx + dx / 2] = 0; carve(nx, ny); } } };
  carve(1, 1);
  for (let i = 0; i < 14; i++) { const x = 1 + ((Math.random() * (N - 2)) | 0), y = 1 + ((Math.random() * (N - 2)) | 0); if (map[y][x] && x > 0 && y > 0 && x < N - 1 && y < N - 1 && ((map[y][x - 1] === 0 && map[y][x + 1] === 0) !== (map[y - 1][x] === 0 && map[y + 1][x] === 0))) map[y][x] = 0; }
  for (let y = 1; y < N; y += 2) for (let x = 1; x < N; x += 2) cells.push([x, y]);
  const far = cells.filter(([x, y]) => Math.hypot(x - 1, y - 1) > 7).sort(() => Math.random() - .5);
  const S = { px: 1.5, py: 1.5, a: 0, keys: [], got: 0, total: 5, mon: { x: far[6][0] + .5, y: far[6][1] + .5, t: 0, path: [] }, stamina: 1, over: 0, win: false, t: 0, flash: 0, bob: 0, msg: 'Beshta kalitni toping va chiqishni oching. Granny eshitadi...' };
  for (let i = 0; i < 5; i++) S.keys.push({ x: far[i][0] + .5, y: far[i][1] + .5, on: true });
  const exit = { x: N - 1.5, y: N - 1.5 };
  const keys = {}, spr = {};
  const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  spr.mon = mk(64, 128, (c, w, h) => { c.fillStyle = '#2a2a33'; c.beginPath(); c.moveTo(14, 128); c.lineTo(20, 52); c.lineTo(44, 52); c.lineTo(50, 128); c.fill(); c.fillStyle = '#d9d2c3'; c.beginPath(); c.arc(32, 36, 17, 0, 7); c.fill(); c.fillStyle = '#c9c9d4'; c.beginPath(); c.arc(32, 26, 18, Math.PI, 0); c.fill(); c.fillRect(14, 26, 36, 14); c.fillStyle = '#d9d2c3'; c.fillRect(20, 30, 24, 20); c.fillStyle = '#d00'; c.fillRect(24, 36, 5, 4); c.fillRect(36, 36, 5, 4); c.fillStyle = '#400'; c.fillRect(26, 46, 12, 3); c.fillStyle = '#3a3a44'; c.fillRect(8, 58, 8, 40); c.fillRect(48, 58, 8, 40); c.fillStyle = '#aaa'; c.fillRect(2, 92, 10, 3); c.fillStyle = '#8a8a99'; c.fillRect(0, 88, 6, 12); });
  spr.key = mk(32, 32, (c) => { c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(11, 11, 7, 0, 7); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(11, 11, 3, 0, 7); c.fill(); c.fillStyle = '#ffd23f'; c.fillRect(16, 9, 14, 4); c.fillRect(24, 13, 3, 6); c.fillRect(28, 13, 3, 4); });
  spr.door = mk(64, 128, (c) => { c.fillStyle = '#1b3b1d'; c.fillRect(8, 8, 48, 120); c.fillStyle = '#2f7d32'; c.fillRect(12, 12, 40, 116); c.fillStyle = '#0a0'; c.fillRect(16, 16, 32, 8); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(44, 70, 3, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 10px sans-serif'; c.fillText('CHIQISH', 14, 20); });
  const solid = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y); return ix < 0 || iy < 0 || ix >= N || iy >= N || map[iy][ix] === 1; };
  const bfs = (sx, sy, tx, ty) => { const q = [[sx, sy]], prev = new Map([[sy * N + sx, -1]]); while (q.length) { const [x, y] = q.shift(); if (x === tx && y === ty) break; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N || map[ny][nx] || prev.has(ny * N + nx)) continue; prev.set(ny * N + nx, y * N + x); q.push([nx, ny]); } } const path = []; let c = ty * N + tx; if (!prev.has(c)) return path; while (c !== -1 && c !== sy * N + sx) { path.push([c % N, (c / N) | 0]); c = prev.get(c); } return path.reverse(); };
  const zb = new Array(W / 2).fill(0);
  let mdx = 0;
  const api = {
    help: 'W/S — yurish, A/D — yon, ←/→ yoki sichqoncha — burilish, Shift — yugurish. Kalitlarni yig‘ing. Granny sizni ovlaydi!',
    update(dt) {
      if (S.over > 0) { S.over += dt; if (keys.KeyR || keys.Enter) { api.reset(); } return; }
      if (S.win) return;
      S.t += dt; S.flash = Math.max(0, S.flash - dt);
      S.a += ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * 2.2 * dt + mdx * .0028; mdx = 0;
      const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), run = (keys.ShiftLeft || keys.ShiftRight) && S.stamina > .02 && (f || s);
      S.stamina = CC.clamp(S.stamina + (run ? -.28 : .12) * dt, 0, 1); const sp = (run ? 3.7 : 2.3) * dt, ca = Math.cos(S.a), sa = Math.sin(S.a);
      let vx = (ca * f - sa * s) * sp, vy = (sa * f + ca * s) * sp; const r = .22;
      if (!solid(S.px + vx + Math.sign(vx) * r, S.py)) S.px += vx; if (!solid(S.px, S.py + vy + Math.sign(vy) * r)) S.py += vy; if (f || s) S.bob += dt * (run ? 11 : 7);
      for (const k of S.keys) if (k.on && Math.hypot(k.x - S.px, k.y - S.py) < .6) { k.on = false; S.got++; S.msg = `Kalit: ${S.got}/${S.total}`; S.flash = .3; S.mon.t = 0; }
      if (S.got >= S.total && Math.hypot(exit.x - S.px, exit.y - S.py) < .8) { S.win = true; S.msg = 'Siz qochdingiz! 🎉  (Esc — chiqish)'; }
      /* Granny */
      const m = S.mon; m.t -= dt; if (m.t <= 0) { m.t = .35; const p = bfs(Math.floor(m.x), Math.floor(m.y), Math.floor(S.px), Math.floor(S.py)); m.path = p; }
      const sp2 = (1.55 + S.got * .3) * dt; let tx = S.px, ty = S.py; if (m.path.length) { tx = m.path[0][0] + .5; ty = m.path[0][1] + .5; if (Math.hypot(tx - m.x, ty - m.y) < .15) m.path.shift(); }
      const dx = tx - m.x, dy = ty - m.y, dl = Math.hypot(dx, dy) || 1; m.x += dx / dl * sp2; m.y += dy / dl * sp2;
      const dm = Math.hypot(m.x - S.px, m.y - S.py); if (dm < .6) { S.over = .001; S.flash = 1; S.msg = 'Granny sizni tutdi! R — qayta boshlash'; }
      api.near = dm;
    },
    reset() { Object.assign(S, { px: 1.5, py: 1.5, a: 0, got: 0, stamina: 1, over: 0, win: false, t: 0, flash: 0 }); for (const k of S.keys) k.on = true; S.mon.x = far[6][0] + .5; S.mon.y = far[6][1] + .5; S.mon.path = []; S.msg = 'Yana urinib ko‘ring!'; },
    draw(c) {
      const hz = H / 2, fov = 1.05, dm = S.mon, bobY = Math.sin(S.bob) * 4;
      const g1 = c.createLinearGradient(0, 0, 0, hz); g1.addColorStop(0, '#000'); g1.addColorStop(1, '#0b0a12'); c.fillStyle = g1; c.fillRect(0, 0, W, hz);
      const g2 = c.createLinearGradient(0, hz, 0, H); g2.addColorStop(0, '#0a0907'); g2.addColorStop(1, '#1a1511'); c.fillStyle = g2; c.fillRect(0, hz, W, hz);
      const flick = 1 - (api.near < 4 ? (Math.sin(S.t * 40) > .3 ? .35 : 0) * (1 - api.near / 4) : 0), view = 9.5 * flick;
      for (let i = 0; i < W / 2; i++) {
        const ang = S.a + (i / (W / 2) - .5) * fov, rx = Math.cos(ang), ry = Math.sin(ang); let mx = Math.floor(S.px), my = Math.floor(S.py);
        const dx = Math.abs(1 / (rx || 1e-6)), dy = Math.abs(1 / (ry || 1e-6)); let sx, sy, sdx, sdy;
        if (rx < 0) { sx = -1; sdx = (S.px - mx) * dx; } else { sx = 1; sdx = (mx + 1 - S.px) * dx; } if (ry < 0) { sy = -1; sdy = (S.py - my) * dy; } else { sy = 1; sdy = (my + 1 - S.py) * dy; }
        let side = 0, hit = 0, n = 0; while (!hit && n++ < 60) { if (sdx < sdy) { sdx += dx; mx += sx; side = 0; } else { sdy += dy; my += sy; side = 1; } if (mx < 0 || my < 0 || mx >= N || my >= N || map[my][mx]) hit = 1; }
        let dist = side ? sdy - dy : sdx - dx; const wx = side ? S.px + rx * dist : S.py + ry * dist, tex = wx - Math.floor(wx); dist = Math.max(.05, dist * Math.cos(ang - S.a)); zb[i] = dist;
        const h = H / dist * .9, top = hz - h / 2 + bobY, br = Math.max(0, 1 - dist / view) * (side ? .75 : 1); const brick = (Math.floor(tex * 6) + Math.floor((top < 0 ? 0 : 0))) % 2 ? 1 : .82, row = Math.abs(Math.sin(tex * 18)) > .94 ? .55 : 1;
        c.fillStyle = `rgb(${(110 * br * brick * row) | 0},${(78 * br * brick * row) | 0},${(66 * br * row) | 0})`; c.fillRect(i * 2, top, 2, h);
      }
      const sprites = [{ x: exit.x, y: exit.y, img: spr.door, s: 1, h: 1 }, { x: dm.x, y: dm.y, img: spr.mon, s: 1, h: 1.05 }]; for (const k of S.keys) if (k.on) sprites.push({ x: k.x, y: k.y, img: spr.key, s: .35, h: .25, f: 1 });
      sprites.sort((a, b) => Math.hypot(b.x - S.px, b.y - S.py) - Math.hypot(a.x - S.px, a.y - S.py));
      for (const sp of sprites) {
        const dx = sp.x - S.px, dy = sp.y - S.py; let ang = Math.atan2(dy, dx) - S.a; while (ang > Math.PI) ang -= 6.2832; while (ang < -Math.PI) ang += 6.2832; if (Math.abs(ang) > fov * .75) continue;
        const dist = Math.hypot(dx, dy) * Math.cos(ang); if (dist < .2) continue; const sz = H / dist * .9 * sp.s * sp.h, sx0 = (ang / fov + .5) * W, sy0 = hz - sz / 2 + bobY + (sp.f ? sz * (1.2 + Math.sin(S.t * 3) * .1) : sz * (sp.s === 1 ? 0 : 0)), w = sz * sp.img.width / sp.img.height, br = Math.max(.12, 1 - dist / view);
        c.globalAlpha = 1; for (let col = 0; col < w; col += 2) { const sxp = sx0 - w / 2 + col, zi = Math.floor(sxp / 2); if (zi < 0 || zi >= W / 2 || zb[zi] < dist) continue; c.drawImage(sp.img, (col / w) * sp.img.width, 0, 1.2, sp.img.height, sxp, sy0, 2, sz); }
        c.fillStyle = `rgba(0,0,0,${1 - br})`; c.fillRect(Math.max(0, sx0 - w / 2), sy0, w, sz);
      }
      const v = c.createRadialGradient(W / 2, H / 2, 90, W / 2, H / 2, 470); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.92)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
      if (api.near < 5 && !S.over) { c.fillStyle = `rgba(150,0,0,${(1 - api.near / 5) * .35})`; c.fillRect(0, 0, W, H); }
      if (S.flash > 0) { c.fillStyle = `rgba(${S.over ? '200,0,0' : '255,255,200'},${S.flash * .5})`; c.fillRect(0, 0, W, H); }
      c.fillStyle = '#fff'; c.font = '16px sans-serif'; c.fillText(`🗝 ${S.got}/${S.total}`, 14, 26); c.fillStyle = '#333'; c.fillRect(14, 36, 100, 8); c.fillStyle = '#4cf'; c.fillRect(14, 36, 100 * S.stamina, 8);
      c.fillStyle = '#ccc'; c.font = '14px sans-serif'; c.fillText(S.msg, 14, H - 16);
      if (S.over > 0) { c.fillStyle = `rgba(0,0,0,${Math.min(.85, S.over)})`; c.fillRect(0, 0, W, H); c.fillStyle = '#d00'; c.font = 'bold 44px serif'; c.textAlign = 'center'; c.fillText('SIZ TUTILDINGIZ', W / 2, H / 2); c.font = '18px sans-serif'; c.fillStyle = '#ccc'; c.fillText('R yoki Enter — qayta boshlash', W / 2, H / 2 + 36); c.textAlign = 'left'; }
      if (S.win) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 0, W, H); c.fillStyle = '#4f4'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.fillText('QOCHDINGIZ! 🎉', W / 2, H / 2); c.textAlign = 'left'; }
    },
    key(code, d) { keys[code] = d; }, mouse(dx) { mdx += dx; }, near: 99
  };
  return api;
}

/* =============== ILON =============== */
function Snake() {
  const C = 25, cols = W / C, rows = H / C; let sn, dir, nd, food, score, acc, dead, best = store.get('snake', 0);
  const api = {
    help: 'Strelkalar yoki WASD. Mevani yeng, devor va o‘zingizga tegmang.',
    reset() { sn = [[10, 10], [9, 10], [8, 10]]; dir = nd = [1, 0]; score = 0; acc = 0; dead = false; api.place(); }, place() { do { food = [(Math.random() * cols) | 0, (Math.random() * rows) | 0]; } while (sn.some(s => s[0] === food[0] && s[1] === food[1])); },
    update(dt) { if (dead) return; acc += dt; const step = Math.max(.05, .13 - score * .002); while (acc > step) { acc -= step; dir = nd; const h = [sn[0][0] + dir[0], sn[0][1] + dir[1]]; if (h[0] < 0 || h[1] < 0 || h[0] >= cols || h[1] >= rows || sn.some(s => s[0] === h[0] && s[1] === h[1])) { dead = true; if (score > best) { best = score; store.set('snake', best); } return; } sn.unshift(h); if (h[0] === food[0] && h[1] === food[1]) { score++; api.place(); } else sn.pop(); } },
    draw(c) { c.fillStyle = '#0b1a10'; c.fillRect(0, 0, W, H); c.fillStyle = '#0f2616'; for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) if ((x + y) % 2) c.fillRect(x * C, y * C, C, C); c.fillStyle = '#ff4d4d'; c.beginPath(); c.arc(food[0] * C + C / 2, food[1] * C + C / 2, C * .38, 0, 7); c.fill(); sn.forEach((s, i) => { c.fillStyle = i ? '#3ddc6a' : '#8dff9f'; c.fillRect(s[0] * C + 1, s[1] * C + 1, C - 2, C - 2); }); c.fillStyle = '#fff'; c.font = '18px sans-serif'; c.fillText(`Ball: ${score}   Rekord: ${best}`, 12, 24); if (dead) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = 'bold 36px sans-serif'; c.textAlign = 'center'; c.fillText('O‘yin tugadi', W / 2, H / 2); c.font = '18px sans-serif'; c.fillText('R — qayta boshlash', W / 2, H / 2 + 34); c.textAlign = 'left'; } },
    key(code, d) { if (!d) return; const m = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }[code]; if (m && !(m[0] === -dir[0] && m[1] === -dir[1])) nd = m; if (code === 'KeyR') api.reset(); }
  };
  api.reset(); return api;
}

/* =============== MINI BLOCK WORLD =============== */
function Blocks() {
  const C = 16, GW = 50, GH = 31, T = ['', '#5aa64a', '#8a5a34', '#7d7d82', '#9c7a4a', '#2f8a3a', '#e3d28a', '#b5472f', '#8fd0ff'], NM = ['', 'O‘t', 'Tuproq', 'Tosh', 'Yog‘och', 'Barg', 'Qum', 'G‘isht', 'Shisha'];
  const g = []; for (let x = 0; x < GW; x++) { g.push(new Array(GH).fill(0)); const h = Math.floor(GH * .55 + Math.sin(x * .27) * 2.5 + Math.sin(x * .09 + 1) * 3); for (let y = h; y < GH; y++) g[x][y] = y === h ? 1 : y < h + 4 ? 2 : 3; }
  for (let t = 0; t < 6; t++) { const x = 4 + ((Math.random() * (GW - 8)) | 0); let y = 0; while (y < GH && !g[x][y]) y++; for (let k = 1; k <= 4; k++) g[x][y - k] = 4; for (let dx = -2; dx <= 2; dx++) for (let dy = -3; dy <= -1; dy++) if (!g[x + dx][y - 4 + dy]) g[x + dx][y - 4 + dy] = 5; }
  const P = { x: GW * C / 2, y: 40, vx: 0, vy: 0, on: false }, keys = {}; let sel = 1, mx = 0, my = 0, md = 0, time = 0;
  const cell = (x, y) => (x < 0 || x >= GW || y < 0 ? 3 : y >= GH ? 3 : g[x][y]);
  const hit = (x, y, w, h) => { for (let cx = Math.floor(x / C); cx <= Math.floor((x + w) / C); cx++) for (let cy = Math.floor(y / C); cy <= Math.floor((y + h) / C); cy++) if (cell(cx, cy)) return true; return false; };
  const api = {
    help: 'A/D — yurish, Space — sakrash. Sichqoncha: chap — qo‘yish, o‘ng — buzish. 1–8 — blok tanlash.',
    update(dt) { time += dt; const mv = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0); P.vx = mv * 120; if ((keys.Space || keys.KeyW || keys.ArrowUp) && P.on) { P.vy = -270; P.on = false; } P.vy = Math.min(600, P.vy + 760 * dt);
      let nx = P.x + P.vx * dt; if (!hit(nx, P.y, 11, 27)) P.x = nx; let ny = P.y + P.vy * dt; if (!hit(P.x, ny, 11, 27)) { P.y = ny; P.on = false; } else { if (P.vy > 0) P.on = true; P.vy = 0; } P.x = CC.clamp(P.x, 0, GW * C - 12);
      if (md) { const cx = Math.floor(mx / C), cy = Math.floor(my / C), near = Math.hypot(cx * C + 8 - P.x - 6, cy * C + 8 - P.y - 14) < C * 6; if (near && cx >= 0 && cy >= 0 && cx < GW && cy < GH) { if (md === 1 && !g[cx][cy] && !(cx * C < P.x + 11 && cx * C + C > P.x && cy * C < P.y + 27 && cy * C + C > P.y)) g[cx][cy] = sel; if (md === 2) g[cx][cy] = 0; } } },
    draw(c) { const day = (Math.sin(time * .1) + 1) / 2; c.fillStyle = `rgb(${(40 + 95 * day) | 0},${(60 + 130 * day) | 0},${(110 + 120 * day) | 0})`; c.fillRect(0, 0, W, H);
      c.fillStyle = day > .35 ? '#fff6a8' : '#e8e8ff'; c.beginPath(); c.arc(80 + (time * 8) % 700, 60, 18, 0, 7); c.fill();
      for (let x = 0; x < GW; x++) for (let y = 0; y < GH; y++) { const b = g[x][y]; if (!b) continue; c.fillStyle = T[b]; c.fillRect(x * C, y * C, C, C); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x * C, y * C + C - 2, C, 2); c.fillRect(x * C + C - 2, y * C, 2, C); if (b === 8) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x * C + 2, y * C + 2, 4, 4); } if (b === 7) { c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x * C, y * C + 7, C, 1); } }
      c.fillStyle = '#3b6ff0'; c.fillRect(P.x + 1, P.y + 12, 9, 15); c.fillStyle = '#f2c7a1'; c.fillRect(P.x + 1, P.y, 9, 11); c.fillStyle = '#3a2410'; c.fillRect(P.x + 1, P.y, 9, 3);
      const cx = Math.floor(mx / C), cy = Math.floor(my / C); c.strokeStyle = '#fff'; c.lineWidth = 1; c.strokeRect(cx * C + .5, cy * C + .5, C - 1, C - 1);
      for (let i = 1; i <= 8; i++) { c.fillStyle = T[i]; c.fillRect(8 + (i - 1) * 40, H - 38, 32, 30); c.strokeStyle = i === sel ? '#fff' : '#000'; c.lineWidth = i === sel ? 3 : 1; c.strokeRect(8 + (i - 1) * 40, H - 38, 32, 30); c.fillStyle = '#fff'; c.font = '11px sans-serif'; c.fillText(i, 12 + (i - 1) * 40, H - 26); }
      c.fillStyle = '#fff'; c.font = '14px sans-serif'; c.fillText('Tanlangan: ' + NM[sel], 340, H - 16); },
    key(code, d) { keys[code] = d; if (d && /^Digit[1-8]$/.test(code)) sel = +code.slice(5); },
    pointer(t, x, y, b) { mx = x; my = y; if (t === 'down') md = b === 2 ? 2 : 1; if (t === 'up') md = 0; if (t === 'move' && !md) { } if (t === 'down' && y > H - 40 && b !== 2) { const i = Math.floor((x - 8) / 40) + 1; if (i >= 1 && i <= 8) { sel = i; md = 0; } } }
  };
  return api;
}

CC.PC = {
  GAMES: [{ id: 'horror', name: 'Horror: Qorong‘i uy', icon: '👻', sub: 'Granny sizni qidiradi — 5 kalit toping', f: Horror }, { id: 'snake', name: 'Ilon', icon: '🐍', sub: 'Klassik arkada', f: Snake }, { id: 'blocks', name: 'Mini Block World', icon: '⛏️', sub: 'Minecraft uslubidagi blok o‘yini', f: Blocks }],
  open(g) {
    const self = this; if (this.el) return; this.g = g;
    const el = document.createElement('div'); el.id = 'pc'; el.style.cssText = 'position:fixed;inset:0;z-index:60;background:radial-gradient(#1c2230,#07090e);display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;color:#fff';
    el.innerHTML = `<div style="width:min(96vw,calc(96vh*1.55));background:#111;border:10px solid #2a2d36;border-radius:16px;box-shadow:0 0 60px #000;padding:8px"><div id="pcbar" style="display:flex;gap:8px;align-items:center;padding:4px 6px;font-size:14px"><b style="flex:1">💻 CrimeOS</b><span id="pchelp" style="opacity:.7;font-size:12px"></span><button id="pcback" style="display:none">← Orqaga</button><button id="pcx">✕ Yopish</button></div><div id="pcbody" style="position:relative"></div></div>`;
    document.body.appendChild(el); this.el = el; this.body = el.querySelector('#pcbody'); this.help = el.querySelector('#pchelp');
    el.querySelector('#pcx').onclick = () => self.close(); el.querySelector('#pcback').onclick = () => self.menu();
    this.kd = e => { e.stopImmediatePropagation(); if (e.code === 'Escape') { e.preventDefault(); return self.game ? self.menu() : self.close(); } if (self.game) { if (/Arrow|Space/.test(e.code)) e.preventDefault(); self.game.key && self.game.key(e.code, true); } };
    this.ku = e => { e.stopImmediatePropagation(); if (self.game && self.game.key) self.game.key(e.code, false); };
    window.addEventListener('keydown', this.kd, true); window.addEventListener('keyup', this.ku, true);
    this.menu();
  },
  menu() {
    this.stop(); this.el.querySelector('#pcback').style.display = 'none'; this.help.textContent = '';
    this.body.innerHTML = `<div style="aspect-ratio:${W}/${H};background:linear-gradient(135deg,#1b3a5c,#0e1a2b);border-radius:6px;padding:22px;box-sizing:border-box;display:flex;flex-wrap:wrap;gap:18px;align-content:flex-start"><div style="width:100%;font-size:20px;opacity:.85">Kompyuteringizdagi o‘yinlar</div>${this.GAMES.map(x => `<button data-id="${x.id}" style="width:190px;height:150px;border:0;border-radius:12px;background:#0006;color:#fff;cursor:pointer;font-size:15px"><div style="font-size:52px">${x.icon}</div><b>${x.name}</b><div style="font-size:12px;opacity:.7;margin-top:4px">${x.sub}</div></button>`).join('')}<div style="width:100%;font-size:12px;opacity:.55;margin-top:8px">Bular o‘yin ichidagi kichik (mini) versiyalar. Esc — orqaga.</div></div>`;
    this.body.querySelectorAll('button[data-id]').forEach(b => b.onclick = () => this.play(b.dataset.id));
  },
  play(id) {
    const d = this.GAMES.find(x => x.id === id), cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'width:100%;display:block;background:#000;border-radius:6px;touch-action:none'; this.body.innerHTML = ''; this.body.appendChild(cv);
    const c = cv.getContext('2d'); this.game = d.f(); this.help.textContent = this.game.help || ''; this.el.querySelector('#pcback').style.display = '';
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }, G = this.game;
    cv.oncontextmenu = e => e.preventDefault();
    cv.onpointerdown = e => { const [x, y] = pos(e); G.pointer && G.pointer('down', x, y, e.button); if (id === 'horror' && cv.requestPointerLock && !('ontouchstart' in window)) cv.requestPointerLock(); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); };
    cv.onpointerup = e => { const [x, y] = pos(e); G.pointer && G.pointer('up', x, y, e.button); };
    cv.onpointermove = e => { const [x, y] = pos(e); G.pointer && G.pointer('move', x, y, e.button); if (G.mouse && document.pointerLockElement === cv) G.mouse(e.movementX); };
    if ('ontouchstart' in window || (CC.Input && CC.Input.touch)) { const pad = document.createElement('div'); pad.style.cssText = 'position:absolute;left:0;right:0;bottom:6px;display:flex;justify-content:space-between;padding:0 10px;pointer-events:none'; const mkb = (t, codes) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'width:64px;height:64px;font-size:26px;border-radius:50%;border:0;background:#fff4;color:#fff;pointer-events:auto;touch-action:none'; const on = d => e => { e.preventDefault(); codes.forEach(k => G.key && G.key(k, d)); }; b.onpointerdown = on(true); b.onpointerup = b.onpointerleave = b.onpointercancel = on(false); return b; };
      const L = document.createElement('div'), Rr = document.createElement('div'); L.style.cssText = Rr.style.cssText = 'display:flex;gap:8px'; [['◀', id === 'horror' ? ['ArrowLeft'] : ['KeyA']], ['▶', id === 'horror' ? ['ArrowRight'] : ['KeyD']]].forEach(([t, k]) => L.appendChild(mkb(t, k))); [['▲', id === 'horror' ? ['KeyW'] : ['KeyW', 'Space']], ['▼', ['KeyS']]].forEach(([t, k]) => Rr.appendChild(mkb(t, k))); pad.appendChild(L); pad.appendChild(Rr); this.body.appendChild(pad); }
    let last = performance.now(); const loop = t => { const dt = Math.min(.05, (t - last) / 1000); last = t; try { G.update(dt); G.draw(c); } catch (e) { console.error('PC game error', e); this.stop(); this.menu(); return; } this.raf = requestAnimationFrame(loop); }; this.raf = requestAnimationFrame(loop);
  },
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; this.game = null; if (document.pointerLockElement) document.exitPointerLock(); },
  close() { if (!this.el) return; this.stop(); window.removeEventListener('keydown', this.kd, true); window.removeEventListener('keyup', this.ku, true); this.el.remove(); this.el = null; if (this.g) this.g.resume(); }
};
})();
