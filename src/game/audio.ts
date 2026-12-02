// Procedural Web Audio API upbeat chiptune & cozy fireplace synth for Christmas Days

interface SequencerStep {
  lead: number;
  bass: number;
  chord: number;
  hat: boolean;
  kick: boolean;
}

// Note frequency helpers
const N = {
  R: 0,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, Bb3: 233.08,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
};

// Upbeat 64-step (16th/8th groove @ ~132 BPM) cheerful holiday chiptune loop
const GROOVE_PATTERN: SequencerStep[] = [
  // Bar 1 (C major bounce - Jingle Bells lively motif)
  { lead: N.E5, bass: N.C3, chord: N.G4, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.G3, chord: N.E4, hat: false, kick: false },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.C3, chord: N.G4, hat: false, kick: true },
  { lead: N.G5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.G3, chord: N.C5, hat: false, kick: false },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },

  // Bar 2 (C major pickup)
  { lead: N.E5, bass: N.C3, chord: N.G4, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.G3, chord: N.E4, hat: false, kick: false },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.C3, chord: N.G4, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.C5, bass: N.G3, chord: N.E4, hat: false, kick: false },
  { lead: N.D5, bass: N.R,  chord: N.R,  hat: true,  kick: false },

  // Bar 3 (G7 -> C bouncy phrase)
  { lead: N.E5, bass: N.C3, chord: N.G4, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.G5, bass: N.E3, chord: N.C5, hat: false, kick: false },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.C5, bass: N.G3, chord: N.E4, hat: false, kick: true },
  { lead: N.D5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.C3, chord: N.G4, hat: false, kick: false },
  { lead: N.G5, bass: N.E3, chord: N.R,  hat: true,  kick: false },

  // Bar 4 (F major lift!)
  { lead: N.F5, bass: N.F3, chord: N.A4, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.F5, bass: N.C3, chord: N.C5, hat: false, kick: false },
  { lead: N.F5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.F5, bass: N.F3, chord: N.A4, hat: false, kick: true },
  { lead: N.E5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.C3, chord: N.G4, hat: false, kick: false },
  { lead: N.E5, bass: N.G3, chord: N.R,  hat: true,  kick: false },

  // Bar 5 (D7 -> G playful turn)
  { lead: N.E5, bass: N.D3, chord: N.A4, hat: false, kick: true },
  { lead: N.D5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.D5, bass: N.A3, chord: N.F4, hat: false, kick: false },
  { lead: N.E5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.D5, bass: N.G3, chord: N.B4, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.G5, bass: N.D3, chord: N.D5, hat: false, kick: false },
  { lead: N.F5, bass: N.G3, chord: N.R,  hat: true,  kick: false },

  // Bar 6 (Upbeat B-section: Wish you a Merry Christmas bouncy groove!)
  { lead: N.D5, bass: N.G3, chord: N.B4, hat: false, kick: true },
  { lead: N.G5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.G5, bass: N.D3, chord: N.D5, hat: false, kick: false },
  { lead: N.A5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.G5, bass: N.G3, chord: N.B4, hat: false, kick: true },
  { lead: N.F5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.C3, chord: N.C5, hat: false, kick: false },
  { lead: N.C5, bass: N.E3, chord: N.R,  hat: true,  kick: false },

  // Bar 7 (A minor -> F -> G bounce)
  { lead: N.C5, bass: N.A3, chord: N.E4, hat: false, kick: true },
  { lead: N.A5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.A5, bass: N.E3, chord: N.C5, hat: false, kick: false },
  { lead: N.G5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.F5, bass: N.F3, chord: N.A4, hat: false, kick: true },
  { lead: N.E5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.D5, bass: N.G3, chord: N.B4, hat: false, kick: false },
  { lead: N.G4, bass: N.D3, chord: N.R,  hat: true,  kick: false },

  // Bar 8 (Joyful C major resolution & turnaround!)
  { lead: N.C5, bass: N.C3, chord: N.E4, hat: false, kick: true },
  { lead: N.E5, bass: N.R,  chord: N.G4, hat: true,  kick: false },
  { lead: N.G5, bass: N.G3, chord: N.C5, hat: false, kick: false },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.C5, bass: N.C3, chord: N.E4, hat: false, kick: true },
  { lead: N.D5, bass: N.G3, chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.G3, chord: N.G4, hat: false, kick: false },
  { lead: N.G5, bass: N.D3, chord: N.R,  hat: true,  kick: false },
];

class ChristmasAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicEnabled = true;
  private musicTimer: number | null = null;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopMusic();
    } else if (this.musicEnabled) {
      this.startMusic();
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    } else if (!this.muted) {
      this.startMusic();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.08,
    delay = 0,
    slideTo?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || freq <= 0) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playSleighShaker(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * 0.035);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5200;

    const gain = ctx.createGain();
    gain.gain.value = 0.016;
    src.connect(hp);
    hp.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  private playSoftKick(): void {
    this.playTone(130, 0.085, 'sine', 0.04, 0, 48);
  }

  public playSplashChime(): void {
    this.playTone(523.25, 0.18, 'triangle', 0.06, 0);
    this.playTone(659.25, 0.18, 'triangle', 0.06, 0.1);
    this.playTone(783.99, 0.25, 'triangle', 0.07, 0.2);
    this.playTone(1046.5, 0.45, 'sine', 0.06, 0.32);
  }

  public playPickup(): void {
    this.playTone(440, 0.09, 'square', 0.04, 0, 660);
  }

  public playStokeFire(): void {
    const ctx = this.ensureContext();
    if (ctx) {
      const bufferSize = Math.floor(ctx.sampleRate * 0.24);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(480, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.24);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    }
    this.playTone(392, 0.12, 'triangle', 0.06, 0.04);
    this.playTone(523.25, 0.16, 'triangle', 0.06, 0.1);
  }

  public playServeJoy(): void {
    this.playTone(659.25, 0.12, 'triangle', 0.07, 0);
    this.playTone(880, 0.18, 'triangle', 0.08, 0.08);
    this.playTone(1046.5, 0.22, 'sine', 0.06, 0.16);
  }

  public playGiftPlace(): void {
    this.playTone(523.25, 0.11, 'square', 0.035, 0);
    this.playTone(659.25, 0.11, 'square', 0.035, 0.07);
    this.playTone(783.99, 0.14, 'square', 0.035, 0.14);
    this.playTone(1046.5, 0.28, 'triangle', 0.06, 0.21);
  }

  public playBell(): void {
    this.playTone(1174.66, 0.28, 'sine', 0.065, 0);
    this.playTone(1567.98, 0.32, 'triangle', 0.04, 0.06);
  }

  public playCrackleTick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * 0.025);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 1400 + Math.random() * 1400;
    const gain = ctx.createGain();
    gain.gain.value = 0.03;
    src.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  public playDayComplete(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.07, idx * 0.1);
    });
  }

  public playGameOver(): void {
    this.playTone(392, 0.25, 'triangle', 0.06, 0);
    this.playTone(349.23, 0.25, 'triangle', 0.06, 0.18);
    this.playTone(311.13, 0.45, 'triangle', 0.06, 0.36);
  }

  public startMusic(): void {
    if (this.muted || !this.musicEnabled) return;
    if (this.musicTimer !== null) return;
    this.stepIndex = 0;

    // 175ms per 8th-ish step with subtle swing feel on odd steps
    const scheduleNext = () => {
      if (this.muted || !this.musicEnabled) {
        this.musicTimer = null;
        return;
      }
      const idx = this.stepIndex % GROOVE_PATTERN.length;
      const step = GROOVE_PATTERN[idx];
      this.stepIndex = (this.stepIndex + 1) % GROOVE_PATTERN.length;

      if (step.lead > 0) {
        this.playTone(step.lead, 0.16, 'triangle', 0.036, 0);
        // Bell shimmer octave harmonic on strong beats
        if (idx % 4 === 0) {
          this.playTone(step.lead * 2, 0.11, 'sine', 0.012, 0);
        }
      }
      if (step.bass > 0) {
        this.playTone(step.bass, 0.18, 'triangle', 0.032, 0);
      }
      if (step.chord > 0) {
        this.playTone(step.chord, 0.13, 'sine', 0.015, 0);
      }
      if (step.hat) {
        this.playSleighShaker();
      }
      if (step.kick) {
        this.playSoftKick();
      }

      const stepMs = idx % 2 === 0 ? 185 : 165; // Slight bouncy swing rhythm!
      this.musicTimer = window.setTimeout(scheduleNext, stepMs);
    };

    this.musicTimer = window.setTimeout(scheduleNext, 220);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audioEngine = new ChristmasAudioEngine();
