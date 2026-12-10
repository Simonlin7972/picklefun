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
export function playHit(strength = 1, pan = 0, tune = 1) {
  const c = ready();
  if (!c) return;
  const t = c.currentTime + 0.005;
  const s = Math.max(0.25, Math.min(1, strength));
  const out = bus(c, 0.6 * (0.5 + 0.5 * s), pan, 400);
  // `tune` raises the whole sound, for a run of hits that climbs.
  const pitch = vary(0.04) * (0.94 + 0.1 * s) * tune;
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

/**
 * A crowd's voice: many people at once is noise shaped by a vowel, swelling and fading. The
 * vowel's two formants can slide, so the voice can rise (a gasp) or fall (a groan).
 */
function voices(
  c: AudioContext,
  out: AudioNode,
  at: number,
  { from, to, peak, length, gain }: { from: [number, number]; to: [number, number]; peak: number; length: number; gain: number },
) {
  const src = c.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const env = c.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + peak);
  env.gain.exponentialRampToValueAtTime(0.0001, at + length);
  env.connect(out);
  from.forEach((f, i) => {
    const band = c.createBiquadFilter();
    band.type = "bandpass";
    band.Q.value = 3.5;
    band.frequency.setValueAtTime(f, at);
    band.frequency.exponentialRampToValueAtTime(to[i], at + length);
    src.connect(band).connect(env);
  });
  src.start(at, Math.random() * 0.4);
  src.stop(at + length + 0.05);
}

/**
 * The crowd round the court: "ooh" a gasp at a run of perfect hits, "cheer" a shout and
 * applause at a long rally, "aww" a groan when a good rally is lost.
 */
export function playCrowd(mood: "ooh" | "cheer" | "aww") {
  const c = ready();
  if (!c) return;
  const t = c.currentTime + 0.01;
  const out = bus(c, 0.5, 0, 150);
  if (mood === "ooh") {
    voices(c, out, t, { from: [320, 760], to: [420, 900], peak: 0.35, length: 1.3, gain: 0.9 });
  } else if (mood === "aww") {
    voices(c, out, t, { from: [820, 1250], to: [380, 820], peak: 0.2, length: 1.1, gain: 0.8 });
  } else {
    voices(c, out, t, { from: [700, 1150], to: [640, 1050], peak: 0.15, length: 1.7, gain: 0.7 });
    // Applause: claps scattered over a second and a half, thinning out.
    for (let i = 0; i < 28; i++) {
      const when = t + 0.05 + Math.pow(Math.random(), 1.6) * 1.5;
      burst(c, out, when, { freq: 1400 * vary(0.3), q: 1.2, gain: 0.35 * vary(0.4), decay: 0.03 });
    }
  }
}

/** A long swell of noise through a filter, for sounds longer than the noise buffer. */
function rumble(c: AudioContext, out: AudioNode, at: number, { type, freq, gain, decay }: { type: BiquadFilterType; freq: number; gain: number; decay: number }) {
  const src = c.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  const env = c.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  src.connect(filter).connect(env).connect(out);
  src.start(at, Math.random() * 0.4);
  src.stop(at + decay + 0.05);
}

/**
 * A firework shell bursting `distance` metres away: a deep boom that reaches you after the
 * flash, at the speed of sound, softer and duller the farther off, and with `crackle` the
 * glittering pops of the stars as they burn out.
 */
export function playFirework(distance: number, strength = 1, crackle = false) {
  const c = ready();
  if (!c) return;
  const far = Math.max(0.15, Math.min(1, 300 / Math.max(distance, 1)));
  const t = c.currentTime + distance / 343;
  const out = bus(c, 0.55 * strength * far, (Math.random() - 0.5) * 0.4, 30);
  rumble(c, out, t, { type: "lowpass", freq: 260 + 500 * far, gain: 1, decay: 1.4 * vary(0.2) });
  ring(c, out, t, { freq: 70 * vary(0.15), drop: 0.5, gain: 0.9, decay: 0.7 });
  // The echo off the city, a moment later.
  rumble(c, out, t + 0.35 + Math.random() * 0.25, { type: "lowpass", freq: 220, gain: 0.25, decay: 1.2 });
  if (crackle) {
    for (let i = 0; i < 26; i++) {
      const when = t + 0.6 + Math.pow(Math.random(), 0.7) * 1.4;
      burst(c, out, when, { freq: 2600 * vary(0.4), q: 1.5, gain: 0.25 * far * vary(0.5), decay: 0.015 });
    }
  }
}

/**
 * A horn `distance` metres off: a chord of reedy tones, swelling and held. "ferry" is a deep
 * ship's horn, "train" the two-note horn of a commuter train.
 */
export function playHorn(kind: "ferry" | "train", distance = 100) {
  const c = ready();
  if (!c) return;
  const t = c.currentTime + distance / 343;
  const far = Math.max(0.2, Math.min(1, 120 / Math.max(distance, 1)));
  const out = bus(c, 0.35 * far, 0, 60);
  const notes = kind === "ferry" ? [[0, 1.8, [98, 123]]] : [[0, 0.45, [370, 466]], [0.55, 0.7, [311, 392]]];
  for (const [start, length, freqs] of notes as [number, number, number[]][]) {
    for (const freq of freqs) {
      const osc = c.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = freq;
      const tone = c.createBiquadFilter();
      tone.type = "lowpass";
      tone.frequency.value = freq * 4;
      const env = c.createGain();
      const at = t + start;
      env.gain.setValueAtTime(0.0001, at);
      env.gain.exponentialRampToValueAtTime(0.5, at + 0.08);
      env.gain.setValueAtTime(0.5, at + length - 0.15);
      env.gain.exponentialRampToValueAtTime(0.0001, at + length);
      osc.connect(tone).connect(env).connect(out);
      osc.start(at);
      osc.stop(at + length + 0.05);
    }
  }
}

/** A can dropping inside a vending machine into the tray: a hollow clunk and a short rattle. */
export function playCanDrop() {
  const c = ready();
  if (!c) return;
  const t = c.currentTime + 0.25;
  const out = bus(c, 0.5, -0.3, 80);
  burst(c, out, t, { freq: 900, q: 1.2, gain: 0.9, decay: 0.05 });
  ring(c, out, t, { freq: 180, drop: 0.6, gain: 0.8, decay: 0.12 });
  for (let i = 0; i < 4; i++) {
    const at = t + 0.09 + i * 0.05 * (1 - i * 0.15);
    burst(c, out, at, { freq: 2400 * vary(0.2), q: 2, gain: 0.25 / (i + 1), decay: 0.02 });
  }
}

/** A soft, high chime: a few bell partials, slowly dying away. */
export function playChime() {
  const c = ready();
  if (!c) return;
  const t = c.currentTime + 0.02;
  const out = bus(c, 0.25, 0, 300);
  [880, 1320, 1760, 2640].forEach((freq, i) => {
    ring(c, out, t + i * 0.09, { freq, drop: 0.998, gain: 0.5 / (i + 1), decay: 2.2 - i * 0.3 });
  });
}
