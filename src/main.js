// Yazılar da ekran çözünürlüğünde çizilsin (bulanık olmasın)
(() => {
  const F = Phaser.GameObjects.GameObjectFactory.prototype;
  const text = F.text;
  F.text = function (...args) { return text.apply(this, args).setResolution(G.RES); };
})();

G.game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  // çizim boyutu ekranın piksellerine göre (G.RES); oyunun içindeki koordinatlar yine 1280x720
  width: Math.round(G.W * G.RES),
  height: Math.round(G.H * G.RES),
  backgroundColor: '#8fd3ff',
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: G.GRAVITY }, debug: false },
  },
  input: { gamepad: true },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [G.BootScene, G.TitleScene, G.BgScene, G.GameScene, G.UIScene],
});
