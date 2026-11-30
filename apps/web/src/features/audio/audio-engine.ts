// Procedural sound (agreed scope: drone, possession whoosh, heartbeat, shatter chime,
// curse-lifted swell).
// Everything is synthesised with the Web Audio API: no sound files, nothing to license.
// Browsers start audio only after a user gesture, so nothing plays until `unlock()`.
// In environments without Web Audio (tests, old browsers) every method is a quiet no-op.
import type { Emotion } from "@possessed/scene-schema";

/** Heartbeat rate per emotion (beats per minute). */
export const HEARTBEAT_BPM: Record<Emotion, number> = {
  hurt: 88,
  distracted: 70,
  happy: 72,
  uneasy: 84,
  defensive: 90,
  anxious: 100,
  neutral: 64,
};

type AudioContextConstructor = typeof AudioContext;

function audioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    AudioContext?: AudioContextConstructor;
    webkitAudioContext?: AudioContextConstructor;
  };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private droneBus: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private heartbeatTimer: number | null = null;
  private muted = false;
  private droneOn = false;

  /** Create (once) and resume the audio context. Call from a user gesture. */
  unlock(): void {
    if (!this.ctx) this.build();
    void this.ctx?.resume();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.05);
    }
  }

  /** The low ambient drone and distant wind. Fades in and out over ~1.5 s. */
  setDrone(on: boolean): void {
    this.droneOn = on;
    if (this.ctx && this.droneBus) {
      this.droneBus.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.5);
    }
  }

  /** The inhale whoosh of entering a body, or a shorter exhale when leaving. */
  whoosh(kind: "dive" | "leave"): void {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.noise) return;
    const length = kind === "dive" ? 1.3 : 0.8;
    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(kind === "dive" ? 300 : 1600, now);
    filter.frequency.exponentialRampToValueAtTime(kind === "dive" ? 1800 : 280, now + length);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(kind === "dive" ? 0.32 : 0.2, now + length * 0.6);
    gain.gain.linearRampToValueAtTime(0, now + length);
    source.connect(filter).connect(gain).connect(this.master);
    source.start(now);
    source.stop(now + length + 0.05);
  }

  /** The possessed character's muffled heartbeat, at their emotion's rate. */
  startHeartbeat(bpm: number): void {
    this.stopHeartbeat();
    if (!this.ctx) return;
    const beat = () => {
      this.thump(0);
      this.thump(0.14);
    };
    beat();
    this.heartbeatTimer = window.setInterval(beat, 60000 / bpm);
  }

  stopHeartbeat(): void {
    if (this.heartbeatTimer !== null) window.clearInterval(this.heartbeatTimer);
    this.heartbeatTimer = null;
  }

  /**
   * An assumption shatters: a soft glass chime, a few high partials with a long, gentle
   * decay through a little reverb-like delay. Quiet and never sharp (no jump scares).
   */
  chime(): void {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const now = ctx.currentTime;
    const bus = ctx.createGain();
    bus.gain.value = 0.09;
    const echo = ctx.createDelay(1);
    echo.delayTime.value = 0.23;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.35;
    bus.connect(this.master);
    bus.connect(echo);
    echo.connect(feedback).connect(echo);
    echo.connect(this.master);
    [1568, 2093, 2637, 3136].forEach((frequency, i) => {
      const at = now + i * 0.06;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = frequency;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(1 / (i + 1.5), at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 1.6);
      osc.connect(gain).connect(bus);
      osc.start(at);
      osc.stop(at + 1.7);
    });
    // Let the echo die away, then free the nodes.
    window.setTimeout(() => {
      bus.disconnect();
      echo.disconnect();
      feedback.disconnect();
    }, 3500);
  }

  /** Curse lifted: a slow, warm chord swell. */
  swell(): void {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 3);
    gain.gain.linearRampToValueAtTime(0, now + 9);
    gain.connect(this.master);
    for (const frequency of [261.63, 329.63, 392, 523.25]) {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = frequency;
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 9.1);
    }
  }

  private thump(offset: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const at = ctx.currentTime + offset;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(62, at);
    osc.frequency.exponentialRampToValueAtTime(40, at + 0.12);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(offset === 0 ? 0.35 : 0.22, at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.16);
    osc.connect(gain).connect(this.master);
    osc.start(at);
    osc.stop(at + 0.2);
  }

  private build(): void {
    const Ctor = audioContextConstructor();
    if (!Ctor) return;
    const ctx = new Ctor();
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.9;
    this.master.connect(ctx.destination);

    // Two seconds of white noise, reused by the wind and the whoosh.
    const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    this.noise = noise;

    this.droneBus = ctx.createGain();
    this.droneBus.gain.value = this.droneOn ? 1 : 0;
    this.droneBus.connect(this.master);

    // Drone: two slightly detuned low sines beating slowly, softened by a low-pass.
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.value = 380;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.07;
    droneFilter.connect(droneGain).connect(this.droneBus);
    for (const frequency of [55, 55.7, 82.4]) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = frequency;
      osc.connect(droneFilter);
      osc.start();
    }

    // Distant wind: band-passed noise, very quiet and perfectly steady (time is frozen).
    const wind = ctx.createBufferSource();
    wind.buffer = noise;
    wind.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.value = 520;
    windFilter.Q.value = 0.6;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.018;
    wind.connect(windFilter).connect(windGain).connect(this.droneBus);
    wind.start();
  }
}

/** The one audio engine for the app. */
export const audioEngine = new AudioEngine();
