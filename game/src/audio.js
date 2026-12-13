// WebAudio synth only — no assets. The world emits cue names; main drains
// them here. The context is created/resumed on first input.
let ctx = null;
let master = null;
let ambientStarted = false;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  if (!ambientStarted) { ambientStarted = true; startAmbient(); }
}

function tone(freq, dur, type = 'sine', gain = 0.16, when = 0, slideTo = null) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, filterType, freq, gain = 0.14, when = 0, sweepTo = null) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(freq, t0);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

function startAmbient() {
  // Filtered brown noise: slow river swell.
  const len = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const g = ctx.createGain();
  g.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.022;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(master);
  src.start();
  lfo.start();
  const chirp = () => {
    if (Math.random() < 0.75) {
      const base = 2400 + Math.random() * 1400;
      tone(base, 0.09, 'sine', 0.035, 0, base * 1.35);
      tone(base * 1.1, 0.08, 'sine', 0.03, 0.13, base * 0.9);
    }
    setTimeout(chirp, 3800 + Math.random() * 5200);
  };
  setTimeout(chirp, 1600);
}

export function playCue(name) {
  if (!ctx) return;
  switch (name) {
    case 'start': [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.14, i * 0.09)); break;
    case 'cast': noise(0.4, 'bandpass', 500, 0.12, 0, 1900); break;
    case 'plop': tone(320, 0.16, 'sine', 0.18, 0, 90); noise(0.12, 'lowpass', 900, 0.08); break;
    case 'nibble': tone(880, 0.07, 'sine', 0.07); break;
    case 'strike': noise(0.3, 'bandpass', 1100, 0.18); tone(196, 0.22, 'square', 0.1); break;
    case 'hook': tone(392, 0.12, 'triangle', 0.16); tone(587, 0.18, 'triangle', 0.16, 0.09); break;
    case 'surge': noise(0.35, 'bandpass', 800, 0.15, 0, 1600); break;
    case 'scare': noise(0.25, 'bandpass', 1400, 0.1, 0, 500); tone(440, 0.2, 'sine', 0.08, 0, 300); break;
    case 'steal': [660, 520, 392].forEach((f, i) => tone(f, 0.16, 'triangle', 0.11, i * 0.13)); break;
    case 'snap': noise(0.14, 'highpass', 2600, 0.22); tone(1500, 0.1, 'square', 0.06, 0, 700); break;
    case 'catch': [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.2, 'triangle', 0.15, i * 0.1)); break;
    case 'coin': tone(1319, 0.1, 'square', 0.06); tone(1760, 0.18, 'square', 0.06, 0.08); break;
    case 'win': [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.26, 'triangle', 0.15, i * 0.15)); break;
    case 'lose': [392, 370, 349, 330].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.2)); break;
    default: break;
  }
}
