/**
 * Grand Aerial Royal Fireworks Canvas Engine (60fps, Zero Allocation Trails).
 * Renders large sky-filling bursts: Royal Chrysanthemums, Golden Weeping Willows,
 * Double Sapphire & Gold Crowns, and Starlight Crackle shells synchronized with stereo sound callbacks.
 */
export class RoyalFireworksCanvas {
  constructor(canvas, { onRocketLaunch = () => {}, onRocketBurst = () => {} } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onRocketLaunch = onRocketLaunch;
    this.onRocketBurst = onRocketBurst;

    this.rockets = [];
    this.sparks = [];
    this.flashes = [];
    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    this._raf = null;
    this._lastTime = 0;
    this._showActiveUntil = 0;
    this._nextSpawnAt = 0;
    this._queuedTimers = [];

    this.palettes = [
      ["#FFF7D6", "#F6D574", "#D4AF37"], // Burnished Champagne Gold
      ["#DBEAFE", "#60A5FA", "#2563EB"], // Royal Sapphire Electric
      ["#FEF08A", "#93C5FD", "#D4AF37"], // Sapphire & Gold Crown
      ["#FFFFFF", "#BAE6FD", "#F59E0B"], // Diamond Starlight
    ];

    this.resize();
    window.addEventListener("resize", () => this.resize());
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

  /** Launch a grand 7-second opening aerial fireworks show */
  launchShow(durationMs = 7000) {
    this._clearQueued();
    const now = performance.now();
    this._showActiveUntil = Math.max(this._showActiveUntil, now + durationMs);
    this._nextSpawnAt = now + 520;

    // Choreographed grand opening triple-shell salvo
    this.spawnRocket(0.24, 0.21, 0, "doubleRing");
    this._queuedTimers.push(setTimeout(() => this.spawnRocket(0.52, 0.14, 2, "chrysanthemum"), 170));
    this._queuedTimers.push(setTimeout(() => this.spawnRocket(0.76, 0.22, 1, "willow"), 340));

    this._ensureLoop();
  }

  /** Trigger a dramatic grand salvo from the Finale Fireworks button */
  triggerCelebrationBurst() {
    this._clearQueued();
    const now = performance.now();
    this._showActiveUntil = Math.max(this._showActiveUntil, now + 5200);
    this._nextSpawnAt = now + 480;

    this.spawnRocket(0.22 + Math.random() * 0.08, 0.18 + Math.random() * 0.08, 0, "doubleRing");
    this._queuedTimers.push(
      setTimeout(() => this.spawnRocket(0.5, 0.13 + Math.random() * 0.06, 2, "crackle"), 140)
    );
    this._queuedTimers.push(
      setTimeout(() => this.spawnRocket(0.74 + Math.random() * 0.08, 0.2, 1, "willow"), 290)
    );

    this._ensureLoop();
  }

  stopAll() {
    this._clearQueued();
    this._showActiveUntil = 0;
    this.rockets.length = 0;
    this.sparks.length = 0;
    this.flashes.length = 0;
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = null;
    }
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  _clearQueued() {
    this._queuedTimers.forEach((t) => clearTimeout(t));
    this._queuedTimers.length = 0;
  }

  spawnRocket(
    normX = 0.2 + Math.random() * 0.6,
    normTargetY = 0.12 + Math.random() * 0.22,
    paletteIdx = -1,
    forcedStyle = null
  ) {
    const startX = this.width * (normX + (Math.random() - 0.5) * 0.08);
    const startY = this.height * 0.92;
    const targetX = this.width * normX;
    const targetY = this.height * normTargetY;
    const travelFrames = 22 + Math.random() * 10;
    const chosenPalette =
      paletteIdx >= 0
        ? this.palettes[paletteIdx % this.palettes.length]
        : this.palettes[Math.floor(Math.random() * this.palettes.length)];

    const styles = ["chrysanthemum", "willow", "doubleRing", "crackle"];
    const style = forcedStyle || styles[Math.floor(Math.random() * styles.length)];

    this.rockets.push({
      x: startX,
      y: startY,
      prevX: startX,
      prevY: startY,
      prev2X: startX,
      prev2Y: startY,
      vx: (targetX - startX) / travelFrames,
      vy: (targetY - startY) / travelFrames,
      targetY,
      normX,
      palette: chosenPalette,
      style,
    });

    const pan = (normX - 0.5) * 1.4;
    this.onRocketLaunch(pan);
    this._ensureLoop();
  }

  _detonateRocket(rocket) {
    const { x, y, normX, palette, style } = rocket;

    // Bright sky-illuminating atmospheric flash
    this.flashes.push({
      x,
      y,
      radius: style === "doubleRing" ? 148 : 122,
      alpha: 0.48,
      color: palette[1],
    });

    const pan = (normX - 0.5) * 1.4;
    this.onRocketBurst(pan, style);

    // Big aerial shell sizes ("barha patakha")
    const count =
      style === "doubleRing"
        ? 72
        : style === "willow"
        ? 64
        : style === "crackle"
        ? 68
        : 62;

    const baseSpeed =
      style === "willow" ? 5.2 : style === "doubleRing" ? 6.4 : 6.0;

    for (let i = 0; i < count; i++) {
      const isOuter = style === "doubleRing" && i % 2 === 0;
      const isInnerCore = style === "crackle" && i % 4 === 0;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;

      const speedFactor =
        style === "doubleRing"
          ? isOuter
            ? 1.0 + Math.random() * 0.22
            : 0.48 + Math.random() * 0.12
          : isInnerCore
          ? 0.25 + Math.random() * 0.2
          : 0.42 + Math.random() * 0.72;

      const speed = baseSpeed * speedFactor;
      const color =
        style === "doubleRing"
          ? isOuter
            ? palette[2]
            : palette[0]
          : palette[i % palette.length];

      this.sparks.push({
        x,
        y,
        prevX: x,
        prevY: y,
        prev2X: x,
        prev2Y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        drag: style === "willow" ? 0.964 : 0.946,
        gravity: style === "willow" ? 0.075 : 0.058,
        alpha: 1,
        decay:
          style === "willow"
            ? 0.009 + Math.random() * 0.006
            : 0.013 + Math.random() * 0.009,
        size: style === "willow" ? 2.1 : 2.5,
        color,
        strobe: style === "crackle" || isInnerCore,
      });
    }
  }

  _ensureLoop() {
    if (this._raf) return;
    this._lastTime = performance.now();
    const tick = (now) => {
      const dt = Math.min(34, now - this._lastTime) / 16.667;
      this._lastTime = now;
      this._updateAndRender(now, dt);

      const hasWork =
        now < this._showActiveUntil ||
        this.rockets.length > 0 ||
        this.sparks.length > 0 ||
        this.flashes.length > 0;

      if (hasWork) {
        this._raf = requestAnimationFrame(tick);
      } else {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this._raf = null;
      }
    };
    this._raf = requestAnimationFrame(tick);
  }

  _updateAndRender(now, dt) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    if (now < this._showActiveUntil && now >= this._nextSpawnAt) {
      this.spawnRocket(0.18 + Math.random() * 0.64, 0.12 + Math.random() * 0.22);
      if (Math.random() > 0.45) {
        this._queuedTimers.push(
          setTimeout(() => {
            if (performance.now() < this._showActiveUntil) {
              this.spawnRocket(0.18 + Math.random() * 0.64, 0.14 + Math.random() * 0.22);
            }
          }, 160)
        );
      }
      this._nextSpawnAt = now + 540 + Math.random() * 380;
    }

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // Sky-illuminating explosion flashes
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i];
      ctx.globalAlpha = f.alpha * 0.35;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = f.alpha * 0.72;
      ctx.fillStyle = "#FFF9DB";
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius * 0.36, 0, Math.PI * 2);
      ctx.fill();

      f.alpha -= 0.038 * dt;
      f.radius += 2.2 * dt;
      if (f.alpha <= 0) this.flashes.splice(i, 1);
    }

    // Ascending luminous rockets
    ctx.lineCap = "round";
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.prev2X = r.prevX;
      r.prev2Y = r.prevY;
      r.prevX = r.x;
      r.prevY = r.y;

      r.x += r.vx * dt;
      r.y += r.vy * dt;

      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = "#F7E092";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(r.prev2X, r.prev2Y);
      ctx.lineTo(r.x, r.y);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
      ctx.fill();

      if (r.y <= r.targetY) {
        this._detonateRocket(r);
        this.rockets.splice(i, 1);
      }
    }

    // Expanding aerial star trails & crackle sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.prev2X = s.prevX;
      s.prev2Y = s.prevY;
      s.prevX = s.x;
      s.prevY = s.y;

      const dragFactor = Math.pow(s.drag, dt);
      s.vx *= dragFactor;
      s.vy = s.vy * dragFactor + s.gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.alpha -= s.decay * dt;

      if (s.alpha <= 0.02) {
        this.sparks.splice(i, 1);
        continue;
      }

      const flicker = s.strobe && Math.random() > 0.65 ? 0.25 : 1;
      ctx.globalAlpha = s.alpha * flicker;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.size;
      ctx.beginPath();
      ctx.moveTo(s.prev2X, s.prev2Y);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();

      if (s.alpha > 0.35) {
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }
}
