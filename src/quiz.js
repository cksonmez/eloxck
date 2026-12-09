// Soru kartı 🎂❓ — oyundaki soru kapıları ve sorular.html test sayfası aynı kartı kullanır.
//   G.quizUI(Q, { n, state, onClose(ok), onWrong })
//   onWrong: verilirse yanlış cevapta kart kapanır ve bu çağrılır (oyunda: geri gönderme)
//   Q:     G.BDAY.questions içindeki bir soru
//   state: { wrong } yanlış sayısı (kart kapanıp açılsa da ipucu için hatırlanır)
window.G = window.G || {};

G.quizImg = (p) => (/[/.]/.test(p) ? p : `assets/memories/${p}.jpg`);

// soruların resimlerini önceden indir (kart açılınca beklemesin)
G.quizPreload = function () {
  if (G._quizPre) return;
  G._quizPre = [];
  const qs = (G.BDAY && G.BDAY.questions) || {};
  Object.values(qs).forEach((Q) => {
    const srcs = [Q.photo && G.quizImg(Q.photo)].concat((Q.options || []).map((x) => x && x.img));
    srcs.filter(Boolean).forEach((src) => { const im = new Image(); im.src = src; G._quizPre.push(im); });
  });
};

// cevap karşılaştırma: harf/boşluk/noktalama fark etmez; sayı cevaplarda yalnız rakamlar
G.quizMatch = function (answers, input) {
  const norm = (s) => String(s).toLocaleLowerCase('tr').replace(/[\s.,'’!?\-]/g, '');
  const v = norm(input);
  if (!v) return false;
  return (answers || []).some((a) => {
    const n = norm(a);
    if (/^\d+$/.test(n)) {
      const m = String(input).match(/\d+(?:[.,]\d+)*/); // yazılan ilk sayı: "19 Ağustos 2026" → 19
      return !!m && m[0].replace(/\D/g, '') === n;
    }
    return v === n || (n.length >= 5 && v.includes(n));
  });
};

G.quizUI = function (Q, o = {}) {
  G.bdayCss();
  const state = o.state || { wrong: 0 };
  const sfx = (n) => G.sfx && G.sfx(n);
  const yay = () => G.jingle && G.jingle([659, 784, 1047, 1319], 0.09);
  const el = document.createElement('div');
  el.className = 'bq';
  const isText = !Q.options;
  const imgOpts = !isText && Q.options.some((x) => x && x.img);
  const L = 'ABCD';
  const photo = Q.photo ? `<img class="ph" src="${G.quizImg(Q.photo)}" alt="">` : '';
  el.innerHTML = `<div class="card${imgOpts ? ' wide' : ''}">${photo}<div class="num">❓ Soru ${o.n || ''}</div><div class="q"></div>
    ${isText ? `<div class="inrow"><input type="text" autocomplete="off" spellcheck="false" placeholder="${Q.suffix ? '…' : 'cevabı yazın, Enter ↵'}">${Q.suffix ? '<span class="suf"></span>' : ''}</div>${Q.suffix ? '<div class="sub">yazın, Enter ↵</div>' : ''}`
      : `<div class="opts${imgOpts ? ' grid' : ''}">${Q.options.map((x, i) => `<div class="opt" data-i="${i}"><span class="mk e">🔱</span>${
        x && x.img ? `<img src="${x.img}" alt=""><span class="lt">${L[i]}</span>` : '<span class="tx"></span>'}<span class="mk c">🏹</span></div>`).join('')}</div>
         <div class="who"><span class="pe"></span><span class="pc"></span></div>`}
    ${o.onWrong ? '<div class="warn">⚠️ Dikkat: yanlış cevap sizi geride bir kontrol noktasına gönderir</div>' : ''}
    <div class="msg"></div><div class="hint"></div><div class="foot">Esc: kapat</div></div>`;
  const qEl = el.querySelector('.q');
  qEl.textContent = Q.q;
  if (Q.q.length > 110) qEl.classList.add('long');
  if (Q.suffix) el.querySelector('.suf').textContent = Q.suffix;
  if (!isText) el.querySelectorAll('.opt .tx').forEach((s) => { s.textContent = Q.options[+s.parentNode.dataset.i]; });
  document.body.appendChild(el);
  const card = el.querySelector('.card');
  const msg = el.querySelector('.msg');
  const hint = el.querySelector('.hint');
  const say = (m, cls) => { msg.textContent = m; msg.className = 'msg ' + (cls || ''); };
  const showHint = () => { if (state.wrong >= 2 && Q.hint) hint.textContent = '💡 ' + Q.hint; };
  showHint();
  let busy = false; // yanlış cevaptan sonra kart kapanırken
  const shake = () => { card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); };
  // anlaşamadılar: cevap sayılmaz
  const nudge = (m) => { say(m, 'bad'); sfx('hurt'); shake(); };
  const wrong = (m) => {
    state.wrong++;
    sfx('hurt');
    shake();
    if (o.onWrong) {
      busy = true;
      say('Yanlış 💔 Geri dönüyorsunuz…', 'bad');
      setTimeout(() => { close(false); o.onWrong(); }, 1800);
      return;
    }
    say(m, 'bad');
    showHint();
  };
  let closed = false;
  const close = (ok) => {
    if (closed) return;
    closed = true;
    removeEventListener('keydown', onKey, true);
    el.remove();
    if (o.onClose) o.onClose(ok);
  };
  const right = () => { say('Doğru! 💞', 'good'); yay(); setTimeout(() => close(true), 1100); };
  const sel = [0, 0], lock = [false, false]; // [Elif, Çağrı]
  const draw = () => {
    el.querySelectorAll('.opt').forEach((x, i) => {
      x.querySelector('.e').style.visibility = sel[0] === i ? 'visible' : 'hidden';
      x.querySelector('.c').style.visibility = sel[1] === i ? 'visible' : 'hidden';
      x.classList.toggle('le', lock[0] && sel[0] === i);
      x.classList.toggle('lc', lock[1] && sel[1] === i);
    });
    const ar = imgOpts ? 'A/D' : 'W/S', ar2 = imgOpts ? '←/→' : '↑/↓';
    el.querySelector('.pe').textContent = lock[0] ? 'Elif kilitledi ✔' : `Elif: ${ar} seç · F kilitle`;
    el.querySelector('.pc').textContent = lock[1] ? 'Çağrı kilitledi ✔' : `Çağrı: ${ar2} seç · K kilitle`;
  };
  const check = () => {
    if (!(lock[0] && lock[1])) { say(lock[0] || lock[1] ? 'Diğerini bekliyoruz… 👀' : ''); return; }
    if (sel[0] !== sel[1]) { lock[0] = lock[1] = false; draw(); nudge('Aynı şıkkı seçmediniz 🙈 Anlaşın, birlikte seçin'); return; }
    if (sel[0] + 1 === Q.answer) { right(); return; }
    lock[0] = lock[1] = false; draw(); wrong('Yanlış 💔 Bir daha düşünün');
  };
  const n = isText ? 0 : Q.options.length;
  const onKey = (e) => {
    if (closed) return;
    const k = e.code;
    if (busy) { e.preventDefault(); return; }
    if (k === 'Escape') { e.preventDefault(); close(false); return; }
    if (isText) {
      if (k === 'Enter' || k === 'NumpadEnter') {
        e.preventDefault();
        const inp = el.querySelector('input');
        if (!inp.value.trim() || msg.classList.contains('good')) return;
        if (G.quizMatch(Q.answers, inp.value)) right();
        else wrong('Olmadı 💔 Bir daha deneyin');
      }
      return;
    }
    const map = { KeyW: [0, -1], KeyS: [0, 1], KeyA: [0, -1], KeyD: [0, 1], ArrowUp: [1, -1], ArrowDown: [1, 1], ArrowLeft: [1, -1], ArrowRight: [1, 1] };
    if (map[k]) { const [w, d] = map[k]; if (!lock[w]) { sel[w] = (sel[w] + d + n) % n; sfx('click'); draw(); } e.preventDefault(); return; }
    if (k === 'KeyF' || k === 'KeyG') { lock[0] = !lock[0]; sfx('click'); draw(); check(); e.preventDefault(); }
    if (k === 'KeyK' || k === 'KeyL' || k === 'Numpad2') { lock[1] = !lock[1]; sfx('click'); draw(); check(); e.preventDefault(); }
  };
  addEventListener('keydown', onKey, true);
  el.querySelector('.foot').onclick = () => close(false);
  if (isText) setTimeout(() => el.querySelector('input').focus(), 50);
  else {
    // fareyle / dokunarak: ikisi adına birden seçer (yedek yol)
    el.querySelectorAll('.opt').forEach((x, i) => { x.onclick = () => { if (busy || msg.classList.contains('good')) return; sel[0] = sel[1] = i; lock[0] = lock[1] = true; draw(); check(); }; });
    draw();
  }
  return { close };
};

// Soru ve mektup kartlarının görünüşü
G.bdayCss = function () {
  if (document.getElementById('bq-css')) return;
  const s = document.createElement('style');
  s.id = 'bq-css';
  s.textContent = `
  .bq{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:#1b1030aa;font-family:"Trebuchet MS","Segoe UI",sans-serif}
  .bq .card{background:#fffaf3;color:#3b2050;border:6px solid #ff8fb1;border-radius:18px;padding:22px 26px;width:min(90vw,640px);max-height:94vh;overflow-y:auto;box-sizing:border-box;
    box-shadow:0 14px 50px #000a;text-align:center;animation:bqpop .45s cubic-bezier(.2,1.5,.4,1)}
  .bq .card.wide{width:min(96vw,1000px);padding:16px 20px}
  .bq img.ph{max-width:100%;max-height:42vh;border-radius:10px;display:block;margin:0 auto 12px;box-shadow:0 4px 14px #0003}
  .bq .card.wide img.ph{max-height:26vh}
  .bq .num{color:#c2185b;font-weight:bold;font-size:18px}
  .bq .q{font-size:26px;font-weight:bold;margin:8px 0 16px;line-height:1.3}
  .bq .q.long{font-size:21px}
  .bq .opt{position:relative;display:flex;align-items:center;gap:10px;background:#f3e8ff;border:3px solid #d8c4f5;border-radius:12px;padding:10px 12px;margin:8px 0;font-size:21px;cursor:pointer}
  .bq .opt .tx{flex:1}
  .bq .opt .mk{font-size:22px;width:28px}
  .bq .opt.le{border-color:#ff4d7d;background:#ffe3ee}
  .bq .opt.lc{border-color:#3b82f6;background:#e3efff}
  .bq .opt.le.lc{border-color:#c084fc;background:linear-gradient(90deg,#ffe3ee,#e3efff)}
  .bq .opts.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
  .bq .opts.grid .opt{margin:0;padding:6px;display:block}
  .bq .opts.grid .opt img{width:100%;aspect-ratio:600/836;max-height:34vh;object-fit:contain;border-radius:8px;display:block;margin:0 auto}
  .bq .opts.grid .opt .mk{position:absolute;top:2px;width:auto;font-size:26px;filter:drop-shadow(0 1px 2px #000a)}
  .bq .opts.grid .opt .e{left:6px}.bq .opts.grid .opt .c{right:6px}
  .bq .opts.grid .opt .lt{display:block;font-weight:bold;margin-top:4px}
  .bq .opts.grid .opt.le,.bq .opts.grid .opt.lc{transform:scale(1.03)}
  @media (max-width:700px){.bq .opts.grid{grid-template-columns:1fr 1fr}.bq .opts.grid .opt img{max-height:30vh}}
  .bq .who{display:flex;justify-content:space-between;font-size:15px;margin-top:8px}
  .bq .pe{color:#c2185b}.bq .pc{color:#1d4ed8}
  .bq input{font:inherit;font-size:24px;width:90%;padding:10px 14px;border:3px solid #c084fc;border-radius:12px;text-align:center;outline:none;box-sizing:border-box}
  .bq .inrow{display:flex;align-items:center;justify-content:center;gap:12px}
  .bq .inrow .suf{font-size:26px;font-weight:bold;color:#7c3aed;white-space:nowrap}
  .bq .inrow:has(.suf) input{width:110px;flex:none}
  .bq .sub{color:#9b8bb4;font-size:14px;margin-top:6px}
  .bq .warn{color:#be123c;font-size:14px;margin-top:10px;font-weight:bold}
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
