// GEÇİCİ GÖRSELLER: Hepsi kodla çiziliyor.
// Yapay zekayla gerçek karakter/ortam çizimlerini ürettiğimizde
// aynı isimlerle (p1, p2, crate, ...) resim dosyalarını yükleyip bunların yerine koyacağız.
G.makeTextures = function (scene) {
  const make = (key, w, h, draw) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    draw(g, w, h);
    g.generateTexture(key, w, h);
    g.destroy();
  };
  // ---------- KARAKTERLER (geçici çizim, sağa bakıyor) ----------
  const LOOK = {
    p1: { // esmer, siyah mullet, kahve göz, eflatun sweatshirt, siyah kargo, metalik gri ayakkabı
      skin: 0xc68a5c, hair: 0x141418, eye: 0x5a3520, top: 0xb48be0, topDark: 0x9470c4,
      pants: 0x1f1f25, pocket: 0x35353e, shoe: 0xa3aab5, shoeDark: 0x6c727c, hairStyle: 'mullet', pantsStyle: 'cargo',
    },
    p2: { // açık ten, kumral uzun saç, yeşil-mavi göz, koyu yeşil hoodie, koyu gri şalvar, beyaz ayakkabı
      skin: 0xf7d9c4, hair: 0x9b7653, eye: 0x3fa3a0, top: 0x2f5e3c, topDark: 0x234a2e,
      pants: 0x4b4c54, pocket: 0x3b3c43, shoe: 0xffffff, shoeDark: 0xd3d3dc, hairStyle: 'long', pantsStyle: 'harem',
      hood: true, lashes: true,
    },
  };

  const drawShoes = (g, L, gear, yb, dx = 0) => {
    if (gear === 'spike') { // beyaz Nike spike
      g.fillStyle(0xffffff); g.fillRoundedRect(10 + dx, yb - 8, 10, 6, 2); g.fillRoundedRect(21 + dx, yb - 8, 12, 6, 2);
      g.fillStyle(0x1a1a1a); g.fillRect(12 + dx, yb - 6, 5, 1); g.fillRect(24 + dx, yb - 6, 6, 1);
      g.fillStyle(0xb0b6c0); [11, 15, 19, 22, 26, 30].forEach((x) => g.fillRect(x + dx, yb - 2, 1, 2));
    } else if (gear === 'skate') { // pembe paten
      g.fillStyle(0xff6fae); g.fillRoundedRect(10 + dx, yb - 11, 10, 8, 2); g.fillRoundedRect(21 + dx, yb - 11, 12, 8, 2);
      g.fillStyle(0xd94f8e); g.fillRect(10 + dx, yb - 4, 10, 1); g.fillRect(21 + dx, yb - 4, 12, 1);
      g.fillStyle(0xffffff); [12, 18, 23, 30].forEach((x) => g.fillCircle(x + dx, yb - 2, 2));
    } else {
      g.fillStyle(L.shoe); g.fillRoundedRect(10 + dx, yb - 6, 10, 5, 2); g.fillRoundedRect(21 + dx, yb - 6, 12, 5, 2);
      g.fillStyle(L.shoeDark); g.fillRect(10 + dx, yb - 2, 10, 2); g.fillRect(21 + dx, yb - 2, 12, 2);
    }
  };

  const drawFace = (g, L, cx, cy, closed) => {
    g.fillStyle(L.skin); g.fillCircle(cx, cy, 13);
    g.fillStyle(L.hair);
    if (L.hairStyle === 'mullet') {
      g.fillEllipse(cx - 1, cy - 9, 30, 14);
      g.fillRect(cx - 14, cy - 10, 9, 22);              // ensede uzayan mullet
      g.fillTriangle(cx - 14, cy + 12, cx - 5, cy + 12, cx - 12, cy + 16);
      g.fillTriangle(cx + 2, cy - 14, cx + 15, cy - 8, cx + 7, cy - 4);
      g.fillTriangle(cx - 6, cy - 13, cx + 2, cy - 15, cx - 2, cy - 5);
    } else {
      g.fillEllipse(cx, cy - 9, 29, 14);
      g.fillTriangle(cx + 9, cy - 12, cx + 15, cy, cx + 5, cy - 6);
      g.fillRect(cx - 14, cy - 9, 6, 22);
    }
    if (closed) {
      g.fillStyle(0x2a1a14); g.fillRect(cx + 2, cy + 1, 4, 1); g.fillRect(cx + 9, cy + 1, 4, 1);
    } else {
      g.fillStyle(0xffffff); g.fillRect(cx + 2, cy - 3, 4, 6); g.fillRect(cx + 9, cy - 3, 4, 6);
      g.fillStyle(L.eye); g.fillRect(cx + 3, cy - 2, 3, 5); g.fillRect(cx + 10, cy - 2, 3, 5);
      g.fillStyle(0x111111); g.fillRect(cx + 4, cy - 1, 2, 3); g.fillRect(cx + 11, cy - 1, 2, 3);
      g.fillStyle(0xffffff); g.fillRect(cx + 4, cy - 1, 1, 1); g.fillRect(cx + 11, cy - 1, 1, 1);
      if (L.lashes) { g.fillStyle(0x1a1a1a); g.fillRect(cx + 2, cy - 4, 4, 1); g.fillRect(cx + 9, cy - 4, 4, 1); g.fillRect(cx + 13, cy - 5, 1, 1); }
      else { g.fillStyle(L.hair); g.fillRect(cx + 2, cy - 6, 4, 1); g.fillRect(cx + 9, cy - 6, 4, 1); }
    }
    g.fillStyle(0xff8fa8, 0.55); g.fillCircle(cx + 1, cy + 5, 2.5); g.fillCircle(cx + 12, cy + 4, 2.5);
    g.fillStyle(0x8a3a3a); g.fillRect(cx + 6, cy + 7, 4, 1); g.fillRect(cx + 5, cy + 6, 1, 1); g.fillRect(cx + 10, cy + 6, 1, 1);
  };

  const drawStand = (g, L, gear, bow, glasses) => {
    const yb = 60;
    const shoeTop = gear === 'skate' ? yb - 11 : gear === 'spike' ? yb - 8 : yb - 6;
    if (L.hairStyle === 'long') { g.fillStyle(L.hair); g.fillRoundedRect(5, 7, 22, 31, 9); }
    if (bow) {
      g.lineStyle(3, 0x8b5a2b); g.beginPath(); g.arc(17, 36, 14, Math.PI * 0.6, Math.PI * 1.4); g.strokePath();
      g.lineStyle(1, 0xeeeeee); g.lineBetween(13, 23, 13, 49);
    }
    if (L.pantsStyle === 'cargo') {
      g.fillStyle(L.pants); g.fillRect(12, 42, 8, shoeTop - 42); g.fillRect(22, 42, 8, shoeTop - 42);
      g.fillStyle(L.pocket); g.fillRect(12, 46, 3, 5); g.fillRect(27, 46, 3, 5);
    } else {
      g.fillStyle(L.pants); g.fillRoundedRect(9, 40, 24, shoeTop - 41, 6);
      g.fillStyle(L.pocket); g.fillRect(20, 43, 2, Math.max(2, shoeTop - 47));
      g.fillStyle(L.pants); g.fillRect(11, shoeTop - 3, 8, 3); g.fillRect(23, shoeTop - 3, 8, 3);
    }
    drawShoes(g, L, gear, yb);
    if (L.hood) { g.fillStyle(L.topDark); g.fillEllipse(13, 29, 15, 9); }
    g.fillStyle(L.top); g.fillRoundedRect(9, 27, 23, 17, 6);
    g.fillStyle(L.topDark); g.fillRect(9, 41, 23, 3);
    if (L.hood) { g.fillStyle(0xffffff); g.fillRect(21, 30, 1, 6); g.fillRect(25, 30, 1, 6); g.fillStyle(L.topDark); g.fillRect(16, 36, 12, 4); }
    else { g.fillStyle(L.topDark); g.fillRect(17, 28, 9, 2); }
    g.fillStyle(L.top); g.fillRoundedRect(28, 30, 7, 11, 3);
    g.fillStyle(L.skin); g.fillRect(29, 40, 5, 4);
    drawFace(g, L, 20, 17, false);
    if (glasses) { // mor koşu gözlüğü (sprintte)
      g.fillStyle(0x4b2a7a); g.fillRect(7, 14, 15, 2);
      g.fillStyle(0x9b5de5); g.fillRoundedRect(21, 13, 14, 6, 2);
      g.fillStyle(0xd7b8ff); g.fillRect(23, 14, 4, 1); g.fillRect(30, 14, 3, 1);
    }
  };

  const drawDown = (g, L) => { // yere yığılmış, oturur halde, gözler kapalı
    if (L.hairStyle === 'long') { g.fillStyle(L.hair); g.fillRoundedRect(3, 22, 20, 26, 8); }
    g.fillStyle(L.pants); g.fillRoundedRect(12, 50, 22, 9, 4);
    drawShoes(g, L, 'none', 60, 6);
    g.fillStyle(L.top); g.fillRoundedRect(6, 38, 22, 16, 6);
    g.fillStyle(L.topDark); g.fillRect(6, 51, 22, 3);
    g.fillStyle(L.skin); g.fillRect(24, 50, 5, 4);
    drawFace(g, L, 16, 30, true);
  };

  make('p1', 40, 60, (g) => drawStand(g, LOOK.p1, 'none', true));
  make('p1_spike', 40, 60, (g) => drawStand(g, LOOK.p1, 'spike', true, true));
  make('p1_down', 40, 60, (g) => drawDown(g, LOOK.p1));
  make('p2', 40, 60, (g) => drawStand(g, LOOK.p2, 'none', false));
  make('p2_skate', 40, 60, (g) => drawStand(g, LOOK.p2, 'skate', false));
  make('p2_down', 40, 60, (g) => drawDown(g, LOOK.p2));
  // Elif eğilmiş / patenle kayarken
  make('p2_low', 40, 32, (g) => {
    const L = LOOK.p2;
    g.fillStyle(L.hair); g.fillEllipse(13, 11, 22, 12);
    g.fillStyle(L.top); g.fillEllipse(16, 17, 22, 11);
    g.fillStyle(L.pants); g.fillRoundedRect(6, 18, 24, 7, 3);
    g.fillStyle(0xff6fae); g.fillRoundedRect(5, 22, 29, 5, 2);
    g.fillStyle(0xffffff); [9, 16, 24, 31].forEach((x) => g.fillCircle(x, 29, 2));
    g.fillStyle(L.skin); g.fillCircle(27, 11, 9);
    g.fillStyle(L.hair); g.fillEllipse(26, 5, 20, 8);
    g.fillStyle(L.eye); g.fillRect(30, 9, 2, 3);
    g.fillStyle(0xff8fa8, 0.6); g.fillCircle(31, 14, 2);
  });

  // ---------- Silahlar ----------
  make('arrow', 28, 5, (g) => {
    g.fillStyle(0x8b5a2b); g.fillRect(4, 2, 20, 1);
    g.fillStyle(0xcfd6e0); g.fillTriangle(22, 0, 28, 2.5, 22, 5);
    g.fillStyle(0xff6b6b); g.fillTriangle(0, 0, 5, 2, 0, 5);
  });
  make('spear', 64, 7, (g) => {
    g.fillStyle(0x9b6a3c); g.fillRect(0, 2, 52, 3);
    g.fillStyle(0xdfe6ee); g.fillTriangle(50, 0, 64, 3.5, 50, 7);
    g.fillStyle(0xff8fb1); g.fillRect(46, 1, 3, 5);
  });

  // ---------- Zemin ----------
  make('dirt', 32, 32, (g) => {
    g.fillStyle(0x7a4e31); g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x6a432a); [[2, 4, 9, 5], [18, 12, 10, 6], [5, 22, 12, 6], [22, 26, 8, 4]].forEach(([x, y, w, h]) => g.fillEllipse(x + w / 2, y + h / 2, w, h));
    g.fillStyle(0x96643f); [[10, 3], [26, 7], [3, 15], [15, 19], [28, 20], [11, 29]].forEach(([x, y]) => g.fillEllipse(x, y, 4, 3));
    g.fillStyle(0x5a3822); [[7, 10], [21, 3], [30, 14], [17, 27], [2, 30]].forEach(([x, y]) => g.fillRect(x, y, 2, 1));
  });
  make('grass', 32, 14, (g) => {
    g.fillStyle(0x45a136); g.fillRect(0, 7, 32, 5);
    g.fillTriangle(3, 11, 9, 11, 6, 14); g.fillTriangle(17, 11, 24, 11, 21, 14); g.fillTriangle(27, 11, 32, 11, 30, 13);
    g.fillStyle(0x5cbf48); g.fillRect(0, 3, 32, 6);
    [[0, 4, 2], [3, 1, 6], [7, 3, 10], [11, 0, 14], [15, 2, 18], [19, 1, 22], [23, 3, 26], [27, 0, 30], [30, 2, 32]].forEach(([a, top, b]) => g.fillTriangle(a, 4, b, 4, (a + b) / 2, top));
    g.fillStyle(0x7fd968); g.fillRect(2, 4, 5, 1); g.fillRect(14, 5, 6, 1); g.fillRect(25, 4, 4, 1);
  });
  make('stone', 32, 32, (g) => {
    g.fillStyle(0x8e95a3); g.fillRect(0, 0, 32, 32);
    g.fillStyle(0xa4abb8); g.fillRect(1, 1, 30, 2); g.fillRect(1, 17, 14, 2); g.fillRect(17, 17, 14, 2);
    g.fillStyle(0x767d8b); g.fillRect(1, 13, 30, 2); g.fillRect(1, 29, 14, 2); g.fillRect(17, 29, 14, 2);
    g.fillStyle(0x5f6573); g.fillRect(0, 15, 32, 2); g.fillRect(0, 31, 32, 1); g.fillRect(15, 16, 2, 16);
    g.fillStyle(0x7d8492); g.fillRect(6, 6, 3, 2); g.fillRect(22, 22, 4, 2); g.fillRect(9, 23, 2, 2);
  });
  make('cracked', 32, 32, (g) => {
    g.fillStyle(0xa58a6b); g.fillRect(0, 0, 32, 32);
    g.lineStyle(2, 0x5b4632);
    g.lineBetween(4, 0, 12, 12); g.lineBetween(12, 12, 8, 22); g.lineBetween(12, 12, 24, 16);
    g.lineBetween(24, 16, 30, 32); g.lineBetween(8, 22, 2, 32);
  });
  make('plank', 32, 14, (g) => {
    g.fillStyle(0xb07a45); g.fillRect(0, 0, 32, 14);
    g.fillStyle(0x8a5a30); g.fillRect(0, 11, 32, 3); g.fillRect(15, 0, 2, 14);
    g.fillStyle(0xd09a60); g.fillRect(2, 2, 10, 2);
  });
  make('ivy', 32, 32, (g) => {
    g.lineStyle(2, 0x2f7a2a); g.lineBetween(16, 0, 14, 32); g.lineBetween(26, 0, 27, 32);
    g.fillStyle(0x47a83d);
    [[11, 4], [18, 10], [10, 18], [18, 25], [24, 6], [29, 17], [23, 28]].forEach(([x, y]) => g.fillEllipse(x, y, 9, 6));
  });
  make('gate', 40, 32, (g) => {
    g.fillStyle(0x3e3f4a); [3, 13, 23, 33].forEach((x) => g.fillRect(x, 0, 5, 32));
    g.fillRect(0, 13, 40, 5);
    g.fillStyle(0x6b6d7c); [3, 13, 23, 33].forEach((x) => g.fillRect(x, 0, 1, 32));
  });
  make('door', 32, 32, (g) => {
    g.fillStyle(0x7a4a28); g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x5e3820); g.fillRect(0, 0, 2, 32); g.fillRect(15, 0, 2, 32);
    g.fillStyle(0x50525e); g.fillRect(0, 12, 32, 4);
    g.fillStyle(0x9a9caa); g.fillCircle(6, 14, 1.5); g.fillCircle(26, 14, 1.5);
  });
  make('crate', 64, 64, (g) => {
    g.fillStyle(0xb5803f); g.fillRect(0, 0, 64, 64);
    g.lineStyle(6, 0x7d5326); g.strokeRect(3, 3, 58, 58);
    g.lineStyle(6, 0x8f612e); g.lineBetween(6, 6, 58, 58); g.lineBetween(58, 6, 6, 58);
    g.fillStyle(0x50525e); [[6, 6], [54, 6], [6, 54], [54, 54]].forEach(([x, y]) => g.fillRect(x, y, 4, 4));
  });

  // ---------- Etkileşim ----------
  const lever = (on) => (g) => {
    g.fillStyle(0x5a5c68); g.fillRoundedRect(2, 30, 20, 10, 3);
    g.lineStyle(4, 0x8b5a2b);
    if (on) g.lineBetween(12, 34, 20, 8); else g.lineBetween(12, 34, 4, 8);
    g.fillStyle(on ? 0x5fd35f : 0xe05555); g.fillCircle(on ? 20 : 4, 8, 5);
  };
  make('lever', 24, 40, lever(false));
  make('lever_on', 24, 40, lever(true));
  const target = (hit) => (g) => {
    const rings = hit ? [0x5fd35f, 0xffffff, 0x5fd35f, 0xffffff] : [0xe04848, 0xffffff, 0xe04848, 0xffd166];
    [24, 18, 12, 6].forEach((r, i) => { g.fillStyle(rings[i]); g.fillCircle(24, 24, r); });
  };
  make('target', 48, 48, target(false));
  make('target_hit', 48, 48, target(true));
  make('post', 8, 8, (g) => { g.fillStyle(0x7d5326); g.fillRect(0, 0, 8, 8); });
  make('trampoline', 64, 20, (g) => {
    g.fillStyle(0x50525e); g.fillRect(6, 8, 4, 12); g.fillRect(54, 8, 4, 12);
    g.fillStyle(0x2f9be0); g.fillRoundedRect(0, 2, 64, 8, 4);
    g.fillStyle(0xffd166); g.fillRect(8, 4, 48, 2);
  });
  make('cloudEnemy', 56, 40, (g) => {
    g.fillStyle(0x6d6f80);
    g.fillCircle(16, 24, 13); g.fillCircle(30, 16, 15); g.fillCircle(42, 25, 12); g.fillRect(14, 24, 30, 13);
    g.fillStyle(0x8c8ea0); g.fillCircle(26, 12, 6);
    g.fillStyle(0xffffff); g.fillCircle(22, 22, 5); g.fillCircle(36, 22, 5);
    g.fillStyle(0x1a1a1a); g.fillCircle(23, 23, 2.5); g.fillCircle(35, 23, 2.5);
    g.lineStyle(2, 0x1a1a1a); g.lineBetween(16, 14, 26, 18); g.lineBetween(42, 14, 32, 18);
    g.lineBetween(24, 32, 34, 32);
  });
  make('bench', 100, 36, (g) => {
    g.fillStyle(0x7d5326); g.fillRect(8, 22, 6, 14); g.fillRect(86, 22, 6, 14);
    g.fillStyle(0xb07a45); g.fillRoundedRect(0, 16, 100, 8, 2); g.fillRoundedRect(4, 0, 92, 7, 2);
    g.fillStyle(0x7d5326); g.fillRect(12, 6, 4, 10); g.fillRect(84, 6, 4, 10);
  });
  // Kiremit çatılı kulübe: çatının üstü (y = 6) oturulan yer, ikiniz birden oturunca canlar dolar
  make('roofHut', 220, 112, (g) => {
    // duvarlar
    g.fillStyle(0xf1e2c4); g.fillRect(24, 56, 172, 56);
    g.fillStyle(0xdcc9a4); g.fillRect(24, 104, 172, 8);
    // kapı ve pencere
    g.fillStyle(0x7d5326); g.fillRoundedRect(46, 72, 34, 40, { tl: 8, tr: 8, bl: 0, br: 0 });
    g.fillStyle(0xffd166); g.fillCircle(73, 94, 2.5);
    g.fillStyle(0x8f612e); g.fillRect(118, 68, 52, 36);
    g.fillStyle(0xbfe6fb); g.fillRect(122, 72, 20, 13); g.fillRect(146, 72, 20, 13); g.fillRect(122, 88, 20, 13); g.fillRect(146, 88, 20, 13);
    g.fillStyle(0xff8fb1); g.fillRect(116, 104, 56, 6);
    g.fillStyle(0xff4d7d); [124, 136, 150, 162].forEach((x) => g.fillCircle(x, 103, 3));
    // saçak gölgesi
    g.fillStyle(0x000000, 0.18); g.fillRect(24, 56, 172, 6);
    // çatı: kiremit sıraları (yukarı doğru daralır)
    const rows = 5, top = 8, bottom = 58;
    const rh = (bottom - top) / rows;
    for (let i = 0; i < rows; i++) {
      const y0 = top + i * rh;
      const t0 = i / rows, t1 = (i + 1) / rows;
      const xl0 = 40 - 40 * t0, xr0 = 180 + 40 * t0, xl1 = 40 - 40 * t1, xr1 = 180 + 40 * t1;
      g.fillStyle(i % 2 ? 0xc4552d : 0xd2643a);
      g.fillPoints([{ x: xl0, y: y0 }, { x: xr0, y: y0 }, { x: xr1, y: y0 + rh }, { x: xl1, y: y0 + rh }], true);
      // kiremit kavisleri
      g.fillStyle(0xa8441f);
      const off = i % 2 ? 7 : 0;
      for (let x = xl1 + 4 + off; x < xr1 - 4; x += 14) g.fillEllipse(x, y0 + rh - 1, 12, 4);
      g.fillStyle(0xe58456, 0.6); g.fillRect(xl0 + 2, y0, xr0 - xl0 - 4, 2);
    }
    // mahya (çatının tepesi)
    g.fillStyle(0x8e3418); g.fillRoundedRect(36, 4, 148, 7, 3);
    g.fillStyle(0xb54a26); g.fillRoundedRect(38, 4, 144, 3, 2);
  });
  const flag = (on) => (g) => {
    g.fillStyle(0xcfd6e0); g.fillRect(2, 0, 4, 60);
    g.fillStyle(on ? 0x5fd35f : 0xffffff); g.fillTriangle(6, 4, 30, 13, 6, 22);
  };
  make('flag', 32, 60, flag(false));
  make('flag_on', 32, 60, flag(true));
  make('plate', 64, 12, (g) => { g.fillStyle(0x50525e); g.fillRect(0, 6, 64, 6); g.fillStyle(0xffb347); g.fillRoundedRect(4, 0, 56, 8, 3); });
  make('plate_on', 64, 12, (g) => { g.fillStyle(0x50525e); g.fillRect(0, 6, 64, 6); g.fillStyle(0x5fd35f); g.fillRoundedRect(4, 5, 56, 4, 2); });
  make('sign', 140, 90, (g) => {
    g.fillStyle(0x7d5326); g.fillRect(66, 50, 8, 40);
    g.fillStyle(0xc89a62); g.fillRoundedRect(0, 0, 140, 56, 6);
    g.lineStyle(3, 0x8f612e); g.strokeRoundedRect(2, 2, 136, 52, 6);
  });

  // ---------- Kalp, yıldız, efekt ----------
  const heart = (g, s, color) => {
    g.fillStyle(color);
    g.fillCircle(s * 0.3, s * 0.32, s * 0.27);
    g.fillCircle(s * 0.7, s * 0.32, s * 0.27);
    g.fillTriangle(s * 0.05, s * 0.42, s * 0.95, s * 0.42, s * 0.5, s * 0.95);
  };
  make('heart', 14, 14, (g) => heart(g, 14, 0xff4d7d));
  make('bigheart', 64, 64, (g) => { heart(g, 64, 0xff4d7d); g.fillStyle(0xffffff, 0.6); g.fillCircle(18, 18, 6); });
  make('star', 28, 28, (g) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 6 : 13;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push({ x: 14 + Math.cos(a) * r, y: 14 + Math.sin(a) * r });
    }
    g.fillStyle(0xffd166); g.fillPoints(pts, true);
    g.fillStyle(0xfff3c4); g.fillCircle(11, 11, 3);
  });
  make('dot', 8, 8, (g) => { g.fillStyle(0xffffff); g.fillCircle(4, 4, 4); });


  // ---------- Dekor ----------
  make('bush', 64, 34, (g) => {
    g.fillStyle(0x3a8f37); g.fillCircle(16, 22, 13); g.fillCircle(32, 15, 15); g.fillCircle(48, 22, 13); g.fillRect(14, 22, 36, 12);
    g.fillStyle(0x52b049); g.fillCircle(28, 11, 7); g.fillCircle(14, 18, 5); g.fillCircle(46, 17, 5);
    g.fillStyle(0xff7fae); [[20, 20], [38, 14], [50, 25], [30, 26]].forEach(([x, y]) => g.fillCircle(x, y, 2));
  });
  make('tree', 120, 180, (g) => {
    g.fillStyle(0x6b4428); g.fillRect(52, 90, 16, 90);
    g.fillStyle(0x553420); g.fillRect(52, 90, 5, 90); g.fillTriangle(52, 178, 40, 180, 56, 168); g.fillTriangle(68, 178, 80, 180, 64, 168);
    g.fillStyle(0x2f7d33); g.fillCircle(60, 60, 42); g.fillCircle(30, 78, 28); g.fillCircle(90, 78, 28); g.fillCircle(60, 92, 26);
    g.fillStyle(0x3f9a3a); g.fillCircle(52, 50, 30); g.fillCircle(30, 72, 18); g.fillCircle(84, 68, 20);
    g.fillStyle(0x5cbf4a); g.fillCircle(44, 38, 14); g.fillCircle(74, 52, 10); g.fillCircle(26, 66, 8);
  });
  const flower = (petal) => (g) => {
    g.fillStyle(0x3f9a3a); g.fillRect(5, 7, 2, 9); g.fillEllipse(9, 12, 5, 3);
    g.fillStyle(petal); [[6, 3], [3, 6], [9, 6], [6, 9]].forEach(([x, y]) => g.fillCircle(x, y, 2.5));
    g.fillStyle(0xffd166); g.fillCircle(6, 6, 1.8);
  };
  make('flowerA', 12, 16, flower(0xff7fae));
  make('flowerB', 12, 16, flower(0xffffff));
  make('flowerC', 12, 16, flower(0xb48be0));
  make('rock', 30, 18, (g) => {
    g.fillStyle(0x7b818e); g.fillEllipse(15, 11, 28, 14);
    g.fillStyle(0x9aa0ac); g.fillEllipse(11, 8, 12, 6);
  });
  make('tuft', 18, 10, (g) => {
    g.fillStyle(0x4aa63a); [[0, 10, 4, 2], [4, 10, 8, 0], [8, 10, 12, 3], [12, 10, 17, 1]].forEach(([a, b, c, top]) => g.fillTriangle(a, b, c, b, (a + c) / 2, top));
  });
  make('mountains', 512, 260, (g) => {
    g.fillStyle(0xb7c6e6); g.fillTriangle(-40, 260, 120, 40, 280, 260); g.fillTriangle(180, 260, 360, 70, 560, 260);
    g.fillStyle(0xa3b4da); g.fillTriangle(60, 260, 220, 110, 380, 260);
    g.fillStyle(0xf4f7ff); g.fillTriangle(100, 70, 120, 40, 142, 72); g.fillTriangle(340, 96, 360, 70, 382, 98);
  });

  // ---------- Arka plan ----------
  make('hill_far', 512, 220, (g) => {
    g.fillStyle(0x9fd3b8);
    g.fillEllipse(80, 220, 300, 260); g.fillEllipse(300, 230, 360, 240); g.fillEllipse(500, 220, 260, 220);
  });
  make('hill_mid', 512, 180, (g) => {
    g.fillStyle(0x7cc08f);
    g.fillEllipse(130, 190, 320, 220); g.fillEllipse(400, 200, 300, 180);
    g.fillStyle(0x5aa671);
    [[60, 90], [250, 110], [440, 120]].forEach(([x, y]) => { g.fillTriangle(x - 14, y + 40, x + 14, y + 40, x, y); g.fillRect(x - 2, y + 40, 4, 10); });
  });
  make('cloud', 128, 56, (g) => {
    g.fillStyle(0xffffff, 0.95);
    g.fillCircle(36, 34, 20); g.fillCircle(62, 24, 24); g.fillCircle(90, 34, 18); g.fillRect(36, 30, 56, 24);
  });
};
