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
export function playCrowd(mood: "ooh" | "cheer" | "aww" | "roar") {
  const c = ready();
  if (!c) return;
  const t = c.currentTime + 0.01;
  const out = bus(c, 0.5, 0, 150);
  if (mood === "ooh") {
    voices(c, out, t, { from: [320, 760], to: [420, 900], peak: 0.35, length: 1.3, gain: 0.9 });
  } else if (mood === "aww") {
    voices(c, out, t, { from: [820, 1250], to: [380, 820], peak: 0.2, length: 1.1, gain: 0.8 });
  } else if (mood === "roar") {
    // A power point: the whole crowd on its feet, louder and longer, a whistle and heavy applause.
    voices(c, out, t, { from: [620, 1100], to: [760, 1250], peak: 0.12, length: 2.4, gain: 1 });
    voices(c, out, t + 0.05, { from: [380, 900], to: [450, 980], peak: 0.2, length: 2.2, gain: 0.7 });
    const whistle = c.createOscillator();
    whistle.frequency.setValueAtTime(2200, t + 0.25);
    whistle.frequency.linearRampToValueAtTime(3100, t + 0.45);
    whistle.frequency.linearRampToValueAtTime(2400, t + 0.75);
    const env = c.createGain();
    env.gain.setValueAtTime(0.0001, t + 0.25);
    env.gain.exponentialRampToValueAtTime(0.12, t + 0.3);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    whistle.connect(env).connect(out);
    whistle.start(t + 0.25);
    whistle.stop(t + 0.85);
    for (let i = 0; i < 48; i++) {
      const when = t + 0.05 + Math.pow(Math.random(), 1.4) * 2.1;
      burst(c, out, when, { freq: 1400 * vary(0.3), q: 1.2, gain: 0.4 * vary(0.4), decay: 0.03 });
    }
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

/** A tone that slides from `from` to `to` hertz over `length` seconds, swelling in and dying away. */
function sweep(
  c: AudioContext,
  out: AudioNode,
  at: number,
  { from, to, length, gain, type = "sine", attack = 0.01 }: { from: number; to: number; length: number; gain: number; type?: OscillatorType; attack?: number },
) {
  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + length);
  const env = c.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(env).connect(out);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

/** Noise through a filter whose frequency slides from `from` to `to`: a whoosh, a gust. */
function whoosh(
  c: AudioContext,
  out: AudioNode,
  at: number,
  { from, to, length, gain, q = 1.2, type = "bandpass" }: { from: number; to: number; length: number; gain: number; q?: number; type?: BiquadFilterType },
) {
  const src = c.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(from, at);
  f.frequency.exponentialRampToValueAtTime(to, at + length);
  const env = c.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + length * 0.3);
  env.gain.exponentialRampToValueAtTime(0.0001, at + length);
  src.connect(f).connect(env).connect(out);
  src.start(at, Math.random() * 0.4);
  src.stop(at + length + 0.05);
}

/** The power shots, as the sounds know them. */
export type PowerSound = "thunder" | "rocket" | "ghost" | "post" | "meteor" | "blink" | "split" | "erne" | "tweener" | "duo";

/**
 * A power shot struck: each has its own sound on top of the hit. Thunder cracks, the rocket
 * roars off, the ghost whispers, the post shot whistles round in the wind, the meteor screams
 * up, the blink zaps, the split rings three times, the Erne and the tweener swish, and the team-up
 * strikes a chord.
 */
export function playPowerShot(kind: PowerSound, pan = 0, volume = 1) {
  const c = ready();
  if (!c) return;
  const t = c.currentTime + 0.005;
  const out = bus(c, 0.7 * volume, pan, 40);
  // Every one hits harder than a hit: a deep thump under it.
  ring(c, out, t, { freq: 140, drop: 0.5, gain: 0.9, decay: 0.22 });
  switch (kind) {
    case "thunder":
      burst(c, out, t, { freq: 3000, q: 0.7, gain: 1, decay: 0.08 });
      rumble(c, out, t + 0.02, { type: "lowpass", freq: 180, gain: 0.9, decay: 1.2 });
      break;
    case "rocket":
      whoosh(c, out, t, { from: 300, to: 3200, length: 0.6, gain: 0.8 });
      rumble(c, out, t, { type: "lowpass", freq: 120, gain: 0.6, decay: 0.7 });
      break;
    case "ghost":
      whoosh(c, out, t, { from: 1800, to: 900, length: 1.1, gain: 0.35, q: 6 });
      sweep(c, out, t, { from: 660, to: 520, length: 1.2, gain: 0.12, attack: 0.15 });
      sweep(c, out, t, { from: 668, to: 526, length: 1.2, gain: 0.12, attack: 0.15 });
      break;
    case "post":
      whoosh(c, out, t, { from: 500, to: 1800, length: 0.8, gain: 0.5, q: 2 });
      sweep(c, out, t + 0.05, { from: 1400, to: 2100, length: 0.5, gain: 0.08 });
      break;
    case "meteor":
      sweep(c, out, t, { from: 600, to: 2600, length: 0.7, gain: 0.14, type: "triangle" });
      whoosh(c, out, t, { from: 400, to: 2400, length: 0.8, gain: 0.6 });
      break;
    case "blink":
      sweep(c, out, t, { from: 300, to: 2800, length: 0.12, gain: 0.25, type: "square" });
      break;
    case "split":
      [0, 0.07, 0.14].forEach((d, i) => ring(c, out, t + d, { freq: 1320 * (1 + i * 0.26), drop: 0.98, gain: 0.25, decay: 0.5 }));
      whoosh(c, out, t, { from: 900, to: 2600, length: 0.5, gain: 0.4 });
      break;
    case "erne":
    case "tweener":
      whoosh(c, out, t - 0.004, { from: kind === "erne" ? 600 : 1200, to: kind === "erne" ? 2400 : 500, length: 0.45, gain: 0.7 });
      burst(c, out, t, { freq: 2600, q: 1, gain: 0.8, decay: 0.04 });
      break;
    case "duo":
      // Two paddles at once, and a power chord under them.
      burst(c, out, t, { freq: 4000, q: 1.4, gain: 1, decay: 0.02 });
      burst(c, out, t + 0.03, { freq: 3400, q: 1.4, gain: 0.9, decay: 0.02 });
      [110, 165, 220].forEach((f) => sweep(c, out, t, { from: f, to: f * 0.98, length: 0.9, gain: 0.16, type: "sawtooth" }));
      whoosh(c, out, t, { from: 300, to: 3000, length: 0.6, gain: 0.6 });
      break;
  }
}

/** A power shot coming down: the thunderclap, the meteor's crash, a boom, or for the soft ones a sigh. */
export function playPowerLand(kind: PowerSound, pan = 0, volume = 1) {
  const c = ready();
  if (!c) return;
  const t = c.currentTime + 0.005;
  const out = bus(c, 0.75 * volume, pan, 30);
  switch (kind) {
    case "thunder":
      burst(c, out, t, { freq: 2200, q: 0.5, gain: 1, decay: 0.12 });
      rumble(c, out, t + 0.04, { type: "lowpass", freq: 140, gain: 1, decay: 2.2 });
      rumble(c, out, t + 0.5, { type: "lowpass", freq: 90, gain: 0.7, decay: 1.6 });
      break;
    case "meteor":
      ring(c, out, t, { freq: 90, drop: 0.4, gain: 1, decay: 0.6 });
      rumble(c, out, t, { type: "lowpass", freq: 220, gain: 1, decay: 1.4 });
      for (let i = 0; i < 10; i++) burst(c, out, t + 0.05 + Math.random() * 0.5, { freq: 1800 * vary(0.4), q: 2, gain: 0.25, decay: 0.03 });
      break;
    case "rocket":
    case "duo":
    case "erne":
      ring(c, out, t, { freq: 110, drop: 0.45, gain: 0.9, decay: 0.4 });
      rumble(c, out, t, { type: "lowpass", freq: 260, gain: 0.7, decay: 0.7 });
      break;
    case "ghost":
      whoosh(c, out, t, { from: 1200, to: 500, length: 0.9, gain: 0.25, q: 5 });
      break;
    default:
      ring(c, out, t, { freq: 160, drop: 0.5, gain: 0.7, decay: 0.3 });
      burst(c, out, t, { freq: 1600, q: 1, gain: 0.4, decay: 0.05 });
  }
}

/** The blink: the ball gone with a zap, back with another. */
export function playWarp(pan = 0) {
  const c = ready();
  if (!c) return;
  const t = c.currentTime + 0.005;
  const out = bus(c, 0.5, pan, 200);
  sweep(c, out, t, { from: 2600, to: 400, length: 0.09, gain: 0.3, type: "square" });
  sweep(c, out, t + 0.1, { from: 400, to: 3200, length: 0.1, gain: 0.3, type: "square" });
}

/** The meter full: a bright chord rising, the moment a power shot is ready. */
export function playCharged() {
  const c = ready();
  if (!c) return;
  const t = c.currentTime + 0.01;
  const out = bus(c, 0.35, 0, 200);
  [523, 659, 784, 1047].forEach((freq, i) => ring(c, out, t + i * 0.06, { freq, drop: 1.0, gain: 0.45, decay: 0.7 - i * 0.08, type: "triangle" }));
}

let hum: { stop: () => void } | null = null;

/** A low hum under everything while the meter is full, fading in and out. */
export function chargeHum(on: boolean) {
  if (!on) {
    hum?.stop();
    hum = null;
    return;
  }
  if (hum) return;
  const c = ready();
  if (!c) return;
  const t = c.currentTime;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.05, t + 0.6);
  const low = c.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.value = 420;
  low.connect(gain).connect(c.destination);
  // Two tones a hair apart beat slowly against each other: a throb.
  const oscs = [110, 110.8, 220.5].map((f) => {
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = f;
    o.connect(low);
    o.start(t);
    return o;
  });
  hum = {
    stop: () => {
      const now = c.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      oscs.forEach((o) => o.stop(now + 0.3));
    },
  };
}
