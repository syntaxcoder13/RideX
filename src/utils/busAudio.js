/**
 * RideX Hero — Procedural Luxury Coach Sound Engine (Web Audio API).
 * Tuned to sound rich and clearly audible across laptop speakers, phones,
 * and headphones (not just sub-bass headphones).
 *
 * Layers:
 *   1. Coach Engine  : Fundamental + 2nd + 3rd harmonics through warm lowpass
 *                      (clearly audible 110–750 Hz rumble + deep 56 Hz body).
 *   2. Tire Asphalt  : Filtered brown/pink noise road roll scaling with speed.
 *   3. Air / Turbo   : Sweeping bandpass whoosh during brisk scroll drives.
 *   4. Brake Settle  : Crisp pneumatic air-brake hiss on arrival/stop.
 */
export class BusAudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.engineGain = null;
    this.engineFilter = null;
    this.oscA = null;
    this.oscB = null;
    this.oscC = null;
    this.tireGain = null;
    this.tireFilter = null;
    this.whooshGain = null;
    this.whooshFilter = null;
    this.noiseBuffer = null;

    this.enabled = true;
    this.lastX = null;
    this.lastTime = 0;
    this.smoothSpeed = 0;
    this.wasMoving = false;
    this.lastPuffAt = 0;
  }

  _createNoiseBuffer(ctx) {
    const duration = 2.0;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Hybrid brown + light white blend so tires & air hiss carry on small speakers
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.055 * white) / 1.055;
      data[i] = Math.max(-1, Math.min(1, last * 2.8 + white * 0.14));
    }
    return buffer;
  }

  _init() {
    if (this.ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    this.ctx = ctx;
    this.noiseBuffer = this._createNoiseBuffer(ctx);

    // Master bus with gentle safety compressor so peaks stay warm & distortion-free
    const master = ctx.createGain();
    master.gain.value = 0;
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -12;
    compressor.knee.value = 16;
    compressor.ratio.value = 3.5;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.16;
    master.connect(compressor);
    compressor.connect(ctx.destination);
    this.master = master;

    // 1. Luxury Coach Engine (3-harmonic stack tuned for real speaker audibility)
    const engineFilter = ctx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 260;
    engineFilter.Q.value = 1.4;

    const engineGain = ctx.createGain();
    engineGain.gain.value = 0.36;

    const oscA = ctx.createOscillator();
    oscA.type = 'sawtooth';
    oscA.frequency.value = 56; // Deep coach chest rumble

    const oscB = ctx.createOscillator();
    oscB.type = 'sawtooth';
    oscB.frequency.value = 112.8; // Audible diesel growl harmonic

    const oscC = ctx.createOscillator();
    oscC.type = 'triangle';
    oscC.frequency.value = 168.5; // Laptop/phone speaker presence harmonic

    const gainA = ctx.createGain();
    gainA.gain.value = 0.42;
    const gainB = ctx.createGain();
    gainB.gain.value = 0.32;
    const gainC = ctx.createGain();
    gainC.gain.value = 0.24;

    oscA.connect(gainA).connect(engineFilter);
    oscB.connect(gainB).connect(engineFilter);
    oscC.connect(gainC).connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(master);

    oscA.start();
    oscB.start();
    oscC.start();

    this.oscA = oscA;
    this.oscB = oscB;
    this.oscC = oscC;
    this.engineFilter = engineFilter;
    this.engineGain = engineGain;

    // 2. Tire Roll Bed (clearly audible road contact texture)
    const tireSrc = ctx.createBufferSource();
    tireSrc.buffer = this.noiseBuffer;
    tireSrc.loop = true;

    const tireFilter = ctx.createBiquadFilter();
    tireFilter.type = 'bandpass';
    tireFilter.frequency.value = 320;
    tireFilter.Q.value = 0.55;

    const tireGain = ctx.createGain();
    tireGain.gain.value = 0.08;

    tireSrc.connect(tireFilter);
    tireFilter.connect(tireGain);
    tireGain.connect(master);
    tireSrc.start();

    this.tireFilter = tireFilter;
    this.tireGain = tireGain;

    // 3. Aerodynamic Whoosh / Turbo Sweep
    const whooshSrc = ctx.createBufferSource();
    whooshSrc.buffer = this.noiseBuffer;
    whooshSrc.loop = true;

    const whooshFilter = ctx.createBiquadFilter();
    whooshFilter.type = 'bandpass';
    whooshFilter.frequency.value = 680;
    whooshFilter.Q.value = 0.85;

    const whooshGain = ctx.createGain();
    whooshGain.gain.value = 0.0;

    whooshSrc.connect(whooshFilter);
    whooshFilter.connect(whooshGain);
    whooshGain.connect(master);
    whooshSrc.start();

    this.whooshFilter = whooshFilter;
    this.whooshGain = whooshGain;

    return true;
  }

  _triggerBrakePuff() {
    if (!this.ctx || !this.master || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    if (now - this.lastPuffAt < 1.1) return;
    this.lastPuffAt = now;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1900;
    filter.Q.value = 0.7;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.24, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.master);

    src.start(now);
    src.stop(now + 0.4);
  }

  isRunning() {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  async enable() {
    if (!this._init()) return false;
    this.enabled = true;
    this.lastX = null;
    this.lastTime = performance.now();

    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        return false;
      }
    }
    return this.isRunning();
  }

  /**
   * Must be invoked directly inside a real user gesture (pointerdown/click/keydown/touchstart)
   * so Chrome/Safari/Edge unlock Web Audio synchronously.
   */
  unlock(inHero = true) {
    if (!this.enabled) return false;
    if (!this._init()) return false;

    const wasSuspended = this.ctx.state !== 'running';
    if (wasSuspended) {
      try {
        // Trigger resume synchronously inside the user gesture handler
        const p = this.ctx.resume();
        p?.catch?.(() => {});
      } catch {
        return false;
      }
    }

    this.lastX = null;
    this.lastTime = performance.now();

    if (wasSuspended && inHero) {
      // Give the browser a tiny tick to transition to 'running', then play a subtle confirmation puff
      setTimeout(() => {
        if (this.isRunning()) {
          this._triggerBrakePuff();
        }
      }, 60);
    }
    return this.isRunning();
  }

  update(busX, progress, inHero) {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;

    const nowMs = performance.now();
    const dt = Math.max(0.016, Math.min(0.1, (nowMs - this.lastTime) / 1000));
    this.lastTime = nowMs;

    if (this.lastX === null) {
      this.lastX = busX;
      return;
    }

    const rawVelocity = Math.abs(busX - this.lastX) / dt; // px/sec
    this.lastX = busX;

    const normalized = Math.min(
      1.6,
      rawVelocity / Math.max(460, window.innerWidth * 0.65)
    );
    this.smoothSpeed += (normalized - this.smoothSpeed) * 0.16;

    const now = this.ctx.currentTime;

    // Fade out cleanly once the white Welcome panel takes over (>0.65) or below #home
    let presence = inHero ? 1 : 0;
    if (progress > 0.64) {
      presence *= Math.max(0, 1 - (progress - 0.64) / 0.16);
    }

    // Clearly audible luxury presence even at idle, richer & fuller on drive
    const targetMaster =
      presence * (0.42 + Math.min(0.46, this.smoothSpeed * 0.36));
    this.master.gain.setTargetAtTime(targetMaster, now, 0.08);

    // Engine pitch & filter sweep clearly with scroll speed
    const baseHz = 56 + this.smoothSpeed * 52;
    this.oscA.frequency.setTargetAtTime(baseHz, now, 0.06);
    this.oscB.frequency.setTargetAtTime(baseHz * 2.01, now, 0.06);
    this.oscC.frequency.setTargetAtTime(baseHz * 3.01, now, 0.06);
    this.engineFilter.frequency.setTargetAtTime(
      260 + this.smoothSpeed * 480,
      now,
      0.07
    );
    this.engineGain.gain.setTargetAtTime(
      0.34 + this.smoothSpeed * 0.28,
      now,
      0.06
    );

    // Road/tire texture rises smoothly with movement
    this.tireFilter.frequency.setTargetAtTime(
      290 + this.smoothSpeed * 340,
      now,
      0.07
    );
    this.tireGain.gain.setTargetAtTime(
      0.06 + this.smoothSpeed * 0.42,
      now,
      0.06
    );

    // Subtle wind whoosh on brisk scrolling
    const whooshAmt = Math.max(0, this.smoothSpeed - 0.1);
    this.whooshFilter.frequency.setTargetAtTime(
      560 + whooshAmt * 1150,
      now,
      0.08
    );
    this.whooshGain.gain.setTargetAtTime(whooshAmt * 0.32, now, 0.07);

    // Trigger pneumatic brake puff right when a brisk scroll drive comes to rest
    if (this.smoothSpeed > 0.28) {
      this.wasMoving = true;
    } else if (this.wasMoving && this.smoothSpeed < 0.07 && presence > 0.25) {
      this.wasMoving = false;
      this._triggerBrakePuff();
    }
  }

  destroy() {
    this.enabled = false;
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch {
        // Ignore close guard
      }
      this.ctx = null;
    }
  }
}
