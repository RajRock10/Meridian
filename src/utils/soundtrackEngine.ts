import type { TopicKey } from '../types/news';

export type GrooveStyle = 'pulse' | 'pluck' | 'anthem' | 'cosmic' | 'warm';

export interface SoundtrackProfile {
  topicKey: TopicKey;
  trackName: string;
  moodLabel: string;
  tempoMs: number;
  padFreqs: number[];
  arpFreqs: number[];
  chordProgression: number[][];
  bassProgression: number[];
  melodyPattern: (number | null)[];
  grooveStyle: GrooveStyle;
  waveform: OscillatorType;
  filterCutoffHz: number;
  delaySec: number;
  delayFeedback: number;
}

export const SOUNDTRACK_PROFILES: Record<TopicKey, SoundtrackProfile> = {
  ai: {
    topicKey: 'ai',
    trackName: 'Neural Pulse',
    moodLabel: 'Synthwave Groove · AI & Models',
    tempoMs: 220, // ~136 BPM 8th-note drive
    padFreqs: [146.83, 220.0, 261.63, 329.63],
    arpFreqs: [293.66, 349.23, 440.0, 523.25, 587.33, 659.25],
    // Dm9 -> Bbmaj7 -> C6 -> Am7
    chordProgression: [
      [146.83, 220.0, 261.63, 329.63],
      [116.54, 174.61, 220.0, 293.66],
      [130.81, 196.0, 220.0, 329.63],
      [110.0, 164.81, 220.0, 261.63],
    ],
    bassProgression: [73.42, 58.27, 65.41, 55.0], // D2 -> Bb1 -> C2 -> A1
    melodyPattern: [
      587.33, null, 659.25, 587.33, 523.25, null, 440.0, 523.25,
      587.33, null, 698.46, 659.25, 587.33, 523.25, 440.0, null,
    ],
    grooveStyle: 'pulse',
    waveform: 'sawtooth',
    filterCutoffHz: 3600,
    delaySec: 0.22,
    delayFeedback: 0.3,
  },
  tech: {
    topicKey: 'tech',
    trackName: 'Silicon Minimal',
    moodLabel: 'Electro-Kinetic Pluck · Tech & Chips',
    tempoMs: 210, // Crisp ~142 BPM groove
    padFreqs: [220.0, 277.18, 329.63, 440.0],
    arpFreqs: [440.0, 554.37, 659.25, 739.99, 880.0, 659.25],
    // A -> E -> F#m -> D
    chordProgression: [
      [220.0, 277.18, 329.63, 440.0],
      [164.81, 246.94, 329.63, 415.3],
      [185.0, 220.0, 277.18, 369.99],
      [146.83, 220.0, 293.66, 369.99],
    ],
    bassProgression: [110.0, 82.41, 92.5, 73.42], // A2 -> E2 -> F#2 -> D2
    melodyPattern: [
      880.0, 659.25, null, 739.99, 659.25, null, 554.37, 659.25,
      880.0, null, 987.77, 880.0, 739.99, 659.25, 554.37, null,
    ],
    grooveStyle: 'pluck',
    waveform: 'triangle',
    filterCutoffHz: 4200,
    delaySec: 0.21,
    delayFeedback: 0.28,
  },
  world: {
    topicKey: 'world',
    trackName: 'Broadcast Horizon',
    moodLabel: 'Headline Anthem · World Affairs',
    tempoMs: 245, // Authoritative ~122 BPM newsroom drive
    padFreqs: [196.0, 233.08, 293.66, 392.0],
    arpFreqs: [293.66, 349.23, 392.0, 466.16, 587.33, 466.16],
    // Gm -> Eb -> F -> Dm/D7
    chordProgression: [
      [196.0, 233.08, 293.66, 392.0],
      [155.56, 233.08, 293.66, 392.0],
      [174.61, 220.0, 261.63, 349.23],
      [146.83, 220.0, 293.66, 369.99],
    ],
    bassProgression: [98.0, 77.78, 87.31, 73.42], // G2 -> Eb2 -> F2 -> D2
    melodyPattern: [
      392.0, null, 466.16, 587.33, null, 523.25, 466.16, 440.0,
      392.0, null, 587.33, null, 698.46, 587.33, 523.25, null,
    ],
    grooveStyle: 'anthem',
    waveform: 'sawtooth',
    filterCutoffHz: 3200,
    delaySec: 0.245,
    delayFeedback: 0.26,
  },
  science: {
    topicKey: 'science',
    trackName: 'Orbital Drift',
    moodLabel: 'Cosmic Shimmer · Science & Space',
    tempoMs: 265, // Expansive ~113 BPM pulse
    padFreqs: [130.81, 196.0, 246.94, 329.63],
    arpFreqs: [329.63, 392.0, 493.88, 587.33, 659.25, 493.88],
    // Cmaj7 -> D6 -> Em9 -> Bm7
    chordProgression: [
      [130.81, 196.0, 246.94, 329.63],
      [146.83, 220.0, 293.66, 369.99],
      [164.81, 246.94, 293.66, 369.99],
      [123.47, 185.0, 246.94, 293.66],
    ],
    bassProgression: [65.41, 73.42, 82.41, 61.74], // C2 -> D2 -> E2 -> B1
    melodyPattern: [
      659.25, null, 739.99, null, 987.77, 739.99, 659.25, null,
      587.33, null, 659.25, 739.99, 659.25, null, 493.88, null,
    ],
    grooveStyle: 'cosmic',
    waveform: 'triangle',
    filterCutoffHz: 4100,
    delaySec: 0.3,
    delayFeedback: 0.32,
  },
  climate: {
    topicKey: 'climate',
    trackName: 'Solar Resonance',
    moodLabel: 'Warm Horizon Groove · Clean Energy',
    tempoMs: 240, // Uplifting ~125 BPM chillwave
    padFreqs: [155.56, 233.08, 293.66, 349.23],
    arpFreqs: [311.13, 349.23, 392.0, 466.16, 587.33, 466.16],
    // Ebmaj7 -> Cm7 -> Abmaj7 -> Bb6
    chordProgression: [
      [155.56, 233.08, 293.66, 349.23],
      [130.81, 196.0, 233.08, 293.66],
      [103.83, 155.56, 196.0, 261.63],
      [116.54, 174.61, 233.08, 293.66],
    ],
    bassProgression: [77.78, 65.41, 51.91, 58.27], // Eb2 -> C2 -> Ab1 -> Bb1
    melodyPattern: [
      466.16, null, 587.33, 622.25, null, 587.33, 466.16, 392.0,
      466.16, null, 622.25, 698.46, 622.25, 587.33, 466.16, null,
    ],
    grooveStyle: 'warm',
    waveform: 'triangle',
    filterCutoffHz: 3500,
    delaySec: 0.24,
    delayFeedback: 0.28,
  },
};

