import { useGameStore } from "../state/useGameStore";

/**
 * Tiny Web Audio synthesizer. No external audio files — every cue is
 * generated procedurally. The context starts lazily on the first user
 * gesture to satisfy autoplay policies.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Call once from a pointerdown/keydown listener to unlock audio. */
export function unlockAudio(): void {
  ensureContext();
}

function tone(
  freq: number,
  duration: number,
  opts: { type?: OscillatorType; delay?: number; gain?: number; slideTo?: number } = {},
): void {
  if (useGameStore.getState().muted) return;
  const c = ensureContext();
  if (!c || !master) return;
  const t0 = c.currentTime + (opts.delay ?? 0);
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(freq, t0);
  if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(opts.slideTo, t0 + duration);
  const peak = opts.gain ?? 0.5;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

function noise(duration: number, opts: { delay?: number; gain?: number; lowpass?: number } = {}): void {
  if (useGameStore.getState().muted) return;
  const c = ensureContext();
  if (!c || !master) return;
  const t0 = c.currentTime + (opts.delay ?? 0);
  const len = Math.max(1, Math.floor(c.sampleRate * duration));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = opts.lowpass ?? 900;
  const g = c.createGain();
  const peak = opts.gain ?? 0.25;
  g.gain.setValueAtTime(peak, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  /** clear electronic blip for UI selection */
  select(): void {
    tone(880, 0.09, { type: "triangle", gain: 0.35 });
    tone(1320, 0.07, { type: "sine", delay: 0.03, gain: 0.2 });
  },
  back(): void {
    tone(560, 0.08, { type: "triangle", gain: 0.3 });
  },
  /** short two-note melody for Prizmi reactions */
  prizmi(): void {
    tone(988, 0.1, { type: "square", gain: 0.12 });
    tone(1319, 0.14, { type: "square", delay: 0.09, gain: 0.12 });
  },
  prizmiHappy(): void {
    tone(1047, 0.09, { type: "square", gain: 0.12 });
    tone(1319, 0.09, { type: "square", delay: 0.08, gain: 0.12 });
    tone(1568, 0.16, { type: "square", delay: 0.16, gain: 0.12 });
  },
  /** rising arpeggio for transformation */
  transform(): void {
    const seq = [523, 659, 784, 1047, 1319, 1568];
    seq.forEach((f, i) => tone(f, 0.22, { type: "sawtooth", delay: i * 0.14, gain: 0.14 }));
    tone(2093, 0.6, { type: "sine", delay: seq.length * 0.14, gain: 0.2 });
  },
  /** bright chord for rescue success */
  success(): void {
    tone(784, 0.5, { type: "sine", gain: 0.2 });
    tone(988, 0.5, { type: "sine", delay: 0.02, gain: 0.18 });
    tone(1175, 0.6, { type: "sine", delay: 0.04, gain: 0.18 });
    tone(1568, 0.7, { type: "sine", delay: 0.1, gain: 0.14 });
  },
  fail(): void {
    tone(220, 0.18, { type: "triangle", gain: 0.2, slideTo: 165 });
  },
  /** low glitch noise for Calamity */
  calamity(): void {
    noise(0.5, { gain: 0.18, lowpass: 500 });
    tone(110, 0.5, { type: "sawtooth", gain: 0.12, slideTo: 82 });
    tone(233, 0.3, { type: "square", delay: 0.15, gain: 0.06 });
  },
  scan(): void {
    tone(660, 0.12, { type: "sine", gain: 0.12, slideTo: 990 });
  },
  craft(): void {
    tone(523, 0.1, { type: "triangle", gain: 0.15 });
    tone(659, 0.1, { type: "triangle", delay: 0.1, gain: 0.15 });
    tone(784, 0.1, { type: "triangle", delay: 0.2, gain: 0.15 });
    tone(1047, 0.3, { type: "sine", delay: 0.3, gain: 0.2 });
  },
  points(): void {
    tone(1568, 0.06, { type: "sine", gain: 0.12 });
    tone(1760, 0.06, { type: "sine", delay: 0.05, gain: 0.12 });
    tone(2093, 0.1, { type: "sine", delay: 0.1, gain: 0.12 });
  },
  sync(): void {
    tone(659, 0.14, { type: "sine", gain: 0.16 });
    tone(831, 0.14, { type: "sine", delay: 0.12, gain: 0.16 });
    tone(988, 0.14, { type: "sine", delay: 0.24, gain: 0.16 });
    tone(1319, 0.4, { type: "sine", delay: 0.36, gain: 0.2 });
  },
};

export function useAudio(): typeof sfx {
  return sfx;
}
