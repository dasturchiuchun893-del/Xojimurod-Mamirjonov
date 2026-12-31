/* Premium (💎) tizimi. HAQIQIY TO'LOV uchun server kerak — pastdagi sozlamalarni to'ldiring. */
'use strict';
CC.PAY = {
  /* To'lov sahifasi (Payme/Click/Stripe checkout havolasi). Bo'sh bo'lsa — "to'lov ulanmagan" xabari chiqadi. */
  url: '',
  /* Faqat sinov uchun: true bo'lsa "TEST100" kodi 💎 beradi. E'lon qilishdan oldin FALSE qiling! */
  testMode: true,
  packs: [{ gems: 100, price: '15 000 so‘m' }, { gems: 300, price: '39 000 so‘m' }, { gems: 700, price: '79 000 so‘m' }, { gems: 1500, price: '149 000 so‘m' }],
  /* Bir martalik kodlar { KOD: gems }. Eslatma: brauzerdagi kodlar xavfsiz emas — haqiqiy sotuvda serverda tekshiring. */
  codes: {},
  checkout(pack) { if (!this.url) return false; window.open(this.url + (this.url.includes('?') ? '&' : '?') + 'gems=' + pack.gems, '_blank'); return true; },
  redeem(code, e) {
    code = String(code || '').trim().toUpperCase(); if (!code) return 0;
    if (this.testMode && code === 'TEST100') return 100;
    const g = this.codes[code]; if (!g || e.used[code]) return 0; e.used[code] = 1; return g;
  }
};
