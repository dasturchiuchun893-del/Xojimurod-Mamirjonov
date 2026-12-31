/* Piyodalar, raqib banda a'zolari va politsiya zobitlari uchun AI; effektlar. */
'use strict';
CC.Crowd = class {
  constructor(game) { this.g = game; this.peds = []; this.hostiles = []; this.officers = []; this.target = 46; this.timer = 0; }
  all() { return this.peds.concat(this.hostiles, this.officers); }
  /* trotuar aylanasi bo'yicha t (0..4) nuqtasi */
  loop(i, j, t) {
    const W = this.g.world, a = i * W.CELL + W.ROAD + 1.9, b = (i + 1) * W.CELL - W.ROAD - 1.9, c = j * W.CELL + W.ROAD + 1.9, d = (j + 1) * W.CELL - W.ROAD - 1.9;
    t = ((t % 4) + 4) % 4; const s = Math.floor(t), f = t - s, L = CC.lerp;
    return s === 0 ? { x: L(a, b, f), z: c } : s === 1 ? { x: b, z: L(c, d, f) } : s === 2 ? { x: L(b, a, f), z: d } : { x: a, z: L(d, c, f) };
  }
  spawnPed() {
    const W = this.g.world, p = this.g.player;
    for (let k = 0; k < 10; k++) {
      const i = CC.clamp(Math.floor((p.x + CC.rand(-130, 130)) / W.CELL), 0, W.N - 1), j = CC.clamp(Math.floor((p.z + CC.rand(-130, 130)) / W.CELL), 0, W.N - 1), t = CC.rand(0, 4), pos = this.loop(i, j, t);
      const d = CC.dist(pos.x, pos.z, p.x, p.z); if (d < 28 && this.peds.length > 20 || d < 6 || d > 150) continue;
      this.peds.push({ kind: 'ped', x: pos.x, z: pos.z, y: .14, yaw: 0, phase: CC.rand(0, 6), move: 0, i, j, t, dir: CC.pick([1, -1]), speed: CC.rand(1.2, 2.1), look: CC.People.randomLook(), hp: 60, down: 0, flee: 0, pause: 0 }); return;
    }
  }
  hostile(x, z) { const n = { kind: 'hostile', x, z, y: .14, yaw: 0, phase: 0, move: 0, hp: 100, down: 0, cool: 1.5, look: CC.People.look({ top: 'hoodie', shirt: '#7a0f0f', pants: '#111111', shoeType: 'sneakers', hat: 1, glasses: 2, build: 2 }) }; this.hostiles.push(n); return n; }
  officer(x, z) { const n = { kind: 'cop', x, z, y: .14, yaw: 0, phase: 0, move: 0, hp: 100, down: 0, cool: 1.5, look: CC.People.look({ top: 'long', shirt: '#173a7a', pants: '#0f1b33', shoeType: 'boots', shoes: '#101010', hat: 1, hair: '#16110d', build: 1 }) }; this.officers.push(n); return n; }
  hurt(n, dmg) {
    const g = this.g; n.hp -= dmg; n.flee = 8;
    if (n.hp <= 0) { n.down = .01; n.downT = 0; if (n.kind === 'ped') { const cash = 20 + (Math.random() * 90 | 0); g.economy.earn(cash, 'Tushib qolgan pul'); } else g.economy.xp(40); }
    if (n.kind === 'ped') g.police.crime(n.hp <= 0 ? .75 : .35); else if (n.kind === 'cop') g.police.crime(n.hp <= 0 ? 1.1 : .6);
    this.panic(n.x, n.z, 16);
  }
  panic(x, z, r) { for (const n of this.peds) if (CC.dist(n.x, n.z, x, z) < r) n.flee = Math.max(n.flee, CC.rand(5, 9)); }
  walk(n, tx, tz, speed, dt) {
    const dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz);
    if (d > .05) { n.yaw += CC.angleDiff(Math.atan2(dx, dz), n.yaw) * (1 - Math.exp(-dt * 10)); const s = Math.min(d, speed * dt); n.x += dx / d * s; n.z += dz / d * s; }
    n.move = speed; n.phase += speed * dt * 1.8;
    this.g.world.collide(n, .35);
  }
  carHits(n) {
    const g = this.g;
    for (const c of g.traffic.cars) {
      const v = Math.hypot(c.vx, c.vz); if (!c.pushCircle(n, .35)) continue;
      if (v > 6) { n.down = .01; n.downT = 0; n.hp = 0; CC.Audio.sfx('punch'); if (c === g.player.car) { g.police.crime(n.kind === 'cop' ? 1.2 : .7); this.panic(n.x, n.z, 20); } }
    }
  }
  update(dt) {
    const g = this.g, p = g.player, W = g.world;
    this.timer -= dt; if (this.timer <= 0) { this.timer = .12; const night = W.time < 6 || W.time > 22; if (this.peds.length < this.target * (night ? .5 : 1) * (1 - W.wx.rain * .4)) this.spawnPed(); }
    for (const list of [this.peds, this.hostiles, this.officers]) for (let k = list.length - 1; k >= 0; k--) {
      const n = list[k], dp = CC.dist(n.x, n.z, p.x, p.z);
      if (n.down) { n.down = Math.min(1, n.down + dt * 3); n.downT += dt; if (n.downT > 12) list.splice(k, 1); continue; }
      if (dp > 190 && n.kind !== 'hostile') { list.splice(k, 1); continue; }
      if (n.kind === 'ped') {
        if (n.flee > 0) { n.flee -= dt; this.walk(n, n.x + (n.x - p.x), n.z + (n.z - p.z), 5.2, dt); if (n.flee <= 0) { n.i = CC.clamp(Math.floor(n.x / W.CELL), 0, W.N - 1); n.j = CC.clamp(Math.floor(n.z / W.CELL), 0, W.N - 1); n.back = true; } }
        else if (n.pause > 0) { n.pause -= dt; n.move = 0; }
        else {
          const t = this.loop(n.i, n.j, n.t);
          if (CC.dist(n.x, n.z, t.x, t.z) < .8) { n.t += n.dir * .08; if (Math.random() < .012) n.pause = CC.rand(1, 5); }
          const before = { x: n.x, z: n.z }; this.walk(n, t.x, t.z, n.speed, dt);
          if (CC.dist(before.x, before.z, n.x, n.z) < n.speed * dt * .2) { n.stuck = (n.stuck || 0) + dt; if (n.stuck > 1.5) { n.t += n.dir * .2; n.stuck = 0; } }
        }
      } else {
        n.cool -= dt; n.aim = false;
        const cop = n.kind === 'cop', stars = g.police.stars;
        if (cop && !stars) { n.move = 0; n.downT = (n.downT || 0) + dt; if (n.downT > 4) list.splice(k, 1); continue; }
        if (!cop && dp > 55) { n.move = 0; continue; }
        const sees = W.ray(n.x, 1.6, n.z, p.x, 1.5, p.z) > .95;
        const shoots = cop ? stars >= 3 : true;
        if (dp > (shoots && sees ? 14 : 1.3)) this.walk(n, p.x, p.z, cop ? 6.2 : 4, dt);
        else { n.move = 0; n.yaw = Math.atan2(p.x - n.x, p.z - n.z); }
        if (shoots && sees && dp < 28) {
          n.aim = true; n.yaw = Math.atan2(p.x - n.x, p.z - n.z);
          if (n.cool <= 0) { n.cool = CC.rand(1, 2.2); CC.Audio.sfx('shot'); g.fx.tracer(n.x, 1.5, n.z, p.x + CC.rand(-.7, .7), p.y + 1.3, p.z + CC.rand(-.7, .7)); if (Math.random() < .55 - dp * .012) p.damage(cop ? 7 : 6); }
        }
      }
      n.y = W.ground(n.x, n.z);
      this.carHits(n);
    }
  }
  draw(R) {
    const c = this.g.cam; if (!c) return;
    for (const n of this.all()) if (CC.dist(n.x, n.z, c.pos[0], c.pos[2]) < 120) CC.People.draw(R, n.look, { x: n.x, y: n.y, z: n.z, yaw: n.yaw, phase: n.phase, move: n.move, aim: n.aim, down: n.down });
  }
};

