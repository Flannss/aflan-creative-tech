import React, { useCallback, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Lightbulb, RotateCcw, Shuffle, Star, Trophy } from 'lucide-react';
import { recordArcadeResult } from '@/lib/games/arcadeScore';

interface AtelierCircuitGameProps {
  isFullscreen?: boolean;
  muted?: boolean;
}

interface CircuitLevel {
  id: number;
  size: 4 | 5;
  /** Exact reverse-toggle cell indices from solved state -> 100% mathematically solvable in `solutionMoves.length` moves */
  solutionMoves: readonly number[];
}

const CAMPAIGN_LEVELS: readonly CircuitLevel[] = [
  { id: 1, size: 4, solutionMoves: [5, 10] },
  { id: 2, size: 4, solutionMoves: [0, 5, 15] },
  { id: 3, size: 4, solutionMoves: [1, 6, 9, 14] },
  { id: 4, size: 4, solutionMoves: [2, 4, 11, 13] },
  { id: 5, size: 4, solutionMoves: [0, 3, 5, 10, 12] },
  { id: 6, size: 4, solutionMoves: [1, 4, 7, 8, 11, 14] },
  { id: 7, size: 5, solutionMoves: [6, 12, 18] },
  { id: 8, size: 5, solutionMoves: [2, 10, 12, 14, 22] },
  { id: 9, size: 5, solutionMoves: [0, 4, 12, 20, 24] },
  { id: 10, size: 5, solutionMoves: [1, 7, 11, 13, 17, 23] },
  { id: 11, size: 5, solutionMoves: [0, 6, 8, 12, 16, 18, 24] },
  { id: 12, size: 5, solutionMoves: [2, 5, 9, 12, 15, 19, 22, 24] },
] as const;

function toggleCross(grid: boolean[], size: number, index: number): boolean[] {
  const next = [...grid];
  const r = Math.floor(index / size);
  const c = index % size;
  const targets = [
    [r, c],
    [r - 1, c],
    [r + 1, c],
    [r, c - 1],
    [r, c + 1],
  ];
  for (const [nr, nc] of targets) {
    if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
      const idx = nr * size + nc;
      next[idx] = !next[idx];
    }
  }
  return next;
}

function buildPuzzleFromSolution(size: 4 | 5, solutionMoves: readonly number[]): boolean[] {
  // Start fully illuminated (true), apply reverse toggles so board is guaranteed solvable
  let grid = Array.from({ length: size * size }, () => true);
  for (const idx of solutionMoves) {
    grid = toggleCross(grid, size, idx);
  }
  return grid;
}

function generateRandomLevel(size: 4 | 5): CircuitLevel {
  const count = size === 4 ? 5 : 7;
  const picks = new Set<number>();
  while (picks.size < count) {
    picks.add(Math.floor(Math.random() * size * size));
  }
  return {
    id: 0,
    size,
    solutionMoves: Array.from(picks),
  };
}

function playSwitchTone(litRatio: number, solved: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = solved ? 'sine' : 'triangle';
    const baseFreq = solved ? 587 : 260 + litRatio * 240;
    osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
    if (solved) {
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.16);
    }
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(solved ? 0.07 : 0.04, ctx.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (solved ? 0.24 : 0.09));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (solved ? 0.26 : 0.11));
    window.setTimeout(() => void ctx.close().catch(() => undefined), 350);
  } catch {
    // Ignore audio context autoplay restrictions
  }
}

