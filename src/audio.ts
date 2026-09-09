// Web Audio API 8-bit sound generator & Bubble Bobble melody synthesizer

let audioCtx: AudioContext | null = null;
let isMuted = false;
let isBgmPlaying = false;
let bgmStep = 0;
let bgmInterval: number | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function toggleMute(): boolean {
  isMuted = !isMuted;
  if (isMuted) {
    stopBgm();
  } else {
    startBgm();
  }
  return isMuted;
}

export function getMuted(): boolean {
  return isMuted;
}

export function setMuted(muted: boolean) {
  isMuted = muted;
  if (isMuted) {
    stopBgm();
  }
}

export function playSound(type: 'jump' | 'shoot' | 'pop' | 'fruit' | 'hit' | 'roundClear' | 'gameOver' | 'bounce') {
  if (isMuted) return;

  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'jump') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.14);
    } else if (type === 'shoot') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(450, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.11);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.11);
    } else if (type === 'pop') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.09);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === 'bounce') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'fruit') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.07); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.14); // G5
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (type === 'hit') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.linearRampToValueAtTime(35, now + 0.28);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.28);
    } else if (type === 'roundClear') {
      // Fanfare: C5 - E5 - G5 - C6
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.setValueAtTime(freq, now + idx * 0.12);
        o.connect(g);
        g.connect(ctx.destination);
        g.gain.setValueAtTime(0.12, now + idx * 0.12);
        g.gain.linearRampToValueAtTime(0.001, now + idx * 0.12 + 0.18);
        o.start(now + idx * 0.12);
        o.stop(now + idx * 0.12 + 0.18);
      });
    } else if (type === 'gameOver') {
      // Sad descending
      const notes = [440, 415.3, 392, 349.2];
      notes.forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, now + idx * 0.18);
        o.connect(g);
        g.connect(ctx.destination);
        g.gain.setValueAtTime(0.15, now + idx * 0.18);
        g.gain.linearRampToValueAtTime(0.001, now + idx * 0.18 + 0.22);
        o.start(now + idx * 0.18);
        o.stop(now + idx * 0.18 + 0.22);
      });
    }
  } catch {
    // AudioContext suspended or blocked by user gesture
  }
}

// 8-bit Bubble Bobble theme snippet synthesizer
// Upbeat classic arcade melody
const BGM_NOTES = [
  // Measure 1
  523.25, 0, 523.25, 0, 659.25, 0, 783.99, 0,
  880.00, 0, 783.99, 0, 659.25, 587.33, 523.25, 0,
  // Measure 2
  587.33, 0, 587.33, 0, 659.25, 0, 698.46, 0,
  783.99, 0, 698.46, 0, 587.33, 523.25, 493.88, 0,
  // Measure 3
  523.25, 0, 523.25, 0, 659.25, 0, 783.99, 0,
  1046.5, 0, 880.00, 0, 783.99, 0, 659.25, 0,
  // Measure 4
  698.46, 783.99, 880.00, 783.99, 698.46, 659.25, 587.33, 0,
  523.25, 0, 0, 0, 523.25, 0, 0, 0
];

export function startBgm() {
  if (isMuted || isBgmPlaying) return;
  isBgmPlaying = true;
  bgmStep = 0;

  bgmInterval = window.setInterval(() => {
    if (isMuted || !isBgmPlaying) return;
    try {
      const ctx = getAudioContext();
      const freq = BGM_NOTES[bgmStep % BGM_NOTES.length];
      bgmStep++;

      if (freq > 0) {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, now);
        osc.connect(gain);
        gain.connect(ctx.destination);
        // Soft arcade chiptune volume
        gain.gain.setValueAtTime(0.025, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      }
    } catch {
      // Ignored
    }
  }, 130);
}

export function stopBgm() {
  isBgmPlaying = false;
  if (bgmInterval !== null) {
    clearInterval(bgmInterval);
    bgmInterval = null;
  }
}
