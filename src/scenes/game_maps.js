// Haritalara özel parçalar (game.js'teki oyun sahnesine eklenir):
// dekor · çamur · engeller · koşucular · deniz ve vapurlar · martılar · mantarlar · kamp ateşi · halüsinasyon
Object.assign(G.GameScene.prototype, {
  // ------------------------------------------------------------------ KURULUM
  buildMapExtras() {
    const L = this.L;
    const font = '"Trebuchet MS", sans-serif';
    // fotoğraf arka plan varken sadece çizim arka planına ait parçalar (procOnly) gizlenir
    this.hasPhoto = !!G.photoKey(this, L);
    for (const b of L.backdrops) {
      if (b.procOnly && this.hasPhoto) continue;
      this.add.tileSprite(b.x, b.y, b.w, b.h, b.tex).setOrigin(0).setDepth(b.depth != null ? b.depth : 0.5).setAlpha(b.alpha != null ? b.alpha : 1);
    }
    for (const [key, x, y, o = {}] of L.decor) {
      if (o.procOnly && this.hasPhoto) continue;
      this.add.image(x, y + 2, key).setOrigin(0.5, 1).setDepth(o.depth != null ? o.depth : 3).setScale(o.scale || 1).setFlipX(!!o.flip);
    }
    for (const t of L.texts) {
      this.add.text(t.x, t.y, t.text, {
        fontFamily: font, fontSize: (t.size || 32) + 'px', color: t.color || '#ffffff', fontStyle: 'bold', stroke: '#2a1840', strokeThickness: 6,
      }).setOrigin(0.5).setDepth(t.depth != null ? t.depth : 1);
    }
    for (const bm of L.beams) {
      const img = this.add.image(bm.x, bm.y, 'beam').setOrigin(0.5, 0).setDepth(2.5).setTint(bm.color)
        .setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.5).setAngle(-25);
      this.tweens.add({ targets: img, angle: 25, duration: Phaser.Math.Between(1600, 2600), yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    // çamur
    for (const [x, y, w] of L.mud) this.add.tileSprite(x, y - 4, w, 12, 'mud').setOrigin(0).setDepth(6.2);
    // engeller
    this.hurdles = L.hurdles.map((h) => ({ x: h.x, y: h.y, down: false, t: 0, img: this.add.image(h.x, h.y + 1, 'hurdle').setOrigin(0.5, 1).setDepth(6.4) }));
    // koşucular
    this.runners = L.runners.map((r) => Object.assign({}, r, {
      img: this.add.image(0, 0, `runner${r.look % G.RUNNER_LOOKS}_0`).setOrigin(0.5, 0.95).setScale(0.62).setDepth(14).setVisible(false),
      x: r.dir > 0 ? r.x0 : r.x1, wait: r.delay || 0, on: false, shout: 0,
    }));
    // deniz (oyuncuların önünde: düşen suyun içinde kaybolur)
    this.waters = L.water.map((w) => {
      const surf = this.add.tileSprite(w.x, w.y - 6, w.w, 40, 'water').setOrigin(0).setDepth(22).setAlpha(0.93);
      this.add.rectangle(w.x, w.y + 34, w.w, L.height - w.y, 0x2f78b5, 0.93).setOrigin(0).setDepth(22);
      return Object.assign({ surf }, w);
    });
    // vapurlar: güverte = hareketli zemin, gövde = görüntü
    this.ferries = L.ferries.map((f) => {
      const deck = this.add.tileSprite(f.start ? f.x1 : f.x0, f.y, f.w, 14, 'deckTop').setOrigin(0).setDepth(5);
      this.physics.add.existing(deck);
      deck.body.setAllowGravity(false).setImmovable(true);
      deck.body.moves = false;
      deck.isSolid = true;
      this.movers.push(deck);
      const big = f.kind === 'ferry';
      const hull = this.add.image(deck.x + f.w / 2, f.y, big ? 'ferry' : 'boat').setOrigin(0.5, big ? 140 / 210 : 86 / 130).setDepth(4);
      return Object.assign({}, f, {
        deck, hull, dir: f.start ? -1 : 1, waitT: f.wait, phase: Math.random() * 6,
        waveCD: Phaser.Math.FloatBetween(4, 7), warn: 0, wave: 0, waveDir: 1, tilt: 0, holdT: 0, riders: [],
      });
    });
    for (const f of this.ferries) f.leader = f.follow != null ? this.ferries[f.follow] : null;
    // martılar
    this.gulls = L.gulls.map((g) => ({
      x0: g.x0, x1: g.x1, by: g.y, x: Phaser.Math.Between(g.x0, g.x1), y: g.y, dir: 1, state: 'patrol',
      cd: Phaser.Math.FloatBetween(1, 3), vx: 0, vy: 0, t: 0, img: this.add.image(0, 0, 'gull0').setDepth(16),
    }));
    this.setupMushrooms();
    this.setupCampfire();
  },

  setupMushrooms() {
    const M = this.L.mushrooms;
    this.mushrooms = [];
    this.mushGot = 0;
    this.mushTotal = 0;
    if (!M) return;
    const spots = Phaser.Utils.Array.Shuffle(M.spots.slice()).slice(0, M.count);
    this.mushTotal = spots.length;
    for (const [x, y] of spots) {
      const img = this.add.image(x, y + 1, Math.random() < 0.5 ? 'mushRed' : 'mushBrown').setOrigin(0.5, 1).setDepth(6.6);
      this.tweens.add({ targets: img, scaleY: 1.12, scaleX: 0.92, duration: 700 + Math.random() * 400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.mushrooms.push({ x, y, img, got: false });
    }
  },

  setupCampfire() {
    const c = this.L.campfire;
    this.camp = null;
    if (!c) return;
    this.add.image(c.x - 70, c.y + 2, 'logseat').setOrigin(0.5, 1).setDepth(4);
    this.add.image(c.x + 70, c.y + 2, 'logseat').setOrigin(0.5, 1).setDepth(4).setFlipX(true);
    const glow = this.add.circle(c.x, c.y - 24, 100, 0xffa040, 0.14).setDepth(3).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: glow, alpha: 0.6, scale: 1.08, duration: 180, yoyo: true, repeat: -1 });
    this.add.image(c.x, c.y + 2, 'logs').setOrigin(0.5, 1).setDepth(6.3);
    this.add.particles(c.x, c.y - 12, 'dot', {
      x: { min: -14, max: 14 }, speedY: { min: -50, max: -110 }, speedX: { min: -12, max: 12 }, scale: { start: 1.5, end: 0 },
      lifespan: 750, frequency: 35, tint: [0xffd166, 0xff9f43, 0xff5e3a], blendMode: 'ADD',
    }).setDepth(6.35);
    this.camp = { x: c.x, y: c.y };
    this.benches.push({ x: c.x, y: c.y, kind: 'camp' });
  },

  // ------------------------------------------------------------------ HER KARE
  updateMapExtras(dt, time) {
    this.updateRunners(dt, time);
    this.updateHurdles(dt);
    this.updateMud(dt);
    this.updateFerries(dt, time);
    this.updateGulls(dt, time);
    this.updateMushrooms();
    this.updateTrip(dt);
    for (const w of this.waters) w.surf.tilePositionX = time * 0.02;
  },

  // Koşucu, engel vb. çarpınca: geri savrulma (+ can kaybı)
  knockPlayer(p, dir, vx, vy, text, dmg = 1) {
    if (p.climbing) p.stopClimb();
    if (p.low && this.canStand(p)) p.applyShape(false);
    Object.assign(p, { knock: 0.4, invuln: 1.3, sitting: false });
    p.body.setVelocity(dir * vx, vy);
    G.sfx('hurt');
    this.floatText(p.x, p.y - 40, text, '#ff8fb1');
    if (dmg) this.loseHeart(p);
  },

  // ------------------------------------------------------------------ STADYUM
  updateRunners(dt, time) {
    for (const r of this.runners) {
      if (!r.on) {
        r.wait -= dt;
        if (r.wait > 0) continue;
        r.on = true;
        r.down = false;
        r.x = r.dir > 0 ? r.x0 : r.x1;
        r.img.setVisible(true).setAlpha(0).setAngle(0);
        this.tweens.add({ targets: r.img, alpha: 1, duration: 300 });
      }
      if (r.down) continue; // devrildi: yerde yatıyor, sonra kaybolur
      r.x += r.dir * r.speed * dt;
      if ((r.dir > 0 && r.x > r.x1) || (r.dir < 0 && r.x < r.x0)) {
        r.on = false;
        r.img.setVisible(false);
        r.wait = Phaser.Math.FloatBetween(1.5, 4);
        continue;
      }
      // koşucular da engellerin üstünden atlar
      let lift = 0;
      for (const h of this.hurdles) {
        const d = Math.abs(r.x - h.x);
        if (d < 55) lift = Math.max(lift, (1 - (d / 55) ** 2) * 56);
      }
      const y = r.y - lift;
      r.img.setPosition(r.x, y).setFlipX(r.dir < 0).setTexture(`runner${r.look % G.RUNNER_LOOKS}_${Math.floor(time / 110 + r.look) % 2}`);
      const left = r.x - 12, right = r.x + 12, top = y - 66;
      // ok ya da uçan mızrak değerse devrilir
      let hitDir = 0;
      for (const a of this.arrows.getChildren()) {
        if (!a.stuck && a.x > left - 6 && a.x < right + 6 && a.y > top && a.y < y) { hitDir = Math.sign(a.body.velocity.x) || 1; this.killArrow(a); break; }
      }
      const sp = this.spear;
      if (!hitDir && sp && sp.state === 'fly' && Math.abs(sp.x - r.x) < 34 && sp.y > top && sp.y < y) hitDir = sp.dir;
      if (hitDir) { this.knockRunner(r, hitDir); continue; }
      for (const p of this.players) {
        const b = p.body;
        if (b.right < left || b.left > right || b.bottom < top || b.top > y) continue;
        if (p.downed || p.hugging || p.invuln > 0) continue;
        if (b.velocity.y > 40 && b.bottom < top + 18) { // üstüne bastı: seker
          b.setVelocityY(-560);
          Object.assign(p, { jumping: false, flipUsed: false, airMax: Math.max(p.T.walk, Math.abs(b.velocity.x)) });
          this.floatText(r.x, top - 10, 'Hop! 🙈', '#ffd166');
          G.sfx('bounce');
          continue;
        }
        this.knockPlayer(p, r.dir, 300, -330, 'Ay! Koşucu çarptı 💥');
        this.tellOnce('runner', 'Koşuculara dikkat! Üstlerinden zıplayın ya da okla / mızrakla devirin 🏃💨');
      }
      r.shout -= dt;
      if (r.shout <= 0 && this.players.some((p) => Math.abs(p.x - r.x) < 420 && Math.sign(p.x - r.x) === r.dir)) {
        r.shout = 6;
        this.floatText(r.x, top - 14, 'Pist! 🏃', '#ffffff');
      }
    }
  },

  // ok / mızrak değen koşucu yere yığılır, biraz sonra yeniden koşmaya başlar
  knockRunner(r, dir) {
    if (r.down || !r.on) return;
    r.down = true;
    G.sfx('hit');
    this.floatText(r.x, r.img.y - 80, 'Bayıldı! 💫', '#ffd166');
    this.burst(r.x, r.img.y - 30, 'dot', 12, { tint: 0xffd166, gravityY: 200, scale: { start: 0.7, end: 0 } });
    this.tellOnce('runnerKO', 'Koşucuyu devirdiniz! 💫 Bir süre sonra yine koşar');
    this.tweens.add({ targets: r.img, angle: dir * 90, x: r.x + dir * 30, duration: 260, ease: 'Quad.in' });
    this.tweens.add({
      targets: r.img, alpha: 0, delay: 1200, duration: 500,
      onComplete: () => { r.on = false; r.img.setVisible(false).setAngle(0); r.wait = Phaser.Math.FloatBetween(4, 7); },
    });
  },

  updateHurdles(dt) {
    for (const h of this.hurdles) {
      if (h.down) {
        h.t -= dt;
        if (h.t <= 0 && !this.players.some((p) => Math.abs(p.x - h.x) < 40)) {
          h.down = false;
          this.tweens.add({ targets: h.img, angle: 0, duration: 300 });
        }
        continue;
      }
      // sadece üst çubuk çarpar: altından (Elif kayarken) geçilebilir
      const left = h.x - 22, right = h.x + 22, top = h.y - 52, bot = h.y - 43;
      for (const p of this.players) {
        const b = p.body;
        if (b.right < left || b.left > right || b.bottom < top || b.top > bot) continue;
        if (p.downed || p.invuln > 0) continue;
        const dir = Math.sign(b.velocity.x) || p.facing;
        h.down = true;
        h.t = 3;
        this.tweens.add({ targets: h.img, angle: dir * 85, duration: 220, ease: 'Quad.in' });
        this.knockPlayer(p, dir, 140, -240, 'Tökezledi! 😵');
        this.tellOnce('hurdle', 'Engellerin üstünden zıplayın! Elif hızlıyken (Shift) S ile altından kayabilir 🛼', 4500);
        break;
      }
    }
  },

  // ------------------------------------------------------------------ ORMAN
  inMud(p) {
    const b = p.body;
    return this.L.mud.some(([x, y, w]) => b.right > x + 6 && b.left < x + w - 6 && Math.abs(b.bottom - y) < 4);
  },

  updateMud(dt) {
    if (!this.L.mud.length) return;
    for (const p of this.players) {
      if (!p.onGround || !this.inMud(p)) continue;
      this.tellOnce('mud', 'Çamur! 🟤 Yavaşlıyorsunuz, zıplamak da zor');
      p.mudT = (p.mudT || 0) - dt;
      if (Math.abs(p.body.velocity.x) > 30 && p.mudT <= 0) {
        p.mudT = 0.14;
        this.burst(p.x, p.body.bottom - 2, 'dot', 3, { tint: 0x5e3d28, speed: { min: 40, max: 110 }, angle: { min: 200, max: 340 }, scale: { start: 0.6, end: 0 }, lifespan: 500, gravityY: 500 });
      }
    }
  },

  updateMushrooms() {
    for (const m of this.mushrooms) {
      if (m.got) continue;
      if (!this.players.some((p) => Math.abs(p.x - m.x) < 26 && p.body.bottom > m.y - 46 && p.body.top < m.y)) continue;
      m.got = true;
      this.mushGot++;
      this.tweens.killTweensOf(m.img);
      this.tweens.add({ targets: m.img, y: m.y - 50, scale: 1.6, alpha: 0, duration: 450, onComplete: () => m.img.destroy() });
      this.floatText(m.x, m.y - 50, `🍄 ${this.mushGot}/${this.mushTotal}`, '#ffd1e0');
      G.sfx('pop');
      if (this.mushGot === this.mushTotal) this.toast(`${this.mushTotal} mantar tamam! 🍄 Kamp ateşine gidip yan yana oturun 🔥`, 5000);
      else this.tellOnce('mush', `Mantar! 🍄 ${this.mushTotal} tane toplayınca kamp ateşinde mantar kavurma yapabilirsiniz`, 4500);
    }
  },

  // ikisi kamp ateşinde oturunca
  campSit() {
    if (this.ateMush || this.cooking) { this.toast('Ateş başı… 🔥'); return; }
    const need = this.mushTotal - this.mushGot;
    if (need > 0) { this.toast(`Ateş başında oturmak güzel 🔥 Mantar kavurma için ${need} mantar daha lazım 🍄`, 4000); return; }
    this.cookMushrooms();
  },

  cookMushrooms() {
    this.cooking = true;
    const c = this.camp;
    const pan = this.add.image(c.x, c.y - 34, 'pan').setDepth(6.4).setAlpha(0);
    this.tweens.add({ targets: pan, alpha: 1, y: c.y - 26, duration: 400 });
    this.tweens.add({ targets: pan, angle: { from: -5, to: 5 }, duration: 260, yoyo: true, repeat: 10, delay: 400 });
    const steam = this.add.particles(c.x - 4, c.y - 36, 'dot', {
      speedY: { min: -30, max: -60 }, speedX: { min: -10, max: 10 }, scale: { start: 0.8, end: 1.8 }, alpha: { start: 0.5, end: 0 },
      lifespan: 1200, frequency: 90,
    }).setDepth(6.5);
    this.toast('Mantar kavurma yapılıyor… 🍳🍄', 3000);
    G.jingle([392, 440, 494, 523], 0.18);
    this.time.delayedCall(3400, () => {
      steam.stop();
      this.time.delayedCall(1300, () => steam.destroy());
      this.tweens.add({ targets: pan, alpha: 0, y: c.y - 70, duration: 500, onComplete: () => pan.destroy() });
      this.cooking = false;
      this.ateMush = true;
      this.players.forEach((p) => { p.hp = G.HEALTH.max; this.floatText(p.x, p.body.top - 10, 'Nefis! 😋', '#ffd166'); });
      this.toast('Afiyet olsun! 😋 …ama bir tuhaflık var sanki 🌀', 3500);
      this.time.delayedCall(1800, () => this.startTrip(30));
    });
  },

  // ------------------------------------------------------------------ HALÜSİNASYON
  startTrip(sec) {
    if (this.trip) return;
    const cam = this.cameras.main;
    const T = (this.trip = { t: 0, dur: sec, fx: [] });
    if (this.game.renderer.type === Phaser.WEBGL && cam.postFX) {
      T.cm = cam.postFX.addColorMatrix();
      T.barrel = cam.postFX.addBarrel(1);
      T.blur = cam.postFX.addBlur(0, 2, 2, 0);
      T.fx.push(T.cm, T.barrel, T.blur);
      const bg = this.scene.get('bg');
      if (bg && bg.cameras && bg.cameras.main && bg.cameras.main.postFX) {
        T.bgCam = bg.cameras.main;
        T.bgcm = T.bgCam.postFX.addColorMatrix();
      }
    }
    G.jingle([523, 466, 415, 392, 370, 349], 0.22);
    this.game.events.emit('trip', sec);
    this.toast(`Etraf bir tuhaf… zehirlendiniz! 🍄🌀 (${sec} saniye)`, 4000);
  },

  updateTrip(dt) {
    const T = this.trip;
    if (!T) { this.tripZoom = 1; return; }
    T.t += dt;
    if (T.t >= T.dur) { this.endTrip(); return; }
    const k = Math.min(1, T.t / 2.5) * Math.min(1, (T.dur - T.t) / 3); // yavaşça başlar, yavaşça biter
    const s = T.t;
    if (T.cm) { T.cm.hue(((s * 70) % 360) * k); T.cm.saturate(0.8 * k, true); }
    if (T.bgcm) { T.bgcm.hue(((s * 70 + 120) % 360) * k); T.bgcm.saturate(0.8 * k, true); }
    if (T.barrel) T.barrel.amount = 1 + k * 0.22 * Math.sin(s * 1.7);
    if (T.blur) {
      T.blur.strength = k * (0.75 + 0.5 * Math.sin(s * 1.3));
      T.blur.x = 2 + Math.sin(s * 0.9) * 1.5;
      T.blur.y = 2 + Math.cos(s * 1.1) * 1.5;
    }
    this.cameras.main.setRotation(k * 0.07 * Math.sin(s * 0.8));
    this.tripZoom = 1 + k * 0.1 * Math.sin(s * 1.15);
    this.players.forEach((p, i) => p.setTint(Phaser.Display.Color.HSVToRGB((s * 0.25 + i * 0.5) % 1, 0.45 * k, 1).color));
  },

  endTrip() {
    const T = this.trip;
    this.trip = null;
    const cam = this.cameras.main;
    T.fx.forEach((f) => cam.postFX.remove(f));
    if (T.bgcm && T.bgCam) T.bgCam.postFX.remove(T.bgcm);
    cam.setRotation(0);
    this.tripZoom = 1;
    this.players.forEach((p) => p.clearTint());
    this.game.events.emit('trip', 0);
    this.toast('Kendinize geldiniz… o mantarlar biraz tuhaftı 😵‍💫', 4000);
  },

  // ------------------------------------------------------------------ İSTANBUL
  inWater(p) {
    return this.waters.some((w) => p.x > w.x && p.x < w.x + w.w && p.body.top > w.y);
  },

  drown(p) {
    const w = this.waters.find((q) => p.x > q.x && p.x < q.x + q.w);
    this.burst(p.x, w ? w.y : p.y, 'dot', 22, { tint: 0xcfe9ff, gravityY: 700, speed: { min: 120, max: 320 }, angle: { min: 230, max: 310 } });
    G.sfx('thunk');
    this.tellOnce('drown', 'Denize düşen kontrol noktasına döner. Dalga gelince S / ↓ basılı tutun 🌊', 4000);
    this.respawnPlayer(p, true, `${p.displayName} denize düştü 🌊 Kontrol noktasına döndü (-1 ❤)`);
  },

  // İkiniz ayrı düştünüz mü? (biri teknede öbürü yakında karada, ya da iki ayrı teknedesiniz)
  ferryPairSplit(group) {
    const aboard = this.players.filter((p) => group.some((g) => g.riders.includes(p)));
    if (aboard.length === 2) return group.some((g) => g.riders.length === 1);
    if (aboard.length === 1) {
      const other = this.players.find((p) => p !== aboard[0]);
      return !other.downed && other.hp > 0 && Math.abs(other.x - aboard[0].x) < 420;
    }
    return false;
  },

  updateFerries(dt, time) {
    // önce kim hangi güvertede (güverte bu kare kıpırdamadan önceki yerinde)
    for (const f of this.ferries) {
      const d = f.deck;
      f.riders = this.players.filter((p) => !p.climbing && p.body.velocity.y >= -1 && Math.abs(p.body.bottom - d.y) < 6 &&
        p.body.right > d.x + 2 && p.body.left < d.x + f.w - 2);
    }
    // öndeki tekne (leader) hareketi belirler; follow ile bağlı tekne aynı anda ters yönde gider
    for (const f of this.ferries) {
      if (f.leader) continue;
      const group = this.ferries.filter((g) => g === f || g.leader === f);
      f.nx = f.deck.x;
      if (f.waitT > 0) {
        f.waitT -= dt;
        // iskelede biriniz eksikse kalkmaz (en çok 8 sn bekler)
        if (f.waitT <= 0 && f.holdT < 8 && this.ferryPairSplit(group)) {
          f.waitT = 0.05;
          f.holdT += dt + 0.05;
          this.tellOnce('ferryWait', 'Deniz taksisi ikinizi bekliyor ⛴️💕 ikiniz de binin', 5000);
        }
      } else {
        f.holdT = 0;
        f.nx += f.dir * f.speed * dt;
        if (f.dir > 0 && f.nx >= f.x1) { f.nx = f.x1; f.dir = -1; f.waitT = f.wait; }
        else if (f.dir < 0 && f.nx <= f.x0) { f.nx = f.x0; f.dir = 1; f.waitT = f.wait; }
      }
      f.moving = f.waitT <= 0;
      const u = (f.nx - f.x0) / (f.x1 - f.x0);
      for (const g of group) {
        if (g === f) continue;
        g.nx = g.start ? g.x1 - u * (g.x1 - g.x0) : g.x0 + u * (g.x1 - g.x0);
        g.moving = f.moving;
      }
    }
    for (const f of this.ferries) {
      const d = f.deck;
      const nx = f.nx, moving = f.moving, riders = f.riders;
      // küçük teknede sallantı ve dalga daha yumuşak (güverte dar)
      const k = Math.min(1, f.w / 400) * (f.w < 400 ? 0.8 : 1);
      const ny = f.y + Math.sin(time / 650 + f.phase) * (moving ? 3 : 1.5);
      const dx = nx - d.x, dy = ny - d.y;
      d.x = nx;
      d.y = ny;
      // dalgalar: önce uyarı, sonra güverteyi bir yana iter
      if (moving && riders.length && f.warn <= 0 && f.wave <= 0) {
        f.waveCD -= dt;
        if (f.waveCD <= 0) {
          f.warn = 1.3;
          f.waveDir = Math.random() < 0.5 ? -1 : 1;
          this.toast('🌊 Dalga geliyor! S / ↓ basılı tutup tutunun!', 1600);
          G.sfx('open');
        }
      }
      if (f.warn > 0) {
        f.warn -= dt;
        if (f.warn <= 0) {
          f.wave = 1.4;
          this.cameras.main.shake(300, 0.004);
          this.burst(d.x + (f.waveDir > 0 ? 0 : f.w), d.y + 24, 'dot', 26, { tint: 0xcfe9ff, gravityY: 600, speed: { min: 120, max: 320 }, angle: { min: 230, max: 310 } });
        }
      }
      let push = 0;
      if (f.wave > 0) {
        f.wave -= dt;
        push = f.waveDir * 210 * k;
        if (f.wave <= 0) f.waveCD = Phaser.Math.FloatBetween(4.5, 7);
      }
      const rock = Math.sin(time / 900 + f.phase) * (moving ? 55 : 12) * k;
      f.tilt = Phaser.Math.Linear(f.tilt, (rock / 55) * 2 + (f.wave > 0 ? f.waveDir * 5 : 0), 0.08);
      for (const p of riders) {
        p.x += dx;
        p.y += dy;
        const hold = p.wantHug || p.hugging || p.sitting || p.downed;
        if (!hold) p.x += (rock + push) * dt;
      }
      if (riders.length && moving) this.tellOnce('ferry', 'Vapur sallanıyor! S / ↓ basılı tutarsanız tutunursunuz ⛴️', 4000);
      f.hull.setPosition(d.x + f.w / 2, d.y).setAngle(f.tilt);
    }
  },

  scareGull(g) {
    g.state = 'flee';
    g.t = 0;
    g.dir = Math.random() < 0.5 ? -1 : 1;
    this.floatText(g.x, g.y - 20, 'Kışt! 🐦💨', '#ffd166');
    G.sfx('pop');
  },

  updateGulls(dt, time) {
    for (const g of this.gulls) {
      g.cd -= dt;
      g.t += dt;
      if (g.state === 'patrol') {
        g.x += g.dir * 90 * dt;
        if (g.x > g.x1) g.dir = -1; else if (g.x < g.x0) g.dir = 1;
        g.y = g.by + Math.sin(time / 500 + g.x0) * 14;
        if (g.cd <= 0) {
          const p = this.players.find((q) => !q.downed && !q.hugging && Math.abs(q.x - g.x) < 280 && q.y > g.y + 60);
          if (p) {
            const a = Math.atan2(p.y - 6 - g.y, p.x - g.x);
            Object.assign(g, { state: 'dive', t: 0, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380 });
            g.dir = Math.sign(g.vx) || 1;
            this.floatText(g.x, g.y - 20, 'Gak! 🐦', '#ffffff');
          }
        }
      } else if (g.state === 'dive') {
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        for (const p of this.players) {
          if (p.downed || p.hugging || p.invuln > 0) continue;
          if (Math.abs(p.x - g.x) < 24 && Math.abs(p.y - g.y) < 32) {
            if (p.climbing) p.stopClimb();
            Object.assign(p, { knock: 0.3, invuln: 0.8, sitting: false });
            p.body.setVelocity(g.dir * 300, -260);
            this.floatText(p.x, p.y - 40, 'Martı! 🐦', '#ffffff');
            G.sfx('hit');
            this.tellOnce('gull', 'Martılar sizi itiyor! Çağrı okla, Elif mızrakla kovalayabilir 🐦', 4000);
            g.state = 'up';
            g.cd = 3.5;
          }
        }
        if (g.state === 'dive' && g.t > 1.1) { g.state = 'up'; g.cd = 3; }
      } else if (g.state === 'up') {
        const tx = Phaser.Math.Clamp(g.x, g.x0, g.x1);
        const a = Math.atan2(g.by - g.y, tx - g.x);
        g.x += Math.cos(a) * 220 * dt;
        g.y += Math.sin(a) * 220 * dt;
        if (Math.abs(g.y - g.by) < 8 && Math.abs(g.x - tx) < 10) g.state = 'patrol';
      } else if (g.state === 'flee') {
        g.y -= 260 * dt;
        g.x += g.dir * 160 * dt;
        if (g.t > 5) {
          Object.assign(g, { state: 'patrol', x: Phaser.Math.Between(g.x0, g.x1), y: g.by, cd: 2 });
          g.img.setAlpha(0);
          this.tweens.add({ targets: g.img, alpha: 1, duration: 600 });
        }
      }
      // okla ya da uçan mızrakla kovala
      if (g.state !== 'flee') {
        for (const a of this.arrows.getChildren()) {
          if (!a.stuck && Math.abs(a.x - g.x) < 24 && Math.abs(a.y - g.y) < 18) { this.killArrow(a); this.scareGull(g); break; }
        }
        const s = this.spear;
        if (g.state !== 'flee' && s && s.state === 'fly' && Math.abs(s.x - g.x) < 30 && Math.abs(s.y - g.y) < 20) this.scareGull(g);
      }
      g.img.setPosition(g.x, g.y).setFlipX(g.dir < 0).setTexture(Math.floor(time / (g.state === 'dive' ? 90 : 160)) % 2 ? 'gull0' : 'gull1');
    }
  },
});
