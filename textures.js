/* Protsedural teksturalar: har bir qatlam 256x256. Alfa kanali = deraza maskasi (tunda yonadi). */
'use strict';
CC.TEX = { WHITE: 0, ASPHALT: 1, PAVE: 2, GLASS: 3, OFFICE: 4, BRICK: 5, GRASS: 6, ROOF: 7, WATER: 8, WOOD: 9, METAL: 10, STUCCO: 11, COUNT: 12 };
CC.buildTextures = function () {
  const S = 256, T = CC.TEX, r = CC.rng(7);
  const data = new Uint8Array(S * S * 4 * T.COUNT);
  const make = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c.getContext('2d', { willReadFrequently: true }); };
  const color = make(), mask = make();
  const fill = (c, s, x = 0, y = 0, w = S, h = S) => { c.fillStyle = s; c.fillRect(x, y, w, h); };
  const noise = (amount, n = 2600, size = 3) => { for (let i = 0; i < n; i++) { const v = r() < .5 ? 0 : 255; fill(color, `rgba(${v},${v},${v},${r() * amount})`, r() * S, r() * S, 1 + r() * size, 1 + r() * size); } };
  const windows = (wall, frame, glassTop, glassBot, mx, my) => {
    fill(color, wall); noise(.08);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const px = x * 64 + mx, py = y * 64 + my, w = 64 - mx * 2, h = 64 - my * 2;
      fill(color, frame, px - 3, py - 3, w + 6, h + 6);
      const g = color.createLinearGradient(px, py, px + w * .6, py + h); g.addColorStop(0, glassTop); g.addColorStop(1, glassBot);
      fill(color, g, px, py, w, h);
      fill(color, 'rgba(255,255,255,.13)', px + w * .12, py, w * .18, h);
      fill(color, frame, px + w / 2 - 1, py, 2, h);
      fill(mask, '#fff', px, py, w, h);
    }
  };
  const layers = [
    () => fill(color, '#fff'),
    () => { fill(color, '#46474c'); noise(.22, 7000, 2); color.strokeStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 7; i++) { color.beginPath(); let x = r() * S, y = r() * S; color.moveTo(x, y); for (let k = 0; k < 6; k++) color.lineTo(x += r() * 30 - 15, y += r() * 30 - 15); color.stroke(); } },
    () => { fill(color, '#a9a59d'); noise(.14, 5000, 2); for (let i = 0; i <= S; i += 64) { fill(color, '#77736c', i - 1, 0, 3, S); fill(color, '#77736c', 0, i - 1, S, 3); } },
    () => windows('#33414f', '#1d2630', '#9fd0ee', '#26435e', 4, 5),
    () => windows('#cfc8bb', '#6e675d', '#7f9fb8', '#22303d', 13, 12),
    () => { fill(color, '#8d8178'); for (let y = 0; y < S; y += 16) for (let x = (y / 16 % 2) * 16 - 32; x < S; x += 32) { const v = r() * 40 - 20; fill(color, `rgb(${158 + v},${82 + v * .6},${62 + v * .4})`, x + 1, y + 1, 30, 14); }
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const px = x * 64 + 17, py = y * 64 + 13; fill(color, '#e8e0d0', px - 4, py - 4, 38, 46); fill(color, '#2c3e4f', px, py, 30, 38); fill(color, '#e8e0d0', px, py + 17, 30, 3); fill(mask, '#fff', px, py, 30, 17); fill(mask, '#fff', px, py + 20, 30, 18); } },
    () => { fill(color, '#4c7a35'); for (let i = 0; i < 5000; i++) fill(color, `rgba(${40 + r() * 100},${90 + r() * 110},${30 + r() * 40},.6)`, r() * S, r() * S, 2, 3 + r() * 4); },
    () => { fill(color, '#77706a'); noise(.2, 6000, 3); for (let y = 0; y < S; y += 32) fill(color, 'rgba(0,0,0,.2)', 0, y, S, 2); },
    () => { fill(color, '#17617f'); for (let i = 0; i < 500; i++) fill(color, `rgba(180,235,255,${r() * .22})`, r() * S, r() * S, 8 + r() * 30, 1 + r() * 2); },
    () => { fill(color, '#8a5d3b'); for (let x = 0; x < S; x += 32) { fill(color, '#4a301d', x, 0, 2, S); } noise(.12, 1500, 2); },
    () => { fill(color, '#9aa2a8'); for (let x = 0; x < S; x += 16) { fill(color, '#c3cacf', x, 0, 5, S); fill(color, '#6d757c', x + 11, 0, 4, S); } noise(.1, 1200); },
    () => { fill(color, '#e9e4da'); noise(.09, 7000, 2); }
  ];
  layers.forEach((draw, i) => {
    fill(mask, '#000'); draw();
    const c = color.getImageData(0, 0, S, S).data, m = mask.getImageData(0, 0, S, S).data, o = i * S * S * 4;
    for (let p = 0; p < c.length; p += 4) { data[o + p] = c[p]; data[o + p + 1] = c[p + 1]; data[o + p + 2] = c[p + 2]; data[o + p + 3] = 255 - m[p]; }
  });
  return { size: S, layers: T.COUNT, data };
};
