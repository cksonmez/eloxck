// Ekran üstü bilgiler: isimler, anılar, hedef puanı, mesajlar, kontrol ekranı.
G.UIScene = class UIScene extends Phaser.Scene {
  constructor() { super('ui'); }

  create(data) {
    G.fitCam(this);
    const { W, H } = G;
    const font = '"Trebuchet MS", "Segoe UI", sans-serif';
    const st = (size, color = '#ffffff') => ({ fontFamily: font, fontSize: size + 'px', color, stroke: '#2a1840', strokeThickness: 5, fontStyle: 'bold' });
    this.levelIndex = data && data.level != null ? data.level : (G.levelIndex || 0);
    const L = (this.L = G.prepLevel(G.LEVELS[this.levelIndex]));
    this.finished = false;
    this.tripLeft = 0;

    // Hava: kapalı havada ekran biraz kararır, yağmur yağar
    if (L.theme.gloom) this.add.rectangle(0, 0, W, H, 0x34404c, L.theme.gloom).setOrigin(0).setDepth(-3);
    if (L.theme.rain) {
      this.add.particles(0, -20, 'raindrop', {
        x: { min: -100, max: W + 200 }, speedY: { min: 850, max: 1050 }, speedX: { min: -170, max: -130 }, rotate: 9,
        lifespan: 950, quantity: 2, frequency: 14, alpha: { start: 0.55, end: 0.25 }, scaleY: { min: 0.7, max: 1.2 },
      }).setDepth(-2);
    }
    // Halüsinasyon: ekranda renkli şekiller süzülür
    this.tripFx = this.add.particles(0, 0, 'dot', {
      x: { min: 0, max: W }, y: { min: 0, max: H }, lifespan: 2600, frequency: 60, quantity: 1,
      scale: { start: 0, end: 4 }, alpha: { start: 0.35, end: 0 }, blendMode: 'ADD',
      tint: [0xff5fa2, 0x5fe1ff, 0xffd166, 0x9b5de5, 0x5fd35f], emitting: false,
    }).setDepth(-1);
    this.tripTxt = this.add.text(W / 2, H - 40, '', st(18, '#ffd1e0')).setOrigin(0.5, 1);

    // Elif solda (klavyenin solu), Çağrı sağda
    this.p2Txt = this.add.text(20, 16, '', st(20, '#ffc2d9'));
    this.p1Txt = this.add.text(W - 20, 16, '', st(20, '#a9d4ff')).setOrigin(1, 0);
    this.topTxt = this.add.text(W / 2, 16, '', st(20, '#ffd166')).setOrigin(0.5, 0);
    this.p2Hearts = this.add.text(20, 44, '', st(24, '#ff4d7d'));
    this.p1Hearts = this.add.text(W - 20, 44, '', st(24, '#ff4d7d')).setOrigin(1, 0);
    this.spearTxt = this.add.text(20, 76, '', st(15, '#ffc2d9'));
    this.add.text(W / 2, H - 12, `${L.name}   ·   Zorluk: ${G.difficulty.info().name}   ·   H: kontroller   ·   M: ses   ·   Backspace: kontrol noktası   ·   Esc: harita seçimi`, st(13, '#e8dcff')).setOrigin(0.5, 1).setAlpha(0.8);

    this.stars = 0; this.starsTotal = L.stars.length; this.score = 0;
    this.toasts = [];

    // ---- Kontroller ekranı ----
    this.help = this.add.container(W / 2, H / 2).setDepth(100);
    const bg = this.add.rectangle(0, 0, 1080, 620, 0x2a1840, 0.92).setStrokeStyle(4, 0xff8fb1);
    const title = this.add.text(0, -272, 'Kontroller', st(34, '#ffd1e0')).setOrigin(0.5);
    const col = (x, color, head, lines) => [
      this.add.text(x, -190, head, st(24, color)).setOrigin(0.5, 0),
      this.add.text(x, -145, lines.join('\n'), { fontFamily: font, fontSize: '17px', color: '#ffffff', lineSpacing: 9 }).setOrigin(0.5, 0),
    ];
    const left = col(-260, '#ffc2d9', `🔱 ${G.NAMES.p2.toLocaleUpperCase('tr')}  (klavyenin solu)`, [
      'A / D  —  yürü',
      'W ya da Boşluk  —  zıpla · tırman · havada tekrar W = parende',
      'Shift (basılı)  —  paten: yavaş hızlanır, uzun kayar',
      'S  —  eğil · hızlıyken alçak boşluktan kay',
      'F  —  mızrak saplama',
      'G  —  mızrağı fırlat (duvara saplanır = basamak)',
      'G tekrar  —  mızrağı geri çağır',
      'S  —  kol çek · çatıda otur',
      `S basılı (${G.NAMES.p1} yanındayken)  —  sarıl 🤗`,
    ]);
    const right = col(260, '#a9d4ff', `🏹 ${G.NAMES.p1.toLocaleUpperCase('tr')}  (klavyenin sağı)`, [
      '← / →  —  yürü',
      '↑  —  zıpla · sarmaşığa tırman',
      'J (basılı)  —  spike sprint · çatlak duvar kırar',
      'K basılı tut  —  nişan al (↑/↓ açı) · bırak  —  ok at',
      'Kasaya doğru yürü  —  ağır kasayı it',
      'L (basılı)  —  ağır kapıyı kaldır',
      "L (Elif yanındayken)  —  Elif'i havaya fırlat",
      '↓  —  kol çek · çatıda otur    (Numpad 1-2-3 = J-K-L)',
      '↓ basılı (Elif yanındayken)  —  sarıl 🤗',
    ]);
    const hugTxt = this.add.text(0, 172, '❤ Kavga bulutları canınızı azaltır. Yan yana durup ikiniz de aşağı tuşunu basılı tutun: sarıldıkça kalpler dolar.\nCanı biten yere yığılır, diğeri gelip sarılınca kalkar.', {
      fontFamily: font, fontSize: '15px', color: '#ffc2d9', align: 'center',
    }).setOrigin(0.5);
    const tipTxt = this.add.text(0, 205, `${L.name}: ${L.tips || ''}`, {
      fontFamily: font, fontSize: '14px', color: '#c9f0ff', align: 'center', wordWrap: { width: 1000 },
    }).setOrigin(0.5);
    const foot = this.add.text(0, 250, `Kumanda: 1. kumanda ${G.NAMES.p1}, 2. kumanda ${G.NAMES.p2}  ·  A zıpla · X saldır · B özel · RB hız\nDevam etmek için H`, {
      fontFamily: font, fontSize: '16px', color: '#ffd166', align: 'center',
    }).setOrigin(0.5);
    this.help.add([bg, title, ...left, ...right, hugTxt, tipTxt, foot]);
    // kontroller ekranı sadece ilk açılışta kendiliğinden gelir (sonra H ile)
    this.help.setVisible(!G.helpSeen);
    this.helpAuto = this.time.delayedCall(15000, () => this.help.setVisible(false));
    G.helpSeen = true;

    this.input.keyboard.on('keydown-H', () => { this.helpAuto.remove(); this.help.setVisible(!this.help.visible); });
    this.input.keyboard.on('keydown-ESC', () => G.toMenu());
    this.memCard = null;
    this.input.keyboard.on('keydown-SPACE', () => this.closeMemory());
    this.input.keyboard.on('keydown-ENTER', () => {
      if (this.memCard) { this.closeMemory(); return; }
      if (!this.finished) return;
      const next = this.levelIndex + 1;
      if (next < G.LEVELS.length) G.startLevel(next); else G.toMenu();
    });
    this.input.keyboard.on('keydown-M', () => { G.audio.muted = !G.audio.muted; this.toast(G.audio.muted ? 'Ses kapalı 🔇' : 'Ses açık 🔊'); });

    const ev = this.game.events;
    const onToast = (m, d) => this.toast(m, d);
    const onStars = (n, t) => { this.stars = n; this.starsTotal = t; };
    const onScore = (s) => { this.score = s; };
    const onFinish = (n, t) => this.celebrate(n, t);
    const onMemory = (m) => this.showMemory(m);
    const onTrip = (sec) => { this.tripLeft = sec; this.tripFx.emitting = sec > 0; };
    ev.on('toast', onToast); ev.on('stars', onStars); ev.on('score', onScore); ev.on('finish', onFinish); ev.on('trip', onTrip); ev.on('memory', onMemory);
    this.events.once('shutdown', () => {
      ev.off('toast', onToast); ev.off('stars', onStars); ev.off('score', onScore); ev.off('finish', onFinish); ev.off('trip', onTrip); ev.off('memory', onMemory);
    });

    this.toast(L.intro || L.name, 6000);
  }

  toast(msg, dur = 2800) {
    const t = this.add.text(G.W / 2, 70, msg, {
      fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif', fontSize: '22px', color: '#ffffff',
      backgroundColor: '#2a1840cc', padding: { x: 16, y: 8 }, align: 'center', wordWrap: { width: 900 },
    }).setOrigin(0.5, 0).setDepth(50).setAlpha(0);
    this.toasts.push(t);
    this.layoutToasts();
    this.tweens.add({ targets: t, alpha: 1, duration: 200 });
    this.time.delayedCall(dur, () => {
      this.tweens.add({
        targets: t, alpha: 0, duration: 300,
        onComplete: () => { this.toasts = this.toasts.filter((x) => x !== t); t.destroy(); this.layoutToasts(); },
      });
    });
  }

  // Anı kartı: fotoğraf + yazı. Açıkken oyun durur; Enter / Boşluk ya da birkaç saniye sonra kapanır.
  showMemory(m) {
    if (this.memCard) this.closeMemory(true);
    const { W, H } = G;
    const font = '"Trebuchet MS", "Segoe UI", sans-serif';
    const img = this.add.image(0, 0, 'mem_' + m.photo);
    img.setScale(Math.min(600 / img.width, 420 / img.height));
    const hasText = !!(m.text && m.text.trim());
    const pw = img.displayWidth + 40, ph = img.displayHeight + (hasText ? 120 : 50);
    img.y = -ph / 2 + 20 + img.displayHeight / 2;
    const bg = this.add.rectangle(0, 0, pw, ph, 0xfffaf3).setStrokeStyle(6, 0xff8fb1);
    const cap = this.add.text(0, ph / 2 - 52, hasText ? m.text : '', {
      fontFamily: font, fontSize: '26px', color: '#3b2050', fontStyle: 'bold', align: 'center', wordWrap: { width: pw - 40 },
    }).setOrigin(0.5);
    const h1 = this.add.image(-pw / 2 + 6, -ph / 2 + 6, 'heart').setScale(2.6);
    const h2 = this.add.image(pw / 2 - 6, -ph / 2 + 6, 'heart').setScale(2.6);
    const hint = this.add.text(0, ph / 2 + 26, 'Enter / Boşluk: devam', {
      fontFamily: font, fontSize: '16px', color: '#ffffff', stroke: '#2a1840', strokeThickness: 4,
    }).setOrigin(0.5).setAlpha(0);
    const card = this.add.container(W / 2, H / 2 - 10, [bg, img, cap, h1, h2, hint]).setDepth(95).setScale(0.3).setAlpha(0).setAngle(-6);
    const dim = this.add.rectangle(0, 0, W, H, 0x1b1030, 0).setOrigin(0).setDepth(94);
    this.tweens.add({ targets: dim, fillAlpha: 0.55, duration: 300 });
    this.tweens.add({ targets: card, scale: 1, alpha: 1, angle: -2, duration: 450, ease: 'Back.out' });
    this.tweens.add({ targets: hint, alpha: 1, delay: 900, duration: 300 });
    const burst = this.add.particles(W / 2, H / 2 - ph / 2, 'heart', {
      speed: { min: 120, max: 300 }, angle: { min: 200, max: 340 }, gravityY: 300, lifespan: 1400,
      scale: { start: 1.6, end: 0 }, emitting: false,
    }).setDepth(96);
    burst.explode(24);
    G.jingle([659, 784, 988, 1319], 0.1);
    // zıplarken (Boşluk) yanlışlıkla hemen kapanmasın diye kısa bekleme
    this.memCard = { card, dim, burst, ready: this.time.now + 900, auto: this.time.delayedCall(9000, () => this.closeMemory(true)) };
    if (this.scene.isActive('game')) this.scene.pause('game');
  }

  closeMemory(force) {
    const m = this.memCard;
    if (!m || (!force && this.time.now < m.ready)) return;
    this.memCard = null;
    m.auto.remove();
    this.tweens.add({ targets: [m.card, m.dim], alpha: 0, duration: 250, onComplete: () => { m.card.destroy(); m.dim.destroy(); m.burst.destroy(); } });
    const gs = this.scene.get('game');
    if (gs && this.scene.isPaused('game')) {
      gs.input.keyboard.resetKeys(); // durakken bırakılan tuşlar takılı kalmasın
      this.scene.resume('game');
    }
  }

  layoutToasts() {
    let y = 64;
    for (const t of this.toasts) { t.y = y; y += t.height + 6; }
  }

  celebrate(n, total) {
    const { W, H } = G;
    const font = '"Trebuchet MS", "Segoe UI", sans-serif';
    this.finished = true;
    const next = G.LEVELS[this.levelIndex + 1];
    const box = this.add.container(W / 2, H / 2).setDepth(90).setScale(0.3).setAlpha(0);
    const bg = this.add.rectangle(0, 0, 760, 300, 0x2a1840, 0.92).setStrokeStyle(4, 0xff4d7d);
    const t1 = this.add.text(0, -90, `${this.L.name} tamamlandı! 💖`, { fontFamily: font, fontSize: '44px', color: '#ffd1e0', fontStyle: 'bold' }).setOrigin(0.5);
    const t2 = this.add.text(0, -25, 'Birlikte başardınız.', { fontFamily: font, fontSize: '28px', color: '#ffffff' }).setOrigin(0.5);
    const t3 = this.add.text(0, 25, `Toplanan anılar: ${n} / ${total}`, { fontFamily: font, fontSize: '20px', color: '#ffd166' }).setOrigin(0.5);
    const t4 = this.add.text(0, 85, next ? `ENTER: sonraki harita → ${next.name}   ·   Esc: harita seçimi\nya da burada dolaşmaya devam edin`
      : 'Bütün haritaları bitirdiniz! 💞   ENTER / Esc: harita seçimi\nya da burada dolaşmaya devam edin', {
      fontFamily: font, fontSize: '18px', color: '#c9f0ff', align: 'center',
    }).setOrigin(0.5);
    box.add([bg, t1, t2, t3, t4]);
    this.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 500, ease: 'Back.out' });
    this.time.delayedCall(12000, () => this.tweens.add({ targets: box, alpha: 0, duration: 600, onComplete: () => box.destroy() }));
  }

  update() {
    const gs = this.scene.get('game');
    if (!gs || !gs.p1) return;
    const p1 = gs.p1, p2 = gs.p2;
    const s1 = p1.lifting ? '💪 kaldırıyor' : p1.pushing ? '💪 itiyor' : p1.sprinting ? '⚡ sprint' : p1.climbing ? '🧗 tırmanıyor' : '';
    const s2 = p2.low ? '🛼 kayıyor' : p2.flipping ? '🤸‍♀️ parende' : p2.skating ? '🛼 paten' : p2.climbing ? '🧗 tırmanıyor' : '';
    const spear = p2.spearInHand ? 'mızrak elinde' : gs.spear && gs.spear.state === 'stuck' ? 'mızrak duvarda' : 'mızrak havada';
    const hearts = (p) => '♥'.repeat(p.hp) + '♡'.repeat(G.HEALTH.max - p.hp);
    const st1 = p1.downed ? '💔 sarılma bekliyor' : p1.hugging ? '🤗 sarılıyor' : s1;
    const st2 = p2.downed ? '💔 sarılma bekliyor' : p2.hugging ? '🤗 sarılıyor' : s2;
    this.p2Txt.setText(`🔱 ${p2.displayName}  ${st2}`);
    this.p1Txt.setText(`${st1}  ${p1.displayName} 🏹`);
    this.p1Hearts.setText(hearts(p1));
    this.p2Hearts.setText(hearts(p2));
    this.spearTxt.setText(spear);
    const mush = gs.mushTotal ? `     🍄 ${gs.mushGot}/${gs.mushTotal}` : '';
    const cand = gs.candleTotal ? `     🕯️ ${gs.candlesGot}/${gs.candleTotal}` : '';
    this.topTxt.setText(`⭐ Anılar ${this.stars}/${this.starsTotal}     🎯 ${this.score}${mush}${cand}`);
    if (this.tripLeft > 0) {
      this.tripLeft = gs.trip ? gs.trip.dur - gs.trip.t : 0;
      this.tripTxt.setText(this.tripLeft > 0 ? `🍄🌀 halüsinasyon: ${Math.ceil(this.tripLeft)} sn` : '');
    } else this.tripTxt.setText('');
  }
};
