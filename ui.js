/* Interfeys: HUD, mini-xarita, GPS, menyular va do'kon oynalari. */
'use strict';
(function () {
const $ = id => document.getElementById(id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const money = n => '$' + Math.round(n).toLocaleString('en-US');
const cost = it => it.gems ? '💎 ' + it.gems : money(it.price);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

CC.UI = class {
  constructor(game) { this.g = game; this.openedAt = 0; this.cache = {}; this.labels = []; this.current = null; this.mapImg = this.renderMap(); this.mm = $('minimap').getContext('2d'); }
  set(id, html) { if (this.cache[id] !== html) { this.cache[id] = html; $(id).innerHTML = html; } }
  toast(t) { const d = el('div', 'toast'); d.textContent = t; const box = $('toasts'); box.appendChild(d); while (box.children.length > 4) box.firstChild.remove(); setTimeout(() => d.remove(), 4000); }
  banner(title, sub, color) { const b = $('banner'); b.innerHTML = `${esc(title)}<small>${esc(sub || '')}</small>`; b.style.color = color || '#fff'; b.style.opacity = 1; clearTimeout(this.bt); this.bt = setTimeout(() => b.style.opacity = 0, 3200); }
  flash(a) { const f = $('flash'); f.style.opacity = a; clearTimeout(this.ft); this.ft = setTimeout(() => f.style.opacity = 0, 150); }
  progress(v) { $('progress').style.display = v > 0 ? 'block' : 'none'; $('progress').firstChild.style.width = Math.min(100, v * 100) + '%'; }
  hud(show) { $('hud').classList.toggle('hidden', !show); if (!show) $('labels').innerHTML = '', this.labels = []; }

  renderMap() {
    const W = this.g.world, c = document.createElement('canvas'), size = W.mapMax - W.min; c.width = c.height = size; const x = c.getContext('2d'); x.translate(-W.min, -W.min);
    x.fillStyle = '#145a78'; x.fillRect(W.min, W.min, size, size);
    x.fillStyle = '#c9b48a'; x.fillRect(-40, -40, W.SIZE + 80, W.SIZE + 190);
    x.fillStyle = '#e8d6a0'; x.fillRect(-40, W.SIZE + 56, W.SIZE + 80, 94); x.fillStyle = '#555a63'; x.fillRect(70, W.SIZE + 24, 820, 20); x.fillRect(70, W.SIZE + 8, 230, 16);
    x.fillStyle = '#8a6a3b'; x.fillRect(470, W.SIZE + 100, 16, 145); x.fillStyle = '#6f8bc9'; for (const px of [420, 480, 540]) { x.beginPath(); x.arc(px, W.SIZE + 70, 9, 0, 7); x.fill(); }
    x.fillStyle = '#4a4f5c'; x.fillRect(-8, -8, W.SIZE + 16, W.SIZE + 16);
    for (let i = 0; i < W.N; i++) for (let j = 0; j < W.N; j++) { x.fillStyle = W.isPark(i, j) ? '#3f8a45' : { downtown: '#1d2433', industrial: '#33302b', suburb: '#2c3d2c', midtown: '#262b36' }[W.district(i, j)]; x.fillRect(i * W.CELL + 8, j * W.CELL + 8, W.CELL - 16, W.CELL - 16); }
    x.fillStyle = '#78829a'; for (const [a, b, d, e] of W.buildings) x.fillRect(a, b, d - a, e - b);
    return c;
  }
  blips() {
    const g = this.g, W = g.world, list = [];
    for (const p of Object.values(W.places)) { const pr = CC.DATA.properties[p.id]; list.push({ x: p.x, z: p.z, t: p.letter, c: pr && !g.economy.has(p.id) ? '#8a8f99' : p.color, name: p.name }); }
    if (!g.missions.active) for (const m of g.missions.available()) { const q = m.start(g); list.push({ x: q.x, z: q.z, t: m.main ? '★' : '!', c: m.main ? '#ffd23f' : '#35e0ff', name: m.name, mission: m }); }
    else { const s = g.missions.active.step; const pts = s.t === 'collect' ? s.pts : [g.missions.target()].filter(Boolean); for (const q of pts) list.push({ x: q.x, z: q.z, t: '◆', c: '#ffd23f', name: 'Nishon', pin: true }); }
    if (g.waypoint) list.push({ x: g.waypoint.x, z: g.waypoint.z, t: '⚑', c: '#ff2e93', name: 'Belgi', pin: true });
    for (const o of CC.Coast.pois) list.push(o);
    for (const o of g.social.blips()) list.push(o);
    for (const c of g.police.cars()) list.push({ x: c.x, z: c.z, dot: Math.floor(g.time * 4) % 2 ? '#ff3040' : '#3070ff' });
    for (const c of g.traffic.cars) if (c.owned && c !== g.player.car) list.push({ x: c.x, z: c.z, dot: '#7dff8a' });
    return list;
  }
  drawRoute(x, width) {
    const r = this.g.gps; if (!r) return; x.strokeStyle = '#ff2e93'; x.lineWidth = width; x.lineJoin = x.lineCap = 'round'; x.beginPath(); r.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
  }
  minimap() {
    const g = this.g, p = g.player, x = this.mm, W = g.world, S = 220, zoom = p.craft ? .75 : p.car ? 1.05 : 1.45, rot = p.camYaw - Math.PI;
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#145a78'; x.fillRect(0, 0, S, S);
    x.translate(S / 2, S / 2); x.rotate(rot); x.scale(zoom, zoom); x.translate(-p.x, -p.z);
    x.drawImage(this.mapImg, W.min, W.min); this.drawRoute(x, 4.5 / zoom);
    const cos = Math.cos(rot), sin = Math.sin(rot);
    for (const b of this.blips()) {
      let dx = (b.x - p.x) * zoom, dz = (b.z - p.z) * zoom, sx = dx * cos - dz * sin, sy = dx * sin + dz * cos; const d = Math.hypot(sx, sy);
      if (d > 98) { if (!b.pin && b.t !== '★') continue; sx *= 98 / d; sy *= 98 / d; }
      x.setTransform(1, 0, 0, 1, S / 2 + sx, S / 2 + sy); this.icon(x, b, 8);
    }
    x.setTransform(1, 0, 0, 1, S / 2, S / 2); x.rotate(rot + Math.PI - (p.car || p.craft ? (p.car || p.craft).yaw : p.yaw)); this.arrow(x);
    x.setTransform(1, 0, 0, 1, S / 2, S / 2); x.rotate(rot); x.fillStyle = '#fff'; x.font = 'bold 12px sans-serif'; x.textAlign = 'center'; x.fillText('N', 0, -96);
  }
  arrow(x) { x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, -9); x.lineTo(6.5, 7); x.lineTo(0, 3.5); x.lineTo(-6.5, 7); x.closePath(); x.fill(); x.stroke(); }
  icon(x, b, r) {
    x.beginPath(); x.arc(0, 0, b.dot ? r * .55 : r, 0, 7); x.fillStyle = b.dot || b.c; x.fill(); x.lineWidth = 1; x.strokeStyle = '#000'; x.stroke();
    if (b.t) { x.fillStyle = '#111'; x.font = `bold ${r * 1.35}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(b.t, 0, 1); }
  }

  update() {
    const g = this.g, p = g.player, e = g.economy, W = g.world, pol = g.police;
    const h = Math.floor(W.time), mi = Math.floor((W.time % 1) * 60);
    this.set('clock', `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')} • ${{ clear: '☀ Ochiq', cloudy: '☁ Bulutli', rain: '🌧 Yomg‘ir', fog: '🌫 Tuman' }[W.weather]}`);
    this.set('money', money(e.money));
    this.set('stars', '<b>' + '★'.repeat(pol.stars) + '</b>' + '★'.repeat(5 - pol.stars));
    $('stars').classList.toggle('blink', pol.stars > 0 && !pol.seen);
    $('hpbar').style.width = p.health + '%'; $('arbar').style.width = p.armor + '%'; $('xpbar').style.width = (e.xpv / e.need() * 100) + '%';
    this.set('level', `Level ${e.level} • ${e.xpv}/${e.need()} XP`);
    this.set('weapon', p.weapon ? `🔫 ${CC.DATA.weapons[p.weapon].name}: ${p.ammo}` : '✊ Musht' + (p.hasGun || Object.values(p.guns || {}).some(Boolean) ? ' (2–7 — qurol)' : ''));
    this.set('district', W.districtName(p.x, p.z));
    this.set('objective', g.missions.hud() || g.jobs.hud() || g.life.hud() || (pol.stars && !pol.seen ? `<h4>YASHIRINYAPSIZ</h4>${Math.max(0, Math.ceil(pol.escapeTime() - pol.hidden))} s ko‘zga ko‘rinmang` : ''));
    this.set('speedo', p.craft ? `${Math.round(Math.abs(p.craft.speed()) * 3.6)}<small>km/soat • ${esc(p.craft.spec.name)}${p.craft.boat ? '' : ' • Balandlik ' + Math.round(p.craft.alt()) + ' m'}${p.craft.kind === 'plane' ? ' • Gaz ' + Math.round(p.craft.thr * 100) + '%' : ''}</small>` : p.car ? `${Math.round(Math.abs(p.car.speed()) * 3.6)}<small>km/soat • ${esc(p.car.spec.name)} • HP ${Math.ceil(p.car.hp / p.car.maxHp() * 100)}%${p.car.tune.nitro ? ' • Nitro ' + (p.car.nitro | 0) + '%' : ''}</small>` : '');
    this.set('prompt', g.prompt || '');
    this.set('fps', g.settings.fps ? Math.round(g.fps) + ' FPS' : '');
    $('crosshair').style.display = !p.car && !p.craft && p.weapon ? 'block' : 'none';
    this.minimap(); this.worldLabels();
  }
  worldLabels() {
    const g = this.g, items = [];
    for (const p of Object.values(g.world.places)) if (CC.dist(p.x, p.z, g.player.x, g.player.z) < 55) items.push([p.name, p.x, 4.2, p.z, p.color]);
    for (const o of CC.Coast.pois) if (CC.dist(o.x, o.z, g.player.x, g.player.z) < 70) items.push([o.name, o.x, 5, o.z, o.c]);
    for (const l of g.social.labels()) items.push(l);
    if (!g.missions.active) for (const m of g.missions.available()) { const q = m.start(g); if (CC.dist(q.x, q.z, g.player.x, g.player.z) < 45) items.push([(m.main ? '★ ' : '! ') + m.name, q.x, 3, q.z, m.main ? '#ffd23f' : '#35e0ff']); }
    const box = $('labels');
    while (this.labels.length < items.length) this.labels.push(box.appendChild(el('div', 'label')));
    this.labels.forEach((l, i) => {
      const it = items[i], s = it && g.renderer.project(it[1], it[2], it[3]);
      if (!s) { l.style.display = 'none'; return; }
      l.style.display = ''; l.style.left = s[0] + 'px'; l.style.top = s[1] + 'px'; if (l.textContent !== it[0]) l.textContent = it[0]; l.style.color = it[4];
    });
  }

  /* ---------- oynalar ---------- */
  close() { this.current = null; $('screen').className = 'hidden'; $('screen').innerHTML = ''; }
  open(render, side) {
    this.current = render; this.openedAt = performance.now(); const s = $('screen'), old = s.firstChild, scroll = old ? old.scrollTop : 0;
    s.className = side ? 'side' : ''; s.innerHTML = ''; const p = el('div', 'panel'); s.appendChild(p); render(p); p.scrollTop = scroll;
  }
  refresh() { if (this.current) this.open(this.current, $('screen').className === 'side'); }
  btn(label, fn, opts = {}) { const b = el('button', opts.on ? 'on' : '', label); b.disabled = !!opts.disabled; b.onclick = () => { if (performance.now() - this.openedAt < 250) return; CC.Audio.init(); fn(); }; return b; }
  row(p, title, sub, ...buttons) { const r = el('div', 'row'), t = el('div', 'grow', `<b>${title}</b>${sub ? `<small>${sub}</small>` : ''}`); r.appendChild(t); buttons.forEach(b => r.appendChild(b)); p.appendChild(r); return r; }
  swatches(p, label, colors, value, pick) {
    const box = el('div', 'swatches');
    for (const c of colors) { const b = this.btn('', () => { pick(c); this.refresh(); }); b.className = 'swatch' + (c === value ? ' on' : ''); b.style.background = c; box.appendChild(b); }
    this.row(p, label, '', box);
  }
  options(p, label, names, value, pick) { this.row(p, label, '', ...names.map((n, i) => this.btn(n, () => { pick(i); this.refresh(); }, { on: i === value }))); }

  mainMenu() {
    const g = this.g;
    this.open(p => {
      p.appendChild(el('div', 'title', 'CRIME CITY')); p.appendChild(el('div', 'sub', 'Ochiq dunyo • Missiyalar • Politsiya • Biznes'));
      const m = el('div', 'menu');
      if (g.save.read()) m.appendChild(this.btn('▶ Davom etish', () => g.continueGame()));
      m.appendChild(this.btn('★ Yangi o‘yin', () => g.newGame()));
      if (!PWA.isApp()) m.appendChild(this.btn('📲 Telefon / kompyuterga yuklash', () => PWA.install(t => this.toast(t))));
      m.appendChild(this.btn('📂 Saqlangan faylni yuklash', () => g.save.import(() => g.play())));
      if (document.fullscreenEnabled) m.appendChild(this.btn('⛶ To‘liq ekran', () => CC.Touch.fullscreen()));
      m.appendChild(this.btn('⚙ Sozlamalar', () => this.settings(() => this.mainMenu())));
      m.appendChild(this.btn('⌨ Boshqaruv', () => this.controls(() => this.mainMenu())));
      p.appendChild(m);
    });
  }
  appearance(p) {
    const g = this.g, L = g.player.look, D = CC.DATA;
    this.swatches(p, 'Teri', D.skins, L.skin, v => L.skin = v);
    this.options(p, 'Soch', D.hairStyles, L.hairStyle, v => L.hairStyle = v);
    this.swatches(p, 'Soch rangi', D.hairColors, L.hair, v => L.hair = v);
  }
  creator() {
    const g = this.g, L = g.player.look, D = CC.DATA;
    this.open(p => {
      p.appendChild(el('h2', '', 'Personaj yaratish'));
      const name = el('input'); name.type = 'text'; name.maxLength = 18; name.value = g.player.name; name.oninput = () => g.player.name = name.value; this.row(p, 'Ism', '', name);
      this.options(p, 'Jins', ['Erkak', 'Ayol'], L.gender === 'f' ? 1 : 0, v => { L.gender = v ? 'f' : 'm'; L.glb = v ? 'woman1' : 'adventurer'; });
      { const SK = [['adventurer', 'Sarguzashtchi', 'm'], ['man', 'Yigit', 'm'], ['business', 'Biznesmen', 'm'], ['worker', 'Ishchi', 'm'], ['farmer', 'Fermer', 'm'], ['punk', 'Pank', 'm'], ['woman1', 'Ayol 1', 'f'], ['woman2', 'Ayol 2', 'f']].filter(x => x[2] === (L.gender === 'f' ? 'f' : 'm')); if (!L.glb) L.glb = SK[0][0]; this.options(p, 'Skin (personaj)', SK.map(x => x[1]), Math.max(0, SK.findIndex(x => x[0] === L.glb)), i => { L.glb = SK[i][0]; }); }
      this.options(p, 'Qomat', ['Ozg‘in', 'O‘rtacha', 'Yirik'], L.build | 0, v => L.build = v);
      this.appearance(p);
      { const W = D.wardrobe; this.options(p, 'Ustki kiyim', Object.values(W.tops).map(x => x.name), Object.keys(W.tops).indexOf(L.top), i => L.top = Object.keys(W.tops)[i]); this.options(p, 'Pastki kiyim', Object.values(W.bottoms).map(x => x.name), Object.keys(W.bottoms).indexOf(L.bottom), i => L.bottom = Object.keys(W.bottoms)[i]); this.options(p, 'Poyabzal turi', Object.values(W.shoes).map(x => x.name), Object.keys(W.shoes).indexOf(L.shoeType), i => L.shoeType = Object.keys(W.shoes)[i]); }
      this.swatches(p, 'Ko‘ylak', D.clothColors, L.shirt, v => L.shirt = v);
      this.swatches(p, 'Shim', D.clothColors, L.pants, v => L.pants = v);
      this.swatches(p, 'Poyabzal', D.clothColors, L.shoes, v => L.shoes = v);
      this.options(p, 'Bosh kiyim', D.hats, L.hat, v => L.hat = v);
      this.options(p, 'Ko‘zoynak', ['Yo‘q', 'Oddiy', 'Quyosh'], L.glasses | 0, v => L.glasses = v);
      this.row(p, '', '', this.btn('Orqaga', () => g.toMenu()), this.btn('O‘YINNI BOSHLASH ▶', () => g.beginStory()));
    }, true);
  }
  controls(back) {
    this.open(p => {
      p.appendChild(el('h2', '', 'Boshqaruv'));
      const touch = [['Chap barmoq (chap yarmi)', 'Joystick: yurish; mashinada — rul (o‘ng/chap) va gaz (tepa/past)'], ['O‘ng barmoq (bo‘sh joy)', 'Kamerani aylantirish'], ['👊 / 🔫', 'Zarba yoki otish (ushlab turing)'], ['⤒', 'Sakrash'], ['⚡', 'Yugurishni yoqish/o‘chirish'], ['E', 'Mashinaga chiqish / tushish'], ['F', 'Missiya, do‘kon, nitro'], ['BRAKE', 'Mashinada qo‘l tormozi (drift)'], ['☰ / 🗺', 'Menyu / xarita']];
      const rows = CC.Input.touch ? touch : [['W A S D', 'Harakat / haydash'], ['Sichqoncha', 'Kamera (o‘yin oynasini bir marta bosing)'], ['Shift', 'Yugurish'], ['Space', 'Sakrash / mashinada qo‘l tormozi'], ['E', 'Mashinaga chiqish / tushish'], ['F', 'Maxsus harakat: missiya, do‘kon, nitro; bo‘sh joyda zarba / signal'], ['Chap tugma', 'Zarba yoki otish'], ['1 / 2', 'Musht / blaster'], ['M', 'Katta xarita va GPS belgisi'], ['J', 'Missiyalar'], ['R', 'Radio'], ['H', 'Signal'], ['G', 'Garajdagi mashinani chaqirish'], ['G‘ildirak', 'Kamera masofasi'], ['Esc / P', 'Menyu']];
      p.appendChild(el('table', '', rows.map(r => `<tr><td><kbd>${r[0]}</kbd></td><td>${r[1]}</td></tr>`).join('')));
      this.row(p, '', '', this.btn('Orqaga', back));
    });
  }
  premium(back) {
    const g = this.g, e = g.economy, P = CC.PAY;
    this.open(p => {
      p.appendChild(el('h2', '', '💎 Premium do‘kon'));
      this.row(p, 'Sizda', '', el('b', '', '💎 ' + (e.gems | 0)));
      p.appendChild(el('small', '', 'Premium narsalar (💎): Tank, Vortex X, Falcon GT, Mustang-X, Snayper, AK, Ov karabini, Husky va Shiba iti.'));
      p.appendChild(el('h3', '', '💎 sotib olish'));
      for (const k of P.packs) this.row(p, `💎 ${k.gems}`, k.price, this.btn('Sotib olish', () => { if (!P.checkout(k)) this.toast('To‘lov tizimi hali ulanmagan (src/pay.js)'); }));
      p.appendChild(el('h3', '', 'Kod kiritish'));
      const inp = el('input'); inp.type = 'text'; inp.maxLength = 24; inp.placeholder = 'Kod';
      this.row(p, 'Promo / to‘lov kodi', '', inp, this.btn('Faollashtirish', () => { const n = P.redeem(inp.value, e); if (n) { e.gems = (e.gems | 0) + n; this.toast('+💎 ' + n); this.refresh(); } else this.toast('Kod noto‘g‘ri yoki ishlatilgan'); }));
      this.row(p, '', '', this.btn('Orqaga', back));
    });
  }
  settings(back) {
    const g = this.g, s = g.settings;
    this.open(p => {
      p.appendChild(el('h2', '', 'Sozlamalar'));
      const level = (label, key, vals, names) => this.options(p, label, names, vals.indexOf(s[key]), i => { s[key] = vals[i]; g.applySettings(); });
      level('Grafika sifati', 'quality', [.6, .8, 1], ['Past', 'O‘rta', 'Yuqori']);
      level('Soyalar', 'shadows', [false, true], ['O‘chiq', 'Yoniq']);
      level('Tirbandlik va odamlar', 'density', [.5, 1, 1.5], ['Kam', 'O‘rta', 'Ko‘p']);
      level('Ovoz', 'volume', [0, .35, .7, 1], ['0', '35%', '70%', '100%']);
      level('Musiqa', 'music', [0, .25, .45, .8], ['0', '25%', '45%', '80%']);
      level('Kamera sezgirligi', 'sens', [.6, 1, 1.3, 1.6], ['Past', 'O‘rta', 'Baland', 'Yuqori']);
      if (CC.Input.touch) level('Tugmalar hajmi', 'tsize', [.85, 1, 1.2], ['Kichik', 'O‘rta', 'Katta']);
      level('FPS ko‘rsatish', 'fps', [false, true], ['Yo‘q', 'Ha']);
      this.options(p, 'Radio', ['O‘chiq', 'Neon', 'Lo-fi', 'Bass'], CC.Audio.station, i => CC.Audio.station = i);
      this.row(p, '', '', this.btn('Orqaga', back));
    });
  }
  pause(tab = 'main') {
    const g = this.g;
    if (tab === 'map') return this.map();
    if (tab === 'missions') return this.missionList();
    this.open(p => {
      p.appendChild(el('h2', '', 'PAUZA'));
      const m = el('div', 'menu');
      m.appendChild(this.btn('▶ Davom etish', () => g.resume()));
      m.appendChild(this.btn('🗺 Xarita', () => this.map()));
      m.appendChild(this.btn('★ Missiyalar', () => this.missionList()));
      m.appendChild(this.btn('🚗 Garaj va mulklar', () => this.assets()));
      m.appendChild(this.btn('💎 Premium do‘kon', () => this.premium(() => this.pause())));
      m.appendChild(this.btn('💾 Saqlash', () => g.save.write()));
      m.appendChild(this.btn('📂 Yuklash', () => { if (g.save.apply(g.save.read())) g.resume(); }, { disabled: !g.save.read() }));
      m.appendChild(this.btn('⬇ Eksport (JSON)', () => g.save.export()));
      m.appendChild(this.btn('⬆ Import (JSON)', () => g.save.import(() => g.resume())));
      if (document.fullscreenEnabled) m.appendChild(this.btn('⛶ To‘liq ekran', () => CC.Touch.fullscreen()));
      m.appendChild(this.btn('⚙ Sozlamalar', () => this.settings(() => this.pause())));
      m.appendChild(this.btn('⌨ Boshqaruv', () => this.controls(() => this.pause())));
      m.appendChild(this.btn('⏏ Bosh menyu', () => { g.save.write(true); g.toMenu(); }));
      p.appendChild(m);
    });
  }
  map() {
    const g = this.g, W = g.world;
    this.open(p => {
      p.appendChild(el('h2', '', 'Xarita — bosib GPS belgisini qo‘ying'));
      const c = el('canvas'); c.id = 'bigmap'; const S = Math.floor(Math.min(innerHeight * (CC.Input.touch ? .55 : .68), innerWidth * .8, 700)); c.width = c.height = S; p.appendChild(c);
      const draw = () => {
        const x = c.getContext('2d'), k = S / (W.mapMax - W.min); x.setTransform(k, 0, 0, k, -W.min * k, -W.min * k); x.drawImage(this.mapImg, W.min, W.min); this.drawRoute(x, 3 / k);
        for (const b of this.blips()) { x.setTransform(1, 0, 0, 1, (b.x - W.min) * k, (b.z - W.min) * k); this.icon(x, b, 8); }
        const pl = g.player; x.setTransform(1.3, 0, 0, 1.3, (pl.x - W.min) * k, (pl.z - W.min) * k); x.rotate(Math.PI - pl.yaw); this.arrow(x);
      };
      c.onclick = ev => { const r = c.getBoundingClientRect(); g.waypoint = { x: W.min + (ev.clientX - r.left) / r.width * (W.mapMax - W.min), z: W.min + (ev.clientY - r.top) / r.height * (W.max - W.min) }; g.updateGPS(); draw(); };
      draw();
      p.appendChild(el('small', '', 'U uy • B biznes • $ bank • P politsiya • H shifoxona • A avtosalon • T tuning • K kiyim • Q qurol • ★ asosiy • ! qo‘shimcha'));
      this.row(p, '', '', this.btn('Belgini o‘chirish', () => { g.waypoint = null; g.updateGPS(); draw(); }), this.btn('Yopish', () => g.resume()));
    });
  }
  missionList() {
    const g = this.g, ms = g.missions;
    this.open(p => {
      p.appendChild(el('h2', '', 'Missiyalar'));
      p.appendChild(el('small', '', `Asosiy syujet: ${ms.done.length}/${CC.MISSIONS.filter(m => m.main).length}`));
      if (ms.active) this.row(p, 'Joriy: ' + ms.active.m.name, ms.active.step.text, this.btn('Bekor qilish', () => { ms.fail('Bekor qilindi'); this.refresh(); }));
      for (const m of ms.available()) this.row(p, (m.main ? '★ ' : '! ') + m.name, m.desc + (m.level ? ` (Level ${m.level}+)` : ''), this.btn('GPS', () => { g.waypoint = m.start(g); g.updateGPS(); g.resume(); }, { disabled: !!ms.active }));
      this.row(p, '', 'Missiyani boshlash uchun uning belgisiga borib F bosing.', this.btn('Yopish', () => g.resume()));
    });
  }
  assets() {
    const g = this.g, e = g.economy;
    this.open(p => {
      p.appendChild(el('h2', '', `Garaj (${e.garage.length}/${e.capacity()})`));
      if (!e.garage.length) p.appendChild(el('small', '', 'Garaj bo‘sh. Avtosalondan sotib oling yoki mashinani uyingiz oldiga olib kelib saqlang.'));
      for (const r of e.garage) this.row(p, CC.DATA.vehicles[r.type].name, `<span style="color:${r.color}">⬤</span> tuning: ${Object.values(r.tune).reduce((a, b) => a + b, 0)}`, this.btn('Yoniga chaqirish ($100)', () => { if (g.summon(r.id)) g.resume(); }), this.btn('Sotish', () => { e.sell(r.id); this.refresh(); }));
      p.appendChild(el('h2', '', 'Mulklar'));
      for (const id of e.owned) { const d = CC.DATA.properties[id]; this.row(p, d.name, d.income ? `Daromad ${money(d.income)}/daqiqa • yig‘ilgan ${money(e.stash[id] || 0)}` : `Garaj: ${d.garage} o‘rin`, this.btn('GPS', () => { g.waypoint = g.world.places[id]; g.updateGPS(); g.resume(); })); }
      this.row(p, '', '', this.btn('Orqaga', () => this.pause()));
    });
  }
  taxi() {
    const g = this.g, p = g.player, list = g.jobs.dests().map(d => Object.assign(d, { dist: CC.dist(d.x, d.z, p.x, p.z) })).filter(d => d.dist > 25).sort((a, b) => a.dist - b.dist);
    this.open(pn => {
      pn.appendChild(el('h2', '', '🚕 Taksi')); pn.appendChild(el('small', '', `Naqd: ${money(g.economy.money)} • Manzilni tanlang`));
      for (const d of list) { const fare = Math.max(20, Math.round(d.dist * .05)); this.row(pn, d.n, `${Math.round(d.dist)} m`, this.btn(money(fare), () => g.jobs.start(d), { disabled: g.economy.money < fare })); }
      this.row(pn, '', '', this.btn('Bekor qilish', () => g.resume()));
    }, false);
  }
  shop(id) {
    const g = this.g, e = g.economy, pl = g.player, place = g.world.places[id], D = CC.DATA;
    const act = fn => () => { fn(); this.refresh(); };
    g.shopView = id === 'clothing' ? 'char' : id === 'dealer' ? 'car' : null; if (id === 'dealer' && !g.shopCar) g.shopCar = 'sedan';
    if (id === 'clothing') { const q = g.player; q.yaw = Math.PI; q.move = 0; }
    this.open(p => {
      p.appendChild(el('h2', '', place.name)); p.appendChild(el('small', '', `Naqd: ${money(e.money)} • Level ${e.level}`));
      const prop = D.properties[id];
      if (prop) {
        if (!e.has(id)) {
          this.row(p, 'Sotib olish', prop.income ? `Daromad: ${money(prop.income)}/daqiqa` : `Garaj: ${prop.garage} o‘rin`, this.btn(money(prop.price), act(() => e.buyProperty(id))));
          if (prop.kind === 'business') this.row(p, 'Kassani o‘marish', '2 yulduzli qidiruv boshlanadi', this.btn('O‘marish', () => { g.resume(); e.rob(id); }));
        } else if (prop.income) this.row(p, 'Daromadni olish', money(e.stash[id] || 0), this.btn('Olish', act(() => e.collect(id))));
        else {
          this.row(p, 'Dam olish', '8 soat o‘tadi, sog‘liq tiklanadi, o‘yin saqlanadi', this.btn('Uxlash', act(() => { if (g.police.stars) return this.toast('Qidiruvda uxlab bo‘lmaydi'); g.world.time = (g.world.time + 8) % 24; pl.health = 100; g.save.write(); })));
          for (const r of e.garage) this.row(p, D.vehicles[r.type].name, 'Garajdan chiqarish', this.btn('Chiqarish', () => { e.deliverCar(r.id, place.park); g.resume(); }));
        }
        if (e.has(id) && pl.car && !pl.car.owned) this.row(p, 'Joriy mashinani garajga qo‘shish', pl.car.spec.name, this.btn('Saqlash', act(() => { if (pl.car.mission) return this.toast('Missiya mashinasini saqlab bo‘lmaydi'); if (e.addToGarage(pl.car)) { pl.car.keep = true; this.toast('Garajga qo‘shildi'); } })));
      }
      if (id === 'dealer') {
        this.swatches(p, 'Rang', D.paints, e.paintChoice || D.paints[0], v => e.paintChoice = v);
        for (const [type, v] of Object.entries(D.vehicles)) if (v.price) this.row(p, v.name, `Maks ${Math.round(v.top * 3.6)} km/soat • HP ${v.hp} • Level ${v.level}+`, this.btn('👁', () => { g.shopCar = type; }), this.btn(cost(v), act(() => e.buyVehicle(type)), { disabled: e.level < v.level }));
      }
      if (id === 'tuning') {
        const c = pl.car;
        if (g.police.stars) this.row(p, 'Tez bo‘yash', 'Politsiya izingizni yo‘qotadi', this.btn(money(400 * g.police.stars), act(() => { if (!c) return this.toast('Mashinada keling'); if (e.spend(400 * g.police.stars)) { c.color = CC.pick(D.paints); e.sync(c); g.police.clear(); this.toast('Qidiruv bekor qilindi'); } })));
        if (!c) p.appendChild(el('p', '', 'Tuning uchun ustaxonaga mashinada keling.'));
        else {
          this.row(p, 'Ta’mirlash', `HP ${Math.ceil(c.hp)}/${Math.ceil(c.maxHp())}`, this.btn('$300', act(() => { if (e.spend(300)) { c.hp = c.maxHp(); c.dead = false; } })));
          for (const t of D.tuning) { const lv = c.lvl(t.key), cost = t.price * (lv + 1); this.row(p, `${t.name} ${'■'.repeat(lv)}${'□'.repeat(t.max - lv)}`, t.desc, this.btn(lv >= t.max ? 'MAKS' : money(cost), act(() => { if (e.spend(cost)) { c.tune[t.key] = lv + 1; if (t.key === 'armor') c.hp = c.maxHp(); e.sync(c); } }), { disabled: lv >= t.max })); }
          this.swatches(p, 'Bo‘yoq ($200)', D.paints, c.color, v => { if (v !== c.color && e.spend(200)) { c.color = v; e.sync(c); } });
          if (!c.owned) this.row(p, '', 'O‘zgarishlar doimiy bo‘lishi uchun mashinani uyda garajga qo‘shing.');
        }
      }
      if (id === 'clothing') {
        const W = D.wardrobe, own = k => e.outfits.includes(k), L = pl.look, lab = (n, k, price) => n + (own(k) || !price ? '' : ' $' + price);
        const take = (k, price, apply) => () => { if (!own(k) && price) { if (!e.spend(price)) return; e.outfits.push(k); } apply(); this.refresh(); };
        p.appendChild(el('h3', '', 'Tayyor to‘plamlar'));
        for (const o of D.outfits) { const k = 'out:' + o.name; this.row(p, o.name, own(k) ? 'Sizda bor' : '', this.btn(own(k) ? 'Kiyish' : money(o.price), take(k, o.price, () => Object.assign(L, o.look)))); }
        p.appendChild(el('h3', '', 'O‘zingiz tanlang'));
        const group = (label, cat, field, colorField, colors) => {
          const keys = Object.keys(W[cat]);
          this.row(p, label, '', ...keys.map(key => { const it = W[cat][key], k = cat + ':' + key; return this.btn(lab(it.name, k, it.price), take(k, it.price, () => L[field] = key), { on: L[field] === key }); }));
          this.swatches(p, label + ' rangi', colors, L[colorField], v => L[colorField] = v);
        };
        group('Ustki kiyim', 'tops', 'top', 'shirt', D.clothColors); group('Pastki kiyim', 'bottoms', 'bottom', 'pants', D.clothColors); group('Poyabzal', 'shoes', 'shoeType', 'shoes', D.clothColors);
        this.row(p, 'Bosh kiyim', '', ...W.hats.map((it, i) => this.btn(lab(it.name, 'hat:' + i, it.price), take('hat:' + i, it.price, () => L.hat = i), { on: (L.hat | 0) === i })));
        this.row(p, 'Ko‘zoynak', '', ...W.glasses.map((it, i) => this.btn(lab(it.name, 'gl:' + i, it.price), take('gl:' + i, it.price, () => L.glasses = i), { on: (L.glasses | 0) === i })));
        this.options(p, 'Jins', ['Erkak', 'Ayol'], L.gender === 'f' ? 1 : 0, v => L.gender = v ? 'f' : 'm');
        this.options(p, 'Qomat', ['Ozg‘in', 'O‘rtacha', 'Yirik'], L.build | 0, v => L.build = v);
        this.appearance(p);
      }
      if (id === 'gunshop') {
        for (let k = 1; k <= 6; k++) { const w = D.weapons[k]; this.row(p, w.name, pl.has(k) ? 'Sizda bor' : `${w.ammo} o‘q bilan • zarar ${w.dmg}${w.pellets ? ' x' + w.pellets : ''}`, this.btn(cost(w), act(() => { if (e.pay(w)) { if (k === 1) pl.hasGun = true; else (pl.guns = pl.guns || {})[k] = true; pl.ammo += w.ammo; pl.weapon = k; } }), { disabled: pl.has(k) })); }
        this.row(p, 'O‘q-dori +40', `Hozir: ${pl.ammo}`, this.btn('$300', act(() => { if (e.spend(300)) pl.ammo += 40; }), { disabled: !pl.hasGun && !Object.values(pl.guns || {}).some(Boolean) }));
        this.row(p, 'Bronejilet', '', this.btn('$800', act(() => { if (e.spend(800)) pl.armor = 100; }), { disabled: pl.armor >= 100 }));
      }
      if (id === 'hunter') {
        const loot = e.loot = e.loot || {}, SPc = CC.Wild.SP; let total = 0, cnt = 0;
        p.appendChild(el('p', '', 'O‘rmondagi hayvonlarni miltiq bilan ovlang, o‘ligiga yaqinlashib oling va shu yerda soting.'));
        for (const [t, sp] of Object.entries(SPc)) { const n = loot[t] || 0; total += n * sp.price; cnt += n; this.row(p, sp.name, n ? `${n} dona • $${sp.price}/dona` : `$${sp.price} / dona`, this.btn(n ? money(n * sp.price) : '—', act(() => { e.earn(n * sp.price, `${sp.name} sotildi`); loot[t] = 0; e.xp(n * 8); }), { disabled: !n })); }
        this.row(p, 'Hammasini sotish', `${cnt} ta o‘lja`, this.btn(money(total), act(() => { e.earn(total, 'O‘ljalar sotildi'); for (const t in loot) loot[t] = 0; e.xp(cnt * 8); }), { disabled: !cnt }));
        const w6 = D.weapons[6]; this.row(p, w6.name, pl.has(6) ? 'Sizda bor' : `${w6.ammo} o‘q • zarar ${w6.dmg}`, this.btn(cost(w6), act(() => { if (e.pay(w6)) { (pl.guns = pl.guns || {})[6] = true; pl.ammo += w6.ammo; pl.weapon = 6; } }), { disabled: pl.has(6) }));
        this.row(p, 'O‘q-dori +40', `Hozir: ${pl.ammo}`, this.btn('$300', act(() => { if (e.spend(300)) pl.ammo += 40; }), { disabled: !pl.hasGun && !Object.values(pl.guns || {}).some(Boolean) }));
      }
      if (id === 'build') {
        const J = g.jobs; p.appendChild(el('p', '', 'Prorab: gisht uyumidan gisht olib, devorga tashing. Har bir gisht — $110, smena oxirida bonus $600.'));
        this.row(p, J.job ? 'Ish davom etmoqda' : 'Qurilish ishchisi', J.job ? `Yetkazildi: ${J.job.n}/${J.job.target}` : '8 ta gisht = $880 + bonus', J.job ? this.btn('Ishni to‘xtatish', act(() => J.stop_job())) : this.btn('Ishni boshlash', () => { J.start_job(); g.resume(); }));
      }
      if (id === 'hospital') this.row(p, 'Davolanish', `Sog‘liq ${Math.ceil(pl.health)}%`, this.btn('$150', act(() => { if (e.spend(150)) pl.health = 100; }), { disabled: pl.health >= 100 }));
      if (id === 'police') this.row(p, 'Jarima to‘lash', 'Qidiruvni bekor qiladi', this.btn(money(900 * g.police.stars), act(() => { if (e.spend(900 * g.police.stars)) g.police.clear(); }), { disabled: !g.police.stars }));
      if (id === 'bank') {
        this.row(p, 'Hisobingiz', money(e.bank) + ' — bankdagi pul hibsda yo‘qolmaydi', this.btn('Hammasini qo‘yish', act(() => { e.bank += e.money; e.money = 0; })), this.btn('Hammasini olish', act(() => { e.money += e.bank; e.bank = 0; })));
      }
      if (CC.Life.ids.has(id) || id === 'stadium' || id === 'police') g.life.shop(this, p, id, act);
      this.row(p, '', '', this.btn('Chiqish', () => g.resume()));
    }, id === 'clothing' || id === 'dealer');
  }
};
})();
