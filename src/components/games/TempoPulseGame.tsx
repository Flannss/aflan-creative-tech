import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Gauge, Grid3X3, Play, RotateCcw, Sparkles, Timer } from 'lucide-react';
import { recordArcadeResult } from '@/lib/games/arcadeScore';

interface TempoPulseGameProps {
  isFullscreen?: boolean;
  muted?: boolean;
}

type TempoMode = 'lock' | 'reflex' | 'memory';

const BEST_LOCK_KEY = 'aflan_game_best_tempo';
const BEST_REFLEX_KEY = 'aflan_game_best_tempo_ms';
const BEST_MEM_KEY = 'aflan_game_best_tempo_seq';

const PENTATONIC_HZ = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99] as const;

function readIntStorage(key: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(key);
    const val = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

function writeIntStorage(key: string, value: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, String(Math.round(value)));
    window.dispatchEvent(new CustomEvent('aflan-game-best-updated'));
  } catch {
    // Ignore storage quota blocks
  }
}

function normDeg(d: number): number {
  let out = d % 360;
  if (out < 0) out += 360;
  return out;
}

function angularDistDeg(a: number, b: number): number {
  const diff = Math.abs(normDeg(a) - normDeg(b));
  return diff > 180 ? 360 - diff : diff;
}

function describeArcPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
): string {
  const sRad = ((startDeg - 90) * Math.PI) / 180;
  const eRad = ((endDeg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(sRad);
  const y1 = cy + r * Math.sin(sRad);
  const x2 = cx + r * Math.cos(eRad);
  const y2 = cy + r * Math.sin(eRad);
  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

/**
 * Game #5 — Tempo Pulse (Precision Horology Timing & Reflex Lab):
 * 3 sleek modes inside one calm luxury chronograph arena:
 * - Mode 1 (`Kunci Presisi`): Sweeping watch hand & shrinking golden target arc.
 * - Mode 2 (`Refleks Kilat`): True `performance.now()` 5-round sub-ms reaction timer.
 * - Mode 3 (`Jejak Memori`): 3x3 harmonic bronze optical pattern sequence.
 */
export const TempoPulseGame: React.FC<TempoPulseGameProps> = ({
  isFullscreen = false,
  muted = false,
}) => {
  const [mode, setMode] = useState<TempoMode>('lock');
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef<boolean>(muted);
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => undefined);
        audioCtxRef.current = null;
      }
    };
  }, []);

  const playNote = useCallback((freq: number, dur = 0.14, type: OscillatorType = 'sine') => {
    if (mutedRef.current || typeof window === 'undefined') return;
    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtor();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') void ctx.resume();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch {
      // Ignore audio block
    }
  }, []);

  // ===========================================================================
  // MODE 1: KUNCI PRESISI (CHRONOGRAPH LOCK)
  // ===========================================================================
  const [lockPhase, setLockPhase] = useState<'ready' | 'playing' | 'gameover'>('ready');
  const [lockScore, setLockScore] = useState<number>(0);
  const [lockCombo, setLockCombo] = useState<number>(0);
  const [lockBest, setLockBest] = useState<number>(() => readIntStorage(BEST_LOCK_KEY));
  const [lockFeedback, setLockFeedback] = useState<string>('Ketuk atau tekan Spasi di area emas.');
  const [targetArc, setTargetArc] = useState<{ center: number; width: number }>({
    center: 90,
    width: 58,
  });

  const handLineRef = useRef<SVGLineElement | null>(null);
  const lockSimRef = useRef({
    angle: 0,
    dir: 1 as 1 | -1,
    speed: 135, // deg/sec
    center: 90,
    width: 58,
    score: 0,
    combo: 0,
    running: false,
  });

  useEffect(() => {
    if (mode !== 'lock' || lockPhase !== 'playing') return;
    let rafId: number | null = null;
    let lastTs = 0;

    const tick = (now: number) => {
      if (document.hidden) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const dt = lastTs ? Math.min((now - lastTs) / 1000, 0.05) : 1 / 60;
      lastTs = now;

      const s = lockSimRef.current;
      s.angle = normDeg(s.angle + s.dir * s.speed * dt);

      const line = handLineRef.current;
      if (line) {
        const rad = ((s.angle - 90) * Math.PI) / 180;
        line.setAttribute('x2', (110 + Math.cos(rad) * 84).toFixed(2));
        line.setAttribute('y2', (110 + Math.sin(rad) * 84).toFixed(2));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [lockPhase, mode]);

  const startLockRun = useCallback(() => {
    const startCenter = 80 + Math.round(Math.random() * 190);
    lockSimRef.current = {
      angle: 0,
      dir: 1,
      speed: 138,
      center: startCenter,
      width: 58,
      score: 0,
      combo: 0,
      running: true,
    };
    setTargetArc({ center: startCenter, width: 58 });
    setLockScore(0);
    setLockCombo(0);
    setLockFeedback('Kunci jarum di busur emas!');
    setLockPhase('playing');
    playNote(440, 0.12, 'triangle');
  }, [playNote]);

  const attemptLockHit = useCallback(() => {
    const s = lockSimRef.current;
    if (!s.running) {
      startLockRun();
      return;
    }

    const diff = angularDistDeg(s.angle, s.center);
    const halfWidth = s.width * 0.5;

    if (diff <= halfWidth) {
      const isPerfect = diff <= halfWidth * 0.36;
      const nextCombo = s.combo + 1;
      const gained = (isPerfect ? 150 : 85) + nextCombo * 20;
      s.combo = nextCombo;
      s.score += gained;
      s.dir = s.dir === 1 ? -1 : 1;
      s.speed = Math.min(315, 138 + nextCombo * 12);
      s.width = Math.max(24, 58 - nextCombo * 2.2);
      s.center = normDeg(s.angle + s.dir * (95 + Math.random() * 140));

      setLockScore(s.score);
      setLockCombo(nextCombo);
      setTargetArc({ center: s.center, width: s.width });
      setLockFeedback(
        isPerfect ? `Sempurna! +${gained} (Combo ×${nextCombo})` : `Tepat! +${gained}`,
      );
      playNote(isPerfect ? 783.99 : 587.33, 0.14, 'triangle');
    } else {
      s.running = false;
      setLockPhase('gameover');
      setLockFeedback(`Meleset ${Math.round(diff - halfWidth)}° — coba kunci lebih dekat ke tengah.`);
      playNote(155, 0.28, 'sawtooth');
      if (s.score > lockBest) {
        setLockBest(s.score);
        writeIntStorage(BEST_LOCK_KEY, s.score);
        if (s.score >= 350) {
          recordArcadeResult('win');
        }
      }
    }
  }, [lockBest, playNote, startLockRun]);

  // ===========================================================================
  // MODE 2: REFLEKS KILAT (SUB-MS REACTION TEST, 5 ROUNDS)
  // ===========================================================================
  const [reflexState, setReflexState] = useState<
    'idle' | 'waiting' | 'go' | 'too-early' | 'round-done' | 'finished'
  >('idle');
  const [reflexRounds, setReflexRounds] = useState<number[]>([]);
  const [reflexBestMs, setReflexBestMs] = useState<number>(() =>
    readIntStorage(BEST_REFLEX_KEY),
  );
  const reflexGoTsRef = useRef<number>(0);
  const reflexTimerRef = useRef<number | null>(null);

  const clearReflexTimer = useCallback(() => {
    if (reflexTimerRef.current !== null) {
      window.clearTimeout(reflexTimerRef.current);
      reflexTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearReflexTimer();
  }, [clearReflexTimer]);

  const scheduleReflexRound = useCallback(
    (resetRounds: boolean) => {
      clearReflexTimer();
      if (resetRounds) setReflexRounds([]);
      setReflexState('waiting');
      const delayMs = 1350 + Math.round(Math.random() * 2100);
      reflexTimerRef.current = window.setTimeout(() => {
        reflexTimerRef.current = null;
        reflexGoTsRef.current = performance.now();
        setReflexState('go');
        playNote(698.46, 0.1, 'triangle');
      }, delayMs);
    },
    [clearReflexTimer, playNote],
  );

  const handleReflexAction = useCallback(() => {
    if (reflexState === 'idle' || reflexState === 'finished') {
      scheduleReflexRound(true);
      return;
    }
    if (reflexState === 'too-early' || reflexState === 'round-done') {
      scheduleReflexRound(false);
      return;
    }
    if (reflexState === 'waiting') {
      clearReflexTimer();
      setReflexState('too-early');
      playNote(180, 0.2, 'sawtooth');
      return;
    }
    if (reflexState === 'go') {
      const ms = Math.max(1, Math.round(performance.now() - reflexGoTsRef.current));
      playNote(587.33, 0.12, 'sine');
      setReflexRounds((prev) => {
        const next = [...prev, ms];
        if (next.length >= 5) {
          const avg = Math.round(next.reduce((a, b) => a + b, 0) / next.length);
          setReflexState('finished');
          if (reflexBestMs === 0 || avg < reflexBestMs) {
            setReflexBestMs(avg);
            writeIntStorage(BEST_REFLEX_KEY, avg);
          }
        } else {
          setReflexState('round-done');
        }
        return next;
      });
    }
  }, [clearReflexTimer, playNote, reflexBestMs, reflexState, scheduleReflexRound]);

  // ===========================================================================
  // MODE 3: JEJAK MEMORI (3x3 HARMONIC OPTICAL SEQUENCE)
  // ===========================================================================
  const [memPhase, setMemPhase] = useState<'idle' | 'showing' | 'input' | 'gameover'>('idle');
  const [memSeq, setMemSeq] = useState<number[]>([]);
  const [memInputIdx, setMemInputIdx] = useState<number>(0);
  const [memLitTile, setMemLitTile] = useState<number | null>(null);
  const [memBest, setMemBest] = useState<number>(() => readIntStorage(BEST_MEM_KEY));
  const memTimersRef = useRef<number[]>([]);

  const clearMemTimers = useCallback(() => {
    memTimersRef.current.forEach((id) => window.clearTimeout(id));
    memTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearMemTimers();
  }, [clearMemTimers]);

  const playSequence = useCallback(
    (sequence: number[]) => {
      clearMemTimers();
      setMemPhase('showing');
      setMemInputIdx(0);
      setMemLitTile(null);

      sequence.forEach((tileIdx, step) => {
        const onId = window.setTimeout(() => {
          setMemLitTile(tileIdx);
          playNote(PENTATONIC_HZ[tileIdx], 0.24, 'sine');
        }, 380 + step * 520);
        const offId = window.setTimeout(() => {
          setMemLitTile(null);
        }, 720 + step * 520);
        memTimersRef.current.push(onId, offId);
      });

      const doneId = window.setTimeout(() => {
        setMemLitTile(null);
        setMemPhase('input');
      }, 420 + sequence.length * 520);
      memTimersRef.current.push(doneId);
    },
    [clearMemTimers, playNote],
  );

  const startMemoryRun = useCallback(() => {
    const first = [Math.floor(Math.random() * 9)];
    setMemSeq(first);
    playSequence(first);
  }, [playSequence]);

  const handleMemoryTap = useCallback(
    (tileIdx: number) => {
      if (memPhase !== 'input') return;
      setMemLitTile(tileIdx);
      playNote(PENTATONIC_HZ[tileIdx], 0.16, 'sine');
      const flashOff = window.setTimeout(() => setMemLitTile(null), 170);
      memTimersRef.current.push(flashOff);

      const expected = memSeq[memInputIdx];
      if (tileIdx !== expected) {
        setMemPhase('gameover');
        playNote(146.8, 0.28, 'sawtooth');
        const achieved = Math.max(0, memSeq.length - 1);
        if (achieved > memBest) {
          setMemBest(achieved);
          writeIntStorage(BEST_MEM_KEY, achieved);
        }
        return;
      }

      const nextIdx = memInputIdx + 1;
      if (nextIdx >= memSeq.length) {
        const completedLen = memSeq.length;
        if (completedLen > memBest) {
          setMemBest(completedLen);
          writeIntStorage(BEST_MEM_KEY, completedLen);
          if (completedLen >= 5) recordArcadeResult('win');
        }
        const nextSeq = [...memSeq, Math.floor(Math.random() * 9)];
        setMemSeq(nextSeq);
        const pauseId = window.setTimeout(() => playSequence(nextSeq), 460);
        memTimersRef.current.push(pauseId);
      } else {
        setMemInputIdx(nextIdx);
      }
    },
    [memBest, memInputIdx, memPhase, memSeq, playNote, playSequence],
  );

  // Keyboard shortcuts (`Space` for Lock / Reflex, `1-9` for Memory tiles)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (mode === 'lock' && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        attemptLockHit();
      } else if (mode === 'reflex' && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        handleReflexAction();
      } else if (mode === 'memory' && e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        handleMemoryTap(Number.parseInt(e.key, 10) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [attemptLockHit, handleMemoryTap, handleReflexAction, mode]);

  const handleSwitchMode = (nextMode: TempoMode) => {
    clearReflexTimer();
    clearMemTimers();
    lockSimRef.current.running = false;
    setLockPhase('ready');
    setReflexState('idle');
    setMemPhase('idle');
    setMode(nextMode);
  };

  const reflexAvg =
    reflexRounds.length > 0
      ? Math.round(reflexRounds.reduce((a, b) => a + b, 0) / reflexRounds.length)
      : 0;

  return (
    <div
      className={`rounded-2xl border border-[#4B3529] bg-[#241914] p-4 sm:p-5 flex flex-col gap-5 ${
        isFullscreen ? 'h-full justify-between' : ''
      }`}
    >
      {/* Top 3-Mode Suite Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Pilih mode Tempo Pulse"
          className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[#1B120E] border border-[#4B3529] p-1"
        >
          {(
            [
              { id: 'lock', label: 'Kunci Presisi', icon: Gauge },
              { id: 'reflex', label: 'Refleks Kilat', icon: Timer },
              { id: 'memory', label: 'Jejak Memori', icon: Grid3X3 },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSwitchMode(item.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1 rounded-full font-mono text-[10px] tracking-[0.13em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E5D0AE] text-[#241914] font-medium'
                    : 'text-[#EFE6D8]/78 hover:text-[#E5D0AE]'
                }`}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.15em] uppercase text-[#E5D0AE] tabular-nums">
          <Sparkles className="size-3" aria-hidden="true" />
          {mode === 'lock' && `Terbaik: ${lockBest} pts`}
          {mode === 'reflex' &&
            (reflexBestMs > 0 ? `Terbaik: ${reflexBestMs} ms` : 'Belum ada rekor')}
          {mode === 'memory' && `Terbaik: ${memBest} pola`}
        </span>
      </div>

      {/* MODE 1: KUNCI PRESISI */}
      {mode === 'lock' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center flex-1">
          <div className="lg:col-span-7 flex justify-center">
            <button
              type="button"
              onClick={attemptLockHit}
              aria-label="Ketuk untuk mengunci jarum kronograf"
              className="relative w-full max-w-[320px] aspect-square rounded-full bg-[#1B120E] border border-[#E5D0AE]/30 p-3 shadow-[0_20px_50px_rgba(8,5,3,0.6)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E5D0AE]"
            >
              <svg viewBox="0 0 220 220" className="w-full h-full">
                {/* Outer Dial Hairline */}
                <circle
                  cx="110"
                  cy="110"
                  r="94"
                  fill="none"
                  stroke="rgba(229,208,174,0.18)"
                  strokeWidth="1.2"
                />
                {/* 24 Horology Tick Marks */}
                {Array.from({ length: 24 }).map((_, i) => {
                  const rad = ((i * 15 - 90) * Math.PI) / 180;
                  const inner = i % 6 === 0 ? 84 : 89;
                  return (
                    <line
                      key={i}
                      x1={110 + Math.cos(rad) * inner}
                      y1={110 + Math.sin(rad) * inner}
                      x2={110 + Math.cos(rad) * 94}
                      y2={110 + Math.sin(rad) * 94}
                      stroke="rgba(229,208,174,0.34)"
                      strokeWidth={i % 6 === 0 ? 1.5 : 0.9}
                    />
                  );
                })}
                {/* Golden Target Arc */}
                <path
                  d={describeArcPath(
                    110,
                    110,
                    82,
                    targetArc.center - targetArc.width * 0.5,
                    targetArc.center + targetArc.width * 0.5,
                  )}
                  fill="none"
                  stroke="#E5D0AE"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                {/* Center Sweet-Spot Micro Arc */}
                <path
                  d={describeArcPath(
                    110,
                    110,
                    82,
                    targetArc.center - targetArc.width * 0.16,
                    targetArc.center + targetArc.width * 0.16,
                  )}
                  fill="none"
                  stroke="#FAF6F0"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                {/* Sweeping Champagne Hand */}
                <line
                  ref={handLineRef}
                  x1="110"
                  y1="110"
                  x2="110"
                  y2="26"
                  stroke="#FAF6F0"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle cx="110" cy="110" r="8" fill="#241914" stroke="#E5D0AE" strokeWidth="2" />
                <circle cx="110" cy="110" r="2.6" fill="#8C2430" />
              </svg>
            </button>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-2 gap-3 font-mono text-[10px] tracking-[0.14em] uppercase tabular-nums">
              <div className="rounded-xl bg-[#1B120E] border border-[#4B3529] p-3.5">
                <span className="block text-[#C4AB90]">Skor</span>
                <span className="font-serif text-3xl text-[#FAF6F0] font-light">{lockScore}</span>
              </div>
              <div className="rounded-xl bg-[#1B120E] border border-[#4B3529] p-3.5">
                <span className="block text-[#C4AB90]">Combo</span>
                <span className="font-serif text-3xl text-[#E5D0AE] font-light">×{lockCombo}</span>
              </div>
            </div>

            <p className="font-sans text-sm text-[#EFE6D8]/85 leading-relaxed min-h-[40px]">
              {lockFeedback}
            </p>

            <button
              type="button"
              onClick={attemptLockHit}
              className="btn-atelier-primary w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-full bg-[#E5D0AE] text-[#241914] hover:bg-[#FAF6F0] font-mono text-[11px] tracking-[0.16em] uppercase font-medium transition-colors cursor-pointer"
            >
              {lockPhase === 'playing' ? (
                <span>Kunci Sekarang (Spasi)</span>
              ) : lockPhase === 'gameover' ? (
                <>
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  <span>Ulangi Kunci Presisi</span>
                </>
              ) : (
                <>
                  <Play className="size-3.5" aria-hidden="true" />
                  <span>Mulai Kunci Presisi</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* MODE 2: REFLEKS KILAT */}
      {mode === 'reflex' && (
        <div className="space-y-4 flex-1 flex flex-col justify-center">
          <button
            type="button"
            onClick={handleReflexAction}
            className={`w-full min-h-[250px] sm:min-h-[290px] rounded-2xl border p-6 flex flex-col items-center justify-center gap-3 text-center transition-colors cursor-pointer ${
              reflexState === 'go'
                ? 'bg-[#E5D0AE] text-[#241914] border-[#FAF6F0]'
                : reflexState === 'too-early'
                  ? 'bg-[#6F1E27] text-[#FAF6F0] border-[#D97C84]/60'
                  : 'bg-[#1B120E] text-[#FAF6F0] border-[#E5D0AE]/28 hover:border-[#E5D0AE]/55'
            }`}
          >
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase opacity-80">
              RONDE {Math.min(5, reflexRounds.length + (reflexState === 'finished' ? 0 : 1))} / 5 · PERFORMANCE.NOW()
            </span>
            <span className="font-serif text-3xl sm:text-4xl font-light">
              {reflexState === 'idle' && 'Siap Uji Refleks Kilat?'}
              {reflexState === 'waiting' && 'Tunggu Kilau Champagne...'}
              {reflexState === 'go' && 'TEKAN SEKARANG!'}
              {reflexState === 'too-early' && 'Terlalu Cepat!'}
              {reflexState === 'round-done' && `${reflexRounds[reflexRounds.length - 1]} ms`}
              {reflexState === 'finished' && `Rata-rata ${reflexAvg} ms`}
            </span>
            <span className="font-sans text-xs sm:text-sm opacity-80 max-w-md">
              {reflexState === 'idle' && 'Klik area ini atau tekan Spasi untuk memulai 5 ronde pengujian reaksi.'}
              {reflexState === 'waiting' && 'Jangan tekan dulu sebelum panel berubah menyala Champagne.'}
              {reflexState === 'go' && 'Ketuk secepat mungkin!'}
              {reflexState === 'too-early' && 'Klik lagi untuk mengulang ronde ini.'}
              {reflexState === 'round-done' && 'Bagus — klik lagi atau tekan Spasi untuk ronde berikutnya.'}
              {reflexState === 'finished' && 'Klik untuk memulai sesi 5 ronde baru.'}
            </span>
          </button>

          <div className="grid grid-cols-5 gap-2 font-mono text-[10.5px] tabular-nums">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#1B120E] border border-[#4B3529] py-2.5 text-center"
              >
                <span className="block text-[9px] text-[#C4AB90] uppercase">R{idx + 1}</span>
                <span className="text-[#E5D0AE] font-medium">
                  {reflexRounds[idx] ? `${reflexRounds[idx]}ms` : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODE 3: JEJAK MEMORI */}
      {mode === 'memory' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center flex-1">
          <div className="lg:col-span-7 flex justify-center">
            <div className="w-full max-w-[330px] aspect-square grid grid-cols-3 gap-2.5 p-3 rounded-2xl bg-[#1B120E] border border-[#E5D0AE]/28">
              {Array.from({ length: 9 }).map((_, idx) => {
                const isLit = memLitTile === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={memPhase !== 'input'}
                    onClick={() => handleMemoryTap(idx)}
                    aria-label={`Ubin optik ${idx + 1}`}
                    className={`rounded-xl border font-mono text-xs transition-all duration-150 cursor-pointer disabled:cursor-default ${
                      isLit
                        ? 'bg-[#E5D0AE] border-[#FAF6F0] text-[#241914] scale-[0.96] font-semibold'
                        : 'bg-[#302119] border-[#4B3529] text-[#C4AB90]/65 hover:border-[#E5D0AE]/55 hover:text-[#E5D0AE]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-xl bg-[#1B120E] border border-[#4B3529] p-4 space-y-1">
              <span className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#C4AB90]">
                PANJANG POLA SAAT INI
              </span>
              <p className="font-serif text-3xl font-light text-[#E5D0AE] tabular-nums">
                {memSeq.length > 0 ? `${memSeq.length} Langkah` : 'Siap Dimulai'}
              </p>
              <p className="font-sans text-xs text-[#EFE6D8]/78 pt-1">
                {memPhase === 'idle' && 'Perhatikan urutan ubin yang menyala lalu ulangi persis dengan klik atau tombol 1–9.'}
                {memPhase === 'showing' && 'Perhatikan pola cahaya...'}
                {memPhase === 'input' && `Giliranmu! (${memInputIdx}/${memSeq.length})`}
                {memPhase === 'gameover' && `Pola terputus di langkah ke-${memSeq.length}. Coba lagi!`}
              </p>
            </div>

            <button
              type="button"
              onClick={startMemoryRun}
              disabled={memPhase === 'showing'}
              className="btn-atelier-primary w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#E5D0AE] text-[#241914] hover:bg-[#FAF6F0] disabled:opacity-45 font-mono text-[11px] tracking-[0.16em] uppercase font-medium transition-colors cursor-pointer"
            >
              {memPhase === 'gameover' ? (
                <>
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  <span>Ulangi Jejak Memori</span>
                </>
              ) : (
                <>
                  <Play className="size-3.5" aria-hidden="true" />
                  <span>{memPhase === 'idle' ? 'Mulai Jejak Memori' : 'Mulai Baru'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
