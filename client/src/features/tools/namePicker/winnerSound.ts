let audio: AudioContext | null = null;
let noise: AudioBuffer | null = null;
const playing: AudioScheduledSourceNode[] = [];

function context() {
  if (!audio) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audio = new Ctx();
  }
  return audio;
}

function clapBuffer(ctx: AudioContext) {
  if (noise && noise.sampleRate === ctx.sampleRate) return noise;
  const length = Math.floor(ctx.sampleRate * 0.18);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.028));
  }
  noise = buffer;
  return buffer;
}

function stopCheer() {
  for (const source of playing) {
    try {
      source.stop();
    } catch {
      /* This clap already finished. */
    }
  }
  playing.length = 0;
}

/** Call from the spin or start click so the browser allows sound later. */
export function primeWinnerSound() {
  const ctx = context();
  if (ctx && ctx.state === 'suspended') void ctx.resume();
}

/** Applause with a short "hooray" when a name is picked. */
export function playWinnerSound() {
  const ctx = context();
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();
  stopCheer();

  const now = ctx.currentTime + 0.02;
  const master = ctx.createGain();
  master.gain.value = 0.85;
  master.connect(ctx.destination);

  hooray(ctx, master, now);
  applause(ctx, master, now + 0.12);
}

function hooray(ctx: AudioContext, master: GainNode, start: number) {
  const notes = [523.25, 659.25, 783.99];
  for (const frequency of notes) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequency * 0.97, start);
    osc.frequency.linearRampToValueAtTime(frequency * 1.06, start + 0.18);
    osc.frequency.linearRampToValueAtTime(frequency, start + 0.9);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, start);
    filter.frequency.linearRampToValueAtTime(2200, start + 0.2);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.16, start + 0.07);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.05);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + 1.1);
    playing.push(osc);
  }
}

function applause(ctx: AudioContext, master: GainNode, start: number) {
  const buffer = clapBuffer(ctx);
  const count = 28;
  for (let i = 0; i < count; i += 1) {
    const when = start + Math.pow(i / count, 0.72) * 1.7 + (i % 3) * 0.012;
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = buffer;
    source.playbackRate.value = 0.85 + (i % 5) * 0.08;
    filter.type = 'bandpass';
    filter.frequency.value = 900 + (i % 7) * 180;
    filter.Q.value = 0.7;
    gain.gain.value = 0.22 + (i % 4) * 0.04;
    source.connect(filter);
    filter.connect(gain);
    if (typeof ctx.createStereoPanner === 'function') {
      const pan = ctx.createStereoPanner();
      pan.pan.value = ((i % 8) / 7) * 1.6 - 0.8;
      gain.connect(pan);
      pan.connect(master);
    } else {
      gain.connect(master);
    }
    source.start(when);
    source.stop(when + 0.18);
    playing.push(source);
  }
}
