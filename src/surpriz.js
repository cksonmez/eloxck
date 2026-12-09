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

  if (!force && !(testSec > 0) && !(now >= start && now < end) && !soon) return;

  const css = `
  #bday{position:fixed;inset:0;z-index:50;overflow:hidden;color:#fff;font-family:"Trebuchet MS","Segoe UI",sans-serif;
    background:radial-gradient(ellipse at 50% 110%,#7a3d7a 0%,#3a1f5c 45%,#160b2b 100%);display:flex;align-items:center;justify-content:center;
    -webkit-user-select:none;user-select:none;touch-action:manipulation}
  #bday canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  #bday .stage{position:relative;z-index:2;text-align:center;width:min(92vw,720px);max-height:100%;overflow-y:auto;padding:4vh 0}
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
  let fwOn = false, t0 = performance.now();
  (function loop(t) {
    ctx2.clearRect(0, 0, W, H);
    for (const s of stars) {
      ctx2.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t / 900 + s.p));
      ctx2.fillStyle = '#fff';
      ctx2.beginPath(); ctx2.arc(s.x * W, s.y * H, s.r * DPR, 0, 7); ctx2.fill();
    }
    ctx2.globalAlpha = 1;
    if (fwOn && Math.random() < 0.035) firework(W * (0.15 + Math.random() * 0.7), H * (0.1 + Math.random() * 0.35));
    parts = parts.filter((p) => p.life > 0 && p.y < H + 40);
    for (const p of parts) {
      p.life--;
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
  function show(html) { stage.innerHTML = `<div class="fade">${html}</div>`; return stage.firstChild; }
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

  function letterStep() {
    const L = B.letter;
    const img = L.photo ? `<img src="assets/memories/${L.photo}.jpg" alt="">` : '';
    const el = show(`<div class="letter">${img}<h3>${esc(L.title)}</h3><div>${esc(L.text)}</div><div class="from">— ${esc(L.from)} 💖</div></div>
      <button class="ghost again">🎂 Pastayı tekrar üfle</button>`);
    confetti(80);
    el.querySelector('.again').onclick = () => { fwOn = false; parts = []; cakeStep(); };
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
