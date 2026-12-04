// Küçük ses efektleri: dosya yerine kodla üretilen "bip" sesleri.
// Sonra gerçek ses dosyalarıyla değiştirebiliriz.
G.audio = {
  ctx: null,
  muted: false,
  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
};

G.SFX = {
  jump:   { f0: 300, f1: 600,  d: 0.12, type: 'square',   v: 0.04 },
  flip:   { f0: 400, f1: 1200, d: 0.25, type: 'triangle', v: 0.07 },
  arrow:  { f0: 900, f1: 300,  d: 0.12, type: 'sawtooth', v: 0.03 },
  thunk:  { f0: 180, f1: 60,   d: 0.12, type: 'square',   v: 0.07 },
  star:   { f0: 700, f1: 1400, d: 0.3,  type: 'triangle', v: 0.08 },
  hit:    { f0: 500, f1: 100,  d: 0.15, type: 'square',   v: 0.05 },
  hurt:   { f0: 300, f1: 80,   d: 0.25, type: 'sawtooth', v: 0.04 },
  bounce: { f0: 200, f1: 900,  d: 0.2,  type: 'sine',     v: 0.1 },
  open:   { f0: 120, f1: 400,  d: 0.5,  type: 'triangle', v: 0.08 },
  pop:    { f0: 600, f1: 200,  d: 0.15, type: 'sine',     v: 0.08 },
  break:  { f0: 150, f1: 40,   d: 0.35, type: 'sawtooth', v: 0.08 },
  throw:  { f0: 250, f1: 700,  d: 0.18, type: 'triangle', v: 0.06 },
  click:  { f0: 800, f1: 500,  d: 0.06, type: 'square',   v: 0.04 },
};

G.sfx = function (name) {
  const a = G.audio.ctx;
  const p = G.SFX[name];
  if (!a || !p || G.audio.muted) return;
  const t = a.currentTime;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = p.type;
  o.frequency.setValueAtTime(p.f0, t);
  o.frequency.exponentialRampToValueAtTime(p.f1, t + p.d);
  g.gain.setValueAtTime(p.v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + p.d);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + p.d + 0.02);
};

G.jingle = function (notes, step = 0.12) {
  const a = G.audio.ctx;
  if (!a || G.audio.muted) return;
  notes.forEach((f, i) => {
    const t = a.currentTime + i * step;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + step * 1.8);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + step * 2);
  });
};
