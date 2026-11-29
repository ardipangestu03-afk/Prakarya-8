// Procedural Web Audio API sound effects (zero external MP3 dependencies)

class SoundController {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(540, 0.06, 'triangle', 0.05);
  }

  playCorrect() {
    this.playTone(523.25, 0.11, 'sine', 0.08, 0);
    this.playTone(659.25, 0.11, 'sine', 0.08, 0.08);
    this.playTone(783.99, 0.18, 'sine', 0.09, 0.16);
  }

  playWrong() {
    this.playTone(260, 0.14, 'sawtooth', 0.04, 0);
    this.playTone(210, 0.18, 'sawtooth', 0.04, 0.1);
  }

  playBadge() {
    this.playTone(587.33, 0.1, 'triangle', 0.08, 0);
    this.playTone(739.99, 0.1, 'triangle', 0.08, 0.09);
    this.playTone(880, 0.12, 'triangle', 0.09, 0.18);
    this.playTone(1174.66, 0.25, 'sine', 0.09, 0.28);
  }
}

export const soundFx = new SoundController();
