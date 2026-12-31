/* Multiplayer uchun tayyor interfeys (hozircha offline).
   Kelajakda: CC.game.net.connect('ws://server:port') — server har bir xabarni boshqa mijozlarga uzatishi kifoya. */
'use strict';
CC.Net = class {
  constructor(game) { this.g = game; this.id = Math.random().toString(36).slice(2, 9); this.ws = null; this.remote = new Map(); this.handlers = {}; this.t = 0; }
  on(type, fn) { (this.handlers[type] = this.handlers[type] || []).push(fn); }
  emit(type, data) { (this.handlers[type] || []).forEach(f => f(data)); this.send({ type, data }); }
  connect(url) {
    this.ws = new WebSocket(url);
    this.ws.onmessage = e => { try { this.receive(JSON.parse(e.data)); } catch (err) { console.warn('net', err); } };
    this.ws.onclose = () => { this.ws = null; this.remote.clear(); };
  }
  send(msg) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(Object.assign({ id: this.id }, msg))); }
  receive(m) { if (m.id === this.id) return; if (m.type === 'state') this.remote.set(m.id, Object.assign({ at: performance.now() }, m.data)); }
  snapshot() { const p = this.g.player; return { x: p.x, y: p.y, z: p.z, yaw: p.yaw, phase: p.phase, move: p.move, look: p.look, car: p.car ? { type: p.car.type, color: p.car.color, yaw: p.car.yaw } : null }; }
  update(dt) {
    if (!this.ws) return; this.t -= dt; if (this.t <= 0) { this.t = .1; this.send({ type: 'state', data: this.snapshot() }); }
    for (const [id, r] of this.remote) if (performance.now() - r.at > 5000) this.remote.delete(id);
  }
  draw(R, time) {
    for (const r of this.remote.values()) {
      if (r.car && CC.DATA.vehicles[r.car.type]) { const c = new CC.Car(this.g, r.car.type, r.x, r.z, r.car.yaw, r.car.color); c.draw(R, time, 0); }
      else CC.People.draw(R, CC.People.look(r.look), r);
    }
  }
};
