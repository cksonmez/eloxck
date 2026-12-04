// Her oyuncunun girişini (klavye + kumanda) tek bir yerde okur.
// Her karede: left/right/up/down/speed/attack/special
// + bunların ...Pressed (yeni basıldı) ve ...Released (yeni bırakıldı) halleri.
G.Controls = class Controls {
  constructor(scene, who, padIndex) {
    this.scene = scene;
    this.padIndex = padIndex;
    const kb = scene.input.keyboard;
    const KC = Phaser.Input.Keyboard.KeyCodes;
    this.keys = {};
    for (const [act, names] of Object.entries(G.KEYS[who])) {
      this.keys[act] = names.map((n) => kb.addKey(KC[n]));
    }
    this.prev = {};
  }

  getPad() {
    const gp = this.scene.input.gamepad;
    if (!gp || !gp.total) return null;
    return gp.getPad(this.padIndex) || null;
  }

  poll() {
    const s = {};
    for (const act in this.keys) s[act] = this.keys[act].some((k) => k.isDown);
    const pad = this.getPad();
    if (pad) {
      const ax = pad.leftStick ? pad.leftStick.x : 0;
      const ay = pad.leftStick ? pad.leftStick.y : 0;
      s.left = s.left || pad.left || ax < -0.4;
      s.right = s.right || pad.right || ax > 0.4;
      s.up = s.up || pad.up || pad.A || ay < -0.6;
      s.down = s.down || pad.down || ay > 0.6;
      s.speed = s.speed || pad.R1 || pad.L1 || pad.R2 > 0.3 || pad.L2 > 0.3;
      s.attack = s.attack || pad.X;
      s.special = s.special || pad.B || pad.Y;
    }
    const out = Object.assign({}, s);
    for (const act in s) {
      out[act + 'Pressed'] = s[act] && !this.prev[act];
      out[act + 'Released'] = !s[act] && !!this.prev[act];
    }
    this.prev = s;
    return out;
  }
};
