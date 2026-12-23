export type SpeedMode = "chill" | "flow" | "turbo";

export type SpeedConfig = {
  label: string;
  desc: string;
  wordsPerSec: number;
  baseBufferSec: number;
  voiceRate: number;
  pointsPerHit: number;
};

export const SPEED_PRESETS: Record<SpeedMode, SpeedConfig> = {
  chill: {
    label: "Chill",
    desc: "Relaxed pace · 0.85x voice",
    wordsPerSec: 1.4,
    baseBufferSec: 3,
    voiceRate: 0.85,
    pointsPerHit: 100,
  },
  flow: {
    label: "Flow",
    desc: "Natural pace · 0.95x voice",
    wordsPerSec: 2.0,
    baseBufferSec: 2,
    voiceRate: 0.95,
    pointsPerHit: 150,
  },
  turbo: {
    label: "Turbo",
    desc: "Fast drill · 1.12x voice",
    wordsPerSec: 2.7,
    baseBufferSec: 1.2,
    voiceRate: 1.12,
    pointsPerHit: 220,
  },
};

export function countWords(sentence: string): number {
  return sentence.trim().split(/\s+/).filter(Boolean).length;
}

export function getSpeakSeconds(
  sentence: string,
  speed: SpeedMode,
  extraBufferSec: number,
): number {
  const words = countWords(sentence);
  const preset = SPEED_PRESETS[speed];
  const raw = words / preset.wordsPerSec + preset.baseBufferSec + extraBufferSec;
  return Math.max(4, Math.ceil(raw));
}

// Subtle Web Audio API chimes (zero external audio files needed)
function getAudioContext(): AudioContext | null {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;
    return new Ctx();
  } catch {
    return null;
  }
}

export function playCue(type: "red" | "green" | "hit" | "miss" | "victory") {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const playTone = (
    freq: number,
    startOffset: number,
    duration: number,
    volume = 0.08,
    wave: OscillatorType = "sine",
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(volume, now + startOffset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.03);
  };

  if (type === "red") {
    playTone(290, 0, 0.22, 0.06, "triangle");
  } else if (type === "green") {
    playTone(523.25, 0, 0.14, 0.07);
    playTone(659.25, 0.08, 0.22, 0.07);
  } else if (type === "hit") {
    playTone(587.33, 0, 0.12, 0.07);
    playTone(880, 0.06, 0.2, 0.08);
  } else if (type === "miss") {
    playTone(220, 0, 0.2, 0.05, "triangle");
  } else if (type === "victory") {
    playTone(523.25, 0, 0.2, 0.07);
    playTone(659.25, 0.1, 0.2, 0.07);
    playTone(783.99, 0.2, 0.24, 0.08);
    playTone(1046.5, 0.32, 0.45, 0.09);
  }

  window.setTimeout(() => {
    ctx.close().catch(() => {});
  }, 1200);
}
