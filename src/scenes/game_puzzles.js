// Hareket ve iş birliği bulmacaları için parçalar (game.js'teki oyun sahnesine eklenir):
//  crumble  [x, y, genişlik]            çürük tahta: üstüne basınca sallanır, düşer, 3 sn sonra geri gelir
//  lifts    {x, y, w, x2, y2, speed, wait, id?}  iki nokta arasında gidip gelen platform (id varsa tetiklenince çalışır)
//  spikes   [x, zemin y, genişlik]      dikenler: değen can kaybeder ve sıçrar
//  secrets  {x, y, w, h}                gizli oda: dışarıdan duvar gibi görünür, içine girince saydamlaşır
//  ivy {…, id}                          id'li sarmaşık başta yoktur; kol çekilince yukarıdan aşağı uzar
//  plates {…, opens, hold}              opens: hangi kapıyı açar · hold: sadece basılıyken açık (kol çekilirse hep açık kalır)
//  plates {…, timer: sn}                basınca açılır, bırakınca bu kadar saniye daha açık kalır (koş!)
//  plates {…, any: true}                gruptaki plakalardan biri yeter (ör. iki uçta birer plaka, aynı asansör)
//  blink    [x, y, genişlik, faz]       ritimle yanıp sönen tahta (blinkOn sn görünür, blinkOff sn yok)
Object.assign(G.GameScene.prototype, {
  // ------------------------------------------------------------------ KURULUM
  buildPuzzles() {
    const L = this.L;
    Object.assign(this, { crumbles: [], lifts: [], spikeRows: [], secrets: [], secretsFound: 0, blinks: [], timerTexts: {} });
    this.makePuzzleTextures();

    for (const [x, y, w] of L.crumble || []) {
      const ts = this.add.tileSprite(x, y, w, 14, 'crumble').setOrigin(0).setDepth(5);
      this.oneways.add(ts);
      this.makeOneWay(ts.body);
      this.crumbles.push({ ts, x, y, w, shake: 0, down: 0 });
    }

    for (const d of L.lifts || []) {
      const ts = this.add.tileSprite(d.x, d.y, d.w, 16, 'liftTop').setOrigin(0).setDepth(5);
      this.physics.add.existing(ts);
      ts.body.setAllowGravity(false).setImmovable(true);
      ts.body.moves = false;
      ts.isSolid = true;
      this.movers.push(ts);
      const lift = {
        ts, w: d.w, ax: d.x, ay: d.y, bx: d.x2 != null ? d.x2 : d.x, by: d.y2 != null ? d.y2 : d.y,
        speed: d.speed || 100, wait: d.wait != null ? d.wait : 1, u: 0, dir: 1, waitT: d.wait != null ? d.wait : 1, on: !d.id,
      };
      // zincir (sadece görüntü): asansörün üst noktasından sarkar
      if (lift.ax === lift.bx) lift.chain = this.add.tileSprite(d.x + d.w / 2 - 3, Math.min(lift.ay, lift.by) - 400, 6, 400, 'post').setOrigin(0).setDepth(3.9).setAlpha(0.7);
      if (d.id) this.triggers[d.id] = { kind: 'lift', obj: lift };
      this.lifts.push(lift);
    }

    for (const [x, y, w, phase = 0] of L.blink || []) {
      const ts = this.add.tileSprite(x, y, w, 14, 'blinkTop').setOrigin(0).setDepth(5);
      this.oneways.add(ts);
      this.makeOneWay(ts.body);
      this.blinks.push({ ts, x, y, w, phase });
    }
    this.blinkOn = L.blinkOn || 2.4;
    this.blinkOff = L.blinkOff || 0.8;

    for (const [x, y, w] of L.spikes || []) {
      this.add.tileSprite(x, y - 18, w, 18, 'spikes').setOrigin(0).setDepth(6.6);
      this.spikeRows.push({ x, y, w });
    }

    for (const s of L.secrets || []) {
      const cover = this.add.tileSprite(s.x, s.y, s.w, s.h, L.theme.stone).setOrigin(0).setDepth(21);
      this.secrets.push({ x: s.x, y: s.y, w: s.w, h: s.h, cover, found: false });
    }
  },

  makePuzzleTextures() {
    if (!this.textures.exists('spikes')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0x8a8f9c, 1);
      for (let i = 0; i < 4; i++) g.fillTriangle(i * 8, 18, i * 8 + 4, 1, i * 8 + 8, 18);
      g.fillStyle(0xd9dde6, 1);
      for (let i = 0; i < 4; i++) g.fillTriangle(i * 8 + 3, 10, i * 8 + 4, 1, i * 8 + 5, 10);
      g.generateTexture('spikes', 32, 18);
      g.destroy();
    }
    if (!this.textures.exists('crumble')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0x9a7048, 1); g.fillRect(0, 0, 32, 14);
      g.fillStyle(0x7a5434, 1); g.fillRect(0, 10, 32, 4);
      g.lineStyle(2, 0x4e3220, 1);
      g.lineBetween(6, 0, 10, 7); g.lineBetween(10, 7, 7, 14); g.lineBetween(22, 0, 19, 6); g.lineBetween(19, 6, 25, 14);
      g.generateTexture('crumble', 32, 14);
      g.destroy();
    }
    if (!this.textures.exists('blinkTop')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0x8fd3ff, 1); g.fillRect(0, 0, 32, 14);
      g.fillStyle(0xd8f1ff, 1); g.fillRect(0, 0, 32, 4);
      g.fillStyle(0x4f9fd6, 1); g.fillRect(0, 11, 32, 3);
      g.fillStyle(0xffffff, 0.8); g.fillRect(4, 5, 6, 3); g.fillRect(20, 6, 4, 2);
      g.generateTexture('blinkTop', 32, 14);
      g.destroy();
    }
    if (!this.textures.exists('liftTop')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0x6c7a89, 1); g.fillRect(0, 0, 32, 16);
      g.fillStyle(0xf2c14e, 1); g.fillRect(0, 0, 16, 4);
      g.fillStyle(0x2f3640, 1); g.fillRect(16, 0, 16, 4);
      g.fillStyle(0x4b5663, 1); g.fillRect(0, 12, 32, 4);
      g.generateTexture('liftTop', 32, 16);
      g.destroy();
    }
  },

  // ------------------------------------------------------------------ HER KARE
  updatePuzzles(dt) {
    if (!this.crumbles) return;
    this.updateCrumbles(dt);
    this.updateBlinks();
    this.updateLifts(dt);
    this.updateSpikes();
    this.updateSecrets();
  },

  standingOn(p, x, y, w) {
    const b = p.body;
    return !p.climbing && b.velocity.y >= -1 && Math.abs(b.bottom - y) < 6 && b.right > x + 2 && b.left < x + w - 2;
  },

  updateCrumbles(dt) {
    for (const c of this.crumbles) {
      if (c.down > 0) {
        c.down -= dt;
        if (c.down <= 0) {
          // geri gelirken içinde kimse olmasın
          const busy = this.players.some((p) => p.body.right > c.x && p.body.left < c.x + c.w && p.body.bottom > c.y && p.body.top < c.y + 14);
          if (busy) { c.down = 0.3; continue; }
          c.ts.body.enable = true;
          c.ts.setVisible(true).setAlpha(0);
          this.tweens.add({ targets: c.ts, alpha: 1, duration: 250 });
        }
        continue;
      }
      if (c.shake <= 0 && this.players.some((p) => p.onGround && this.standingOn(p, c.x, c.y, c.w))) {
        c.shake = 0.6;
        G.sfx('click');
        this.tellOnce('crumble', 'Çürük tahta! Üstünde durmayın, hemen geçin 🪵', 3500);
      }
      if (c.shake > 0) {
        c.shake -= dt;
        c.ts.x = c.x + Phaser.Math.Between(-2, 2);
        if (c.shake <= 0) {
          c.ts.x = c.x;
          c.ts.body.enable = false;
          c.ts.setVisible(false);
          c.down = 3;
          this.burst(c.x + c.w / 2, c.y + 7, 'dot', 14, { tint: 0x9a7048, gravityY: 900, speed: { min: 60, max: 200 }, scale: { start: 1, end: 0.3 } });
          G.sfx('break');
        }
      }
    }
  },

  // Ritimle yanıp sönen tahtalar: sönmeden önce titrer
  updateBlinks() {
    if (!this.blinks.length) return;
    const period = this.blinkOn + this.blinkOff;
    const t = this.time.now / 1000;
    for (const b of this.blinks) {
      const k = (((t + b.phase) % period) + period) % period;
      const on = k < this.blinkOn;
      if (on !== b.ts.body.enable) {
        b.ts.body.enable = on;
        b.ts.setVisible(on);
        if (on) this.tellOnce('blink', 'Mavi tahtalar ritimle yanıp söner! Sönmeden önce titrer ⏱️', 3500);
      }
      b.ts.setAlpha(on && k > this.blinkOn - 0.6 ? (Math.floor(k * 14) % 2 ? 0.35 : 1) : 1);
    }
  },

  updateLifts(dt) {
    for (const l of this.lifts) {
      const ts = l.ts;
      const len = Math.max(1, Phaser.Math.Distance.Between(l.ax, l.ay, l.bx, l.by));
      if (l.on) {
        if (l.waitT > 0) l.waitT -= dt;
        else {
          l.u += (l.dir * l.speed * dt) / len;
          if (l.u >= 1) { l.u = 1; l.dir = -1; l.waitT = l.wait; }
          else if (l.u <= 0) { l.u = 0; l.dir = 1; l.waitT = l.wait; }
        }
      }
      const nx = l.ax + (l.bx - l.ax) * l.u, ny = l.ay + (l.by - l.ay) * l.u;
      const riders = this.players.filter((p) => this.standingOn(p, ts.x, ts.y, l.w));
      const dx = nx - ts.x, dy = ny - ts.y;
      ts.x = nx;
      ts.y = ny;
      for (const p of riders) { p.x += dx; p.y += dy; }
      if (riders.length && dy) this.tellOnce('lift', 'Asansör! Yolda duvara dikkatlice bakın 👀', 3000);
    }
  },

  updateSpikes() {
    for (const s of this.spikeRows) {
      for (const p of this.players) {
        const b = p.body;
        if (p.invuln > 0 || p.downed || p.hugging) continue;
        if (b.right > s.x + 4 && b.left < s.x + s.w - 4 && b.bottom > s.y - 14 && b.top < s.y) this.hurtBySpikes(p);
      }
    }
  },

  hurtBySpikes(p) {
    if (p.climbing) p.stopClimb();
    if (p.low && this.canStand(p)) p.applyShape(false);
    Object.assign(p, { knock: 0.3, invuln: 1.3, sitting: false });
    p.body.setVelocity(-(Math.sign(p.body.velocity.x) || p.facing) * 200, -560);
    G.sfx('hurt');
    this.floatText(p.x, p.y - 40, 'Ay! Diken 💔', '#ff8fb1');
    this.tellOnce('spikes', 'Dikenler can yakar, üstünden atlayın!', 3000);
    this.loseHeart(p);
  },

  updateSecrets() {
    for (const s of this.secrets) {
      const inside = this.players.some((p) => p.x > s.x - 2 && p.x < s.x + s.w + 2 && p.body.bottom > s.y + 4 && p.body.top < s.y + s.h - 2);
      s.cover.alpha = Phaser.Math.Linear(s.cover.alpha, inside ? 0.12 : 1, 0.15);
      if (inside && !s.found) {
        s.found = true;
        this.secretsFound++;
        G.sfx('star');
        this.burst(s.x + s.w / 2, s.y + s.h / 2, 'dot', 18, { tint: 0xffd166, gravityY: 0, scale: { start: 0.8, end: 0 } });
        this.toast(`Gizli oda buldunuz! 🤫 (${this.secretsFound}/${this.secrets.length})`, 3500);
      }
    }
  },

  // ------------------------------------------------------------------ TETİKLENENLER
  growIvy(z) {
    if (z.active) return;
    z.active = true;
    G.sfx('open');
    this.tweens.add({ targets: z.img, scaleY: 1, duration: 1100, ease: 'Sine.out' });
    this.toast('Sarmaşık aşağı sarktı! 🌿 ↑ ile tırmanılır', 3500);
  },

  // Basılı tutulan plaka grubu: kapı / asansör sadece basılıyken çalışır
  holdTrigger(id, on) {
    const t = this.triggers[id];
    if (!t) return;
    if (t.kind === 'door') {
      const d = t.obj;
      if (d.locked) return;
      if (on && !d.opened) { this.openDoor(d, true); this.tellOnce('hold_' + id, 'Kapı sadece plakaya basılıyken açık! Biriniz bassın, öbürü geçsin 🚪', 4000); }
      else if (!on && d.opened) this.closeDoor(d);
    } else if (t.kind === 'lift') t.obj.on = on;
  },

  // Süreli kapı: plakaya basınca açılır, bırakınca 'sec' saniye daha açık kalır, sonra kapanır
  timedTrigger(id, on, sec) {
    const t = this.triggers[id];
    if (!t || t.kind !== 'door') return;
    const d = t.obj;
    let txt = this.timerTexts[id];
    if (!txt) {
      txt = this.timerTexts[id] = this.add.text(d.x + d.width / 2, d.closedTop - 34, '', {
        fontFamily: '"Trebuchet MS", sans-serif', fontSize: '26px', color: '#ffd166', fontStyle: 'bold', stroke: '#2a1840', strokeThickness: 6,
      }).setOrigin(0.5).setDepth(30);
    }
    if (d.locked) { txt.setText(''); return; }
    const dt = Math.min(this.game.loop.delta, 50) / 1000;
    if (on) {
      if (!d.opened) this.openDoor(d, true);
      d.timeLeft = sec;
      txt.setText('');
      this.tellOnce('timer_' + id, `Kapı açıldı! Plakadan inince ${sec} saniye daha açık kalır: koş! ⏱️`, 4000);
      return;
    }
    if (!d.opened) { txt.setText(''); return; }
    const before = Math.ceil(d.timeLeft);
    d.timeLeft -= dt;
    const now = Math.max(0, Math.ceil(d.timeLeft));
    if (now !== before && now > 0) G.sfx('click');
    txt.setText(now > 0 ? String(now) : '');
    if (d.timeLeft <= 0) this.closeDoor(d);
  },

  closeDoor(d) {
    if (!d.opened || d.locked) return;
    // altında biri ya da kasa varsa kapanmasın
    const bodies = this.players.map((p) => p.body).concat(this.boxes.getChildren().map((b) => b.body));
    if (bodies.some((b) => b.right > d.x && b.left < d.x + d.width && b.bottom > d.closedTop && b.top < d.closedTop + d.gh)) return;
    d.opened = false;
    if (d.tw) d.tw.stop();
    d.body.enable = true;
    G.sfx('click');
    d.tw = this.tweens.add({ targets: d, y: d.closedTop, duration: 260, ease: 'Sine.in' });
  },
});
