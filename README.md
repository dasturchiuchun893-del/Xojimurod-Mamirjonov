# CRIME CITY (v1.0)

3D ochiq dunyo o'yini. **WebGL2 + JavaScript**, tashqi kutubxonasiz, internet talab qilmaydi.

## Ishga tushirish

**1-usul (eng oson):** ZIP faylni to'liq oching va `crime-city/index.html` ni ikki marta bosing (Chrome yoki Edge).

**2-usul (lokal server, tavsiya etiladi):** Node.js 18+ o'rnating (https://nodejs.org), so'ng:

    cd crime-city
    npm start

Brauzerda `http://localhost:8080` ni oching. `npm install` kerak emas — bog'liqliklar yo'q.

Port band bo'lsa — PowerShell: `$env:PORT=3000; npm start` • Linux/Mac: `PORT=3000 npm start`

## Telefon va planshet
- Telefonni **gorizontal (yotiq)** tuting. O'yin sensorli ekranni o'zi aniqlaydi.
- **Chap yarmi** — suzuvchi joystick (piyoda: yurish; mashinada: rul va gaz). **O'ng tomon** (bo'sh joy) — kamera. Tugmalar: 👊/🔫 zarba-otish, ⤒ sakrash, ⚡ yugurish, **E** mashinaga chiqish/tushish, **F** missiya/do'kon/nitro, **BRAKE** qo'l tormozi, ☰ menyu, 🗺 xarita.
- Android Chrome: o'yin birinchi bosishdan keyin to'liq ekranga o'tadi. **iPhone**: Safari'da "Ulashish → Bosh ekranga qo'shish" qiling, shunda brauzer paneli yo'qoladi.
- Sekin ishlasa: Sozlamalar → "Grafika" ni Past qiling, "FPS ko'rsatish" ni yoqing. Telefon rejimida soyalar o'chiq, sifat avtomatik pasayadi.
- Netlify: papkani (`index.html` bilan birga) qayta yuklang. Maxsus sozlama kerak emas.

## Boshqaruv (kompyuter)

