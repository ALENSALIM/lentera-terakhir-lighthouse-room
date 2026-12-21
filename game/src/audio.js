// WebAudio synth only — rain, thunder, locks, keypad, dial, cat, horn. No audio files.
let ctx = null, master = null, muted = false, rainNodes = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
  startRain();
  return ctx;
}
export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.9; return muted; }
export function isMuted() { return muted; }

function noiseBuffer(seconds = 2) {
  const b = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const d = b.getChannelData(0); let last = 0;
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
  return b;
}
function startRain() {
  if (!ctx || rainNodes) return;
  const src = ctx.createBufferSource(); src.buffer = noiseBuffer(3); src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1400;
  const g = ctx.createGain(); g.gain.value = 0.055;
  src.connect(f); f.connect(g); g.connect(master); src.start();
  rainNodes = { src, g };
}
function tone(freq, dur, type = "sine", vol = 0.16, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function burst(dur, freq, vol, delay = 0, type = "lowpass") {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource(); s.buffer = noiseBuffer(1);
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.05);
}
export const sfx = {
  click: () => tone(620, 0.07, "triangle", 0.08),
  pickup: () => { tone(880, 0.12, "triangle", 0.14); tone(1318, 0.18, "triangle", 0.12, null, 0.07); },
  keyJingle: () => { [2093, 2637, 3136].forEach((f, i) => tone(f, 0.16, "sine", 0.07, null, i * 0.05)); },
  clunk: () => { burst(0.16, 320, 0.5); tone(92, 0.22, "sine", 0.32, 58); },
  unlock: () => { sfx.keyJingle(); burst(0.1, 900, 0.22, 0.1, "bandpass"); tone(1568, 0.24, "triangle", 0.13, null, 0.14); },
  beep: (n = 5) => tone(660 + n * 55, 0.1, "square", 0.045),
  denied: () => { tone(196, 0.18, "square", 0.07); tone(147, 0.24, "square", 0.07, null, 0.13); },
  dialClick: () => burst(0.035, 2600, 0.16, 0, "highpass"),
  page: () => burst(0.22, 1800, 0.1, 0, "bandpass"),
  thunder: () => { burst(2.4, 140, 0.5); burst(1.4, 420, 0.18, 0.25); },
  purr: () => { for (let i = 0; i < 7; i++) tone(52, 0.16, "sawtooth", 0.05, 46, i * 0.19); },
  crackle: () => burst(0.06, 3200, 0.08, 0, "highpass"),
  crank: () => { for (let i = 0; i < 6; i++) { burst(0.05, 700, 0.14, i * 0.16, "bandpass"); tone(180 + i * 30, 0.09, "triangle", 0.06, null, i * 0.16); } },
  ignite: () => { burst(0.7, 900, 0.24, 0, "bandpass"); tone(392, 0.8, "triangle", 0.1, 784, 0.1); },
  horn: () => { tone(110, 1.7, "sawtooth", 0.14); tone(165, 1.7, "sawtooth", 0.09); tone(220, 1.5, "triangle", 0.07, null, 0.05); },
  gull: () => tone(1250, 0.28, "sine", 0.05, 860),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, "triangle", 0.13, null, i * 0.16)),
};
