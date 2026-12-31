/* Telefon / planshet boshqaruvi: suzuvchi joystick, tugmalar, kamera uchun barmoq bilan surish.
   Klaviatura kodlarini taqlid qiladi, shuning uchun o'yin mantiqi o'zgarmaydi. */
'use strict';
CC.Touch = class {
  static detect() {
    try {
      if (/[?&]touch=1/.test(location.search)) return true;
      return matchMedia('(pointer:coarse)').matches || (navigator.maxTouchPoints > 0 && /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent));
    } catch (e) { return false; }
  }
  static fullscreen() {
    const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (!f) return;
    Promise.resolve(f.call(d)).then(() => screen.orientation.lock('landscape')).catch(() => { /* qo'llab-quvvatlanmaydi */ });
  }
  constructor(game) {
    this.g = game; this.on = false; this.sprint = false; this.attack = false; this.car = false; this.defaulted = false;
    this.build();
    this.first = () => { if (!this.on) this.enable(); removeEventListener('touchstart', this.first); };
    addEventListener('touchstart', this.first, { passive: true });
  }
  enable() {
    const g = this.g; this.on = true; document.body.classList.add('touch'); CC.Input.touch = true; CC.Input.unlock();
    g.renderer.maxDpr = 1.25; g.renderer.drawDist = 480;
    if (!this.defaulted) { this.defaulted = true; Object.assign(g.settings, { quality: .8, shadows: false, density: .5, music: .35, sens: 1.3 }); }
    g.applySettings();
  }
  build() {
    const I = CC.Input, g = this.g, root = document.createElement('div'); root.id = 'touch'; document.body.appendChild(root);
    const mk = (cls, html, parent = root) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; parent.appendChild(e); return e; };
    this.look = mk('zone', ''); this.zone = mk('zone stickzone', '');
    this.ghost = mk('stick ghost', '<i></i>'); this.base = mk('stick base', '<i></i>');
    const hold = (el, down, up) => {
      el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* */ } el.classList.add('down'); down(); });
      const end = () => { if (el.classList.contains('down')) { el.classList.remove('down'); if (up) up(); } };
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => el.addEventListener(n, end));
    };
    const key = code => [() => { I.keys[code] = true; I.pressed[code] = true; }, () => { I.keys[code] = false; }];
    const btn = (cls, html, [d, u]) => { const e = mk('tb ' + cls, html); hold(e, d, u); return e; };
    const tap = (cls, html, fn) => { const e = mk('tb ' + cls, html); e.addEventListener('pointerdown', ev => ev.preventDefault()); e.addEventListener('click', fn); return e; };
    this.bAtt = btn('b-att foot', '👊', [() => { this.attack = true; }, () => { this.attack = false; }]);
    this.bHand = btn('b-att car', 'BRAKE', key('Space'));
    this.bJump = btn('b-jump foot', '⤒<small>SAKRASH</small>', key('Space'));
    this.bHorn = btn('b-jump car', '📯', key('KeyH'));
    this.bE = btn('b-e', 'E', key('KeyE'));
    this.bF = btn('b-f', 'F', key('KeyF'));
    this.bRun = tap('b-run foot', '⚡<small>YUGUR</small>', () => { this.sprint = !this.sprint; this.bRun.classList.toggle('on', this.sprint); });
    this.bGun = tap('b-gun foot', '🔫<small>1 / 2</small>', () => { const p = g.player, own = [1, 2, 3, 4, 5, 6].filter(k => p.has(k)); if (!own.length) return g.ui.toast('Qurol yo‘q — qurol do‘konidan oling'); const i = own.indexOf(p.weapon); p.weapon = i < 0 ? own[0] : i + 1 < own.length ? own[i + 1] : 0; });
    this.bPause = tap('b-pause small', '☰', () => g.pause());
    this.bMap = tap('b-map small', '🗺', () => g.pause(() => g.ui.map()));
    this.bTaxi = tap('b-taxi small foot', '🚕', () => g.jobs.callTaxi()); this.bTaxi.style.left = 'calc(50% + 54px)'; this.bPhone = tap('b-taxi small foot', '📱', () => g.life.phone()); this.bPhone.style.left = 'calc(50% + 100px)';
    /* joystick */
    let pid = null, ox = 0, oy = 0; const R = 58;
    const place = (el, x, y) => { el.style.left = x + 'px'; el.style.top = y + 'px'; };
    const knob = (dx, dy) => { this.base.firstChild.style.transform = `translate(${dx}px,${dy}px)`; };
    this.zone.addEventListener('pointerdown', e => {
      if (pid !== null) return; e.preventDefault(); pid = e.pointerId; try { this.zone.setPointerCapture(pid); } catch (x) { /* */ }
      ox = e.clientX; oy = e.clientY; place(this.base, ox, oy); this.base.classList.add('active'); knob(0, 0);
    });
    this.zone.addEventListener('pointermove', e => {
      if (e.pointerId !== pid) return; let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy);
      if (d > R) { ox += dx / d * (d - R); oy += dy / d * (d - R); place(this.base, ox, oy); dx = dx / d * R; dy = dy / d * R; }
      knob(dx, dy);
      if (Math.min(1, d / R) < .14) { I.stick.x = I.stick.y = 0; } else { I.stick.x = dx / R; I.stick.y = dy / R; }
    });
    const stop = e => { if (e.pointerId !== pid) return; pid = null; I.stick.x = I.stick.y = 0; this.base.classList.remove('active'); };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => this.zone.addEventListener(n, stop));
    /* kamera */
    let lp = null, lx = 0, ly = 0;
    this.look.addEventListener('pointerdown', e => { if (lp !== null) return; e.preventDefault(); lp = e.pointerId; try { this.look.setPointerCapture(lp); } catch (x) { /* */ } lx = e.clientX; ly = e.clientY; });
    this.look.addEventListener('pointermove', e => { if (e.pointerId !== lp) return; I.mdx += (e.clientX - lx) * 1.4; I.mdy += (e.clientY - ly) * 1.4; lx = e.clientX; ly = e.clientY; });
    const end = e => { if (e.pointerId === lp) lp = null; };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => this.look.addEventListener(n, end));
    root.addEventListener('contextmenu', e => e.preventDefault());
  }
  release() { const I = CC.Input; I.stick.x = I.stick.y = 0; this.attack = false; this.sprint = false; this.bRun.classList.remove('on'); this.base.classList.remove('active'); }
  update() {
    if (!this.on) return;
    const g = this.g, I = CC.Input, play = g.state === 'play', b = document.body;
    b.classList.toggle('playing', play);
    if (!play) { this.release(); return; }
    if (innerHeight > innerWidth * 1.05 && !this.hinted) { this.hinted = true; g.ui.toast('Gorizontal holatda qulayroq, lekin portretda ham o‘ynash mumkin'); }
    const c = g.player.car, k = c || g.player.craft; b.classList.toggle('incar', !!k);
    if (!!k !== this.car) { this.car = !!k; this.sprint = false; this.bRun.classList.remove('on'); }
    I.keys.ShiftLeft = this.sprint && !k;
    if (this.attack && !k) I.clicked = true;
    const pr = g.prompt || ''; this.bE.classList.toggle('hot', pr.includes('>E<')); this.bF.classList.toggle('hot', pr.includes('>F<'));
    this.bF.innerHTML = c ? 'NITRO' : 'F'; this.bF.style.display = g.player.craft || (c && !c.tune.nitro) ? 'none' : '';
    const cr = g.player.craft, lab = cr && !cr.boat ? '▲<small>YUQORI</small>' : 'BRAKE', lab2 = cr && !cr.boat ? '▼' : '📯'; if (this.bHand.dataset.l !== lab) { this.bHand.dataset.l = lab; this.bHand.innerHTML = lab; this.bHorn.innerHTML = lab2; }
    const att = g.player.weapon ? '🔫' : '👊'; if (this.bAtt.textContent !== att) this.bAtt.textContent = att;
  }
};
