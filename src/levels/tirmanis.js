// HARİTA 5: Büyük Tırmanış — Gizli Geçitler'den daha uzun ve zor. Her bölüm ikinizin birbirine yardım etmesini ister.
// (Görüntü, anılar ve adı sonra değişecek: şimdilik sadece oynanış.)
//
// Akış (soldan sağa, aşağıdan yukarı):
//  1) Yüksek basamak: Elif çift zıplar; Çağrı yetişemez → Elif mızrağı duvara saplar, Çağrı basamak yapar
//  2) Boşluk üstünde kayan platform · gizli oda 1: boşluğa sarkan çıkıntının arkasında
//  3) Ağır kapı + asansör: Çağrı kapıyı kaldırır, Elif altından geçer; Elif plakaya basılı tutarken
//     asansör çalışır, Çağrı asansörle duvarın üstünden aşar
//  4) Süreli kapı: biri plakada durur, öbürü geçer. Sonra plakadaki iner ve dikenlerle çürük tahtalardan
//     koşarak 6 saniyede kapıya yetişmeli (Çağrı J ile koşar, Elif Shift ile paten)
//  5) Ritimle yanıp sönen tahtalarla tırmanış (altta dikenler) · gizli oda 2: duvardaki boşluğa uzun atlayış
//  6) Bayrak yarışı: Elif üstte, Çağrı altta. Elif plakaya basar → Çağrı'nın kapısı; Çağrı plakaya basar →
//     Elif'in kapısı; Çağrı hedefi vurur → Elif'in köprüsü; Elif kolu çeker → Çağrı'nın çıkışı
//  7) Uçurum: iki uçta birer plaka, aynı asansör. Biri basılı tutar, öbürü karşıya geçer, sonra tersi
//  8) Duvar: Elif'i fırlat (küçük çıkıntıya konar ya da parendeyle direkt tepeye) → kol → sarmaşık sarkar · çürük basamaklar
//     · gizli oda 3: son basamaktan sağa düş
//  9) Son kapı: Elif yüksek çıkıntıdaki plakada, Çağrı çatlak duvarın arkasındaki plakada, aynı anda
(() => {
  const F0 = 3000; // başlangıç
  const F1 = 2835; // birinci kat
  const F2 = 2035; // ikinci kat
  const F3 = 1635; // üçüncü kat
  const F4 = 1235; // zirve
  G.LEVELS.push({
    id: 'tirmanis',
    name: 'Büyük Tırmanış',
    weather: '🌅 gün batımı',
    blurb: 'Daha uzun, daha zor: hep birlikte',
    intro: 'Büyük Tırmanış 🌅 En uzun ve en zor harita. Hiçbir bölümü tek başınıza geçemezsiniz: birbirinizi taşıyın 🤝',
    tips: "Çağrı yetişemezse: Elif G ile mızrağı duvara saplar, basamak olur · Çağrı L: Elif'i fırlat (tepede W: parende) · Süreli kapı: plakadan inen 6 saniyede yetişmeli · Mavi tahtalar yanıp söner · 3 gizli oda 🤫",
    width: 10400,
    height: 3400,
    spawn: { x: 220, y: F0 - 30 },
    blinkOn: 2.4,
    blinkOff: 0.8,
    theme: {
      ground: 'grass', stone: 'stone', plank: 'plank',
      sky: ['#43508f', '#c9737c', '#f7c58c'], sun: 0.9,
      clouds: { n: 7, tint: 0xffd9c9, alpha: 0.8, scale: [0.9, 1.7], y: [30, 240] },
    },
    ground: [
      [0, F0, 900, 400],                    // başlangıç
      [900, F1, 600, 565],                  // yüksek basamak
      [2050, F1, 1250, 125],                // ağır kapı / süreli kapı başı (altında gizli oda 1)
      [3700, F1, 1600, 565],                // süreli kapı sonu + tırmanış dibi
      [5300, F2, 1900, 125],                // ikinci kat (sol yüzü tırmanış duvarı, altında gizli oda 2)
      [8000, F2, 700, 1365],                // uçurumun karşısı
      [8780, F3, 1620, 1765],               // üçüncü kat
    ],
    stone: [
      [2170, 2960, 1130, 80], [2050, 3040, 1250, 360],     // gizli oda 1'in çevresi
      [2400, 1990, 40, 665],                               // ağır kapının üstü (asansörle aşılan duvar)
      [4100, 2100, 40, 535],                               // süreli kapının üstü
      [5420, 2160, 1780, 100], [5300, 2260, 1900, 1140],   // ikinci katın altı (gizli oda 2 burada)
      [5500, 1735, 900, 160], [6700, 1735, 200, 160],      // bayrak yarışı: üst yol / alt koridor arası (köprü boşluğu)
      [6000, 1100, 40, 435],                               // Elif'in kapısının üstü
      [6100, 1300, 140, 411],                              // alçak kiriş (kayarak)
      [6380, 1400, 340, 265],                              // köprü tünelinin tavanı (zıplanamaz)
      [8700, F3, 80, 400],                                 // fırlatma duvarı
      [9380, F4, 1020, 100], [9500, 1335, 900, 100], [9380, 1435, 1020, 200], // zirve (gizli oda 3 burada)
      [10000, 700, 40, 375],                               // son çatlak duvarın üstü
      [10200, 400, 50, 535],                               // son kapının üstü
    ],
    cracked: [[10000, 1075, 40, 160]],
    oneway: [
      [1996, 3040, 54],                                    // gizli oda 1'in önündeki çıkıntı
      [8620, 1720, 80],                                    // fırlatma duvarındaki küçük çıkıntı (fırlatılan Elif buraya konar)
      [9820, 935, 160],                                    // son plakanın çıkıntısı
    ],
    ivy: [
      { x: 2018, y: F1, w: 32, h: 205, wallDir: 1 },                   // gizli oda 1'den çıkış
      { x: 8668, y: F3, w: 32, h: 400, wallDir: 1, id: 'ivy2' },       // kol çekilince sarkar
    ],
    gates: [{ id: 'gate1', x: 2400, y: 2655, w: 40, h: 180, maxLift: 120 }],
    doors: [
      { id: 'dr', x: 4100, y: 2635, w: 40, h: 200 },                  // süreli kapı
      { id: 'dc1', x: 5800, y: 1895, w: 40, h: 140 },                 // Çağrı'nın koridoru: Elif plakada iken açık
      { id: 'de1', x: 6000, y: 1535, w: 40, h: 200 },                 // Elif'in yolu: Çağrı plakada iken açık
      { id: 'ds', x: 6850, y: 1895, w: 40, h: 140 },                  // koridorun çıkışı: Elif'in kolu
      { id: 'df', x: 10200, y: 935, w: 50, h: 300 },                  // son kapı
    ],
    levers: [
      { x: 6800, y: 1735, target: 'ds' },
      { x: 8850, y: F3, target: 'ivy2' },
    ],
    plates: [
      { x: 2520, y: F1, opens: 'lift1', hold: true },                 // asansör: Elif basılı tutar
      { x: 2800, y: F1, opens: 'dr', timer: 6 },                      // süreli kapı
      { x: 5760, y: 1735, opens: 'dc1', hold: true },                 // bayrak yarışı
      { x: 5960, y: F2, opens: 'de1', hold: true },
      { x: 7120, y: F2, opens: 'm2', hold: true, any: true },         // uçurum asansörü: iki uçtan biri yeter
      { x: 8100, y: F2, opens: 'm2', hold: true, any: true },
      { x: 9900, y: 935, opens: 'df' },                               // son kapı: ikisi aynı anda
      { x: 10100, y: F4, opens: 'df' },
    ],
    targets: [{ x: 6300, y: 1995, link: 'bridge2' }],
    bridges: [{ id: 'bridge2', x: 6400, y: 1735, w: 300 }],
    lifts: [
      { x: 1520, y: F1, w: 130, x2: 1900, y2: F1, speed: 120, wait: 1.6 },           // boşluk üstünde kayan platform
      { id: 'lift1', x: 2240, y: F1, w: 150, x2: 2240, y2: 1990, speed: 170, wait: 0.6 }, // duvarı aşan asansör
      { id: 'm2', x: 7220, y: F2, w: 130, x2: 7850, y2: F2, speed: 150, wait: 1.5 },   // uçurum asansörü
    ],
    crumble: [
      [3380, F1, 110], [3560, F1 - 20, 110],               // süreli kapı yolundaki boşluk
      [8900, 1535, 110], [9060, 1435, 110], [9220, 1335, 110], // zirveye çürük basamaklar
    ],
    // ritimle yanıp sönen tahtalar: [x, y, genişlik, faz]
    // iki sütun zikzak: sol sütun faz 0, sağ sütun faz 1.6 (ikisi birden 0.8 sn görünür: o an zıpla)
    blink: [
      [4980, 2720, 120, 0], [5140, 2605, 120, 1.6], [4980, 2490, 120, 0],
      [5140, 2375, 120, 1.6], [4980, 2260, 120, 0], [5140, 2145, 120, 1.6],
    ],
    spikes: [
      [2950, F1, 90], [3800, F1, 90],                      // süreli kapı yolu
      [5150, F1, 150],                                     // tırmanışın dibi (sağ sütunun altı)
      [9500, F4, 80],                                      // zirve
    ],
    secrets: [
      { x: 2050, y: 2960, w: 120, h: 80 },
      { x: 5300, y: 2160, w: 120, h: 100 },
      { x: 9380, y: 1335, w: 120, h: 100 },
    ],
    // kavga bulutları (az): enemies her zorlukta · extraClouds Normal / Zor'da eklenir
    enemies: [[8400, 1850]],
    extraClouds: {
      normal: [[3500, 2650], [9100, 1250]],
      zor: [[1200, 2650], [2700, 2650], [4400, 2550], [5200, 1900], [7500, 1850], [9700, 1050]],
    },
    stars: [
      { x: 2110, y: 3010, text: 'Gizli oda 1 ✨ (anı sonra eklenecek)' },
      { x: 5360, y: 2230, text: 'Gizli oda 2 ✨ (anı sonra eklenecek)' },
      { x: 9440, y: 1405, text: 'Gizli oda 3 ✨ (anı sonra eklenecek)' },
    ],
    checkpoints: [
      [1000, F1], [2100, F1], [2600, F1], [4300, F1], [5350, F2],
      [7000, F2], [8250, F2], [8900, F3], [9700, F4],
    ],
    benches: [{ x: 380, y: F0, roof: true }, { x: 4420, y: F1 }, { x: 8450, y: F2 }],
    signs: [
      { x: 660, y: F0, text: 'Büyük Tırmanış 🌅\nhep birlikte' },
      { x: 820, y: F0, text: 'Çağrı yetişemez:\nElif mızrak sapla' },
      { x: 2180, y: F1, text: 'Çağrı: L kapıyı\nElif: plakayı tut' },
      { x: 2700, y: F1, text: 'Süreli kapı ⏱️\ninince 6 sn: koş!' },
      { x: 4520, y: F1, text: 'Ritim ⏱️\nmaviye güvenme' },
      { x: 5420, y: F2, text: 'Elif ↑ üstten\nÇağrı → alttan' },
      { x: 7050, y: F2, text: 'Biri bassın,\nöbürü geçsin' },
    ],
    finish: { x: 10320, y: F4 - 70 },
  });
})();
