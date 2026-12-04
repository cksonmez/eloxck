// Kendi karakter çizimlerinizi oyuna hazırlar:
//  1) Düz renkli (ör. beyaz) arka plan varsa kenarlardan başlayarak siler
//  2) Boş kenarları kırpar
//  3) Karakteri oyundaki boyuta sığdırır, ayakları resmin altına hizalar
G.loadCustomArt = function (scene) {
  const R = G.ART_RES;
  for (const who of ['p1', 'p2']) {
    // Duruş (idle) resmi yoksa o karakter için diğer pozları da kullanma (boyutlar karışmasın)
    const rawKey = (pose) => ['png', 'jpg'].map((e) => `raw_${who}_${pose}_${e}`).find((k) => scene.textures.exists(k));
    if (!rawKey('idle')) continue;
    let scale = 0; // duruş resminden gelen ortak ölçek (poses listesinde idle ilk sırada)
    for (const pose of G.ART[who].poses) {
      const raw = rawKey(pose);
      if (!raw) continue;
      const key = pose === 'idle' ? who : who === 'p2' && pose === 'slide' ? 'p2_low' : `${who}_${pose}`;
      const B = G.ART_BOX;
      const lh = pose === 'slide' ? B.low : B.h;
      const A = G.ART[who];
      const sc = G.normalizeArt(scene, raw, key, B.w * R, lh * R, {
        flip: (A.mirror || []).includes(pose),
        crop: (A.crop || {})[pose],
        fillHoles: A.fillHoles || 0,
        standH: pose === 'idle' ? B.stand * R : 0,
        scale: pose === 'idle' ? 0 : scale * (A.scale && A.scale[pose] || 1),
      });
      if (pose === 'idle') scale = sc;
      G.texRes[key] = R;
      G.art[who][pose] = key;
    }
    // ikinci adım resmi yoksa tek resimden yürüme/koşu kareleri üret
    for (const [pose, cfg] of Object.entries(G.ART[who].stride || {})) {
      const key = G.art[who][pose];
      if (!key || G.art[who][pose.replace('1', '2')]) continue;
      const frames = G.makeStrideFrames(scene, key, cfg);
      if (!frames) continue;
      frames.forEach((k) => { G.texRes[k] = R; });
      G.art[who][pose.replace('1', 'Cycle')] = frames; // walkCycle, sprintCycle
    }
  }
};

// Kendi çizim yoksa geçici çizimlerin pozları kullanılır
G.usePlaceholderArt = function () {
  if (!G.art.p1.idle) G.art.p1 = { idle: 'p1', sprint1: 'p1_spike', down: 'p1_down' };
  if (!G.art.p2.idle) G.art.p2 = { idle: 'p2', skate1: 'p2_skate', down: 'p2_down' };
};

G.removeFlatBackground = function (ctx, w, h, fillHoles) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const px = (x, y) => (y * w + x) * 4;
  const corners = [px(0, 0), px(w - 1, 0), px(0, h - 1), px(w - 1, h - 1)];
  if (corners.filter((i) => d[i + 3] < 250).length >= 3) return; // zaten şeffaf arka plan
  // Arka plan rengi: kenarlarda en sık görülen renk (köşedeki filigran / gölge yanıltmasın)
  const border = [];
  for (let x = 0; x < w; x += 4) border.push(px(x, 0), px(x, h - 1));
  for (let y = 0; y < h; y += 4) border.push(px(0, y), px(w - 1, y));
  const counts = new Map();
  for (const i of border) {
    const q = ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4);
    counts.set(q, (counts.get(q) || 0) + 1);
  }
  let best = 0, bestN = 0;
  counts.forEach((n, q) => { if (n > bestN) { bestN = n; best = q; } });
  const c0 = border.find((i) => (((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4)) === best);
  const ref = [d[c0], d[c0 + 1], d[c0 + 2]];
  const close = (i) => Math.abs(d[i] - ref[0]) + Math.abs(d[i + 1] - ref[1]) + Math.abs(d[i + 2] - ref[2]) < 60;
  if (border.filter(close).length < border.length * 0.4) return; // kenarlar düz renk değil: dokunma
  const seen = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) { stack.push(x, 0, x, h - 1); }
  for (let y = 0; y < h; y++) { stack.push(0, y, w - 1, y); }
  while (stack.length) {
    const y = stack.pop(), x = stack.pop();
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const k = y * w + x;
    if (seen[k]) continue;
    seen[k] = 1;
    const i = k * 4;
    if (d[i + 3] === 0 || !close(i)) continue;
    d[i + 3] = 0;
    stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
  }
  if (fillHoles) G.dropEnclosedBackground(d, w, h, ref, fillHoles);
  G.dropSmallIslands(d, w, h);
  G.softenEdges(d, w, h, ref);
  ctx.putImageData(img, 0, 0);
};