CC.FX = class {
  constructor(R) {
    this.tracers = [];
    this.cube = R.mesh(new CC.MeshBuilder().box(0, 0, 0, 1, 1, 1, { em: 1 }));
    this.soft = R.mesh(new CC.MeshBuilder().blob(0, 0, 0, 1, 1, 1, {}, 7, 4));
    this.beam = R.mesh((() => { const m = new CC.MeshBuilder(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, b = (i + 1) / 16 * 6.2832; m.quad([Math.cos(a), 0, -Math.sin(a)], [Math.cos(b), 0, -Math.sin(b)], [Math.cos(b), 1, -Math.sin(b)], [Math.cos(a), 1, -Math.sin(a)], { em: 1 }); } return m; })());
  }
  tracer(ax, ay, az, bx, by, bz) { this.tracers.push({ ax, ay, az, bx, by, bz, t: .08 }); }
  puff(R, x, y, z, s, color, alpha) { R.draw(this.soft, M4.compose(x, y, z, 0, 0, 0, s, s, s), color, 0, Math.min(.99, alpha), false); }
  marker(R, x, z, r, color, time, h = 5) {
    const s = r * (1 + Math.sin(time * 3) * .05);
    R.draw(this.beam, M4.compose(x, .1, z, time, 0, 0, s, h, s), CC.hex(color), 0, .26, false);
    if (h >= 1) R.draw(this.cube, M4.compose(x, h + 1 + Math.sin(time * 2.5) * .4, z, time * 2, .6, .6, .8, .8, .8), CC.hex(color), 0, 1, false);
  }
  update(dt) { this.tracers = this.tracers.filter(t => (t.t -= dt) > 0); }
  draw(R) {
    for (const t of this.tracers) {
      const dx = t.bx - t.ax, dy = t.by - t.ay, dz = t.bz - t.az, l = Math.hypot(dx, dy, dz) || .1;
      R.draw(this.cube, M4.compose((t.ax + t.bx) / 2, (t.ay + t.by) / 2, (t.az + t.bz) / 2, Math.atan2(dx, dz), -Math.asin(dy / l), 0, .04, .04, l), [1, .85, .35], 0, 1, false);
    }
  }
};
