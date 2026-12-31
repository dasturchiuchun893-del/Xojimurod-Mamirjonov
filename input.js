/* Klaviatura va sichqoncha. e.code ishlatiladi — klaviatura tili ahamiyatsiz. */
'use strict';
CC.Input = {
  keys: {}, pressed: {}, stick: { x: 0, y: 0 }, touch: false, mdx: 0, mdy: 0, wheel: 0, mouse: false, clicked: false,
  init(canvas) {
    this.canvas = canvas;
    addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT') return;
      if (['Space', 'Tab', 'KeyF', 'KeyE'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed[e.code] = true;
      this.keys[e.code] = true;
    });
    addEventListener('keyup', e => { this.keys[e.code] = false; });
    addEventListener('blur', () => { this.keys = {}; this.mouse = false; });
    addEventListener('mousemove', e => {
      if (document.pointerLockElement === canvas || this.mouse) { this.mdx += e.movementX; this.mdy += e.movementY; }
    });
    canvas.addEventListener('mousedown', e => { if (e.button === 0) { if (document.pointerLockElement === canvas) this.clicked = true; this.mouse = true; this.lock(); } });
    addEventListener('mouseup', () => { this.mouse = false; });
    canvas.addEventListener('wheel', e => { this.wheel += Math.sign(e.deltaY); }, { passive: true });
  },
  lock() {
    if (this.touch) return;
    if (document.pointerLockElement === this.canvas || !this.canvas.requestPointerLock) return;
    try { const p = this.canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ruxsat berilmadi */ }
  },
  unlock() { if (document.pointerLockElement) document.exitPointerLock(); },
  down(c) { return !!this.keys[c]; },
  hit(c) { return !!this.pressed[c]; },
  endFrame() { this.pressed = {}; this.mdx = this.mdy = this.wheel = 0; this.clicked = false; }
};
