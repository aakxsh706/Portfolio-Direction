"use client";

import { useSyncExternalStore } from "react";

/**
 * Every sound on the site is synthesised with the Web Audio API; there are
 * no audio files. Sound starts off. Browsers only allow audio after a click
 * or key press, so a saved "on" preference arms itself on the first one.
 *
 * Graph: sfx + ambient + music buses → master → speakers. The ambient bed
 * is room tone (filtered brown noise) and a CRT hum; the music is a lo-fi
 * loop (soft electric-piano chords, a brushed beat, vinyl crackle) scheduled
 * ahead of time on the audio clock, filtered differently in each scene.
 */

export type SoundScene = "room" | "night" | "os" | "world" | "site";

const KEY = "ochre:sound";

let ctx: AudioContext | null = null;
let master: GainNode;
let sfx: GainNode;
let noiseBuffer: AudioBuffer;
let reverbSend: GainNode;
let roomTone: GainNode;
let hum: GainNode;
let music: GainNode;
let musicFilter: BiquadFilterNode;
let crackle: GainNode;

let enabled = false;
let scene: SoundScene = "room";
let ducked = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function makeNoise(c: AudioContext) {
  const len = c.sampleRate * 2;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    // brown noise: integrated white noise, softer and warmer than hiss
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    d[i] = last * 3.5;
  }
  return buf;
}

function build() {
  const c = new AudioContext();
  ctx = c;
  master = c.createGain();
  master.gain.value = 0;
  master.connect(c.destination);
  sfx = c.createGain();
  sfx.gain.value = 0.9;
  sfx.connect(master);
  noiseBuffer = makeNoise(c);

  // a small, soft room: generated impulse response, sent quietly from the sfx bus
  const irLen = Math.floor(c.sampleRate * 0.9);
  const ir = c.createBuffer(2, irLen, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < irLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 3.2);
  }
  const verb = c.createConvolver();
  verb.buffer = ir;
  const verbTone = c.createBiquadFilter();
  verbTone.type = "lowpass";
  verbTone.frequency.value = 3200;
  reverbSend = c.createGain();
  reverbSend.gain.value = 0.22;
  sfx.connect(reverbSend).connect(verb).connect(verbTone).connect(master);

  // room tone
  const noise = c.createBufferSource();
  noise.buffer = noiseBuffer;
  noise.loop = true;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 420;
  roomTone = c.createGain();
  roomTone.gain.value = 0;
  noise.connect(lp).connect(roomTone).connect(master);
  noise.start();

  // CRT hum
  hum = c.createGain();
  hum.gain.value = 0;
  hum.connect(master);
  [60, 120, 180].forEach((f, i) => {
    const o = c.createOscillator();
    o.frequency.value = f;
    const g = c.createGain();
    g.gain.value = [0.5, 0.3, 0.12][i];
    o.connect(g).connect(hum);
    o.start();
  });

  // music bus: everything the lo-fi loop plays goes through one warm low-pass
  musicFilter = c.createBiquadFilter();
  musicFilter.type = "lowpass";
  musicFilter.frequency.value = 2000;
  musicFilter.Q.value = 0.5;
  music = c.createGain();
  music.gain.value = 0;
  musicFilter.connect(music).connect(master);
  music.connect(reverbSend);

  // vinyl: a bed of soft surface noise under the loop
  const surface = c.createBufferSource();
  surface.buffer = noiseBuffer;
  surface.loop = true;
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 2500;
  crackle = c.createGain();
  crackle.gain.value = 0.02;
  surface.connect(hp).connect(crackle).connect(musicFilter);
  surface.start();
}

// ------------------------------------------------------------------ lo-fi loop
const BPM = 72;
const BEAT = 60 / BPM;
/** four bars of seventh chords, voiced low and close */
const CHORDS = [
  [110.0, 164.81, 196.0, 246.94, 261.63], // Am9
  [87.31, 130.81, 164.81, 220.0], // Fmaj7
  [130.81, 164.81, 196.0, 246.94], // Cmaj7
  [98.0, 146.83, 164.81, 246.94], // G6
];
const MELODY = [659.25, 587.33, 523.25, 493.88, 523.25, 440.0, 392.0, 440.0];
let nextBeat = 0;
let beatIndex = 0;
let scheduler = 0;

