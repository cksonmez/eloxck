// HARİTA 2: Orman — çok yürüyüp dolaştığımız yer. Kapalı, hafif yağmurlu.
// Zorluk: çamur (yavaşlatır, zıplamayı kısaltır). 11 mantar toplayıp kamp ateşinde mantar kavurma… sonra halüsinasyon 🍄
(() => {
  const GY = 1200; // alt zemin
  const LY = 1020; // yüksek zemin
  G.LEVELS.push({
    id: 'orman',
    name: 'Orman',
    weather: '🌧️ kapalı, hafif yağmur',
    blurb: 'Yürüyüşler, çamur ve 11 mantar',
    intro: 'Orman 🌧️ Çamurda yavaşlarsınız. 11 mantar toplayın, kamp ateşinde yan yana oturup mantar kavurma yapın 🍄🔥',
    tips: 'Çamur: yavaşlatır, zıplamayı kısaltır  ·  🍄 11 mantar topla → kamp ateşinde ikiniz birden S / ↓',
    width: 7000,
    height: 1500,
    spawn: { x: 220, y: GY - 30 },
    theme: {
      ground: 'forest', stone: 'bark', plank: 'branch', trampoline: 'bigshroom',
      sky: ['#7d8995', '#a9b3bc', '#c5cbd0'], sun: 0,
      clouds: { n: 12, tint: 0x8d97a2, alpha: 0.95, scale: [1.3, 2.2], y: [-20, 150] },
      layers: [
        { tex: 'mountains', y: 400, h: 260, par: 0.05, tint: 0x7f8a99, alpha: 0.8 },
        { tex: 'bg_pines', y: 330, h: 260, par: 0.1, tint: 0x51685d },
        { tex: 'bg_pines', y: 250, h: 260, par: 0.2, tint: 0x34503f },
      ],
      rain: true, gloom: 0.16,
      photo: 'orman',
    },
    ground: [
      [0, GY, 2900, 300],
      [3200, GY, 1600, 300],
      [4320, LY, 480, 180],
      [5560, LY, 1440, 480],
    ],
    stone: [
      [1560, 1100, 240, 60],       // devrik kütük: altından sadece Elif kayar
      [1300, 800, 100, 400],       // sarmaşıklı ağaç gövdesi
      [3700, 0, 60, 1050],         // dev ağaç: dar geçit
      [4600, 0, 40, 840],          // ağır kapının üstü
      [5950, 620, 100, 400],       // tırmanma gövdesi
      [6600, 0, 50, 620],          // son kapının üstü
    ],
    cracked: [[2650, 1040, 40, 160]],
    oneway: [[860, 900, 180], [1080, 800, 160]],
    ivy: [
      { x: 1268, y: 800, w: 32, h: 400, wallDir: 1 },
      { x: 5918, y: 620, w: 32, h: 400, wallDir: 1 }, // yere kadar: Çağrı da tırmanabilsin
    ],
    boxes: [[4050, GY - 32]],
    gates: [{ id: 'heavyGate', x: 4600, y: 840, w: 40, h: 180, maxLift: 120 }],
    doors: [
      { id: 'tunnelDoor', x: 3700, y: 1050, w: 60, h: 110 },
      { id: 'finalDoor', x: 6600, y: 620, w: 50, h: 400 },
    ],
    levers: [
      { x: 3830, y: GY, target: 'tunnelDoor' },
      { x: 4740, y: LY, target: 'heavyGate' },
    ],
    targets: [
      { x: 2060, y: 1080 }, { x: 2200, y: 980 }, { x: 2300, y: 1110 },
      { x: 5640, y: 760, link: 'bridge1' },
    ],
    bridges: [{ id: 'bridge1', x: 4800, y: LY, w: 760 }],
    plates: [{ x: 6250, y: LY }, { x: 6450, y: LY }],
    platesOpen: 'finalDoor',
    trampolines: [[800, GY]],
    // kavga bulutları. enemies: her zorlukta · extraClouds: Normal'de normal, Zor'da normal + zor da eklenir
    enemies: [[1950, 1050], [6300, 880]],
    extraClouds: {
      normal: [[900, 980], [4500, 860]],
      zor: [[1250, 640], [2450, 1020], [3400, 1020], [3950, 1020], [5150, 860], [5750, 820]],
    },
    // çamur: [x, yüzey y, genişlik]
    mud: [[960, GY, 240], [1850, GY, 320], [3240, GY, 340], [4480, LY, 220]],
    // mantarlar: bu noktalardan her oyunda rastgele 11 tanesi seçilir
    mushrooms: {
      count: 11,
      spots: [
        [250, GY], [650, GY], [1000, GY], [950, 900], [1120, 800], [1350, 800], [1680, GY], [2000, GY],
        [2350, GY], [2550, GY], [2780, GY], [3400, GY], [3600, GY], [3800, GY], [4100, GY], [4450, LY],
        [4700, LY], [5650, LY], [5900, LY], [6030, 620], [6350, LY],
      ],
    },
    campfire: { x: 5780, y: LY },
    // ANILAR: metinleri istediğiniz gibi değiştirin
    // ANILAR: photo = assets/memories/ içindeki resmin adı (uzantısız), text = fotoğrafın altındaki yazı
    stars: [
      { x: 1160, y: 760, photo: 'mantar-kasifleri', text: 'Mantar kaşifleri' },
      { x: 1350, y: 770, photo: 'ilk-birlikte-yaptigimiz-maket', text: 'İlk birlikte yaptığımız maket' },
      { x: 3900, y: 1150, photo: 'bitanemle-mcpleri-kesfettik', text: "Bitanemle MCP'leri keşfettik" },
      { x: 6000, y: 585, photo: 'yavrus-bana-yemek-yapmis', text: 'Yavrum bana yemek yapmış' },
    ],
    checkpoints: [[2450, GY], [3300, GY], [4400, LY], [5600, LY], [6150, LY]],
    benches: [{ x: 480, y: GY, roof: true }],
    signs: [
      { x: 120, y: GY, text: 'Orman 🌧️\n11 mantar topla 🍄' },
      { x: 2360, y: GY, text: 'Derinlere →\nçamura dikkat' },
      { x: 2560, y: GY, text: 'Çatlak kaya!\nkoş ya da uç' },
      { x: 3580, y: GY, text: 'Dar geçit…\nkim sığar?' },
      { x: 6350, y: LY, text: 'İkiniz birden\nbasın!' },
    ],
    finish: { x: 6820, y: LY - 70 },
  });
})();
