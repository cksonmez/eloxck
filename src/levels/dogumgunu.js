// HARİTA 6: Elif 22 — Doğum Günü 🎂  (yazılar, mektup ve sorular: src/dogumgunu.js)
// 22 mumu toplayın, 5 soru kapısını birlikte açın, en sonda pastanın başında sarılıp mumları yakın ve üfleyin.
//
// Akış (soldan sağa, aşağıdan yukarı):
//  1) Davet: ilk 3 mum (biri alçak tahtada, biri yüksekte: Çağrı Elif'i fırlatır) → SORU KAPISI 1
//  2) Balon Bahçesi: balona tutunup uçun (yön tuşlarıyla yönlendir, S/↓ bırak), havadaki mumları toplayın
//     → yüksek kata inin · Çağrı balonlu kasayı okla vurur, kasa plakaya düşer, kapı açılır · gizli oda 1
//     → SORU KAPISI 2
//  3) Ateşböcekleri: çürük tahtalar, plakalı kapı (biri tutar, öbürü geçip kolu çeker), ritimle yanan tahtalarla tırmanış
//     · gizli oda 2 (tırmanışın dibindeki dikenlerin ötesinde) → MUM KAPISI (10 mum) → SORU KAPISI 3
//  4) Kalp Yolu (ayrı yollar): Elif üstte (fırlatılır, alçak kirişin altından kayar, plakada durur),
//     Çağrı altta (çatlak duvarı koşarak kırar, Elif'in tuttuğu kapıdan geçer, hedefi vurup Elif'in kapısını açar)
//     → SORU KAPISI 4
//  5) Gökyüzü Balonları: dikenli uçurumun üstünden balonla geçin, havadaki mumlar, kavga bulutları
//     · süreli kapı (Elif yüksekteki plakada) → SORU KAPISI 5 → son mum → MUM KAPISI (22 mum)
//  6) Pasta: ikiniz de pastanın yanında sarılın → mumlar yanar, dilek tutun, aynı anda üfleyin (Elif F + Çağrı K)
(() => {
  // Harita yarına kadar gizli: harita seçiminde sadece adresin sonuna ?harita eklenince görünür
  if (!new URLSearchParams(location.search).has('harita')) return;
  const F0 = 2700; // başlangıç
  const F1 = 2300; // balon bahçesinin üstü
  const F2 = 1850; // kalp yolu
  const F3 = 1400; // pasta katı
  const UP = 1590; // kalp yolunda Elif'in üst yolu
  // soru kapısı: kapı + üstünde tavana kadar duvar
  const qdoor = (id, x, y) => ({ id, x, y: y - 220, w: 40, h: 220 });
  const qwall = (x, y) => [x, y - 1000, 40, 780];
  G.LEVELS.push({
    id: 'dogumgunu',
    name: 'Elif 22 🎂',
    weather: '🌙 doğum günü gecesi',
    blurb: '22 mum, sorular, balonlar, pasta',
    intro: 'İyi ki doğdun Elif! 🎂 22 mumu birlikte toplayın, soru kapılarını birlikte açın, pastaya birlikte ulaşın 💞',
    tips: 'Balona zıplayıp tutunun: ←/→ yönlendir, S/↓ bırak · Çağrı balonları okla patlatır · Soru kapısı: ikiniz de önünde S/↓ · Şıklarda ikiniz de AYNI şıkkı seçmelisiniz · 🕯️ Mum kapıları yeterli mumla açılır · 2 gizli oda 🤫',
    width: 10100,
    height: 3000,
    spawn: { x: 220, y: F0 - 30 },
    bday: true,
    blinkOn: 2.4,
    blinkOff: 0.9,
    theme: {
      ground: 'grass', stone: 'stone', plank: 'plank',
      sky: ['#1d1240', '#5b2d6e', '#e889a8'], sun: 0.55, night: true,
      clouds: { n: 5, tint: 0xd9b8ff, alpha: 0.45, scale: [0.8, 1.6], y: [60, 260] },
      layers: [
        { tex: 'mountains', y: 400, h: 260, par: 0.05, alpha: 0.75, tint: 0x6a4a8f },
        { tex: 'hill_far', y: 300, h: 220, par: 0.12, tint: 0x5a3f7a },
        { tex: 'hill_mid', y: 200, h: 180, par: 0.25, tint: 0x4a3a6a },
      ],
    },
    ground: [
      [0, F0, 2100, 300],                    // 1) davet + balon bahçesinin altı
      [2100, F1, 1800, 300],                 // 2) balon bahçesinin üstü (altında gizli oda 1)
      [3900, F1 + 250, 400, 450],            // 3) çürük tahtaların altındaki çukur
      [4300, F1, 900, 700],                  // 3) plakalı kapı + tırmanışın dibi
      [5200, F2, 2900, 350],                 // 4) kalp yolu (altında gizli oda 2)
      [8100, F2 + 300, 600, 400],            // 5) balonların altındaki dikenli çukur
      [8700, F3, 1400, 1600],                // 6) pasta katı
    ],
    stone: [
      qwall(1400, F0),                       // soru kapısı 1'in üstü
      [2240, 2600, 1660, 400], [2100, F0, 140, 300], // gizli oda 1'in çevresi
      qwall(3000, F1),                       // balonlu kasa kapısının üstü
      qwall(3700, F1),                       // soru kapısı 2
      qwall(4650, F1),                       // plakalı kapı
      [5340, 2200, 2760, 400], [5200, F1, 140, 700], // gizli oda 2'nin çevresi
      qwall(5400, F2),                       // mum kapısı 1
      qwall(5650, F2),                       // soru kapısı 3
      [5900, UP, 1500, 40],                  // kalp yolu: Elif'in üst yolu (Çağrı'nın koridorunun tavanı)
      [6200, 1250, 140, 305],                // alçak kiriş (Elif kayarak geçer)
      [6900, 1000, 40, 430],                 // Elif'in kapısının üstü
      qwall(7700, F2),                       // soru kapısı 4
      qwall(9150, F3),                       // süreli kapı
      qwall(9300, F3),                       // soru kapısı 5
      qwall(9450, F3),                       // mum kapısı 2
    ],
    cracked: [[6300, UP + 40, 40, F2 - UP - 40]],  // Çağrı'nın koridorundaki çatlak duvar
    oneway: [
      [950, F0 - 120, 120],                  // alçak tahta (mum 2)
      [1150, F0 - 330, 110],                 // yüksek tahta (mum 3: Elif'i fırlat)
      [2450, F1 - 300, 100],                 // yüksek tahta (mum 6)
      [8900, F3 - 330, 100],                 // süreli kapının plakası (Elif'i fırlat)
    ],
    ivy: [
      { x: 4268, y: F1, w: 32, h: 250, wallDir: 1 },   // çürük tahta çukurundan çıkış
      { x: 8100, y: F2, w: 32, h: 300, wallDir: -1 },  // dikenli çukurdan çıkış
    ],
    doors: [
      qdoor('q1', 1400, F0),
      { id: 'd2', x: 3000, y: F1 - 220, w: 40, h: 220 },   // balonlu kasa plakaya düşünce
      qdoor('q2', 3700, F1),
      { id: 'd3', x: 4650, y: F1 - 220, w: 40, h: 220 },   // plakalı kapı (kol çekilince hep açık)
      qdoor('mk1', 5400, F2),
      qdoor('q3', 5650, F2),
      { id: 'd4c', x: 6800, y: UP + 40, w: 40, h: F2 - UP - 40 }, // Çağrı'nın kapısı: Elif plakadayken açık
      { id: 'd4e', x: 6900, y: UP - 160, w: 40, h: 160 },  // Elif'in kapısı: Çağrı hedefi vurunca
      qdoor('q4', 7700, F2),
      { id: 'd5', x: 9150, y: F3 - 220, w: 40, h: 220 },   // süreli kapı
      qdoor('q5', 9300, F3),
      qdoor('mk2', 9450, F3),
    ],
    levers: [{ x: 4800, y: F1, target: 'd3' }],
    plates: [
      { x: 2750, y: F1, opens: 'd2' },                     // balonlu kasa buraya düşer
      { x: 4450, y: F1, opens: 'd3', hold: true },
      { x: 6600, y: UP, opens: 'd4c', hold: true },
      { x: 8950, y: F3 - 330, opens: 'd5', timer: 5 },
    ],
    targets: [{ x: 7050, y: F2 - 110, link: 'd4e' }],
    // soru kapıları: tabelanın yeri (kapının solunda) · soru metni src/dogumgunu.js
    quizzes: [
      { id: 'q1', x: 1330, y: F0 },
      { id: 'q2', x: 3630, y: F1 },
      { id: 'q3', x: 5580, y: F2 },
      { id: 'q4', x: 7630, y: F2 },
      { id: 'q5', x: 9230, y: F3 },
    ],
    // mum kapıları: bu kadar mum toplanınca açılır
    candleDoors: [{ id: 'mk1', n: 10 }, { id: 'mk2', n: 22 }],
    // 22 mum: [x, y]
    candles: [
      [800, F0 - 40], [1010, F0 - 160], [1205, F0 - 370],                 // 1-3  davet
      [1665, 2450], [2000, 2065], [2500, F1 - 340], [3150, F1 - 40],       // 4-7  balon bahçesi
      [4190, F1 - 90], [4850, F1 - 40], [5045, F1 - 390],                  // 8-10 ateşböcekleri
      [6050, UP - 40], [6480, UP - 40], [7200, UP - 40],                   // 11-13 Elif'in yolu
      [6100, F2 - 40], [6500, F2 - 40], [7150, F2 - 40],                   // 14-16 Çağrı'nın yolu
      [7950, 1560], [8400, 1225], [8640, 1225],                            // 17-19 gökyüzü
      [8800, F3 - 40], [8950, F3 - 380],                                   // 20-21
      [9380, F3 - 40],                                                     // 22 son soru kapısının ardında
    ],
    // binilen balonlar: x, ipin ucu y (zıplayıp tutunulur), top = en fazla bu yüksekliğe çıkar (gövdenin üstü)
    balloons: [
      { x: 1650, y: F0 - 75, top: 2040 },
      { x: 1800, y: F0 - 75, top: 2040 },
      { x: 7900, y: F2 - 75, top: 1200 },
      { x: 8010, y: F2 - 75, top: 1200 },
    ],
    // balonlara bağlı kasa: okla vurulunca düşer (kasanın ortası)
    balloonBoxes: [{ x: 2750, y: F1 - 430 }],
    cake: { x: 9640, y: F3 },
    crumble: [[3960, F1, 100], [4140, F1 - 20, 100]],
    blink: [[5000, F1 - 115, 90, 0], [5100, F1 - 230, 90, 1.65], [5000, F1 - 345, 90, 0]],
    spikes: [
      [3900, F1 + 250, 400],                 // çürük tahtaların altı
      [5000, F1, 150],                       // tırmanışın dibi
      [8132, F2 + 300, 568],                 // balonların altı
      [9020, F3, 80],                        // süreli kapı yolu
    ],
    secrets: [
      { x: 2100, y: 2600, w: 140, h: 100 },
      { x: 5200, y: 2200, w: 140, h: 100 },
    ],
    enemies: [],
    extraClouds: {
      normal: [[8450, 1100], [6000, 1750]],
      zor: [[2300, 2150], [4500, 2150], [7300, 1750], [8600, 1050], [9000, 1250]],
    },
    stars: [
      { x: 2170, y: 2660, text: 'Gizli oda 1 ✨ (anı sonra eklenecek)' },
      { x: 5270, y: 2260, text: 'Gizli oda 2 ✨ (anı sonra eklenecek)' },
    ],
    checkpoints: [
      [1550, F0], [2200, F1], [3450, F1], [4350, F1], [5250, F2], [5800, F2],
      [7450, F2], [7820, F2], [8750, F3], [9370, F3],
    ],
    benches: [{ x: 420, y: F0, roof: true }, { x: 3500, y: F1 }, { x: 7550, y: F2 }, { x: 9950, y: F3 }],
    signs: [
      { x: 640, y: F0, text: 'Elif 22 🎂\n22 mumu toplayın' },
      { x: 1100, y: F0, text: 'Yüksekteki mum:\nL: Elif\'i fırlat' },
      { x: 1560, y: F0, text: 'Balona zıpla 🎈\n←/→ yön · S/↓ bırak' },
      { x: 2620, y: F1, text: 'Çağrı: kasanın\nbalonlarını vur 🎯' },
      { x: 4380, y: F1, text: 'Biri plakada,\nöbürü kolu çeksin' },
      { x: 5850, y: F2, text: 'Elif ↑ üstten\nÇağrı → alttan' },
      { x: 7850, y: F2 + 0, text: 'Balonlarla\nçukurun üstünden' },
      { x: 9560, y: F3, text: 'Pastanın yanında\nsarılın 🤗' },
    ],
    texts: [
      { x: 700, y: F0 - 520, text: 'İyi ki doğdun Elif 💖', size: 44, color: '#ffd1e0' },
      { x: 9640, y: F3 - 470, text: '22 🎂', size: 64, color: '#ffd166' },
    ],
    finish: { x: 9640, y: F3 - 330 },
  });
})();