export function getSoundtrackProfile(topicKey: TopicKey): SoundtrackProfile {
  return SOUNDTRACK_PROFILES[topicKey] ?? SOUNDTRACK_PROFILES.ai;
}

export function clampVolume(volume: number): number {
  if (!Number.isFinite(volume)) return 0.85;
  return Math.min(1, Math.max(0, volume));
}

type StateListener = () => void;

class ProceduralSoundtrackPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private warmthFilter: BiquadFilterNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedbackGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private stepTimer: number | null = null;
  private stepIndex = 0;
  private activeTopic: TopicKey | null = null;
  private muted = false;
  private volume = 0.85;
  private listeners = new Set<StateListener>();
  private unlockListenerAttached = false;

  private notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private getTargetMasterGain(): number {
    if (this.muted) return 0.0001;
    return Math.max(0.0001, this.volume * 0.72);
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Will unlock cleanly on next user interaction
      });
      this.attachUnlockOnGesture();
    }
    return this.ctx;
  }

  private attachUnlockOnGesture(): void {
    if (typeof window === 'undefined' || this.unlockListenerAttached) return;
    this.unlockListenerAttached = true;

    const resumeHandler = () => {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      if (!this.ctx || this.ctx.state === 'running') {
        this.unlockListenerAttached = false;
        window.removeEventListener('pointerdown', resumeHandler);
        window.removeEventListener('keydown', resumeHandler);
      }
    };

    window.addEventListener('pointerdown', resumeHandler, { passive: true });
    window.addEventListener('keydown', resumeHandler, { passive: true });
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  }

  public start(topicKey: TopicKey, isMuted: boolean = false): void {
    this.muted = isMuted;
    if (this.activeTopic === topicKey && this.stepTimer !== null) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      this.setMuted(isMuted);
      return;
    }

    this.stop(false);

    const ctx = this.ensureContext();
    if (!ctx) return;

    const profile = getSoundtrackProfile(topicKey);
    this.activeTopic = topicKey;
    this.stepIndex = 0;

    // Mastering compressor keeps bass + chords + drums bold and crisp without clipping
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-14, ctx.currentTime);
    compressor.knee.setValueAtTime(10, ctx.currentTime);
    compressor.ratio.setValueAtTime(4, ctx.currentTime);
    compressor.attack.setValueAtTime(0.004, ctx.currentTime);
    compressor.release.setValueAtTime(0.14, ctx.currentTime);

    const master = ctx.createGain();
    const targetGain = this.getTargetMasterGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(targetGain, ctx.currentTime + 0.14);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(profile.filterCutoffHz, ctx.currentTime);
    filter.Q.setValueAtTime(0.85, ctx.currentTime);

    // Musical stereo-feel echo loop
    const delay = ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(profile.delaySec, ctx.currentTime);
    const delayDamp = ctx.createBiquadFilter();
    delayDamp.type = 'lowpass';
    delayDamp.frequency.setValueAtTime(2400, ctx.currentTime);
    const delayFb = ctx.createGain();
    delayFb.gain.setValueAtTime(profile.delayFeedback, ctx.currentTime);
    const delayMix = ctx.createGain();
    delayMix.gain.setValueAtTime(0.32, ctx.currentTime);

    filter.connect(compressor);
    filter.connect(delay);
    delay.connect(delayDamp);
    delayDamp.connect(delayFb);
    delayFb.connect(delay);
    delayDamp.connect(delayMix);
    delayMix.connect(compressor);

    compressor.connect(master);
    master.connect(ctx.destination);

    this.masterGain = master;
    this.compressor = compressor;
    this.warmthFilter = filter;
    this.delayNode = delay;
    this.delayFeedbackGain = delayFb;

    const noiseBuffer = this.createNoiseBuffer(ctx);
    const stepSec = profile.tempoMs / 1000;

    const triggerKick = (now: number, accent: number = 1) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(44, now + 0.11);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.46 * accent, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      osc.connect(gain);
      gain.connect(compressor);
      osc.start(now);
      osc.stop(now + 0.24);
    };

    const triggerHat = (now: number, open: boolean = false) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(6600, now);

      const gain = ctx.createGain();
      const dur = open ? 0.11 : 0.045;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(open ? 0.16 : 0.11, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(hp);
      hp.connect(gain);
      gain.connect(compressor);
      src.start(now);
      src.stop(now + dur + 0.02);
    };

    const triggerSnare = (now: number) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1850, now);
      bp.Q.setValueAtTime(0.9, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(compressor);
      src.start(now);
      src.stop(now + 0.15);
    };

    const triggerChord = (freqs: number[], now: number, holdSteps: number) => {
      const chordDur = stepSec * holdSteps;
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type =
          profile.grooveStyle === 'anthem'
            ? 'sawtooth'
            : profile.grooveStyle === 'warm'
              ? 'triangle'
              : idx % 2 === 0
                ? 'triangle'
                : 'sine';
        osc.frequency.setValueAtTime(Math.max(20, freq), now);
        osc.detune.setValueAtTime(idx % 2 === 0 ? -5 : 5, now);

        const peak = idx === 0 ? 0.15 : 0.1;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.05);
        gain.gain.setValueAtTime(peak * 0.86, now + chordDur * 0.65);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + chordDur + 0.06);

        osc.connect(gain);
        gain.connect(filter);
        osc.start(now);
        osc.stop(now + chordDur + 0.08);
      });
    };

    const triggerBass = (freq: number, now: number, durationSec: number) => {
      const osc = ctx.createOscillator();
      const bassFilter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = profile.grooveStyle === 'cosmic' ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(Math.max(20, freq), now);

      bassFilter.type = 'lowpass';
      bassFilter.frequency.setValueAtTime(780, now);
      bassFilter.frequency.exponentialRampToValueAtTime(240, now + durationSec);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.36, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(bassFilter);
      bassFilter.connect(gain);
      gain.connect(compressor);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    };

    const triggerLead = (freq: number, now: number) => {
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const gain = ctx.createGain();

      oscA.type = profile.waveform;
      oscB.type = 'triangle';
      oscA.frequency.setValueAtTime(Math.max(20, freq), now);
      oscB.frequency.setValueAtTime(Math.max(20, freq * 1.003), now);

      const dur = stepSec * 1.35;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      oscA.connect(gain);
      oscB.connect(gain);
      gain.connect(filter);
      oscA.start(now);
      oscB.start(now);
      oscA.stop(now + dur + 0.02);
      oscB.stop(now + dur + 0.02);
    };

    const triggerStep = () => {
      if (!this.ctx || !this.masterGain || this.activeTopic !== topicKey) return;
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
        return;
      }

      const now = this.ctx.currentTime + 0.01;
      const stepInCycle = this.stepIndex % 32;
      const stepInBar = stepInCycle % 8;
      const chordIdx = Math.floor(stepInCycle / 8) % profile.chordProgression.length;
      const chord = profile.chordProgression[chordIdx];
      const bassRoot = profile.bassProgression[chordIdx];
      const melodyNote = profile.melodyPattern[this.stepIndex % profile.melodyPattern.length];

      // 1. Trigger warm stereo chord swell on the downbeat of each 8-step bar
      if (stepInBar === 0) {
        triggerChord(chord, now, 8);
      } else if (profile.grooveStyle === 'pluck' && stepInBar === 4) {
        triggerChord(chord, now, 3);
      }

      // 2. Driving bass groove (with energetic octave bounce)
      if (profile.grooveStyle === 'cosmic') {
        if (stepInBar === 0 || stepInBar === 4 || stepInBar === 6) {
          triggerBass(bassRoot, now, stepSec * 2.2);
        }
      } else if (stepInBar % 2 === 0 || stepInBar === 7) {
        const freq = stepInBar === 6 ? bassRoot * 2 : bassRoot;
        triggerBass(freq, now, stepSec * 0.92);
      }

      // 3. Catchy lead melody hook + responsive arpeggio fills
      if (melodyNote !== null) {
        triggerLead(melodyNote, now);
      } else if (stepInBar % 2 === 1) {
        const arpNote = profile.arpFreqs[this.stepIndex % profile.arpFreqs.length];
        triggerLead(arpNote, now);
      }

      // 4. Crisp drums / percussion groove tailored to the theme
      if (profile.grooveStyle === 'cosmic') {
        if (stepInBar === 0 || stepInBar === 4) triggerKick(now, 0.95);
        if (stepInBar % 2 === 1) triggerHat(now, stepInBar === 7);
      } else {
        if (stepInBar === 0 || stepInBar === 4) triggerKick(now, 1);
        if (stepInBar === 2 || stepInBar === 6) {
          if (profile.grooveStyle === 'anthem' || profile.grooveStyle === 'pulse') {
            triggerSnare(now);
          } else {
            triggerHat(now, true);
          }
        }
        if (stepInBar % 2 === 1) {
          triggerHat(now, false);
        }
      }

      this.stepIndex += 1;
    };

    triggerStep();
    this.stepTimer = window.setInterval(triggerStep, profile.tempoMs);
    this.notify();
  }

  public ensurePlaying(topicKey: TopicKey, isMuted: boolean = false): void {
    if (
      this.activeTopic !== topicKey ||
      this.stepTimer === null ||
      !this.ctx ||
      this.ctx.state === 'closed'
    ) {
      this.start(topicKey, isMuted);
      return;
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    this.setMuted(isMuted);
  }

  public setMuted(isMuted: boolean): void {
    this.muted = isMuted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(this.getTargetMasterGain(), now + 0.12);
    }
    this.notify();
  }

  public setVolume(nextVolume: number): void {
    this.volume = clampVolume(nextVolume);
    if (this.volume > 0 && this.muted) {
      this.muted = false;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(this.getTargetMasterGain(), now + 0.08);
    }
    this.notify();
  }

  public getVolume(): number {
    return this.volume;
  }

  public getActiveTopic(): TopicKey | null {
    return this.activeTopic;
  }

  public isPlaying(): boolean {
    return this.activeTopic !== null && this.stepTimer !== null;
  }

  public stop(shouldNotify: boolean = true): void {
    const hadActive = this.activeTopic !== null || this.stepTimer !== null;
    if (this.stepTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }

    for (const node of [
      this.delayFeedbackGain,
      this.delayNode,
      this.warmthFilter,
      this.compressor,
      this.masterGain,
    ]) {
      if (node) {
        try {
          node.disconnect();
        } catch {
          // already disconnected
        }
      }
    }

    this.delayFeedbackGain = null;
    this.delayNode = null;
    this.warmthFilter = null;
    this.compressor = null;
    this.masterGain = null;
    this.activeTopic = null;

    if (shouldNotify && hadActive) {
      this.notify();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }
}

export const soundtrackPlayer = new ProceduralSoundtrackPlayer();
