// Procedural Web Audio API sound synthesizer — zero audio files required.

let audioCtx = null;
let isMuted = false;

export function setAudioMuted(muted) {
  isMuted = Boolean(muted);
}

export function toggleAudioMute() {
  isMuted = !isMuted;
  return isMuted;
}

export function playWaterSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Soft filtered noise splash + sparkling water droplet pings
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.22), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1100, now);
  filter.frequency.exponentialRampToValueAtTime(1900, now + 0.2);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
  noise.connect(filter).connect(gain).connect(ctx.destination);
  noise.start(now);

  playTone(ctx, 560, 740, 0.08, 'sine', 0.07, now + 0.04);
  playTone(ctx, 720, 960, 0.09, 'sine', 0.06, now + 0.1);
}

export function playPlantSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, 180, 120, 0.09, 'triangle', 0.14, now);
  playTone(ctx, 320, 440, 0.08, 'sine', 0.08, now + 0.06);
}

export function playHarvestSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, 440, 554, 0.1, 'triangle', 0.11, now);
  playTone(ctx, 554, 659, 0.11, 'triangle', 0.11, now + 0.07);
  playTone(ctx, 659, 880, 0.16, 'sine', 0.12, now + 0.14);
}

export function playCoinSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, 988, 1046, 0.07, 'sine', 0.1, now);
  playTone(ctx, 1318, 1396, 0.14, 'sine', 0.1, now + 0.06);
}

export function playNewDayChime() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [392, 494, 587, 784];
  notes.forEach((freq, i) => {
    playTone(ctx, freq, freq, 0.22, 'sine', 0.08, now + i * 0.09);
  });
}

export function playErrorBump() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, 200, 145, 0.11, 'sawtooth', 0.06, now);
}

function ensureAudio() {
  if (isMuted) return null;
  if (typeof window === 'undefined') return null;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new AudioCtor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(ctx, startFreq, endFreq, duration, type, volume, startTime) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, startTime);
  if (endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
  }
  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}