function keys(freq: number, at: number, dur: number, peak: number) {
  const c = ctx!;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  g.connect(musicFilter);
  // electric-piano-ish: a sine, a quiet octave triangle, a little tremolo
  [
    ["sine", 1, 1],
    ["triangle", 2, 0.18],
  ].forEach(([type, mul, level]) => {
    const o = c.createOscillator();
    o.type = type as OscillatorType;
    o.frequency.value = freq * (mul as number);
    o.detune.value = (Math.random() - 0.5) * 8;
    const lg = c.createGain();
    lg.gain.value = level as number;
    o.connect(lg).connect(g);
    o.start(at);
    o.stop(at + dur + 0.05);
  });
}

function drum(kind: "kick" | "snare" | "hat", at: number) {
  const c = ctx!;
  const g = c.createGain();
  g.connect(musicFilter);
  if (kind === "kick") {
    const o = c.createOscillator();
    o.frequency.setValueAtTime(110, at);
    o.frequency.exponentialRampToValueAtTime(42, at + 0.25);
    g.gain.setValueAtTime(0.5, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.32);
    o.connect(g);
    o.start(at);
    o.stop(at + 0.35);
    return;
  }
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  const f = c.createBiquadFilter();
  f.type = kind === "snare" ? "bandpass" : "highpass";
  f.frequency.value = kind === "snare" ? 1700 : 7000;
  const peak = kind === "snare" ? 0.22 : 0.05;
  const len = kind === "snare" ? 0.16 : 0.04;
  g.gain.setValueAtTime(peak, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  src.connect(f).connect(g);
  src.start(at, Math.random());
  src.stop(at + len + 0.02);
}

function schedule() {
  const c = ctx!;
  while (nextBeat < c.currentTime + 0.25) {
    const at = nextBeat;
    const bar = Math.floor(beatIndex / 4) % CHORDS.length;
    const beat = beatIndex % 4;
    if (beat === 0) CHORDS[bar].forEach((f, i) => keys(f, at + i * 0.012, BEAT * 3.8, 0.05));
    if (beat === 2) CHORDS[bar].slice(1).forEach((f) => keys(f, at, BEAT * 1.6, 0.025));
    if (beatIndex % 2 === 1 && Math.random() < 0.55) keys(MELODY[(beatIndex >> 1) % MELODY.length], at + BEAT * 0.5, BEAT * 1.2, 0.03);
    if (beat === 0 || (beat === 2 && Math.random() < 0.6)) drum("kick", at);
    if (beat === 1 || beat === 3) drum("snare", at);
    drum("hat", at);
    drum("hat", at + BEAT * 0.56); // swung eighth
    if (Math.random() < 0.35) burst("bandpass", 3000 + Math.random() * 3000, 0.015, 0.001, 0.008, { q: 3, at: at - c.currentTime + Math.random() * BEAT });
    nextBeat += BEAT;
    beatIndex++;
  }
}

function startMusic() {
  if (scheduler || !ctx) return;
  nextBeat = ctx.currentTime + 0.1;
  scheduler = window.setInterval(schedule, 60);
}
function stopMusic() {
  window.clearInterval(scheduler);
  scheduler = 0;
}

/** per scene: room tone, CRT hum, music level, music low-pass, vinyl crackle */
const LEVELS: Record<SoundScene, { room: number; hum: number; music: number; filter: number; crackle: number }> = {
  room: { room: 0.07, hum: 0.01, music: 0.55, filter: 1900, crackle: 0.025 },
  night: { room: 0.04, hum: 0.0, music: 0.5, filter: 1100, crackle: 0.012 },
  os: { room: 0.0, hum: 0.0, music: 0.6, filter: 5200, crackle: 0.004 },
  world: { room: 0.0, hum: 0.0, music: 0.7, filter: 8000, crackle: 0.0 },
  site: { room: 0.0, hum: 0.0, music: 0.22, filter: 2400, crackle: 0.01 },
};

function applyScene(time = 1.6) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const l = LEVELS[scene];
  roomTone.gain.setTargetAtTime(l.room, t, time / 3);
  hum.gain.setTargetAtTime(l.hum, t, time / 3);
  music.gain.setTargetAtTime(ducked ? 0 : l.music, t, time / 3);
  musicFilter.frequency.setTargetAtTime(l.filter, t, time / 3);
  crackle.gain.setTargetAtTime(l.crackle, t, time / 3);
}

