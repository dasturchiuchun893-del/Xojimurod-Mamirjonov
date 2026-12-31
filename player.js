/* O'yinchi: harakat, sakrash, kamera va personaj modeli (animatsiyali). */
'use strict';
CC.Player = class {
  constructor(game) {
    this.g = game; this.x = 0; this.z = 0; this.y = .14; this.vy = 0; this.yaw = 0; this.phase = 0; this.move = 0;
    this.health = 100; this.armor = 0; this.stamina = 100; this.car = null; this.punch = 0; this.aim = 0; this.cool = 0;
    this.look = CC.People.look(); this.name = 'Rustam';
    this.hasGun = false; this.guns = {}; this.ammo = 0; this.weapon = 0;
    this.camYaw = 0; this.camPitch = .28; this.camDist = 1; this.idle = 0;
  }
  has(k) { return k === 1 ? this.hasGun : !!(this.guns && this.guns[k]); }
  teleport(x, z, yaw = 0) { this.x = x; this.z = z; this.yaw = this.camYaw = yaw; this.y = this.g.world.ground(x, z); this.vy = 0; }
  damage(n) {
    if (this.g.state !== 'play' || this.frozen) return;
    if (this.car) n *= .5;
    const a = Math.min(this.armor, n * .7); this.armor -= a; this.health -= n - a;
    this.g.ui.flash(Math.min(1, n / 25));
    if (this.health <= 0) { this.health = 0; this.g.wasted(); }
  }
  update(dt) {
    const I = CC.Input, g = this.g, W = g.world;
    if (this.frozen) { this.move = 0; return; }
    this.cool -= dt; this.punch = this.punch > 0 ? this.punch + dt : 0; if (this.punch > .35) this.punch = 0; this.aim = Math.max(0, this.aim - dt);
    if (I.hit('Digit1')) this.weapon = 0; for (let k = 1; k <= 6; k++) if (I.hit('Digit' + (k + 1)) && this.has(k)) this.weapon = k;
    if (this.car) { this.x = this.car.x; this.z = this.car.z; this.y = .14; return; }
    if (this.craft) { this.x = this.craft.x; this.z = this.craft.z; this.y = this.craft.y; return; }
    let f = (I.down('KeyW') || I.down('ArrowUp') ? 1 : 0) - (I.down('KeyS') || I.down('ArrowDown') ? 1 : 0);
    let s = (I.down('KeyD') || I.down('ArrowRight') ? 1 : 0) - (I.down('KeyA') || I.down('ArrowLeft') ? 1 : 0);
    const an = I.stick.x || I.stick.y; if (an) { f = -I.stick.y; s = I.stick.x; }
    const run = (I.down('ShiftLeft') || I.down('ShiftRight')) && this.stamina > 1 && (f || s);
    this.stamina = CC.clamp(this.stamina + (run ? -9 : 14) * dt, 0, 100);
    this.swim = W.ground(this.x, this.z) < -.3 && !CC.Coast.onPier(this.x, this.z);
    const speed = (f || s) ? (run ? 9.5 : 4.4) * (this.swim ? .5 : 1) * (an ? .45 + .55 * Math.min(1, Math.hypot(f, s)) : 1) : 0;
    this.move = CC.lerp(this.move, speed, 1 - Math.exp(-dt * 12));
    if (f || s) {
      const target = this.camYaw + Math.atan2(-s, f);
      this.yaw += CC.angleDiff(target, this.yaw) * (1 - Math.exp(-dt * 14));
      this.x += Math.sin(target) * this.move * dt; this.z += Math.cos(target) * this.move * dt;
    }
    if (this.aim > 0) this.yaw += CC.angleDiff(this.camYaw, this.yaw) * (1 - Math.exp(-dt * 25));
    const floor = W.ground(this.x, this.z);
    if (I.hit('Space') && this.y <= floor + .02 && !this.swim) { this.vy = 6.2; CC.Audio.sfx('step'); }
    this.vy -= 17 * dt; this.y += this.vy * dt; if (this.y < floor) { this.y = floor; this.vy = 0; }
    W.collide(this, .42, this.y, 120);
    for (const c of g.traffic.cars) {
      const hit = c.pushCircle(this, .42);
      if (hit) { const v = Math.hypot(c.vx, c.vz); if (v > 7 && this.cool <= 0) { this.damage(v * 1.4); this.cool = .8; CC.Audio.sfx('crash'); } }
    }
    const before = Math.floor(this.phase / Math.PI); this.phase += this.move * dt * 1.7;
    if (this.move > 1 && Math.floor(this.phase / Math.PI) !== before && this.y <= floor + .02) CC.Audio.sfx('step');
  }
  attack() {
    const g = this.g; if (this.car || this.cool > 0) return;
    if (this.weapon > 0) {
      const WP = CC.DATA.weapons[this.weapon];
      if (this.ammo <= 0) { g.ui.toast('O‘q tugadi — qurol do‘koniga boring'); this.weapon = 0; return; }
      this.ammo--; this.cool = WP.cool; this.aim = .7; this.yaw = this.camYaw; CC.Audio.sfx('shot');
      let hitAny = false;
      for (let k = 0; k < (WP.pellets || 1); k++) {
        const ang = this.camYaw + (WP.spread ? (Math.random() - .5) * WP.spread : 0), dx = Math.sin(ang), dz = Math.cos(ang); let best = null, bd = WP.range || (this.weapon === 3 ? 28 : 60);
        for (const n of g.crowd.all()) {
          if (n.down) continue; const rx = n.x - this.x, rz = n.z - this.z, along = rx * dx + rz * dz, side = Math.abs(rx * dz - rz * dx);
          if (along > 0 && along < bd && side < .8 + along * .035) { best = n; bd = along; }
        }
        for (const c of g.traffic.cars) { const rx = c.x - this.x, rz = c.z - this.z, along = rx * dx + rz * dz; if (along > 0 && along < bd && Math.abs(rx * dz - rz * dx) < 1.3) { best = c; bd = along; } }
        for (const a of g.animals.near(this.x, this.z, bd + 4)) { const rx = a.x - this.x, rz = a.z - this.z, along = rx * dx + rz * dz; if (along > 0 && along < bd && Math.abs(rx * dz - rz * dx) < .5 + a.sp.size * .45) { best = a; bd = along; } }
        const t = g.world.ray(this.x, this.y + 1.5, this.z, this.x + dx * bd, this.y + 1.2, this.z + dz * bd);
        g.fx.tracer(this.x + dx, this.y + 1.5, this.z + dz, this.x + dx * bd * t, this.y + 1.3, this.z + dz * bd * t);
        if (best && t > .92) { hitAny = true; if (best.sp) g.animals.hurt(best, WP.dmg * g.life.mul(p.weapon)); else if (best.spec) { best.hurt(WP.cdmg || 14); g.police.crime(.35); } else g.crowd.hurt(best, WP.dmg * g.life.mul(p.weapon)); }
      }
      if (!hitAny) g.police.crime(g.police.copNear(this.x, this.z, 50) ? .4 : .08);
      g.crowd.panic(this.x, this.z, 35);
    } else {
      this.cool = .45; this.punch = .001; CC.Audio.sfx('punch');
      for (const n of g.crowd.all()) {
        if (n.down) continue; const rx = n.x - this.x, rz = n.z - this.z, d = Math.hypot(rx, rz);
        if (d < 2 && (rx * Math.sin(this.yaw) + rz * Math.cos(this.yaw)) > d * .3) { g.crowd.hurt(n, 35); break; }
      }
    }
  }
  camera(dt) {
    const I = CC.Input, g = this.g, sens = .0023 * g.settings.sens;
    this.camYaw -= I.mdx * sens; this.camPitch = CC.clamp(this.camPitch + I.mdy * sens, -.18, 1.25);
    this.camDist = CC.clamp(this.camDist + I.wheel * .12, .6, 2.2);
    this.idle = (I.mdx || I.mdy) ? 0 : this.idle + dt;
    const car = this.car || this.craft;
    if (car && this.idle > 1.2 && Math.hypot(car.vx, car.vz) > 3) {
      const back = car.speed() < -2 ? car.yaw + Math.PI : car.yaw;
      this.camYaw += CC.angleDiff(back, this.camYaw) * (1 - Math.exp(-dt * 2.6)); this.camPitch += (.24 - this.camPitch) * (1 - Math.exp(-dt * 1.5));
    }
    const cr = this.craft, dist = (cr ? cr.spec.cam + Math.hypot(cr.vx, cr.vz) * .04 : car ? 8 + Math.hypot(car.vx, car.vz) * .05 : 5) * this.camDist, ty = this.y + (cr ? cr.spec.camH : car ? 1.6 : 1.75);
    const side = car || this.aim <= 0 ? 0 : .8;
    const tx = this.x - Math.cos(this.camYaw) * side, tz = this.z + Math.sin(this.camYaw) * side;
    const cp = Math.cos(this.camPitch), px = tx - Math.sin(this.camYaw) * cp * dist, py = ty + Math.sin(this.camPitch) * dist + .3, pz = tz - Math.cos(this.camYaw) * cp * dist;
    const t = CC.clamp(g.world.ray(tx, ty, tz, px, py, pz), .12, 1);
    return { pos: [tx + (px - tx) * t, Math.max(.35, ty + (py - ty) * t), tz + (pz - tz) * t], target: [tx, ty, tz], focus: [this.x, 0, this.z], fov: 1.08 + (car ? Math.hypot(car.vx, car.vz) * .0035 : 0) };
  }
  draw(R) {
    if (this.car || this.craft) return;
    if (!this.look.glb) this.look.glb = this.look.gender === 'f' ? 'woman1' : 'adventurer';
    CC.People.draw(R, this.look, { x: this.x, y: this.y, z: this.z, yaw: this.yaw, phase: this.phase, move: this.move, punch: this.punch, aim: this.weapon === 1 && this.aim > 0, air: this.y > this.g.world.ground(this.x, this.z) + .15 });
  }
};
