// Every sound is synthesised here with Web Audio: no sound files, nothing to load.
// The context starts on the first key or click, as browsers require.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

function ensure() {
  if (ctx) return ctx;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  ctx = new AudioCtx();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, duration, { type = 'square', volume = 0.2, slideTo = null, delay = 0 } = {}) {
  if (!ensure() || muted) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(master);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function noise(duration, volume = 0.25, cutoff = 1800) {
  if (!ensure() || muted) return;
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  gain.gain.value = volume;
  source.buffer = buffer;
  source.connect(filter).connect(gain).connect(master);
  source.start();
}

export const sfx = {
  unlock: () => ensure() && ctx.state === 'suspended' && ctx.resume(),
  jump: () => tone(420, 0.16, { type: 'triangle', slideTo: 760, volume: 0.18 }),
  duck: () => tone(300, 0.08, { type: 'triangle', slideTo: 200, volume: 0.12 }),
  gobble: () => {
    for (let i = 0; i < 4; i += 1) tone(520 - i * 40, 0.07, { type: 'sawtooth', volume: 0.12, delay: i * 0.07, slideTo: 380 - i * 30 });
  },
  corn: () => {
    tone(880, 0.07, { type: 'square', volume: 0.1 });
    tone(1320, 0.09, { type: 'square', volume: 0.1, delay: 0.06 });
  },
  pie: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, { type: 'triangle', volume: 0.14, delay: i * 0.07 })),
  hit: () => {
    noise(0.25, 0.35, 900);
    tone(220, 0.3, { type: 'sawtooth', slideTo: 90, volume: 0.2 });
  },
  whoosh: () => noise(0.18, 0.18, 3200),
  flame: () => noise(0.4, 0.16, 700),
  spotted: () => {
    tone(988, 0.12, { type: 'square', volume: 0.16 });
    tone(740, 0.2, { type: 'square', volume: 0.16, delay: 0.12 });
  },
  hide: () => tone(260, 0.2, { type: 'sine', slideTo: 180, volume: 0.15 }),
  dash: () => tone(200, 0.2, { type: 'sawtooth', slideTo: 600, volume: 0.1 }),
  stage: () => [392, 523, 659].forEach((f, i) => tone(f, 0.18, { type: 'triangle', volume: 0.15, delay: i * 0.1 })),
  caught: () => [392, 349, 311, 262].forEach((f, i) => tone(f, 0.32, { type: 'sawtooth', volume: 0.16, delay: i * 0.26 })),
  escaped: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.2, { type: 'triangle', volume: 0.16, delay: i * 0.12 })),
};

/** A loping two-bar chase tune, a little faster each stage. */
const TUNE = [392, 0, 494, 392, 587, 0, 494, 440, 392, 0, 330, 392, 440, 494, 440, 0];
const BASS = [98, 98, 147, 147, 110, 110, 147, 147];

export function startMusic(stageIndex) {
  stopMusic();
  if (!ensure()) return;
  const beat = 0.16 - stageIndex * 0.015;
  musicTimer = setInterval(() => {
    if (muted) return;
    const note = TUNE[musicStep % TUNE.length];
    if (note) tone(note * (stageIndex === 2 ? 1.06 : 1), beat * 0.9, { type: 'square', volume: 0.045 });
    if (musicStep % 2 === 0) tone(BASS[(musicStep / 2) % BASS.length], beat * 1.6, { type: 'triangle', volume: 0.08 });
    musicStep += 1;
  }, beat * 1000);
}

export function stopMusic() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export const isMuted = () => muted;