/** a short envelope on a fresh gain node, routed to the sfx bus */
function env(peak: number, attack: number, decay: number, at = 0) {
  const c = ctx!;
  const g = c.createGain();
  const t = c.currentTime + at;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  g.connect(sfx);
  return { g, t, end: t + attack + decay + 0.05 };
}

function tone(type: OscillatorType, from: number, to: number, peak: number, attack: number, decay: number, at = 0) {
  const c = ctx!;
  const { g, t, end } = env(peak, attack, decay, at);
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + attack + decay);
  o.connect(g);
  o.start(t);
  o.stop(end);
}

function burst(filter: BiquadFilterType, freq: number, peak: number, attack: number, decay: number, opts: { to?: number; q?: number; at?: number } = {}) {
  const c = ctx!;
  const { g, t, end } = env(peak, attack, decay, opts.at);
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  const f = c.createBiquadFilter();
  f.type = filter;
  f.Q.value = opts.q ?? 1;
  f.frequency.setValueAtTime(freq, t);
  if (opts.to) f.frequency.exponentialRampToValueAtTime(opts.to, t + attack + decay);
  src.connect(f).connect(g);
  src.start(t, Math.random() * 1.5);
  src.stop(end);
}

const live = () => enabled && ctx?.state === "running";
let lastTick = 0;

