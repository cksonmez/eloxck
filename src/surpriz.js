// 00:00 SÜRPRİZİ 🎂 — oyunun üstünde açılan doğum günü ekranı (telefonda da çalışır).
// Ne zaman açılır: G.BDAY.date gününün 00:00'ından ertesi sabah 06:00'ya kadar,
// ya da adresin sonuna ?dogumgunu eklenince (deneme için). Gece yarısından önce açılırsa geri sayım gösterir,
// 00:00'da şarkı çalar. Geri sayımı denemek için: ?sayim=15
// Yazılar: src/dogumgunu.js
(() => {
  const B = G.BDAY;
  if (!B) return;
  const q = new URLSearchParams(location.search);
  const force = q.has('dogumgunu');
  const start = new Date(B.date.y, B.date.m - 1, B.date.d, 0, 0, 0);
  const end = new Date(B.date.y, B.date.m - 1, B.date.d + 1, 6, 0, 0);
  const now = new Date();
  const soon = start - now > 0 && start - now < 6 * 3600 * 1000; // gece yarısından önce açılırsa geri sayım
  // deneme: ?sayim=15 → 15 saniyelik geri sayım
  const testSec = parseInt(q.get('sayim'), 10);
  const target = testSec > 0 ? new Date(now.getTime() + testSec * 1000) : start;

  // ---------------------------------------------------------------- DOĞUM GÜNÜ ŞARKISI (herkese açık eski ezgi)
  G.hbdSong = function (ctx, vol = 0.09) {
    if (!ctx || (G.audio && G.audio.muted)) return 0;
    const N = { G4: 392, A4: 440, B4: 493.9, C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5, G5: 784 };
    const song = [
      ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
      ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
      ['G4', 0.75], ['G4', 0.25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
      ['F5', 0.75], ['F5', 0.25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3],
    ];
    const beat = 0.36;
    let t = ctx.currentTime + 0.1;
    for (const [n, d] of song) {
      for (const [type, mul, v] of [['triangle', 1, vol], ['sine', 2, vol * 0.25]]) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(N[n] * mul, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(v, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d * beat * 0.95);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + d * beat);
      }
      t += d * beat;
    }
    return t - ctx.currentTime;
  };

  // ?harita: harita linki, sürpriz ekranı haritanın önünü kapatmasın
  if (q.has('harita') && !force) return;
  if (!force && !(testSec > 0) && !(now >= start && now < end) && !soon) return;

  const css = `
  #bday{position:fixed;inset:0;z-index:50;overflow:hidden;color:#fff;font-family:"Trebuchet MS","Segoe UI",sans-serif;
    background:radial-gradient(ellipse at 50% 110%,#7a3d7a 0%,#3a1f5c 45%,#160b2b 100%);display:flex;align-items:center;justify-content:center;
    -webkit-user-select:none;user-select:none;touch-action:manipulation}
  #bday canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  #bday .stage{position:relative;z-index:2;text-align:center;width:min(92vw,720px);max-height:100%;overflow-y:auto;overflow-x:hidden;padding:4vh 0}
  #bday h1{font-size:clamp(28px,7vw,64px);margin:0 0 .2em;color:#ffd1e0;text-shadow:0 4px 0 #ff4d7d,0 0 30px #ff8fb1}
  #bday h2{font-size:clamp(18px,4.2vw,30px);margin:.2em 0;color:#ffd166;font-weight:normal}
  #bday p{font-size:clamp(15px,3.6vw,21px);line-height:1.5;margin:.5em 0}
  #bday .cake{position:relative;margin:3vh auto 1vh;width:min(80vw,380px);cursor:pointer}
  #bday .cake svg{width:100%;height:auto;display:block;overflow:visible}
  #bday .flame{transform-origin:50% 100%;animation:fl .18s infinite alternate}
  @keyframes fl{from{transform:scale(1,1) rotate(-3deg)}to{transform:scale(.9,1.12) rotate(3deg)}}
  #bday .out .flame{display:none}
  #bday button{font:inherit;font-size:clamp(16px,3.8vw,22px);border:0;border-radius:999px;padding:.6em 1.3em;margin:.4em;cursor:pointer;
    background:#ff4d7d;color:#fff;box-shadow:0 4px 0 #b8264f}
  #bday button.ghost{background:#3a2458;box-shadow:0 4px 0 #22133a}
  #bday .count{font-size:clamp(44px,14vw,120px);font-weight:bold;color:#ffd1e0;letter-spacing:.05em;text-shadow:0 0 30px #ff8fb1}
  #bday .letter{background:#fffaf3;color:#3b2050;border-radius:14px;padding:1.4em 1.4em 1.1em;text-align:left;box-shadow:0 10px 40px #0008;
    border:5px solid #ff8fb1;white-space:pre-wrap;animation:pop .6s cubic-bezier(.2,1.6,.4,1)}
  #bday .letter h3{margin:0 0 .6em;font-size:clamp(20px,5vw,30px);color:#c2185b}
  #bday .letter .from{text-align:right;margin-top:1em;font-weight:bold;color:#c2185b}
  #bday .letter img{width:100%;border-radius:10px;margin-bottom:.8em}
  #bday .fade{animation:fin .8s ease both}
  @keyframes fin{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
  @keyframes pop{from{opacity:0;transform:scale(.4) rotate(-6deg)}to{opacity:1;transform:none}}
  #bday .gift{font-size:clamp(110px,32vw,200px);cursor:pointer;display:inline-block;margin:4vh 0 1vh}
  #bday .map{font-size:clamp(70px,20vw,120px);display:inline-block}
  #bday .env{font-size:clamp(90px,28vw,170px);margin-top:10vh}
  #bday .book{position:relative;padding:26px 14px 18px}
  #bday .paper{position:relative;padding:2.2em 1.6em 1em;font-family:Georgia,"Times New Roman",serif;transform-origin:50% 50%;
    background:repeating-linear-gradient(#fffaf3 0 31px,#f6dde6 31px 32px);background-position:0 12px;
    border:none;outline:3px dashed #ffb3cf;outline-offset:-12px;box-shadow:0 0 0 6px #ff8fb1,0 14px 50px #000a;animation:none;white-space:normal}
  #bday .paper p{font-size:clamp(16px,3.9vw,20px);line-height:32px;margin:0 0 6px;text-indent:1.2em}
  #bday .paper h3{font-family:"Segoe Script","Brush Script MT","Snell Roundhand",cursive;font-size:clamp(26px,6.5vw,38px);text-align:center;margin:.1em 0 .4em}
  #bday .paper .from{font-family:"Segoe Script","Brush Script MT","Snell Roundhand",cursive;font-size:clamp(18px,4.6vw,26px);line-height:1.4}
  #bday .paper .from b{font-size:1.3em}
  #bday .orn{text-align:center;color:#ff8fb1;letter-spacing:.4em;margin:2px 0 6px;line-height:26px}
  #bday .more{text-align:right;color:#c2185b;font-style:italic;font-size:15px;opacity:.75}
  #bday .cn{position:absolute;font-size:28px;animation:beat 1.6s ease-in-out infinite}
  #bday .cn.tl{top:-14px;left:-12px}#bday .cn.tr{top:-14px;right:-12px;animation-delay:.4s}
  #bday .cn.bl{bottom:-14px;left:-12px;animation-delay:.8s}#bday .cn.br{bottom:-14px;right:-12px;animation-delay:1.2s}
  #bday .beat{display:inline-block;animation:beat 1.2s ease-in-out infinite}
  @keyframes beat{0%,100%{transform:scale(1)}15%{transform:scale(1.25)}30%{transform:scale(1)}45%{transform:scale(1.15)}}
  #bday .seal{position:absolute;top:-24px;left:50%;margin-left:-24px;width:48px;height:48px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ff6b8b,#b8264f);
    color:#ffd1e0;font-size:24px;line-height:48px;text-align:center;box-shadow:0 3px 8px #0006}
  #bday .nav{display:flex;align-items:center;justify-content:space-between;margin-top:10px;font-family:"Trebuchet MS",sans-serif}
  #bday .nav button{font-size:clamp(14px,3.6vw,18px);padding:.45em 1.1em;margin:0}
  #bday .dots{font-size:16px;letter-spacing:4px}
  #bday .small{opacity:.75;font-size:clamp(13px,3vw,16px)}
  #bday .x{position:absolute;top:10px;right:14px;z-index:3;background:none;box-shadow:none;font-size:26px;padding:.2em .5em}`;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  const root = document.createElement('div');
  root.id = 'bday';
  root.innerHTML = '<canvas></canvas><button class="x" title="kapat">✕</button><div class="stage"></div>';
  document.body.appendChild(root);
  const stage = root.querySelector('.stage');
  const cv = root.querySelector('canvas');
  root.querySelector('.x').onclick = () => close();
  const ctx2 = cv.getContext('2d');

  // ---------------------------------------------------------------- arka plan: yıldızlar + konfeti + havai fişek
  let W = 0, H = 0;
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const resize = () => { W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR; };
  resize();
  addEventListener('resize', resize);
  const stars = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random() * 0.8, r: Math.random() * 1.6 + 0.3, p: Math.random() * 6 }));
  let parts = [];
  const COLORS = ['#ff4d7d', '#ffd166', '#7dd3fc', '#c084fc', '#7dff9a', '#ffffff', '#ff8fb1'];
  function confetti(n) {
    for (let i = 0; i < n; i++) {
      parts.push({ k: 'c', x: Math.random() * W, y: -20 * DPR - Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 2 * DPR, vy: (2 + Math.random() * 3) * DPR,
        w: (6 + Math.random() * 6) * DPR, h: (3 + Math.random() * 4) * DPR, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, c: COLORS[i % COLORS.length], life: 1e9 });
    }
  }
  function firework(x, y) {
    const c = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let i = 0; i < 70; i++) {
      const a = (i / 70) * Math.PI * 2, s = (2 + Math.random() * 3.5) * DPR;
      parts.push({ k: 'f', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, c, life: 60 + Math.random() * 30 });
    }
    sfx(300 + Math.random() * 300, 0.25);
  }
  let fwOn = false, heartsOn = false, t0 = performance.now();
  const HEARTS = ['❤', '💕', '💖', '💗', '♡'];
  function heartAt(x, y) {
    parts.push({ k: 'h', x, y, vx: (Math.random() - 0.5) * 1.2 * DPR, vy: -(0.6 + Math.random() * 1.2) * DPR, s: (14 + Math.random() * 16) * DPR,
      c: HEARTS[Math.floor(Math.random() * HEARTS.length)], life: 260, a: Math.random() * 6 });
  }
  (function loop(t) {
    ctx2.clearRect(0, 0, W, H);
    for (const s of stars) {
      ctx2.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t / 900 + s.p));
      ctx2.fillStyle = '#fff';
      ctx2.beginPath(); ctx2.arc(s.x * W, s.y * H, s.r * DPR, 0, 7); ctx2.fill();
    }
    ctx2.globalAlpha = 1;
    if (heartsOn && Math.random() < 0.08) heartAt(Math.random() * W, H + 20 * DPR);
    if (fwOn && Math.random() < 0.035) firework(W * (0.15 + Math.random() * 0.7), H * (0.1 + Math.random() * 0.35));
    parts = parts.filter((p) => p.life > 0 && p.y < H + 40);
    for (const p of parts) {
      p.life--;
      if (p.k === 'h') {
        p.x += p.vx + Math.sin(t / 500 + p.a) * 0.5 * DPR; p.y += p.vy;
        ctx2.globalAlpha = Math.min(1, p.life / 80) * 0.85;
        ctx2.font = `${p.s}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`;
        ctx2.fillStyle = '#ff6b9a';
        ctx2.fillText(p.c, p.x, p.y);
        ctx2.globalAlpha = 1;
        continue;
      }
      if (p.k === 'c') {
        p.x += p.vx + Math.sin(t / 400 + p.a) * 0.6; p.y += p.vy; p.a += p.va;
        ctx2.save(); ctx2.translate(p.x, p.y); ctx2.rotate(p.a); ctx2.fillStyle = p.c; ctx2.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx2.restore();
      } else {
        p.x += p.vx; p.y += p.vy; p.vy += 0.05 * DPR; p.vx *= 0.985; p.vy *= 0.985;
        ctx2.globalAlpha = Math.min(1, p.life / 40); ctx2.fillStyle = p.c;
        ctx2.beginPath(); ctx2.arc(p.x, p.y, 2.2 * DPR, 0, 7); ctx2.fill(); ctx2.globalAlpha = 1;
      }
    }
    requestAnimationFrame(loop);
  })(t0);

  // ---------------------------------------------------------------- ses
  let AC = null;
  function audio() {
    try {
      if (G.audio && G.audio.init) { G.audio.init(); AC = G.audio.ctx; }
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
    } catch (e) { /* ses yoksa sessiz */ }
    return AC;
  }
  function sfx(f, d = 0.15, type = 'sine', v = 0.06) {
    if (!AC) return;
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.5, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + 0.02);
  }

  // ---------------------------------------------------------------- pasta (SVG, 22 mum)
  function cakeSVG(n) {
    const cands = [];
    const rows = [[Math.ceil(n / 2), 118, 150, 70], [Math.floor(n / 2), 166, 250, 22]]; // [adet, y, genişlik, sol]
    const cols = ['#ff8fb1', '#7dd3fc', '#ffd166', '#c084fc', '#7dff9a'];
    let k = 0;
    for (const [cnt, y, w, x0] of rows) {
      for (let i = 0; i < cnt; i++, k++) {
        const x = x0 + (w * (i + 0.5)) / cnt + 6;
        cands.push(`<g class="cd" data-i="${k}"><rect x="${x - 3}" y="${y - 30}" width="6" height="30" rx="2" fill="${cols[k % 5]}"/>
          <rect x="${x - 3}" y="${y - 24}" width="6" height="3" fill="#fff8"/><rect x="${x - 3}" y="${y - 14}" width="6" height="3" fill="#fff8"/>
          <g class="flame" style="transform-box:fill-box"><ellipse cx="${x}" cy="${y - 39}" rx="5" ry="9" fill="#ffb703"/><ellipse cx="${x}" cy="${y - 37}" rx="2.6" ry="5" fill="#fff3b0"/></g></g>`);
      }
    }
    return `<svg viewBox="0 0 310 260">
      <defs><radialGradient id="glow"><stop offset="0" stop-color="#ffd166" stop-opacity=".55"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient></defs>
      <ellipse class="glw" cx="155" cy="120" rx="170" ry="110" fill="url(#glow)"/>
      <ellipse cx="155" cy="246" rx="150" ry="13" fill="#e8dcff"/><ellipse cx="155" cy="243" rx="150" ry="11" fill="#fff"/>
      <rect x="22" y="166" width="266" height="76" rx="10" fill="#ff8fb1"/><rect x="22" y="196" width="266" height="12" fill="#fff" opacity=".85"/>
      <rect x="22" y="164" width="266" height="12" rx="6" fill="#fff"/>
      ${Array.from({ length: 12 }, (_, i) => `<circle cx="${33 + i * 22}" cy="176" r="${i % 2 ? 9 : 6}" fill="#fff"/>`).join('')}
      <rect x="70" y="118" width="170" height="52" rx="10" fill="#c084fc"/><rect x="70" y="140" width="170" height="9" fill="#fff" opacity=".85"/>
      <rect x="70" y="116" width="170" height="10" rx="5" fill="#fff"/>
      ${Array.from({ length: 8 }, (_, i) => `<circle cx="${81 + i * 21}" cy="126" r="${i % 2 ? 8 : 5}" fill="#fff"/>`).join('')}
      <text x="155" y="230" font-size="21" text-anchor="middle" fill="#c2185b" font-weight="bold" font-family="Trebuchet MS">${B.cakeText || 'İyi ki doğdun ' + B.name}</text>
      ${cands.join('')}</svg>`;
  }

  // ---------------------------------------------------------------- akış
  function show(html) { stage.innerHTML = `<div class="fade">${html}</div>`; stage.scrollTop = 0; stage.scrollLeft = 0; return stage.firstChild; }
  let sang = false; // şarkı gece yarısı çaldıysa pastada tekrar çalmasın

  // Gece yarısına kadar geri sayım. "Sesi aç"a dokunulursa son 10 saniye bip sesi, 00:00'da şarkı çalar.
  function countdown() {
    const el = show(`<h2>${B.name}im bitanem, bir şey hazırlanıyor… 🤫</h2><div class="count">--:--:--</div>
      <button class="snd">🔔 Sesi aç, birlikte sayalım</button><p class="small">gece yarısı kendiliğinden açılacak · ekranı kapatma 😉</p>`);
    const c = el.querySelector('.count');
    const snd = el.querySelector('.snd');
    snd.onclick = () => {
      audio();
      sfx(880, 0.15);
      try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => {}); } catch (e) { /* desteklenmiyor */ }
      snd.textContent = '🔊 ses açık, bekliyoruz…';
      snd.className = 'ghost snd';
      snd.onclick = null;
    };
    let last = -1;
    const tick = () => {
      const ms = target - new Date();
      if (ms <= 0) { clearInterval(iv); midnight(); return; }
      const s = Math.ceil(ms / 1000);
      if (s <= 10) {
        c.textContent = String(s);
        c.style.fontSize = 'clamp(90px,30vw,220px)';
        if (s !== last) { c.animate([{ transform: 'scale(1.5)', opacity: 0.3 }, { transform: 'scale(1)', opacity: 1 }], 400); sfx(s <= 3 ? 880 : 660, 0.12, 'triangle', 0.07); }
      } else {
        c.textContent = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((v) => String(v).padStart(2, '0')).join(':');
      }
      last = s;
    };
    const iv = setInterval(tick, 200);
    tick();
  }

  // 00:00: havai fişek + konfeti + şarkı
  function midnight() {
    confetti(220);
    fwOn = true;
    if (AC) { G.hbdSong(AC); sang = true; }
    const el = show(`<h1>İyi ki doğdun<br>${B.name}im bitanem! 🎂</h1><p>${B.age} yaşın kutlu olsun 💖</p>
      <p>Şimdi bir dilek tut,<br>sonra mumları üfle ✨</p><button>Hazırım 💖</button>`);
    el.querySelector('button').onclick = () => { audio(); fwOn = false; cakeStep(); };
  }

  function intro() {
    const el = show(`<h1>${B.name}im bitanem… 🎂</h1>
      <p>Bugün senin günün. Önce bir dilek tut,<br>sonra mumları üfle ✨</p><button>Hazırım 💖</button>`);
    el.querySelector('button').onclick = () => { audio(); sfx(880, 0.2); cakeStep(); };
  }

  let blowing = false;
  let mic = null; // açık mikrofon (tekrar üflerken yeniden izin istemesin)
  function cakeStep() {
    blowing = false;
    const el = show(`<h1>${B.name}im bitanem 💖</h1><div class="cake">${cakeSVG(B.age)}</div>
      <p><b>Dilek tut 🤫</b> sonra pastaya <b>dokunarak</b> mumları üfle</p>
      <button class="ghost mic">🎤 ya da telefona gerçekten üfle</button><p class="small micinfo"></p>`);
    const cake = el.querySelector('.cake');
    const left = () => [...cake.querySelectorAll('.cd:not(.out)')];
    const blow = (k) => {
      if (blowing) return;
      const l = left();
      for (let i = 0; i < k && l.length; i++) {
        const c = l.splice(Math.floor(Math.random() * l.length), 1)[0];
        c.classList.add('out');
        sfx(500 + Math.random() * 300, 0.12, 'triangle', 0.04);
      }
      if (!left().length) done();
    };
    const dur = !sang && audio() ? G.hbdSong(AC) : 0;
    sang = false;
    cake.onclick = () => blow(3 + Math.floor(Math.random() * 3));
    const btn = el.querySelector('.mic');
    const info = el.querySelector('.micinfo');
    btn.onclick = () => listen();
    if (mic) listen();

    // Üfleme: mikrofona gelen sesin gücü (RMS) ortamın gürültüsünden belirgin şekilde yükselirse.
    // Telefonların gürültü engelleme / otomatik ses ayarı üflemeyi siler: kapatılıyor.
    async function listen() {
      const ctx = audio();
      if (ctx && ctx.state === 'suspended') ctx.resume();
      btn.onclick = null;
      btn.textContent = '🎤 açılıyor…';
      try {
        if (!mic) {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
          });
          const src = ctx.createMediaStreamSource(stream);
          const an = ctx.createAnalyser();
          an.fftSize = 1024;
          an.smoothingTimeConstant = 0.2;
          const mute = ctx.createGain();
          mute.gain.value = 0;
          src.connect(an);
          an.connect(mute).connect(ctx.destination); // bazı tarayıcılar çıkışa bağlı olmayanı çalıştırmıyor
          mic = { stream, an, buf: new Float32Array(an.fftSize) };
        }
        if (ctx.state === 'suspended') await ctx.resume();
        btn.textContent = '🎤 şimdi üfle! 🌬️';
        let floor = 0, n = 0, hot = 0;
        const iv = setInterval(() => {
          if (!document.body.contains(cake) || blowing) { clearInterval(iv); return; }
          mic.an.getFloatTimeDomainData(mic.buf);
          let sum = 0;
          for (const v of mic.buf) sum += v * v;
          const rms = Math.sqrt(sum / mic.buf.length);
          if (n < 8) { floor = Math.max(floor, rms); n++; return; } // ilk ~0,5 sn: ortamın sesi
          const loud = rms > Math.max(0.03, floor * 3);
          if (!loud) floor = floor * 0.97 + rms * 0.03; // ortam sesi yavaşça güncellenir
          hot = loud ? hot + 1 : 0;
          info.textContent = loud ? '🌬️🌬️🌬️' : '';
          if (hot >= 2) blow(2); // kısa bir tık değil, gerçek üfleme
        }, 60);
      } catch (e) {
        btn.textContent = '🎤 mikrofon açılmadı';
        info.textContent = 'Pastaya dokunarak üfleyebilirsin 🙂';
      }
    }

    let finished = false;
    function done() {
      if (finished) return;
      finished = true;
      blowing = true;
      btn.style.display = 'none';
      info.textContent = '';
      cake.querySelector('.glw').style.opacity = 0;
      confetti(260);
      fwOn = true;
      sfx(1046, 0.4, 'triangle', 0.08);
      setTimeout(() => {
        const p = document.createElement('div');
        p.className = 'fade';
        p.innerHTML = `<h2>Dileğin kabul olsun 🌠</h2><button>Sana bir mektup var 💌</button>`;
        stage.appendChild(p);
        p.querySelector('button').onclick = letterStep;
      }, Math.max(1800, Math.min(dur * 1000, 4000)));
    }
  }

  // Mektup: sayfa sayfa, kitap gibi çevrilir. Etrafında kalpler süzülür.
  function letterStep() {
    const L = B.letter;
    const pages = L.pages || [L.text || ''];
    heartsOn = true;
    confetti(60);
    const el = show(`<div class="env">💌</div>
      <div class="book"><div class="letter paper">
        <span class="cn tl">💕</span><span class="cn tr">💖</span><span class="cn bl">💗</span><span class="cn br">💞</span>
        <div class="seal">❤</div>
        <div class="pg"></div>
        <div class="nav"><button class="ghost prev">‹ geri</button><span class="dots"></span><button class="next">devam ›</button></div>
      </div></div>
      <button class="again" style="display:none">Bir hediye daha var 🎁</button>`);
    const paper = el.querySelector('.paper');
    const pg = el.querySelector('.pg');
    const prev = el.querySelector('.prev');
    const next = el.querySelector('.next');
    const dots = el.querySelector('.dots');
    const again = el.querySelector('.again');
    const env = el.querySelector('.env');
    const book = el.querySelector('.book');
    book.style.display = 'none';
    // önce zarf açılır
    env.animate([{ transform: 'scale(.3) rotate(-15deg)', opacity: 0 }, { transform: 'scale(1.2) rotate(6deg)', opacity: 1 }, { transform: 'scale(1) rotate(0)' }], { duration: 700, easing: 'ease-out' });
    setTimeout(() => {
      env.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-30px) scale(1.4)', opacity: 0 }], { duration: 450, fill: 'forwards' });
      setTimeout(() => {
        env.style.display = 'none';
        book.style.display = '';
        book.animate([{ transform: 'translateY(60px) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,1.3,.4,1)' });
      }, 420);
    }, 1100);

    let cur = 0, busy = false;
    const render = () => {
      const last = cur === pages.length - 1;
      const paras = esc(pages[cur]).split(/\n\s*\n/).map((t) => `<p>${t.replace(/\n/g, '<br>')}</p>`).join('<div class="orn">♡ ♡ ♡</div>');
      pg.innerHTML = (cur === 0 ? `<h3>${esc(L.title)} <span class="beat">💖</span></h3>` : '') + paras +
        (last ? `<div class="from">seni çok seven<br><b>${esc(L.from)}</b> <span class="beat">❤️</span></div>` : '<div class="more">devamı arkada ↪</div>');
      dots.innerHTML = pages.map((_, i) => (i === cur ? '💗' : '🤍')).join(' ');
      prev.style.visibility = cur > 0 ? 'visible' : 'hidden';
      next.style.visibility = last ? 'hidden' : 'visible';
      again.style.display = last ? '' : 'none';
      paper.scrollTop = 0;
      stage.scrollTop = 0;
      stage.scrollLeft = 0;
    };
    // sayfa çevirme: kâğıt kendi kenarından döner, içerik değişir, öbür yüzü açılır
    const turn = (d) => {
      const n = cur + d;
      if (busy || n < 0 || n >= pages.length) return;
      busy = true;
      sfx(420, 0.25, 'sine', 0.03);
      const out = paper.animate([{ transform: 'perspective(1400px) rotateY(0)' }, { transform: `perspective(1400px) rotateY(${d > 0 ? -90 : 90}deg)` }],
        { duration: 380, easing: 'ease-in', fill: 'forwards' });
      out.onfinish = () => {
        cur = n;
        render();
        const inn = paper.animate([{ transform: `perspective(1400px) rotateY(${d > 0 ? 90 : -90}deg)` }, { transform: 'perspective(1400px) rotateY(0)' }],
          { duration: 420, easing: 'ease-out', fill: 'forwards' });
        inn.onfinish = () => { out.cancel(); inn.cancel(); busy = false; stage.scrollLeft = 0; };
        for (let i = 0; i < 12; i++) heartAt(innerWidth * DPR * (0.2 + Math.random() * 0.6), innerHeight * DPR * (0.5 + Math.random() * 0.3));
      };
    };
    next.onclick = () => turn(1);
    prev.onclick = () => turn(-1);
    // telefonda kaydırarak da çevrilir
    let sx = null;
    paper.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    paper.addEventListener('touchend', (e) => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) turn(dx < 0 ? 1 : -1);
      sx = null;
    });
    again.onclick = () => { heartsOn = false; giftStep(); };
    render();
  }

  // Hediye: kutu sallanır, dokununca açılır → yarın birlikte oynanacak yeni harita
  function giftStep() {
    const el = show(`<h2>Bir hediye daha var…</h2><div class="gift">🎁</div><p class="small">açmak için kutuya dokun</p>`);
    const box = el.querySelector('.gift');
    box.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-10deg)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(0)' }],
      { duration: 600, iterations: Infinity, easing: 'ease-in-out' });
    box.onclick = () => {
      box.onclick = null;
      sfx(700, 0.3, 'triangle', 0.07);
      box.getAnimations().forEach((a) => a.cancel());
      box.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 450, fill: 'forwards' })
        .onfinish = () => {
          confetti(200);
          fwOn = true;
          heartsOn = true;
          const e2 = show(`<div class="map">🗺️</div>
            <h1>Yeni bir haritamız var!</h1>
            <h2>“${B.name} ${B.age}” 🎂</h2>
            <p>Yarın beraber oynayacağımız, sadece senin için yapılmış bir harita:<br>
              22 mum, soru kapıları, balonlar, gizli odalar<br>ve en sonda kocaman bir pasta 🎂</p>
            <p>Ama tek başına olmaz, <b>ikimiz birlikte</b> oynayacağız 💞</p>
            <p class="small">Yarın görüşünce 😌</p>
            <button class="ghost re">💌 Mektubu tekrar oku</button><button class="ghost again">🎂 Pastayı tekrar üfle</button>`);
          e2.querySelector('.map').animate([{ transform: 'scale(.2) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1.2) rotate(8deg)', opacity: 1 }, { transform: 'none' }],
            { duration: 800, easing: 'ease-out' });
          e2.querySelector('.re').onclick = () => { fwOn = false; letterStep(); };
          e2.querySelector('.again').onclick = () => { heartsOn = false; fwOn = false; parts = []; cakeStep(); };
        };
    };
  }

  function esc(s) { return String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
  function close() {
    root.style.transition = 'opacity .6s';
    root.style.opacity = 0;
    setTimeout(() => root.remove(), 650);
    G.bdayOverlay = false;
  }

  G.bdayOverlay = true;
  if (testSec > 0 || (!force && target > now)) countdown(); else intro();
})();
