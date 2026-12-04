// HARİTA 4: Gizli Geçitler — katlı harita. Zorluk bulutlardan değil, hareket ve iş birliğinden gelir.
// (Görüntü, anılar ve adı sonra değişecek: şimdilik sadece oynanış.)
//
// Akış (soldan sağa, aşağıdan yukarı):
//  1) Başlangıç · gizli oda 1: soldaki duvarın dibindeki yarıktan sadece Elif kayarak girer
//  2) İki kat: Çağrı Elif'i taşın üstüne fırlatır.
//     Üst yol (Elif): alçak kirişin altından kay → kapı (Çağrı alttaki plakaya basılı tutarken açık)
//                     → yüksek duvar: mızrağı duvara sapla, basamak yap → kolu çek (alttaki kapı açılır)
//     Alt yol (Çağrı): kasayı plakaya it (Elif'in kapısı açık kalsın) → çatlak duvarı koşarak kır → Elif'in açtığı kapı
//  3) Kuyu: çıkıntılardan yukarı, Çağrı Elif'i üst kata fırlatır, Elif kolu çeker → sarmaşık sarkar, Çağrı tırmanır
//  4) Çürük tahtalar (basınca düşer) · gizli oda 2: boşluğa sarkan çıkıntının arkasında
//     · plakalı kapı: biri basılı tutar, öbürü geçip kolu çeker (kapı hep açık kalır) · dikenler
//  5) Asansör · gizli oda 3: asansör yükselirken duvardaki boşluğa atla
//     · uzun atlayış (Çağrı J ile koşarak, Elif paten/parende) · çatlak duvar
//     · son kapı: biri yüksek çıkıntıdaki plakada (Elif'i fırlat), öbürü yerdeki plakada, aynı anda
(() => {
  const GY = 2200; // en alt kat
  const UY = 1650; // orta kat
  const TY = 1250; // üst kat
  G.LEVELS.push({
    id: 'gecitler',
    name: 'Gizli Geçitler',
    weather: '⛅ değişken',
    blurb: 'Katlar, gizli odalar, ortak bulmacalar',
    intro: 'Gizli Geçitler 🗝️ Burada zorluk bulutlarda değil: birbirinizi fırlatın, plakalara basın, çürük tahtalarda durmayın. 3 gizli oda var 🤫',
    tips: "Çağrı L: Elif'i fırlat · Elif Shift + S: alçaktan kay · Elif G: mızrağı duvara sapla, basamak olur · Plakalı kapı: biri bassın, öbürü geçsin · Çürük tahtada durmayın · 3 gizli oda 🤫",
    width: 6400,
    height: 2500,
    spawn: { x: 220, y: GY - 30 },
    theme: {
      ground: 'grass', stone: 'stone', plank: 'plank',
      sky: ['#6aa6d8', '#bcdcf0', '#f3e6cf'], sun: 0.6,
      clouds: { n: 6, tint: 0xffffff, alpha: 0.85, scale: [0.8, 1.5], y: [30, 220] },
    },
    ground: [
      [0, GY, 2880, 300],                  // en alt kat: başlangıç, alt koridor, kuyunun dibi
      [2880, UY, 420, 850],                // orta kat A (kuyunun üstü)
      [3900, UY, 700, 130],                // orta kat B (çürük tahtalardan sonra)
      [4800, TY, 400, 130],                // üst kat C1 (asansörün üstü)
      [5520, TY, 880, 1250],               // üst kat C2 (son bölüm)
    ],
    stone: [
      [0, 1700, 40, 500], [40, 1700, 120, 460],          // soldaki duvar (altındaki yarık: gizli oda 1)
      [1000, 1900, 1200, 160],                           // iki katı ayıran taş: üstü Elif'in yolu, altı Çağrı'nın koridoru
      [1180, 1500, 140, 376],                            // alçak kiriş: altından sadece kayarak geçilir
      [1440, 1300, 40, 400],                             // 1. kapının üstü
      [1640, 1640, 60, 260],                             // yüksek duvar: mızrak basamağı gerekir
      [2800, UY, 80, GY - UY],                           // kuyunun sağ duvarı (sarmaşık buraya sarkar)
      [4020, 1780, 580, 80], [3900, 1860, 700, 640],     // orta kat B'nin altı (gizli oda 2 burada)
      [4200, 900, 40, 550],                              // 3. kapının üstü
      [4920, 1380, 280, 100], [4800, 1480, 400, 1020],   // üst kat C1'in altı (gizli oda 3 burada)
      [5700, 800, 40, 290],                              // çatlak duvarın üstü
      [6200, 400, 50, 550],                              // son kapının üstü
    ],
    cracked: [[1640, 2060, 40, 140], [5700, 1090, 40, 160]],
    oneway: [
      [2420, 2090, 160], [2620, 1980, 170],              // kuyudaki çıkıntılar
      [3846, 1860, 54],                                  // boşluğa sarkan çıkıntı (gizli oda 2'nin önü)
      [5850, 950, 170],                                  // yüksek çıkıntı (son plaka)
    ],
    ivy: [
      { x: 2768, y: UY, w: 32, h: GY - UY, wallDir: 1, id: 'shaftIvy' }, // kol çekilince sarkar
      { x: 3868, y: UY, w: 32, h: 210, wallDir: 1 },                      // gizli oda 2'den çıkış
    ],
    boxes: [[1150, GY - 32]],
    doors: [
      { id: 'd1', x: 1440, y: 1700, w: 40, h: 200 },     // Elif'in yolunda: alttaki plaka basılıyken açık
      { id: 'd2', x: 1900, y: 2060, w: 40, h: 140 },     // Çağrı'nın koridorunda: Elif'in kolu açar
      { id: 'd3', x: 4200, y: 1450, w: 40, h: 200 },     // plakalı kapı (kol çekilince hep açık)
      { id: 'd4', x: 6200, y: 950, w: 50, h: 300 },      // son kapı: iki plaka aynı anda
    ],
    levers: [
      { x: 1800, y: 1900, target: 'd2' },
      { x: 3050, y: UY, target: 'shaftIvy' },
      { x: 4290, y: UY, target: 'd3' },
    ],
    plates: [
      { x: 1500, y: GY, opens: 'd1', hold: true },
      { x: 4060, y: UY, opens: 'd3', hold: true },
      { x: 5935, y: 950, opens: 'd4' },
      { x: 6080, y: TY, opens: 'd4' },
    ],
    crumble: [[3370, UY, 120], [3560, UY - 20, 120], [3750, UY, 120]],
    lifts: [{ x: 4620, y: UY, w: 160, x2: 4620, y2: TY, speed: 110, wait: 1.2 }],
    spikes: [[4370, UY, 100]],
    secrets: [
      { x: 40, y: 2160, w: 120, h: 40 },
      { x: 3900, y: 1780, w: 120, h: 80 },
      { x: 4800, y: 1380, w: 120, h: 100 },
    ],
    // kavga bulutları (bu haritada az): enemies her zorlukta · extraClouds Normal / Zor'da eklenir
    enemies: [[5900, 1120]],
    extraClouds: {
      normal: [[3150, 1500], [4450, 1480]],
      zor: [[700, 2000], [2260, 2040], [3600, 1450], [5000, 1100], [5400, 1050], [6050, 1100]],
    },
    // gizli odalardaki yıldızlar (anılar sonra eklenecek)
    stars: [
      { x: 100, y: 2182, text: 'Gizli oda 1 ✨ (anı sonra eklenecek)' },
      { x: 3960, y: 1830, text: 'Gizli oda 2 ✨ (anı sonra eklenecek)' },
      { x: 4860, y: 1440, text: 'Gizli oda 3 ✨ (anı sonra eklenecek)' },
    ],
    checkpoints: [[1050, GY], [2240, GY], [2950, UY], [3960, UY], [4540, UY], [4850, TY], [5560, TY]],
    benches: [{ x: 420, y: GY, roof: true }, { x: 5080, y: TY }],
    signs: [
      { x: 640, y: GY, text: 'Gizli Geçitler 🗝️\nikiniz de lazım' },
      { x: 900, y: GY, text: 'Elif ↑ yukarıdan\nÇağrı → aşağıdan' },
      { x: 2310, y: GY, text: 'Kuyu ↑\nbirbirinizi taşıyın' },
      { x: 5150, y: TY, text: 'Uzun atlayış!\nkoşarak / patenle' },
    ],
    finish: { x: 6320, y: TY - 70 },
  });
})();
