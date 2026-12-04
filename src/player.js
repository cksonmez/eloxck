// İki karakterin ortak hareketi + kendine özel yetenekleri.
//  Ortak: yürüme, zıplama, sarmaşığa tırmanma
//  Çağrı: spike ile sprint (çatlak duvar kırar), güç (kasa itme, ağır kapı kaldırma, Elif'i fırlatma), ok
//  Elif:  paten (yavaş hızlanır, uzun kayar), eğilip alçaktan kayma, havada parende, mızrak
G.Player = class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, who) {
    super(scene, x, y, G.SHAPES[who].stand.tex);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.who = who;
    this.isP1 = who === 'p1';
    this.isElif = !this.isP1;
    this.T = G.TUNING[who];
    this.displayName = G.NAMES[who];
    this.setDepth(20);
    this.setCollideWorldBounds(true);
    this.body.setMaxVelocityY(1200);
    this.applyShape(false, true);
    Object.assign(this, {
      facing: 1, coyote: 0, jumpBuf: 0, flipUsed: false, flipping: false,
      climbing: false, climbZone: null, regrab: 0, mantle: 0, mantleDir: 1,
      knock: 0, invuln: 0, sitting: false, cd: 0, jumping: false,
      pushing: false, sprinting: false, skating: false, lifting: false,
      spearInHand: true, stabT: 0, aiming: false, aimAngle: 0, wasOnGround: true, airMax: this.T.walk, onGround: true,
      hp: G.HEALTH.max, downed: false, hugging: false, wantHug: false,
    });
  }

  applyShape(low, init) {
    const S = G.SHAPES[this.who][low ? 'low' : 'stand'];
    // Not: Fizik motoru sprite konumunu karenin sonunda günceller; bu yüzden
    // gövdenin alt kenarını sprite'ın kendi konumundan hesaplıyoruz (ayaklar yerde kalsın).
    // Çizim büyük çözünürlüklü olabilir (G.texRes): ekranda küçültülür, çarpışma kutusu aynı kalır.
    const bottom = init ? 0 : this.y + (this.body.offset.y - this.displayOriginY + this.body.sourceHeight) * this.scaleY;
    this.setTexture(S.tex);
    const r = G.texRes[S.tex] || 1;
    this.setScale(1 / r);
    const fw = this.frame.width / r, fh = this.frame.height / r;
    this.body.setSize(S.w * r, S.h * r, false);
    this.body.setOffset(((fw - S.w) / 2) * r, (fh - S.h) * r); // gövde: ortada, ayaklar resmin altında
    if (!init) this.y = bottom - fh / 2;
    this.low = low;
  }

  startClimb(zone) {
    this.climbing = true;
    this.climbZone = zone;
    this.body.setAllowGravity(false);
    this.body.setVelocity(0, 0);
    this.flipUsed = false;
    this.angle = 0;
  }

  stopClimb() {
    this.climbing = false;
    this.climbZone = null;
    this.body.setAllowGravity(true);
  }

  // Ayakları verilen yüksekliğe gelecek şekilde yerleştir (çizim boyutundan bağımsız)
  placeFeet(x, feetY) {
    const y = feetY - (this.frame.height * this.scaleY) / 2 - 2;
    this.setPosition(x, y);
    this.body.reset(x, y);
  }

  respawn(x, feetY) {
    if (this.low) this.applyShape(false);
    this.stopClimb();
    this.sitting = false;
    this.knock = 0;
    this.placeFeet(x, feetY);
    this.invuln = 1;
    this.angle = 0;
  }

  update(c, dt) {
    const sc = this.scene;
    const b = this.body;
    const T = this.T;
    const onGround = b.blocked.down || b.touching.down;
    if (this.wasOnGround && !onGround && !this.climbing) this.airMax = Math.max(T.walk, Math.abs(b.velocity.x));
    this.wasOnGround = onGround;
    this.onGround = onGround;
    this.cd -= dt; this.regrab -= dt; this.invuln -= dt; this.mantle -= dt; this.stabT -= dt;
    this.setAlpha(this.invuln > 0 ? (Math.floor(this.invuln * 12) % 2 ? 0.35 : 1) : 1);
    this.lifting = false;
    this.wantHug = c.down;

    // Canı bittiyse: yere yığılır, sarılmayı bekler
    if (this.downed) {
      if (this.climbing) this.stopClimb();
      if (this.low && sc.canStand(this)) this.applyShape(false);
      b.setVelocityX(G.approach(b.velocity.x, 0, 2000 * dt));
      this.aiming = false; this.sprinting = false; this.skating = false;
      this.angle = 0;
      this.setPose(onGround, 0);
      return;
    }
    // Sarılırken: kıpırdamaz, birbirine doğru eğilir
    if (this.hugging) {
      if (this.low && sc.canStand(this)) this.applyShape(false);
      b.setVelocityX(0);
      this.aiming = false; this.sprinting = false; this.skating = false;
      this.setFlipX(this.facing < 0);
      this.angle = this.facing * 6;
      this.setPose(onGround, 0);
      return;
    }

    // Çatıda / ateş başında oturuyorsa: hareket edince kalk
    if (this.sitting) {
      b.setVelocityX(0);
      if (c.left || c.right || c.upPressed) this.sitting = false;
      else { this.setPose(true, 0); return; }
    }
    // Darbe aldıysa kısa süre kontrol yok
    if (this.knock > 0) { this.knock -= dt; this.aiming = false; return; }

    const dir = (c.right ? 1 : 0) - (c.left ? 1 : 0);
    if (dir && !this.climbing) this.facing = dir;

    // ---------- Tırmanma ----------
    const zone = sc.climbZoneFor(this);
    if (!this.climbing && zone && c.up && this.regrab <= 0 && !this.low && !this.aiming) this.startClimb(zone);
    if (this.climbing && !zone) this.stopClimb();
    if (this.climbing) {
      const z = this.climbZone;
      if (c.up && b.top <= z.y + 6) {
        // tepeye ulaştı: üstüne tırmanıp çık
        this.stopClimb();
        b.setVelocityY(-480);
        this.mantle = 0.3;
        this.mantleDir = z.wallDir;
      } else if ((c.down && onGround) || dir === -z.wallDir) {
        this.stopClimb();
        if (dir === -z.wallDir) { b.setVelocity(dir * 160, -200); this.regrab = 0.3; }
      } else {
        b.setVelocity(0, (c.down ? 1 : 0) * T.climb - (c.up ? 1 : 0) * T.climb);
        this.facing = z.wallDir;
        this.setFlipX(this.facing < 0);
        this.setPose(false, 0);
        this.angle = Math.sin(sc.time.now * 0.02) * (b.velocity.y ? 6 : 0);
        return;
      }
    }

    // ---------- Yetenekler ----------
    if (this.isP1) {
      // Ok: K'ye bas = nişan al (↑/↓ ile açı), bırak = at
      if (c.attackPressed && this.cd <= 0) { this.aiming = true; this.aimAngle = this.aimAngle || 0; }
      if (this.aiming) {
        if (c.up) this.aimAngle -= 1.4 * dt;
        if (c.down) this.aimAngle += 1.4 * dt;
        this.aimAngle = Phaser.Math.Clamp(this.aimAngle, -1.2, 0.5);
        if (!c.attack) { sc.shootArrow(this, this.aimAngle); this.aiming = false; this.cd = 0.25; }
      }
      const gate = onGround ? sc.gateNear(this) : null;
      if (gate && c.special) { this.lifting = true; gate.liftReq = true; }
      else if (c.specialPressed && onGround) sc.tryThrowElif(this);
    } else {
      if (c.attackPressed && this.cd <= 0) { sc.stab(this); this.cd = 0.3; }
      if (c.specialPressed) sc.throwOrRecallSpear(this);
      // eğilme / kayma
      // partnerin yanındayken ↓ = sarılma (hızlı kaymıyorsa eğilmez)
      const wantLow = c.down && onGround && (!sc.inHugRange() || Math.abs(b.velocity.x) > 150 || this.low);
      if (wantLow && !this.low) this.applyShape(true);
      else if (!wantLow && this.low && sc.canStand(this)) this.applyShape(false);
    }
    if (c.downPressed && !this.aiming) sc.tryInteract(this);

    // ---------- Yatay hareket ----------
    let max, acc, dec;
    if (this.isP1) {
      this.sprinting = c.speed && !this.lifting;
      max = this.sprinting ? T.run : T.walk;
      acc = onGround ? (this.sprinting ? T.runAccel : T.accel) : T.airAccel;
      dec = onGround ? T.decel : T.airDecel;
      this.pushing = onGround && dir !== 0 && sc.tryPush(this, dir);
      if (this.pushing) max = 140;
    } else {
      this.skating = c.speed;
      if (this.low) { max = 110; acc = 500; dec = onGround ? 260 : 120; }
      else if (this.skating) { max = T.skate; acc = onGround ? T.skateAccel : T.airAccel; dec = onGround ? T.skateDecel : T.airDecel; }
      else { max = T.walk; acc = onGround ? T.accel : T.airAccel; dec = onGround ? T.decel : T.airDecel; }
    }
    // çamur: yavaşlatır (orman)
    const mud = onGround && sc.inMud && sc.inMud(this);
    if (mud) { max *= 0.42; acc *= 0.7; }
    if (!onGround) max = Math.min(max, this.airMax); // havada yeni hız kazanılmaz, sadece momentum korunur

    let vx = b.velocity.x;
    if (this.lifting) vx = 0;
    else if (this.aiming && onGround) vx = G.approach(vx, 0, 3000 * dt);
    else if (dir !== 0) {
      if (Math.sign(vx) === dir && Math.abs(vx) > max) vx = G.approach(vx, dir * max, dec * dt);
      else {
        const turning = vx !== 0 && Math.sign(vx) !== dir;
        const mult = turning ? (this.isElif && (this.skating || this.low) ? 2.5 : 1.6) : 1;
        vx = G.approach(vx, dir * max, acc * dt * mult);
      }
    } else vx = G.approach(vx, 0, dec * dt);
    if (this.mantle > 0) vx = this.mantleDir * 170;
    b.setVelocityX(vx);

    // ---------- Zıplama / parende ----------
    if (onGround) { this.coyote = 0.1; this.flipUsed = false; } else this.coyote -= dt;
    if (c.upPressed) this.jumpBuf = 0.13; else this.jumpBuf -= dt;
    if (this.jumpBuf > 0 && this.coyote > 0 && !this.low && !this.lifting && !this.aiming) {
      b.setVelocityY(-T.jump * (mud ? 0.72 : 1)); // çamurdan zıplamak zor
      this.coyote = 0; this.jumpBuf = 0; this.jumping = true;
      this.airMax = Math.max(T.walk, Math.abs(vx));
      G.sfx('jump');
    } else if (this.isElif && c.upPressed && this.coyote <= 0 && !this.flipUsed && !this.low) {
      this.doFlip();
    }
    if (this.jumping && !c.up && b.velocity.y < -260) b.setVelocityY(-260); // kısa basış = alçak zıplama
    if (b.velocity.y >= 0) this.jumping = false;

    // ---------- Görünüm ----------
    this.setFlipX(this.facing < 0);
    if (!this.flipping) {
      const moving = onGround && Math.abs(vx) > 40 && !this.low;
      const A = G.art[this.who];
      const legsMove = this.isP1 && this.sprinting ? A.sprintCycle : this.skating ? null : A.walkCycle;
      const wob = legsMove ? 2 : this.isElif && this.skating ? 3 : 6; // bacaklar oynuyorsa gövde az sallansın
      this.angle = moving ? Math.sin(sc.time.now * (this.sprinting ? 0.04 : 0.025)) * wob : 0;
      if (this.lifting) this.angle = Math.sin(sc.time.now * 0.05) * 3;
    }
    this.setPose(onGround, vx);
  }

  // Duruma göre poz seç: kendi çizimleriniz ya da geçici çizimler (G.art)
  setPose(onGround, vx) {
    const A = G.art[this.who];
    if (!A.idle || this.low) return;
    const t = this.scene.time.now;
    const two = (a, b, ms) => (a && b ? (Math.floor(t / ms) % 2 ? a : b) : a || b);
    const gear = this.isP1 ? this.sprinting : this.skating; // spike / paten takılı mı
    let k = null;
    if (this.downed) k = A.down;
    else if (this.hugging || this.sitting) k = A.hug;
    else if (this.climbing) k = A.climb;
    else if (!onGround) {
      // parende sırasında ayrı resim; ilk zıplamanın resmi yoksa adım/paten resmi kullanılır
      if (this.flipping && A.flip) k = A.flip;
      else k = A.jump || (gear ? A.skate1 || A.sprint1 : A.walk1);
    }
    else if (this.lifting || this.pushing) k = A.lift;
    else if (this.aiming) k = A.aim;
    else if (this.stabT > 0) k = A.stab;
    else if (Math.abs(vx) > 40) {
      // tek yürüme resmi varsa ikinci adım olarak duruş resmi kullanılır (bacaklar toplu)
      const cyc = (frames, ms) => frames[Math.floor(t / ms) % frames.length];
      const walk = A.walkCycle ? cyc(A.walkCycle, 100) : two(A.walk1, A.walk2 || (A.walk1 && A.idle), 140);
      if (this.isP1) k = gear ? (A.sprintCycle ? cyc(A.sprintCycle, 65) : two(A.sprint1, A.sprint2, 110)) : walk;
      else k = gear ? two(A.skate1, A.skate2, 220) : walk;
    }
    if (!k && gear) k = this.isP1 ? A.sprint1 : A.skate1; // dururken bile spike/paten görünsün
    k = k || A.idle;
    if (this.texture.key !== k) this.setTexture(k);
    // yığılma pozu çizilmediyse karakteri soluk göster
    if (this.downed && !A.down) this.setTint(0xa9a9bd); else this.clearTint();
  }

  doFlip() {
    const b = this.body;
    this.flipUsed = true; this.jumpBuf = 0; this.jumping = true; this.flipping = true;
    b.setVelocityY(-this.T.flip);
    b.setVelocityX(Phaser.Math.Clamp(b.velocity.x + this.facing * 120, -this.T.skate, this.T.skate));
    this.airMax = Math.max(this.airMax, Math.abs(b.velocity.x));
    G.sfx('flip');
    this.scene.tweens.add({
      targets: this, angle: 360 * this.facing, duration: 420,
      onComplete: () => { this.angle = 0; this.flipping = false; },
    });
  }
};
