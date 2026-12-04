// Tek adım resminden yürüme / koşu kareleri üretir.
//
// 1) Bacakları ayırır: iki ayaktan başlayıp yukarı doğru aynı anda "boyar"; iki boya kalçada
//    buluşur. Böylece bir bacak ayırma çizgisinin öbür tarafına geçse bile parçalanmaz.
// 2) Bacakları kesip döndürmez, BÜKER: kalçada dönüş sıfırdır, aşağı indikçe artar.
//    Gövdeyle bacak arasında dikiş/kesik oluşmaz.
// 3) Her karede ayaklar yere basacak şekilde kare kaydırılır (yürürken hafif inip kalkma).
//
// Ayarlar (G.ART[who].stride[poz]) resmin oranı olarak:
//   cut: bacakların başladığı yükseklik (0 üst, 1 alt) · x: kalçanın ortası (iki bacağın ayrıldığı yer)
//   steps: her karede bacakların ne kadar döneceği (1 = bacaklar paralel, 2 = yer değiştirmiş)
//   bend: dönüşün tam etkiye ulaştığı mesafe (resim boyunun oranı, varsayılan 0.14)
G.makeStrideFrames = function (scene, key, cfg) {
  const src = scene.textures.get(key).getSourceImage();
  const W = src.width, H = src.height;
  const d = src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const solid = (k) => d[k * 4 + 3] > 30;
  // figürün sınırları (ayar oranları bu kutuya göre)
  let fx0 = W, fy0 = H, fx1 = -1, yb = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (solid(y * W + x)) { fx0 = Math.min(fx0, x); fx1 = Math.max(fx1, x); fy0 = Math.min(fy0, y); yb = y; }
  if (yb < 0) return null;
  const FH = yb - fy0; // figür boyu: mesafeler buna göre
  const px = Math.round(fx0 + cfg.x * (fx1 - fx0)), py = Math.round(fy0 + cfg.cut * FH);

  // --- 1) bacakları ayaklardan başlayarak ayır (1 = arka bacak, 2 = ön bacak) ---
  const owner = new Uint8Array(W * H);
  const queue = new Int32Array(W * H);
  let qh = 0, qt = 0;
  const band = Math.round(FH * 0.07);
  for (let y = yb - band; y <= yb; y++) {
    for (let x = 0; x < W; x++) {
      const k = y * W + x;
      if (solid(k)) { owner[k] = x < px ? 1 : 2; queue[qt++] = k; }
    }
  }
  while (qh < qt) {
    const k = queue[qh++];
    const x = k % W, y = (k / W) | 0;
    const nb = [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, y > py ? k - W : -1, y < H - 1 ? k + W : -1];
    for (const n of nb) if (n >= 0 && !owner[n] && solid(n)) { owner[n] = owner[k]; queue[qt++] = n; }
  }

  // katmanlar: gövde (bacak olmayan her şey), arka bacak, ön bacak
  const body = new ImageData(W, H), legs = [null, new ImageData(W, H), new ImageData(W, H)];
  const foot = [null, [0, 0, 0], [0, 0, 0]];
  for (let k = 0; k < W * H; k++) {
    const i = k * 4;
    if (!d[i + 3]) continue;
    const o = owner[k];
    const L = o ? legs[o].data : body.data;
    L[i] = d[i]; L[i + 1] = d[i + 1]; L[i + 2] = d[i + 2]; L[i + 3] = d[i + 3];
    if (o && (k / W | 0) > yb - band) { foot[o][0] += k % W; foot[o][1] += k / W | 0; foot[o][2]++; }
  }
  if (!foot[1][2] || !foot[2][2]) return null; // iki ayak bulunamadı

  const ang = (f) => Math.atan2(f[1] / f[2] - py, f[0] / f[2] - px);
  const half = (ang(foot[1]) - ang(foot[2])) / 2; // bacakları paralel yapan dönüş

  // --- 2) bükme: kalçaya uzaklığa göre artan dönüş, ters eşleme + yumuşak örnekleme ---
  const r0 = FH * 0.02, r1 = FH * (cfg.bend || 0.14);
  const smooth = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  // dönüş miktarı: kalçadan uzaklaştıkça VE kalçanın altına indikçe artar (oturak/bel kısmı yerinde kalır)
  const vDown = FH * (cfg.down || 0.1);
  const ramp = (r, dy) => smooth(r, r0, r1) * smooth(dy, 0, vDown);
  const extra = Math.round(H * 0.3);
  const H2 = H + extra;
  const bendLeg = (img, a) => {
    const s = img.data;
    const out = new ImageData(W, H2);
    const o = out.data;
    const y0 = Math.max(0, py - Math.round(H * 0.35));
    for (let y = y0; y < H2; y++) {
      for (let x = 0; x < W; x++) {
        const dx = x - px, dy = y - py;
        const th = -a * ramp(Math.hypot(dx, dy), dy);
        const c = Math.cos(th), sn = Math.sin(th);
        const sx = px + dx * c - dy * sn, sy = py + dx * sn + dy * c;
        if (sx < 0 || sy < 0 || sx >= W - 1 || sy >= H - 1) continue;
        const x0 = sx | 0, y1 = sy | 0, fx = sx - x0, fy = sy - y1;
        const i00 = (y1 * W + x0) * 4, i10 = i00 + 4, i01 = i00 + W * 4, i11 = i01 + 4;
        const w00 = (1 - fx) * (1 - fy) * s[i00 + 3], w10 = fx * (1 - fy) * s[i10 + 3];
        const w01 = (1 - fx) * fy * s[i01 + 3], w11 = fx * fy * s[i11 + 3];
        const al = w00 + w10 + w01 + w11;
        if (al < 1) continue;
        const j = (y * W + x) * 4;
        for (let ch = 0; ch < 3; ch++) o[j + ch] = (s[i00 + ch] * w00 + s[i10 + ch] * w10 + s[i01 + ch] * w01 + s[i11 + ch] * w11) / al;
        o[j + 3] = al;
      }
    }
    return out;
  };

  const canvasOf = (img, h) => { const c = document.createElement('canvas'); c.width = W; c.height = h; c.getContext('2d').putImageData(img, 0, 0); return c; };
  const cBody = canvasOf(body, H);
  const keys = [];
  cfg.steps.forEach((k, n) => {
    const tmp = document.createElement('canvas');
    tmp.width = W; tmp.height = H2;
    const t = tmp.getContext('2d', { willReadFrequently: true });
    t.drawImage(canvasOf(bendLeg(legs[1], -half * k), H2), 0, 0); // arka bacak öne gelir
    t.drawImage(cBody, 0, 0);
    t.drawImage(canvasOf(bendLeg(legs[2], half * k), H2), 0, 0); // ön (yakın) bacak geriye gider, hep üstte
    // --- 3) ayaklar yere bassın ---
    const td = t.getImageData(0, 0, W, H2).data;
    let bottom = H2 - 1;
    find: for (; bottom > 0; bottom--) for (let x = 0; x < W; x++) if (td[(bottom * W + x) * 4 + 3] > 60) break find;
    const fk = `${key}_st${n}`;
    if (scene.textures.exists(fk)) scene.textures.remove(fk);
    const outTex = scene.textures.createCanvas(fk, W, H);
    outTex.getContext().drawImage(tmp, 0, H - 1 - bottom);
    outTex.refresh();
    keys.push(fk);
  });
  return keys;
};
