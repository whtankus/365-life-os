export type SoundEffectType = 'task' | 'xp' | 'achievement' | 'levelUp' | 'streak' | 'purchase';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(0.001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(gainPeak, ctx.currentTime + startOffset + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

export function playSoundEffect(type: SoundEffectType, enabled: boolean): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    switch (type) {
      case 'task':
        playTone(ctx, 523.25, 0, 0.1, 'sine', 0.07);
        playTone(ctx, 659.25, 0.07, 0.14, 'sine', 0.08);
        break;
      case 'xp':
        playTone(ctx, 783.99, 0, 0.09, 'triangle', 0.06);
        playTone(ctx, 987.77, 0.06, 0.12, 'triangle', 0.06);
        break;
      case 'achievement':
        playTone(ctx, 523.25, 0, 0.12, 'triangle', 0.08);
        playTone(ctx, 659.25, 0.1, 0.12, 'triangle', 0.08);
        playTone(ctx, 783.99, 0.2, 0.14, 'triangle', 0.09);
        playTone(ctx, 1046.5, 0.3, 0.28, 'sine', 0.1);
        break;
      case 'levelUp':
        playTone(ctx, 440, 0, 0.11, 'triangle', 0.08);
        playTone(ctx, 554.37, 0.1, 0.11, 'triangle', 0.08);
        playTone(ctx, 659.25, 0.2, 0.11, 'triangle', 0.09);
        playTone(ctx, 880, 0.32, 0.35, 'sine', 0.11);
        break;
      case 'streak':
        playTone(ctx, 587.33, 0, 0.1, 'sine', 0.07);
        playTone(ctx, 880, 0.09, 0.2, 'sine', 0.08);
        break;
      case 'purchase':
        playTone(ctx, 659.25, 0, 0.08, 'sine', 0.07);
        playTone(ctx, 987.77, 0.08, 0.18, 'triangle', 0.08);
        break;
    }
  } catch {
    // Ignore audio errors on restricted browsers
  }
}
