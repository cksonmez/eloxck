// Başlık ekranı + harita seçimi
G.TitleScene = class TitleScene extends Phaser.Scene {
  constructor() { super('title'); }

  create(data) {
    G.fitCam(this);
    const { W, H } = G;
    this.going = false;
    this.cameras.main.setBackgroundColor('#2a1840');
    // süzülen kalpler
    this.add.particles(0, 0, 'heart', {
      x: { min: 0, max: W }, y: H + 20, lifespan: 6000, speedY: { min: -60, max: -120 },
      scale: { min: 0.8, max: 2 }, alpha: { start: 0.7, end: 0 }, frequency: 220,
    });

    const font = '"Trebuchet MS", "Segoe UI", sans-serif';
    // Kapak resmi varsa (assets/kapak.png) arkada göster
    const kapak = ['kapak', 'kapak_jpg'].find((k) => this.textures.exists(k));
    if (kapak) {
      const k = this.add.image(W / 2, H / 2, kapak);
      k.setScale(Math.max(W / k.width, H / k.height)).setAlpha(0.55);
    }
    this.add.text(W / 2, 105, G.TITLE, { fontFamily: font, fontSize: '110px', color: '#ffd1e0', fontStyle: 'bold' })
      .setOrigin(0.5).setShadow(0, 6, '#ff4d7d', 0, true, true);
    // Elif solda, Çağrı sağda (klavyedeki yerleri gibi)
    const p2 = this.add.image(W / 2 - 55, 262, 'p2').setScale(2.1 / (G.texRes.p2 || 1));
    const p1 = this.add.image(W / 2 + 55, 262, 'p1').setScale(2.1 / (G.texRes.p1 || 1)).setFlipX(true);
    this.add.image(W / 2, 212, 'heart').setScale(2);
    this.tweens.add({ targets: [p1, p2], y: 255, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    // ---- harita kartları ----
    // doğum günü haritası varsa ilk açılışta o seçili gelsin 🎂
    const bdayIdx = G.LEVELS.findIndex((L) => L.bday);
    const first = G.levelIndex != null ? G.levelIndex : (bdayIdx >= 0 ? bdayIdx : 0);
    this.sel = Phaser.Math.Clamp(data && data.select != null ? data.select : first, 0, G.LEVELS.length - 1);
    const n = G.LEVELS.length, gap = n > 3 ? 20 : 30, cw = Math.min(330, Math.floor((W - 60 - (n - 1) * gap) / n));
    const x0 = W / 2 - ((n - 1) * (cw + gap)) / 2;
    this.cards = G.LEVELS.map((L, i) => {
      const c = this.add.container(x0 + i * (cw + gap), 495);
      const bg = this.add.rectangle(0, 0, cw, 170, 0x3a2458, 0.95).setStrokeStyle(3, 0x6d4f99);
      const num = this.add.text(-cw / 2 + 16, -70, `${i + 1}`, { fontFamily: font, fontSize: '22px', color: '#ff8fb1', fontStyle: 'bold' });
      const name = this.add.text(0, -42, L.name, { fontFamily: font, fontSize: (n > 4 ? 21 : n > 3 ? 24 : 28) + 'px', color: '#ffd1e0', fontStyle: 'bold' }).setOrigin(0.5);
      const weather = this.add.text(0, -2, L.weather || '', { fontFamily: font, fontSize: '18px', color: '#ffffff' }).setOrigin(0.5);
      const blurb = this.add.text(0, 32, L.blurb || '', { fontFamily: font, fontSize: '16px', color: '#c9b8e8', align: 'center', wordWrap: { width: cw - 30 } }).setOrigin(0.5);
      const done = this.add.text(0, 64, G.progress.done(L.id) ? '✔ tamamlandı' : '', { fontFamily: font, fontSize: '15px', color: '#7dff9a' }).setOrigin(0.5);
      c.add([bg, num, name, weather, blurb, done]);
      c.bg = bg;
      bg.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (this.sel === i) this.go(); else this.pick(i); });
      return c;
    });
    this.pick(this.sel);

    // ---- zorluk seçimi: modlar arasındaki fark kavga bulutu sayısı ----
    this.add.text(W / 2 - 330, 378, 'Zorluk:', { fontFamily: font, fontSize: '22px', color: '#ffd1e0', fontStyle: 'bold' }).setOrigin(0, 0.5);
    this.diffBtns = G.DIFFS.map((d, i) => {
      const x = W / 2 - 150 + i * 150;
      const bg = this.add.rectangle(x, 378, 136, 38, 0x3a2458, 0.95).setStrokeStyle(3, 0x6d4f99);
      const t = this.add.text(x, 378, d.name, { fontFamily: font, fontSize: '20px', color: d.color, fontStyle: 'bold' }).setOrigin(0.5);
      bg.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.pickDiff(i));
      return { bg, t, d };
    });
    this.diffDesc = this.add.text(W / 2 + 230, 378, '', { fontFamily: font, fontSize: '16px', color: '#c9b8e8' }).setOrigin(0, 0.5);
    this.diff = Math.max(0, G.DIFFS.findIndex((d) => d.id === G.difficulty.get()));
    this.pickDiff(this.diff, true);

    const start = this.add.text(W / 2, 615, '← → harita  ·  ↑ ↓ zorluk  ·  ENTER ya da BOŞLUK: başla', { fontFamily: font, fontSize: '26px', color: '#ffd166' }).setOrigin(0.5);
    this.tweens.add({ targets: start, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    this.add.text(W / 2, 670, `Aynı klavyede iki kişi: ${G.NAMES.p2} sol tarafta (WASD), ${G.NAMES.p1} sağ tarafta (ok tuşları)  ·  Kumanda da takabilirsiniz`, {
      fontFamily: font, fontSize: '16px', color: '#c9b8e8', align: 'center',
    }).setOrigin(0.5);

    const kb = this.input.keyboard;
    const move = (d) => this.pick((this.sel + d + n) % n);
    kb.on('keydown-LEFT', () => move(-1)); kb.on('keydown-A', () => move(-1));
    kb.on('keydown-RIGHT', () => move(1)); kb.on('keydown-D', () => move(1));
    const nd = G.DIFFS.length;
    const moveDiff = (d) => this.pickDiff(Phaser.Math.Clamp(this.diff + d, 0, nd - 1));
    kb.on('keydown-UP', () => moveDiff(-1)); kb.on('keydown-W', () => moveDiff(-1));
    kb.on('keydown-DOWN', () => moveDiff(1)); kb.on('keydown-S', () => moveDiff(1));
    ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX'].forEach((k, i) => kb.on('keydown-' + k, () => { if (i < n) this.pick(i); }));
    kb.on('keydown-ENTER', () => this.go());
    kb.on('keydown-SPACE', () => this.go());
    window.G.title = this;
  }

  pick(i) {
    this.sel = i;
    this.cards.forEach((c, j) => {
      const on = j === i;
      c.bg.setStrokeStyle(on ? 5 : 3, on ? 0xff8fb1 : 0x6d4f99).setFillStyle(on ? 0x51307a : 0x3a2458, 0.95);
      c.setScale(on ? 1.06 : 1);
    });
    G.sfx('click');
  }

  pickDiff(i, silent) {
    this.diff = i;
    this.diffBtns.forEach((b, j) => {
      const on = j === i;
      b.bg.setStrokeStyle(on ? 4 : 2, on ? 0xff8fb1 : 0x6d4f99).setFillStyle(on ? 0x51307a : 0x2a1840, on ? 0.95 : 0.7);
      b.t.setAlpha(on ? 1 : 0.55);
      b.bg.setScale(on ? 1.06 : 1); b.t.setScale(on ? 1.06 : 1);
    });
    const d = G.DIFFS[i];
    this.diffDesc.setText('☁️ ' + d.desc).setColor(d.color);
    G.difficulty.set(d.id);
    if (!silent) G.sfx('click');
  }

  go() {
    if (this.going) return;
    this.going = true;
    G.audio.init();
    G.sfx('star');
    G.startLevel(this.sel);
  }
};
