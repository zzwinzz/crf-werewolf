/**
 * Sound Synthesizer & Embedded SFX Engine for Werewolf Game
 * 100% offline, zero external dependencies required, high-fidelity embedded audio.
 */

import { embeddedSfx } from './embeddedSfx';

class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  private ambientGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private activeAmbientNodes: { stop: () => void }[] = [];
  private currentAmbientType: 'night' | 'day' | null = null;
  private currentSfxVolume: number = 0.8;
  private currentAmbientVolume: number = 0.4;
  private useEmbeddedSfx: boolean = true;

  constructor() {
    if (typeof window !== 'undefined') {
      embeddedSfx.init();
    }
  }

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1.0;
      this.masterGain.connect(this.ctx.destination);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.4;
      this.ambientGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.7;
      this.sfxGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolumes(ambientVol: number, sfxVol: number) {
    this.currentAmbientVolume = Math.max(0, Math.min(1, ambientVol));
    this.currentSfxVolume = Math.max(0, Math.min(1, sfxVol));

    embeddedSfx.setAmbientVolume(this.currentAmbientVolume);

    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(this.currentAmbientVolume, this.ctx.currentTime, 0.05);
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.currentSfxVolume, this.ctx.currentTime, 0.05);
    }
  }

  public setAmbientVolume(ambientVol: number) {
    this.currentAmbientVolume = Math.max(0, Math.min(1, ambientVol));
    embeddedSfx.setAmbientVolume(this.currentAmbientVolume);
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(this.currentAmbientVolume, this.ctx.currentTime, 0.05);
    }
  }

  public setSfxVolume(sfxVol: number) {
    this.currentSfxVolume = Math.max(0, Math.min(1, sfxVol));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.currentSfxVolume, this.ctx.currentTime, 0.05);
    }
  }

  // --- AMBIENT SOUNDS ---

  public startNightAmbient() {
    if (this.useEmbeddedSfx) {
      embeddedSfx.startAmbient('night_ambient', this.currentAmbientVolume);
      this.currentAmbientType = 'night';
      return;
    }

    this.initContext();
    if (!this.ctx || !this.ambientGain) return;
    if (this.currentAmbientType === 'night') return;
    this.stopAmbient();
    this.currentAmbientType = 'night';

    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1. Dark Sub Drone
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const droneGain = ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(55, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(55.8, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(140, now);
    filter.Q.setValueAtTime(3, now);

    droneGain.gain.setValueAtTime(0.01, now);
    droneGain.gain.exponentialRampToValueAtTime(0.25, now + 3);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(droneGain);
    droneGain.connect(this.ambientGain);

    osc1.start();
    osc2.start();

    // 2. Wind noise generator
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(320, now);
    windFilter.Q.setValueAtTime(2.5, now);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(0.2, now);
    lfoGain.gain.setValueAtTime(150, now);
    lfo.connect(windFilter.frequency);
    lfo.start();

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.01, now);
    windGain.gain.exponentialRampToValueAtTime(0.12, now + 4);

    whiteNoise.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(this.ambientGain);

    whiteNoise.start();

    // 3. Periodic Cricket interval
    const cricketInterval = window.setInterval(() => {
      if (this.currentAmbientType !== 'night' || !this.ctx) return;
      this.playCricketChirp();
    }, 4000);

    this.activeAmbientNodes.push({
      stop: () => {
        clearInterval(cricketInterval);
        try {
          droneGain.gain.setTargetAtTime(0.001, ctx.currentTime, 0.5);
          windGain.gain.setTargetAtTime(0.001, ctx.currentTime, 0.5);
          setTimeout(() => {
            try {
              osc1.stop();
              osc2.stop();
              whiteNoise.stop();
              lfo.stop();
            } catch {}
          }, 800);
        } catch {}
      }
    });
  }

  public startDayAmbient() {
    if (this.useEmbeddedSfx) {
      embeddedSfx.startAmbient('day_ambient', this.currentAmbientVolume);
      this.currentAmbientType = 'day';
      return;
    }

    this.initContext();
    if (!this.ctx || !this.ambientGain) return;
    if (this.currentAmbientType === 'day') return;
    this.stopAmbient();
    this.currentAmbientType = 'day';

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const freqs = [261.63, 329.63, 392.00, 523.25];
    const oscs: OscillatorNode[] = [];
    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.001, now);
    padGain.gain.exponentialRampToValueAtTime(0.12, now + 2.5);

    freqs.forEach(freq => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.connect(padGain);
      osc.start();
      oscs.push(osc);
    });

    padGain.connect(this.ambientGain);

    const birdInterval = window.setInterval(() => {
      if (this.currentAmbientType !== 'day' || !this.ctx) return;
      this.playBirdChirp();
    }, 5500);

    this.activeAmbientNodes.push({
      stop: () => {
        clearInterval(birdInterval);
        try {
          padGain.gain.setTargetAtTime(0.001, ctx.currentTime, 0.5);
          setTimeout(() => {
            oscs.forEach(o => {
              try { o.stop(); } catch {}
            });
          }, 800);
        } catch {}
      }
    });
  }

  public stopAmbient() {
    embeddedSfx.stopAmbient();
    this.activeAmbientNodes.forEach(node => node.stop());
    this.activeAmbientNodes = [];
    this.currentAmbientType = null;
  }

  // --- INDIVIDUAL SFX ---

  public playWolfHowl() {
    if (this.useEmbeddedSfx) {
      embeddedSfx.play('wolf_howl', this.currentSfxVolume);
      return;
    }

    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(4, now);

    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 1.2);
    osc.frequency.exponentialRampToValueAtTime(440, now + 2.8);
    osc.frequency.exponentialRampToValueAtTime(260, now + 4.2);

    filter.frequency.setValueAtTime(350, now);
    filter.frequency.exponentialRampToValueAtTime(900, now + 1.2);
    filter.frequency.exponentialRampToValueAtTime(400, now + 4.2);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.4, now + 0.8);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 4.5);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 4.6);
  }

  public playVillageBell() {
    if (this.useEmbeddedSfx) {
      embeddedSfx.play('village_bell', this.currentSfxVolume);
      return;
    }

    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const partials = [
      { f: 440, gain: 0.5, decay: 3.5 },
      { f: 884, gain: 0.3, decay: 2.8 },
      { f: 1210, gain: 0.2, decay: 2.0 },
      { f: 1760, gain: 0.15, decay: 1.5 }
    ];

    partials.forEach(({ f, gain: partGain, decay }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);

      gain.gain.setValueAtTime(partGain * 0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now);
      osc.stop(now + decay + 0.1);
    });
  }

  public playGong() {
    if (this.useEmbeddedSfx) {
      embeddedSfx.play('gong', this.currentSfxVolume);
      return;
    }

    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 2.5);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, now);
    filter.frequency.exponentialRampToValueAtTime(120, now + 3);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 3.8);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 4);
  }

  public playHeartbeat() {
    if (this.useEmbeddedSfx) {
      embeddedSfx.play('heartbeat', this.currentSfxVolume);
      return;
    }

    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const playThump = (time: number, freq: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc.frequency.exponentialRampToValueAtTime(35, time + duration);

      gain.gain.setValueAtTime(0.6, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(time);
      osc.stop(time + duration + 0.05);
    };

    playThump(now, 85, 0.18);
    playThump(now + 0.22, 70, 0.22);
  }

  public playMagicSpell() {
    if (this.useEmbeddedSfx) {
      embeddedSfx.play('magic_spell', this.currentSfxVolume);
      return;
    }

    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
    notes.forEach((freq, index) => {
      const startTime = now + index * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.25, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.6);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(startTime);
      osc.stop(startTime + 0.65);
    });
  }

  public playGunshot() {
    if (this.useEmbeddedSfx) {
      embeddedSfx.play('gunshot', this.currentSfxVolume);
      return;
    }

    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const bufferSize = ctx.sampleRate * 0.5;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(80, now + 0.4);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(now);

    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(150, now);
    subOsc.frequency.exponentialRampToValueAtTime(30, now + 0.3);

    subGain.gain.setValueAtTime(0.7, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    subOsc.connect(subGain);
    subGain.connect(this.sfxGain);
    subOsc.start(now);
    subOsc.stop(now + 0.35);
  }

  public playCountdownTick(isFinal: boolean = false) {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = isFinal ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isFinal ? 880 : 440, now);

    gain.gain.setValueAtTime(isFinal ? 0.4 : 0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isFinal ? 0.35 : 0.08));

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playVictoryFanfare() {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const notes = [
      { f: 523.25, time: 0, dur: 0.15 },
      { f: 659.25, time: 0.15, dur: 0.15 },
      { f: 783.99, time: 0.3, dur: 0.2 },
      { f: 1046.50, time: 0.5, dur: 0.8 }
    ];

    notes.forEach(({ f, time, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + time);

      gain.gain.setValueAtTime(0.35, now + time);
      gain.gain.exponentialRampToValueAtTime(0.001, now + time + dur);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now + time);
      osc.stop(now + time + dur + 0.1);
    });
  }

  private playCricketChirp() {
    if (!this.ctx || !this.ambientGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(4500 + Math.random() * 500, now);

    gain.gain.setValueAtTime(0.02, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.ambientGain);

    osc.start(now);
    osc.stop(now + 0.15);
  }

  private playBirdChirp() {
    if (!this.ctx || !this.ambientGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2400, now);
    osc.frequency.exponentialRampToValueAtTime(3200, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(2600, now + 0.18);

    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(gain);
    gain.connect(this.ambientGain);

    osc.start(now);
    osc.stop(now + 0.25);
  }
}

export const soundSynth = new SoundSynthesizer();