export const sound = {
  get enabled() {
    return enabled;
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  async setEnabled(on: boolean) {
    enabled = on;
    try {
      localStorage.setItem(KEY, on ? "on" : "off");
    } catch {
      /* ignore */
    }
    emit();
    if (on) {
      if (!ctx) build();
      await ctx!.resume();
      master.gain.setTargetAtTime(0.85, ctx!.currentTime, 0.05);
      applyScene(2);
      startMusic();
      sound.chime(true);
    } else if (ctx) {
      // let the falling chime play before the master fades
      const was = enabled;
      enabled = true;
      sound.chime(false);
      enabled = was;
      master.gain.setTargetAtTime(0, ctx.currentTime + 0.5, 0.2);
      window.setTimeout(() => !enabled && stopMusic(), 1500);
    }
  },
  /** restore a saved "on": shown as on now, audible from the first click or key press */
  arm() {
    let saved = "off";
    try {
      saved = localStorage.getItem(KEY) ?? "off";
    } catch {
      /* ignore */
    }
    if (saved !== "on") return () => {};
    enabled = true;
    emit();
    const start = () => sound.setEnabled(true);
    window.addEventListener("pointerdown", start, { once: true });
    window.addEventListener("keydown", start, { once: true });
    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
  },
  /** silence the music while a video with its own sound is playing */
  duck(on: boolean) {
    if (on === ducked) return;
    ducked = on;
    if (live()) applyScene(0.8);
  },
  setScene(next: SoundScene) {
    if (next === scene) return;
    scene = next;
    if (live()) applyScene();
  },

  /** interface: a soft bubble pop on hover */
  tick() {
    if (!live()) return;
    const now = performance.now();
    if (now - lastTick < 70) return;
    lastTick = now;
    const f = 720 + Math.random() * 160;
    tone("sine", f, f * 0.55, 0.05, 0.004, 0.06);
    burst("bandpass", 2600, 0.012, 0.001, 0.02, { q: 6 });
  },
  /** interface: a deep, creamy keyboard "thock" on press */
  click() {
    if (!live()) return;
    const v = 0.9 + Math.random() * 0.2;
    tone("sine", 210 * v, 85 * v, 0.22, 0.002, 0.09);
    burst("bandpass", 1100 * v, 0.16, 0.001, 0.035, { q: 0.9 });
    burst("bandpass", 4200 * v, 0.05, 0.0005, 0.012, { q: 2 });
  },
  /** interface: the lighter "clack" as the key comes back up */
  release() {
    if (!live()) return;
    const v = 0.9 + Math.random() * 0.2;
    burst("bandpass", 2400 * v, 0.07, 0.0008, 0.022, { q: 1.6 });
    tone("triangle", 420 * v, 260 * v, 0.04, 0.001, 0.04);
  },
  /** sound switched on or off: a soft two-note chime, rising or falling */
  chime(up: boolean) {
    if (!live()) return;
    const [a, b] = up ? [659.25, 987.77] : [987.77, 659.25];
    tone("sine", a, a, 0.06, 0.02, 0.5);
    tone("sine", b, b, 0.05, 0.02, 0.7, 0.12);
    tone("triangle", b * 2, b * 2, 0.008, 0.02, 0.5, 0.12);
  },
  /** a key on the old keyboard: the same thock family, smaller and quicker */
  key() {
    if (!live()) return;
    const v = 0.85 + Math.random() * 0.3;
    tone("sine", 260 * v, 120 * v, 0.1, 0.001, 0.05);
    burst("bandpass", 1600 * v, 0.1, 0.0008, 0.025, { q: 1.2 });
    burst("bandpass", 4800 * v, 0.03, 0.0005, 0.01, { q: 2 });
  },
  /** the cable going in */
  plug() {
    if (!live()) return;
    burst("bandpass", 2500, 0.25, 0.001, 0.05, { q: 4 });
    tone("sine", 160, 45, 0.35, 0.003, 0.22);
  },
  /** the CRT powering on: a thump, a degauss buzz, a rising whine */
  power() {
    if (!live()) return;
    tone("sine", 90, 30, 0.4, 0.005, 0.5, 0.05);
    tone("sawtooth", 50, 70, 0.05, 0.02, 0.6, 0.08);
    tone("sine", 900, 6000, 0.012, 0.4, 0.9, 0.1);
    burst("lowpass", 900, 0.12, 0.01, 0.5, { at: 0.05 });
  },
  /** boot finished */
  beep() {
    if (!live()) return;
    tone("square", 988, 988, 0.05, 0.004, 0.09);
    tone("square", 1319, 1319, 0.05, 0.004, 0.14, 0.12);
  },
  /** camera moves: a filtered air sweep */
  whoosh(duration = 1.2, up = true) {
    if (!live()) return;
    burst("bandpass", up ? 260 : 2600, 0.28, duration * 0.55, duration * 0.45, { to: up ? 2600 : 260, q: 1.4 });
  },
  /** the CRT switching off: a falling whine, a pop, a breath of static */
  powerOff() {
    if (!live()) return;
    tone("sawtooth", 1200, 40, 0.05, 0.005, 0.35);
    tone("sine", 6000, 300, 0.02, 0.002, 0.3);
    burst("bandpass", 2200, 0.12, 0.002, 0.25, { q: 0.7 });
    tone("sine", 90, 35, 0.3, 0.003, 0.25, 0.3);
  },
  /** a modern machine starting up: a soft, bright arpeggio */
  startup() {
    if (!live()) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone("sine", f, f, 0.05, 0.03, 1.2, i * 0.09);
      tone("triangle", f * 2, f * 2, 0.006, 0.03, 0.9, i * 0.09);
    });
  },
  /** a dialog window appearing */
  pop() {
    if (!live()) return;
    tone("sine", 520, 880, 0.07, 0.004, 0.09);
    burst("bandpass", 3200, 0.03, 0.001, 0.02, { q: 4 });
  },
  /** a tiny progress tick */
  progress() {
    if (!live()) return;
    tone("sine", 1800, 1800, 0.018, 0.001, 0.025);
  },
  /** passing through the glass */
  flash() {
    if (!live()) return;
    burst("highpass", 1800, 0.2, 0.004, 0.45);
    tone("sine", 120, 28, 0.45, 0.004, 0.8);
    tone("sine", 2400, 600, 0.03, 0.002, 0.35);
  },
};

export function useSoundEnabled() {
  return useSyncExternalStore(
    sound.subscribe,
    () => sound.enabled,
    () => false,
  );
}
