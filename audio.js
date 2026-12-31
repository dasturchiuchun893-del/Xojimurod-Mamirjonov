/* Web Audio API: barcha tovushlar va musiqa real vaqtda sintez qilinadi. */
'use strict';
CC.Audio = {
  ctx: null, volume: .7, musicVolume: .45, station: 1, stations: ['O‘chiq', 'Neon FM (synthwave)', 'Tun FM (lo-fi)', 'Bass FM'],
  init() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = this.volume; this.master.connect(c.destination);
    this.music = c.createGain(); this.music.gain.value = this.musicVolume * .5; this.music.connect(this.master);
    const nb = this.noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const loop = (type, freq, filterType, ff) => {
      const g = c.createGain(); g.gain.value = 0; const f = c.createBiquadFilter(); f.type = filterType; f.frequency.value = ff;
      let s; if (type === 'noise') { s = c.createBufferSource(); s.buffer = nb; s.loop = true; } else { s = c.createOscillator(); s.type = type; s.frequency.value = freq; }
      s.connect(f); f.connect(g); g.connect(this.master); s.start(); return { s, g, f };
    };
    this.engine = loop('sawtooth', 50, 'lowpass', 420); this.engine2 = loop('square', 25, 'lowpass', 220);
    this.siren = loop('triangle', 700, 'lowpass', 2500); this.rain = loop('noise', 0, 'highpass', 1800); this.skid = loop('noise', 0, 'bandpass', 950);
    this.step = 0; this.next = c.currentTime + .1;
  },
  setVolume(v) { this.volume = v; if (this.master) this.master.gain.value = v; },
  setMusic(v) { this.musicVolume = v; if (this.music) this.music.gain.value = v * .5; },
  tone(freq, dur, type, gain, dest, when, slide) {
    const c = this.ctx; if (!c) return; const t = when || c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(dest || this.master); o.start(t); o.stop(t + dur + .02);
  },
  noise(dur, gain, type, freq, dest, when) {
    const c = this.ctx; if (!c) return; const t = when || c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.master); s.start(t, Math.random() * .5); s.stop(t + dur);
  },
  sfx(name) {
    if (!this.ctx) return;
    if (name === 'shot') { this.noise(.18, .6, 'lowpass', 2600); this.tone(160, .12, 'square', .25, null, 0, 45); }
    else if (name === 'punch') this.noise(.09, .5, 'lowpass', 500);
    else if (name === 'crash') { this.noise(.35, .7, 'lowpass', 900); this.tone(90, .25, 'sawtooth', .3, null, 0, 35); }
    else if (name === 'door') this.noise(.1, .35, 'lowpass', 300);
    else if (name === 'step') this.noise(.05, .09, 'lowpass', 700);
    else if (name === 'horn') { this.tone(392, .45, 'square', .16); this.tone(494, .45, 'square', .14); }
    else if (name === 'cash') [988, 1319, 1760].forEach((f, i) => this.tone(f, .18, 'triangle', .2, null, this.ctx.currentTime + i * .07));
    else if (name === 'win') [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .35, 'triangle', .25, null, this.ctx.currentTime + i * .12));
    else if (name === 'fail') [330, 262, 196].forEach((f, i) => this.tone(f, .4, 'sawtooth', .15, null, this.ctx.currentTime + i * .18));
    else if (name === 'nitro') this.noise(.8, .3, 'bandpass', 1500);
  },
  update(state) {
    const c = this.ctx; if (!c) return; const t = c.currentTime, set = (p, v) => p.setTargetAtTime(v, t, .06);
    const rpm = state.engine < 0 ? 0 : state.engine, gear = (rpm * 4) % 1;
    set(this.engine.s.frequency, 48 + gear * 70 + rpm * 55); set(this.engine2.s.frequency, 24 + gear * 35 + rpm * 28); set(this.engine.f.frequency, 300 + rpm * 700);
    set(this.engine.g.gain, state.engine < 0 ? 0 : .07 + rpm * .06); set(this.engine2.g.gain, state.engine < 0 ? 0 : .05);
    set(this.siren.s.frequency, 650 + 280 * Math.sin(t * 5.2)); set(this.siren.g.gain, state.siren * .09);
    set(this.rain.g.gain, state.rain * .07); set(this.skid.g.gain, state.skid ? .12 : 0);
    this.sequence(state.paused);
  },
  sequence(paused) {
    const c = this.ctx; if (!this.station || paused) { this.next = c.currentTime + .05; return; }
    const st = this.station, bpm = [0, 108, 78, 128][st], len = 60 / bpm / 4;
    if (this.next < c.currentTime - 1) this.next = c.currentTime;
    const prog = [[45, 48, 52, 43], [48, 45, 41, 43], [40, 40, 43, 38]][st - 1], hz = n => 440 * Math.pow(2, (n - 69) / 12);
    while (this.next < c.currentTime + .25) {
      const s = this.step, w = this.next, root = prog[(s >> 4) % 4], i = s % 16, M = this.music;
      if (i % (st === 2 ? 8 : 4) === 0) this.tone(130, .18, 'sine', .8, M, w, 40);
      if (i % 8 === 4) this.noise(.14, .35, 'bandpass', 1800, M, w);
      if (i % 2 === 0) this.noise(.03, st === 2 ? .07 : .13, 'highpass', 7000, M, w);
      if (st === 1 && i % 2 === 0) this.tone(hz(root - 12 + (i % 4 ? 12 : 0)), len * 1.7, 'sawtooth', .17, M, w);
      if (st === 3 && [0, 3, 6, 10, 13].includes(i)) this.tone(hz(root - 12), len * 2, 'square', .17, M, w);
      if (st === 2 && i % 8 === 0) [0, 3, 7, 10].forEach(n => this.tone(hz(root + 12 + n), len * 7, 'sine', .11, M, w));
      if (st !== 2 && i % 3 === 0) this.tone(hz(root + 12 + [0, 7, 12, 15, 10][(s / 3 | 0) % 5]), len * 1.5, 'triangle', .12, M, w);
      if (i === 0) [0, 7, 15].forEach(n => this.tone(hz(root + n), len * 15, 'triangle', .07, M, w));
      this.step++; this.next += len;
    }
  }
};
