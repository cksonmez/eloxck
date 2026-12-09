// Ana oyun sahnesi: haritayı kurar, iki oyuncuyu ve tüm etkileşimleri yönetir.
G.GameScene = class GameScene extends Phaser.Scene {
  constructor() { super('game'); }

  create(data) {
    const idx = data && data.level != null ? data.level : (G.levelIndex || 0);
    this.levelIndex = idx;
    const L = (this.L = G.prepLevel(G.LEVELS[idx]));
    this.physics.world.setBounds(0, 0, L.width, L.height);
    this.physics.world.setBoundsCollision(true, true, true, false);
    Object.assign(this, {
      score: 0, starsGot: 0, cloudsPopped: 0, finished: false, platesDone: {},
      triggers: {}, movers: [], gates: [], levers: [], plates: [], trampolines: [],
      stars: [], checkpoints: [], told: {}, spear: null, spearPlat: null,
      hugging: false, hugFx: null, benches: [], hurdles: [], runners: [], waters: [], ferries: [], gulls: [],
      mushrooms: [], mushGot: 0, mushTotal: 0, camp: null, cooking: false, ateMush: false, trip: null, tripZoom: 1,
    });

    this.solids = this.physics.add.staticGroup();
    this.oneways = this.physics.add.staticGroup();
    this.crackedGroup = this.physics.add.staticGroup();
    this.targets = this.physics.add.staticGroup();
    this.boxes = this.physics.add.group();
    this.enemies = this.physics.add.group({ allowGravity: false });
    this.arrows = this.physics.add.group();
    this.spears = this.physics.add.group({ allowGravity: false });

    this.buildLevel();

    this.p1 = new G.Player(this, L.spawn.x, L.spawn.y, 'p1');
    this.p2 = new G.Player(this, L.spawn.x + 60, L.spawn.y, 'p2');
    this.p1.placeFeet(L.spawn.x, L.spawn.y + 30);
    this.p2.placeFeet(L.spawn.x + 60, L.spawn.y + 30);
    this.p2.facing = -1;
    this.players = [this.p1, this.p2];
    this.controls = [new G.Controls(this, 'p1', 0), new G.Controls(this, 'p2', 1)];
    this.checkpoint = { x: L.spawn.x + 30, y: L.spawn.y + 30 };

    this.heldSpear = this.add.image(0, 0, 'spear').setDepth(21).setScale(0.7);
    this.aimGfx = this.add.graphics().setDepth(29);
    const hintStyle = { fontFamily: '"Trebuchet MS", sans-serif', fontSize: '14px', color: '#ffffff', stroke: '#2a1840', strokeThickness: 4 };
    this.hints = this.players.map(() => this.add.text(0, 0, '', hintStyle).setOrigin(0.5, 1).setDepth(30));

    this.setupColliders();

    const cam = this.cameras.main;
    cam.setBounds(0, 0, L.width, L.height);
    this.camPos = new Phaser.Math.Vector2(L.spawn.x + 30, L.spawn.y - 110);
    cam.setZoom(1.25 * G.RES); // G.RES: ekran çözünürlüğü (config.js)
    cam.centerOn(this.camPos.x, this.camPos.y);

    this.input.keyboard.on('keydown-BACKSPACE', () => {
      this.players.forEach((p) => this.respawnPlayer(p, false));
      this.toast('Kontrol noktasına dönüldü');
    });
    window.G.scene = this; // tarayıcı konsolundan test için
  }

  // ------------------------------------------------------------------ HARİTA
  buildLevel() {
    const L = this.L;
    const addRect = (group, x, y, w, h, tex, depth = 5) => {
      const ts = this.add.tileSprite(x, y, w, h, tex).setOrigin(0).setDepth(depth);
      group.add(ts);
      ts.isSolid = true;
      return ts;
    };
    if (!this.textures.exists('shade')) {
      const t = this.textures.createCanvas('shade', 4, 128);
      const ctx = t.getContext();
      const grd = ctx.createLinearGradient(0, 0, 0, 128);
      grd.addColorStop(0, 'rgba(40,20,8,0)');
      grd.addColorStop(1, 'rgba(40,20,8,0.55)');
      ctx.fillStyle = grd; ctx.fillRect(0, 0, 4, 128); t.refresh();
    }
    const th = L.theme;
    for (const [x, y, w, h, style] of L.ground) {
      const [body, top, shade] = G.GROUND_STYLES[style || th.ground] || G.GROUND_STYLES.grass;
      addRect(this.solids, x, y, w, h, body);
      if (shade) this.add.image(x, y + 8, 'shade').setOrigin(0).setDisplaySize(w, Math.min(h - 8, 240)).setDepth(5.5);
      this.add.tileSprite(x, y - 5, w, 14, top).setOrigin(0).setDepth(6);
      if ((style || th.ground) === 'pier') { // iskele direkleri suya iner
        for (let px = x + 14; px < x + w - 8; px += 60) this.add.tileSprite(px, y + h, 10, 160, 'post').setOrigin(0).setDepth(4);
      }
    }
    this.addDecor();
    for (const r of L.stone) addRect(this.solids, r[0], r[1], r[2], r[3], th.stone);
    for (const r of L.cracked) addRect(this.crackedGroup, r[0], r[1], r[2], r[3], 'cracked');
    for (const [x, y, w] of L.oneway) {
      const ts = this.add.tileSprite(x, y, w, 14, th.plank).setOrigin(0).setDepth(5);
      this.oneways.add(ts);
      this.makeOneWay(ts.body);
    }

    this.climbZones = L.ivy.map((z) => Object.assign({}, z));
    for (const z of this.climbZones) {
      const vx = z.wallDir > 0 ? z.x + z.w - 12 : z.x - 8;
      z.img = this.add.tileSprite(vx, z.y, 20, z.h, 'ivy').setOrigin(0).setDepth(7);
      // id'li sarmaşık başta yok: kol çekilince yukarıdan aşağı uzar (game_puzzles.js)
      if (z.id) { z.active = false; z.img.setScale(1, 0); this.triggers[z.id] = { kind: 'ivy', obj: z }; }
    }

    for (const [x, y] of L.boxes) {
      const b = this.boxes.create(x, y, 'crate');
      b.body.pushable = false;
      b.setDragX(4000).setCollideWorldBounds(true).setDepth(8);
      b.home = { x, y };
      b.isSolid = true;
    }

    const addMover = (d, tex) => {
      const ts = this.add.tileSprite(d.x, d.y, d.w, d.h, tex).setOrigin(0).setDepth(4);
      this.physics.add.existing(ts);
      ts.body.setAllowGravity(false).setImmovable(true);
      ts.body.moves = false;
      ts.isSolid = true;
      ts.gh = d.h;
      ts.closedTop = d.y;
      this.movers.push(ts);
      return ts;
    };
    for (const g of L.gates) {
      const ts = addMover(g, 'gate');
      Object.assign(ts, { maxLift: g.maxLift, lift: 0, locked: false, liftReq: false });
      this.gates.push(ts);
      this.triggers[g.id] = { kind: 'gate', obj: ts };
    }
    for (const d of L.doors) this.triggers[d.id] = { kind: 'door', obj: addMover(d, 'door') };
    for (const br of L.bridges) this.triggers[br.id] = { kind: 'bridge', obj: br };

    for (const lv of L.levers) {
      const img = this.add.image(lv.x, lv.y, 'lever').setOrigin(0.5, 1).setDepth(6);
      this.levers.push({ x: lv.x, y: lv.y, target: lv.target, on: false, img });
    }
    for (const t of L.targets) {
      const gy = this.groundBelow(t.x, t.y);
      this.add.tileSprite(t.x - 4, t.y + 18, 8, gy - t.y - 18, 'post').setOrigin(0).setDepth(5);
      const ti = this.targets.create(t.x, t.y, 'target').setDepth(6);
      ti.link = t.link || null;
    }
    for (const pl of L.plates) {
      this.plates.push({
        x: pl.x, y: pl.y, opens: pl.opens || L.platesOpen, hold: !!pl.hold, timer: pl.timer || 0, any: !!pl.any, was: false,
        img: this.add.image(pl.x, pl.y + 2, 'plate').setOrigin(0.5, 1).setDepth(6),
      });
    }
    for (const [x, y] of L.trampolines) {
      this.trampolines.push({ x, y, img: this.add.image(x, y + 2, th.trampoline).setOrigin(0.5, 1).setDepth(6) });
    }
    // kavga bulutları: sayısı seçilen zorluğa göre (levels/common.js → G.difficulty)
    for (const [x, y] of G.difficulty.clouds(L)) {
      const e = this.enemies.create(x, y, 'cloudEnemy').setDepth(15);
      e.body.setAllowGravity(false);
      e.body.setSize(44, 30).setOffset(6, 6);
      Object.assign(e, { hp: 2, home: { x, y }, seed: Math.random() * 10, knockT: 0, hurtT: 0 });
    }
    for (const s of L.stars) {
      const img = this.add.image(s.x, s.y, 'star').setDepth(12);
      this.tweens.add({ targets: img, y: s.y - 8, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tweens.add({ targets: img, angle: 15, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.stars.push({ x: s.x, y: s.y, text: s.text, photo: s.photo, img, got: false });
    }
    for (const [x, y] of L.checkpoints) {
      this.checkpoints.push({ x, y, img: this.add.image(x, y + 2, 'flag').setOrigin(0.15, 1).setDepth(4) });
    }
    // Dinlenme yerleri: haritanın başında kiremit çatılı kulübe (roof: true), diğerleri bank.
    // İkiniz birden oturunca canlar dolar.
    for (const b of L.benches) {
      if (!b.roof) {
        this.benches.push({ x: b.x, y: b.y, kind: 'bench', img: this.add.image(b.x, b.y + 2, 'bench').setOrigin(0.5, 1).setDepth(4) });
        continue;
      }
      const img = this.add.image(b.x, b.y + 2, 'roofHut').setOrigin(0.5, 1).setDepth(4);
      const roofY = b.y + 2 - img.height + 6;
      const z = this.add.zone(b.x, roofY + 5, 150, 10);
      this.oneways.add(z);
      this.makeOneWay(z.body);
      this.benches.push({ x: b.x, y: roofY, kind: 'roof', img });
    }
    for (const s of L.signs) {
      this.add.image(s.x, s.y + 2, 'sign').setOrigin(0.5, 1).setDepth(3);
      this.add.text(s.x, s.y - 62, s.text, {
        fontFamily: '"Trebuchet MS", sans-serif', fontSize: '15px', color: '#3b2414', align: 'center', fontStyle: 'bold',
      }).setOrigin(0.5).setDepth(3);
    }
    const f = L.finish;
    this.finishHeart = this.add.image(f.x, f.y, 'bigheart').setDepth(6);
    this.tweens.add({ targets: this.finishHeart, scale: 1.15, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.add.particles(f.x, f.y, 'heart', {
      speedY: { min: -40, max: -80 }, speedX: { min: -30, max: 30 }, lifespan: 1800, frequency: 350,
      scale: { start: 0.8, end: 0 }, alpha: { start: 0.8, end: 0 },
    }).setDepth(5);
    this.buildMapExtras(); // game_maps.js
    this.buildPuzzles(); // game_puzzles.js
    this.buildBday(); // game_bday.js (doğum günü haritası)
  }

  // Ağaç, çalı, çiçek, taş, fener…: sadece görsel (her açılışta aynı yerlerde), zemin türüne göre
  addDecor() {
    const L = this.L;
    const rnd = new Phaser.Math.RandomDataGenerator(['eloxck', L.id]);
    const blocked = (x) => L.stone.some(([sx, sy, sw, sh]) => x > sx - 30 && x < sx + sw + 30 && sy + sh >= 1000) ||
      L.mud.some(([mx, my, mw]) => x > mx - 20 && x < mx + mw + 20);
    for (const [gx, gy, gw, gh, st] of L.ground) {
      const style = st || L.theme.ground;
      if (!['grass', 'forest', 'cobble'].includes(style)) continue;
      let x = gx + 50;
      while (x < gx + gw - 30) {
        const r = rnd.frac();
        if (!blocked(x)) {
          if (style === 'grass') {
            if (gw > 700 && r < 0.16) this.add.image(x, gy + 4, 'tree').setOrigin(0.5, 1).setDepth(1).setScale(rnd.realInRange(0.8, 1.2)).setFlipX(rnd.frac() < 0.5);
            else if (r < 0.4) this.add.image(x, gy + 3, 'bush').setOrigin(0.5, 1).setDepth(2).setScale(rnd.realInRange(0.7, 1.1));
            else if (r < 0.72) this.add.image(x, gy + 1, rnd.pick(['flowerA', 'flowerB', 'flowerC'])).setOrigin(0.5, 1).setDepth(6.5);
            else if (r < 0.85) this.add.image(x, gy + 3, 'rock').setOrigin(0.5, 1).setDepth(6.5).setScale(rnd.realInRange(0.7, 1.2));
            else this.add.image(x, gy + 1, 'tuft').setOrigin(0.5, 1).setDepth(6.5);
          } else if (style === 'forest') {
            if (r < 0.22) this.add.image(x, gy + 4, 'pine').setOrigin(0.5, 1).setDepth(1).setScale(rnd.realInRange(0.9, 1.5)).setTint(0xb9c7bd);
            else if (r < 0.32 && gw > 700) this.add.image(x, gy + 4, 'tree').setOrigin(0.5, 1).setDepth(1.1).setScale(rnd.realInRange(0.8, 1.2)).setTint(0x9fb59a);
            else if (r < 0.5) this.add.image(x, gy + 3, 'bush').setOrigin(0.5, 1).setDepth(2).setScale(rnd.realInRange(0.7, 1.1)).setTint(0x8fae8a);
            else if (r < 0.76) this.add.image(x, gy + 2, 'fern').setOrigin(0.5, 1).setDepth(6.5).setScale(rnd.realInRange(0.8, 1.2));
            else if (r < 0.88) this.add.image(x, gy + 3, 'rock').setOrigin(0.5, 1).setDepth(6.5).setScale(rnd.realInRange(0.7, 1.2));
            else this.add.image(x, gy + 1, 'tuft').setOrigin(0.5, 1).setDepth(6.5).setTint(0x8fb08a);
          } else if (style === 'cobble') {
            this.add.image(x, gy + 2, 'lamp').setOrigin(0.5, 1).setDepth(2);
          }
        }
        x += style === 'cobble' ? rnd.between(300, 460) : rnd.between(45, 130);
      }
    }
  }

  groundBelow(x, y) {
    let best = this.L.height;
    for (const [gx, gy, gw] of this.L.ground) if (x >= gx && x <= gx + gw && gy >= y && gy < best) best = gy;
    return best;
  }

  makeOneWay(body) {
    body.checkCollision.down = false;
    body.checkCollision.left = false;
    body.checkCollision.right = false;
  }

  setupColliders() {
    const P = this.players;
    const ph = this.physics.add;
    ph.collider(P, this.solids);
    ph.collider(P, this.oneways);
    ph.collider(P, this.movers);
    ph.collider(P, this.boxes);
    ph.collider(P, this.crackedGroup, null, (p, w) => this.crackCheck(p, w));
    ph.collider(this.boxes, [this.solids, this.crackedGroup, this.oneways]);
    ph.collider(this.boxes, this.movers);
    ph.collider(this.arrows, [this.solids, this.crackedGroup, this.boxes], (a) => this.stickArrow(a));
    ph.collider(this.arrows, this.movers, (a) => this.stickArrow(a));
    ph.overlap(this.arrows, this.targets, (a, t) => this.hitTarget(a, t));
    ph.overlap(this.arrows, this.enemies, (a, e) => {
      if (a.stuck) return;
      const dir = Math.sign(a.body.velocity.x) || 1;
      this.killArrow(a);
      this.damageEnemy(e, 1, dir);
    });
    ph.collider(this.spears, this.solids, (s, w) => this.spearHitWall(s, w));
    ph.collider(this.spears, [this.crackedGroup, this.boxes], (s) => this.dropSpear(s));
    ph.collider(this.spears, this.movers, (s) => this.dropSpear(s));
    ph.overlap(this.spears, this.enemies, (s, e) => this.spearHitsEnemy(s, e));
    ph.overlap(P, this.enemies, (p, e) => this.hurtPlayer(p, e));
  }

  // ------------------------------------------------------------------ DÖNGÜ
  update(time, delta) {
    const dt = Math.min(delta, 50) / 1000;
    const c1 = this.controls[0].poll();
    const c2 = this.controls[1].poll();
    this.ctl = [c1, c2];
    this.p1.update(c1, dt);
    this.p2.update(c2, dt);
    this.updateHug(dt);
    this.updateBoxes();
    this.updateGates(dt);
    this.updateSpear(dt);
    this.updateArrows(time);
    this.updateEnemies(dt, time);
    this.updateTrampolines();
    this.updatePlates();
    this.updateMapExtras(dt, time); // game_maps.js
    this.updatePuzzles(dt); // game_puzzles.js
    this.updateBday(dt); // game_bday.js
    this.updatePickups();
    this.updateRespawn();
    this.updateFinish();
    this.tether();
    this.updateCamera();
    this.syncVisuals();
    this.updateHints();
  }

  // ------------------------------------------------------------------ YARDIMCILAR
  toast(msg, dur) { this.game.events.emit('toast', msg, dur); }
  tellOnce(key, msg, dur) { if (!this.told[key]) { this.told[key] = true; this.toast(msg, dur); } }

  floatText(x, y, str, color = '#ffffff') {
    const t = this.add.text(x, y, str, {
      fontFamily: '"Trebuchet MS", sans-serif', fontSize: '18px', color, stroke: '#2a1840', strokeThickness: 4, fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(40);
    this.tweens.add({ targets: t, y: y - 45, alpha: 0, duration: 1100, ease: 'Cubic.out', onComplete: () => t.destroy() });
  }

  burst(x, y, tex, count, opts = {}) {
    const em = this.add.particles(x, y, tex, Object.assign({
      speed: { min: 60, max: 220 }, lifespan: 900, scale: { start: 1, end: 0 }, gravityY: 300, emitting: false,
    }, opts)).setDepth(35);
    em.explode(count);
    this.time.delayedCall(2500, () => em.destroy());
  }

  climbZoneFor(p) {
    const b = p.body;
    const cx = b.x + b.width / 2;
    for (const z of this.climbZones) {
      if (z.active === false) continue;
      if (cx >= z.x && cx <= z.x + z.w && b.bottom > z.y && b.top < z.y + z.h) return z;
    }
    return null;
  }

  canStand(p) {
    const b = p.body;
    const S = G.SHAPES[p.who].stand;
    const top = b.bottom - S.h;
    const h = b.top - top;
    if (h <= 0) return true;
    const hits = this.physics.overlapRect(b.x + 1, top, b.width - 2, h, true, true);
    return !hits.some((hb) => hb.gameObject && hb.gameObject.isSolid && hb.gameObject !== p);
  }

  // ------------------------------------------------------------------ SEN: GÜÇ
  tryPush(p, dir) {
    const pb = p.body;
    for (const box of this.boxes.getChildren()) {
      const bb = box.body;
      if (pb.bottom <= bb.top + 6 || pb.top >= bb.bottom - 2) continue;
      const gap = dir > 0 ? bb.left - pb.right : pb.left - bb.right;
      if (gap > -4 && gap < 6) {
        bb.setVelocityX(dir * 140);
        box.pushed = true;
        this.tellOnce('push', 'Ağır kasayı sadece sen itebilirsin 💪');
        return true;
      }
    }
    return false;
  }

  updateBoxes() {
    for (const b of this.boxes.getChildren()) {
      b.setDragX(b.pushed ? 0 : 4000);
      b.pushed = false;
      if (b.y > this.L.height) b.body.reset(b.home.x, b.home.y);
    }
  }

  gateNear(p) {
    const pb = p.body;
    for (const g of this.gates) {
      if (g.locked) continue;
      const gl = g.x, gr = g.x + g.width;
      const horiz = pb.right <= gl ? gl - pb.right : pb.left >= gr ? pb.left - gr : 0;
      if (horiz < 30 && pb.bottom > g.closedTop && pb.top < g.closedTop + g.gh) return g;
    }
    return null;
  }

  updateGates(dt) {
    for (const g of this.gates) {
      if (g.locked) g.lift = Math.min(g.gh - 4, g.lift + 220 * dt);
      else if (g.liftReq) {
        g.lift = Math.min(g.maxLift, g.lift + 170 * dt);
        this.tellOnce('gate', 'Kapıyı tutuyorsun! Elif altından geçebilir 🚪');
      } else {
        const nl = Math.max(0, g.lift - 360 * dt);
        if (!this.somethingUnderGate(g, nl)) g.lift = nl;
      }
      g.liftReq = false;
      g.y = g.closedTop - g.lift;
    }
  }

  somethingUnderGate(g, nl) {
    const newBottom = g.closedTop + g.gh - nl;
    const bodies = this.players.map((p) => p.body).concat(this.boxes.getChildren().map((b) => b.body));
    return bodies.some((b) => b.right > g.x && b.left < g.x + g.width && b.top < newBottom && b.bottom > g.closedTop - 100);
  }

  tryThrowElif(p1) {
    const e = this.p2;
    if (e.climbing || e.sitting || e.knock > 0 || e.downed || e.hugging || p1.hugging) return;
    if (Math.abs(e.x - p1.x) < 60 && Math.abs(e.body.bottom - p1.body.bottom) < 24) {
      if (e.low) { if (!this.canStand(e)) return; e.applyShape(false); }
      e.body.setVelocity(p1.facing * 80, -1050);
      Object.assign(e, { airMax: e.T.walk, flipUsed: false, coyote: 0, jumping: false, jumpBuf: 0 });
      G.sfx('bounce');
      this.floatText(e.x, e.y - 40, 'Hop! 💫', '#ffd166');
      this.burst(e.x, e.body.bottom, 'dot', 10, { tint: 0xffd166, scale: { start: 0.6, end: 0 } });
      this.tellOnce('throw', 'Elif havada! Tepedeyken W ile parende atabilir 🤸‍♀️');
    }
  }

  crackCheck(p, w) {
    if (w.broken) return false;
    const vx = p.body.velocity.x;
    if (p.isP1 && p.sprinting && Math.abs(vx) > 300) {
      const dirOk = (vx > 0 && p.x < w.x) || (vx < 0 && p.x > w.x + w.width);
      if (dirOk) { this.breakWall(w); return false; }
    }
    return true;
  }

  breakWall(w) {
    w.broken = true;
    w.body.enable = false;
    w.setVisible(false);
    this.burst(w.x + w.width / 2, w.y + w.height / 2, 'dot', 30, {
      tint: 0xa58a6b, gravityY: 900, speed: { min: 120, max: 380 }, scale: { start: 1.2, end: 0.3 },
    });
    this.cameras.main.shake(180, 0.006);
    G.sfx('break');
    this.tellOnce('crack', "Spike'larla koşup duvarı yıktın! 💥");
    this.time.delayedCall(50, () => this.crackedGroup.remove(w, true, true));
  }

  // ------------------------------------------------------------------ SEN: OK
  shootArrow(p, ang) {
    const a = this.arrows.create(p.x + p.facing * 16, p.y - 6, 'arrow');
    a.setDepth(18);
    a.body.setAllowGravity(true);
    a.body.setGravityY(G.ARROW.gravity - G.GRAVITY);
    const sp = G.ARROW.speed;
    a.setVelocity(Math.cos(ang) * sp * p.facing, Math.sin(ang) * sp);
    a.born = this.time.now;
    a.stuck = false;
    G.sfx('arrow');
  }

  stickArrow(a) {
    if (a.stuck) return;
    a.stuck = true;
    a.body.stop();
    a.body.enable = false;
    this.tweens.add({ targets: a, alpha: 0, delay: 1500, duration: 400, onComplete: () => a.destroy() });
  }

  updateArrows(time) {
    for (const a of this.arrows.getChildren().slice()) {
      if (a.stuck) continue;
      a.rotation = Math.atan2(a.body.velocity.y, a.body.velocity.x);
      if (time - a.born > 3000 || a.y > this.L.height) a.destroy();
    }
  }

  killArrow(a) {
    a.stuck = true;
    a.body.enable = false;
    a.setVisible(false);
    this.time.delayedCall(0, () => a.destroy());
  }

  hitTarget(a, t) {
    if (a.stuck) return;
    this.killArrow(a);
    this.scoreTarget(t);
  }

  scoreTarget(t) {
    if (t.link) {
      if (t.done) return;
      t.done = true;
      t.setTexture('target_hit');
      G.sfx('star');
      this.trigger(t.link);
      return;
    }
    if (t.cool && this.time.now < t.cool) return;
    t.cool = this.time.now + 400;
    this.score++;
    this.game.events.emit('score', this.score);
    this.floatText(t.x, t.y - 30, '+1 🎯', '#ffd166');
    this.tweens.add({ targets: t, angle: 360, duration: 400, onComplete: () => (t.angle = 0) });
    G.sfx('hit');
  }

  // ------------------------------------------------------------------ ELİF: MIZRAK
  stab(e) {
    if (!e.spearInHand) { this.recallSpear(); return; }
    e.stabT = 0.15;
    G.sfx('throw');
    const rect = new Phaser.Geom.Rectangle(e.x + e.facing * 34 - 30, e.y - 18, 60, 30);
    for (const en of this.enemies.getChildren()) {
      if (en.active && Phaser.Geom.Rectangle.Overlaps(rect, en.getBounds())) this.damageEnemy(en, 2, e.facing);
    }
    for (const lv of this.levers) {
      if (!lv.on && Phaser.Geom.Rectangle.Overlaps(rect, lv.img.getBounds())) this.pullLever(lv, e);
    }
    for (const t of this.targets.getChildren()) {
      if (Phaser.Geom.Rectangle.Overlaps(rect, t.getBounds())) this.scoreTarget(t);
    }
    for (const g of this.gulls) if (g.state !== 'flee' && Phaser.Geom.Rectangle.Contains(rect, g.x, g.y)) this.scareGull(g);
    for (const r of this.runners) {
      if (r.on && !r.down && Phaser.Geom.Rectangle.Overlaps(rect, new Phaser.Geom.Rectangle(r.x - 12, r.img.y - 66, 24, 66))) this.knockRunner(r, e.facing);
    }
  }

  throwOrRecallSpear(e) {
    if (!e.spearInHand) { this.recallSpear(); return; }
    if (e.climbing) return;
    const s = this.spears.create(e.x + e.facing * 18, e.y - 6, 'spear');
    s.setDepth(18).setFlipX(e.facing < 0);
    s.body.setAllowGravity(false);
    s.body.setSize(40, 7).setOffset(e.facing > 0 ? 24 : 0, 0);
    s.setVelocityX(950 * e.facing);
    Object.assign(s, { dir: e.facing, startX: s.x, state: 'fly', hitSet: new Set() });
    e.spearInHand = false;
    this.spear = s;
    G.sfx('throw');
  }

  spearHitWall(s, w) {
    if (s.state !== 'fly') return;
    const wb = w.body;
    if (s.y < wb.top + 3 || s.y > wb.bottom - 3) { this.dropSpear(s); return; }
    const wallX = s.dir > 0 ? wb.left : wb.right;
    s.state = 'stuck';
    s.body.stop();
    s.body.enable = false;
    s.x = s.dir > 0 ? wallX - 32 + 12 : wallX + 32 - 12;
    s.wallX = wallX;
    G.sfx('thunk');
    this.cameras.main.shake(60, 0.002);
    this.tellOnce('spear', 'Mızrak duvara saplandı — üstüne basabilirsiniz! (G ile geri çağır)', 4000);
  }

  dropSpear(s) {
    if (s.state !== 'fly') return;
    s.state = 'drop';
    s.body.setAllowGravity(true);
    s.setVelocity(-s.dir * 120, -200);
    s.dropUntil = this.time.now + 900;
    G.sfx('thunk');
  }

  updateSpear(dt) {
    const s = this.spear;
    if (!s) return;
    if (s.state === 'fly' && Math.abs(s.x - s.startX) > 650) this.dropSpear(s);
    if (s.state === 'drop') {
      s.rotation += 10 * dt * s.dir;
      if (this.time.now > s.dropUntil || s.y > this.L.height) this.recallSpear();
    }
    if (s.state === 'stuck' && !this.spearPlat) {
      const pw = 46;
      const cx = s.dir > 0 ? s.wallX - pw / 2 : s.wallX + pw / 2;
      const z = this.add.zone(cx, s.y - 1, pw, 8);
      this.oneways.add(z);
      this.makeOneWay(z.body);
      this.spearPlat = z;
    }
  }

  recallSpear() {
    if (this.spear) { this.spear.destroy(); this.spear = null; }
    if (this.spearPlat) { this.oneways.remove(this.spearPlat, true, true); this.spearPlat = null; }
    if (!this.p2.spearInHand) {
      this.p2.spearInHand = true;
      G.sfx('pop');
      this.burst(this.p2.x, this.p2.y, 'dot', 8, { tint: 0xff8fb1, gravityY: 0, scale: { start: 0.5, end: 0 } });
    }
  }

  spearHitsEnemy(s, e) {
    if (s.state !== 'fly' || s.hitSet.has(e)) return;
    s.hitSet.add(e);
    this.damageEnemy(e, 2, s.dir);
  }

  // ------------------------------------------------------------------ KAVGA BULUTLARI
  damageEnemy(e, n, dir) {
    if (!e.active || this.time.now < e.hurtT) return;
    e.hp -= n;
    e.hurtT = this.time.now + 150;
    e.setTintFill(0xffffff);
    this.time.delayedCall(90, () => e.clearTint());
    e.body.setVelocity(dir * 220, -80);
    e.knockT = 0.25;
    G.sfx('hit');
    if (e.hp <= 0) this.popEnemy(e);
  }

  popEnemy(e) {
    this.burst(e.x, e.y, 'heart', 14, { gravityY: -60, speed: { min: 40, max: 160 } });
    G.sfx('pop');
    e.disableBody(true, true);
    this.cloudsPopped++;
    this.tellOnce('cloud', 'Bir kavga bulutunu dağıttınız! ☁️ → 💖');
    this.time.delayedCall(25000, () => {
      e.enableBody(true, e.home.x, e.home.y, true, true);
      e.body.setAllowGravity(false);
      e.hp = 2;
      e.setAlpha(0);
      this.tweens.add({ targets: e, alpha: 1, duration: 800 });
    });
  }

  updateEnemies(dt, time) {
    for (const e of this.enemies.getChildren()) {
      if (!e.active) continue;
      if (e.knockT > 0) { e.knockT -= dt; continue; }
      let best = null, bd = 430;
      for (const p of this.players) {
        if (p.downed) continue;
        const d = Phaser.Math.Distance.Between(e.x, e.y, p.x, p.y);
        if (d < bd) { bd = d; best = p; }
      }
      const tx = best ? best.x : e.home.x;
      const ty = best ? best.y - 10 : e.home.y;
      const dist = Phaser.Math.Distance.Between(e.x, e.y, tx, ty);
      let sp = best ? 75 : dist > 8 ? 50 : 0;
      let ang = Math.atan2(ty - e.y, tx - e.x);
      if (best && best.hugging && bd < 380) { ang += Math.PI; sp = 110; } // sarılanlardan kavga bulutları kaçar
      e.body.setVelocity(Math.cos(ang) * sp, Math.sin(ang) * sp + Math.sin(time / 300 + e.seed) * 35);
    }
  }

  hurtPlayer(p, e) {
    if (p.invuln > 0 || !e.active || e.knockT > 0 || p.downed || p.hugging) return;
    const dir = Math.sign(p.x - e.x) || 1;
    if (p.climbing) p.stopClimb();
    if (p.low && this.canStand(p)) p.applyShape(false);
    Object.assign(p, { knock: 0.35, invuln: 1.3, sitting: false });
    p.body.setVelocity(dir * 320, -380);
    e.body.setVelocity(-dir * 150, 0);
    e.knockT = 0.4;
    G.sfx('hurt');
    this.floatText(p.x, p.y - 40, 'Ay! 💔', '#ff8fb1');
    this.loseHeart(p);
  }

  // ------------------------------------------------------------------ CAN & SARILMA
  loseHeart(p) {
    p.hp = Math.max(0, p.hp - 1);
    if (p.hp === 1) this.tellOnce('lowhp', `Can azaldı (${p.displayName})! Yan yana durup ikiniz de S / ↓ basılı tutun: sarılınca can dolar 🤗`, 5000);
    if (p.hp > 0) return;
    p.downed = true;
    p.knock = 0;
    p.sitting = false;
    const other = p === this.p1 ? this.p2 : this.p1;
    if (other.downed) {
      // ikiniz de yığıldınız: kontrol noktasında birlikte yeniden başla
      this.time.delayedCall(900, () => {
        this.players.forEach((q) => { q.downed = false; q.hp = 3; this.respawnPlayer(q, false); });
        this.toast('İkiniz de yoruldunuz… kontrol noktasında yeniden başlıyorsunuz 💞', 4000);
      });
    } else {
      this.toast(`${p.displayName} yere yığıldı 💔  ${other.displayName}, yanına git ve sarıl! (ikiniz de S / ↓)`, 4500);
    }
  }

  inHugRange() {
    const a = this.p1, b = this.p2;
    return Math.abs(a.x - b.x) < 58 && Math.abs(a.body.bottom - b.body.bottom) < 24 && !a.climbing && !b.climbing;
  }

  updateHug(dt) {
    const a = this.p1, b = this.p2;
    const wants = (p) => p.wantHug || p.downed;
    const ok = this.inHugRange() && wants(a) && wants(b) && !(a.downed && b.downed) &&
      (a.onGround || a.downed) && (b.onGround || b.downed);
    if (!ok) {
      if (this.hugging) {
        this.hugging = false;
        this.players.forEach((p) => { p.hugging = false; p.angle = 0; });
        if (this.hugFx) { this.hugFx.stop(); const fx = this.hugFx; this.time.delayedCall(1500, () => fx.destroy()); this.hugFx = null; }
      }
      return;
    }
    if (!this.hugging) {
      this.hugging = true;
      this.hugT = 0;
      G.sfx('star');
      this.hugFx = this.add.particles(0, 0, 'heart', {
        speedY: { min: -40, max: -90 }, speedX: { min: -25, max: 25 }, lifespan: 1400, frequency: 140,
        scale: { start: 1.1, end: 0 }, alpha: { start: 1, end: 0 },
      }).setDepth(35);
      this.tellOnce('hug', 'Sarılıyorsunuz 🤗 Bekledikçe kalpleriniz dolar', 3500);
    }
    const left = a.x <= b.x ? a : b, right = left === a ? b : a;
    left.facing = 1; right.facing = -1;
    const mid = (a.x + b.x) / 2;
    for (const [p, side] of [[left, -1], [right, 1]]) {
      p.hugging = !p.downed;
      p.body.setVelocityX(0);
      p.x = Phaser.Math.Linear(p.x, mid + side * 13, 0.25);
    }
    this.hugFx.setPosition(mid, Math.min(a.body.top, b.body.top) - 4);
    this.hugT += dt;
    if (this.hugT >= G.HEALTH.hugEvery) {
      this.hugT = 0;
      for (const p of this.players) {
        if (p.hp < G.HEALTH.max) {
          p.hp++;
          this.floatText(p.x, p.body.top - 10, '+❤', '#ff8fb1');
          G.sfx('pop');
        }
        if (p.downed && p.hp >= G.HEALTH.reviveAt) {
          p.downed = false;
          p.invuln = 1.5;
          this.toast(`${p.displayName} kendine geldi 💖`);
        }
      }
    }
  }

  // ------------------------------------------------------------------ ETKİLEŞİM
  tryInteract(p) {
    for (const lv of this.levers) {
      if (!lv.on && Math.abs(p.x - lv.x) < 34 && Math.abs(p.body.bottom - lv.y) < 30) { this.pullLever(lv, p); return; }
    }
    if (this.L.bday && this.bdayInteract(p)) return; // soru kapısı
    const bench = this.benchNear(p);
    if (!bench) return;
    if (this.benchNear(this.p1) === bench && this.benchNear(this.p2) === bench) this.sitTogether(bench);
    else this.floatText(p.x, p.y - 40, p.isP1 ? 'Elif gelsin 💕' : `${G.NAMES.p1} gelsin 💕`, '#ffd1e0');
  }

  benchNear(q) {
    return this.benches.find((b) => Math.abs(q.x - b.x) < (b.kind === 'camp' ? 110 : 70) && Math.abs(q.body.bottom - b.y) < 20) || null;
  }

  pullLever(lv, p) {
    lv.on = true;
    lv.img.setTexture('lever_on');
    G.sfx('click');
    this.toast(`${p.displayName} kolu çekti!`);
    this.trigger(lv.target);
  }

  sitTogether(bench) {
    const bx = bench.x;
    const d = bench.kind === 'camp' ? 62 : 20;
    [[this.p1, bx - d, 1], [this.p2, bx + d, -1]].forEach(([p, x, f]) => {
      if (p.low) p.applyShape(false);
      p.stopClimb();
      p.body.reset(x, p.y);
      Object.assign(p, { sitting: true, facing: f, angle: 0 });
      p.setFlipX(f < 0);
    });
    const em = this.add.particles(bx, bench.y - 60, 'heart', {
      speedY: { min: -30, max: -70 }, speedX: { min: -20, max: 20 }, lifespan: 1600, frequency: 180,
      scale: { start: 1, end: 0 }, alpha: { start: 1, end: 0 },
    }).setDepth(35);
    this.time.delayedCall(3500, () => { em.stop(); this.time.delayedCall(2000, () => em.destroy()); });
    this.players.forEach((p) => { p.hp = G.HEALTH.max; });
    if (bench.kind === 'camp') { this.campSit(); return; }
    const lines = bench.kind === 'roof'
      ? ['Çatıda oturduk, canlar full ❤️', 'Çatıdan manzara bi harika 🌅', 'Manzara güzel, yanındaki daha güzel ✨']
      : ['Birlikte oturmak bile güzel 💕', 'Biraz soluklanalım 🌅', 'Manzara güzel, yanındaki daha güzel ✨'];
    this.toast(Phaser.Utils.Array.GetRandom(lines));
  }

  trigger(id) {
    const t = this.triggers[id];
    if (!t) return;
    if (t.kind === 'door') { t.obj.locked = true; this.openDoor(t.obj); } // kol / plaka: kapı hep açık kalır
    else if (t.kind === 'ivy') this.growIvy(t.obj);
    else if (t.kind === 'lift') t.obj.on = true;
    else if (t.kind === 'gate') { t.obj.locked = true; G.sfx('open'); this.toast('Ağır kapı açık kaldı! 🔓'); }
    else if (t.kind === 'bridge') this.extendBridge(t.obj);
  }

  openDoor(d, fast) {
    if (d.opened) return;
    d.opened = true;
    if (d.tw) d.tw.stop();
    G.sfx('open');
    if (!fast) this.cameras.main.shake(200, 0.004);
    d.tw = this.tweens.add({
      targets: d, y: d.closedTop - d.gh - 2, duration: fast ? 260 : 900, ease: 'Sine.inOut',
      onComplete: () => { if (d.opened) d.body.enable = false; },
    });
  }

  extendBridge(br) {
    if (br.done) return;
    br.done = true;
    const n = Math.ceil(br.w / 32);
    for (let i = 0; i < n; i++) {
      const img = this.add.image(br.x + br.w - 16 - i * 32, br.y + 7, 'plank').setDepth(5).setScale(1, 0).setAlpha(0);
      this.tweens.add({ targets: img, scaleY: 1, alpha: 1, delay: i * 45, duration: 160 });
    }
    this.time.delayedCall(n * 45 + 200, () => {
      const z = this.add.zone(br.x + br.w / 2, br.y + 7, br.w, 14);
      this.oneways.add(z);
      this.makeOneWay(z.body);
    });
    this.cameras.main.shake(300, 0.003);
    G.sfx('open');
    this.toast('Tam isabet! Köprü uzandı 🌉');
  }

  updateTrampolines() {
    for (const t of this.trampolines) {
      for (const p of this.players) {
        const b = p.body;
        if (p.climbing || p.sitting || b.velocity.y < 0) continue;
        if (Math.abs(p.x - t.x) < 36 && b.bottom >= t.y - 22 && b.bottom <= t.y + 4) {
          b.setVelocityY(-1100);
          Object.assign(p, { airMax: Math.max(p.T.walk, Math.abs(b.velocity.x)), flipUsed: false, jumping: false, coyote: 0 });
          this.tweens.add({ targets: t.img, scaleY: 0.6, duration: 80, yoyo: true });
          G.sfx('bounce');
        }
      }
    }
  }

  updatePlates() {
    if (!this.plates.length) return;
    const bodies = this.players.map((p) => p.body).concat(this.boxes.getChildren().map((b) => b.body));
    // plakalar açtıkları kapıya göre gruplanır; gruptaki hepsine aynı anda basılınca çalışır
    const groups = {};
    for (const pl of this.plates) {
      const pressed = bodies.some((b) => b.right > pl.x - 30 && b.left < pl.x + 30 && Math.abs(b.bottom - pl.y) < 8);
      if (pressed !== pl.was) { pl.img.setTexture(pressed ? 'plate_on' : 'plate'); if (pressed) G.sfx('click'); }
      pl.was = pressed;
      const g = groups[pl.opens] || (groups[pl.opens] = { all: true, some: false, hold: false, any: false, timer: 0, n: 0 });
      g.all = g.all && pressed;
      g.some = g.some || pressed;
      g.hold = g.hold || pl.hold;
      g.any = g.any || pl.any;            // any: gruptaki herhangi bir plaka yeter
      g.timer = Math.max(g.timer, pl.timer); // timer: bırakınca kapı bu kadar saniye daha açık
      g.n++;
    }
    for (const id of Object.keys(groups)) {
      const g = groups[id];
      const on = g.any ? g.some : g.all;
      if (g.timer) { this.timedTrigger(id, on, g.timer); continue; }
      if (g.hold) { this.holdTrigger(id, on); continue; }
      if (g.all && !this.platesDone[id]) {
        this.platesDone[id] = true;
        this.trigger(id);
        this.toast(g.n > 1 ? 'Birlikte bastınız — kapı açıldı! 💞' : 'Kapı açıldı!');
      }
    }
  }

  updatePickups() {
    for (const s of this.stars) {
      if (s.got) continue;
      if (this.players.some((p) => Phaser.Math.Distance.Between(p.x, p.y, s.x, s.y) < 36)) {
        s.got = true;
        this.starsGot++;
        this.tweens.killTweensOf(s.img);
        this.tweens.add({ targets: s.img, scale: 2.2, alpha: 0, duration: 400, onComplete: () => s.img.destroy() });
        this.burst(s.x, s.y, 'dot', 14, { tint: 0xffd166, gravityY: 0, scale: { start: 0.7, end: 0 } });
        G.sfx('star');
        this.game.events.emit('stars', this.starsGot, this.stars.length);
        // fotoğraflı anı: büyük kart (ui.js), yoksa sadece yazı
        if (s.photo && this.textures.exists('mem_' + s.photo)) this.game.events.emit('memory', s);
        else this.toast(s.text, 5000);
      }
    }
    for (const cp of this.checkpoints) {
      // kontrol noktası sadece ileri gider (geride kalan bayrağa dokununca geri sarmasın)
      if (cp === this.checkpoint || cp.x <= this.checkpoint.x) continue;
      if (this.players.some((p) => p.x > cp.x - 40 && p.x < cp.x + 220 && Math.abs(p.body.bottom - cp.y) < 60)) {
        if (!cp.reached) { cp.reached = true; cp.img.setTexture('flag_on'); G.sfx('click'); this.toast('Kontrol noktası ✔'); }
        this.checkpoint = cp;
      }
    }
  }

  respawnPlayer(p, announce = true, msg = null) {
    const cp = this.checkpoint;
    p.downed = false;
    if (p.hp <= 0) p.hp = 1; // yığılmışken dönen 0 canla ayağa kalkmasın
    p.respawn(cp.x + (p.isP1 ? -24 : 24), cp.y);
    if (p.isElif && this.spear && this.spear.state !== 'stuck') this.recallSpear();
    if (announce) {
      p.hp = Math.max(1, p.hp - 1);
      this.toast(msg || `${p.displayName} düştü 😅 Kontrol noktasına döndü (-1 ❤)`);
    }
  }

  updateRespawn() {
    for (const p of this.players) {
      if (p.y > this.L.height - 10) this.respawnPlayer(p);
      else if (this.waters.length && this.inWater(p)) this.drown(p);
    }
  }

  updateFinish() {
    if (this.finished) return;
    const f = this.finishHeart;
    // doğum günü haritası: pasta üflenip mektup kapanınca biter
    if (this.L.cake ? this.cakeDone : this.players.every((p) => Math.abs(p.x - f.x) < 130 && Math.abs(p.y - f.y) < 160)) {
      this.finished = true;
      G.progress.mark(this.L.id);
      G.jingle([523, 659, 784, 1047, 1319]);
      this.cameras.main.flash(500, 255, 190, 215);
      for (let i = 0; i < 4; i++) {
        this.time.delayedCall(i * 300, () => this.burst(f.x, f.y, 'heart', 24, { gravityY: 120, speed: { min: 100, max: 360 }, scale: { start: 1.6, end: 0 }, lifespan: 1600 }));
      }
      this.game.events.emit('finish', this.starsGot, this.stars.length);
    }
  }

  // ------------------------------------------------------------------ KAMERA
  tether() {
    const maxDX = G.W / 0.6 - 380;
    const d = this.p1.x - this.p2.x;
    const excess = Math.abs(d) - maxDX;
    if (excess <= 0) return;
    const s = Math.sign(d);
    const movers = [[this.p1, s], [this.p2, -s]].filter(([p, sg]) => p.body.velocity.x * sg > 0);
    for (const [p, sg] of movers) {
      p.body.setVelocityX(0);
      p.x -= (sg * excess) / movers.length;
    }
    this.tellOnce('tether', 'Birbirinizden çok uzaklaşmayın 😉');
  }

  updateCamera() {
    const cam = this.cameras.main;
    // Kameranın göstermesi gereken noktalar: iki oyuncu (+ nişan alırken okun gideceği yön)
    const pts = this.players.map((p) => [p.x, p.y]);
    if (this.p1.aiming) pts.push([this.p1.x + this.p1.facing * 820, this.p1.y - 160]);
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2 - 110;
    const dx = x1 - x0 + 480;
    const dy = y1 - y0 + 380;
    const z = Phaser.Math.Clamp(Math.min(G.W / dx, G.H / dy, 1.25), 0.6, 1.25);
    cam.setZoom(Phaser.Math.Linear(cam.zoom, z * (this.tripZoom || 1) * G.RES, 0.05));
    this.camPos.x = Phaser.Math.Linear(this.camPos.x, mx, 0.12);
    this.camPos.y = Phaser.Math.Linear(this.camPos.y, my, 0.12);
    cam.centerOn(this.camPos.x, this.camPos.y);
  }

  syncVisuals() {
    // Nişan çizgisi: okun gideceği yolu noktalarla gösterir
    const ag = this.aimGfx;
    ag.clear();
    const p = this.p1;
    if (p.aiming) {
      const sp = G.ARROW.speed;
      const vx = Math.cos(p.aimAngle) * sp * p.facing;
      const vy = Math.sin(p.aimAngle) * sp;
      const x0 = p.x + p.facing * 16, y0 = p.y - 6;
      for (let i = 1; i <= 14; i++) {
        const t = i * 0.06;
        ag.fillStyle(0xffffff, 1 - i / 16);
        ag.fillCircle(x0 + vx * t, y0 + vy * t + 0.5 * G.ARROW.gravity * t * t, 3);
      }
    }
    const e = this.p2;
    const hs = this.heldSpear;
    // Elif'in kendi çizimi varsa mızrak zaten resimde olabilir: sadece saplarken (stab pozu yoksa) göster
    // Elif'in çizimlerinde mızrak olmayacak; oyun kendisi çizer (saplama pozu varsa o an gizler)
    hs.setVisible(e.spearInHand && !e.low && !e.sitting && !e.downed && !e.hugging && !(e.stabT > 0 && G.art.p2.stab && G.art.p2.stab !== 'p2'));
    if (e.stabT > 0) {
      hs.setPosition(e.x + e.facing * 26, e.y - 2).setRotation(0).setFlipX(e.facing < 0);
    } else {
      hs.setPosition(e.x - e.facing * 10, e.y - 6).setFlipX(false).setRotation(e.facing > 0 ? -1.3 : -1.84);
    }
  }

  updateHints() {
    const near = this.inHugRange();
    const needHug = this.players.some((q) => q.hp < G.HEALTH.max || q.downed);
    this.players.forEach((p, i) => {
      let h = '';
      const dn = p.isP1 ? '↓' : 'S';
      if (this.hugging || p.sitting) h = '';
      else if (p.downed) h = 'sarılma bekliyor 💔';
      else if (this.levers.some((lv) => !lv.on && Math.abs(p.x - lv.x) < 34 && Math.abs(p.body.bottom - lv.y) < 30)) h = `${dn}: kolu çek`;
      else if (p.isP1 && p.onGround && this.gateNear(p)) h = 'L basılı tut: kaldır';
      else if (p.ride) h = `←/→ yön · ${dn}: bırak 🎈`;
      else if (this.L.bday && this.quizNear(p)) h = `${dn}: soruyu aç ❓ (ikiniz de burada)`;
      else if (this.benchNear(p) && !p.sitting) h = this.benchNear(p).kind === 'camp' ? `${dn}: ateş başına otur 🔥` : `${dn}: otur`;
      else if (near) {
        // yan yanayken tek bir ipucu (Çağrı'nın üstünde) göster, üst üste binmesin
        if (p.isP1) {
          const parts = [];
          if (p.onGround && !this.p2.climbing && !this.p2.downed) parts.push("L: Elif'i fırlat");
          if (needHug) parts.push('S + ↓ basılı: sarıl 🤗');
          h = parts.join('   ·   ');
        }
      }
      const t = this.hints[i];
      t.setText(h).setPosition(near && p.isP1 ? (this.p1.x + this.p2.x) / 2 : p.x, p.body.top - 8);
    });
  }

};
