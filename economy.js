/* Pul, XP/Level, mulklar, bizneslar, garaj va do'konlar. */
'use strict';
CC.Economy = class {
  constructor(game) { this.g = game; this.reset(); }
  reset() { this.money = 2500; this.bank = 0; this.xpv = 0; this.level = 1; this.owned = ['safehouse']; this.stash = {}; this.garage = []; this.nextCar = 1; this.tick = 0; this.robbed = {}; this.clock = 0; this.outfits = []; this.gems = 0; this.used = {}; }
  spendGems(n) { if ((this.gems | 0) < n) { this.g.ui.toast('💎 yetarli emas — Premium do‘konga o‘ting'); return false; } this.gems -= n; CC.Audio.sfx('cash'); return true; }
  pay(it) { return it.gems ? this.spendGems(it.gems) : this.spend(it.price); }
  need(l = this.level) { return 200 + (l - 1) * 250; }
  earn(n, why) { this.money += Math.round(n); CC.Audio.sfx('cash'); if (why) this.g.ui.toast(`+$${Math.round(n).toLocaleString('en-US')} — ${why}`); }
  spend(n) { if (this.money < n) { this.g.ui.toast('Pul yetarli emas'); return false; } this.money -= n; if (n) CC.Audio.sfx('cash'); return true; }
  xp(n) {
    this.xpv += n;
    while (this.xpv >= this.need()) { this.xpv -= this.need(); this.level++; this.g.player.health = 100; this.g.ui.banner('LEVEL ' + this.level, 'Yangi imkoniyatlar ochildi', '#c88bff'); CC.Audio.sfx('win'); }
  }
  has(id) { return this.owned.includes(id); }
  capacity() { return this.owned.reduce((s, id) => s + (CC.DATA.properties[id].garage || 0), 0); }
  buyProperty(id) {
    const p = CC.DATA.properties[id]; if (this.has(id) || !this.spend(p.price)) return false;
    this.owned.push(id); this.xp(150); this.g.ui.toast(p.name + ' endi sizniki!'); return true;
  }
  addToGarage(car) {
    if (car.owned) return true;
    if (this.garage.length >= this.capacity()) { this.g.ui.toast('Garaj to‘la — yangi uy sotib oling'); return false; }
    const rec = { id: this.nextCar++, type: car.type, color: car.color, tune: car.tune };
    this.garage.push(rec); car.owned = rec.id; return true;
  }
  buyVehicle(type) {
    const v = CC.DATA.vehicles[type], g = this.g, place = g.world.places.dealer;
    if (this.level < v.level) return g.ui.toast('Kerakli level: ' + v.level);
    if (this.garage.length >= this.capacity()) return g.ui.toast('Garaj to‘la — yangi uy sotib oling');
    if (!this.pay(v)) return;
    const car = new CC.Car(g, type, 0, 0, 0, this.paintChoice || CC.DATA.paints[0]); this.addToGarage(car);
    this.deliverCar(car.owned, place.park); g.ui.toast(v.name + ' sotib olindi!'); g.net.emit('vehicle:bought', { type });
  }
  /* garajdagi mashinani joyga chiqarish */
  deliverCar(recId, spot) {
    const g = this.g, rec = this.garage.find(r => r.id === recId); if (!rec) return null;
    for (const c of g.traffic.cars.slice()) if (c !== g.player.car && (c.owned === recId || (CC.dist(c.x, c.z, spot.x, spot.z) < 5 && c.mode !== 'ai' && !c.mission))) g.traffic.remove(c);
    if (g.player.car && g.player.car.owned === recId) { g.ui.toast('Siz hozir shu mashinadasiz'); return g.player.car; }
    const car = new CC.Car(g, rec.type, spot.x, spot.z, spot.yaw, rec.color); car.tune = rec.tune; car.owned = rec.id; car.keep = true; car.hp = car.maxHp(); return g.traffic.add(car);
  }
  sync(car) { const r = car.owned && this.garage.find(r => r.id === car.owned); if (r) { r.color = car.color; r.tune = car.tune; } }
  sell(recId) {
    const i = this.garage.findIndex(r => r.id === recId); if (i < 0) return;
    const r = this.garage[i], price = Math.max(500, CC.DATA.vehicles[r.type].price * .5 | 0); this.garage.splice(i, 1);
    for (const c of this.g.traffic.cars.slice()) if (c.owned === recId) { if (c === this.g.player.car) c.owned = null; else this.g.traffic.remove(c); }
    this.earn(price, 'Mashina sotildi');
  }
  rob(id) {
    if ((this.robbed[id] || 0) > this.clock) return this.g.ui.toast('Kassa hali bo‘sh. Keyinroq keling.');
    this.robbed[id] = this.clock + 180; this.earn(CC.rand(700, 1600), 'Kassa o‘marildi'); this.xp(80); this.g.police.setWanted(2); this.g.crowd.panic(this.g.player.x, this.g.player.z, 40);
  }
  update(dt) {
    this.clock += dt; this.tick += dt;
    if (this.tick >= 60) { this.tick = 0; for (const id of this.owned) { const p = CC.DATA.properties[id]; if (p.income) this.stash[id] = Math.min(p.income * 10, (this.stash[id] || 0) + p.income); } }
  }
  collect(id) { const n = this.stash[id] || 0; if (!n) return this.g.ui.toast('Daromad hali yig‘ilmadi (har daqiqada qo‘shiladi)'); this.stash[id] = 0; this.earn(n, 'Biznes daromadi'); }
};
