// Cozy Christmas Music-Box & Web Audio Sound Engine
// Purely synthesized cheerful major-key chimes — zero horror drones, zero external files.

export type SfxType =
  | 'click'
  | 'correct'
  | 'wrong'
  | 'discover'
  | 'tick'
  | 'unlock'
  | 'victory'
  | 'dialogue'
  | 'flip';

interface AudioSettings {
  muted: boolean;
  musicEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
}

const STORAGE_KEY = 'christmas_arcade_audio_v1';

// Cheerful C-Major Christmas Music-Box Melody (notes in Hz)
// Bright, cozy, uplifting festive progression (inspired by Jingle Bells / Deck the Halls cadence)
const MELODY_SEQUENCE: Array<{ note: number; bass?: number; dur: number }> = [
  // Phrase 1: Bright music-box opening
  { note: 659.25, bass: 261.63, dur: 0.36 }, // E5 + C4
  { note: 659.25, dur: 0.36 },               // E5
  { note: 659.25, bass: 329.63, dur: 0.72 }, // E5 + E4
  { note: 659.25, bass: 261.63, dur: 0.36 }, // E5 + C4
  { note: 659.25, dur: 0.36 },               // E5
  { note: 659.25, bass: 329.63, dur: 0.72 }, // E5 + E4
  { note: 659.25, bass: 261.63, dur: 0.36 }, // E5 + C4
  { note: 783.99, dur: 0.36 },               // G5
  { note: 523.25, bass: 196.00, dur: 0.54 }, // C5 + G3
  { note: 587.33, dur: 0.18 },               // D5
  { note: 659.25, bass: 261.63, dur: 1.08 }, // E5 + C4

  // Phrase 2: Warm sleigh-bell climb
  { note: 698.46, bass: 174.61, dur: 0.36 }, // F5 + F3
  { note: 698.46, dur: 0.36 },               // F5
  { note: 698.46, bass: 220.00, dur: 0.54 }, // F5 + A3
  { note: 698.46, dur: 0.18 },               // F5
  { note: 698.46, bass: 261.63, dur: 0.36 }, // F5 + C4
  { note: 659.25, dur: 0.36 },               // E5
  { note: 659.25, bass: 196.00, dur: 0.36 }, // E5 + G3
  { note: 659.25, dur: 0.18 },               // E5
  { note: 659.25, dur: 0.18 },               // E5
  { note: 587.33, bass: 196.00, dur: 0.36 }, // D5 + G3
  { note: 587.33, dur: 0.36 },               // D5
  { note: 659.25, dur: 0.36 },               // E5
  { note: 587.33, bass: 196.00, dur: 0.72 }, // D5 + G3
  { note: 783.99, bass: 246.94, dur: 0.72 }, // G5 + B3

  // Phrase 3: Gentle celesta answer
  { note: 659.25, bass: 261.63, dur: 0.36 }, // E5
  { note: 659.25, dur: 0.36 },
  { note: 659.25, bass: 329.63, dur: 0.72 },
  { note: 659.25, bass: 261.63, dur: 0.36 },
  { note: 659.25, dur: 0.36 },
  { note: 659.25, bass: 329.63, dur: 0.72 },
  { note: 659.25, bass: 261.63, dur: 0.36 },
  { note: 783.99, dur: 0.36 },               // G5
  { note: 523.25, bass: 196.00, dur: 0.54 }, // C5
  { note: 587.33, dur: 0.18 },               // D5
  { note: 659.25, bass: 261.63, dur: 1.08 }, // E5

  // Phrase 4: Cozy resolution
  { note: 698.46, bass: 174.61, dur: 0.36 }, // F5
  { note: 698.46, dur: 0.36 },
  { note: 698.46, bass: 220.00, dur: 0.54 },
  { note: 698.46, dur: 0.18 },
  { note: 698.46, bass: 261.63, dur: 0.36 },
  { note: 659.25, dur: 0.36 },               // E5
  { note: 659.25, bass: 196.00, dur: 0.36 },
  { note: 783.99, dur: 0.36 },               // G5
  { note: 783.99, bass: 196.00, dur: 0.36 }, // G5
  { note: 698.46, dur: 0.36 },               // F5
  { note: 587.33, bass: 246.94, dur: 0.36 }, // D5
  { note: 523.25, bass: 261.63, dur: 1.44 }, // C5 home!
];

