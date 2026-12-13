// Procedural audio: every sound is synthesized with WebAudio, no assets.
// A low string-pad drone underpins the battle; effects are short envelopes
// of oscillators and filtered noise. Starts on the first user gesture.

import { G } from './state.js';

let ctx = null;
let master = null;
let musicNodes = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = G.muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startDrone();
}

export function setMuted(muted) {
  G.muted = muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

function tone(freq, dur, { type = 'sine', vol = 0.2, slideTo = null, delay = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, { vol = 0.2, from = 3000, to = 400, delay = 0, q = 0.8 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, t0);
  filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

// A slow D-minor drone with a wandering fifth: quiet enough to think over.
function startDrone() {
  if (!ctx || musicNodes) return;
  const gain = ctx.createGain();
  gain.gain.value = 0.045;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;
  gain.connect(filter).connect(master);
  const oscs = [73.42, 110, 146.83].map((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = i === 2 ? 'triangle' : 'sawtooth';
    osc.frequency.value = freq;
    osc.detune.value = i * 4 - 4;
    osc.connect(gain);
    osc.start();
    return osc;
  });
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 180;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
  musicNodes = { oscs, lfo, gain };
}

export const sfx = {
  select() { tone(660, 0.09, { type: 'triangle', vol: 0.12 }); },
  move() { noise(0.07, { vol: 0.05, from: 900, to: 500 }); },
  cancel() { tone(320, 0.1, { type: 'triangle', vol: 0.1, slideTo: 210 }); },
  menu() { tone(520, 0.07, { type: 'triangle', vol: 0.09 }); },
  sword() { noise(0.16, { vol: 0.22, from: 5200, to: 900, q: 1.4 }); },
  bow() { noise(0.12, { vol: 0.14, from: 2400, to: 700 }); tone(190, 0.1, { type: 'triangle', vol: 0.08, slideTo: 90 }); },
  magic() { tone(880, 0.35, { type: 'sine', vol: 0.14, slideTo: 220 }); noise(0.3, { vol: 0.1, from: 1200, to: 3200 }); },
  fireball() { noise(0.5, { vol: 0.3, from: 500, to: 90, q: 0.5 }); tone(90, 0.5, { type: 'sine', vol: 0.3, slideTo: 45 }); },
  hit() { noise(0.14, { vol: 0.26, from: 1400, to: 220 }); tone(120, 0.16, { type: 'sine', vol: 0.22, slideTo: 60 }); },
  crit() { noise(0.22, { vol: 0.32, from: 6000, to: 500, q: 1.2 }); tone(1180, 0.22, { type: 'square', vol: 0.07, slideTo: 2400 }); },
  miss() { noise(0.14, { vol: 0.1, from: 3000, to: 5200, q: 2 }); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.4, { type: 'sine', vol: 0.11, delay: i * 0.09 })); },
  rally() { [392, 523, 659].forEach((f, i) => tone(f, 0.3, { type: 'triangle', vol: 0.14, delay: i * 0.07 })); },
  death() { tone(220, 0.55, { type: 'sawtooth', vol: 0.1, slideTo: 55 }); noise(0.4, { vol: 0.12, from: 800, to: 120 }); },
  levelup() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.45, { type: 'triangle', vol: 0.15, delay: i * 0.1 })); },
  banner() { tone(196, 0.5, { type: 'triangle', vol: 0.16 }); tone(294, 0.5, { type: 'triangle', vol: 0.12, delay: 0.12 }); },
  victory() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.7, { type: 'triangle', vol: 0.16, delay: i * 0.14 })); },
  defeat() { [330, 262, 196, 147].forEach((f, i) => tone(f, 0.8, { type: 'triangle', vol: 0.14, delay: i * 0.2 })); },
};