export const AtelierCircuitGame: React.FC<AtelierCircuitGameProps> = ({
  isFullscreen = false,
  muted = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [levelSpec, setLevelSpec] = useState<CircuitLevel>(CAMPAIGN_LEVELS[0]);
  const [grid, setGrid] = useState<boolean[]>(() =>
    buildPuzzleFromSolution(CAMPAIGN_LEVELS[0].size, CAMPAIGN_LEVELS[0].solutionMoves),
  );
  const [remainingSolution, setRemainingSolution] = useState<Set<number>>(
    () => new Set(CAMPAIGN_LEVELS[0].solutionMoves),
  );
  const [moves, setMoves] = useState<number>(0);
  const [hintIndex, setHintIndex] = useState<number | null>(null);
  const [completedLevels, setCompletedLevels] = useState<Record<number, number>>({});

  const par = levelSpec.solutionMoves.length;
  const litCount = useMemo(() => grid.filter(Boolean).length, [grid]);
  const totalCells = levelSpec.size * levelSpec.size;
  const isSolved = litCount === totalCells;

  const starsEarned = isSolved
    ? moves <= par
      ? 3
      : moves <= par + 2
        ? 2
        : 1
    : 0;

  const loadLevel = useCallback((nextSpec: CircuitLevel) => {
    setLevelSpec(nextSpec);
    setGrid(buildPuzzleFromSolution(nextSpec.size, nextSpec.solutionMoves));
    setRemainingSolution(new Set(nextSpec.solutionMoves));
    setMoves(0);
    setHintIndex(null);
  }, []);

  const handleTileTap = (index: number) => {
    if (isSolved) return;

    const nextGrid = toggleCross(grid, levelSpec.size, index);
    const nextRemaining = new Set(remainingSolution);
    if (nextRemaining.has(index)) nextRemaining.delete(index);
    else nextRemaining.add(index);

    const nextMoves = moves + 1;
    const nextLit = nextGrid.filter(Boolean).length;
    const solvedNow = nextLit === totalCells;

    setGrid(nextGrid);
    setRemainingSolution(nextRemaining);
    setMoves(nextMoves);
    setHintIndex(null);

    if (!muted) {
      playSwitchTone(nextLit / totalCells, solvedNow);
    }

    if (solvedNow) {
      const earned = nextMoves <= par ? 3 : nextMoves <= par + 2 ? 2 : 1;
      if (levelSpec.id > 0) {
        setCompletedLevels((prev) => ({
          ...prev,
          [levelSpec.id]: Math.max(prev[levelSpec.id] ?? 0, earned),
        }));
      }
      recordArcadeResult('win');
    }
  };

  const handleHint = () => {
    if (isSolved) return;
    const first = remainingSolution.values().next().value;
    if (typeof first === 'number') {
      setHintIndex(first);
    }
  };

  const handleNextLevel = () => {
    if (levelSpec.id === 0) {
      loadLevel(generateRandomLevel(levelSpec.size));
      return;
    }
    const nextIdx = CAMPAIGN_LEVELS.findIndex((l) => l.id === levelSpec.id) + 1;
    if (nextIdx < CAMPAIGN_LEVELS.length) {
      loadLevel(CAMPAIGN_LEVELS[nextIdx]);
    } else {
      loadLevel(generateRandomLevel(5));
    }
  };

  const boardSizeClass = isFullscreen
    ? 'w-full max-w-[min(86vw,540px,calc(100dvh-210px))]'
    : 'w-full max-w-[480px]';

  return (
    <div className="w-full max-w-[980px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-center">
      {/* Left / Main Circuit Tile Board */}
      <div className="lg:col-span-7 flex flex-col items-center">
        <div
          data-cursor="active"
          className={`relative aspect-square ${boardSizeClass} rounded-2xl bg-[#211814] border border-[#DFC8A6]/24 p-3 sm:p-4 select-none shadow-md`}
        >
          <div
            style={{
              gridTemplateColumns: `repeat(${levelSpec.size}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${levelSpec.size}, minmax(0, 1fr))`,
            }}
            className="grid gap-2.5 sm:gap-3 w-full h-full"
          >
            {grid.map((isLit, idx) => {
              const isHint = hintIndex === idx;
              return (
                <motion.button
                  key={`${levelSpec.id}-${levelSpec.size}-${idx}`}
                  type="button"
                  onClick={() => handleTileTap(idx)}
                  aria-label={`Ubin ${idx + 1}, ${isLit ? 'menyala' : 'padam'}`}
                  aria-pressed={isLit}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : { rotateY: isLit ? 0 : 180, scale: isHint ? 1.05 : 1 }
                  }
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  className={`relative rounded-xl border cursor-pointer transition-colors duration-200 flex items-center justify-center ${
                    isLit
                      ? 'bg-linear-to-br from-[#DFC8A6] via-[#C5A27B] to-[#9E7850] border-[#FAF7F1]/65 shadow-[inset_0_1px_0_rgba(255,252,246,0.65)]'
                      : 'bg-[#19120E] border-[#DFC8A6]/16 hover:border-[#DFC8A6]/42'
                  } ${isHint ? 'ring-2 ring-[#F6F1E9]' : ''}`}
                >
                  <span
                    aria-hidden="true"
                    className={`rounded-full transition-all duration-200 ${
                      isLit
                        ? 'size-2.5 bg-[#211814]/80'
                        : 'size-1.5 bg-[#DFC8A6]/28'
                    }`}
                  />
                </motion.button>
              );
            })}
          </div>

          {/* Solved Level Banner */}
          {isSolved && (
            <div className="absolute inset-0 z-20 rounded-2xl bg-[#16100D]/88 flex flex-col items-center justify-center p-6 text-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] uppercase text-[#DFC8A6]">
                <Trophy className="size-3.5" aria-hidden="true" />
                SIRKUIT MENYALA PENUH
              </span>

              <div className="flex items-center gap-1.5" aria-label={`${starsEarned} dari 3 bintang`}>
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`size-6 ${
                      s <= starsEarned
                        ? 'fill-[#DFC8A6] text-[#DFC8A6]'
                        : 'text-[#DFC8A6]/25'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>

              <p className="font-serif text-2xl sm:text-3xl text-[#F6F1E9] font-light tabular-nums">
                {moves} Langkah · Par {par}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleNextLevel}
                  className="min-h-[42px] px-5 py-2 rounded-full bg-[#DFC8A6] text-[#211814] font-mono text-[11px] tracking-[0.15em] uppercase font-medium hover:bg-[#F6F1E9] transition-colors cursor-pointer"
                >
                  {levelSpec.id > 0 && levelSpec.id < 12 ? 'Level Berikutnya' : 'Papan Acak Baru'}
                </button>
                <button
                  type="button"
                  onClick={() => loadLevel(levelSpec)}
                  className="min-h-[42px] px-4 py-2 rounded-full border border-[#DFC8A6]/35 text-[#F6F1E9] font-mono text-[11px] tracking-[0.15em] uppercase hover:border-[#DFC8A6] transition-colors cursor-pointer"
                >
                  Ulangi
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Control & Level Selector Panel */}
      <div className="lg:col-span-5 space-y-4">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-[#211814] border border-[#DFC8A6]/20 p-3.5">
            <span className="block font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#C2AA91]">
              LEVEL
            </span>
            <p className="font-serif text-2xl text-[#DFC8A6] tabular-nums mt-0.5">
              {levelSpec.id > 0 ? String(levelSpec.id).padStart(2, '0') : 'Acak'}
            </p>
          </div>
          <div className="rounded-xl bg-[#211814] border border-[#DFC8A6]/20 p-3.5">
            <span className="block font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#C2AA91]">
              LANGKAH
            </span>
            <p className="font-serif text-2xl text-[#F6F1E9] tabular-nums mt-0.5">{moves}</p>
          </div>
          <div className="rounded-xl bg-[#211814] border border-[#DFC8A6]/20 p-3.5">
            <span className="block font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#C2AA91]">
              PAR
            </span>
            <p className="font-serif text-2xl text-[#DFC8A6] tabular-nums mt-0.5">{par}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleHint}
            disabled={isSolved || remainingSolution.size === 0}
            className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-full border border-[#DFC8A6]/32 bg-[#211814] text-[#DFC8A6] hover:border-[#DFC8A6] disabled:opacity-35 font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
          >
            <Lightbulb className="size-3.5" aria-hidden="true" />
            <span>Petunjuk</span>
          </button>

          <button
            type="button"
            onClick={() => loadLevel(levelSpec)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-full border border-[#DFC8A6]/24 bg-[#211814] text-[#EAE0D0] hover:border-[#DFC8A6] font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={() => loadLevel(generateRandomLevel(levelSpec.size))}
            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-full bg-[#DFC8A6] text-[#211814] hover:bg-[#F6F1E9] font-mono text-[10.5px] tracking-[0.14em] uppercase font-medium transition-colors cursor-pointer"
          >
            <Shuffle className="size-3.5" aria-hidden="true" />
            <span>Acak</span>
          </button>
        </div>

        {/* Compact 12-Level Campaign Grid */}
        <div className="rounded-xl bg-[#211814]/85 border border-[#DFC8A6]/16 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.18em] uppercase text-[#C2AA91]">
            <span>PILIH LEVEL (01–12)</span>
            <span className="tabular-nums text-[#DFC8A6]">
              {levelSpec.size}×{levelSpec.size} · {litCount}/{totalCells} NYALA
            </span>
          </div>
          <div className="grid grid-cols-6 gap-1.5">
            {CAMPAIGN_LEVELS.map((lvl) => {
              const isCurrent = levelSpec.id === lvl.id;
              const stars = completedLevels[lvl.id] ?? 0;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => loadLevel(lvl)}
                  className={`h-9 rounded-lg border font-mono text-[11px] tabular-nums transition-colors cursor-pointer flex items-center justify-center gap-0.5 ${
                    isCurrent
                      ? 'bg-[#DFC8A6] text-[#211814] border-[#DFC8A6] font-semibold'
                      : stars > 0
                        ? 'bg-[#33241C] text-[#DFC8A6] border-[#DFC8A6]/35 hover:border-[#DFC8A6]'
                        : 'bg-[#19120E] text-[#EAE0D0]/75 border-[#DFC8A6]/14 hover:border-[#DFC8A6]/40'
                  }`}
                >
                  <span>{String(lvl.id).padStart(2, '0')}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
