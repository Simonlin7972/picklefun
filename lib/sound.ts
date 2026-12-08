import { create } from "zustand";

/**
 * Court sounds, synthesised with the Web Audio API so there are no files to download
 * and they work offline. A pickleball is a hollow plastic ball with holes, so a hit is a
 * short, bright, hollow "pock"; a bounce on a hard court is the same ball, duller and lower.
 */

const KEY = "picklefun.sound";

function readOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== "0";
  } catch {
    return true;
  }
}

/** Whether sounds play. On unless the visitor turned them off. */
export const useSound = create<{ on: boolean; toggle: () => void }>((set, get) => ({
  on: typeof window === "undefined" ? true : readOn(),
  toggle: () => {
    const on = !get().on;
    set({ on });
    try {
      localStorage.setItem(KEY, on ? "1" : "0");
    } catch {
      // Storage blocked: the choice lasts for this visit.
    }
  },
}));

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

/**
 * Browsers only let a page make sound after the visitor has interacted with it, so the
 * audio starts on the first tap, click or key press.
 */
export function unlockAudio() {
  if (typeof window === "undefined") return;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    ctx = new Ctor();
    // Half a second of white noise, the raw material for every click and thud.
    noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.5), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
}

/** The audio context, if sound is on and the page has been interacted with. */
function ready(): AudioContext | null {
  if (!ctx || ctx.state !== "running" || !useSound.getState().on) return null;
  return ctx;
}

const vary = (amount: number) => 1 + (Math.random() * 2 - 1) * amount;

/** A burst of filtered noise: the crack of the contact. */
function burst(c: AudioContext, out: AudioNode, at: number, { freq, q, gain, decay }: { freq: number; q: number; gain: number; decay: number }) {
  const src = c.createBufferSource();
  src.buffer = noise;
  const band = c.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = freq;
  band.Q.value = q;
  const env = c.createGain();
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.001);
  env.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  src.connect(band).connect(env).connect(out);
  src.start(at, Math.random() * 0.4);
  src.stop(at + decay + 0.02);
}

/** A short ringing tone that sags in pitch: the hollow shell of the ball. */
function ring(c: AudioContext, out: AudioNode, at: number, { freq, drop, gain, decay, type = "sine" }: { freq: number; drop: number; gain: number; decay: number; type?: OscillatorType }) {
  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  osc.frequency.exponentialRampToValueAtTime(freq * drop, at + decay);
  const env = c.createGain();
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.002);
  env.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  osc.connect(env).connect(out);
  osc.start(at);
  osc.stop(at + decay + 0.02);
}

/**
 * The bus a sound plays through: its loudness and where it sits left to right. `low` is
 * where the bass is cut, so a hit reads as a small ball even on laptop speakers while a
 * bounce keeps its thud.
 */
function bus(c: AudioContext, volume: number, pan: number, low = 220): AudioNode {
  const gain = c.createGain();
  gain.gain.value = volume;
  const cut = c.createBiquadFilter();
  cut.type = "highpass";
  cut.frequency.value = low;
  cut.connect(gain);
  if (c.createStereoPanner) {
    const p = c.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    gain.connect(p).connect(c.destination);
  } else {
    gain.connect(c.destination);
  }
  return cut;
}

/**
 * The paddle striking the ball: a sharp, bright crack from the hard paddle face, then the
 * hollow shell ringing for a moment. `strength` 0 to 1: a soft dink up to a drive.
 */
export function playHit(strength = 1, pan = 0) {
  const c = ready();
  if (!c) return;
  const t = c.currentTime + 0.005;
  const s = Math.max(0.25, Math.min(1, strength));
  const out = bus(c, 0.6 * (0.5 + 0.5 * s), pan, 400);
  const pitch = vary(0.04) * (0.94 + 0.1 * s);
  burst(c, out, t, { freq: 4200 * pitch, q: 1.6, gain: 1, decay: 0.012 });
  burst(c, out, t, { freq: 2000 * pitch, q: 1, gain: 0.5, decay: 0.02 });
  ring(c, out, t, { freq: 1250 * pitch, drop: 0.88, gain: 0.5, decay: 0.05, type: "triangle" });
  ring(c, out, t, { freq: 2500 * pitch, drop: 0.95, gain: 0.22, decay: 0.025 });
}

/**
 * The ball landing on the court: quieter and lower than a hit, a soft knock like a ball
 * dropped on a floor, with no ring.
 */
export function playBounce(strength = 1, pan = 0) {
  const c = ready();
  if (!c) return;
  const t = c.currentTime + 0.005;
  const s = Math.max(0.2, Math.min(1, strength));
  const out = bus(c, 0.3 * (0.4 + 0.6 * s), pan, 70);
  const pitch = vary(0.06);
  burst(c, out, t, { freq: 650 * pitch, q: 0.8, gain: 0.55, decay: 0.022 });
  ring(c, out, t, { freq: 210 * pitch, drop: 0.7, gain: 0.7, decay: 0.045 });
}

/** The ball running into the net: a soft, dead thump. */
export function playNet(pan = 0) {
  const c = ready();
  if (!c) return;
  const t = c.currentTime + 0.005;
  const out = bus(c, 0.35, pan, 120);
  burst(c, out, t, { freq: 500, q: 0.7, gain: 0.8, decay: 0.09 });
  ring(c, out, t, { freq: 300, drop: 0.7, gain: 0.3, decay: 0.08 });
}
