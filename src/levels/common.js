// HARİTALAR: her harita kendi dosyasında (stadyum.js, orman.js, istanbul.js) G.LEVELS listesine eklenir.
// Kutu koordinatları: [x, y, genişlik, yükseklik]; x,y sol üst köşe, y aşağı doğru artar.
// Zeminin 5. değeri zemin türü: grass · forest · track · concrete · cobble · pier · stage
G.LEVELS = [];

// Zemin türü → [gövde dokusu, üst şerit dokusu, gölge]
G.GROUND_STYLES = {
  grass: ['dirt', 'grass', true],
  forest: ['dirt', 'grassDark', true],
  track: ['trackBase', 'trackTop', false],
  concrete: ['concrete', 'concreteTop', false],
  cobble: ['cobble', 'cobbleTop', true],
  pier: ['pierWood', 'pierTop', false],
  stage: ['stageBase', 'stageTop', false],
};

// Haritada olmayan parçalar boş liste olsun
G.prepLevel = function (L) {
  const lists = ['ground', 'stone', 'cracked', 'oneway', 'ivy', 'boxes', 'gates', 'doors', 'levers', 'targets', 'bridges',
    'plates', 'trampolines', 'enemies', 'stars', 'checkpoints', 'signs', 'benches', 'mud', 'hurdles', 'runners',
    'water', 'ferries', 'gulls', 'decor', 'backdrops', 'texts', 'beams'];
  for (const k of lists) if (!L[k]) L[k] = [];
  L.extraClouds = Object.assign({ normal: [], zor: [] }, L.extraClouds);
  L.theme = Object.assign({ ground: 'grass', stone: 'stone', plank: 'plank', trampoline: 'trampoline' }, L.theme);
  return L;
};

// Haritanın fotoğraf arka planı yüklendiyse onun anahtarı
G.photoKey = function (scene, L) {
  const id = (L.theme && L.theme.photo) || L.id;
  return ['png', 'jpg', 'jpeg'].map((e) => `map_${id}_${e}`).find((k) => scene.textures.exists(k)) || null;
};

// Haritayı başlat (arka plan + oyun + ekran yazıları birlikte)
G.startLevel = function (idx) {
  setTimeout(() => {
    const sm = G.game.scene;
    G.levelIndex = idx;
    for (const k of ['bg', 'game', 'ui', 'title']) if (sm.isActive(k) || sm.isPaused(k)) sm.stop(k);
    sm.start('bg', { level: idx });
    sm.start('game', { level: idx });
    sm.start('ui', { level: idx });
  }, 0);
};

// Harita seçim ekranına dön
G.toMenu = function () {
  setTimeout(() => {
    const sm = G.game.scene;
    for (const k of ['bg', 'game', 'ui']) if (sm.isActive(k) || sm.isPaused(k)) sm.stop(k);
    sm.start('title', { select: G.levelIndex || 0 });
  }, 0);
};

// ZORLUK: modlar arasındaki tek fark kavga bulutu sayısı.
// Kolay: haritanın kendi bulutları (enemies) · Normal: + extraClouds.normal · Zor: + extraClouds.normal + extraClouds.zor
G.DIFFS = [
  { id: 'kolay', name: 'Kolay', color: '#7dff9a', desc: 'az kavga bulutu' },
  { id: 'normal', name: 'Normal', color: '#ffd166', desc: 'biraz daha fazla' },
  { id: 'zor', name: 'Zor', color: '#ff6b8b', desc: 'her yer kavga bulutu' },
];
G.difficulty = {
  get() { try { const d = localStorage.getItem('eloxck_diff'); return G.DIFFS.some((x) => x.id === d) ? d : 'normal'; } catch (e) { return 'normal'; } },
  set(id) { try { localStorage.setItem('eloxck_diff', id); } catch (e) { /* gizli sekme vb. */ } },
  info() { const id = this.get(); return G.DIFFS.find((x) => x.id === id); },
  // bu haritada bu zorlukta çıkacak bulutlar
  clouds(L) {
    const d = this.get();
    return L.enemies.concat(d !== 'kolay' ? L.extraClouds.normal : [], d === 'zor' ? L.extraClouds.zor : []);
  },
};

// Bitirilen haritalar tarayıcıda saklanır (harita seçiminde ✔ görünür)
G.progress = {
  done(id) { try { return localStorage.getItem('eloxck_done_' + id) === '1'; } catch (e) { return false; } },
  mark(id) { try { localStorage.setItem('eloxck_done_' + id, '1'); } catch (e) { /* gizli sekme vb. */ } },
};
