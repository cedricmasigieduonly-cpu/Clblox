class SoundEffects {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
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
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPlace() {
    this.playTone(520, 0.09, 'triangle', 0.08);
    this.playTone(720, 0.08, 'sine', 0.06, 0.04);
  }

  playRemove() {
    this.playTone(340, 0.08, 'triangle', 0.06);
    this.playTone(240, 0.1, 'sine', 0.05, 0.04);
  }

  playWaveStart() {
    this.playTone(392, 0.12, 'sine', 0.07, 0);
    this.playTone(493.88, 0.12, 'sine', 0.07, 0.08);
    this.playTone(587.33, 0.18, 'sine', 0.08, 0.16);
  }

  playSuccess() {
    this.playTone(523.25, 0.12, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.08, 0.09);
    this.playTone(783.99, 0.24, 'triangle', 0.09, 0.18);
  }

  playAlert() {
    this.playTone(280, 0.14, 'sawtooth', 0.05, 0);
    this.playTone(220, 0.2, 'sawtooth', 0.05, 0.12);
  }

  playClick() {
    this.playTone(640, 0.05, 'sine', 0.04);
  }
}

export const soundFx = new SoundEffects();
