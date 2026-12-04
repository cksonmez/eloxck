// HARİTA 1: Beytepe Stadyumu — tanıştığımız yer. Güneşli.
// Zorluk: pistte engeller (Elif altından kayabilir) ve bize çarpan koşucular.
(() => {
  const GY = 1200; // zemin yüzeyi
  G.LEVELS.push({
    id: 'stadyum',
    name: 'Beytepe Stadyumu',
    weather: '☀️ güneşli',
    blurb: 'Tanıştığımız yer: koşu pisti',
    intro: 'Beytepe Stadyumu ☀️ Burada tanıştınız! Engellerden zıplayın, koşuculara çarpmayın 🏃',
    tips: 'Engel: zıpla (Elif Shift + S ile altından kayabilir)  ·  Koşucular: üstüne basarsan sekersin, okla / mızrakla devirebilirsin  ·  Tribün kapısı: Çağrı L ile kaldırır',
    width: 6000,
    height: 1500,
    spawn: { x: 220, y: GY - 30 },
    theme: {
      ground: 'grass', stone: 'seatblock', plank: 'plank',
      sky: ['#5fb4ee', '#bfe6fb', '#fff2d6'], sun: 1,
      clouds: { n: 3, tint: 0xffffff, alpha: 0.9, scale: [0.6, 1], y: [40, 200] },
      layers: [
        { tex: 'mountains', y: 400, h: 260, par: 0.05, tint: 0xd9cdb6 },
        { tex: 'hill_far', y: 300, h: 220, par: 0.12, tint: 0xd6d79c },
        { tex: 'bg_stadium', y: 260, h: 200, par: 0.18, tint: 0xb9c3d3 },
        { tex: 'hill_mid', y: 200, h: 180, par: 0.25, tint: 0xb7cf86 },
      ],
      photo: 'stadyum',
    },
    ground: [
      [0, GY, 760, 300, 'grass'],          // giriş, kulübe
      [760, GY, 2840, 300, 'track'],       // koşu pisti
      [3600, GY, 1700, 300, 'concrete'],   // tribün önü
      [5300, 840, 700, 660, 'concrete'],   // kürsü (bitiş)
    ],
    // tribün basamakları
    stone: [
      [3560, 0, 40, 1020],                 // tribün kapısının üstü
      [3800, 1140, 120, 60], [3920, 1080, 120, 120], [4040, 1020, 120, 180],
      [4160, 960, 120, 240], [4280, 900, 120, 300], [4400, 840, 320, 360],
    ],
    gates: [{ id: 'turnstile', x: 3560, y: 1020, w: 40, h: 180, maxLift: 120 }],
    levers: [{ x: 3720, y: GY, target: 'turnstile' }],
    targets: [{ x: 5420, y: 700, link: 'bridge1' }],
    bridges: [{ id: 'bridge1', x: 4720, y: 840, w: 580 }],
    // kavga bulutları. enemies: her zorlukta · extraClouds: Normal'de normal, Zor'da normal + zor da eklenir
    enemies: [[4560, 680]],
    extraClouds: {
      normal: [[1650, 1000], [3000, 1000]],
      zor: [[1100, 960], [2250, 980], [3350, 1000], [4100, 880], [5000, 650], [5550, 640]],
    },
    // engeller (x konumu, pistin üstünde)
    hurdles: [1150, 1420, 1700, 2050, 2320, 2700, 2980, 3260].map((x) => ({ x, y: GY })),
    // koşucular: x0 → x1 arasında koşar, sonra baştan gelir. dir: 1 sağa, -1 sola. delay: ilk çıkış (sn)
    runners: [
      { x0: 800, x1: 3500, y: GY, speed: 270, dir: 1, delay: 1, look: 0 },
      { x0: 800, x1: 3500, y: GY, speed: 250, dir: -1, delay: 4, look: 1 },
      { x0: 800, x1: 3500, y: GY, speed: 300, dir: 1, delay: 9, look: 2 },
      { x0: 800, x1: 3500, y: GY, speed: 240, dir: -1, delay: 13, look: 3 },
    ],
    // ANILAR: metinleri istediğiniz gibi değiştirin
    // ANILAR: photo = assets/memories/ içindeki resmin adı (uzantısız), text = fotoğrafın altındaki yazı
    stars: [
      { x: 330, y: 1110, photo: 'en-en-bas', text: 'En en baş' },
      { x: 1560, y: 1080, photo: 'olmayacak-bi-ydsden-cikis', text: "Olmayacak bi YDS'den çıkış" },
      { x: 2840, y: 1060, photo: 'efsane-foto-orjisi-daha-iyi', text: 'Efsane foto orjisi daha iyi' },
      { x: 5900, y: 770, photo: 'bitanem-ustunlugunu-ilan-ediyor', text: 'Bitanem üstünlüğünü ilan ediyor' },
    ],
    checkpoints: [[900, GY], [1830, GY], [2480, GY], [3640, GY], [4420, 840]],
    benches: [{ x: 470, y: GY, roof: true }],
    signs: [
      { x: 120, y: GY, text: 'Beytepe Stadyumu ☀️\nburada tanıştık' },
      { x: 680, y: GY, text: 'Koşu pisti →\nkoşuculara dikkat!' },
      { x: 3460, y: GY, text: 'Tribün kapısı\nÇağrı: L ile kaldır' },
    ],
    backdrops: [{ tex: 'standsBg', x: 760, y: GY - 280, w: 2840, h: 280, depth: 0.5, alpha: 0.55, procOnly: true }],
    decor: [
      ['floodlight', 900, GY, { depth: 0.6, procOnly: true }],
      ['floodlight', 1650, GY, { depth: 0.6, procOnly: true }],
      ['floodlight', 2750, GY, { depth: 0.6, procOnly: true }],
      ['floodlight', 3400, GY, { depth: 0.6, procOnly: true }],
    ],
    texts: [{ x: 2180, y: GY - 310, text: 'BEYTEPE', size: 64, color: '#ffffff' }],
    finish: { x: 5650, y: 840 - 70 },
  });
})();
