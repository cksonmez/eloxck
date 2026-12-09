// HARİTA 6: Elif 22 — Doğum Günü 🎂  (yazılar, mektup ve sorular: src/dogumgunu.js)
// 22 mumu toplayın, 6 soru kapısını birlikte açın, en sonda pastanın başında sarılıp mumları yakın ve üfleyin.
// YANLIŞ CEVAP = ikiniz de geride bir kontrol noktasına dönersiniz (back), o yolu yeniden geçersiniz.
//
// Akış (soldan sağa, aşağıdan yukarı):
//  1) Davet: ilk 3 mum (biri yüksekte: Çağrı Elif'i fırlatır) → SORU 1 (Koru'daki bank)        yanlışsa: başlangıç
//  2) Balon Bahçesi: balona tutunup uçun, havadaki mumlar · Çağrı balonlu kasayı okla vurur, kasa plakaya düşer
//     · gizli oda 1 → SORU 2 (ilk fotoğraf, mezuniyet)                                           yanlışsa: balonların önü
//  3) Ateşböcekleri: çürük tahtalar, plakalı kapı + kol, ritimle yanan tahtalarla tırmanış · gizli oda 2
//     → MUM KAPISI (10 mum) → SORU 3 (yumruk makinesi)                                             yanlışsa: plakalı kapının önü
//  4) Kalp Yolu (ayrı yollar): Elif üstte, Çağrı altta, birbirinize kapı açarsınız → SORU 4 (karting)  yanlışsa: ayrılan yolun başı
//  5) Elma Bahçesi: dikenli çukurun üstünde üç asansör · Çağrı Elif'i yüksek kayaya fırlatır, Elif kolu çekip
//     sarmaşığı sarkıtır · ELMA YARIŞI: süreli kapıya kadar çürük tahtalardan koşu → SORU 5 (elmalar)   yanlışsa: asansörlerin önü
//  6) Gökyüzü Balonları: dikenli uçurumun üstünden balonla geçin · süreli kapı (Elif yüksekteki plakada)
//  7) Mutfak Kulesi: trambolin, çürük ve ritimli tahtalarla yukarı tırmanış
//  8) Mutfak: ağır kapı (Çağrı kaldırır, Elif altından geçip kolu çeker) · ocak çukuru · çatlak duvar (Çağrı koşarak kırar)
//     → SORU 6 (yemek) → MUM KAPISI (22 mum) → PASTA                                                yanlışsa: süreli kapının önü
(() => {
  // Harita yarına kadar gizli: harita seçiminde sadece adresin sonuna ?harita eklenince görünür
  if (!new URLSearchParams(location.search).has('harita')) return;
  const F0 = 2700; // başlangıç
  const F1 = 2300; // balon bahçesinin üstü
  const F2 = 1850; // kalp yolu
  const F3 = 1400; // gökyüzü / kulenin dibi
  const F4 = 700;  // mutfak ve pasta (en üst)
  const UP = 1590; // kalp yolunda Elif'in üst yolu
  const E1 = 1660; // elma bahçesi: asansörlerden sonraki set
  const E2 = 1280; // elma bahçesi: yüksek kaya ve yarış yolu
  // soru kapısı: kapı + üstünde tavana kadar duvar
  const qdoor = (id, x, y) => ({ id, x, y: y - 220, w: 40, h: 220 });
  const qwall = (x, y) => [x, y - 1000, 40, 780];
  G.LEVELS.push({
    id: 'dogumgunu',
    name: 'Elif 22 🎂',
    weather: '🌙 doğum günü gecesi',
    blurb: '22 mum, 6 soru, balonlar, pasta',
    intro: 'İyi ki doğdun Elif! 🎂 22 mumu birlikte toplayın, 6 soru kapısını birlikte açın, pastaya birlikte ulaşın 💞 Dikkat: yanlış cevap sizi geri gönderir!',
    tips: 'Balona zıplayıp tutunun: ←/→ yönlendir, S/↓ bırak · Soru kapısı: ikiniz de önünde S/↓ · Şıklarda ikiniz de AYNI şıkkı seçmelisiniz · YANLIŞ CEVAP = geride bir kontrol noktasına dönersiniz · 🕯️ Mum kapıları yeterli mumla açılır · 2 gizli oda 🤫',
    width: 15300,
    height: 3000,
    spawn: { x: 220, y: F0 - 30 },
    bday: true,
    blinkOn: 2.4,
    blinkOff: 0.9,
    theme: {
      ground: 'grass', stone: 'stone', plank: 'plank',
      sky: ['#1d1240', '#5b2d6e', '#e889a8'], sun: 0.55, night: true,
      clouds: { n: 7, tint: 0xd9b8ff, alpha: 0.45, scale: [0.8, 1.6], y: [60, 260] },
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
      [5200, F2, 2800, 350],                 // 4) kalp yolu (altında gizli oda 2)
      [8000, F2 + 260, 700, 400],            // 5) asansör çukurunun dibi (dikenli)
      [8700, E1, 800, 900],                  // 5) asansörlerden sonraki set
      [9500, E2 + 220, 740, 1100],           // 5) elma yarışının altındaki çukur (dikenli)
      [10240, E2, 360, 570],                 // 5) yarışın sonu + soru 5
      [10600, F2, 500, 350],                 // 6) balonların kalkış yeri
      [11100, F2 + 300, 600, 400],           // 6) balonların altındaki dikenli çukur
      [11700, F3, 1100, 1600],               // 6-7) gökyüzü katı + kulenin dibi
      [12800, F4, 600, 2300],                // 8) mutfak: ağır kapı
      [13400, F4 + 250, 500, 2050],          // 8) ocak çukurunun dibi (dikenli)
      [13900, F4, 1400, 2300],               // 8) mutfak: çatlak duvar, soru 6, pasta
    ],
    stone: [
      qwall(1400, F0),                       // soru kapısı 1'in üstü
      [2240, 2600, 1660, 400], [2100, F0, 140, 300], // gizli oda 1'in çevresi
      qwall(3000, F1),                       // balonlu kasa kapısının üstü
      qwall(3700, F1),                       // soru kapısı 2
      qwall(4650, F1),                       // plakalı kapı
      [5340, 2200, 2660, 400], [5200, F1, 140, 700], // gizli oda 2'nin çevresi
      qwall(5400, F2),                       // mum kapısı 1
      qwall(5650, F2),                       // soru kapısı 3
      [5900, UP, 1500, 40],                  // kalp yolu: Elif'in üst yolu (Çağrı'nın koridorunun tavanı)
      [6200, 1250, 140, 305],                // alçak kiriş (Elif kayarak geçer)
      [6900, 1000, 40, 430],                 // Elif'in kapısının üstü
      qwall(7700, F2),                       // soru kapısı 4
      [9100, E2, 400, E1 - E2],              // 5) yüksek kaya (Elif fırlatılır, Çağrı sarmaşıkla çıkar)
      qwall(10300, E2),                      // 5) elma yarışının süreli kapısı
      qwall(10500, E2),                      // soru kapısı 5
      qwall(12150, F3),                      // 6) süreli kapı (kulenin girişi)
      [13100, 0, 40, F4 - 180],              // 8) ağır kapının üstü
      [14000, 0, 40, F4 - 220],              // 8) çatlak duvarın üstü
      qwall(14200, F4),                      // soru kapısı 6
      qwall(14350, F4),                      // mum kapısı 2
    ],
    cracked: [
      [6300, UP + 40, 40, F2 - UP - 40],     // Çağrı'nın koridorundaki çatlak duvar
      [14000, F4 - 220, 40, 220],            // mutfak: kiler duvarı (Çağrı koşarak kırar)
    ],
    oneway: [
      [950, F0 - 120, 120],                  // alçak tahta (mum 2)
      [1150, F0 - 330, 110],                 // yüksek tahta (mum 3: Elif'i fırlat)
      [2450, F1 - 300, 100],                 // yüksek tahta (mum 6)
      [11900, F3 - 330, 100],                // süreli kapının plakası (Elif'i fırlat)
      [12330, 1060, 150],                    // kule: trambolinden ilk tahta
    ],
    ivy: [
      { x: 4268, y: F1, w: 32, h: 250, wallDir: 1 },      // çürük tahta çukurundan çıkış
      { x: 8000, y: F2, w: 32, h: 260, wallDir: -1 },     // asansör çukurundan çıkış (geri)
      { id: 'iv1', x: 9068, y: E2, w: 32, h: E1 - E2, wallDir: 1 }, // yüksek kaya: Elif kolu çekince sarkar
      { x: 9500, y: E2, w: 32, h: 220, wallDir: -1 },     // yarış çukurundan çıkış (geri)
      { x: 10600, y: E2, w: 32, h: F2 - E2, wallDir: -1 }, // soru 5'ten sonra geri dönmek için
      { x: 11100, y: F2, w: 32, h: 300, wallDir: -1 },    // balon çukurundan çıkış
      { x: 13400, y: F4, w: 32, h: 250, wallDir: -1 },    // ocak çukurundan çıkış (geri)
    ],
    lifts: [
      { x: 8040, y: F2, w: 100, x2: 8240, y2: F2, speed: 120, wait: 0.5 },     // yatay
      { x: 8380, y: F2, w: 100, x2: 8380, y2: E1 + 10, speed: 80, wait: 0.8 }, // dikey
      { x: 8510, y: E1 + 10, w: 90, x2: 8590, y2: E1 + 10, speed: 90, wait: 0.4 }, // yatay, sete
    ],
    gates: [{ id: 'g1', x: 13100, y: F4 - 180, w: 40, h: 180, maxLift: 120 }],
    trampolines: [[12260, F3]],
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
      { id: 'd5a', x: 10300, y: E2 - 220, w: 40, h: 220 }, // elma yarışı: süreli kapı
      qdoor('q5', 10500, E2),
      { id: 'd5', x: 12150, y: F3 - 220, w: 40, h: 220 },  // kulenin süreli kapısı
      qdoor('q6', 14200, F4),
      qdoor('mk2', 14350, F4),
    ],
    levers: [
      { x: 4800, y: F1, target: 'd3' },
      { x: 9250, y: E2, target: 'iv1' },                   // yüksek kayanın tepesi: sarmaşık
      { x: 13250, y: F4, target: 'g1' },                   // ağır kapının arkası: kapıyı açık tutar
    ],
    plates: [
      { x: 2750, y: F1, opens: 'd2' },                     // balonlu kasa buraya düşer
      { x: 4450, y: F1, opens: 'd3', hold: true },
      { x: 6600, y: UP, opens: 'd4c', hold: true },
      { x: 9460, y: E2, opens: 'd5a', timer: 5, any: true },  // elma yarışı başlar
      { x: 10400, y: E2, opens: 'd5a', timer: 5, any: true }, // yarış kapısı: geri dönmek için iç plaka
      { x: 11950, y: F3 - 330, opens: 'd5', timer: 5, any: true },
      { x: 12720, y: F3, opens: 'd5', timer: 5, any: true },   // kule kapısı: geri dönmek için iç plaka
    ],
    targets: [{ x: 7050, y: F2 - 110, link: 'd4e' }],
    // soru kapıları: tabelanın yeri (kapının solunda) · back: yanlış cevapta dönülen kontrol noktası
    quizzes: [
      { id: 'q1', x: 1330, y: F0, back: [250, F0] },
      { id: 'q2', x: 3630, y: F1, back: [1550, F0] },
      { id: 'q3', x: 5580, y: F2, back: [4350, F1] },
      { id: 'q4', x: 7630, y: F2, back: [5800, F2] },
      { id: 'q5', x: 10440, y: E2, back: [7820, F2] },
      { id: 'q6', x: 14130, y: F4, back: [11750, F3] },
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
      [8430, E1 - 60],                                                     // 17 dikey asansörün tepesi (zıpla)
      [9420, E2 - 40],                                                     // 18 yüksek kayanın tepesi
      [9870, E2 - 110],                                                    // 19 yarışın ortasında, havada
      [11400, 1225],                                                       // 20 gökyüzünde (balonla)
      [11950, F3 - 380],                                                   // 21 süreli kapının plakası
      [12215, 640],                                                        // 22 kulenin sol üst köşesi (Elif parende)
    ],
    // binilen balonlar: x, ipin ucu y (zıplayıp tutunulur), top = en fazla bu yüksekliğe çıkar (gövdenin üstü)
    balloons: [
      { x: 1650, y: F0 - 75, top: 2040 },
      { x: 1800, y: F0 - 75, top: 2040 },
      { x: 10900, y: F2 - 75, top: 1200 },
      { x: 11010, y: F2 - 75, top: 1200 },
    ],
    // balonlara bağlı kasa: okla vurulunca düşer (kasanın ortası)
    balloonBoxes: [{ x: 2750, y: F1 - 430 }],
    cake: { x: 14700, y: F4 },
    crumble: [
      [3960, F1, 100], [4140, F1 - 20, 100],
      [9580, E2, 140], [9800, E2 - 30, 140], [10020, E2, 140],                  // elma yarışı
      [12370, 860, 110],                                                         // kule
      [13630, F4 - 10, 90],                                                      // ocak çukuru
    ],
    blink: [
      [5000, F1 - 115, 90, 0], [5100, F1 - 230, 90, 1.65], [5000, F1 - 345, 90, 0],
      [12560, 960, 100, 0], [12560, 760, 140, 1.6],                              // kule
      [13470, F4, 90, 0], [13790, F4, 90, 1.2],                                  // ocak çukuru
    ],
    spikes: [
      [3900, F1 + 250, 400],                 // çürük tahtaların altı
      [5000, F1, 150],                       // tırmanışın dibi
      [8032, F2 + 260, 668],                 // asansör çukuru
      [9532, E2 + 220, 708],                 // elma yarışının çukuru
      [11132, F2 + 300, 568],                // balonların altı
      [12020, F3, 80],                       // süreli kapı yolu
      [13432, F4 + 250, 468],                // ocak çukuru
    ],
    secrets: [
      { x: 2100, y: 2600, w: 140, h: 100 },
      { x: 5200, y: 2200, w: 140, h: 100 },
    ],
    enemies: [],
    extraClouds: {
      normal: [[6000, 1750], [9380, 1080], [11450, 1100], [12480, 900], [13650, 600]],
      zor: [[2300, 2150], [4500, 2150], [7300, 1750], [8400, 1700], [9850, 1150], [11600, 1050], [12000, 1250], [13200, 600], [14450, 600]],
    },
    stars: [
      { x: 2170, y: 2660, text: 'Gizli oda 1 ✨ (anı sonra eklenecek)' },
      { x: 5270, y: 2260, text: 'Gizli oda 2 ✨ (anı sonra eklenecek)' },
    ],
    checkpoints: [
      [1550, F0], [2200, F1], [3450, F1], [4350, F1], [5250, F2], [5800, F2],
      [7450, F2], [7820, F2], [8740, E1], [9150, E2], [10360, E2], [10650, F2],
      [11750, F3], [12210, F3], [12850, F4], [13950, F4],
    ],
    benches: [
      { x: 420, y: F0, roof: true }, { x: 3500, y: F1 }, { x: 7550, y: F2 }, { x: 10800, y: F2 },
      { x: 12980, y: F4 }, { x: 15050, y: F4 },
    ],
    signs: [
      { x: 640, y: F0, text: 'Elif 22 🎂\n22 mumu toplayın' },
      { x: 1100, y: F0, text: 'Yüksekteki mum:\nL: Elif\'i fırlat' },
      { x: 1560, y: F0, text: 'Balona zıpla 🎈\n←/→ yön · S/↓ bırak' },
      { x: 2620, y: F1, text: 'Çağrı: kasanın\nbalonlarını vur 🎯' },
      { x: 4380, y: F1, text: 'Biri plakada,\nöbürü kolu çeksin' },
      { x: 5850, y: F2, text: 'Elif ↑ üstten\nÇağrı → alttan' },
      { x: 7900, y: F2, text: 'Elma Bahçesi 🍏\nasansörleri kollayın' },
      { x: 8880, y: E1, text: 'Çağrı: L ile fırlat\nElif tepede W: parende' },
      { x: 9350, y: E2, text: 'ELMA YARIŞI 🍏\nplakadan inince 5 sn!' },
      { x: 10850, y: F2, text: 'Balonlarla\nçukurun üstünden' },
      { x: 12400, y: F3, text: 'Mutfak Kulesi 🍳\nzıpla, tırman' },
      { x: 13030, y: F4, text: 'Çağrı kapıyı kaldırsın\n(L basılı), Elif geçsin' },
      { x: 13950, y: F4, text: 'Kiler duvarı:\nÇağrı J ile koş 💥' },
      { x: 14560, y: F4, text: 'Pastanın yanında\nsarılın 🤗' },
    ],
    texts: [
      { x: 700, y: F0 - 520, text: 'İyi ki doğdun Elif 💖', size: 44, color: '#ffd1e0' },
      { x: 1250, y: F0 - 560, text: 'Koru 🌳🪑', size: 26, color: '#c9f2c7' },
      { x: 3550, y: F1 - 500, text: '🎓 ilk fotoğrafımız', size: 26, color: '#ffe3a3' },
      { x: 5550, y: F2 - 520, text: '💪 yumruk makinesi', size: 26, color: '#ffc4c4' },
      { x: 7550, y: F2 - 560, text: '🏁 karting günü', size: 26, color: '#c4e1ff' },
      { x: 9700, y: E2 - 520, text: '🍏 Elma Bahçesi', size: 34, color: '#c9f2c7' },
      { x: 12500, y: 560, text: '🍳 Mutfak Kulesi', size: 30, color: '#ffe3a3' },
      { x: 14000, y: F4 - 520, text: 'senin için yemek 🍗🍚', size: 26, color: '#ffd1e0' },
      { x: 14700, y: F4 - 470, text: '22 🎂', size: 64, color: '#ffd166' },
    ],
    finish: { x: 14700, y: F4 - 330 },
  });
})();