| Tugma | Vazifa |
|---|---|
| W A S D | Harakat / haydash |
| Sichqoncha | Kamera (o'yin oynasini bir marta bosing) |
| Shift / Space | Yugurish / sakrash (mashinada qo'l tormozi) |
| E | Mashinaga chiqish / tushish |
| F | Missiya, do'kon, nitro; bo'sh joyda zarba / signal |
| Chap tugma, 1, 2 | Hujum, musht, blaster |
| M / J | Xarita / missiyalar |
| G | Garajdagi oxirgi mashinani chaqirish ($100) |
| R / H | Radio / signal |
| Esc yoki P | Menyu |

## O'yin yo'li
1. Sariq ★ belgiga boring, **F** bosing — asosiy missiya (7 ta, final: Kristall seyf, level 4+).
2. Ko'k ! belgilar — takrorlanadigan qo'shimcha topshiriqlar (taksi, buyurtma, kuryer, ko'cha jangi).
3. Xaritadagi harflar: U uy, B biznes, $ bank, P politsiya, H shifoxona, A avtosalon, T tuning, K kiyim, Q qurol.
4. Biznes sotib oling — daromad har daqiqada yig'iladi.
5. Qidiruvdan qutulish: ko'zdan yashiring, tuning ustaxonasida bo'yating yoki jarima to'lang.

## Saqlash
Avtosaqlash (har daqiqa va missiyadan keyin), menyudan qo'lda saqlash, JSON eksport/import.
Saqlanadi: personaj, pul, level, mulk, garaj, tugagan missiyalar, vaqt, sozlamalar.
Saqlanmaydi: tugallanmagan missiya va qidiruv darajasi.

## Tuzilma
    index.html, server.js, package.json
    styles/style.css
    src/main.js        o'yin sikli
    src/data.js        mashina, kiyim, mulk ma'lumotlari
    src/world.js       shahar, GPS, kun-tun, ob-havo
    src/player.js      personaj va kamera
    src/vehicle.js     mashina modeli, fizika, tirbandlik
    src/npc.js         piyodalar, dushmanlar, effektlar
    src/police.js      wanted tizimi
    src/missions.js    missiyalar
    src/economy.js     pul, XP, mulk, garaj
    src/ui.js          HUD, mini-xarita, menyular
    src/audio.js       tovush va musiqa
    src/save.js        saqlash
    src/net.js         multiplayer uchun interfeys
    src/touch.js       sensorli boshqaruv (telefon)
    manifest.json      bosh ekranga qo'shish uchun
    src/core/          matematika, boshqaruv
    src/engine/        WebGL2 renderer, mesh, teksturalar
    assets/            kelajakdagi tashqi fayllar uchun
    tests/smoke.py     avtomatik test

## Kengaytirish
- **Yangi missiya:** `src/missions.js` → `CC.MISSIONS` (qadamlar: goto, car, deliver, hold, collect, escape, fight, race).
- **Yangi mashina:** `src/data.js` → `vehicles`, hamda `src/vehicle.js` → `SHAPES`.
- **Yangi mulk/bino:** `data.js` → `properties`, `world.js` → `SPECIALS`.
- **GLB modellar:** hozir yuklovchi yo'q. Three.js + GLTFLoader ga o'tishda `src/engine/` almashtiriladi.
- **Multiplayer:** hozir YO'Q. `src/net.js` da holat yuborish/qabul qilish tayyor; xabarlarni uzatuvchi WebSocket server (masalan `ws` paketi) va sinxronlash mantig'ini yozish kerak.

## Testlar (ixtiyoriy, dasturchilar uchun)
    pip install playwright
    playwright install chromium
    npm test                  kompyuter testi
    python3 tests/mobile.py   telefon emulyatsiyasi testi

## Muammolar
- Qora ekran yoki "WebGL2" xatosi: brauzerni yangilang, apparat tezlashtirishni yoqing.
- Sekin ishlasa: Sozlamalar → sifat "Past", soyalar o'chiq, odamlar "Kam".
- Ovoz yo'q: menyuda biror tugmani bosing (brauzer qoidasi).

## v1.2
- Binolarga kirish: kiyim do'koni (kiyim tanlash), mashina saloni (ichida mashinalar), qurol, tuning, bank, kazino, pitstsa, kasalxona va uylar.
- Yangi odamlar (GTA uslubi) va yangi mashina modellari (pickup, muscle).
- Testlar: tests/smoke.py, tests/mobile.py, tests/interior.py

## v1.3
- Janubiy sohil: aeroport (uchish yo'lagi), vertolyot maydonchalari, plyaj, pirs. Qayiq (E): W/S gaz, A/D burilish.
- Vertolyot: Space yuqori, Shift pastga, W/S oldinga/orqaga. Samolyot: W gaz, tezlik 110+ km/soat da Space — uchish.
- Qushlar (chaykalar, kaptarlar), yangi qurollar (pistolet, avtomat, ov miltig'i, snayper; 2-5 tugmalar).
- Plyajdagi qizlar (♥): suhbat, sovg'a, sevgi, turmush, farzandlar. Test: tests/coast.py

## v1.4
- Sharqda o'rmon: quyon, tulki, kiyik, yovvoyi cho'chqa, bo'ri, ayiq. Miltiq bilan ovlang, o'ljaga yaqinlashib oling, Ovchi uyida soting. Yangi qurollar: AK, ov karabini (2–7 tugmalar).
- Taksi: T tugmasi (telefonda 🚕). Qurilish ishi: Qurilish maydoni (konteyner) → gisht tashish.
- Kompyuter (uylarda, F): Horror, Ilon, Mini Block World.
- Haydovchi boshi tomdan chiqmaydi. Testlar: tests/world2.py
- Yo'l qoidalari: svetoforlar (qizil chiroqda o'tish) va tezlik chegarasi 80 km/soat — buzilsa jarima $25 (8 soniyada bir marta).

## v1.6
Yangi tuman (shahar sharqida): maktab, sport zali, MMA klubi, yegulik magazini, stadion. Ochlik va ovqat pishirish (uylarda oshxona), zal (kuch/chidamlilik), MMA janglari, politsiya ishi (hibsga olish, jarima), NPC mashinalar svetoforda to'xtaydi (ba'zilari qoidani buzadi), maktab (Du–Sha 09:00–13:00, 5 dars, doska, uy vazifa, stol ko'tarish, qo'ng'iroq), telefon (Y tugmasi): YouTube, sinf chati, vazifa.

## v1.7
Itlar do'koni (nemis ovcharkasi, Chop-rottveyler, buldog): sotib olingan it sizga ergashadi va dushmanlarni tishlaydi. Yangi mashinalar: poygachi chiziqli "Muscle" (to'rt faralı) va "Retro Lowrider". GTA uslubidagi yangi kiyimlar va ko'chada shunday kiyingan odamlar.

## v1.8
Vizual: quyosh botish (pushti-binafsha osmon), to'yingan ranglar, yaltiroqroq mashina bo'yog'i. Yangi o'yin kechki payt (17:24) boshlanadi.

## v1.9
Silliqroq modellar: odamlar, hayvonlar, qushlar va mashina g'ildiraklari ko'proq segmentli. It batafsilroq (bo'yin, tumshuq, ko'z, quloq, panja, dum). Mashinalarga egzoz, tormoz kaliperi, yubka qo'shildi.

## v2.0
Haqiqiy 3D odamlar: Quaternius (CC0) modellari (Man, Worker, Farmer, Business Man, Punk, Adventurer, 2 ta Animated Woman) o'yinga ulandi. Hamma odamlar (ko'cha, xodimlar, qizlar, bolalar, haydovchilar, o'yinchi) shu modellar bilan chiziladi; yurish animatsiyasi oldindan "pishirilgan" (tools/bake_glb.py -> assets/models.js). King modeli FBX formatida bo'lgani uchun ulanmadi.

## v2.1
Haqiqiy modellar: hayvonlar (Stag, Cow, Bull, Horse), itlar (Shiba Inu, Husky, Pug), mashinalar (Camaro, Lamborghini, SUV, Politsiya, Mototsikl; sedan/hatch/pikap/furgon SUV asosida), zal jihozlari (yugurish yo'lakchasi, gantel), maktab stollari. Modellar assets/models2.js da (tools/bake2.py bilan siqilgan). Yangi mototsikl (Moto-X), yangi ovlanadigan hayvonlar: sigir, ot, buqa (agressiv).
Eslatma: Room va katta Desk (dook) modellari juda og'ir (50k+ uchburchak), ulanmadi.

## v2.2
Camaro (Falcon GT / Muscle) yo'nalishi to'g'rilandi (oldin teskari ketardi).

v2.2b: uy kompyuterlari stol modeliga almashtirildi; skriptlarga ?v=22 (kesh).

v2.3: tank (haydaladi, dilerda va boshida), divan/karavot/oshxona mebeli, personaj skin tanlash (tools/bake3.py).

v2.4: PWA (telefon/kompyuterga o'rnatish, offline: sw.js, tools/mksw.py), Premium 💎 tizimi (src/pay.js — haqiqiy to'lov uchun URL kerak), 14 ta O'zbekiston mashinalari (reskin), tank/mebel.