class SoundManager {
  private ctx: AudioContext | null = null;
  private settings: AudioSettings;
  private musicTimer: number | null = null;
  private stepIndex = 0;
  private isPlayingMusic = false;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.settings = this.loadSettings();
  }

  private loadSettings(): AudioSettings {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return {
          muted: false,
          musicEnabled: true,
          musicVolume: 0.25,
          sfxVolume: 0.45,
          ...JSON.parse(raw),
        };
      }
    } catch {
      // ignore storage errors
    }
    return {
      muted: false,
      musicEnabled: true,
      musicVolume: 0.25,
      sfxVolume: 0.45,
    };
  }

  private saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      // ignore
    }
    this.listeners.forEach((cb) => cb());
  }

  public subscribe(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlockAndStartMusicIfEnabled() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.settings.musicEnabled && !this.settings.muted && !this.isPlayingMusic) {
      this.startMusic();
    }
  }

  public setMuted(muted: boolean) {
    this.settings.muted = muted;
    if (muted) {
      this.stopMusic();
    } else if (this.settings.musicEnabled) {
      this.startMusic();
    }
    this.saveSettings();
  }

  public setMusicEnabled(enabled: boolean) {
    this.settings.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    } else if (!this.settings.muted) {
      this.ensureContext();
      this.startMusic();
    }
    this.saveSettings();
  }

  public setMusicVolume(vol: number) {
    this.settings.musicVolume = Math.max(0, Math.min(1, vol));
    this.saveSettings();
  }

  public setSfxVolume(vol: number) {
    this.settings.sfxVolume = Math.max(0, Math.min(1, vol));
    this.saveSettings();
  }

  private playMusicBoxNote(freq: number, gainLevel: number, duration: number, type: OscillatorType = 'sine') {
    const ctx = this.ctx;
    if (!ctx || this.settings.muted || !this.settings.musicEnabled) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Subtle octave bell shimmer at very low gain
    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.14, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, now);

    const peak = Math.max(0.001, gainLevel * this.settings.musicVolume * 0.22);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.22, duration * 1.15));

    osc.connect(filter);
    harmonic.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration * 1.2 + 0.05);
    harmonic.stop(now + duration * 1.2 + 0.05);
  }

  public startMusic() {
    if (this.isPlayingMusic || this.settings.muted || !this.settings.musicEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.isPlayingMusic = true;
    const scheduleNext = () => {
      if (!this.isPlayingMusic || this.settings.muted || !this.settings.musicEnabled) return;
      const item = MELODY_SEQUENCE[this.stepIndex];
      this.playMusicBoxNote(item.note, 0.9, item.dur, 'sine');
      if (item.bass) {
        this.playMusicBoxNote(item.bass, 0.45, item.dur * 1.4, 'triangle');
      }
      this.stepIndex = (this.stepIndex + 1) % MELODY_SEQUENCE.length;
      this.musicTimer = window.setTimeout(scheduleNext, item.dur * 1000);
    };
    scheduleNext();
  }

  public stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicTimer !== null) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    delay = 0,
    volScale = 1
  ) {
    if (this.settings.muted || this.settings.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const peak = Math.max(0.001, this.settings.sfxVolume * 0.25 * volScale);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  public playSfx(sfx: SfxType) {
    if (this.settings.muted) return;
    switch (sfx) {
      case 'click':
        this.tone(580, 0.06, 'triangle', 0, 0.7);
        break;
      case 'flip':
        this.tone(440, 0.07, 'sine', 0, 0.55);
        this.tone(620, 0.07, 'sine', 0.04, 0.45);
        break;
      case 'dialogue':
        this.tone(523.25, 0.06, 'sine', 0, 0.45);
        this.tone(659.25, 0.08, 'sine', 0.05, 0.45);
        break;
      case 'tick':
        this.tone(740, 0.05, 'sine', 0, 0.5);
        break;
      case 'correct':
        this.tone(523.25, 0.12, 'triangle', 0, 0.85);
        this.tone(659.25, 0.14, 'triangle', 0.08, 0.85);
        this.tone(783.99, 0.22, 'sine', 0.16, 0.9);
        break;
      case 'wrong':
        // Gentle friendly nudge, never harsh or scary
        this.tone(330, 0.12, 'triangle', 0, 0.65);
        this.tone(262, 0.18, 'triangle', 0.1, 0.55);
        break;
      case 'discover':
        this.tone(587.33, 0.14, 'sine', 0, 0.8);
        this.tone(783.99, 0.14, 'sine', 0.09, 0.85);
        this.tone(1046.5, 0.32, 'sine', 0.18, 0.9);
        break;
      case 'unlock':
        this.tone(392, 0.12, 'triangle', 0, 0.8);
        this.tone(523.25, 0.12, 'triangle', 0.08, 0.8);
        this.tone(659.25, 0.14, 'triangle', 0.16, 0.85);
        this.tone(783.99, 0.28, 'sine', 0.24, 0.95);
        break;
      case 'victory': {
        const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
        const delays = [0, 0.1, 0.2, 0.32, 0.48, 0.6];
        const durs = [0.15, 0.15, 0.18, 0.2, 0.15, 0.55];
        notes.forEach((n, i) => this.tone(n, durs[i], 'triangle', delays[i], 0.95));
        break;
      }
    }
  }
}

export const soundManager = new SoundManager();
