// Tiny WebAudio synth: combo chimes, wrong-click thud, countdown ticks,
// a completion fanfare and a soft generative music loop. No audio files.

const CHIME_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
const MUSIC_CHORDS = [
  [261.63, 329.63, 392.0],
  [220.0, 261.63, 329.63],
  [174.61, 220.0, 261.63],
  [196.0, 246.94, 293.66],
];

export class ObservatoryAudio {
  constructor() {
    this.context = null;
    this.masterGain = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  /** Create the context on the first user gesture (browser requirement). */
  ensureStarted() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    this.context = new AudioCtor();
    this.masterGain = this.context.createGain();
    this.masterGain.gain.value = 0;
    this.masterGain.connect(this.context.destination);
    // Ramp up to the stored master volume (default 0.5) instead of
    // snapping the gain on, and honour a mute toggled before startup.
    this.setMasterVolume(this.masterVolume ?? 0.5);
  }

  setMuted(muted) {
    this.muted = muted;
    // Re-apply the stored master volume; setMasterVolume keeps the
    // audible gain at 0 while muted and restores it on unmute.
    this.setMasterVolume(this.masterVolume ?? 0.5);
  }

  /**
   * Set the master output level (0..1), clamped so overlapping chimes and
   * the music loop can never push the destination into harsh clipping.
   * Stored even before the AudioContext exists, so ensureStarted() can
   * apply it on creation; while muted the audible gain stays at 0.
   */
  setMasterVolume(volume) {
    const clamped = Math.min(1, Math.max(0, Number(volume) || 0));
    this.masterVolume = clamped;
    if (this.masterGain && this.context) {
      const audible = this.muted ? 0 : clamped;
      this.masterGain.gain.setTargetAtTime(audible, this.context.currentTime, 0.03);
    }
    return clamped;
  }

  playTone(frequency, durationSeconds, type = 'sine', volume = 0.22, delaySeconds = 0) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + delaySeconds;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSeconds);
    oscillator.connect(gain);
    gain.connect(this.masterGain);
    oscillator.start(start);
    oscillator.stop(start + durationSeconds + 0.05);
  }

  /** Rising pentatonic chime; higher combo climbs the scale. */
  playFoundChime(combo) {
    const note = CHIME_SCALE[Math.min(combo - 1, CHIME_SCALE.length - 1)];
    this.playTone(note, 0.5, 'sine', 0.26);
    this.playTone(note * 2, 0.34, 'triangle', 0.1, 0.02);
    this.playTone(note * 1.5, 0.42, 'sine', 0.12, 0.07);
  }

  playWrongThud() {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(150, start);
    oscillator.frequency.exponentialRampToValueAtTime(62, start + 0.22);
    gain.gain.setValueAtTime(0.32, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.26);
    oscillator.connect(gain);
    gain.connect(this.masterGain);
    oscillator.start(start);
    oscillator.stop(start + 0.3);
  }

  playHintSparkle() {
    this.playTone(1567.98, 0.3, 'sine', 0.14);
    this.playTone(2093.0, 0.38, 'sine', 0.12, 0.09);
  }

  playCountdownTick(urgent) {
    this.playTone(urgent ? 1174.66 : 880.0, 0.09, 'square', 0.05);
  }

  playButtonClick() {
    this.playTone(659.25, 0.12, 'triangle', 0.12);
  }

  playCompleteFanfare() {
    [523.25, 659.25, 783.99, 1046.5].forEach((note, i) => {
      this.playTone(note, 0.65, 'triangle', 0.22, i * 0.13);
      this.playTone(note / 2, 0.65, 'sine', 0.1, i * 0.13);
    });
    this.playTone(1318.51, 0.9, 'sine', 0.18, 0.56);
  }

  playFailTone() {
    [392.0, 329.63, 261.63].forEach((note, i) => {
      this.playTone(note, 0.5, 'triangle', 0.18, i * 0.18);
    });
  }

  /** Gentle arpeggio loop under gameplay; safe to call repeatedly. */
  startMusic() {
    if (!this.context || this.musicTimer) return;
    const playStep = () => {
      if (!this.muted) {
        const chord = MUSIC_CHORDS[Math.floor(this.musicStep / 4) % MUSIC_CHORDS.length];
        const note = chord[this.musicStep % chord.length];
        this.playTone(note * 2, 1.15, 'sine', 0.045);
        if (this.musicStep % 4 === 0) this.playTone(chord[0], 2.4, 'triangle', 0.05);
      }
      this.musicStep += 1;
    };
    playStep();
    this.musicTimer = window.setInterval(playStep, 620);
  }

  stopMusic() {
    if (this.musicTimer) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
  }
}
