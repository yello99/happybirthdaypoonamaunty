// Tiny Web Audio synth — no dependencies, works offline.
let ctx: AudioContext | null = null;
let muted = false;

const isBrowser = () => typeof window !== "undefined";
const KEY = "ncert.sfx.muted";

if (isBrowser()) {
  try { muted = localStorage.getItem(KEY) === "1"; } catch {}
}

function ac(): AudioContext | null {
  if (!isBrowser()) return null;
  if (!ctx) {
    const C = (window.AudioContext || (window as any).webkitAudioContext);
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tone(
  freq: number,
  durMs: number,
  opts: { type?: OscillatorType; gain?: number; sweepTo?: number; delayMs?: number } = {},
) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + (opts.delayMs ?? 0) / 1000;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(freq, t0);
  if (opts.sweepTo) osc.frequency.exponentialRampToValueAtTime(opts.sweepTo, t0 + durMs / 1000);
  const peak = opts.gain ?? 0.18;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + durMs / 1000);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + durMs / 1000 + 0.02);
}

export const SFX = {
  click: () => tone(520, 70, { type: "square", gain: 0.08 }),
  tap:   () => tone(680, 60, { type: "triangle", gain: 0.1 }),
  correct: () => {
    tone(660, 120, { type: "triangle", gain: 0.15 });
    tone(880, 140, { type: "triangle", gain: 0.15, delayMs: 90 });
    tone(1320, 180, { type: "triangle", gain: 0.15, delayMs: 200 });
  },
  wrong: () => {
    tone(220, 180, { type: "sawtooth", gain: 0.12, sweepTo: 110 });
  },
  finish: () => {
    [523, 659, 784, 1047].forEach((f, i) =>
      tone(f, 180, { type: "triangle", gain: 0.16, delayMs: i * 90 }),
    );
  },
  levelup: () => {
    [392, 523, 659, 784, 988].forEach((f, i) =>
      tone(f, 140, { type: "square", gain: 0.1, delayMs: i * 70 }),
    );
  },
  pop: () => tone(900, 90, { type: "sine", gain: 0.12, sweepTo: 1500 }),
  isMuted: () => muted,
  setMuted: (m: boolean) => {
    muted = m;
    if (isBrowser()) { try { localStorage.setItem(KEY, m ? "1" : "0"); } catch {} }
  },
  toggle: () => { SFX.setMuted(!muted); return muted; },
};
