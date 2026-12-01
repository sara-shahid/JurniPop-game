// Adaptive WebAudio Music & Layered Foley Sound Engine for JurniPop

const SCALES = {
  // Sunny uplifting village & hillside adventure (D Major / Mixolydian energy)
  gulzar_village: [146.83, 164.81, 185.0, 196.0, 220.0, 246.94, 293.66, 329.63, 369.99, 440.0, 493.88, 587.33],
  kite_hills: [164.81, 185.0, 207.65, 220.0, 246.94, 277.18, 329.63, 369.99, 415.3, 440.0, 493.88, 659.25],
  lotus_canal: [146.83, 164.81, 196.0, 220.0, 246.94, 293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25],
  sunset_tidepools: [174.61, 196.0, 220.0, 261.63, 293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99],
  crystal_frost: [196.0, 220.0, 246.94, 293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 880.0],
  sky_citadel: [146.83, 185.0, 220.0, 246.94, 293.66, 369.99, 440.0, 493.88, 587.33, 739.99, 880.0, 1174.66],
  exploration: [146.83, 164.81, 185.0, 196.0, 220.0, 246.94, 293.66, 329.63, 369.99, 440.0, 493.88, 587.33],
  interior: [146.83, 164.81, 196.0, 220.0, 261.63, 293.66, 329.63, 392.0, 440.0],
  suspicious: [130.81, 146.83, 164.81, 196.0, 220.0, 261.63, 293.66, 329.63],
  alert: [146.83, 164.81, 196.0, 220.0, 246.94, 293.66, 329.63, 392.0],
  victory: [146.83, 185.0, 220.0, 246.94, 293.66, 369.99, 440.0, 587.33, 739.99],
};

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.ambientGain = null;
    this.reverbSend = null;
    this.noiseBuffer = null;

    this.sfxVolume = 0.75;
    this.musicVolume = 0.58;
    this.ambientVolume = 0.7;
    this.birdVolume = 0.75;
    this.windVolume = 0.6;
    this.waterVolume = 0.7;
    this.villageVolume = 0.55;
    this.muted = false;
    this.musicMuted = false;
    this.ambientMuted = false;

    this.musicState = "stopped"; // stopped | menu | exploration | bicycle | interior | suspicious | alert | victory
    this.musicTheme = "gulzar_village";
    this.musicGeneration = 0;
    this.musicTimer = null;
    this.stepIndex = 0;
    this.lastFootstepAt = 0;

    // Environmental ambience state (layered wind + river beds + proximity-gated wildlife/village cues)
    this.ambienceZone = "none";
    this.envMix = {
      birdFactor: 0.45,
      riverFactor: 0,
      millFactor: 0,
      windFactor: 0.6,
      villageFactor: 0.35,
      indoor: false,
    };
    this.ambientBedSource = null;
    this.ambientBedFilter = null;
    this.ambientBedGain = null;
    this.riverBedSource = null;
    this.riverBedFilter = null;
    this.riverBedGain = null;
    this.ambientLfo = null;
    this.ambientLfoGain = null;
    this.ambientEventTimer = null;
  }

  configure({
    sfxVolume,
    musicVolume,
    ambientVolume,
    birdVolume,
    windVolume,
    waterVolume,
    villageVolume,
    muted,
    musicMuted,
    ambientMuted,
  } = {}) {
    if (typeof sfxVolume === "number") {
      this.sfxVolume = Math.max(0, Math.min(1, sfxVolume));
    }
    if (typeof musicVolume === "number") {
      this.musicVolume = Math.max(0, Math.min(1, musicVolume));
    }
    if (typeof ambientVolume === "number") {
      this.ambientVolume = Math.max(0, Math.min(1, ambientVolume));
    }
    if (typeof birdVolume === "number") {
      this.birdVolume = Math.max(0, Math.min(1, birdVolume));
    }
    if (typeof windVolume === "number") {
      this.windVolume = Math.max(0, Math.min(1, windVolume));
    }
    if (typeof waterVolume === "number") {
      this.waterVolume = Math.max(0, Math.min(1, waterVolume));
    }
    if (typeof villageVolume === "number") {
      this.villageVolume = Math.max(0, Math.min(1, villageVolume));
    }
    if (typeof muted === "boolean") {
      this.muted = muted;
    }
    if (typeof musicMuted === "boolean") {
      this.musicMuted = musicMuted;
    }
    if (typeof ambientMuted === "boolean") {
      this.ambientMuted = ambientMuted;
    }
    this.syncVolumes();
    this.applyEnvironmentMix();
  }

  syncVolumes() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const effectiveMaster = this.muted ? 0.0001 : 1.0;
    const effectiveSfx = this.muted ? 0.0001 : Math.max(0.0001, this.sfxVolume);
    const effectiveMusic =
      this.muted || this.musicMuted ? 0.0001 : Math.max(0.0001, this.musicVolume * 0.42);
    const effectiveAmbient =
      this.muted || this.ambientMuted ? 0.0001 : Math.max(0.0001, this.ambientVolume * 0.55);

    this.masterGain?.gain.setTargetAtTime(effectiveMaster, now, 0.04);
    this.sfxGain?.gain.setTargetAtTime(effectiveSfx, now, 0.04);
    this.musicGain?.gain.setTargetAtTime(effectiveMusic, now, 0.16);
    this.ambientGain?.gain.setTargetAtTime(effectiveAmbient, now, 0.25);
  }

  ensureContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();

      // Warm courtyard echo / reverb bus using filtered stereo feedback delay
      const delayL = this.ctx.createDelay(0.5);
      const delayR = this.ctx.createDelay(0.5);
      delayL.delayTime.value = 0.17;
      delayR.delayTime.value = 0.23;

      const dampFilter = this.ctx.createBiquadFilter();
      dampFilter.type = "lowpass";
      dampFilter.frequency.value = 2100;

      const fbGain = this.ctx.createGain();
      fbGain.gain.value = 0.28;

      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.24;

      this.reverbSend.connect(delayL);
      delayL.connect(dampFilter);
      dampFilter.connect(delayR);
      delayR.connect(fbGain);
      fbGain.connect(delayL);
      dampFilter.connect(this.masterGain);
      delayR.connect(this.masterGain);

      this.sfxGain.connect(this.masterGain);
      this.musicGain.connect(this.masterGain);
      this.musicGain.connect(this.reverbSend);
      this.ambientGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Build reusable noise buffer (1.5s)
      const len = Math.floor(this.ctx.sampleRate * 1.5);
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        // Soft warm pink-ish weighting
        lastOut = (lastOut + 0.06 * white) / 1.06;
        data[i] = lastOut * 2.4 + white * 0.25;
      }

      this.syncVolumes();
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock() {
    this.ensureContext();
  }

  // Warm plucked string (rabab / oud style) for musical phrasing
  playPluck(freq, duration = 0.75, gainVal = 0.16, bright = 2200, destination = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const target = destination || this.musicGain;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = "triangle";
    osc2.type = "sawtooth";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    const mix1 = ctx.createGain();
    const mix2 = ctx.createGain();
    mix1.gain.value = 0.78;
    mix2.gain.value = 0.18;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(bright, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.4), now + duration * 0.75);
    filter.Q.value = 1.6;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(mix1);
    osc2.connect(mix2);
    mix1.connect(filter);
    mix2.connect(filter);
    filter.connect(env);
    env.connect(target);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.02);
    osc2.stop(now + duration + 0.02);
  }

  // Breathy bansuri-style woodwind note
  playFluteNote(freq, duration = 1.1, gainVal = 0.09) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 0.985, now);
    osc.frequency.linearRampToValueAtTime(freq, now + 0.09);

    // Subtle vibrato LFO
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 4.6;
    lfoGain.gain.value = freq * 0.008;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainVal, now + 0.16);
    env.gain.setValueAtTime(gainVal * 0.85, now + duration * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(this.musicGain);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + duration + 0.03);
    lfo.stop(now + duration + 0.03);
  }

  // Soft hand-drum pulse (tabla / daff resonance)
  playDrum(pitch = 105, duration = 0.22, gainVal = 0.14) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(pitch * 1.45, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.72, now + 0.09);

    const env = ctx.createGain();
    env.gain.setValueAtTime(gainVal, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // Filtered noise helper for realistic environmental foley
  playNoiseBurst({
    duration = 0.1,
    filterType = "bandpass",
    freq = 900,
    freqEnd = null,
    Q = 1.2,
    gainVal = 0.14,
    attack = 0.005,
    useReverb = false,
  } = {}) {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.playbackRate.value = 0.9 + Math.random() * 0.22;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, now);
    if (freqEnd) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(60, freqEnd), now + duration);
    }
    filter.Q.value = Q;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainVal, now + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.sfxGain);
    if (useReverb && this.reverbSend) {
      env.connect(this.reverbSend);
    }

    src.start(now, Math.random() * 0.4, duration + 0.02);
  }

  // --- Adaptive Music Sequencer ---
  setMusicTheme(theme = "gulzar_village") {
    this.musicTheme = SCALES[theme] ? theme : "gulzar_village";
  }

  setMusicState(nextState) {
    if (this.musicState === nextState) return;
    this.musicState = nextState;
    this.musicGeneration += 1;

    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (nextState === "stopped") return;

    this.stepIndex = 0;
    const stepMs =
      nextState === "bicycle" || nextState === "alert"
        ? 136
        : nextState === "victory"
        ? 148
        : nextState === "interior"
        ? 200
        : nextState === "suspicious"
        ? 175
        : 164;

    this.musicTimer = setInterval(() => {
      this.tickMusic();
    }, stepMs);
  }

  stopMusic() {
    this.setMusicState("stopped");
  }

  // --- Environmental Audio Zones (Smooth Crossfade, No Duplicate Loops) ---
  ensureAmbienceBed() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return null;
    if (this.ambientBedSource) return ctx;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(600, now);
    filter.Q.setValueAtTime(0.7, now);

    const bedGain = ctx.createGain();
    bedGain.gain.setValueAtTime(0.0001, now);

    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(0.18, now);

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0.014, now);

    lfo.connect(lfoGain);
    lfoGain.connect(bedGain.gain);

    src.connect(filter);
    filter.connect(bedGain);
    bedGain.connect(this.ambientGain);

    // Secondary flowing river / water layer modulated dynamically by distance to river
    const riverSrc = ctx.createBufferSource();
    riverSrc.buffer = this.noiseBuffer;
    riverSrc.loop = true;

    const riverFilter = ctx.createBiquadFilter();
    riverFilter.type = "lowpass";
    riverFilter.frequency.setValueAtTime(1180, now);
    riverFilter.Q.setValueAtTime(0.65, now);

    const riverGain = ctx.createGain();
    riverGain.gain.setValueAtTime(0.0001, now);

    riverSrc.connect(riverFilter);
    riverFilter.connect(riverGain);
    riverGain.connect(this.ambientGain);

    src.start(now);
    riverSrc.start(now, 0.35);
    lfo.start(now);

    this.ambientBedSource = src;
    this.ambientBedFilter = filter;
    this.ambientBedGain = bedGain;
    this.riverBedSource = riverSrc;
    this.riverBedFilter = riverFilter;
    this.riverBedGain = riverGain;
    this.ambientLfo = lfo;
    this.ambientLfoGain = lfoGain;
    return ctx;
  }

  setEnvironmentMix({
    birdFactor = 0.45,
    riverFactor = 0,
    millFactor = 0,
    windFactor = 0.6,
    villageFactor = 0.35,
    indoor = false,
  } = {}) {
    this.envMix = {
      birdFactor: Math.max(0, Math.min(1, Number(birdFactor) || 0)),
      riverFactor: Math.max(0, Math.min(1, Number(riverFactor) || 0)),
      millFactor: Math.max(0, Math.min(1, Number(millFactor) || 0)),
      windFactor: Math.max(0, Math.min(1, Number(windFactor) || 0)),
      villageFactor: Math.max(0, Math.min(1, Number(villageFactor) || 0)),
      indoor: Boolean(indoor),
    };
    this.applyEnvironmentMix();
  }

  applyEnvironmentMix() {
    if (!this.ctx || !this.ambientBedGain || this.ambienceZone === "none") return;
    const now = this.ctx.currentTime;
    const indoorScale = this.envMix.indoor ? 0.22 : 1.0;

    if (this.ambienceZone === "forest" || this.ambienceZone === "village" || this.ambienceZone === "interior") {
      const windLevel = Math.max(0.0001, 0.058 * this.windVolume * this.envMix.windFactor * indoorScale);
      const riverLevel = Math.max(0.0001, 0.135 * this.waterVolume * this.envMix.riverFactor * indoorScale);
      this.ambientBedGain.gain.setTargetAtTime(windLevel, now, 0.25);
      this.riverBedGain?.gain.setTargetAtTime(riverLevel, now, 0.22);
    } else if (this.ambienceZone === "snow") {
      const windLevel = Math.max(0.0001, 0.072 * this.windVolume * indoorScale);
      this.ambientBedGain.gain.setTargetAtTime(windLevel, now, 0.25);
      this.riverBedGain?.gain.setTargetAtTime(0.0001, now, 0.25);
    } else if (this.ambienceZone === "river" || this.ambienceZone === "coast") {
      this.ambientBedGain.gain.setTargetAtTime(Math.max(0.0001, 0.04 * this.windVolume * indoorScale), now, 0.25);
      this.riverBedGain?.gain.setTargetAtTime(Math.max(0.0001, 0.13 * this.waterVolume * indoorScale), now, 0.25);
    } else {
      this.riverBedGain?.gain.setTargetAtTime(0.0001, now, 0.25);
    }
  }

  setAmbienceZone(zone = "none") {
    if (this.ambienceZone === zone) return;
    this.ambienceZone = zone;

    if (this.ambientEventTimer) {
      clearInterval(this.ambientEventTimer);
      this.ambientEventTimer = null;
    }

    if (zone === "none") {
      if (this.ctx && this.ambientBedGain) {
        this.ambientBedGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
      }
      if (this.ctx && this.riverBedGain) {
        this.riverBedGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
      }
      return;
    }

    const ctx = this.ensureAmbienceBed();
    if (!ctx) return;
    const now = ctx.currentTime;

    const profiles = {
      forest: { filterType: "bandpass", freq: 680, Q: 0.65, gain: 0.052, lfoHz: 0.16, lfoAmt: 0.014, interval: 2300 },
      village: { filterType: "bandpass", freq: 520, Q: 0.55, gain: 0.036, lfoHz: 0.13, lfoAmt: 0.011, interval: 2400 },
      river: { filterType: "lowpass", freq: 1150, Q: 0.7, gain: 0.125, lfoHz: 0.35, lfoAmt: 0.025, interval: 3200 },
      coast: { filterType: "lowpass", freq: 880, Q: 0.8, gain: 0.11, lfoHz: 0.14, lfoAmt: 0.045, interval: 3400 },
      rain: { filterType: "bandpass", freq: 1550, Q: 0.5, gain: 0.115, lfoHz: 0.25, lfoAmt: 0.02, interval: 4200 },
      snow: { filterType: "bandpass", freq: 920, Q: 0.85, gain: 0.055, lfoHz: 0.2, lfoAmt: 0.018, interval: 2900 },
      night: { filterType: "lowpass", freq: 440, Q: 0.6, gain: 0.045, lfoHz: 0.11, lfoAmt: 0.015, interval: 2400 },
      cave: { filterType: "lowpass", freq: 290, Q: 1.1, gain: 0.05, lfoHz: 0.09, lfoAmt: 0.012, interval: 3000 },
      interior: { filterType: "lowpass", freq: 240, Q: 0.9, gain: 0.018, lfoHz: 0.08, lfoAmt: 0.004, interval: 0 },
    };

    const p = profiles[zone] || profiles.village;
    this.ambientBedFilter.type = p.filterType;
    this.ambientBedFilter.frequency.setTargetAtTime(p.freq, now, 0.35);
    this.ambientBedFilter.Q.setTargetAtTime(p.Q, now, 0.35);
    this.ambientBedGain.gain.setTargetAtTime(p.gain, now, 0.4);
    this.ambientLfo.frequency.setTargetAtTime(p.lfoHz, now, 0.35);
    this.ambientLfoGain.gain.setTargetAtTime(p.lfoAmt, now, 0.35);
    this.applyEnvironmentMix();

    if (p.interval > 0) {
      this.ambientEventTimer = setInterval(() => {
        this.tickAmbienceEvent();
      }, p.interval);
    }
  }

  stopAmbience() {
    this.ambienceZone = "none";
    if (this.ambientEventTimer) {
      clearInterval(this.ambientEventTimer);
      this.ambientEventTimer = null;
    }
    if (this.ambientBedSource) {
      try {
        this.ambientBedSource.stop();
        this.ambientBedSource.disconnect();
      } catch {}
      this.ambientBedSource = null;
    }
    if (this.riverBedSource) {
      try {
        this.riverBedSource.stop();
        this.riverBedSource.disconnect();
      } catch {}
      this.riverBedSource = null;
    }
    if (this.ambientLfo) {
      try {
        this.ambientLfo.stop();
        this.ambientLfo.disconnect();
      } catch {}
      this.ambientLfo = null;
    }
    this.ambientBedFilter = null;
    this.ambientBedGain = null;
    this.riverBedFilter = null;
    this.riverBedGain = null;
    this.ambientLfoGain = null;
  }

  tickAmbienceEvent() {
    if (this.muted || this.ambientMuted) return;
    if (!this.ctx || this.ctx.state !== "running") return;

    if (this.ambienceZone === "forest" || this.ambienceZone === "village") {
      const { birdFactor, villageFactor, riverFactor, millFactor, indoor } = this.envMix;
      if (!indoor && this.birdVolume > 0.02 && birdFactor > 0.14) {
        const chirpChance = 0.24 + birdFactor * 0.56;
        if (Math.random() < chirpChance) {
          const chirpVol = (0.028 + birdFactor * 0.052) * this.birdVolume;
          this.playBirdChirp(chirpVol);
        }
      }
      if (!indoor && this.villageVolume > 0.02 && villageFactor > 0.35 && Math.random() < 0.32) {
        this.playVillageActivityCue(0.036 * this.villageVolume * villageFactor);
      }
      if (!indoor && this.waterVolume > 0.02 && riverFactor > 0.45 && Math.random() < 0.35) {
        this.playWaterSplashAccent(0.045 * this.waterVolume * riverFactor);
      }
      if (!indoor && this.waterVolume > 0.02 && millFactor > 0.2) {
        this.playWatermillPaddle(0.045 * this.waterVolume * millFactor);
      }
    } else if (this.ambienceZone === "snow") {
      if (!this.envMix.indoor && Math.random() < 0.55) {
        this.playWinterChime(0.028 * this.windVolume);
      }
    } else if (this.ambienceZone === "night") {
      if (Math.random() < 0.65) {
        this.playCricketTrill();
      } else if (Math.random() < 0.45) {
        this.playOwlHoot();
      }
    } else if (this.ambienceZone === "rain") {
      if (Math.random() < 0.36) {
        this.playDistantThunder();
      }
    } else if (this.ambienceZone === "cave") {
      if (Math.random() < 0.65) {
        this.playCaveDrop();
      }
    } else if (this.ambienceZone === "river" || this.ambienceZone === "coast") {
      if (Math.random() < 0.5) {
        this.playWaterSplashAccent(0.055 * this.waterVolume);
      }
    }
  }

  playWinterChime(vol = 0.028) {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain) return;
    const tones = [880, 1174.66];
    tones.forEach((freq, idx) => {
      const t = ctx.currentTime + idx * 0.18;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(vol, t + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
      osc.connect(env);
      env.connect(this.ambientGain);
      if (this.reverbSend) env.connect(this.reverbSend);
      osc.start(t);
      osc.stop(t + 0.68);
    });
  }

  playBirdChirp(vol = 0.06) {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain) return;
    const notes = 2 + Math.floor(Math.random() * 2);
    const baseFreq = 1650 + Math.random() * 900;
    for (let i = 0; i < notes; i++) {
      const t = ctx.currentTime + i * 0.11;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq * (0.95 + i * 0.08), t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * (1.28 + Math.random() * 0.2), t + 0.06);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(vol, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      osc.connect(env);
      env.connect(this.ambientGain);
      if (this.reverbSend) env.connect(this.reverbSend);
      osc.start(t);
      osc.stop(t + 0.1);
    }
  }

  playCricketTrill() {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain) return;
    const baseFreq = 3650 + Math.random() * 350;
    for (let i = 0; i < 4; i++) {
      const t = ctx.currentTime + i * 0.055;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(baseFreq, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.026, t + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
      osc.connect(env);
      env.connect(this.ambientGain);
      osc.start(t);
      osc.stop(t + 0.048);
    }
  }

  playOwlHoot() {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain) return;
    const pattern = [
      [0, 0.24, 370, 345],
      [0.36, 0.5, 360, 315],
    ];
    for (const [offset, dur, fStart, fEnd] of pattern) {
      const t = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(fStart, t);
      osc.frequency.exponentialRampToValueAtTime(fEnd, t + dur);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.055, t + 0.06);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(env);
      env.connect(this.ambientGain);
      if (this.reverbSend) env.connect(this.reverbSend);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }
  }

  playDistantThunder() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer || !this.ambientGain) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(160, t);
    filter.frequency.exponentialRampToValueAtTime(55, t + 1.35);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.18, t + 0.14);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 1.45);
    src.connect(filter);
    filter.connect(env);
    env.connect(this.ambientGain);
    src.start(t, 0, 1.48);
  }

  playCaveDrop() {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain) return;
    const t = ctx.currentTime;
    const f = 920 + Math.random() * 480;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(f * 1.45, t + 0.06);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.05, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(env);
    env.connect(this.ambientGain);
    if (this.reverbSend) env.connect(this.reverbSend);
    osc.start(t);
    osc.stop(t + 0.16);
  }

  playWaterSplashAccent(vol = 0.055) {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer || !this.ambientGain) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1250, t);
    filter.frequency.exponentialRampToValueAtTime(620, t + 0.25);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    src.connect(filter);
    filter.connect(env);
    env.connect(this.ambientGain);
    src.start(t, Math.random() * 0.3, 0.3);
  }

  playWatermillPaddle(vol = 0.045) {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain) return;
    // Soft wooden wheel turn + gentle water dip
    this.playWaterSplashAccent(vol);
    this.playPluck(118, 0.18, vol * 0.65, 520, this.ambientGain);
  }

  playAmbient(kind = "forest") {
    if (this.muted || this.ambientMuted) return;
    if (kind === "forest" || kind === "village") {
      if (this.birdVolume > 0.02) this.playBirdChirp(0.05 * this.birdVolume);
    } else if (kind === "river" || kind === "coast") {
      if (this.waterVolume > 0.02) this.playWaterSplashAccent(0.05 * this.waterVolume);
    } else if (kind === "snow") {
      this.playWinterChime(0.03 * this.windVolume);
    } else if (kind === "night") {
      this.playCricketTrill();
    }
  }

  playVillageActivityCue(vol = 0.03) {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain) return;
    const t = ctx.currentTime;
    // Soft distant woodworker tap or warm morning chime
    if (Math.random() < 0.65) {
      this.playPluck(260 + Math.random() * 60, 0.14, vol * 0.9, 950, this.ambientGain);
      setTimeout(() => {
        if (this.ctx && this.ambientGain) {
          this.playPluck(285, 0.12, vol * 0.7, 900, this.ambientGain);
        }
      }, 145);
    } else {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(620, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(vol * 0.6, t + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(env);
      env.connect(this.ambientGain);
      if (this.reverbSend) env.connect(this.reverbSend);
      osc.start(t);
      osc.stop(t + 0.48);
    }
  }

  tickMusic() {
    if (this.muted || this.musicMuted || this.musicState === "stopped") return;
    if (!this.ctx || this.ctx.state !== "running") return;

    const step = this.stepIndex % 16;
    const bar = Math.floor(this.stepIndex / 16) % 4;
    this.stepIndex += 1;

    const themeScale = SCALES[this.musicTheme] || SCALES.exploration;
    const scale =
      this.musicState === "exploration" || this.musicState === "menu" || this.musicState === "bicycle"
        ? themeScale
        : SCALES[this.musicState] || themeScale;

    if (this.musicState === "exploration" || this.musicState === "menu" || this.musicState === "bicycle") {
      const isRide = this.musicState === "bicycle";
      // Bouncy upbeat bass + dholak/tabla groove + sunny melodic rabab & flute
      const rootIdx = bar === 1 ? 3 : bar === 2 ? 4 : bar === 3 ? 2 : 0;
      if (step === 0 || step === 8) {
        this.playPluck(scale[rootIdx] * 0.5, 0.72, isRide ? 0.16 : 0.14, 1200);
        this.playDrum(step === 0 ? 112 : 132, 0.18, isRide ? 0.15 : 0.12);
      } else if (step === 4 || step === 12 || (isRide && step % 4 === 2)) {
        this.playDrum(step % 4 === 2 ? 156 : 124, 0.13, 0.085);
      }
      if (step === 6 || step === 14) {
        this.playPluck(scale[(rootIdx + 4) % scale.length] * 0.5, 0.42, 0.09, 1050);
      }

      const livelyPatternA = [0, 2, 4, 2, 5, 4, 6, 4, 7, 5, 4, 6, 7, 9, 7, 4];
      const livelyPatternB = [4, 5, 6, 7, 9, 7, 6, 5, 4, 6, 7, 9, 11, 9, 7, 5];
      const pat = bar % 2 === 0 ? livelyPatternA : livelyPatternB;
      const idx = pat[step];
      if (idx >= 0) {
        const note = scale[(idx + (this.musicTheme === "sky_citadel" ? 1 : 0)) % scale.length];
        this.playPluck(note, 0.42, isRide ? 0.135 : 0.12, isRide ? 3000 : 2500);
      }
      if ((bar % 2 === 1 && step === 2) || (isRide && step === 10)) {
        this.playFluteNote(scale[(bar === 3 ? 9 : 7) % scale.length], 0.75, 0.075);
      }
    } else if (this.musicState === "interior") {
      // Curious, nimble plucked indoors (keeps energy steady without dragging)
      if (step === 0 || step === 8) {
        this.playPluck(scale[0] * 0.5, 1.1, 0.12, 950);
        this.playDrum(94, 0.16, 0.06);
      }
      if (step % 2 === 0) {
        const indPat = [0, 2, 4, 5, 4, 2, 6, 4];
        const note = scale[(indPat[(step / 2) % 8] + (bar % 2)) % scale.length];
        this.playPluck(note, 0.5, 0.095, 1750);
      }
      if (step === 4 && bar % 2 === 1) {
        this.playFluteNote(scale[6], 0.9, 0.06);
      }
    } else if (this.musicState === "suspicious") {
      if (step % 4 === 0) {
        this.playDrum(step === 0 ? 118 : 100, 0.18, 0.13);
      }
      if (step % 2 === 0) {
        const ost = [0, 2, 4, 2, 1, 3, 5, 3][(step / 2) % 8];
        this.playPluck(scale[ost % scale.length], 0.36, 0.11, 1850);
      }
    } else if (this.musicState === "alert") {
      if (step % 2 === 0) {
        this.playDrum(step % 4 === 0 ? 136 : 108, 0.14, 0.16);
      }
      const urgent = [0, 4, 2, 5, 0, 6, 4, 3, 2, 5, 4, 6, 4, 7, 5, 4];
      this.playPluck(scale[urgent[step] % scale.length], 0.28, 0.13, 2900);
    } else if (this.musicState === "victory") {
      // Bright celebratory fanfare loop with upbeat hand drums & dancing flute
      if (step % 4 === 0) {
        this.playDrum(step === 0 || step === 8 ? 128 : 158, 0.18, 0.14);
      }
      const fanfarePat = [0, 2, 4, 6, 4, 6, 7, 8, 6, 7, 8, 7, 6, 4, 6, 8];
      const fNote = scale[fanfarePat[step] % scale.length];
      this.playPluck(fNote, 0.55, 0.15, 3200);
      if (step === 0 || step === 8) {
        this.playFluteNote(scale[(step === 0 ? 6 : 8) % scale.length], 0.85, 0.095);
      }
    }
  }

  // --- Layered Foley & Action Sound Effects ---
  playFootstep(surface = "stone", crouch = false) {
    const nowMs = performance.now();
    const minInterval = crouch ? 340 : 210;
    if (nowMs - this.lastFootstepAt < minInterval) return;
    this.lastFootstepAt = nowMs;

    const gain = crouch ? 0.032 : 0.082;
    const freqMap = {
      wood: 420,
      grass: 920,
      sand: 1180,
      street: 700,
      stone: 580,
    };
    const freq = freqMap[surface] || 580;
    this.playNoiseBurst({
      duration: surface === "grass" || surface === "sand" ? 0.085 : 0.065,
      filterType: "bandpass",
      freq,
      freqEnd: freq * 0.6,
      Q: surface === "wood" ? 2.4 : surface === "grass" ? 0.9 : 1.4,
      gainVal: gain,
    });
  }

  playClimb() {
    const nowMs = performance.now();
    if (nowMs - this.lastFootstepAt < 230) return;
    this.lastFootstepAt = nowMs;

    this.playNoiseBurst({
      duration: 0.055,
      filterType: "bandpass",
      freq: 520,
      freqEnd: 340,
      Q: 3.2,
      gainVal: 0.11,
    });
    this.playPluck(155, 0.09, 0.05, 700, this.sfxGain);
  }

  playJump() {
    this.playNoiseBurst({
      duration: 0.14,
      filterType: "bandpass",
      freq: 360,
      freqEnd: 880,
      Q: 1.0,
      gainVal: 0.13,
    });
  }

  playLand(intensity = 1) {
    const g = Math.min(0.2, 0.09 * intensity);
    this.playNoiseBurst({
      duration: 0.11,
      filterType: "lowpass",
      freq: 620,
      freqEnd: 180,
      Q: 0.9,
      gainVal: g,
    });
  }

  playHide(entering = true) {
    this.playNoiseBurst({
      duration: 0.22,
      filterType: "bandpass",
      freq: entering ? 1100 : 800,
      freqEnd: entering ? 480 : 1350,
      Q: 1.4,
      gainVal: 0.12,
    });
  }

  playDoor(locked = false) {
    if (locked) {
      // Metallic latch rattle
      this.playNoiseBurst({ duration: 0.06, filterType: "highpass", freq: 1400, gainVal: 0.14 });
      setTimeout(() => {
        this.playPluck(165, 0.12, 0.09, 950, this.sfxGain);
      }, 65);
    } else {
      // Heavy wood bolt slide + creak
      this.playPluck(115, 0.2, 0.14, 700, this.sfxGain);
      this.playNoiseBurst({
        duration: 0.28,
        filterType: "bandpass",
        freq: 420,
        freqEnd: 640,
        Q: 4.5,
        gainVal: 0.1,
        useReverb: true,
      });
    }
  }

  playDistraction() {
    // Tossed brass pebble clinking twice on stone
    this.playPluck(1480, 0.22, 0.14, 4200, this.sfxGain);
    setTimeout(() => {
      this.playPluck(1640, 0.18, 0.09, 3600, this.sfxGain);
    }, 115);
    this.playNoiseBurst({
      duration: 0.08,
      filterType: "bandpass",
      freq: 1800,
      gainVal: 0.08,
      useReverb: true,
    });
  }

  playGrapple() {
    // Taut rope zip + solid brass latch
    this.playNoiseBurst({
      duration: 0.18,
      filterType: "bandpass",
      freq: 650,
      freqEnd: 2200,
      Q: 1.6,
      gainVal: 0.15,
      useReverb: true,
    });
    setTimeout(() => {
      this.playPluck(620, 0.24, 0.14, 2900, this.sfxGain);
    }, 90);
  }

  playFanoos(active) {
    if (active) {
      // Flint strike + warm oil flame bloom
      this.playNoiseBurst({
        duration: 0.045,
        filterType: "highpass",
        freq: 2600,
        gainVal: 0.13,
      });
      setTimeout(() => {
        this.playNoiseBurst({
          duration: 0.26,
          filterType: "bandpass",
          freq: 420,
          freqEnd: 920,
          Q: 1.1,
          gainVal: 0.14,
          useReverb: true,
        });
      }, 40);
    } else {
      this.playNoiseBurst({
        duration: 0.15,
        filterType: "lowpass",
        freq: 760,
        freqEnd: 200,
        gainVal: 0.1,
      });
    }
  }

  playSwitch(valid = true) {
    if (!valid) {
      this.playNoiseBurst({ duration: 0.09, filterType: "lowpass", freq: 520, gainVal: 0.16 });
      this.playPluck(128, 0.22, 0.12, 620, this.sfxGain);
      return;
    }
    this.playNoiseBurst({
      duration: 0.12,
      filterType: "bandpass",
      freq: 540,
      freqEnd: 260,
      Q: 2.0,
      gainVal: 0.16,
      useReverb: true,
    });
    setTimeout(() => this.playPluck(330, 0.35, 0.16, 1800, this.sfxGain), 70);
  }

  playClue() {
    this.playNoiseBurst({
      duration: 0.16,
      filterType: "bandpass",
      freq: 1400,
      freqEnd: 2200,
      Q: 1.1,
      gainVal: 0.1,
    });
    const notes = [293.66, 369.99, 440.0, 587.33];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playPluck(n, 0.65, 0.16, 2600, this.sfxGain), idx * 95);
    });
  }

  playRescue() {
    const notes = [293.66, 392.0, 440.0, 587.33, 739.99];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playPluck(n, 0.75, 0.17, 2800, this.sfxGain), idx * 85);
    });
  }

  playFragment() {
    this.playPluck(739.99, 0.45, 0.14, 3400, this.sfxGain);
    setTimeout(() => this.playPluck(1108.73, 0.4, 0.09, 3600, this.sfxGain), 65);
  }

  playCoin() {
    this.playPluck(987.77, 0.24, 0.15, 4200, this.sfxGain);
    setTimeout(() => this.playPluck(1318.51, 0.34, 0.13, 4500, this.sfxGain), 58);
  }

  playChestOpen() {
    this.playNoiseBurst({
      duration: 0.16,
      filterType: "bandpass",
      freq: 520,
      freqEnd: 920,
      Q: 2.2,
      gainVal: 0.13,
      useReverb: true,
    });
    const fanfare = [392.0, 493.88, 587.33, 783.99, 987.77];
    fanfare.forEach((n, idx) => {
      setTimeout(() => this.playPluck(n, 0.55, 0.16, 3600, this.sfxGain), idx * 70);
    });
  }

  playSecretReveal() {
    const notes = [293.66, 349.23, 440.0, 523.25, 659.25, 880.0];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playPluck(n, 0.85, 0.15, 3100, this.sfxGain), idx * 80);
    });
  }

  playBounce() {
    this.playNoiseBurst({
      duration: 0.12,
      filterType: "bandpass",
      freq: 320,
      freqEnd: 960,
      Q: 1.5,
      gainVal: 0.13,
    });
    this.playPluck(260, 0.24, 0.15, 1900, this.sfxGain);
    setTimeout(() => this.playPluck(420, 0.22, 0.12, 2400, this.sfxGain), 55);
  }

  playSlide() {
    this.playNoiseBurst({
      duration: 0.22,
      filterType: "bandpass",
      freq: 980,
      freqEnd: 420,
      Q: 1.1,
      gainVal: 0.11,
    });
  }

  playCheckpoint() {
    this.playNoiseBurst({
      duration: 0.24,
      filterType: "bandpass",
      freq: 380,
      freqEnd: 880,
      gainVal: 0.11,
      useReverb: true,
    });
    this.playPluck(293.66, 0.55, 0.15, 2200, this.sfxGain);
    setTimeout(() => this.playPluck(440.0, 0.65, 0.15, 2400, this.sfxGain), 110);
  }

  playSuspiciousCue() {
    this.playPluck(196.0, 0.35, 0.12, 1100, this.sfxGain);
  }

  playCaught() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playDrum(88, 0.38, 0.22);
    this.playPluck(146.83, 0.45, 0.18, 1200, this.sfxGain);
    setTimeout(() => this.playPluck(138.59, 0.5, 0.16, 1000, this.sfxGain), 120);
  }

  playHurt() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playDrum(118, 0.22, 0.22);
    this.playPluck(220, 0.22, 0.15, 1100, this.sfxGain);
    setTimeout(() => this.playPluck(155.56, 0.28, 0.14, 900, this.sfxGain), 75);
  }

  playGameOver() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playDrum(72, 0.55, 0.24);
    const notes = [293.66, 261.63, 220.0, 174.61];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playPluck(n, 0.65, 0.16, 1200, this.sfxGain), idx * 140);
    });
  }

  playAlertSting() {
    this.playPluck(587.33, 0.2, 0.14, 2400, this.sfxGain);
    setTimeout(() => this.playPluck(880.0, 0.25, 0.14, 2800, this.sfxGain), 70);
  }

  playCrackIce() {
    this.playNoiseBurst({
      duration: 0.16,
      filterType: "highpass",
      freq: 1900,
      freqEnd: 700,
      Q: 1.4,
      gainVal: 0.18,
    });
    this.playPluck(620, 0.14, 0.1, 3200, this.sfxGain);
  }

  playShock() {
    this.playNoiseBurst({
      duration: 0.18,
      filterType: "bandpass",
      freq: 2200,
      freqEnd: 600,
      Q: 2.0,
      gainVal: 0.18,
    });
    this.playPluck(130, 0.25, 0.15, 1800, this.sfxGain);
  }

  playBoarSnort() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const t = ctx.currentTime;
    [0, 0.12].forEach((off) => {
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const env = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(115, t + off);
      osc.frequency.linearRampToValueAtTime(78, t + off + 0.09);
      flt.type = "lowpass";
      flt.frequency.value = 520;
      env.gain.setValueAtTime(0.0001, t + off);
      env.gain.linearRampToValueAtTime(0.14, t + off + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.1);
      osc.connect(flt);
      flt.connect(env);
      env.connect(this.sfxGain);
      osc.start(t + off);
      osc.stop(t + off + 0.11);
    });
  }

  playCough() {
    this.playNoiseBurst({
      duration: 0.14,
      filterType: "bandpass",
      freq: 760,
      freqEnd: 340,
      Q: 1.8,
      gainVal: 0.12,
    });
  }

  playWarningPulse() {
    this.playPluck(659.25, 0.22, 0.1, 2200, this.sfxGain);
  }

  playHeal() {
    this.playPluck(523.25, 0.2, 0.08, 2400, this.sfxGain);
    setTimeout(() => this.playPluck(659.25, 0.22, 0.085, 2600, this.sfxGain), 70);
    setTimeout(() => this.playPluck(783.99, 0.3, 0.075, 2900, this.sfxGain), 145);
  }

  playSpeakerCue(speaker = "", voiceVolume = 0.9) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const scale = Math.max(0.2, Math.min(1, voiceVolume));
    const who = String(speaker);

    if (who === "Heroine" || who === "Burka Avenger") {
      // Warm, composed, grounded low-mid dual chime
      this.playPluck(220.0, 0.28, 0.055 * scale, 1100, this.sfxGain);
      setTimeout(() => this.playPluck(277.18, 0.34, 0.045 * scale, 1250, this.sfxGain), 65);
    } else if (who === "Miko") {
      // Bright, energetic, playful rising chirp
      this.playPluck(523.25, 0.16, 0.05 * scale, 2800, this.sfxGain);
      setTimeout(() => this.playPluck(659.25, 0.16, 0.048 * scale, 3100, this.sfxGain), 48);
      setTimeout(() => this.playPluck(783.99, 0.22, 0.04 * scale, 3400, this.sfxGain), 96);
    } else if (
      who.includes("Amina") ||
      who.includes("Salma") ||
      who.includes("Nadia") ||
      who.includes("Bano")
    ) {
      // Gentle higher feminine melodic chime
      this.playPluck(392.0, 0.22, 0.048 * scale, 2200, this.sfxGain);
      setTimeout(() => this.playPluck(493.88, 0.24, 0.04 * scale, 2400, this.sfxGain), 55);
    } else if (who.includes("Zain") || who.includes("Hamza")) {
      // Lively child bell double-tap
      this.playPluck(587.33, 0.15, 0.045 * scale, 2900, this.sfxGain);
      setTimeout(() => this.playPluck(698.46, 0.18, 0.04 * scale, 3100, this.sfxGain), 50);
    } else if (who.includes("Elder") || who.includes("Priest")) {
      // Deep calm resonant wooden drone
      this.playPluck(164.81, 0.32, 0.052 * scale, 880, this.sfxGain);
    } else {
      // Lower masculine wood-string cue (Kareem, Tariq, Farhan, Bilal, Rashid, Guide)
      this.playPluck(196.0, 0.22, 0.048 * scale, 1200, this.sfxGain);
    }
  }

  playEmotionCue(speaker = "", mood = "warm", voiceVolume = 0.9) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const scale = Math.max(0.2, Math.min(1, voiceVolume));
    const who = String(speaker || "");
    const m = String(mood || "warm").toLowerCase();
    const isHero = who === "Burka Avenger" || who === "Heroine";
    const isChild = who === "Miko" || who.includes("Zain") || who.includes("Hamza");
    const base = isChild ? 523.25 : isHero ? 261.63 : 220.0;

    if (m === "laughing" || m === "playful" || m === "humor") {
      // Bouncy giggle-like ascending cadence
      [1.2, 1.45, 1.32, 1.68].forEach((mult, idx) => {
        setTimeout(() => this.playPluck(base * mult, 0.12, 0.044 * scale, 3200, this.sfxGain), idx * 58);
      });
      return;
    }
    if (m === "happy" || m === "excited") {
      this.playPluck(base * 1.25, 0.14, 0.044 * scale, 2800, this.sfxGain);
      setTimeout(() => this.playPluck(base * 1.5, 0.16, 0.046 * scale, 3200, this.sfxGain), 55);
      if (m === "excited") {
        setTimeout(() => this.playPluck(base * 1.875, 0.2, 0.04 * scale, 3400, this.sfxGain), 110);
      }
      return;
    }
    if (m === "crying" || m === "sad") {
      // Soft descending sigh cadence
      this.playPluck(base * 0.96, 0.26, 0.046 * scale, 1450, this.sfxGain);
      setTimeout(() => this.playPluck(base * 0.84, 0.28, 0.042 * scale, 1200, this.sfxGain), 95);
      if (m === "crying") {
        setTimeout(() => this.playPluck(base * 0.76, 0.32, 0.036 * scale, 1050, this.sfxGain), 195);
      }
      return;
    }
    if (m === "worried" || m === "concerned") {
      this.playPluck(base, 0.22, 0.042 * scale, 1550, this.sfxGain);
      setTimeout(() => this.playPluck(base * 0.91, 0.26, 0.038 * scale, 1300, this.sfxGain), 85);
      return;
    }
    if (m === "angry") {
      // Firm, low, punchy double strike
      this.playPluck(base * 0.74, 0.16, 0.058 * scale, 1750, this.sfxGain);
      setTimeout(() => this.playPluck(base * 0.68, 0.19, 0.054 * scale, 1650, this.sfxGain), 62);
      return;
    }
    if (m === "fear" || m === "nervous") {
      // Quick shaky urgent rise
      this.playPluck(base * 1.16, 0.1, 0.046 * scale, 2600, this.sfxGain);
      setTimeout(() => this.playPluck(base * 1.38, 0.12, 0.042 * scale, 2900, this.sfxGain), 45);
      setTimeout(() => this.playPluck(base * 1.28, 0.14, 0.038 * scale, 2600, this.sfxGain), 95);
      return;
    }
    if (m === "surprised") {
      this.playPluck(base * 1.15, 0.1, 0.044 * scale, 2700, this.sfxGain);
      setTimeout(() => this.playPluck(base * 1.62, 0.18, 0.046 * scale, 3300, this.sfxGain), 50);
      return;
    }
    if (m === "relieved" || m === "confident" || m === "determined" || m === "warm") {
      this.playPluck(base, 0.18, 0.042 * scale, 1950, this.sfxGain);
      setTimeout(() => this.playPluck(base * 1.33, 0.24, 0.042 * scale, 2350, this.sfxGain), 68);
      return;
    }
    this.playSpeakerCue(speaker, voiceVolume);
  }

  playSwimStroke() {
    this.playNoiseBurst({
      duration: 0.16,
      filterType: "bandpass",
      freq: 520,
      freqEnd: 240,
      Q: 0.9,
      gainVal: 0.1,
    });
  }

  playTreeRustle() {
    this.playNoiseBurst({
      duration: 0.2,
      filterType: "bandpass",
      freq: 1450,
      freqEnd: 820,
      Q: 1.2,
      gainVal: 0.095,
    });
  }

  playWoodBump() {
    this.playNoiseBurst({
      duration: 0.09,
      filterType: "lowpass",
      freq: 360,
      freqEnd: 140,
      Q: 1.1,
      gainVal: 0.12,
    });
    this.playPluck(118, 0.1, 0.07, 680, this.sfxGain);
  }

  playDash() {
    this.playNoiseBurst({
      duration: 0.16,
      filterType: "bandpass",
      freq: 920,
      freqEnd: 380,
      Q: 1.2,
      gainVal: 0.11,
    });
  }

  playJump() {
    this.playNoiseBurst({
      duration: 0.12,
      filterType: "bandpass",
      freq: 420,
      freqEnd: 780,
      Q: 1.3,
      gainVal: 0.09,
    });
    this.playPluck(330, 0.14, 0.07, 1800, this.sfxGain);
  }

  playLand() {
    this.playNoiseBurst({
      duration: 0.1,
      filterType: "lowpass",
      freq: 520,
      freqEnd: 180,
      Q: 1.0,
      gainVal: 0.1,
    });
  }

  playLanternRecover() {
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playPluck(n, 0.85, 0.16, 3200, this.sfxGain), idx * 75);
    });
    setTimeout(() => this.playFluteNote(783.99, 0.9, 0.06), 140);
  }

  playUpgrade() {
    const notes = [329.63, 440.0, 554.37, 659.25];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playPluck(n, 0.7, 0.14, 3000, this.sfxGain), idx * 65);
    });
  }

  playBicycleBell() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    [0, 0.11].forEach((offset) => {
      const t = ctx.currentTime + offset;
      [1567.98, 2093.0].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(idx === 0 ? 0.11 : 0.07, t + 0.008);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
        osc.connect(env);
        env.connect(this.sfxGain);
        if (this.reverbSend) env.connect(this.reverbSend);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    });
  }

  playPinwheel() {
    this.playNoiseBurst({
      duration: 0.24,
      filterType: "bandpass",
      freq: 620,
      freqEnd: 1380,
      Q: 1.4,
      gainVal: 0.12,
    });
    this.playPluck(523.25, 0.28, 0.08, 2600, this.sfxGain);
  }

  playChimeBell(step = 0) {
    const notes = [587.33, 659.25, 783.99, 987.77];
    const freq = notes[Math.abs(step) % notes.length];
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const t = ctx.currentTime;
    [freq, freq * 2.02].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.05, t + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      osc.connect(env);
      env.connect(this.sfxGain);
      if (this.reverbSend) env.connect(this.reverbSend);
      osc.start(t);
      osc.stop(t + 0.92);
    });
  }

  playGoatBleat() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoG = ctx.createGain();
    const env = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(290, t);
    osc.frequency.linearRampToValueAtTime(240, t + 0.26);
    lfo.frequency.value = 26;
    lfoG.gain.value = 18;
    lfo.connect(lfoG);
    lfoG.connect(osc.frequency);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 950;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.11, t + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.connect(filter);
    filter.connect(env);
    env.connect(this.sfxGain);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + 0.3);
    lfo.stop(t + 0.3);
  }

  playLotusBloom() {
    const chord = [440.0, 554.37, 659.25, 880.0];
    chord.forEach((n, idx) => {
      setTimeout(() => this.playPluck(n, 0.75, 0.11, 3000, this.sfxGain), idx * 55);
    });
  }

  playSteamHiss() {
    this.playNoiseBurst({
      duration: 0.35,
      filterType: "highpass",
      freq: 1450,
      freqEnd: 780,
      Q: 0.9,
      gainVal: 0.14,
      useReverb: true,
    });
  }

  playSplash() {
    this.playNoiseBurst({
      duration: 0.22,
      filterType: "bandpass",
      freq: 980,
      freqEnd: 380,
      Q: 1.0,
      gainVal: 0.16,
    });
  }

  playFirework() {
    this.playNoiseBurst({
      duration: 0.36,
      filterType: "bandpass",
      freq: 1900,
      freqEnd: 460,
      Q: 0.8,
      gainVal: 0.16,
      useReverb: true,
    });
    const fanfare = [523.25, 659.25, 783.99, 1046.5];
    fanfare.forEach((n, idx) => {
      setTimeout(() => this.playPluck(n, 0.8, 0.13, 3800, this.sfxGain), idx * 70);
    });
  }

  playBloomFanfare() {
    const notes = [392.0, 493.88, 587.33, 739.99, 987.77];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playPluck(n, 0.72, 0.15, 3400, this.sfxGain), idx * 55);
    });
    setTimeout(() => this.playFluteNote(783.99, 0.7, 0.075), 110);
  }

  playMilestoneChime() {
    const notes = [440.0, 554.37, 659.25, 880.0];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playPluck(n, 0.5, 0.14, 3000, this.sfxGain), idx * 50);
    });
  }

  playMissionComplete() {
    const notes = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playPluck(n, 0.85, 0.18, 3200, this.sfxGain), idx * 78);
    });
    setTimeout(() => this.playFluteNote(880.0, 0.95, 0.09), 180);
  }
}

export const soundFX = new SoundEngine();
