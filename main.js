/* Asosiy o'yin sikli va holatlar: menu → creator → play ⇄ paused. */
'use strict';
CC.Game = class {
  constructor() {
    this.canvas = document.getElementById('game');
    this.renderer = new CC.Renderer(this.canvas);
    CC.Input.init(this.canvas); CC.People.init(this.renderer); CC.Chars.init(this.renderer);
    this.settings = { quality: 1, shadows: true, density: 1, volume: .7, music: .45, sens: 1, fps: false, tsize: 1 };
    this.world = new CC.World(this.renderer); this.fx = new CC.FX(this.renderer);
    this.net = new CC.Net(this); this.player = new CC.Player(this); this.traffic = new CC.Traffic(this); this.crowd = new CC.Crowd(this);
    this.police = new CC.Police(this); this.economy = new CC.Economy(this); this.missions = new CC.Missions(this); this.save = new CC.Save(this); this.ui = new CC.UI(this);
    this.fleet = new CC.Fleet(this); this.birds = new CC.Birds(this); this.social = new CC.Social(this); this.animals = new CC.Animals(this); this.jobs = new CC.Jobs(this); this.rules = new CC.Rules(this); this.life = new CC.Life(this);
    this.state = 'menu'; this.time = 0; this.routeT = 0; this.gps = null; this.waypoint = null; this.prompt = ''; this.dead = 0; this.autosave = 60; this.escAt = 0;
    document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && this.state === 'play' && this.dead <= 0) this.pause(); });
    addEventListener('keydown', e => this.key(e));
    addEventListener('beforeunload', () => { if (this.state === 'play' || this.state === 'paused') this.save.write(true); });
    this.touch = new CC.Touch(this); if (CC.Touch.detect()) this.touch.enable();
    this.fpsT = 0; this.fpsN = 0; this.fps = 60; this.slow = 0; this.grace = 5; this.fsTried = false;
    this.applySettings(); this.resetEntities(); this.toMenu();
    this.last = performance.now(); requestAnimationFrame(t => this.frame(t));
  }
  applySettings() {
    const s = this.settings; this.renderer.quality = s.quality; this.renderer.shadows = s.shadows; this.traffic.target = Math.round(26 * s.density); this.crowd.target = Math.round(46 * s.density);
    CC.Audio.setVolume(s.volume); CC.Audio.setMusic(s.music); document.documentElement.style.setProperty('--ts', s.tsize || 1);
  }
  resetEntities() {
    this.missions.cleanup(); this.missions.done = []; this.fleet.reset(); this.player.craft = null; this.social.reset(); this.animals.reset(); this.jobs.reset(); this.rules.reset(); this.life.reset(); this.economy.loot = {}; this.police.clear(); this.traffic.cars.length = 0; this.crowd.peds.length = 0; this.crowd.hostiles.length = 0; this.player.car = null; this.waypoint = null; this.gps = null; this.dead = 0;
  }
  populate() { for (let i = 0; i < this.traffic.target; i++) this.traffic.spawnAI(15, 260); for (let i = 0; i < this.crowd.target; i++) this.crowd.spawnPed(); }
  starterCar() { const p = this.world.places.safehouse, c = new CC.Car(this, 'hatch', p.park.x - 3, p.park.z - 2, p.park.yaw, '#1b6ca8'); c.keep = true; this.traffic.add(c); const tk = new CC.Car(this, 'tank', p.park.x + 7, p.park.z - 2, p.park.yaw, '#4b5a3a'); tk.keep = true; this.traffic.add(tk); return c; }
  toMenu() { this.state = 'menu'; CC.Input.unlock(); this.ui.hud(false); this.player.teleport(480, 440); if (!this.traffic.cars.length) this.populate(); this.ui.mainMenu(); }
  newGame() {
    this.resetEntities(); this.economy.reset(); 
    Object.assign(this.player, { health: 100, armor: 0, hasGun: false, guns: {}, ammo: 0, weapon: 0, look: CC.People.look() });
    const h = this.world.places.safehouse; this.player.teleport(h.x, h.z, Math.PI); this.world.time = 17.4; this.world.setWeather('clear'); this.world.wx = { cloud: .18, rain: 0, fog: 0, wet: 0 };
    this.state = 'creator'; this.ui.creator();
  }
  beginStory() {
    this.player.camYaw = this.player.yaw = 2.15; this.starterCar(); this.populate(); this.play();
    this.ui.banner('CRIME CITY', 'Sariq ★ belgiga borib F bosing', '#ffd23f'); this.save.write(true);
  }
  continueGame() { if (!this.save.apply(this.save.read())) return; this.populate(); const e = this.economy; if (!e.garage.length) this.starterCar(); this.play(); }
  play() { this.shopView = null; CC.Audio.init(); this.applySettings(); if (this.touch.on && document.fullscreenEnabled && !document.fullscreenElement && !this.fsTried) { this.fsTried = true; CC.Touch.fullscreen(); } this.state = 'play'; this.ui.close(); this.ui.hud(true); CC.Input.keys = {}; CC.Input.lock(); this.updateGPS(); }
  resume() { this.play(); }
  pause(view) { if (this.state !== 'play') return; this.state = 'paused'; this.escAt = performance.now(); CC.Input.unlock(); CC.Input.keys = {}; if (view) view(); else this.ui.pause(); }
  key(e) {
    if (e.repeat || e.target.tagName === 'INPUT') return;
    if (this.state === 'play') {
      if (e.code === 'Escape' || e.code === 'KeyP') this.pause();
      else if (e.code === 'KeyM') this.pause(() => this.ui.map());
      else if (e.code === 'KeyJ') this.pause(() => this.ui.missionList());
    } else if (this.state === 'paused' && ['Escape', 'KeyP', 'KeyM', 'KeyJ'].includes(e.code) && performance.now() - this.escAt > 300) this.resume();
  }
  enterCar() {
    const p = this.player; let best = null, bd = 4.2;
    for (const c of this.traffic.cars) { const d = CC.dist(c.x, c.z, p.x, p.z); if (d < bd && !c.dead) { bd = d; best = c; } }
    if (!best) return false;
    const c = best;
    if (Math.hypot(c.vx, c.vz) > 9) return false;
    if (c.mode === 'ai' || c.mode === 'bumped' || c.mode === 'police') {
      const n = this.crowd; n.spawnPed(); const d = n.peds[n.peds.length - 1]; if (d) { d.x = c.x + Math.cos(c.yaw) * 2.2; d.z = c.z - Math.sin(c.yaw) * 2.2; d.flee = 8; }
      this.police.crime(c.type === 'police' ? 1.6 : .65); this.economy.xp(15);
    } else if (!c.owned && !c.mission && !c.keep && !c.used) { this.police.crime(.2); this.economy.xp(10); }
    c.mode = 'driven'; c.ai = null; c.siren = false; c.used = true; c.keep = true; p.car = c; CC.Audio.sfx('door'); return true;
  }
  enterAny() {
    const p = this.player, cf = this.fleet.nearest(p); let cd = 1e9;
    for (const c of this.traffic.cars) if (!c.dead) cd = Math.min(cd, CC.dist(c.x, c.z, p.x, p.z));
    if (cf && (cf.d < cd || cd > 4.2)) return this.enterCraft(cf.c);
    return this.enterCar();
  }
  enterCraft(c) {
    const p = this.player; c.driven = true; p.craft = c; p.x = c.x; p.z = c.z; p.y = c.y; CC.Audio.sfx('door');
    const hint = { speedboat: 'W/S — gaz, A/D — burilish, E — tushish', jetski: 'W/S — gaz, A/D — burilish, E — tushish', heli: 'Rotor ochilguncha kuting. Space — ko‘tarilish, Shift — pastga, W/S — oldinga/orqaga, A/D — burilish', plane: 'W — gaz (S — tormoz), tezlik 110+ km/soat bo‘lganda Space — ko‘tarilish, A/D — burilish, Shift — pastga. Yo‘lakda uchib chiqing!' }[c.kind];
    this.ui.toast(c.spec.name + ': ' + hint);
  }
  exitCraft(force) {
    const p = this.player, c = p.craft; if (!c) return;
    if (!force) {
      if (!c.boat && (c.air || c.alt() > .6 || Math.abs(c.speed()) > 6)) return this.ui.toast('Avval yerga qo‘ning va to‘xtang');
      if (c.boat && Math.abs(c.speed()) > 14) return this.ui.toast('Juda tez! Avval sekinlashing');
    }
    p.craft = null; c.driven = false; const W = this.world, off = (c.kind === 'plane' ? 2.6 : c.spec.wid / 2 + 1.7);
    let x = c.x + Math.cos(c.yaw) * off, z = c.z - Math.sin(c.yaw) * off;
    const P = CC.Coast.PIER; if (c.boat && Math.abs(c.x - (P.x0 + P.x1) / 2) < 22 && c.z > P.z0 && c.z < P.z1 + 4) { x = CC.clamp(c.x, P.x0 + 1.5, P.x1 - 1.5); z = CC.clamp(c.z, P.z0 + 2, P.z1 - 1.5); }
    p.x = x; p.z = z; p.yaw = c.yaw; p.y = W.ground(x, z); p.vy = 0; if (!c.boat) { const q = { x: p.x, z: p.z }; W.collide(q, .5, p.y); p.x = q.x; p.z = q.z; }
    CC.Audio.sfx('door');
  }
  exitCar() {
    const p = this.player, c = p.car; if (!c) return;
    p.car = null; c.mode = 'parked'; c.boost = false; if (!c.owned && !c.mission) c.keep = false;
    const off = c.spec.wid / 2 + .9;
    for (const [s, f] of [[1, 0], [-1, 0], [0, -1], [0, 1]]) {
      const x = c.x + Math.cos(c.yaw) * off * s + Math.sin(c.yaw) * f * (c.spec.len / 2 + 1), z = c.z - Math.sin(c.yaw) * off * s + Math.cos(c.yaw) * f * (c.spec.len / 2 + 1);
      if (!this.world.solid(x, 1, z)) { p.x = x; p.z = z; break; }
    }
    p.yaw = c.yaw; p.y = this.world.ground(p.x, p.z); p.vy = 0; CC.Audio.sfx('door');
  }
  summon(id) {
    const p = this.player; if (p.car) { this.ui.toast('Avval mashinadan tushing'); return false; }
    if (this.police.stars) { this.ui.toast('Qidiruv paytida chaqirib bo‘lmaydi'); return false; }
    if (!this.economy.spend(100)) return false;
    const n = this.world.nearestNode(p.x, p.z), r = this.world.route(p.x, p.z, n.i * 80, n.j * 80)[1];
    const alongX = Math.abs(r[1] / 80 - Math.round(r[1] / 80)) < .001;
    const spot = alongX ? { x: r[0], z: r[1] + 4, yaw: Math.PI / 2 } : { x: r[0] + 4, z: r[1], yaw: 0 };
    return !!this.economy.deliverCar(id, spot);
  }
  /* F — maxsus harakat */
  interaction() {
    const p = this.player, ms = this.missions;
    if (p.craft || p.frozen) return null;
    const sc = this.social.interact(p); if (sc) return sc;
    const jb = this.jobs.interact(p); if (jb) return jb;
    const lf = this.life.interact(p); if (lf) return lf;
    for (const c of this.world.computers || []) if (!p.car && CC.dist(c.x, c.z, p.x, p.z) < 2.4 && Math.abs(p.y - .17) < 1) return { text: '<kbd>F</kbd> Kompyuter', run: () => this.pause(() => CC.PC.open(this)) };
    if (!ms.active && ms.cool <= 0) for (const m of ms.available()) { const q = m.start(this); if (CC.dist(q.x, q.z, p.x, p.z) < 3.2) return { text: `<kbd>F</kbd> Missiya: ${m.name}`, run: () => ms.start(m) }; }
    for (const q of Object.values(this.world.places)) if (p.car ? CC.dist(q.x, q.z, p.x, p.z) < 7 : q.inner ? CC.dist(q.inner.x, q.inner.z, p.x, p.z) < 3.4 : CC.dist(q.x, q.z, p.x, p.z) < 4) return { text: `<kbd>F</kbd> ${q.name}`, run: () => { if (p.car && Math.abs(p.car.speed()) > 4) return this.ui.toast('Avval to‘xtang'); if (p.car) p.car.vx = p.car.vz = 0; this.pause(() => this.ui.shop(q.id)); } };
    return null;
  }
  wasted() { this.die('WASTED', 'Siz shifoxonaga olib ketildingiz', 'hospital', '#ff4d5e', .06); }
  busted() { this.die('BUSTED', 'Politsiya sizni qo‘lga oldi', 'police', '#4d9bff', .12); }
  die(title, sub, place, color, cost) {
    if (this.dead > 0) return;
    if (this.player.craft) this.exitCraft(true);
    this.dead = 3.5; this.deathPlace = place; this.ui.banner(title, sub, color); CC.Audio.sfx('fail');
    const lost = Math.round(this.economy.money * cost); this.economy.money -= lost; if (lost) this.ui.toast(`-$${lost}`);
    if (this.missions.active) this.missions.cleanup();
    if (title === 'BUSTED') { this.player.hasGun = false; this.player.ammo = 0; this.player.weapon = 0; }
  }
  respawn() {
    this.exitCraft(true); this.exitCar(); this.police.clear(); const q = this.world.places[this.deathPlace];
    for (const c of this.traffic.cars.slice()) if (c.type === 'police') this.traffic.remove(c);
    this.player.teleport(q.x, q.z, Math.PI); this.player.health = 100; this.save.write(true);
  }
  updateGPS() {
    const p = this.player, t = this.missions.target() || this.waypoint;
    this.gps = t ? this.world.route(p.x, p.z, t.x, t.z) : null;
    if (this.waypoint && CC.dist(p.x, p.z, this.waypoint.x, this.waypoint.z) < 8) { this.waypoint = null; this.gps = null; }
  }
  step(dt) {
    const I = CC.Input, p = this.player;
    this.world.update(dt);
    if (this.dead > 0) { this.dead -= dt; if (this.dead <= 0) this.respawn(); }
    const alive = this.state === 'play' && this.dead <= 0;
    if (alive) {
      if (I.hit('KeyT') && !p.frozen) this.jobs.callTaxi();
      if (I.hit('KeyY') && !p.frozen) this.life.phone();
      if (I.hit('KeyE') && !p.frozen) { if (p.craft) this.exitCraft(); else if (p.car) { if (Math.abs(p.car.speed()) < 14) this.exitCar(); else this.ui.toast('Juda tez! Avval sekinlashing'); } else this.enterAny(); }
      p.update(dt);
      if (p.car) {
        const c = p.car; let gas = (I.down('KeyW') || I.down('ArrowUp') ? 1 : 0) - (I.down('KeyS') || I.down('ArrowDown') ? 1 : 0), steer = (I.down('KeyD') || I.down('ArrowRight') ? 1 : 0) - (I.down('KeyA') || I.down('ArrowLeft') ? 1 : 0);
        if (I.stick.x || I.stick.y) { steer = I.stick.x; gas = -I.stick.y; }
        c.boost = !!c.tune.nitro && I.down('KeyF'); if (c.boost && I.hit('KeyF')) CC.Audio.sfx('nitro');
        for (let k = 0; k < 2; k++) c.physics(dt / 2, { gas, steer, hand: I.down('Space') });
        p.x = c.x; p.z = c.z;
      }
      if (p.craft) {
        const c = p.craft; let gas = (I.down('KeyW') || I.down('ArrowUp') ? 1 : 0) - (I.down('KeyS') || I.down('ArrowDown') ? 1 : 0), steer = (I.down('KeyD') || I.down('ArrowRight') ? 1 : 0) - (I.down('KeyA') || I.down('ArrowLeft') ? 1 : 0);
        if (I.stick.x || I.stick.y) { steer = I.stick.x; gas = -I.stick.y; }
        const up = (I.down('Space') ? 1 : 0) - (I.down('ShiftLeft') || I.down('ShiftRight') || I.down('KeyH') ? 1 : 0);
        c.update(dt, { gas, steer, up }); if (p.craft === c) { p.x = c.x; p.z = c.z; p.y = c.y; }
      }
      const it = this.interaction(); this.prompt = it ? it.text : p.craft ? '<kbd>E</kbd> Tushish' : '';
      if (!it && !p.car && !p.craft) { const nc = this.fleet.nearest(p); if (nc) this.prompt = `<kbd>E</kbd> ${nc.c.spec.name}`; }
      if (!it && !p.car && !p.craft) { const near = this.traffic.cars.find(c => !c.dead && CC.dist(c.x, c.z, p.x, p.z) < 4.2); if (near) this.prompt = `<kbd>E</kbd> ${near.spec.name}ga chiqish`; }
      if (I.hit('KeyF')) { if (it) it.run(); else if (p.craft) { /* F: hech narsa */ } else if (p.car) { if (!p.car.tune.nitro) CC.Audio.sfx('horn'); } else p.attack(); }
      if ((I.clicked || (I.mouse && (p.weapon === 2 || p.weapon === 5) && document.pointerLockElement)) && !p.craft && !p.frozen) p.attack();
      if (I.hit('KeyH') && p.car) CC.Audio.sfx('horn');
      if (I.hit('KeyR')) { CC.Audio.station = (CC.Audio.station + 1) % CC.Audio.stations.length; this.ui.toast('Radio: ' + CC.Audio.stations[CC.Audio.station]); }
      if (I.hit('KeyG')) { if (this.economy.garage.length) this.summon(this.economy.garage[this.economy.garage.length - 1].id); else this.ui.toast('Garaj bo‘sh'); }
    }
    this.fleet.update(dt); this.birds.update(dt); this.social.update(dt); this.animals.update(dt); this.jobs.update(dt); this.rules.update(dt); this.life.update(dt);
    this.traffic.update(dt); this.traffic.collisions(); this.crowd.update(dt); this.fx.update(dt);
    if (alive && this.state === 'play') {
      this.police.update(dt); this.missions.update(dt); this.economy.update(dt);
      this.routeT -= dt; if (this.routeT <= 0) { this.routeT = .6; this.updateGPS(); }
      this.autosave -= dt; if (this.autosave <= 0) { this.autosave = 60; if (!this.missions.active && !this.police.stars) this.save.write(true); }
    }
  }
  camera(dt) {
    const p = this.player;
    if (this.state === 'menu') { const a = this.time * .045; return { pos: [480 + Math.sin(a) * 190, 85, 440 + Math.cos(a) * 190], target: [480, 18, 440], focus: [480, 0, 440], fov: 1 }; }
    if (this.state === 'creator') { const a = p.yaw + Math.sin(this.time * .5) * .5; const rx = -Math.cos(a), rz = Math.sin(a), shift = innerWidth > 600 ? 1.05 : 0; return { pos: [p.x + Math.sin(a) * 4.2 + rx * shift, 1.9, p.z + Math.cos(a) * 4.2 + rz * shift], target: [p.x + rx * shift, 1.25, p.z + rz * shift], focus: [p.x, 0, p.z], fov: .8 }; }
    if (this.state === 'play') return p.camera(dt);
    if (this.state === 'paused' && this.shopView === 'char') { const a = p.yaw + Math.sin(performance.now() / 1800) * .35, rx = -Math.cos(a), rz = Math.sin(a), sh = innerWidth > 600 ? 1.0 : 0; return { pos: [p.x + Math.sin(a) * 3.4 + rx * sh, 1.7, p.z + Math.cos(a) * 3.4 + rz * sh], target: [p.x + rx * sh, 1.15, p.z + rz * sh], focus: [p.x, 0, p.z], fov: .8 }; }
    if (this.state === 'paused' && this.shopView === 'car') {
      const d = Object.values(this.world.dyn.dealer.cars).find(c => c.type === this.shopCar) || this.world.dyn.dealer.cars[0], a = performance.now() / 2600, sh = innerWidth > 600 ? 2.6 : 0, rx = -Math.cos(a), rz = Math.sin(a);
      return { pos: [d.x + Math.sin(a) * 11 + rx * sh, 3.2, d.z + Math.cos(a) * 11 + rz * sh], target: [d.x + rx * sh, 1.0, d.z + rz * sh], focus: [d.x, 0, d.z], fov: .7 };
    }
    return this.cam;
  }
  render(dt) {
    const R = this.renderer, p = this.player;
    this.cam = this.camera(dt) || this.cam; R.begin();
    for (const c of this.traffic.cars) if (CC.dist(c.x, c.z, this.cam.focus[0], this.cam.focus[2]) < 260) c.draw(R, this.time);
    this.crowd.draw(R); this.fleet.draw(R, this.time); this.birds.draw(R, this.time); this.social.draw(R, this.time); this.animals.draw(R, this.time); this.jobs.draw(R, this.time); this.jobs.drawCarry(R); this.rules.draw(R, this.time); this.life.draw(R, this.time); if (this.state !== 'menu') p.draw(R); this.net.draw(R, this.time);
    this.police.draw(R, this.time); this.fx.draw(R); this.world.drawDyn(R, this.time, this); if (this.debugDraw) this.debugDraw(R);
    if (this.state === 'play' || this.state === 'paused') {
      this.missions.draw(R, this.time);
      for (const q of Object.values(this.world.places)) { if (CC.dist(q.x, q.z, p.x, p.z) < 110) this.fx.marker(R, q.x, q.z, .9, q.color, this.time, .5); if (q.inner && CC.dist(q.inner.x, q.inner.z, p.x, p.z) < 40) this.fx.marker(R, q.inner.x, q.inner.z, .8, q.color, this.time, 1.2); }
      this.jobs.markers(R, this.fx, this.time); this.life.markers(R, this.fx, this.time);
      if (this.waypoint) this.fx.marker(R, this.waypoint.x, this.waypoint.z, 2, '#ff2e93', this.time, 9);
    }
    const env = this.world.env(), c = p.car;
    if (c && !c.dead && env.night > .25) { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw); env.head = env.night; env.headPos = [c.x + fx * c.spec.len * .5, 1.15, c.z + fz * c.spec.len * .5]; env.headDir = [fx * .985, -.17, fz * .985]; }
    R.render(this.cam, env, this.time);
  }
  frame(now) {
    const raw = Math.max(0, (now - this.last) / 1000), dt = Math.min(.05, raw); this.last = now;
    if (this.state !== 'play') { this.fpsT = this.fpsN = this.slow = 0; this.grace = 5; }
    else if ((this.grace -= raw) <= 0) { this.fpsT += raw; this.fpsN++; }
    if (this.fpsT >= 2) {
      this.fps = this.fpsN / this.fpsT; this.fpsT = this.fpsN = 0;
      this.slow = this.fps < 26 ? (this.slow || 0) + 1 : 0;
      if (this.touch.on && this.slow >= 2 && this.renderer.autoScale > .61) { this.slow = 0; this.renderer.autoScale = Math.max(.6, this.renderer.autoScale - .12); this.ui.toast('Grafika avtomatik pasaytirildi (sekin qurilma)'); }
    }
    this.touch.update();
    if (this.state !== 'paused') { this.time += dt; if (this.state !== 'creator') this.step(dt); }
    this.render(dt);
    if (this.state === 'play') this.ui.update();
    const p = this.player, c = p.car || p.craft; let siren = 0;
    for (const k of this.police.cars()) siren = Math.max(siren, 1 - CC.dist(k.x, k.z, p.x, p.z) / 110);
    const on = this.state === 'play';
    CC.Audio.update({ engine: on && c && !c.dead ? CC.clamp(Math.max(c.rotor ? .5 : 0, c.thr || 0, Math.abs(c.speed()) / c.spec.top), 0, 1) : -1, siren: on ? siren : 0, rain: on ? this.world.wx.rain : 0, skid: on && c && c.skid, paused: this.state === 'paused' });
    CC.Input.endFrame();
    requestAnimationFrame(t => this.frame(t));
  }
};
addEventListener('DOMContentLoaded', () => setTimeout(() => {
  try { CC.game = new CC.Game(); const l = document.getElementById('loading'); if (l) l.remove(); }
  catch (e) { console.error(e); const s = document.getElementById('screen'); s.className = ''; s.innerHTML = '<div class="panel"><h2>O‘yin ishga tushmadi</h2><p></p></div>'; s.querySelector('p').textContent = e.message; }
}, 60));
