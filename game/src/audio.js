// Bloomward — audio.js
// One job: tiny WebAudio synth — planting pluck, watering splash,
// harvest chime, coin clink, UI click. No audio files, no network.

export function newAudio() {
  return { ctx: null, muted: false };
}

function ensure(audio) {
  if (!audio.ctx) {
    try {
      audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      audio.ctx = null;
    }
  }
  if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
  return audio.ctx;
}

function tone(audio, freq, dur, type = 'sine', vol = 0.12, when = 0) {
  const ctx = ensure(audio);
  if (!ctx || audio.muted) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur);
}

export const sfx = {
  plant(audio) { tone(audio, 520, 0.12, 'triangle', 0.10); tone(audio, 780, 0.15, 'triangle', 0.08, 0.05); },
  water(audio) { tone(audio, 900, 0.08, 'sine', 0.05); tone(audio, 620, 0.10, 'sine', 0.05, 0.06); tone(audio, 440, 0.12, 'sine', 0.04, 0.12); },
  harvest(audio) { tone(audio, 660, 0.12, 'triangle', 0.10); tone(audio, 880, 0.14, 'triangle', 0.10, 0.07); tone(audio, 1320, 0.18, 'sine', 0.08, 0.14); },
  coin(audio) { tone(audio, 1180, 0.09, 'square', 0.05); tone(audio, 1560, 0.14, 'square', 0.04, 0.06); },
  click(audio) { tone(audio, 300, 0.05, 'square', 0.04); },
  quest(audio) { [523, 659, 784, 1046].forEach((f, i) => tone(audio, f, 0.16, 'triangle', 0.09, i * 0.08)); },
  error(audio) { tone(audio, 180, 0.15, 'sawtooth', 0.05); },
};
