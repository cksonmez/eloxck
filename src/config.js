// Oyunun genel ayarları. Sayıları değiştirerek oyunun hissini kolayca ayarlayabiliriz.
window.G = window.G || {};

G.W = 1280;          // ekran genişliği
G.H = 720;           // ekran yüksekliği
// NETLİK: oyun 1280x720 düşünülerek yazıldı, ama ekranın gerçek piksel sayısında çizilir.
// (Yoksa tarayıcı küçük resmi büyük ekrana yayar ve görüntü bulanık olur.) 1 = eski hal, en fazla 2.5
G.RES = (() => {
  const px = (window.screen.width || 1280) * (window.devicePixelRatio || 1);
  return Math.min(2.5, Math.max(1, Math.round((px / 1280) * 4) / 4));
})();
// Ekran sahneleri (arka plan, yazılar, menü) 1280x720 koordinatlarıyla çizer; kamera bunu büyütür
G.fitCam = (scene) => scene.cameras.main.setOrigin(0, 0).setZoom(G.RES);
G.GRAVITY = 1500;    // yerçekimi
G.ARROW = { speed: 760, gravity: 320 }; // ok hızı ve okun düşüşü

G.TITLE = 'eloxck';
G.NAMES = { p1: 'Çağrı', p2: 'Elif' };

// Can ve sarılma
G.HEALTH = {
  max: 5,          // kalp sayısı
  hugEvery: 0.8,   // sarılırken kaç saniyede bir kalp dolar
  reviveAt: 2,     // yere yığılan kişi kaç kalbe ulaşınca kalkar
};

// Hareket ayarları (piksel / saniye)
G.TUNING = {
  p1: {
    walk: 230, run: 400,                 // yürüme / sprint (spike)
    accel: 2400, runAccel: 3200, decel: 2800,
    airAccel: 1500, airDecel: 500,
    jump: 640, climb: 170,
  },
  p2: {
    walk: 220, skate: 440,               // yürüme / paten
    accel: 2400, decel: 2800,
    skateAccel: 560, skateDecel: 160,    // paten yavaş hızlanır, uzun kayar
    airAccel: 1300, airDecel: 500,
    jump: 640, flip: 580, climb: 170,    // flip = havada parende
  },
};

// Karakter çarpışma kutuları (görselden bağımsız; ayaklar resmin altına hizalanır)
G.SHAPES = {
  p1: { stand: { tex: 'p1', w: 26, h: 50 } },
  p2: {
    stand: { tex: 'p2', w: 24, h: 48 },
    low: { tex: 'p2_low', w: 24, h: 22 },
  },
};

// KENDİ KARAKTER ÇİZİMLERİNİZ: bu klasörlere bu isimlerle PNG koyunca oyun otomatik kullanır.
// Olmayan dosya sorun değil; o poz için en yakın poz (ya da geçici çizim) kullanılır.
G.ART = {
  p1: {
    dir: 'assets/sen/', poses: ['idle', 'walk1', 'walk2', 'sprint1', 'sprint2', 'jump', 'climb', 'lift', 'aim', 'hug', 'down'],
    // kapalı beyaz boşlukları (yay ile ip arası gibi) sil; sayı = silinecek en küçük boşluk (resim boyuna göre oran)
    fillHoles: 0.0009,
    crop: { sprint2: [0, 0, 1, 0.941] }, // sprint2'nin altındaki gri gölgeyi kes
    // bazı resimler Gemini'de daha büyük/küçük çizilmiş: kafa boyu diğerleriyle aynı olsun diye çarpan
    scale: { down: 0.8 },
    // tek adım resminden yürüme/koşu kareleri üret (src/stride.js). Resim değişirse bu oranlar da güncellenmeli:
    // cut = bacakların başladığı yükseklik, x = iki bacağı ayıran çizgi (figürün kendi kutusuna göre 0..1)
    stride: {
      walk1: { cut: 0.784, x: 0.558, steps: [0, 0.5, 1, 1.5, 2, 1.5, 1, 0.5] },
      sprint1: { cut: 0.624, x: 0.432, steps: [0, 0.3, 0.6, 0.9, 0.6, 0.3] },
    },
  },
  p2: {
    // jump: ilk zıplama · flip: havada ikinci zıplama (parende, dönerken)
    dir: 'assets/elif/', poses: ['idle', 'walk1', 'walk2', 'skate1', 'skate2', 'slide', 'jump', 'flip', 'climb', 'stab', 'hug', 'down'],
    // sola bakan çizimler aynalanır (oyunda hepsi sağa bakmalı)
    mirror: ['slide', 'flip', 'hug'],
    fillHoles: 0.002, // Elif'te daha büyük: beyaz ayakkabıların içi silinmesin
    scale: { jump: 1.33, flip: 1.33, slide: 1.6, climb: 1.4, down: 0.86 },
    stride: { walk1: { cut: 0.804, x: 0.628, steps: [0, 0.5, 1, 1.5, 2, 1.5, 1, 0.5] } },
    // resmin sadece bu kısmı kullanılır (oranlar: sol, üst, sağ, alt); tırmanmadaki büyük sarmaşık kesilir
    crop: {},
  },
};
// kendi çizimlerinizin oyundaki kutusu (çarpışma kutusundan büyük olabilir).
// stand: duruş resminin boyu; diğer pozlar aynı ölçekte çizilir (kollar havadaysa daha uzun olabilir), low: kayma pozu kutusu
G.ART_BOX = { w: 120, h: 88, stand: 72, low: 44 };
G.ART_RES = 3;               // çizimler 3 kat çözünürlükte saklanır (daha net görünüm)
G.art = { p1: {}, p2: {} };  // yüklenen pozlar (otomatik dolar)
G.texRes = {};

// Klavye tuşları (Türkçe Q klavyede de aynı yerde)
// p1 = Çağrı (klavyenin sağı, ok tuşları) · p2 = Elif (klavyenin solu, WASD)
G.KEYS = {
  p1: {
    left: ['LEFT'], right: ['RIGHT'], up: ['UP'], down: ['DOWN'],
    speed: ['J', 'NUMPAD_ONE'], attack: ['K', 'NUMPAD_TWO'], special: ['L', 'NUMPAD_THREE'],
  },
  p2: {
    left: ['A'], right: ['D'], up: ['W', 'SPACE'], down: ['S'],
    speed: ['SHIFT'], attack: ['F'], special: ['G'],
  },
};

G.approach = (v, target, step) => (v < target ? Math.min(v + step, target) : Math.max(v - step, target));
