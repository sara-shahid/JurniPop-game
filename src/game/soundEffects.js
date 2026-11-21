class SoundEffects {
  constructor() {
    this.ctx = null;
    this.volume = 0.7;
    this.muted = false;
  }

  configure({ sfxVolume, muted }) {
    if (typeof sfxVolume === "number") {
      this.volume = Math.max(0, Math.min(1, sfxVolume));
    }
    if (typeof muted === "boolean") {
      this.muted = muted;
    }
  }

  ensureContext() {
    if (this.muted || this.volume <= 0.01) return null;
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, duration = 0.12, type = "sine", gainScale = 0.16, slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    const peak = Math.max(0.001, this.volume * gainScale);
    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  playJump() {
    this.tone(240, 0.11, "triangle", 0.14, 410);
  }

  playGrapple() {
    this.tone(360, 0.08, "sawtooth", 0.09, 680);
    setTimeout(() => this.tone(540, 0.12, "triangle", 0.12, 420), 60);
  }

  playFanoos(active) {
    if (active) {
      this.tone(440, 0.16, "sine", 0.12, 660);
    } else {
      this.tone(480, 0.12, "sine", 0.09, 280);
    }
  }

  playClue() {
    this.tone(523.25, 0.12, "triangle", 0.15);
    setTimeout(() => this.tone(659.25, 0.14, "triangle", 0.15), 90);
    setTimeout(() => this.tone(783.99, 0.24, "sine", 0.16), 180);
  }

  playFragment() {
    this.tone(740, 0.1, "sine", 0.12, 980);
  }

  playSwitch() {
    this.tone(180, 0.09, "square", 0.09, 130);
    setTimeout(() => this.tone(330, 0.18, "triangle", 0.14, 440), 90);
  }

  playCheckpoint() {
    this.tone(392, 0.16, "sine", 0.14);
    setTimeout(() => this.tone(587.33, 0.25, "sine", 0.15), 110);
  }

  playCaught() {
    this.tone(290, 0.16, "sawtooth", 0.12, 160);
    setTimeout(() => this.tone(190, 0.24, "sawtooth", 0.12, 110), 130);
  }

  playMissionComplete() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      setTimeout(() => this.tone(n, 0.22, "triangle", 0.15), idx * 100);
    });
  }
}

export const soundFX = new SoundEffects();
