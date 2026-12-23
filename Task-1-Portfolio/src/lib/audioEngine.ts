/**
 * Lightweight, zero-asset procedural Web Audio engine for the DILEEP.DEO
 * AAA Game Launch Screen.
 * - Muted by default.
 * - Respects browser autoplay rules: AudioContext is created/resumed ONLY
 *   after an explicit user interaction (clicking the Sound toggle).
 */

class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private enabled = false;
  private initialized = false;

  private initContext() {
    if (this.initialized || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);

      // Subtle dark sci-fi ambient pad: dual detuned low sine/triangle drones + lowpass filter
      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.14;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 185;
      filter.Q.value = 1.6;

      const oscSub = ctx.createOscillator();
      oscSub.type = 'sine';
      oscSub.frequency.value = 46.25; // F#1 deep sub

      const oscHarm = ctx.createOscillator();
      oscHarm.type = 'triangle';
      oscHarm.frequency.value = 69.3; // C#2 fifth
      oscHarm.detune.value = 4;

      const oscAir = ctx.createOscillator();
      oscAir.type = 'sine';
      oscAir.frequency.value = 138.59; // C#3 subtle shimmer

      const airGain = ctx.createGain();
      airGain.gain.value = 0.22;

      // Slow breathing LFO on filter cutoff
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.09;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 55;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      oscSub.connect(filter);
      oscHarm.connect(filter);
      oscAir.connect(airGain);
      airGain.connect(filter);
      filter.connect(droneGain);
      droneGain.connect(master);

      oscSub.start();
      oscHarm.start();
      oscAir.start();
      lfo.start();

      this.ctx = ctx;
      this.masterGain = master;
      this.droneGain = droneGain;
      this.initialized = true;
    } catch {
      // Audio unavailable — fail silently
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public toggle(): boolean {
    return this.setEnabled(!this.enabled);
  }

  public setEnabled(next: boolean): boolean {
    this.enabled = next;
    if (next) {
      this.initContext();
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => undefined);
      }
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.45, now, 0.35);
      }
    } else if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.18);
    }
    return this.enabled;
  }

  /** Crisp subtle metallic tick on menu hover/focus */
  public playHover() {
    if (!this.enabled || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.08, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch {
      // ignore
    }
  }

  /** Cinematic low confirm resonance on menu enter / click */
  public playConfirm() {
    if (!this.enabled || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const oscLow = this.ctx.createOscillator();
      const oscHigh = this.ctx.createOscillator();
      const g = this.ctx.createGain();

      oscLow.type = 'sine';
      oscLow.frequency.setValueAtTime(140, now);
      oscLow.frequency.exponentialRampToValueAtTime(52, now + 0.45);

      oscHigh.type = 'sine';
      oscHigh.frequency.setValueAtTime(554.37, now); // C#5
      oscHigh.frequency.exponentialRampToValueAtTime(277.18, now + 0.4);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.24, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

      oscLow.connect(g);
      oscHigh.connect(g);
      g.connect(this.masterGain);

      oscLow.start(now);
      oscHigh.start(now);
      oscLow.stop(now + 0.58);
      oscHigh.stop(now + 0.58);
    } catch {
      // ignore
    }
  }

  /** Gracefully fade down the ambient bed when exiting the game menu into the site */
  public fadeOutAndStop() {
    this.enabled = false;
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
      if (this.droneGain) {
        this.droneGain.gain.setTargetAtTime(0.0001, now, 0.25);
      }
    } catch {
      // ignore
    }
  }
}

export const gameAudio = new GameAudioEngine();
