// Procedural Web Audio API multi-track festive chiptune & cozy fireplace synth for Christmas Days

export type MusicTrackId = 'auto' | 'jingle_bounce' | 'snowflake_waltz' | 'deck_the_cabin';
export type PlayableTrackId = Exclude<MusicTrackId, 'auto'>;

interface SequencerStep {
  lead: number;
  bass: number;
  chord: number;
  hat: boolean;
  kick: boolean;
}

const N = {
  R: 0,
  A2: 110.0, B2: 123.47,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5,
};

// Track 1: Jingle Bell Bounce (Upbeat C major holiday groove)
const TRACK_JINGLE_BOUNCE: SequencerStep[] = [
  { lead: N.E5, bass: N.C3, chord: N.G4, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.G3, chord: N.E4, hat: false, kick: false },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.C3, chord: N.G4, hat: false, kick: true },
  { lead: N.G5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.G3, chord: N.C5, hat: false, kick: false },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },

  { lead: N.E5, bass: N.C3, chord: N.G4, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.G3, chord: N.E4, hat: false, kick: false },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.C3, chord: N.G4, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.C5, bass: N.G3, chord: N.E4, hat: false, kick: false },
  { lead: N.D5, bass: N.R,  chord: N.R,  hat: true,  kick: false },

  { lead: N.E5, bass: N.C3, chord: N.G4, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.G5, bass: N.E3, chord: N.C5, hat: false, kick: false },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.C5, bass: N.G3, chord: N.E4, hat: false, kick: true },
  { lead: N.D5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.C3, chord: N.G4, hat: false, kick: false },
  { lead: N.G5, bass: N.E3, chord: N.R,  hat: true,  kick: false },

  { lead: N.F5, bass: N.F3, chord: N.A4, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.F5, bass: N.C3, chord: N.C5, hat: false, kick: false },
  { lead: N.F5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.F5, bass: N.F3, chord: N.A4, hat: false, kick: true },
  { lead: N.E5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.C3, chord: N.G4, hat: false, kick: false },
  { lead: N.E5, bass: N.G3, chord: N.R,  hat: true,  kick: false },

  { lead: N.E5, bass: N.D3, chord: N.A4, hat: false, kick: true },
  { lead: N.D5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.D5, bass: N.A3, chord: N.Fs4, hat: false, kick: false },
  { lead: N.E5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.D5, bass: N.G3, chord: N.B4, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.G5, bass: N.D3, chord: N.D5, hat: false, kick: false },
  { lead: N.F5, bass: N.G3, chord: N.R,  hat: true,  kick: false },

  { lead: N.D5, bass: N.G3, chord: N.B4, hat: false, kick: true },
  { lead: N.G5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.G5, bass: N.D3, chord: N.D5, hat: false, kick: false },
  { lead: N.A5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.G5, bass: N.G3, chord: N.B4, hat: false, kick: true },
  { lead: N.F5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.C3, chord: N.C5, hat: false, kick: false },
  { lead: N.C5, bass: N.E3, chord: N.R,  hat: true,  kick: false },
];

// Track 2: Snowflake Waltz / Sugar-Plum Bell Sparkle (playful staccato winter bells)
const TRACK_SNOWFLAKE_WALTZ: SequencerStep[] = [
  { lead: N.G5, bass: N.E3, chord: N.B4, hat: false, kick: true },
  { lead: N.E5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.G5, bass: N.B2, chord: N.E4, hat: false, kick: false },
  { lead: N.Fs5, bass: N.R, chord: N.R,  hat: true,  kick: false },
  { lead: N.Eb5, bass: N.E3, chord: N.B4, hat: false, kick: true },
  { lead: N.E5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.D5, bass: N.B2, chord: N.G4, hat: false, kick: false },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },

  { lead: N.C5, bass: N.A2, chord: N.E4, hat: false, kick: true },
  { lead: N.E5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.A5, bass: N.E3, chord: N.C5, hat: false, kick: false },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.G5, bass: N.C3, chord: N.E4, hat: false, kick: true },
  { lead: N.E5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.B4, bass: N.G3, chord: N.D4, hat: false, kick: false },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },

  { lead: N.G5, bass: N.E3, chord: N.B4, hat: false, kick: true },
  { lead: N.E5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.B5, bass: N.B2, chord: N.G4, hat: false, kick: false },
  { lead: N.A5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.G5, bass: N.C3, chord: N.E4, hat: false, kick: true },
  { lead: N.Fs5, bass: N.R, chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.G3, chord: N.B4, hat: false, kick: false },
  { lead: N.D5, bass: N.R,  chord: N.R,  hat: true,  kick: false },

  { lead: N.C5, bass: N.F3, chord: N.A4, hat: false, kick: true },
  { lead: N.D5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.C3, chord: N.G4, hat: false, kick: false },
  { lead: N.G5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.Fs5, bass: N.D3, chord: N.A4, hat: false, kick: true },
  { lead: N.D5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.G5, bass: N.G3, chord: N.B4, hat: false, kick: false },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
];

