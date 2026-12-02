// Sound from oscillators only: a dry tracer tick, a wet kill, a vent hiss, the surge bloom,
// and the two-note cabinet jingle when a run ends.

let ctx = null;

function audio() {
  if (ctx) return ctx;
  const Ctor = window.AudioContext ?? window.webkitAudioContext;
  if (!Ctor) return null;
  try {
    ctx = new Ctor();
  } catch {
    ctx = null;
  }
  return ctx;
}

function tone(freq, duration, type = 'square', gain = 0.04, slideTo = null, delay = 0) {
  const ac = audio();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + duration);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

function noise(duration, gain = 0.04, hz = 1400) {
  const ac = audio();
  if (!ac) return;
  const frames = Math.floor(ac.sampleRate * duration);
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames) ** 2;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = hz;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  shot() {
    tone(880 + Math.random() * 120, 0.05, 'square', 0.018, 620);
  },
  kill() {
    noise(0.14, 0.035, 900);
    tone(320, 0.12, 'triangle', 0.03, 120);
  },
  graze() {
    tone(1320, 0.04, 'sine', 0.012, 1500);
  },
  hurt() {
    tone(160, 0.28, 'sawtooth', 0.05, 60);
    noise(0.3, 0.05, 500);
  },
  vent() {
    noise(0.5, 0.03, 2600);
  },
  surge() {
    tone(220, 0.45, 'sine', 0.06, 880);
    noise(0.5, 0.05, 1800);
  },
  wave() {
    tone(392, 0.12, 'square', 0.03);
    tone(587, 0.16, 'square', 0.03, null, 0.1);
  },
  over() {
    tone(392, 0.22, 'square', 0.04);
    tone(311, 0.24, 'square', 0.04, null, 0.18);
    tone(196, 0.5, 'triangle', 0.05, null, 0.38);
  },
  start() {
    tone(523, 0.1, 'square', 0.035);
    tone(784, 0.14, 'square', 0.035, null, 0.09);
  },
};
