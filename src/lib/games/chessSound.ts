export type ChessSoundEvent =
  | 'move'
  | 'capture'
  | 'castle'
  | 'check'
  | 'gameover'
  | 'victory'
  | 'wall'
  | 'hit'
  | 'goal';

interface AudioWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  const win = window as AudioWindow;
  const AudioCtx = window.AudioContext ?? win.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioContext) {
    sharedAudioContext = new AudioCtx();
  }

  if (sharedAudioContext.state === 'suspended') {
    void sharedAudioContext.resume().catch(() => undefined);
  }

  return sharedAudioContext;
}

function playSoftTap(ctx: AudioContext, startAt: number, baseHz: number, volume: number): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(baseHz, startAt);
  osc.frequency.exponentialRampToValueAtTime(Math.max(70, baseHz * 0.48), startAt + 0.055);

  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.linearRampToValueAtTime(volume, startAt + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.065);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startAt);
  osc.stop(startAt + 0.07);

  const clickOsc = ctx.createOscillator();
  const clickGain = ctx.createGain();
  clickOsc.type = 'sine';
  clickOsc.frequency.setValueAtTime(baseHz * 2.8, startAt);
  clickOsc.frequency.exponentialRampToValueAtTime(baseHz * 1.5, startAt + 0.022);

  clickGain.gain.setValueAtTime(0.0001, startAt);
  clickGain.gain.linearRampToValueAtTime(volume * 0.42, startAt + 0.003);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.026);

  clickOsc.connect(clickGain);
  clickGain.connect(ctx.destination);
  clickOsc.start(startAt);
  clickOsc.stop(startAt + 0.03);
}

/**
 * Plays a lightweight synthesized tactile tone using the Web Audio API.
 * Safe when muted or when AudioContext is blocked/unavailable.
 */
export function playChessSound(event: ChessSoundEvent, muted: boolean): void {
  if (muted || typeof window === 'undefined') return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + 0.008;

    switch (event) {
      case 'move': {
        playSoftTap(ctx, now, 240, 0.065);
        break;
      }

      case 'castle': {
        playSoftTap(ctx, now, 225, 0.06);
        playSoftTap(ctx, now + 0.085, 275, 0.055);
        break;
      }

      case 'capture': {
        const bodyOsc = ctx.createOscillator();
        const harmonicOsc = ctx.createOscillator();
        const gain = ctx.createGain();

        bodyOsc.type = 'triangle';
        bodyOsc.frequency.setValueAtTime(190, now);
        bodyOsc.frequency.exponentialRampToValueAtTime(86, now + 0.095);

        harmonicOsc.type = 'sine';
        harmonicOsc.frequency.setValueAtTime(380, now);
        harmonicOsc.frequency.exponentialRampToValueAtTime(195, now + 0.085);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.007);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

        bodyOsc.connect(gain);
        harmonicOsc.connect(gain);
        gain.connect(ctx.destination);

        bodyOsc.start(now);
        harmonicOsc.start(now);
        bodyOsc.stop(now + 0.115);
        harmonicOsc.stop(now + 0.115);
        break;
      }

      case 'check': {
        const toneA = ctx.createOscillator();
        const toneB = ctx.createOscillator();
        const gain = ctx.createGain();

        toneA.type = 'sine';
        toneA.frequency.setValueAtTime(330, now);
        toneB.type = 'triangle';
        toneB.frequency.setValueAtTime(495, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.065, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

        toneA.connect(gain);
        toneB.connect(gain);
        gain.connect(ctx.destination);

        toneA.start(now);
        toneB.start(now);
        toneA.stop(now + 0.25);
        toneB.stop(now + 0.25);
        break;
      }

      case 'wall': {
        playSoftTap(ctx, now, 168, 0.072);
        break;
      }

      case 'hit': {
        playSoftTap(ctx, now, 320, 0.055);
        break;
      }

      case 'goal': {
        const notes = [329.63, 440.0];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + idx * 0.06;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.linearRampToValueAtTime(0.06, t + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.26);
        });
        break;
      }

      case 'victory': {
        const chord = [523.25, 659.25, 783.99, 1046.5];
        chord.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + idx * 0.075;
          osc.type = idx === chord.length - 1 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.linearRampToValueAtTime(0.055, t + 0.018);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.45);
        });
        break;
      }

      case 'gameover': {
        const notes = [261.63, 329.63, 392.0];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + idx * 0.07;

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);

          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.linearRampToValueAtTime(0.052, t + 0.018);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.34);
        });
        break;
      }
    }
  } catch {
    // Ignore autoplay/WebAudio restrictions cleanly
  }
}