// Track 3: Fireside Carol (Energetic Deck-the-Halls dance groove in F/C)
const TRACK_DECK_THE_CABIN: SequencerStep[] = [
  { lead: N.C6, bass: N.F3, chord: N.A4, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.Bb5, bass: N.C3, chord: N.G4, hat: false, kick: false },
  { lead: N.A5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.G5, bass: N.F3, chord: N.A4, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.F5, bass: N.C3, chord: N.A4, hat: false, kick: false },
  { lead: N.G5, bass: N.R,  chord: N.R,  hat: true,  kick: false },

  { lead: N.A5, bass: N.F3, chord: N.C5, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.F5, bass: N.C3, chord: N.A4, hat: false, kick: false },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.G5, bass: N.Bb3, chord: N.D5, hat: false, kick: true },
  { lead: N.A5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.Bb5, bass: N.G3, chord: N.D5, hat: false, kick: false },
  { lead: N.G5, bass: N.C3, chord: N.R,  hat: true,  kick: false },

  { lead: N.A5, bass: N.F3, chord: N.C5, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.G5, bass: N.C3, chord: N.Bb4, hat: false, kick: false },
  { lead: N.F5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.C3, chord: N.G4, hat: false, kick: true },
  { lead: N.R,  bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.F5, bass: N.F3, chord: N.A4, hat: false, kick: false },
  { lead: N.R,  bass: N.C3, chord: N.R,  hat: true,  kick: false },

  { lead: N.C5, bass: N.C3, chord: N.G4, hat: false, kick: true },
  { lead: N.D5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.E5, bass: N.G3, chord: N.C5, hat: false, kick: false },
  { lead: N.G5, bass: N.R,  chord: N.R,  hat: true,  kick: false },
  { lead: N.F5, bass: N.F3, chord: N.A4, hat: false, kick: true },
  { lead: N.R,  bass: N.C3, chord: N.C5, hat: true,  kick: false },
  { lead: N.A5, bass: N.F3, chord: N.F5, hat: false, kick: false },
  { lead: N.C6, bass: N.C3, chord: N.R,  hat: true,  kick: false },
];

const TRACKS: Record<PlayableTrackId, { label: string; steps: SequencerStep[]; stepMs: number }> = {
  jingle_bounce: {
    label: 'Jingle Bounce',
    steps: TRACK_JINGLE_BOUNCE,
    stepMs: 170,
  },
  snowflake_waltz: {
    label: 'Snowflake Waltz',
    steps: TRACK_SNOWFLAKE_WALTZ,
    stepMs: 160,
  },
  deck_the_cabin: {
    label: 'Fireside Carol',
    steps: TRACK_DECK_THE_CABIN,
    stepMs: 155,
  },
};

const TRACK_ORDER: PlayableTrackId[] = ['jingle_bounce', 'snowflake_waltz', 'deck_the_cabin'];

class ChristmasAudioEngine {
  private ctx: AudioContext | null = null;
  private musicMasterGain: GainNode | null = null;
  private sfxMasterGain: GainNode | null = null;

  private muted = false;
  private musicEnabled = true;
  private musicDucked = false;
  private musicVolume = 0.7;
  private sfxVolume = 0.8;
  private trackMode: MusicTrackId = 'auto';
  private activeTrackIndex = 0;
  private loopsOnCurrentTrack = 0;

