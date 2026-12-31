/* Saqlash / yuklash: localStorage + JSON fayl eksport/import. */
'use strict';
CC.Save = class {
  constructor(game) { this.g = game; this.key = 'crimecity.save.v1'; this.memory = null; }
  serialize() {
    const g = this.g, p = g.player, e = g.economy;
    return {
      version: 1, date: Date.now(),
      player: { x: p.craft ? 478 : p.x, z: p.craft ? 1055 : p.z, yaw: p.yaw, name: p.name, look: p.look, health: p.health, armor: p.armor, hasGun: p.hasGun, ammo: p.ammo },
      economy: { money: e.money, bank: e.bank, xpv: e.xpv, level: e.level, owned: e.owned, stash: e.stash, garage: e.garage, nextCar: e.nextCar, outfits: e.outfits, gems: e.gems, used: e.used },
      social: { spouse: g.social.spouse, preg: g.social.preg, day: g.social.day, kids: g.social.kids.map(k => ({ name: k.name, boy: k.boy, born: k.born })), girls: g.social.girls.map(x => ({ id: x.id, aff: x.aff, state: x.state })) }, life: g.life.ser(), guns: p.guns, loot: g.economy.loot,
      missions: g.missions.done, world: { time: g.world.time, weather: g.world.weather }, settings: g.settings
    };
  }
  read() { try { const s = localStorage.getItem(this.key); if (s) return JSON.parse(s); } catch (e) { /* localStorage yopiq */ } return this.memory; }
  write(silent) {
    const d = this.serialize(); this.memory = d; let ok = true;
    try { localStorage.setItem(this.key, JSON.stringify(d)); } catch (e) { ok = false; }
    if (!silent) this.g.ui.toast(ok ? 'O‘yin saqlandi' : 'Brauzer saqlashga ruxsat bermadi — “Eksport” tugmasidan foydalaning');
  }
  valid(d) { return !!(d && d.version === 1 && d.player && d.economy && Array.isArray(d.economy.garage) && Array.isArray(d.missions) && Number.isFinite(d.player.x)); }
  apply(d) {
    if (!this.valid(d)) { this.g.ui.toast('Saqlangan fayl yaroqsiz'); return false; }
    const g = this.g, p = g.player; g.resetEntities();
    Object.assign(p, { name: d.player.name, look: CC.People.look(d.player.look), health: d.player.health || 100, armor: d.player.armor, hasGun: d.player.hasGun, ammo: d.player.ammo, weapon: 0 });
    g.economy.reset(); Object.assign(g.economy, d.economy);
    g.economy.owned = g.economy.owned.filter(id => CC.DATA.properties[id]); g.economy.garage = g.economy.garage.filter(r => CC.DATA.vehicles[r.type]);
    g.economy.garage.forEach(r => { if (!/^#[0-9a-f]{6}$/i.test(r.color)) r.color = CC.DATA.paints[0]; r.tune = r.tune || {}; for (const k in r.tune) r.tune[k] = CC.clamp(r.tune[k] | 0, 0, 3); });
    p.guns = d.guns || {}; g.economy.loot = d.loot || {}; g.social.restore(d.social); g.life.restore(d.life);
    g.missions.done = d.missions.slice(); g.world.time = d.world.time; g.world.setWeather(d.world.weather); Object.assign(g.settings, d.settings); g.applySettings();
    p.teleport(d.player.x, d.player.z, d.player.yaw); return true;
  }
  export() {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(this.serialize(), null, 2)], { type: 'application/json' })); a.download = 'crime-city-save.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  import(done) {
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.json';
    i.onchange = () => { const f = i.files[0]; if (!f) return; f.text().then(t => { let d; try { d = JSON.parse(t); } catch (e) { d = null; } if (this.apply(d)) { this.write(true); done(); } }); };
    i.click();
  }
};
