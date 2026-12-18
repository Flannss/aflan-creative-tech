import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Pause, Play, Trash2, Volume2, VolumeX } from 'lucide-react';

// Warm D-Major Pentatonic frequencies (impossible to sound dissonant!)
const ROW_VOICES = [
  { label: 'D5 · Chime', freq: 587.33 },
  { label: 'B4 · Bell', freq: 493.88 },
  { label: 'A4 · Rhodes', freq: 440.0 },
  { label: 'F#4 · Warm', freq: 369.99 },
] as const;

const BPM_OPTIONS = [90, 110, 128] as const;

// Starter musical pattern on a 4x4 tactile grid
const INITIAL_GRID: boolean[][] = [
  [true, false, false, false],
  [false, true, false, false],
  [false, false, true, false],
  [true, false, false, true],
];

/**
 * Exhibit 04 — Atelier Ambient Beat Pad (4x4 Tactile Audio-Visual Sequencer):
 * - Synthesizes warm Rhodes/marimba-like harmonic pentatonic tones using native Web Audio API.
 * - Live 8-step loop (sweeping 4 columns x 2 harmonic phrases) + BPM toggle (90 / 110 / 128) + Mute & Clear.
 */
export const AmbientBeatPadExhibit: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [grid, setGrid] = useState<boolean[][]>(() =>
    INITIAL_GRID.map((row) => [...row]),
  );
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [bpm, setBpm] = useState<(typeof BPM_OPTIONS)[number]>(110);
  const [activeStep, setActiveStep] = useState<number>(-1);
  const [pulseKeys, setPulseKeys] = useState<Record<string, number>>({});

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gridRef = useRef(grid);
  const mutedRef = useRef(muted);

  useEffect(() => {
    gridRef.current = grid;
  }, [grid]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtor) return null;
      audioCtxRef.current = new AudioCtor();
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const playWarmTone = useCallback(
    (freq: number, harmonicLift = false) => {
      if (mutedRef.current) return;
      const ctx = ensureAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const oscMain = ctx.createOscillator();
      const oscOvertone = ctx.createOscillator();
      const gain = ctx.createGain();
      const overtoneGain = ctx.createGain();

      oscMain.type = 'sine';
      oscMain.frequency.setValueAtTime(harmonicLift ? freq * 1.5 : freq, now);

      oscOvertone.type = 'triangle';
      oscOvertone.frequency.setValueAtTime((harmonicLift ? freq * 1.5 : freq) * 2, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.48);

      overtoneGain.gain.setValueAtTime(0.032, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.22);

      oscMain.connect(gain);
      oscOvertone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(ctx.destination);

      oscMain.start(now);
      oscOvertone.start(now);
      oscMain.stop(now + 0.5);
      oscOvertone.stop(now + 0.26);
    },
    [ensureAudioContext],
  );

  // Cleanly close AudioContext on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => undefined);
        audioCtxRef.current = null;
      }
    };
  }, []);

  // 8-step live sequencer loop
  useEffect(() => {
    if (!playing) {
      setActiveStep(-1);
      return;
    }

    let step = 0;
    const stepMs = Math.round((60 / bpm / 2) * 1000);

    const runStep = () => {
      const col = step % 4;
      const isSecondPhrase = step >= 4;
      setActiveStep(step);

      const triggered: Record<string, number> = {};
      const stamp = Date.now();
      for (let r = 0; r < 4; r += 1) {
        if (gridRef.current[r]?.[col]) {
          playWarmTone(ROW_VOICES[r].freq, isSecondPhrase && r === 0);
          triggered[`${r}-${col}`] = stamp + r;
        }
      }
      if (Object.keys(triggered).length > 0) {
        setPulseKeys((prev) => ({ ...prev, ...triggered }));
      }
      step = (step + 1) % 8;
    };

    runStep();
    const timer = window.setInterval(runStep, stepMs);
    return () => window.clearInterval(timer);
  }, [bpm, playWarmTone, playing]);

  const toggleCell = (r: number, c: number) => {
    const nextVal = !grid[r][c];
    setGrid((prev) =>
      prev.map((row, ri) =>
        ri === r ? row.map((cell, ci) => (ci === c ? nextVal : cell)) : row,
      ),
    );
    if (nextVal) {
      playWarmTone(ROW_VOICES[r].freq, false);
      setPulseKeys((prev) => ({ ...prev, [`${r}-${c}`]: Date.now() }));
    }
  };

  const activeCol = activeStep >= 0 ? activeStep % 4 : -1;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              ensureAudioContext();
              setPlaying((prev) => !prev);
            }}
            data-cursor-label={playing ? 'PAUSE' : 'PLAY'}
            className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-full bg-[#DFC8A6] text-[#211814] hover:bg-[#F6F1E9] font-mono text-[10.5px] tracking-[0.16em] uppercase font-medium transition-colors cursor-pointer"
          >
            {playing ? (
              <>
                <Pause className="size-3.5" aria-hidden="true" />
                <span>Pause Loop</span>
              </>
            ) : (
              <>
                <Play className="size-3.5" aria-hidden="true" />
                <span>Play 8-Step</span>
              </>
            )}
          </button>

          <div className="inline-flex items-center gap-1 rounded-full bg-[#211814] border border-[#453227] p-1">
            {BPM_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setBpm(option)}
                aria-pressed={bpm === option}
                className={`min-h-[34px] px-3 py-1 rounded-full font-mono text-[10px] tracking-[0.12em] tabular-nums transition-colors cursor-pointer ${
                  bpm === option
                    ? 'bg-[#B08960] text-[#211814] font-medium'
                    : 'text-[#EAE0D0]/75 hover:text-[#DFC8A6]'
                }`}
              >
                {option} BPM
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted((prev) => !prev)}
            aria-pressed={muted}
            aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full border border-[#453227] bg-[#211814] text-[#EAE0D0] hover:border-[#B08960] hover:text-[#DFC8A6] font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
          >
            {muted ? (
              <VolumeX className="size-3.5" aria-hidden="true" />
            ) : (
              <Volume2 className="size-3.5" aria-hidden="true" />
            )}
            <span>{muted ? 'Muted' : 'Audio On'}</span>
          </button>

          <button
            type="button"
            onClick={() => setGrid([0, 1, 2, 3].map(() => [false, false, false, false]))}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full border border-[#453227] bg-[#211814] text-[#EAE0D0] hover:border-[#B08960] hover:text-[#DFC8A6] font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* 4x4 Warm Bronze Tactile Sequencer Grid */}
      <div className="rounded-2xl border border-[#453227] bg-[#211814] p-5 sm:p-7 space-y-4">
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase text-[#C2AA91] tabular-nums">
          <span>D-MAJOR PENTATONIC · WEB AUDIO SYNTH</span>
          <span>
            {activeStep >= 0 ? `STEP 0${activeStep + 1} / 08` : 'KLIK PAD UNTUK MENYUSUN NADA'}
          </span>
        </div>

        <div className="space-y-3">
          {ROW_VOICES.map((voice, r) => (
            <div key={voice.label} className="grid grid-cols-[84px_minmax(0,1fr)] sm:grid-cols-[110px_minmax(0,1fr)] items-center gap-3">
              <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#DFC8A6]/80 truncate">
                {voice.label}
              </span>

              <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
                {[0, 1, 2, 3].map((c) => {
                  const isOn = grid[r][c];
                  const isCurrent = activeCol === c;
                  const pulseId = pulseKeys[`${r}-${c}`] ?? 0;

                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onClick={() => toggleCell(r, c)}
                      aria-pressed={isOn}
                      aria-label={`${voice.label} ketukan ${c + 1}`}
                      className={`relative h-14 sm:h-16 rounded-xl border transition-all duration-200 cursor-pointer overflow-hidden ${
                        isOn
                          ? isCurrent
                            ? 'bg-[#DFC8A6] border-[#F6F1E9] shadow-[0_0_24px_rgba(223,200,166,0.42)] scale-[0.98]'
                            : 'bg-[#33241C] border-[#DFC8A6]/70 shadow-[inset_0_1px_0_rgba(246,241,233,0.2)]'
                          : isCurrent
                            ? 'bg-[#2A1F1A] border-[#B08960]/55'
                            : 'bg-[#1A120E] border-[#453227] hover:border-[#8A6D4B]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`block mx-auto size-2 rounded-full transition-colors ${
                          isOn
                            ? isCurrent
                              ? 'bg-[#211814]'
                              : 'bg-[#DFC8A6]'
                            : 'bg-[#453227]'
                        }`}
                      />

                      {pulseId > 0 && !prefersReducedMotion && (
                        <motion.span
                          key={pulseId}
                          aria-hidden="true"
                          initial={{ scale: 0.4, opacity: 0.7 }}
                          animate={{ scale: 2.1, opacity: 0 }}
                          transition={{ duration: 0.55, ease: 'easeOut' }}
                          className="pointer-events-none absolute inset-0 m-auto size-10 rounded-full border border-[#DFC8A6] will-change-[transform,opacity]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