  private musicTimer: number | null = null;
  private reloadTimer: number | null = null;
  private stepIndex = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const mv = localStorage.getItem('cd_music_vol');
        const sv = localStorage.getItem('cd_sfx_vol');
        const tr = localStorage.getItem('cd_track');
        if (mv !== null) this.musicVolume = Math.max(0, Math.min(1, Number(mv)));
        if (sv !== null) this.sfxVolume = Math.max(0, Math.min(1, Number(sv)));
        if (tr === 'auto' || tr === 'jingle_bounce' || tr === 'snowflake_waltz' || tr === 'deck_the_cabin') {
          this.trackMode = tr;
        }
      } catch {
        // ignore storage errors
      }
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.musicMasterGain = this.ctx.createGain();
      this.sfxMasterGain = this.ctx.createGain();
      this.musicMasterGain.connect(this.ctx.destination);
      this.sfxMasterGain.connect(this.ctx.destination);
      this.syncGainNodes();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private syncGainNodes(): void {
    if (!this.ctx || !this.musicMasterGain || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const targetMusic =
      this.muted || !this.musicEnabled || this.musicDucked
        ? 0.0001
        : Math.max(0.0001, this.musicVolume);
    const targetSfx = this.muted ? 0.0001 : Math.max(0.0001, this.sfxVolume);
    this.musicMasterGain.gain.setTargetAtTime(targetMusic, now, 0.03);
    this.sfxMasterGain.gain.setTargetAtTime(targetSfx, now, 0.02);
  }

  public setMusicDucked(ducked: boolean): void {
    this.musicDucked = ducked;
    this.syncGainNodes();
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          if (!this.muted && this.musicEnabled && this.musicTimer === null) {
            this.startMusic(true);
          }
        })
        .catch(() => {});
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public getTrackMode(): MusicTrackId {
    return this.trackMode;
  }

  public setMusicVolume(v: number): void {
    this.musicVolume = Math.max(0, Math.min(1, v));
    if (this.musicVolume > 0 && !this.musicEnabled) {
      this.musicEnabled = true;
    }
    try {
      localStorage.setItem('cd_music_vol', String(this.musicVolume));
    } catch {
      // ignore
    }
    this.syncGainNodes();
    if (this.musicVolume > 0 && !this.muted && this.musicTimer === null) {
      this.startMusic(true);
    }
  }

  public setSfxVolume(v: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    try {
      localStorage.setItem('cd_sfx_vol', String(this.sfxVolume));
    } catch {
      // ignore
    }
    this.syncGainNodes();
  }

  public setTrackMode(mode: MusicTrackId): void {
    this.trackMode = mode;
    this.stepIndex = 0;
    this.loopsOnCurrentTrack = 0;
    try {
      localStorage.setItem('cd_track', mode);
    } catch {
      // ignore
    }
    if (!this.muted && this.musicEnabled) {
      this.startMusic(true);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.syncGainNodes();
    if (muted) {
      this.stopMusic();
    } else if (this.musicEnabled) {
      this.startMusic(true);
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    this.syncGainNodes();
    if (!enabled) {
      this.stopMusic();
    } else if (!this.muted) {
      this.startMusic(true);
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.08,
    delay = 0,
    slideTo?: number,
    channel: 'music' | 'sfx' = 'sfx'
  ): void {
    if (this.muted || freq <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const dest = channel === 'music' ? this.musicMasterGain : this.sfxMasterGain;
    if (!dest) return;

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
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playSleighShaker(): void {
    if (this.muted || !this.musicEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running' || !this.musicMasterGain) return;
    const len = Math.floor(ctx.sampleRate * 0.032);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5400;

    const gain = ctx.createGain();
    gain.gain.value = 0.022;
    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.musicMasterGain);
    src.start();
  }

  private playSoftKick(): void {
    this.playTone(130, 0.085, 'sine', 0.05, 0, 48, 'music');
  }

  public playSplashChime(): void {
    this.playTone(523.25, 0.18, 'triangle', 0.07, 0);
    this.playTone(659.25, 0.18, 'triangle', 0.07, 0.1);
    this.playTone(783.99, 0.25, 'triangle', 0.08, 0.2);
    this.playTone(1046.5, 0.45, 'sine', 0.07, 0.32);
  }

  public playPickup(): void {
    this.playTone(440, 0.09, 'square', 0.045, 0, 660);
  }

  public playStokeFire(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'running' && this.sfxMasterGain) {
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
      gain.connect(this.sfxMasterGain);
      noise.start();
    }
    this.playTone(392, 0.12, 'triangle', 0.07, 0.04);
    this.playTone(523.25, 0.16, 'triangle', 0.07, 0.1);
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
    this.playTone(1174.66, 0.28, 'sine', 0.07, 0);
    this.playTone(1567.98, 0.32, 'triangle', 0.045, 0.06);
  }

  public playDayComplete(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.08, idx * 0.1);
    });
  }

  public playGameOver(): void {
    this.playTone(392, 0.25, 'triangle', 0.06, 0);
    this.playTone(349.23, 0.25, 'triangle', 0.06, 0.18);
    this.playTone(311.13, 0.45, 'triangle', 0.06, 0.36);
  }

  public playPianoNote(freq: number, perfect = true, bassFreq = 0): void {
    if (this.muted || freq <= 0) return;
    // Rich upright acoustic piano voice (fundamental + warm octave + soft hammer overtone)
    this.playTone(freq, 0.48, 'triangle', perfect ? 0.115 : 0.085, 0, undefined, 'sfx');
    this.playTone(freq * 2, 0.24, 'sine', perfect ? 0.04 : 0.025, 0, undefined, 'sfx');
    if (perfect) {
      this.playTone(freq * 1.5, 0.32, 'sine', 0.03, 0.012, undefined, 'sfx');
    }
    if (bassFreq > 0) {
      this.playTone(bassFreq, 0.55, 'triangle', 0.052, 0, undefined, 'sfx');
      this.playTone(bassFreq * 1.5, 0.45, 'sine', 0.026, 0.02, undefined, 'sfx');
    }
  }

  public playPianoMistake(): void {
    if (this.muted) return;
    this.playTone(138.59, 0.18, 'sawtooth', 0.04, 0, 116.54, 'sfx');
    this.playTone(146.83, 0.16, 'square', 0.028, 0.02, 123.47, 'sfx');
  }

  private getCurrentTrack(): { label: string; steps: SequencerStep[]; stepMs: number } {
    if (this.trackMode === 'auto') {
      const id = TRACK_ORDER[this.activeTrackIndex % TRACK_ORDER.length];
      return TRACKS[id];
    }
    return TRACKS[this.trackMode];
  }

  public startMusic(forceReload = false): void {
    if (this.muted || !this.musicEnabled) return;
    if (forceReload) {
      this.stopMusic();
    } else if (this.musicTimer !== null) {
      return;
    }

    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    this.stepIndex = 0;
    this.loopsOnCurrentTrack = 0;

    const scheduleNext = () => {
      if (this.muted || !this.musicEnabled) {
        this.musicTimer = null;
        return;
      }

      const activeCtx = this.ensureContext();
      if (activeCtx && activeCtx.state === 'suspended') {
        void activeCtx.resume().catch(() => {});
      }

      const track = this.getCurrentTrack();
      const idx = this.stepIndex % track.steps.length;
      const step = track.steps[idx];

      if (activeCtx && activeCtx.state === 'running') {
        if (step.lead > 0) {
          this.playTone(step.lead, 0.16, 'triangle', 0.048, 0, undefined, 'music');
          if (idx % 4 === 0) {
            this.playTone(step.lead * 2, 0.11, 'sine', 0.015, 0, undefined, 'music');
          }
        }
        if (step.bass > 0) {
          this.playTone(step.bass, 0.18, 'triangle', 0.042, 0, undefined, 'music');
        }
        if (step.chord > 0) {
          this.playTone(step.chord, 0.13, 'sine', 0.02, 0, undefined, 'music');
        }
        if (step.hat) {
          this.playSleighShaker();
        }
        if (step.kick) {
          this.playSoftKick();
        }
        this.stepIndex += 1;
        if (this.stepIndex >= track.steps.length) {
          this.stepIndex = 0;
          this.loopsOnCurrentTrack += 1;
          if (this.trackMode === 'auto' && this.loopsOnCurrentTrack >= 2) {
            this.loopsOnCurrentTrack = 0;
            this.activeTrackIndex = (this.activeTrackIndex + 1) % TRACK_ORDER.length;
          }
        }
      }

      const swingDelta = idx % 2 === 0 ? 10 : -10;
      this.musicTimer = window.setTimeout(scheduleNext, track.stepMs + swingDelta);
    };

    this.musicTimer = window.setTimeout(scheduleNext, 80);

    // Double-load verification pass: guarantees playback immediately once AudioContext transitions to running
    if (this.reloadTimer === null) {
      this.reloadTimer = window.setTimeout(() => {
        this.reloadTimer = null;
        if (!this.muted && this.musicEnabled) {
          const c = this.ensureContext();
          if (c && c.state === 'suspended') {
            void c.resume().then(() => {
              this.stopMusic();
              this.startMusic(false);
            }).catch(() => {});
          } else if (this.musicTimer === null) {
            this.startMusic(false);
          }
        }
      }, 260);
    }
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.reloadTimer !== null) {
      window.clearTimeout(this.reloadTimer);
      this.reloadTimer = null;
    }
  }
}

export const audioEngine = new ChristmasAudioEngine();
