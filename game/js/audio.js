// Tiny synthesised sounds (WebAudio, no audio files). All guarded: silence is fine.
'use strict';

let audioCtx = null;

/** Create the audio context on first user gesture; safe to call any time. */
function ensureAudio() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  } catch {
    audioCtx = null;
  }
  return audioCtx;
}

/** One short tone: frequency slide from f0 to f1 over seconds. */
function blip(f0, f1, seconds, type, gainValue) {
  const ctx = audioCtx;
  if (!ctx || ctx.state === 'suspended') return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(f0, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, f1), ctx.currentTime + seconds);
    gain.gain.setValueAtTime(gainValue || 0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds + 0.02);
  } catch {
    // Sound is garnish; a failed beep never breaks the game.
  }
}

const sfx = {
  plant() { blip(320, 180, 0.12, 'triangle', 0.09); },
  water() { blip(620, 220, 0.25, 'sine', 0.07); },
  harvest() { blip(660, 660, 0.09, 'sine', 0.09); setTimeout(() => blip(880, 880, 0.12, 'sine', 0.09), 80); },
  coin() { blip(880, 1320, 0.14, 'square', 0.05); },
  buy() { blip(440, 560, 0.1, 'triangle', 0.07); },
  error() { blip(140, 90, 0.18, 'sawtooth', 0.05); },
  day() { blip(523, 784, 0.22, 'sine', 0.07); },
};