// Kenara değmeyen ama arka plan renginde kalan büyük boşlukları siler
// (ör. yay ile ipi arasındaki beyaz üçgen, kol ile gövde arası).
// Göz akı, ayakkabı parlaması gibi küçük beyazlar kalır.
G.dropEnclosedBackground = function (d, w, h, ref, minFrac) {
  const near = (i) => d[i + 3] > 0 && Math.abs(d[i] - ref[0]) + Math.abs(d[i + 1] - ref[1]) + Math.abs(d[i + 2] - ref[2]) < 36;
  const minSize = Math.max(60, h * h * minFrac);
  const seen = new Uint8Array(w * h);
  const stack = [];
  const comp = [];
  for (let k0 = 0; k0 < w * h; k0++) {
    if (seen[k0] || !near(k0 * 4)) continue;
    comp.length = 0;
    seen[k0] = 1; stack.push(k0);
    while (stack.length) {
      const q = stack.pop(); comp.push(q);
      const x = q % w, y = (q / w) | 0;
      const nb = [x > 0 ? q - 1 : -1, x < w - 1 ? q + 1 : -1, y > 0 ? q - w : -1, y < h - 1 ? q + w : -1];
      for (const n of nb) if (n >= 0 && !seen[n] && near(n * 4)) { seen[n] = 1; stack.push(n); }
    }
    if (comp.length >= minSize) for (const q of comp) d[q * 4 + 3] = 0;
  }
};

// Şeffaf alana komşu, arka plana yakın renkli kenar piksellerini yarı saydam yapar (beyaz hale kalmasın)
G.softenEdges = function (d, w, h, ref) {
  for (let pass = 0; pass < 2; pass++) {
    const edge = [];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const k = y * w + x;
        if (d[k * 4 + 3] === 0) continue;
        if (d[(k - 1) * 4 + 3] && d[(k + 1) * 4 + 3] && d[(k - w) * 4 + 3] && d[(k + w) * 4 + 3]) continue;
        const i = k * 4;
        const diff = Math.abs(d[i] - ref[0]) + Math.abs(d[i + 1] - ref[1]) + Math.abs(d[i + 2] - ref[2]);
        if (diff < 150) edge.push(k, Math.round(255 * Math.max(0, (diff - 40) / 110)));
      }
    }
    for (let j = 0; j < edge.length; j += 2) d[edge[j] * 4 + 3] = Math.min(d[edge[j] * 4 + 3], edge[j + 1]);
  }
};

// Karakterden kopuk küçük parçaları (ör. köşedeki yapay zeka filigranı) siler
G.dropSmallIslands = function (d, w, h) {
  const lab = new Int32Array(w * h);
  const sizes = [0];
  const stack = [];
  for (let k = 0; k < w * h; k++) {
    if (lab[k] || d[k * 4 + 3] <= 20) continue;
    const id = sizes.length;
    let n = 0;
    lab[k] = id; stack.push(k);
    while (stack.length) {
      const q = stack.pop(); n++;
      const x = q % w, y = (q / w) | 0;
      if (x > 0 && !lab[q - 1] && d[(q - 1) * 4 + 3] > 20) { lab[q - 1] = id; stack.push(q - 1); }
      if (x < w - 1 && !lab[q + 1] && d[(q + 1) * 4 + 3] > 20) { lab[q + 1] = id; stack.push(q + 1); }
      if (y > 0 && !lab[q - w] && d[(q - w) * 4 + 3] > 20) { lab[q - w] = id; stack.push(q - w); }
      if (y < h - 1 && !lab[q + w] && d[(q + w) * 4 + 3] > 20) { lab[q + w] = id; stack.push(q + w); }
    }
    sizes.push(n);
  }
  const big = Math.max(...sizes);
  for (let k = 0; k < w * h; k++) if (lab[k] && sizes[lab[k]] < big * 0.02) d[k * 4 + 3] = 0;
};

G.normalizeArt = function (scene, rawKey, key, W, H, opt = {}) {
  const src = scene.textures.get(rawKey).getSourceImage();
  const [cx0, cy0, cx1, cy1] = opt.crop || [0, 0, 1, 1];
  const sx = Math.round(cx0 * src.width), sy = Math.round(cy0 * src.height);
  const sw = Math.round((cx1 - cx0) * src.width), sh = Math.round((cy1 - cy0) * src.height);
  // büyük resimleri önce küçült (en fazla 900 piksel boy), açılış hızlanır
  const k = Math.min(1, 900 / sh);
  const c = document.createElement('canvas');
  c.width = Math.round(sw * k);
  c.height = Math.round(sh * k);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  if (opt.flip) { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
  ctx.drawImage(src, sx, sy, sw, sh, 0, 0, c.width, c.height);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  G.removeFlatBackground(ctx, c.width, c.height, opt.fillHoles);

  // görünür kısmın sınırlarını bul
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (d[(y * c.width + x) * 4 + 3] > 20) {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) { x0 = 0; y0 = 0; x1 = c.width - 1; y1 = c.height - 1; }
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  // ölçek: duruş resmi opt.standH boyuna oturtulur; diğer pozlar aynı ölçeği kullanır (opt.scale = kaynak pikseli başına)
  // böylece çömelik/geniş pozlarda kafa boyu değişmez. Kutuya sığmazsa küçültülür.
  let s = Math.min(W / bw, H / bh);
  if (opt.standH) s = Math.min(s, opt.standH / bh);
  else if (opt.scale) s = Math.min(s, opt.scale / k);
  const dw = bw * s, dh = bh * s;

  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.createCanvas(key, W, H);
  const tctx = tex.getContext();
  tctx.imageSmoothingEnabled = true;
  tctx.imageSmoothingQuality = 'high';
  tctx.drawImage(c, x0, y0, bw, bh, (W - dw) / 2, H - dh, dw, dh);
  tex.refresh();
  return s * k; // son resim pikseli / kaynak resim pikseli
};
