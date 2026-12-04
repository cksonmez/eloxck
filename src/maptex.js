// HARİTA GÖRSELLERİ: stadyum, orman ve İstanbul için kodla çizilen parçalar.
// Gerçek fotoğraf arka planları assets/maps/ klasörüne konunca onlar kullanılır (bkz. BURAYA-RESIMLER.md).
G.makeMapTextures = function (scene) {
  const make = (key, w, h, draw) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    draw(g, w, h);
    g.generateTexture(key, w, h);
    g.destroy();
  };
  const canvas = (key, w, h, draw) => {
    if (scene.textures.exists(key)) return;
    const t = scene.textures.createCanvas(key, w, h);
    draw(t.getContext(), w, h);
    t.refresh();
  };
  // her açılışta aynı görünsün diye basit sabit rastgele
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // ================================================================ ZEMİNLER
  // Üst şerit (…Top) zeminin 5 piksel üstünden başlar: ilk 5 satır yüzeyin üstüne taşan kısım.
  make('trackBase', 32, 32, (g) => {
    g.fillStyle(0xb5513a); g.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 26; i++) { g.fillStyle(rnd() < 0.5 ? 0xa3462f : 0xc76248); g.fillRect((rnd() * 31) | 0, (rnd() * 31) | 0, 2, 1); }
  });
  make('trackTop', 32, 14, (g) => {
    g.fillStyle(0xc45d40); g.fillRect(0, 5, 32, 9);
    g.fillStyle(0xd9775c); g.fillRect(0, 5, 32, 2);
    g.fillStyle(0xfafafa); g.fillRect(0, 9, 32, 2);
  });
  make('concrete', 32, 32, (g) => {
    g.fillStyle(0x9c9ea4); g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x8a8c92); g.fillRect(0, 31, 32, 1); g.fillRect(31, 0, 1, 32);
    for (let i = 0; i < 10; i++) { g.fillStyle(0xadafb5); g.fillRect((rnd() * 30) | 0, (rnd() * 30) | 0, 2, 2); }
  });
  make('concreteTop', 32, 14, (g) => {
    g.fillStyle(0xc9cbd0); g.fillRect(0, 5, 32, 4);
    g.fillStyle(0x7d8086); g.fillRect(0, 9, 32, 2);
  });
  make('grassDark', 32, 14, (g) => {
    g.fillStyle(0x2c6a2b); g.fillRect(0, 7, 32, 5);
    g.fillTriangle(3, 11, 9, 11, 6, 14); g.fillTriangle(17, 11, 24, 11, 21, 14); g.fillTriangle(27, 11, 32, 11, 30, 13);
    g.fillStyle(0x387f34); g.fillRect(0, 3, 32, 6);
    [[0, 4, 2], [3, 1, 6], [7, 3, 10], [11, 0, 14], [15, 2, 18], [19, 1, 22], [23, 3, 26], [27, 0, 30], [30, 2, 32]].forEach(([a, top, b]) => g.fillTriangle(a, 4, b, 4, (a + b) / 2, top));
    g.fillStyle(0x4f9a45); g.fillRect(2, 4, 5, 1); g.fillRect(14, 5, 6, 1); g.fillRect(25, 4, 4, 1);
  });
  make('cobble', 32, 32, (g) => {
    g.fillStyle(0x6d665b); g.fillRect(0, 0, 32, 32);
    [[0, 0, 15, 9], [16, 0, 16, 9], [-6, 10, 14, 10], [9, 10, 14, 10], [24, 10, 14, 10], [0, 21, 12, 10], [13, 21, 19, 10]].forEach(([x, y, w, h]) => {
      g.fillStyle(0x9a9284); g.fillRoundedRect(x + 1, y + 1, w - 2, h - 2, 3);
      g.fillStyle(0xb0a897); g.fillRect(x + 3, y + 2, w - 7, 2);
    });
  });
  make('cobbleTop', 32, 14, (g) => {
    g.fillStyle(0xc3bcae); g.fillRect(0, 5, 32, 6);
    g.fillStyle(0x857e71); g.fillRect(0, 11, 32, 2); g.fillRect(15, 5, 2, 6);
  });
  make('pierWood', 32, 32, (g) => {
    g.fillStyle(0x7a5332); g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x684529); g.fillRect(0, 10, 32, 2); g.fillRect(0, 22, 32, 2);
    g.fillStyle(0x8d643f); g.fillRect(4, 3, 10, 2); g.fillRect(18, 15, 9, 2); g.fillRect(6, 26, 12, 2);
  });
  make('pierTop', 32, 14, (g) => {
    g.fillStyle(0xa8794a); g.fillRect(0, 5, 32, 6);
    g.fillStyle(0x7a5332); g.fillRect(0, 11, 32, 2); g.fillRect(10, 5, 1, 6); g.fillRect(24, 5, 1, 6);
  });
  make('stageBase', 32, 32, (g) => {
    g.fillStyle(0x2b2533); g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x221d29); g.fillRect(0, 15, 32, 2); g.fillRect(15, 0, 2, 32);
    g.fillStyle(0x4a4256); g.fillRect(3, 3, 2, 2); g.fillRect(27, 3, 2, 2); g.fillRect(3, 27, 2, 2); g.fillRect(27, 27, 2, 2);
  });
  make('stageTop', 32, 14, (g) => {
    g.fillStyle(0x3d3549); g.fillRect(0, 5, 32, 7);
    g.fillStyle(0xff5fa2); g.fillCircle(6, 9, 2); g.fillStyle(0x5fe1ff); g.fillCircle(16, 9, 2); g.fillStyle(0xffd166); g.fillCircle(26, 9, 2);
  });
  make('seatblock', 32, 32, (g) => {
    g.fillStyle(0xa8aab0); g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x2f6fd0); g.fillRect(2, 2, 12, 6); g.fillRect(18, 2, 12, 6);
    g.fillStyle(0x245aa8); g.fillRect(2, 7, 12, 2); g.fillRect(18, 7, 12, 2);
    g.fillStyle(0x8e9096); g.fillRect(0, 30, 32, 2);
  });
  make('bark', 32, 32, (g) => {
    g.fillStyle(0x6b4a2f); g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x553a22); [3, 11, 20, 27].forEach((x, i) => g.fillRect(x, 0, 2, 32 - (i % 2) * 6));
    g.fillStyle(0x84603f); [7, 16, 24].forEach((x) => g.fillRect(x, 4, 1, 20));
  });
  make('branch', 32, 14, (g) => {
    g.fillStyle(0x6b4428); g.fillRoundedRect(0, 3, 32, 8, 3);
    g.fillStyle(0x84583a); g.fillRect(2, 4, 26, 2);
    g.fillStyle(0x3d7a35); g.fillEllipse(8, 2, 8, 5); g.fillEllipse(24, 3, 9, 5);
  });
  make('awning', 32, 14, (g) => {
    for (let i = 0; i < 4; i++) { g.fillStyle(i % 2 ? 0xffffff : 0xd8443a); g.fillRect(i * 8, 0, 8, 10); g.fillCircle(i * 8 + 4, 10, 4); }
  });
  make('building', 32, 32, (g) => {
    g.fillStyle(0xe2c9a2); g.fillRect(0, 0, 32, 32);
    g.fillStyle(0xffffff); g.fillRect(7, 5, 18, 21);
    g.fillStyle(0x4d6a8a); g.fillRect(9, 7, 14, 17);
    g.fillStyle(0x7d9cbd); g.fillRect(10, 8, 5, 6);
    g.fillStyle(0xffffff); g.fillRect(15, 7, 2, 17);
    g.fillStyle(0xc3a985); g.fillRect(5, 26, 22, 3);
  });
  make('deckTop', 32, 14, (g) => {
    g.fillStyle(0xc59766); g.fillRect(0, 0, 32, 12);
    g.fillStyle(0x9b7148); g.fillRect(0, 10, 32, 3); g.fillRect(15, 0, 1, 12);
    g.fillStyle(0xdcb084); g.fillRect(2, 2, 9, 1); g.fillRect(19, 2, 9, 1);
  });

  // ================================================================ STADYUM
  make('hurdle', 44, 52, (g) => {
    g.fillStyle(0x9aa1ad); g.fillRect(4, 8, 4, 41); g.fillRect(36, 8, 4, 41);
    g.fillRect(0, 48, 14, 4); g.fillRect(30, 48, 14, 4);
    g.fillStyle(0xffffff); g.fillRect(0, 0, 44, 9);
    g.fillStyle(0x222428); g.fillRect(8, 0, 8, 9); g.fillRect(28, 0, 8, 9);
  });
  // koşucular: 2 karelik koşu (2x çözünürlük)
  const runner = (look, f) => (g) => {
    const S = 2;
    const leg = (pts, c) => {
      g.lineStyle(3.4 * S, c); g.beginPath(); g.moveTo(pts[0][0] * S, pts[0][1] * S);
      for (const p of pts.slice(1)) g.lineTo(p[0] * S, p[1] * S);
      g.strokePath();
      const e = pts[pts.length - 1];
      g.fillStyle(look.shoe); g.fillRoundedRect((e[0] - 2) * S, (e[1] - 1) * S, 6 * S, 3 * S, S);
    };
    const arm = (pts, c) => {
      g.lineStyle(2.6 * S, c); g.beginPath(); g.moveTo(pts[0][0] * S, pts[0][1] * S);
      for (const p of pts.slice(1)) g.lineTo(p[0] * S, p[1] * S);
      g.strokePath();
    };
    const legs = f ? [[[16, 35], [22, 43], [20, 55]], [[16, 35], [11, 44], [5, 49]]] : [[[16, 35], [11, 45], [13, 56]], [[16, 35], [23, 42], [28, 48]]];
    const arms = f ? [[[17, 18], [22, 24], [26, 20]], [[15, 18], [10, 24], [7, 21]]] : [[[17, 18], [12, 24], [9, 28]], [[15, 18], [21, 24], [24, 20]]];
    leg(legs[1], look.skinDark);
    arm(arms[1], look.skinDark);
    g.fillStyle(look.shorts); g.fillRoundedRect(11 * S, 28 * S, 11 * S, 8 * S, 2 * S);
    leg(legs[0], look.skin);
    g.fillStyle(look.shirt); g.fillRoundedRect(11 * S, 15 * S, 11 * S, 15 * S, 3 * S);
    g.fillStyle(look.skin); g.fillCircle(17 * S, 9 * S, 5.5 * S);
    g.fillStyle(look.hair); g.fillEllipse(16 * S, 5.5 * S, 12 * S, 6 * S);
    if (look.tail) g.fillEllipse(10 * S, 9 * S, 4 * S, 9 * S);
    g.fillStyle(0x222222); g.fillRect(20 * S, 8 * S, 1.2 * S, 1.6 * S);
    arm(arms[0], look.skin);
  };
  const RUNNERS = [
    { shirt: 0xf2c14e, shorts: 0x2b3a67, skin: 0xe8b68e, skinDark: 0xcf9b74, hair: 0x3b2a20, shoe: 0xffffff },
    { shirt: 0x4fb3a9, shorts: 0x222222, skin: 0xc68a5c, skinDark: 0xa9714a, hair: 0x111111, shoe: 0xff7a59, tail: true },
    { shirt: 0xe0564f, shorts: 0x333a44, skin: 0xf3d2b8, skinDark: 0xd9b598, hair: 0xb07a45, shoe: 0x5fa8ff, tail: true },
    { shirt: 0x8f7ae6, shorts: 0x1d2a3a, skin: 0xdcae86, skinDark: 0xc0926c, hair: 0x2a1d14, shoe: 0xeeeeee },
  ];
  RUNNERS.forEach((look, i) => { make(`runner${i}_0`, 64, 120, runner(look, 0)); make(`runner${i}_1`, 64, 120, runner(look, 1)); });
  G.RUNNER_LOOKS = RUNNERS.length;

  make('floodlight', 70, 340, (g) => {
    g.fillStyle(0x8d939e); g.fillRect(32, 50, 6, 290);
    g.fillStyle(0x5a606b); g.fillRect(4, 0, 62, 50);
    g.fillStyle(0xfff6c8); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) g.fillCircle(14 + c * 14, 11 + r * 14, 5);
  });
  // tribün (oyun dünyasında, pistin arkasında)
  make('standsBg', 256, 280, (g) => {
    g.fillStyle(0x6d727c); g.fillRect(0, 0, 256, 30);
    const seats = [0x2f6fd0, 0x2f6fd0, 0xf2f2f2, 0x2f6fd0];
    for (let r = 0; r < 9; r++) {
      const y = 30 + r * 26;
      g.fillStyle(r % 2 ? 0xa9adb5 : 0xb3b7bf); g.fillRect(0, y, 256, 26);
      g.fillStyle(seats[r % seats.length]); for (let x = 2; x < 256; x += 16) g.fillRect(x, y + 8, 12, 9);
      for (let x = 8; x < 250; x += 16) {
        if (rnd() < 0.3) {
          g.fillStyle([0xf3d2b8, 0xc68a5c, 0xe8b68e, 0x8d5a3b][(rnd() * 4) | 0]); g.fillCircle(x, y + 5, 4);
          g.fillStyle([0xe0564f, 0xf2c14e, 0x4fb3a9, 0xffffff, 0x8f7ae6][(rnd() * 5) | 0]); g.fillRect(x - 5, y + 9, 10, 8);
        }
      }
    }
    g.fillStyle(0x7e848e); g.fillRect(0, 264, 256, 16);
    g.fillStyle(0xffffff); g.fillRect(0, 262, 256, 2);
  });
  make('bg_stadium', 512, 200, (g) => {
    g.fillStyle(0xffffff);
    g.fillRect(0, 160, 512, 40);
    g.fillEllipse(256, 165, 440, 120);
    g.fillRect(70, 40, 5, 130); g.fillRect(56, 28, 34, 16);
    g.fillRect(437, 40, 5, 130); g.fillRect(423, 28, 34, 16);
  });

  // ================================================================ ORMAN
  make('pine', 100, 230, (g) => {
    g.fillStyle(0x5b3b22); g.fillRect(45, 180, 10, 50);
    g.fillStyle(0x1f4d33); g.fillTriangle(50, 70, 0, 200, 100, 200);
    g.fillStyle(0x27603f); g.fillTriangle(50, 30, 6, 150, 94, 150);
    g.fillStyle(0x31704a); g.fillTriangle(50, 0, 14, 95, 86, 95);
    g.fillStyle(0x3f8558); g.fillTriangle(50, 6, 38, 40, 52, 40);
  });
  make('fern', 44, 24, (g) => {
    g.lineStyle(3, 0x3f7d3a);
    [[22, 24, 4, 6], [22, 24, 14, 1], [22, 24, 30, 1], [22, 24, 40, 7], [22, 24, 22, 0]].forEach(([a, b, c, d]) => g.lineBetween(a, b, c, d));
    g.lineStyle(2, 0x55a04c); g.lineBetween(22, 24, 9, 4); g.lineBetween(22, 24, 35, 4);
  });
  const shroom = (cap, dots, big) => (g, w, h) => {
    const cx = w / 2, r = w / 2 - 1, cy = h * (big ? 0.55 : 0.5);
    g.fillStyle(0xf3ead7); g.fillRoundedRect(cx - w * 0.14, cy - 2, w * 0.28, h - cy + 2, 3);
    g.fillStyle(0xd9ccb2); g.fillRect(cx - w * 0.14, cy, w * 0.28, 2);
    g.fillStyle(cap); g.beginPath(); g.arc(cx, cy, r, Math.PI, Math.PI * 2); g.closePath(); g.fillPath();
    g.fillStyle(dots); [[-0.45, -0.35, 0.14], [0.05, -0.7, 0.12], [0.45, -0.3, 0.11], [-0.1, -0.25, 0.08]].forEach(([dx, dy, rr]) => g.fillCircle(cx + dx * r, cy + dy * r, rr * r * 1.4));
  };
  make('mushRed', 24, 26, shroom(0xd93b30, 0xffffff));
  make('mushBrown', 24, 26, shroom(0x8a5a33, 0xc0905e));
  make('bigshroom', 64, 34, shroom(0x7b6cd9, 0xc8c0ff, true));
  make('logs', 76, 26, (g) => {
    g.fillStyle(0x7b818e); [6, 18, 58, 70].forEach((x) => g.fillEllipse(x, 22, 13, 8));
    g.fillStyle(0x6b4428); g.fillRoundedRect(8, 12, 60, 9, 4);
    g.fillStyle(0x5a381f); g.fillRoundedRect(14, 5, 48, 9, 4);
    g.fillStyle(0xc49a6c); g.fillCircle(10, 16, 4); g.fillCircle(62, 9, 4);
    g.fillStyle(0x2b1a10); g.fillRect(24, 15, 30, 4);
  });
  make('logseat', 80, 24, (g) => {
    g.fillStyle(0x7a4e2c); g.fillRoundedRect(0, 4, 80, 18, 8);
    g.fillStyle(0x93623a); g.fillRect(6, 6, 64, 3);
    g.fillStyle(0xc49a6c); g.fillEllipse(73, 13, 12, 17);
    g.fillStyle(0x93623a); g.fillEllipse(73, 13, 6, 9);
  });
  make('pan', 56, 18, (g) => {
    g.fillStyle(0x2e2e33); g.fillRect(40, 5, 16, 4);
    g.fillEllipse(22, 9, 44, 16);
    g.fillStyle(0x45454d); g.fillEllipse(22, 7, 38, 9);
    g.fillStyle(0xa8703f); [[12, 6], [19, 8], [26, 5], [31, 8], [16, 4], [24, 9]].forEach(([x, y]) => g.fillEllipse(x, y, 6, 4));
    g.fillStyle(0x4f9a45); g.fillRect(20, 5, 2, 1); g.fillRect(28, 7, 2, 1);
  });
  make('mud', 32, 12, (g) => {
    g.fillStyle(0x4a3020); g.fillRoundedRect(0, 2, 32, 10, 4);
    g.fillStyle(0x5e3d28); g.fillEllipse(9, 5, 14, 5); g.fillEllipse(25, 7, 12, 4);
    g.fillStyle(0x8a6a52, 0.9); g.fillRect(5, 4, 5, 1); g.fillRect(21, 6, 4, 1);
    g.fillStyle(0x3a2416); g.fillCircle(16, 8, 2);
  });
  make('raindrop', 2, 16, (g) => { g.fillStyle(0xd6e6ff, 0.9); g.fillRect(0, 0, 2, 16); });
  make('bg_pines', 512, 260, (g) => {
    g.fillStyle(0xffffff);
    g.fillRect(0, 220, 512, 40);
    const trees = [[20, 120], [60, 70], [100, 140], [140, 90], [190, 60], [230, 130], [270, 85], [320, 110], [360, 55], [400, 125], [440, 80], [490, 120]];
    for (const [x, top] of trees) { g.fillTriangle(x, top, x - 34, 240, x + 34, 240); g.fillTriangle(x, top - 20, x - 20, top + 60, x + 20, top + 60); }
  });

  // ================================================================ İSTANBUL
  make('water', 64, 40, (g) => {
    g.fillStyle(0x2f78b5); g.fillRect(0, 6, 64, 34);
    g.fillStyle(0x3f8cc9); g.fillRect(0, 6, 64, 6);
    g.fillStyle(0x8cc8f0); g.fillEllipse(10, 6, 20, 6); g.fillEllipse(42, 7, 22, 6);
    g.fillStyle(0xffffff, 0.7); g.fillRect(6, 5, 7, 1); g.fillRect(38, 6, 8, 1);
    g.fillStyle(0x5aa3da); g.fillRect(20, 20, 10, 1); g.fillRect(48, 28, 8, 1); g.fillRect(4, 33, 9, 1);
  });
  // vapur: güverte çizgisi y=140
  make('ferry', 420, 210, (g) => {
    g.fillStyle(0xffffff); g.fillPoints([{ x: 0, y: 138 }, { x: 420, y: 138 }, { x: 398, y: 206 }, { x: 22, y: 206 }], true);
    g.fillStyle(0x1f2a3a); g.fillPoints([{ x: 6, y: 168 }, { x: 414, y: 168 }, { x: 398, y: 206 }, { x: 22, y: 206 }], true);
    g.fillStyle(0xc23b2b); g.fillRect(8, 164, 404, 4);
    g.fillStyle(0xf4f4f4); g.fillRect(70, 62, 280, 76);
    g.fillStyle(0xcfd5dc); g.fillRect(60, 52, 300, 12);
    g.fillStyle(0x34506e); for (let x = 84; x < 340; x += 30) g.fillRoundedRect(x, 78, 20, 22, 4);
    g.fillStyle(0xdfe4ea); g.fillRect(70, 112, 280, 3);
    g.fillStyle(0x1b1b1f); g.fillRect(190, 8, 40, 46);
    g.fillStyle(0xf2c14e); g.fillRect(190, 20, 40, 8);
    g.lineStyle(2, 0xffffff); g.lineBetween(20, 120, 70, 120); g.lineBetween(350, 120, 400, 120);
    [20, 35, 50, 65, 355, 370, 385, 400].forEach((x) => g.lineBetween(x, 120, x, 138));
  });
  // deniz taksi: güverte çizgisi y=86
  make('boat', 250, 130, (g) => {
    g.fillStyle(0xf2c14e); g.fillPoints([{ x: 0, y: 84 }, { x: 250, y: 84 }, { x: 228, y: 126 }, { x: 14, y: 126 }], true);
    g.fillStyle(0x1f2a3a); g.fillRect(10, 112, 226, 4);
    g.fillStyle(0xffffff); g.fillRoundedRect(70, 34, 110, 52, 8);
    g.fillStyle(0x34506e); g.fillRoundedRect(82, 44, 36, 20, 4); g.fillRoundedRect(128, 44, 40, 20, 4);
    g.fillStyle(0x1b1b1f); g.fillRect(70, 30, 110, 6);
  });
  const gull = (up) => (g) => {
    g.fillStyle(0xffffff); g.fillEllipse(22, 13, 24, 9); g.fillCircle(33, 10, 5);
    g.fillStyle(0xf2b33d); g.fillTriangle(37, 9, 43, 11, 37, 12);
    g.fillStyle(0x222222); g.fillCircle(34, 9, 1);
    g.fillStyle(0xb9c0c8);
    if (up) g.fillTriangle(12, 12, 26, 12, 16, 0); else g.fillTriangle(12, 12, 26, 12, 14, 22);
    g.fillStyle(0x444a52); if (up) g.fillTriangle(15, 3, 17, 0, 18, 4); else g.fillTriangle(13, 19, 14, 22, 16, 19);
    g.fillStyle(0xdde2e7); g.fillTriangle(4, 11, 12, 10, 12, 15);
  };
  make('gull0', 44, 22, gull(true));
  make('gull1', 44, 22, gull(false));
  const cat = (body, stripe) => (g) => {
    g.fillStyle(body);
    g.fillEllipse(14, 18, 20, 14); g.fillCircle(24, 9, 7);
    g.fillTriangle(19, 5, 21, -1, 24, 4); g.fillTriangle(25, 4, 28, -1, 30, 6);
    g.lineStyle(3, body); g.beginPath(); g.moveTo(5, 20); g.lineTo(1, 14); g.lineTo(3, 6); g.strokePath();
    g.fillStyle(stripe); g.fillRect(10, 12, 2, 6); g.fillRect(15, 11, 2, 7);
    g.fillStyle(0x1b1b1f); g.fillCircle(23, 8, 1); g.fillCircle(27, 8, 1);
    g.fillStyle(0xff9fb5); g.fillCircle(26, 11, 1);
  };
  make('cat', 32, 26, cat(0x7d7d85, 0x5a5a62));
  make('catB', 32, 26, cat(0xe08a3c, 0xb8662a));
  make('lamp', 26, 140, (g) => {
    g.fillStyle(0x2f3b45); g.fillRect(11, 20, 4, 112); g.fillRect(6, 128, 14, 12); g.fillRect(4, 0, 18, 4); g.fillRect(6, 18, 14, 4);
    g.fillStyle(0xfff1b8); g.fillRect(7, 4, 12, 14);
  });
  make('simitci', 92, 84, (g) => {
    g.fillStyle(0x3a3a40); g.fillCircle(22, 74, 9); g.fillCircle(70, 74, 9);
    g.fillStyle(0xc23b2b); g.fillRect(6, 34, 80, 34);
    g.fillStyle(0xffffff); g.fillRect(6, 48, 80, 4);
    g.fillStyle(0xd8eef8, 0.8); g.fillRect(10, 8, 72, 28);
    g.fillStyle(0xc07a35); [[22, 20], [40, 18], [58, 20], [31, 28], [49, 28], [67, 28]].forEach(([x, y]) => { g.fillCircle(x, y, 7); });
    g.fillStyle(0xd8eef8); [[22, 20], [40, 18], [58, 20], [31, 28], [49, 28], [67, 28]].forEach(([x, y]) => g.fillCircle(x, y, 2.5));
    g.fillStyle(0x2f3b45); g.fillRect(84, 30, 8, 3);
  });
  make('speaker', 64, 120, (g) => {
    g.fillStyle(0x1c1c22); g.fillRect(0, 0, 64, 120);
    g.fillStyle(0x3a3a44); g.fillCircle(32, 30, 18); g.fillCircle(32, 82, 24);
    g.fillStyle(0x15151a); g.fillCircle(32, 30, 7); g.fillCircle(32, 82, 9);
  });
  make('truss', 32, 32, (g) => {
    g.lineStyle(3, 0x9ea3ad); g.strokeRect(1, 1, 30, 30); g.lineBetween(1, 1, 31, 31); g.lineBetween(31, 1, 1, 31);
  });
  make('crowd', 160, 70, (g) => {
    for (let i = 0; i < 10; i++) {
      const x = 8 + i * 16 + (rnd() * 6 - 3), h = 22 + rnd() * 14;
      g.fillStyle(i % 2 ? 0x2b1f3a : 0x35284a);
      g.fillCircle(x, 70 - h - 30 + 30, 7);
      g.fillRoundedRect(x - 9, 70 - h + 6, 18, h, 6);
      if (rnd() < 0.35) { g.lineStyle(4, i % 2 ? 0x2b1f3a : 0x35284a); g.lineBetween(x + 6, 70 - h + 10, x + 12, 70 - h - 16); }
    }
  });
  canvas('beam', 160, 520, (ctx, w, h) => {
    const grd = ctx.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, 'rgba(255,255,255,0.6)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.moveTo(w / 2 - 6, 0); ctx.lineTo(w / 2 + 6, 0); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
  });
  // İstanbul silueti (beyaz; oyunda renklendiriliyor)
  make('bg_skyline', 1024, 260, (g) => {
    g.fillStyle(0xffffff);
    g.fillRect(0, 220, 1024, 40);
    // binalar
    [[0, 180, 60], [70, 165, 50], [130, 190, 70], [610, 175, 60], [680, 185, 80], [900, 170, 70], [980, 190, 44]].forEach(([x, y, w]) => g.fillRect(x, y, w, 260 - y));
    // cami: kubbe + yarım kubbeler + minareler
    const mosque = (cx, s) => {
      g.fillRect(cx - 90 * s, 190 - 10 * s, 180 * s, 80);
      g.fillCircle(cx, 180 - 20 * s, 55 * s); g.fillCircle(cx - 62 * s, 182, 30 * s); g.fillCircle(cx + 62 * s, 182, 30 * s);
      g.fillRect(cx - 2 * s, 100 - 30 * s, 4 * s, 30 * s);
      for (const mx of [cx - 115 * s, cx + 115 * s, cx - 140 * s, cx + 140 * s]) {
        g.fillRect(mx - 4 * s, 70, 8 * s, 190); g.fillTriangle(mx - 5 * s, 72, mx + 5 * s, 72, mx, 72 - 34 * s);
        g.fillRect(mx - 7 * s, 120, 14 * s, 5);
      }
    };
    mosque(360, 1);
    // kule
    g.fillRect(800, 110, 40, 150); g.fillRect(795, 104, 50, 10); g.fillTriangle(796, 106, 844, 106, 820, 56);
    // köprü
    g.fillRect(500, 120, 8, 120); g.fillRect(990, 120, 8, 120); g.fillRect(470, 200, 554, 6);
    g.lineStyle(2, 0xffffff); g.beginPath(); g.moveTo(504, 122);
    for (let x = 504; x <= 994; x += 10) { const t = (x - 504) / 490; g.lineTo(x, 122 + Math.sin(t * Math.PI) * 74); }
    g.strokePath();
  });
  make('bg_sea', 512, 120, (g) => {
    g.fillStyle(0x4f98cc); g.fillRect(0, 10, 512, 110);
    g.fillStyle(0x6fb2de); for (let i = 0; i < 18; i++) g.fillRect((rnd() * 480) | 0, 16 + ((rnd() * 90) | 0), 20 + ((rnd() * 30) | 0), 2);
    g.fillStyle(0x3f86b9); g.fillRect(0, 10, 512, 4);
  });
};
