/**
 * Lightweight Royal Sapphire & Gold Stardust Canvas.
 * Pre-renders offscreen glow sprites once so every animation frame has zero gradient allocations.
 */
export class StardustCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.motes = [];
    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this._raf = null;
    this._running = false;

    this.sprites = [
      this._buildSprite("245, 214, 123"),
      this._buildSprite("125, 179, 255"),
    ];

    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  _buildSprite(rgb) {
    const size = 24;
    const off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    const octx = off.getContext("2d");
    const c = size / 2;
    const grad = octx.createRadialGradient(c, c, 0, c, c, c);
    grad.addColorStop(0, `rgba(${rgb}, 0.95)`);
    grad.addColorStop(0.45, `rgba(${rgb}, 0.35)`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    octx.fillStyle = grad;
    octx.fillRect(0, 0, size, size);
    return off;
  }

  resize() {
    const parent = this.canvas.parentElement;
    this.width = parent ? parent.clientWidth : window.innerWidth;
    this.height = parent ? parent.clientHeight : window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  start(count = 18) {
    this.motes = Array.from({ length: count }, () => this._createMote(true));
    if (!this._running) {
      this._running = true;
      this._loop();
    }
  }

  _createMote(randomY = false) {
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : this.height + 10,
      size: 7 + Math.random() * 11,
      vy: -(0.22 + Math.random() * 0.38),
      vx: (Math.random() - 0.5) * 0.2,
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: 0.02 + Math.random() * 0.02,
      baseAlpha: 0.3 + Math.random() * 0.5,
      spriteIdx: Math.random() > 0.68 ? 1 : 0,
    };
  }

  _loop() {
    if (!this._running) return;
    if (document.hidden) {
      this._raf = requestAnimationFrame(() => this._loop());
      return;
    }

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      m.phase += m.phaseSpeed;
      m.x += m.vx + Math.sin(m.phase) * 0.16;
      m.y += m.vy;

      if (m.y < -16 || m.x < -16 || m.x > this.width + 16) {
        this.motes[i] = this._createMote(false);
        continue;
      }

      ctx.globalAlpha = m.baseAlpha * (0.55 + 0.45 * Math.sin(m.phase * 1.3));
      const half = m.size / 2;
      ctx.drawImage(this.sprites[m.spriteIdx], m.x - half, m.y - half, m.size, m.size);
    }

    ctx.globalAlpha = 1;
    this._raf = requestAnimationFrame(() => this._loop());
  }
}
