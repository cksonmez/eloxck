// HARİTA 3: İstanbul — bir kere gittik ama güzeldi. Parçalı bulutlu.
// Zorluk: Boğaz'da vapur ve deniz taksileri, dalgalar ve martılar; denize düşen kontrol noktasına döner.
// Sonunda ilk konserimiz 🎤
(() => {
  const GY = 1200; // sokak / iskele yüzeyi
  const WY = 1236; // deniz yüzeyi
  G.LEVELS.push({
    id: 'istanbul',
    name: 'İstanbul',
    weather: '🌤️ parçalı bulutlu',
    blurb: 'Boğaz, vapur ve ilk konserimiz',
    intro: 'İstanbul 🌤️ Vapurdan düşmeyin! Dalga gelince S / ↓ basılı tutup tutunun. Martılara dikkat 🐦',
    tips: 'Vapurda dalga gelince S / ↓ basılı: tutun  ·  Martıyı okla ya da mızrakla kovala  ·  Denize düşen kontrol noktasına döner',
    width: 7600,
    height: 1500,
    spawn: { x: 200, y: GY - 30 },
    theme: {
      ground: 'cobble', stone: 'building', plank: 'awning',
      sky: ['#5aa9e6', '#b6def6', '#f7e8d6'], sun: 0.85,
      clouds: { n: 9, tint: 0xffffff, alpha: 0.92, scale: [0.8, 1.8], y: [20, 260] },
      layers: [
        { tex: 'bg_skyline', y: 330, h: 260, par: 0.06, tint: 0x7085a8 },
        { tex: 'bg_sea', y: 120, h: 120, par: 0.2 },
      ],
      photo: 'istanbul', photoFit: 'full', // arka plan kırpılmadan olduğu gibi
    },
    ground: [
      [0, GY, 800, 300, 'cobble'],        // sahil
      [800, GY, 200, 40, 'pier'],         // iskele 1
      [2700, GY, 200, 40, 'pier'],        // iskele 2
      [2900, GY, 500, 300, 'cobble'],     // ara rıhtım
      [4720, GY, 200, 40, 'pier'],        // iskele 3
      [4920, GY, 2680, 300, 'cobble'],    // şehir + konser alanı
      [6900, 1100, 600, 100, 'stage'],    // konser sahnesi
    ],
    // deniz: bu alanda suya düşen kontrol noktasına döner
    water: [{ x: 800, w: 4120, y: WY }],
    // vapurlar: x0 ile x1 arasında gidip gelir (güvertenin sol kenarı). start: 1 ise sağdan başlar
    ferries: [
      { kind: 'ferry', x0: 1000, x1: 2300, y: GY, w: 400, speed: 130, wait: 2.5 },
      { kind: 'boat', x0: 3400, x1: 3800, y: GY, w: 220, speed: 110, wait: 2 },
      { kind: 'boat', x0: 4100, x1: 4500, y: GY, w: 220, speed: 110, wait: 2, start: 1, follow: 1 }, // 2. tekneye bağlı: hep onunla aynı anda
    ],
    gulls: [
      { x0: 1100, x1: 2600, y: 980 },
      { x0: 1500, x1: 2500, y: 920 },
      { x0: 3450, x1: 4650, y: 960 },
    ],
    stone: [
      [5200, 980, 240, 220],               // bina A
      [5560, 900, 220, 300],               // bina B
      [6500, 0, 50, 900],                  // konser kapısının üstü
    ],
    oneway: [[5090, 1090, 110], [5450, 1090, 100]], // tenteler (ikincisi binaların arasındaki sokaktan çıkış)
    doors: [{ id: 'concertGate', x: 6500, y: 900, w: 50, h: 300 }],
    plates: [{ x: 6150, y: GY }, { x: 6350, y: GY }],
    platesOpen: 'concertGate',
    // kavga bulutları. enemies: her zorlukta · extraClouds: Normal'de normal, Zor'da normal + zor da eklenir
    enemies: [[5420, 820], [5900, 900]],
    extraClouds: {
      normal: [[700, 1020], [3150, 1000]],
      zor: [[1500, 980], [2850, 1020], [4300, 980], [5050, 1000], [6250, 960], [6750, 960]],
    },
    // ANILAR: metinleri istediğiniz gibi değiştirin
    // ANILAR: photo = assets/memories/ içindeki resmin adı (uzantısız), text = fotoğrafın altındaki yazı
    stars: [
      { x: 300, y: 1110, photo: 'bombaci-fatih-sagolsun', text: 'Bombacı Fatih adamdır' },
      { x: 1700, y: 1090, photo: 'ilk-vapur-just', text: 'İlk vapur just' },
      { x: 3150, y: 1110, photo: 'fena-yetenekli-bi-ikiliyiz', text: 'Fena yetenekli bi çift' },
      { x: 7380, y: 1010, photo: 'onlar-da-ikimizin-askim', text: 'Onlar da ikimizin aşkım' },
    ],
    // iskele kenarından uzak: yeniden doğan denize düşmesin
    checkpoints: [[600, GY], [2790, GY], [4810, GY], [6000, GY], [6620, GY]],
    // roof: true = kiremit çatılı kulübe (haritanın başı), yoksa bank
    benches: [{ x: 420, y: GY, roof: true }, { x: 3050, y: GY }],
    signs: [
      { x: 120, y: GY, text: 'İstanbul 🌤️\nvapura binelim ⛴️' },
      { x: 720, y: GY, text: 'İskele\nS / ↓: tutun!' },
      { x: 3300, y: GY, text: 'Deniz taksi →\natlamayı zamanla' },
      { x: 6040, y: GY, text: 'Konser girişi\nikiniz birden basın' },
    ],
    decor: [
      ['cat', 330, GY], ['simitci', 590, GY], ['cat', 2960, GY], ['simitci', 3230, GY],
      ['catB', 5300, 980], ['cat', 5650, 900], ['catB', 6230, GY],
      ['speaker', 6935, 1100, { depth: 3.5 }], ['speaker', 7465, 1100, { depth: 3.5 }],
    ],
    backdrops: [
      { tex: 'stageBase', x: 6932, y: 792, w: 536, h: 308, depth: 1.5, alpha: 0.95 },
      { tex: 'truss', x: 6900, y: 760, w: 32, h: 340, depth: 2 },
      { tex: 'truss', x: 7468, y: 760, w: 32, h: 340, depth: 2 },
      { tex: 'truss', x: 6900, y: 760, w: 600, h: 32, depth: 2 },
      { tex: 'crowd', x: 6560, y: GY - 70, w: 330, h: 70, depth: 3 },
    ],
    beams: [
      { x: 7000, y: 792, color: 0xff5fa2 },
      { x: 7200, y: 792, color: 0x5fe1ff },
      { x: 7400, y: 792, color: 0xffd166 },
    ],
    texts: [{ x: 7200, y: 705, text: 'İLK KONSERİMİZ 🎤', size: 40, color: '#ffd1e0', depth: 3 }],
    finish: { x: 7200, y: 1100 - 70 },
  });
})();
