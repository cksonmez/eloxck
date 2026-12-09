// DOĞUM GÜNÜ haritasının parçaları (game.js'teki oyun sahnesine eklenir). Yazılar: src/dogumgunu.js
//  candles      [x, y]                 toplanan mumlar (üstte 🕯️ x/22)
//  candleDoors  {id, n}                n mum toplanınca açılan kapı (kapı L.doors'ta)
//  balloons     {x, y, top}            binilen balon: zıplayıp ipine tutun, ←/→ yönlendir, S/↓ bırak; ok değerse patlar
//  balloonBoxes {x, y}                 balonlara bağlı kasa: okla / mızrakla balonu vur, kasa düşer
//  quizzes      {id, x, y}             soru kapısı: ikiniz de önünde S/↓ → soru (G.BDAY.questions[id]); doğruysa kapı (id) açılır
//  cake         {x, y}                 final: 22 mumla gelin, sarılın → mumlar yanar → Elif F + Çağrı K aynı anda: üfleyin
Object.assign(G.GameScene.prototype, {
  // ------------------------------------------------------------------ KURULUM
  buildBday() {
    const L = this.L;
    if (!L.bday) return;
    this.makeBdayTextures();
    Object.assign(this, { candles: [], candlesGot: 0, candleTotal: (L.candles || []).length, balloonsArr: [], bboxes: [], candleDoors: [], quizzes: [], cakeState: 'idle', lastAtk: [-9999, -9999] });
    for (const [x, y] of L.candles || []) {
      const glow = this.add.image(x, y, 'candleGlow').setDepth(11).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.7);
      const img = this.add.image(x, y, 'candleItem').setDepth(12);
      this.tweens.add({ targets: [img, glow], y: y - 7, duration: 1000 + Math.random() * 400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tweens.add({ targets: glow, scale: 1.25, alpha: 0.4, duration: 500, yoyo: true, repeat: -1 });
      this.candles.push({ x, y, img, glow, got: false });
    }
    for (const b of L.balloons || []) {
      const img = this.add.image(b.x, b.y, 'balloonRide').setOrigin(0.5, 1).setDepth(16);
      this.balloonsArr.push({ x: b.x, y: b.y, top: b.top, img, rider: null, gone: 0, seed: Math.random() * 6 });
    }
    for (const b of L.balloonBoxes || []) {
      const bal = this.add.image(b.x, b.y - 30, 'balloonRide').setOrigin(0.5, 1).setDepth(7).setScale(1.25);
      const img = this.add.image(b.x, b.y, 'crate').setDepth(8);
      this.bboxes.push({ x: b.x, y: b.y, bal, img, popped: false });
    }
    for (const cd of L.candleDoors || []) {
      const t = this.triggers[cd.id];
      if (!t) continue;
      const d = t.obj;
      const txt = this.add.text(d.x + d.width / 2, d.closedTop - 30, `🕯️ ${cd.n}`, {
        fontFamily: '"Trebuchet MS", sans-serif', fontSize: '24px', color: '#ffd166', fontStyle: 'bold', stroke: '#2a1840', strokeThickness: 6,
      }).setOrigin(0.5).setDepth(30);
      d.setTint(0xffd9a0);
      this.candleDoors.push({ id: cd.id, n: cd.n, txt, open: false });
    }
    (L.quizzes || []).forEach((qz, i) => {
      const img = this.add.image(qz.x, qz.y + 2, 'quizBoard').setOrigin(0.5, 1).setDepth(3);
      const t = this.add.text(qz.x, qz.y - 70, `❓\nSoru ${i + 1}`, {
        fontFamily: '"Trebuchet MS", sans-serif', fontSize: '17px', color: '#ffffff', align: 'center', fontStyle: 'bold', stroke: '#c2185b', strokeThickness: 4,
      }).setOrigin(0.5).setDepth(3.1);
      const d = this.triggers[qz.id] && this.triggers[qz.id].obj;
      if (d) d.setTint(0xffb3cf);
      this.quizzes.push({ id: qz.id, n: i + 1, x: qz.x, y: qz.y, img, t, solved: false, wrong: 0 });
    });
    if (L.cake) this.buildCake(L.cake);
    this.finishHeart.setVisible(false);
    // uçan fenerler (arka planda yavaşça yükselir)
    for (let x = 400; x < L.width; x += 1300) {
      this.add.particles(x, L.height - 200, 'skyLantern', {
        x: { min: -500, max: 500 }, speedY: { min: -22, max: -40 }, speedX: { min: -8, max: 8 }, lifespan: 60000, frequency: 2600,
        scale: { min: 0.5, max: 1 }, alpha: { start: 0.9, end: 0.2 }, advance: 40000,
      }).setDepth(0.6);
    }
  },

  buildCake(c) {
    const img = this.add.image(c.x, c.y + 4, 'cake').setOrigin(0.5, 1).setDepth(4.5);
    this.cake = { x: c.x, y: c.y, img, candles: [] };
    const top = c.y + 4 - img.height; // resmin üstü
    // 11 mum üst katta, 11 alt katın kenarında (resimdeki yerler: makeBdayTextures → cake)
    const rows = [[11, 74, 170, top + 74], [11, 24, 270, top + 136]];
    for (const [n, x0, w, y] of rows) {
      for (let i = 0; i < n; i++) {
        const x = c.x - 150 + x0 + (w * (i + 0.5)) / n;
        const cd = this.add.image(x, y, 'candleS').setOrigin(0.5, 1).setDepth(4.6).setVisible(false).setTint([0xff8fb1, 0x7dd3fc, 0xffd166, 0xc084fc, 0x7dff9a][i % 5]);
        const fl = this.add.image(x, y - 24, 'flame').setOrigin(0.5, 1).setDepth(4.7).setVisible(false);
        this.tweens.add({ targets: fl, scaleY: 1.2, scaleX: 0.85, duration: 120 + Math.random() * 80, yoyo: true, repeat: -1 });
        this.cake.candles.push({ cd, fl });
      }
    }
    this.cakeGlow = this.add.image(c.x, top + 60, 'candleGlow').setDepth(4.4).setScale(9).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
  },

  makeBdayTextures() {
    const make = (key, w, h, fn) => {
      if (this.textures.exists(key)) return;
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      fn(g);
      g.generateTexture(key, w, h);
      g.destroy();
    };
    const flame = (g, x, y, s) => {
      g.fillStyle(0xffb703, 1); g.fillEllipse(x, y, 8 * s, 14 * s);
      g.fillStyle(0xfff3b0, 1); g.fillEllipse(x, y + 2 * s, 4 * s, 7 * s);
    };
    make('candleItem', 18, 44, (g) => {
      g.fillStyle(0xff8fb1, 1); g.fillRoundedRect(4, 16, 10, 28, 3);
      g.fillStyle(0xffffff, 0.8); g.fillRect(4, 22, 10, 3); g.fillRect(4, 32, 10, 3);
      g.fillStyle(0x3b2414, 1); g.fillRect(8, 12, 2, 5);
      flame(g, 9, 8, 1);
    });
    make('candleGlow', 64, 64, (g) => {
      for (let r = 32; r > 0; r -= 4) { g.fillStyle(0xffc76b, 0.07); g.fillCircle(32, 32, r); }
    });
    make('candleS', 6, 24, (g) => {
      g.fillStyle(0xffffff, 1); g.fillRoundedRect(0, 0, 6, 24, 2);
      g.fillStyle(0xdddddd, 1); g.fillRect(0, 6, 6, 2); g.fillRect(0, 14, 6, 2);
    });
    make('flame', 10, 16, (g) => flame(g, 5, 9, 1));
    make('balloonRide', 64, 110, (g) => {
      // ipler
      g.lineStyle(1.5, 0xf5f0ff, 0.9);
      g.lineBetween(32, 110, 14, 44); g.lineBetween(32, 110, 32, 34); g.lineBetween(32, 110, 50, 46);
      const bal = (x, y, c, hi) => {
        g.fillStyle(c, 1); g.fillEllipse(x, y, 26, 32);
        g.fillTriangle(x - 4, y + 18, x + 4, y + 18, x, y + 13);
        g.fillStyle(0xffffff, hi); g.fillEllipse(x - 5, y - 7, 6, 10);
      };
      bal(14, 28, 0xff4d7d, 0.5);
      bal(50, 30, 0x7dd3fc, 0.5);
      bal(32, 18, 0xffd166, 0.6);
    });
    make('quizBoard', 90, 130, (g) => {
      g.fillStyle(0x6b3a2a, 1); g.fillRect(41, 60, 8, 70);
      g.fillStyle(0xc2185b, 1); g.fillRoundedRect(0, 0, 90, 76, 12);
      g.fillStyle(0xff8fb1, 1); g.fillRoundedRect(5, 5, 80, 66, 9);
    });
    make('skyLantern', 16, 22, (g) => {
      g.fillStyle(0xffb347, 1); g.fillRoundedRect(1, 0, 14, 18, 5);
      g.fillStyle(0xffe08a, 1); g.fillRoundedRect(4, 3, 8, 12, 3);
      g.fillStyle(0xff7b00, 1); g.fillRect(5, 18, 6, 3);
    });
    make('smoke', 16, 16, (g) => { g.fillStyle(0xdddddd, 0.7); g.fillCircle(8, 8, 8); });
    make('cake', 300, 230, (g) => {
      // tabak
      g.fillStyle(0xe8dcff, 1); g.fillEllipse(150, 220, 300, 22);
      g.fillStyle(0xffffff, 1); g.fillEllipse(150, 216, 296, 18);
      // alt kat
      g.fillStyle(0xff8fb1, 1); g.fillRoundedRect(20, 136, 260, 80, 12);
      g.fillStyle(0xffffff, 0.85); g.fillRect(20, 170, 260, 12);
      g.fillStyle(0xffffff, 1); g.fillRoundedRect(20, 132, 260, 14, 7);
      for (let i = 0; i < 12; i++) g.fillCircle(31 + i * 21.5, 146, i % 2 ? 9 : 6);
      // üst kat
      g.fillStyle(0xc084fc, 1); g.fillRoundedRect(70, 74, 160, 64, 12);
      g.fillStyle(0xffffff, 0.85); g.fillRect(70, 100, 160, 10);
      g.fillStyle(0xffffff, 1); g.fillRoundedRect(70, 70, 160, 12, 6);
      for (let i = 0; i < 8; i++) g.fillCircle(81 + i * 19.5, 82, i % 2 ? 8 : 5);
      // kalpler ve çilekler
      const heart = (x, y, s, c) => { g.fillStyle(c, 1); g.fillCircle(x - s / 2, y, s / 2 + 0.5); g.fillCircle(x + s / 2, y, s / 2 + 0.5); g.fillTriangle(x - s - 0.5, y + 1, x + s + 0.5, y + 1, x, y + s * 1.4); };
      for (let i = 0; i < 6; i++) heart(45 + i * 42, 194, 7, 0xff4d7d);
      for (let i = 0; i < 4; i++) heart(95 + i * 37, 118, 5, 0xffffff);
    });
  },

  // ------------------------------------------------------------------ HER KARE
  updateBday(dt) {
    if (!this.L.bday) return;
    this.updateCandles();
    this.updateBalloons(dt);
    this.updateBalloonBoxes();
    this.updateCandleDoors();
    this.updateCake(dt);
  },

  updateCandles() {
    for (const c of this.candles) {
      if (c.got) continue;
      const p = this.players.find((q) => Phaser.Math.Distance.Between(q.x, q.y, c.x, c.y) < 38);
      if (!p) continue;
      c.got = true;
      this.candlesGot++;
      this.tweens.killTweensOf([c.img, c.glow]);
      this.tweens.add({ targets: [c.img, c.glow], scale: 2.4, alpha: 0, duration: 450, onComplete: () => { c.img.destroy(); c.glow.destroy(); } });
      this.burst(c.x, c.y, 'dot', 16, { tint: [0xffd166, 0xff8fb1, 0xffffff], gravityY: -40, scale: { start: 0.7, end: 0 } });
      G.jingle([784 + this.candlesGot * 12, 1047 + this.candlesGot * 12], 0.07);
      this.floatText(c.x, c.y - 30, `🕯️ ${this.candlesGot}/${this.candleTotal}`, '#ffd166');
      if (this.candlesGot === 1) this.toast('İlk mum! 🕯️ 22 mumu toplayıp pastaya götürün 🎂', 4000);
      if (this.candlesGot === this.candleTotal) this.toast('22 mumun hepsi tamam! 🕯️✨ Şimdi pastaya 🎂', 5000);
    }
  },

  // Binilen balonlar
  updateBalloons(dt) {
    const t = this.time.now / 1000;
    for (const b of this.balloonsArr) {
      if (b.gone > 0) {
        b.gone -= dt;
        if (b.gone <= 0) { b.img.setPosition(b.x, b.y).setAlpha(0).setVisible(true); this.tweens.add({ targets: b.img, alpha: 1, duration: 500 }); }
        continue;
      }
      const p = b.rider;
      if (!p) {
        b.img.setPosition(b.x, b.y + Math.sin(t * 2 + b.seed) * 4);
        const grab = this.players.find((q) => !q.ride && !(q.rideCd > this.time.now) && !q.climbing && !q.downed && !q.hugging && !q.sitting &&
          Math.abs(q.x - b.x) < 26 && q.body.top < b.y + 14 && q.body.bottom > b.y - 20);
        if (grab) this.grabBalloon(b, grab);
        continue;
      }
      const c = this.ctl[p.isP1 ? 0 : 1];
      // ışınlandıysa (kontrol noktası, Backspace) ya da darbe aldıysa bırak
      if (c.downPressed || p.knock > 0 || p.downed || p.climbing || Phaser.Math.Distance.Between(p.x, p.y, p.rideX, p.rideY) > 80) { this.dropBalloon(b, false); continue; }
      const vx = ((c.right ? 1 : 0) - (c.left ? 1 : 0)) * 175;
      if (vx) p.facing = Math.sign(vx);
      const vy = p.body.top > b.top + 2 ? -150 : Math.sin(t * 2.4 + b.seed) * 14;
      p.body.setVelocity(vx, vy);
      p.rideX = p.x + vx * dt; p.rideY = p.y + vy * dt;
      b.img.setPosition(p.x, p.body.top + 10);
    }
  },

  grabBalloon(b, p) {
    b.rider = p;
    p.ride = b;
    p.rideX = p.x; p.rideY = p.y;
    p.body.setAllowGravity(false);
    p.body.setVelocity(0, -150);
    G.sfx('bounce');
    this.tellOnce('balloon', 'Balona tutundun! 🎈 ←/→ ile yönlendir, S/↓ ile bırak (Çağrı\'nın oku balonu patlatır 😅)', 5000);
  },

  dropBalloon(b, popped) {
    const p = b.rider;
    if (p) {
      p.ride = null;
      p.rideCd = this.time.now + 500;
      p.body.setAllowGravity(!p.climbing);
      p.airMax = Math.max(p.T.walk, Math.abs(p.body.velocity.x));
      Object.assign(p, { flipUsed: false, coyote: 0, jumping: false });
    }
    b.rider = null;
    b.gone = popped ? 2.5 : 1.6;
    if (popped) {
      b.img.setVisible(false);
      this.burst(b.img.x, b.img.y - 80, 'dot', 18, { tint: [0xff4d7d, 0x7dd3fc, 0xffd166], gravityY: 200 });
      G.sfx('pop');
    } else {
      // bırakılan balon uçup gider
      this.tweens.add({ targets: b.img, y: b.img.y - 260, alpha: 0, duration: 1400, onComplete: () => b.img.setVisible(false) });
    }
  },

  // ok ya da uçan mızrak bu noktaya değdi mi
  pierced(x, y, r) {
    for (const a of this.arrows.getChildren()) {
      if (a.active && !a.stuck && Phaser.Math.Distance.Between(a.x, a.y, x, y) < r) { this.killArrow(a); return true; }
    }
    const s = this.spear;
    return !!(s && s.state === 'fly' && Phaser.Math.Distance.Between(s.x, s.y, x, y) < r + 10);
  },

  updateBalloonBoxes() {
    for (const b of this.balloonsArr) {
      if (b.gone > 0 || !b.img.visible) continue;
      if (this.pierced(b.img.x, b.img.y - 80, 30)) {
        if (b.rider) this.dropBalloon(b, true);
        else { b.rider = null; b.gone = 2.5; b.img.setVisible(false); this.burst(b.img.x, b.img.y - 80, 'dot', 18, { tint: [0xff4d7d, 0x7dd3fc, 0xffd166], gravityY: 200 }); G.sfx('pop'); }
      }
    }
    for (const bb of this.bboxes) {
      if (bb.popped) continue;
      bb.bal.y = bb.y - 30 + Math.sin(this.time.now / 500) * 3;
      if (!this.pierced(bb.x, bb.bal.y - 95, 40)) continue;
      bb.popped = true;
      this.burst(bb.x, bb.bal.y - 95, 'dot', 24, { tint: [0xff4d7d, 0x7dd3fc, 0xffd166], gravityY: 200 });
      G.sfx('pop');
      bb.bal.destroy();
      bb.img.destroy();
      const box = this.boxes.create(bb.x, bb.y, 'crate');
      box.body.pushable = false;
      box.setDragX(4000).setCollideWorldBounds(true).setDepth(8);
      box.home = { x: bb.x, y: bb.y };
      box.isSolid = true;
      this.toast('Pat! 🎈 Kasa düştü', 2500);
    }
  },

  updateCandleDoors() {
    for (const cd of this.candleDoors) {
      if (cd.open) continue;
      cd.txt.setText(`🕯️ ${Math.min(this.candlesGot, cd.n)}/${cd.n}`);
      if (this.candlesGot < cd.n) {
        const t = this.triggers[cd.id].obj;
        if (this.players.some((p) => Math.abs(p.x - t.x) < 90 && Math.abs(p.body.bottom - (t.closedTop + t.gh)) < 40)) {
          this.tellOnce('cd_' + cd.id, `Bu kapı ${cd.n} mumla açılır 🕯️ ${cd.n - this.candlesGot} mum eksik: geride kalan var mı? 👀`, 4500);
        }
        continue;
      }
      cd.open = true;
      cd.txt.setText('🕯️ ✔');
      this.trigger(cd.id);
      this.toast(`${cd.n} mum tamam! Mum kapısı açıldı 🕯️🚪`, 3500);
    }
  },

  // ------------------------------------------------------------------ SORU KAPILARI
  quizNear(p) {
    if (!this.quizzes) return null;
    return this.quizzes.find((q) => !q.solved && p.x > q.x - 120 && p.x < q.x + 75 && Math.abs(p.body.bottom - q.y) < 40) || null;
  },

  bdayInteract(p) {
    const q = this.quizNear(p);
    if (!q) return false;
    if (this.quizNear(this.p1) === q && this.quizNear(this.p2) === q) this.openQuiz(q);
    else this.floatText(p.x, p.y - 40, p.isP1 ? 'Elif gelsin, birlikte 💕' : `${G.NAMES.p1} gelsin, birlikte 💕`, '#ffd1e0');
    return true;
  },

  openQuiz(qz) {
    const Q = (G.BDAY && G.BDAY.questions && G.BDAY.questions[qz.id]) || { q: 'Soru yok 🙂', options: ['Devam'], answer: 1 };
    G.bdayCss();
    this.scene.pause();
    const kb = this.game.input.keyboard;
    kb.enabled = false;
    const el = document.createElement('div');
    el.className = 'bq';
    const isText = !Q.options;
    const photo = Q.photo ? `<img src="assets/memories/${Q.photo}.jpg" alt="">` : '';
    el.innerHTML = `<div class="card">${photo}<div class="num">❓ Soru ${qz.n}</div><div class="q"></div>
      ${isText ? '<input type="text" autocomplete="off" spellcheck="false" placeholder="cevabı yazın, Enter ↵">'
        : `<div class="opts">${Q.options.map((o, i) => `<div class="opt" data-i="${i}"><span class="mk e">🔱</span><span class="tx"></span><span class="mk c">🏹</span></div>`).join('')}</div>
           <div class="who"><span class="pe">Elif: W/S seç · F kilitle</span><span class="pc">Çağrı: ↑/↓ seç · K kilitle</span></div>`}
      <div class="msg"></div><div class="hint"></div><div class="foot">Esc: kapat</div></div>`;
    el.querySelector('.q').textContent = Q.q;
    if (!isText) el.querySelectorAll('.opt .tx').forEach((s, i) => { s.textContent = Q.options[i]; });
    document.body.appendChild(el);
    const msg = el.querySelector('.msg');
    const hint = el.querySelector('.hint');
    const say = (m, cls) => { msg.textContent = m; msg.className = 'msg ' + (cls || ''); };
    const wrong = (m) => {
      qz.wrong++;
      say(m, 'bad');
      G.sfx('hurt');
      const card = el.querySelector('.card');
      card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
      if (qz.wrong >= 2 && Q.hint) hint.textContent = '💡 ' + Q.hint;
    };
    const close = (ok) => {
      removeEventListener('keydown', onKey, true);
      el.remove();
      kb.enabled = true;
      this.input.keyboard.resetKeys();
      this.scene.resume();
      if (ok) this.solveQuiz(qz);
    };
    const sel = [0, 0], lock = [false, false]; // [Elif, Çağrı]
    const draw = () => {
      el.querySelectorAll('.opt').forEach((o, i) => {
        o.querySelector('.e').style.visibility = sel[0] === i ? 'visible' : 'hidden';
        o.querySelector('.c').style.visibility = sel[1] === i ? 'visible' : 'hidden';
        o.classList.toggle('le', lock[0] && sel[0] === i);
        o.classList.toggle('lc', lock[1] && sel[1] === i);
      });
      el.querySelector('.pe').textContent = lock[0] ? 'Elif kilitledi ✔' : 'Elif: W/S seç · F kilitle';
      el.querySelector('.pc').textContent = lock[1] ? 'Çağrı kilitledi ✔' : 'Çağrı: ↑/↓ seç · K kilitle';
    };
    const check = () => {
      if (!(lock[0] && lock[1])) { say(lock[0] || lock[1] ? 'Diğerini bekliyoruz… 👀' : ''); return; }
      if (sel[0] !== sel[1]) { lock[0] = lock[1] = false; draw(); wrong('Aynı şıkkı seçmediniz 🙈 Anlaşın, birlikte seçin'); return; }
      if (sel[0] + 1 === Q.answer) { say('Doğru! 💞', 'good'); G.jingle([659, 784, 1047, 1319], 0.09); setTimeout(() => close(true), 900); return; }
      lock[0] = lock[1] = false; draw(); wrong('Yanlış 💔 Bir daha düşünün');
    };
    const n = isText ? 0 : Q.options.length;
    const onKey = (e) => {
      const k = e.code;
      if (k === 'Escape') { e.preventDefault(); close(false); return; }
      if (isText) {
        if (k === 'Enter' || k === 'NumpadEnter') {
          e.preventDefault();
          const norm = (s) => String(s).toLocaleLowerCase('tr').replace(/[\s.,'’!?\-]/g, '');
          const v = norm(el.querySelector('input').value);
          if (!v) return;
          if ((Q.answers || []).some((a) => norm(a) === v)) { say('Doğru! 💞', 'good'); G.jingle([659, 784, 1047, 1319], 0.09); setTimeout(() => close(true), 900); }
          else wrong('Olmadı 💔 Bir daha deneyin');
        }
        return;
      }
      const map = { KeyW: [0, -1], KeyS: [0, 1], ArrowUp: [1, -1], ArrowDown: [1, 1] };
      if (map[k]) { const [w, d] = map[k]; if (!lock[w]) { sel[w] = (sel[w] + d + n) % n; G.sfx('click'); draw(); } e.preventDefault(); return; }
      if (k === 'KeyF' || k === 'KeyG') { lock[0] = !lock[0]; G.sfx('click'); draw(); check(); e.preventDefault(); }
      if (k === 'KeyK' || k === 'KeyL' || k === 'Numpad2') { lock[1] = !lock[1]; G.sfx('click'); draw(); check(); e.preventDefault(); }
    };
    addEventListener('keydown', onKey, true);
    if (isText) setTimeout(() => el.querySelector('input').focus(), 50);
    else {
      // fareyle tıklama: ikisi adına birden seçer (yedek yol)
      el.querySelectorAll('.opt').forEach((o, i) => { o.onclick = () => { sel[0] = sel[1] = i; lock[0] = lock[1] = true; draw(); check(); }; });
      draw();
    }
  },

  solveQuiz(qz) {
    qz.solved = true;
    qz.t.setText('✔\nSoru ' + qz.n);
    this.trigger(qz.id);
    const d = this.triggers[qz.id] && this.triggers[qz.id].obj;
    const x = d ? d.x : qz.x, y = d ? d.closedTop : qz.y - 100;
    this.burst(x, y, 'heart', 26, { gravityY: 120, speed: { min: 100, max: 300 }, scale: { start: 1.4, end: 0 }, lifespan: 1400 });
    this.toast(Phaser.Utils.Array.GetRandom(['Doğru! Kapı açıldı 💞', 'Aynı kalp, aynı cevap 💖 Kapı açıldı', 'Bildiniz! 🥰 Kapı açıldı']), 3000);
  },

  // ------------------------------------------------------------------ PASTA FİNALİ
  updateCake(dt) {
    const k = this.cake;
    if (!k || this.cakeState === 'done') return;
    const near = this.players.every((p) => Math.abs(p.x - k.x) < 210 && Math.abs(p.body.bottom - k.y) < 30);
    [0, 1].forEach((i) => { if (this.ctl[i].attackPressed) this.lastAtk[i] = this.time.now; });
    if (this.cakeState === 'idle') {
      if (!near) return;
      if (this.candlesGot < this.candleTotal) { this.tellOnce('cakeShort', `Pasta burada 🎂 ama ${this.candleTotal - this.candlesGot} mum eksik!`, 4000); return; }
      this.tellOnce('cakeHug', 'Pastaya geldiniz 🎂 Yan yana durup sarılın (S + ↓ basılı) 🤗', 6000);
      if (this.hugging) this.lightCake();
    } else if (this.cakeState === 'blow') {
      if (Math.abs(this.lastAtk[0] - this.lastAtk[1]) < 650 && this.time.now - Math.max(...this.lastAtk) < 100) this.blowCake();
      else if (this.lastAtk.some((t) => this.time.now - t < 20)) {
        const solo = this.lastAtk[0] > this.lastAtk[1] ? 'Elif' : G.NAMES.p1;
        this.floatText(k.x, k.y - 260, `${solo} üfledi… ama ikiniz birlikte! 🌬️`, '#c9f0ff');
      }
    }
  },

  lightCake() {
    this.cakeState = 'lighting';
    const k = this.cake;
    k.candles.forEach((c, i) => {
      this.time.delayedCall(i * 110, () => {
        c.cd.setVisible(true);
        c.fl.setVisible(true);
        this.burst(c.fl.x, c.fl.y - 8, 'dot', 4, { tint: 0xffd166, gravityY: -30, scale: { start: 0.4, end: 0 }, speed: { min: 20, max: 60 } });
        G.sfx('click');
      });
    });
    this.tweens.add({ targets: this.cakeGlow, alpha: 0.85, delay: 600, duration: 2200 });
    const songDur = (G.hbdSong && G.audio && G.audio.ctx) ? G.hbdSong(G.audio.ctx) : 0;
    this.toast('Mumlar yanıyor 🕯️ İyi ki doğdun Elif! 🎶', 5000);
    this.time.delayedCall(Math.max(4500, songDur * 1000 + 300), () => {
      this.toast('Dilek tut Elif 🤫✨', 3500);
      this.bigText('Dilek tut 🌠', '#ffd1e0');
      this.time.delayedCall(3800, () => {
        this.cakeState = 'blow';
        this.lastAtk = [-9999, -9999];
        this.toast('Şimdi aynı anda üfleyin 🌬️  Elif F  +  Çağrı K', 9000);
      });
    });
  },

  bigText(str, color) {
    const k = this.cake;
    const t = this.add.text(k.x, k.y - 290, str, {
      fontFamily: '"Trebuchet MS", sans-serif', fontSize: '46px', color, fontStyle: 'bold', stroke: '#2a1840', strokeThickness: 8, align: 'center',
    }).setOrigin(0.5).setDepth(41).setScale(0.3).setAlpha(0);
    this.tweens.add({ targets: t, scale: 1, alpha: 1, duration: 600, ease: 'Back.out' });
    this.tweens.add({ targets: t, alpha: 0, delay: 3200, duration: 600, onComplete: () => t.destroy() });
    return t;
  },

  blowCake() {
    this.cakeState = 'fireworks';
    const k = this.cake;
    k.candles.forEach((c, i) => {
      this.time.delayedCall(i * 25, () => {
        c.fl.setVisible(false);
        this.burst(c.fl.x, c.fl.y - 6, 'smoke', 3, { gravityY: -80, speed: { min: 10, max: 40 }, alpha: { start: 0.6, end: 0 }, scale: { start: 0.4, end: 1.2 }, lifespan: 1200 });
      });
    });
    this.tweens.add({ targets: this.cakeGlow, alpha: 0, duration: 800 });
    G.sfx('throw');
    this.cameras.main.flash(600, 255, 210, 230);
    const t = this.add.text(k.x, k.y - 300, 'İyi ki doğdun Elif! 💖', {
      fontFamily: '"Trebuchet MS", sans-serif', fontSize: '56px', color: '#ffd1e0', fontStyle: 'bold', stroke: '#c2185b', strokeThickness: 10,
    }).setOrigin(0.5).setDepth(41).setScale(0.2);
    this.tweens.add({ targets: t, scale: 1, duration: 900, ease: 'Back.out' });
    this.tweens.add({ targets: t, y: t.y - 10, duration: 900, yoyo: true, repeat: -1, delay: 900, ease: 'Sine.inOut' });
    // havai fişekler
    const cols = [0xff4d7d, 0xffd166, 0x7dd3fc, 0xc084fc, 0x7dff9a, 0xffffff];
    for (let i = 0; i < 26; i++) {
      this.time.delayedCall(300 + i * 320, () => {
        const x = k.x + Phaser.Math.Between(-420, 420), y = k.y - Phaser.Math.Between(170, 420);
        this.burst(x, y, i % 4 ? 'dot' : 'heart', 40, { tint: Phaser.Utils.Array.GetRandom(cols), gravityY: 120, speed: { min: 80, max: 330 }, scale: { start: 1.1, end: 0 }, lifespan: 1500 });
        G.sfx('pop');
      });
    }
    G.jingle([523, 659, 784, 1047, 1319, 1568], 0.14);
    this.time.delayedCall(4500, () => this.showLetter(() => {
      this.cakeState = 'done';
      this.cakeDone = true;
      this.finishHeart.setVisible(true);
    }));
  },

  // Mektup kartı (src/dogumgunu.js → letter). Açıkken oyun durur.
  showLetter(onClose) {
    const Lt = (G.BDAY && G.BDAY.letter) || { title: '💌', text: '', from: '' };
    G.bdayCss();
    this.scene.pause();
    const kb = this.game.input.keyboard;
    kb.enabled = false;
    const el = document.createElement('div');
    el.className = 'bq';
    el.innerHTML = `<div class="card letter">${Lt.photo ? `<img src="assets/memories/${Lt.photo}.jpg" alt="">` : ''}<h3></h3><div class="body"></div><div class="from"></div>
      <div class="foot">Enter: devam 💖</div></div>`;
    el.querySelector('h3').textContent = Lt.title;
    el.querySelector('.body').textContent = Lt.pages ? Lt.pages.join('\n\n') : Lt.text;
    el.querySelector('.from').textContent = '— ' + Lt.from + ' 💖';
    document.body.appendChild(el);
    const ready = Date.now() + 1500;
    const close = () => {
      if (Date.now() < ready) return;
      removeEventListener('keydown', onKey, true);
      el.remove();
      kb.enabled = true;
      this.input.keyboard.resetKeys();
      this.scene.resume();
      if (onClose) onClose();
    };
    const onKey = (e) => { if (['Enter', 'NumpadEnter', 'Escape'].includes(e.code)) { e.preventDefault(); close(); } };
    addEventListener('keydown', onKey, true);
    el.querySelector('.foot').onclick = close;
  },
});

// Soru ve mektup kartlarının görünüşü
G.bdayCss = function () {
  if (document.getElementById('bq-css')) return;
  const s = document.createElement('style');
  s.id = 'bq-css';
  s.textContent = `
  .bq{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:#1b1030aa;font-family:"Trebuchet MS","Segoe UI",sans-serif}
  .bq .card{background:#fffaf3;color:#3b2050;border:6px solid #ff8fb1;border-radius:18px;padding:22px 26px;width:min(90vw,640px);max-height:92vh;overflow-y:auto;
    box-shadow:0 14px 50px #000a;text-align:center;animation:bqpop .45s cubic-bezier(.2,1.5,.4,1)}
  .bq img{max-width:100%;max-height:42vh;border-radius:10px;display:block;margin:0 auto 12px}
  .bq .num{color:#c2185b;font-weight:bold;font-size:18px}
  .bq .q{font-size:26px;font-weight:bold;margin:8px 0 16px}
  .bq .opt{display:flex;align-items:center;gap:10px;background:#f3e8ff;border:3px solid #d8c4f5;border-radius:12px;padding:10px 12px;margin:8px 0;font-size:21px;cursor:pointer}
  .bq .opt .tx{flex:1}
  .bq .opt .mk{font-size:22px;width:28px}
  .bq .opt.le{border-color:#ff4d7d;background:#ffe3ee}
  .bq .opt.lc{border-color:#3b82f6;background:#e3efff}
  .bq .opt.le.lc{border-color:#c084fc;background:linear-gradient(90deg,#ffe3ee,#e3efff)}
  .bq .who{display:flex;justify-content:space-between;font-size:15px;margin-top:8px}
  .bq .pe{color:#c2185b}.bq .pc{color:#1d4ed8}
  .bq input{font:inherit;font-size:24px;width:90%;padding:10px 14px;border:3px solid #c084fc;border-radius:12px;text-align:center;outline:none}
  .bq .msg{min-height:30px;font-size:21px;font-weight:bold;margin-top:12px}
  .bq .msg.good{color:#16a34a}.bq .msg.bad{color:#e11d48}
  .bq .hint{color:#7c3aed;font-size:17px}
  .bq .foot{color:#9b8bb4;font-size:14px;margin-top:10px;cursor:pointer}
  .bq .letter{text-align:left;white-space:pre-wrap}
  .bq .letter h3{color:#c2185b;font-size:30px;margin:0 0 12px}
  .bq .letter .body{font-size:21px;line-height:1.55}
  .bq .letter .from{text-align:right;font-weight:bold;color:#c2185b;font-size:21px;margin-top:14px}
  .bq .letter .foot{text-align:center}
  .bq .shake{animation:bqshake .4s}
  @keyframes bqpop{from{opacity:0;transform:scale(.5) rotate(-4deg)}to{opacity:1;transform:none}}
  @keyframes bqshake{0%,100%{transform:none}20%{transform:translateX(-12px)}40%{transform:translateX(10px)}60%{transform:translateX(-7px)}80%{transform:translateX(5px)}}`;
  document.head.appendChild(s);
};
