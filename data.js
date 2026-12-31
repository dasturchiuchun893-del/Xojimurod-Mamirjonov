/* O'yin ma'lumotlari (JSON uslubida). Yangi mashina, kiyim, mulk qo'shish uchun shu faylni tahrirlang. */
'use strict';
CC.DATA = {
  vehicles: {
    sedan:  { name: 'Orion Sedan',   price: 9000,   level: 1, top: 38, acc: 13, grip: 7.5, turn: 2.1, len: 4.5, wid: 1.95, hp: 100 },
    hatch:  { name: 'Pixel Hatch',   price: 5500,   level: 1, top: 33, acc: 12, grip: 8,   turn: 2.4, len: 3.8, wid: 1.85, hp: 85 },
    suv:    { name: 'Titan SUV',     price: 18000,  level: 3, top: 36, acc: 12, grip: 7,   turn: 1.9, len: 4.8, wid: 2.15, hp: 150 },
    van:    { name: 'Mule Furgon',   price: 14000,  level: 2, top: 30, acc: 9,  grip: 6.5, turn: 1.7, len: 5.3, wid: 2.2,  hp: 170 },
    sport:  { name: 'Falcon GT',     price: 42000,  level: 4, top: 52, acc: 20, grip: 8.5, turn: 2.3, len: 4.4, wid: 2.0,  hp: 95, gems: 150 },
    super:  { name: 'Vortex X',      price: 120000, level: 7, top: 66, acc: 27, grip: 9.5, turn: 2.4, len: 4.6, wid: 2.1,  hp: 100, gems: 250 },
    pickup: { name: 'Bison Pikap',  price: 16000,  level: 2, top: 40, acc: 11, grip: 7,   turn: 1.8, len: 5.3, wid: 2.1,  hp: 140 },
    muscle: { name: 'Mustang-X Muscle', price: 30000, level: 3, top: 56, acc: 21, grip: 7.2, turn: 2.0, len: 4.9, wid: 2.0, hp: 110, gems: 120 },
    damas: { name: 'Damas', price: 3800, level: 1, top: 30, acc: 9, grip: 7.5, turn: 2.0, len: 3.6, wid: 1.7, hp: 70 },
    labo: { name: 'Labo', price: 4200, level: 1, top: 30, acc: 9, grip: 7, turn: 1.9, len: 3.7, wid: 1.7, hp: 75 },
    matiz: { name: 'Matiz', price: 4000, level: 1, top: 31, acc: 10, grip: 8, turn: 2.4, len: 3.5, wid: 1.6, hp: 70 },
    spark: { name: 'Spark', price: 5000, level: 1, top: 33, acc: 11, grip: 8, turn: 2.4, len: 3.6, wid: 1.65, hp: 75 },
    nexia: { name: 'Nexia', price: 6500, level: 1, top: 35, acc: 12, grip: 7.5, turn: 2.2, len: 4.3, wid: 1.7, hp: 90 },
    cobalt: { name: 'Cobalt', price: 9500, level: 1, top: 37, acc: 13, grip: 7.5, turn: 2.1, len: 4.45, wid: 1.75, hp: 100 },
    gentra: { name: 'Gentra', price: 10500, level: 2, top: 38, acc: 13, grip: 7.5, turn: 2.1, len: 4.5, wid: 1.8, hp: 105 },
    onix: { name: 'Onix', price: 12500, level: 2, top: 38, acc: 14, grip: 7.8, turn: 2.2, len: 4.4, wid: 1.8, hp: 100 },
    malibu: { name: 'Malibu 2', price: 24000, level: 3, top: 43, acc: 16, grip: 8, turn: 2.1, len: 4.9, wid: 1.9, hp: 120 },
    tracker: { name: 'Tracker', price: 21000, level: 3, top: 38, acc: 13, grip: 7.2, turn: 1.9, len: 4.3, wid: 1.8, hp: 130 },
    captiva: { name: 'Captiva', price: 26000, level: 3, top: 38, acc: 13, grip: 7, turn: 1.9, len: 4.7, wid: 1.9, hp: 150 },
    equinox: { name: 'Equinox', price: 34000, level: 4, top: 41, acc: 15, grip: 7.3, turn: 1.9, len: 4.65, wid: 1.95, hp: 150 },
    tahoe: { name: 'Tahoe', price: 60000, level: 5, top: 40, acc: 14, grip: 7, turn: 1.8, len: 5.3, wid: 2.1, hp: 190 },
    traverse: { name: 'Traverse', price: 52000, level: 5, top: 39, acc: 13, grip: 7, turn: 1.8, len: 5.2, wid: 2.05, hp: 180 },
    tank:   { name: 'Tank',            price: 80000, level: 1, top: 34, acc: 9,  grip: 4,   turn: 1.5, len: 6.8, wid: 3.6, hp: 900, gems: 400 },
    moto:   { name: 'Moto-X',         price: 12000,  level: 2, top: 58, acc: 22, grip: 7,   turn: 2.8, len: 2.1, wid: .9,  hp: 60 },
    classic: { name: 'Retro Lowrider', price: 22000, level: 2, top: 46, acc: 16, grip: 6.8, turn: 2.0, len: 5.0, wid: 2.0, hp: 115 },
    police: { name: 'Politsiya mashinasi', price: 0,      level: 1, top: 47, acc: 17, grip: 8.5, turn: 2.3, len: 4.5, wid: 1.95, hp: 140 }
  },
  weapons: [
    { name: 'Musht' },
    { name: 'Pistolet', price: 2000, dmg: 55, cool: .3, ammo: 30, key: 'hasGun' },
    { name: 'Avtomat', price: 6500, dmg: 30, cool: .1, ammo: 90, spread: .03 },
    { name: 'Ov miltig‘i', price: 5200, dmg: 40, cool: .85, ammo: 16, pellets: 7, spread: .22 },
    { name: 'Snayper', gems: 120, price: 9500, dmg: 200, cool: 1.3, ammo: 10, cdmg: 40, range: 140 },
    { name: 'Avtomat miltiq (AK)', gems: 100, price: 8000, dmg: 36, cool: .11, ammo: 120, spread: .035, range: 80 },
    { name: 'Ov karabini', gems: 90, price: 7200, dmg: 120, cool: .75, ammo: 15, cdmg: 30, range: 120 }
  ],
  paints: ['#d7263d', '#1b6ca8', '#f4f4f6', '#15161a', '#f2b705', '#2a9d5c', '#7b2cbf', '#ff6b1a', '#8d99a6', '#ff2e93'],
  tuning: [
    { key: 'engine', name: 'Dvigatel', desc: 'Tezlik va tezlanish', price: 2500, max: 3 },
    { key: 'brakes', name: 'Tormoz', desc: 'Kuchliroq to‘xtash', price: 1200, max: 3 },
    { key: 'grip', name: 'Boshqaruv', desc: 'Burilishda barqarorlik', price: 1800, max: 3 },
    { key: 'armor', name: 'Bronya', desc: 'Zarbaga chidamlilik', price: 3000, max: 3 },
    { key: 'nitro', name: 'Nitro', desc: 'Mashinada F tugmasi', price: 6000, max: 1 },
    { key: 'spoiler', name: 'Spoyler', desc: 'Orqa qanot', price: 900, max: 1 },
    { key: 'neon', name: 'Neon', desc: 'Tag yoritgichi', price: 1500, max: 1 }
  ],
  skins: ['#f2cdb0', '#d9a57e', '#b57b52', '#8a5a3b', '#5c3a26'],
  hairColors: ['#16110d', '#4a2f1b', '#a9742f', '#e5cf8a', '#8c1c13', '#d8d8d8', '#2ec4ff'],
  hairStyles: ['Qisqa', 'Uzun', 'Irokez', 'Taqir', 'Dumli', 'Afro', 'Bob'],
  clothColors: ['#20232b', '#f1f1f1', '#c1121f', '#1d4ed8', '#15803d', '#eab308', '#7e22ce', '#6b4a33', '#475569', '#ec4899'],
  hats: ['Yo‘q', 'Kepka', 'Shlyapa', 'Beanie'],
  /* Kiyim katalogi. Kalitlar CC.People (src/people.js) bilan mos bo'lishi shart. */
  wardrobe: {
    tops: { tee: { name: 'Futbolka', price: 40 }, tank: { name: 'Mayka', price: 30 }, long: { name: 'Uzun yengli', price: 60 }, hoodie: { name: 'Xudi', price: 90 }, jacket: { name: 'Charm kurtka', price: 220 }, suit: { name: 'Kostyum-pidjak', price: 400 } },
    bottoms: { jeans: { name: 'Jinsi', price: 70 }, shorts: { name: 'Shorti', price: 40 }, chinos: { name: 'Chinos', price: 80 }, skirt: { name: 'Yubka', price: 60 }, suit: { name: 'Klassik shim', price: 150 } },
    shoes: { sneakers: { name: 'Krossovka', price: 90 }, boots: { name: 'Botinka', price: 140 }, heels: { name: 'Poshnali tufli', price: 120 }, dress: { name: 'Klassik tufli', price: 160 } },
    hats: [{ name: 'Yo‘q', price: 0 }, { name: 'Kepka', price: 30 }, { name: 'Shlyapa', price: 80 }, { name: 'Beanie', price: 25 }],
    glasses: [{ name: 'Yo‘q', price: 0 }, { name: 'Ko‘zoynak', price: 50 }, { name: 'Quyosh ko‘zoynagi', price: 90 }]
  },
  outfits: [
    { name: 'Ko‘cha uslubi', price: 220, look: { glb: 'punk', top: 'hoodie', shirt: '#c1121f', bottom: 'jeans', pants: '#1d4ed8', shoeType: 'sneakers', shoes: '#f1f1f1', hat: 1, glasses: 0 } },
    { name: 'Biznesmen', price: 650, look: { glb: 'business', top: 'suit', shirt: '#475569', bottom: 'suit', pants: '#20232b', shoeType: 'dress', shoes: '#20232b', hat: 0, glasses: 1 } },
    { name: 'Mafiya', price: 900, look: { glb: 'business', top: 'suit', shirt: '#20232b', bottom: 'suit', pants: '#20232b', shoeType: 'dress', shoes: '#6b4a33', hat: 2, glasses: 2 } },
    { name: 'Bayker', price: 480, look: { glb: 'punk', top: 'jacket', shirt: '#20232b', bottom: 'jeans', pants: '#475569', shoeType: 'boots', shoes: '#20232b', hat: 0, glasses: 2 } },
    { name: 'Yozgi', price: 150, look: { glb: 'man', top: 'tee', shirt: '#f1f1f1', bottom: 'shorts', pants: '#15803d', shoeType: 'sneakers', shoes: '#eab308', hat: 1, glasses: 2 } },
    { name: 'Sportchi', price: 170, look: { glb: 'worker', top: 'tank', shirt: '#1d4ed8', bottom: 'shorts', pants: '#20232b', shoeType: 'sneakers', shoes: '#f1f1f1', hat: 0, glasses: 0 } },
    { name: 'Neon yulduz', price: 520, look: { glb: 'woman2', top: 'jacket', shirt: '#ec4899', bottom: 'skirt', pants: '#7e22ce', shoeType: 'heels', shoes: '#eab308', hat: 0, glasses: 2 } },
    { name: 'Vays-Siti (erkak)', price: 260, look: { glb: 'adventurer', top: 'tank', shirt: '#e8e8e8', bottom: 'chinos', pants: '#3f5a2c', shoeType: 'boots', shoes: '#20232b', hat: 0, glasses: 0 } },
    { name: 'Vays-Siti (ayol)', price: 280, look: { glb: 'woman1', top: 'long', shirt: '#ec4899', bottom: 'jeans', pants: '#5b3f9a', shoeType: 'sneakers', shoes: '#f1f1f1', hat: 0, glasses: 0 } },
    { name: 'Sohil malikasi', price: 240, look: { glb: 'woman2', top: 'tank', shirt: '#f4d9d0', bottom: 'shorts', pants: '#6a8fb8', shoeType: 'sneakers', shoes: '#f1f1f1', hat: 0, glasses: 2 } },
    { name: 'Qish', price: 190, look: { glb: 'farmer', top: 'long', shirt: '#6b4a33', bottom: 'chinos', pants: '#475569', shoeType: 'boots', shoes: '#6b4a33', hat: 3, glasses: 0 } }
  ],
  properties: {
    safehouse: { name: 'Eski kvartira', kind: 'house', price: 0, garage: 2 },
    cottage:   { name: 'Sohil uyi', kind: 'house', price: 35000, garage: 3 },
    penthouse: { name: 'Pentxaus', kind: 'house', price: 150000, garage: 5 },
    pizza:     { name: 'Pitsaxona', kind: 'business', price: 12000, income: 350 },
    club:      { name: 'Neon klub', kind: 'business', price: 45000, income: 1200 },
    warehouse: { name: 'Ombor', kind: 'business', price: 30000, income: 800 },
    casino:    { name: 'Oltin kazino', kind: 'business', price: 140000, income: 3800 }
  }
};
