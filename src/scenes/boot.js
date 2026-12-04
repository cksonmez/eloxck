G.BootScene = class BootScene extends Phaser.Scene {
  constructor() { super('boot'); }

  preload() {
    // Kendi çizimleriniz varsa yükle; olmayan dosyalar sessizce atlanır.
    this.load.on('loaderror', () => {});
    // Resimler değişince tarayıcı eski halini göstermesin diye her açılışta taze yükle
    const v = '?v=' + Date.now();
    for (const who of ['p1', 'p2']) {
      for (const pose of G.ART[who].poses) {
        for (const ext of ['png', 'jpg']) this.load.image(`raw_${who}_${pose}_${ext}`, G.ART[who].dir + pose + '.' + ext + v);
      }
    }
    this.load.image('kapak', 'assets/kapak.png' + v); // ikinizin birlikte olduğu kapak resmi (isteğe bağlı)
    this.load.image('kapak_jpg', 'assets/kapak.jpg' + v);
    // Anı fotoğrafları: assets/memories/<ad>.jpg (haritalardaki stars listesinde photo: '<ad>')
    for (const L of G.LEVELS) for (const s of L.stars || []) if (s.photo) this.load.image('mem_' + s.photo, `assets/memories/${s.photo}.jpg` + v);
    // Harita fotoğrafları (isteğe bağlı): assets/maps/stadyum.jpg, orman.jpg, istanbul.jpg
    for (const L of G.LEVELS) {
      const id = (L.theme && L.theme.photo) || L.id;
      for (const ext of ['png', 'jpg', 'jpeg']) this.load.image(`map_${id}_${ext}`, `assets/maps/${id}.${ext}` + v);
    }
  }

  create() {
    G.loadCustomArt(this);
    G.makeTextures(this);
    G.makeMapTextures(this);
    G.usePlaceholderArt();
    this.scene.start('title');
  }
};
