// Arka plan ayrı sahnede çiziliyor ki kamera yakınlaşıp uzaklaşınca bozulmasın.
// Her haritanın gökyüzü, bulutları ve uzak manzarası kendi temasından (theme) gelir.
// assets/maps/<harita>.jpg (ya da .png) varsa çizim yerine o fotoğraf kullanılır.
G.BgScene = class BgScene extends Phaser.Scene {
  constructor() { super('bg'); }

  create(data) {
    G.fitCam(this);
    const { W, H } = G;
    const idx = data && data.level != null ? data.level : (G.levelIndex || 0);
    const L = (this.L = G.prepLevel(G.LEVELS[idx]));
    const th = L.theme;
    const skyKey = 'sky_' + L.id;
    if (!this.textures.exists(skyKey)) {
      const tex = this.textures.createCanvas(skyKey, 4, 256);
      const ctx = tex.getContext();
      const grd = ctx.createLinearGradient(0, 0, 0, 256);
      const c = th.sky || ['#7ec8f2', '#cdeefc', '#ffe9d6'];
      grd.addColorStop(0, c[0]);
      grd.addColorStop(0.7, c[1]);
      grd.addColorStop(1, c[2]);
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, 4, 256);
      tex.refresh();
    }
    this.add.image(0, 0, skyKey).setOrigin(0).setDisplaySize(W, H);
    // gece: yanıp sönen yıldızlar
    if (th.night) {
      for (let i = 0; i < 90; i++) {
        const st = this.add.image(Phaser.Math.Between(0, W), Phaser.Math.Between(0, H * 0.6), 'dot')
          .setScale(Phaser.Math.FloatBetween(0.15, 0.45)).setAlpha(Phaser.Math.FloatBetween(0.3, 0.9)).setDepth(0.5);
        this.tweens.add({ targets: st, alpha: 0.15, duration: Phaser.Math.Between(700, 2200), yoyo: true, repeat: -1, delay: Phaser.Math.Between(0, 2000) });
      }
    }

    // Fotoğraf arka plan (varsa)
    this.photo = null;
    const photoKey = G.photoKey(this, L);
    this.layers = [];
    this.clouds = [];
    if (photoKey) {
      const img = this.add.image(0, 0, photoKey).setOrigin(0, 0);
      // ekranı kaplasın, yanlara biraz taşsın ki kamerayla kayabilsin.
      // photoFit: 'full' → resim olduğu gibi, kırpılmadan bütünüyle görünür (kaymaz)
      const s = th.photoFit === 'full'
        ? Math.max(W / img.width, H / img.height)
        : Math.max((W * 1.3) / img.width, H / img.height);
      img.setScale(s);
      img.y = H - img.displayHeight;
      this.photo = img;
      return;
    }

    if (th.sun) {
      const sun = this.add.graphics();
      [[90, 0.08], [64, 0.14], [46, 1]].forEach(([r, a]) => { sun.fillStyle(0xfff1b8, a * th.sun); sun.fillCircle(W - 210, 120, r); });
    }
    const C = th.clouds || { n: 6 };
    const [s0, s1] = C.scale || [0.7, 1.4];
    const [y0, y1] = C.y || [40, 260];
    for (let i = 0; i < C.n; i++) {
      const c = this.add.image(Phaser.Math.Between(0, W), Phaser.Math.Between(y0, y1), 'cloud')
        .setScale(Phaser.Math.FloatBetween(s0, s1)).setAlpha(C.alpha != null ? C.alpha : 0.9).setDepth(1);
      if (C.tint != null) c.setTint(C.tint);
      c.speed = Phaser.Math.FloatBetween(4, 12);
      c.par = Phaser.Math.FloatBetween(0.03, 0.08);
      c.baseX = c.x;
      this.clouds.push(c);
    }
    const layers = th.layers || [
      { tex: 'mountains', y: 400, h: 260, par: 0.05, alpha: 0.9 },
      { tex: 'hill_far', y: 300, h: 220, par: 0.12 },
      { tex: 'hill_mid', y: 200, h: 180, par: 0.25 },
    ];
    layers.forEach((l, i) => {
      const ts = this.add.tileSprite(0, H - l.y, W, l.h, l.tex).setOrigin(0).setDepth(2 + i);
      if (l.tint != null) ts.setTint(l.tint);
      if (l.alpha != null) ts.setAlpha(l.alpha);
      ts.base = H - l.y;
      ts.par = l.par;
      ts.lift = 0.3 + (i / Math.max(1, layers.length - 1)) * 0.7;
      this.layers.push(ts);
    });
  }

  update() {
    const gs = this.scene.get('game');
    if (!gs || !gs.cameras || !gs.cameras.main) return;
    const cam = gs.cameras.main;
    const mx = cam.midPoint.x;
    const my = cam.midPoint.y;
    if (this.photo) {
      const span = Math.max(0, this.photo.displayWidth - G.W);
      this.photo.x = -Phaser.Math.Clamp(mx / this.L.width, 0, 1) * span;
      return;
    }
    const lift = Phaser.Math.Clamp((1200 - my) * 0.08, -40, 60);
    for (const l of this.layers) {
      l.tilePositionX = mx * l.par;
      l.y = l.base + lift * l.lift;
    }
    for (const c of this.clouds) {
      c.baseX -= c.speed * this.game.loop.delta / 1000;
      const m = G.W + 300;
      c.x = ((((c.baseX - mx * c.par) % m) + m) % m) - 150;
    }
  }
};
