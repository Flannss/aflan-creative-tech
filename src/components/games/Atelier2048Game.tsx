import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, Trophy, Undo2 } from 'lucide-react';
import { recordArcadeResult } from '@/lib/games/arcadeScore';

interface Atelier2048GameProps {
  isFullscreen?: boolean;
  muted?: boolean;
}

type Direction = 'up' | 'down' | 'left' | 'right';
type Grid = number[][];

const BEST_STORAGE_KEY = 'aflan_atelier_2048_best_v1';

function readBestScore(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(BEST_STORAGE_KEY);
    const num = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(num) && num > 0 ? num : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BEST_STORAGE_KEY, String(score));
  } catch {
    // Ignore storage quota restrictions
  }
}

function createEmptyGrid(): Grid {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
}

function cloneGrid(grid: Grid): Grid {
  return grid.map((row) => [...row]);
}

function spawnRandomTile(grid: Grid): { grid: Grid; spawnedKey: string | null } {
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return { grid, spawnedKey: null };
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const next = cloneGrid(grid);
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return { grid: next, spawnedKey: `${r}-${c}` };
}

function createInitialBoard(): { grid: Grid; spawnedKey: string | null } {
  const first = spawnRandomTile(createEmptyGrid());
  return spawnRandomTile(first.grid);
}

function slideLineLeft(line: number[]): {
  line: number[];
  gained: number;
  mergedIndices: number[];
} {
  const nonZero = line.filter((v) => v !== 0);
  const result: number[] = [];
  const mergedIndices: number[] = [];
  let gained = 0;

  let i = 0;
  while (i < nonZero.length) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const merged = nonZero[i] * 2;
      mergedIndices.push(result.length);
      result.push(merged);
      gained += merged;
      i += 2;
    } else {
      result.push(nonZero[i]);
      i += 1;
    }
  }
  while (result.length < 4) result.push(0);
  return { line: result, gained, mergedIndices };
}

function moveGrid(
  grid: Grid,
  dir: Direction,
): { grid: Grid; moved: boolean; gained: number; mergedKeys: Set<string> } {
  const next = createEmptyGrid();
  const mergedKeys = new Set<string>();
  let gained = 0;
  let moved = false;

  for (let i = 0; i < 4; i++) {
    let source: number[];
    if (dir === 'left') {
      source = [grid[i][0], grid[i][1], grid[i][2], grid[i][3]];
    } else if (dir === 'right') {
      source = [grid[i][3], grid[i][2], grid[i][1], grid[i][0]];
    } else if (dir === 'up') {
      source = [grid[0][i], grid[1][i], grid[2][i], grid[3][i]];
    } else {
      source = [grid[3][i], grid[2][i], grid[1][i], grid[0][i]];
    }

    const res = slideLineLeft(source);
    gained += res.gained;

    for (let j = 0; j < 4; j++) {
      const val = res.line[j];
      let r = i;
      let c = j;
      if (dir === 'right') c = 3 - j;
      else if (dir === 'up') {
        r = j;
        c = i;
      } else if (dir === 'down') {
        r = 3 - j;
        c = i;
      }
      next[r][c] = val;
      if (next[r][c] !== grid[r][c]) moved = true;
      if (res.mergedIndices.includes(j)) {
        mergedKeys.add(`${r}-${c}`);
      }
    }
  }

  return { grid: next, moved, gained, mergedKeys };
}

function hasAnyMove(grid: Grid): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const val = grid[r][c];
      if (val === 0) return true;
      if (c < 3 && grid[r][c + 1] === val) return true;
      if (r < 3 && grid[r + 1][c] === val) return true;
    }
  }
  return false;
}

function hasTileAtLeast(grid: Grid, target: number): boolean {
  return grid.some((row) => row.some((v) => v >= target));
}

function getTileClasses(value: number): string {
  switch (value) {
    case 0:
      return 'bg-[#19120E] border-[#DFC8A6]/8 text-transparent';
    case 2:
      return 'bg-[#2E221B] border-[#DFC8A6]/18 text-[#EAE0D0]';
    case 4:
      return 'bg-[#3D2C22] border-[#DFC8A6]/24 text-[#F6F1E9]';
    case 8:
      return 'bg-[#5A3F2E] border-[#C5A27B]/35 text-[#FAF7F1]';
    case 16:
      return 'bg-[#735139] border-[#DFC8A6]/38 text-[#FAF7F1]';
    case 32:
      return 'bg-[#8A6242] border-[#DFC8A6]/45 text-[#FAF7F1]';
    case 64:
      return 'bg-[#9F734D] border-[#DFC8A6]/55 text-[#FAF7F1]';
    case 128:
      return 'bg-[#B08960] border-[#F6F1E9]/45 text-[#1A120E]';
    case 256:
      return 'bg-[#C49D72] border-[#F6F1E9]/55 text-[#1A120E]';
    case 512:
      return 'bg-[#D2B188] border-[#F6F1E9]/65 text-[#1A120E]';
    case 1024:
      return 'bg-[#DFC8A6] border-[#F6F1E9]/75 text-[#1A120E]';
    default:
      return 'bg-linear-to-br from-[#F6F1E9] via-[#DFC8A6] to-[#B08960] border-[#FAF7F1] text-[#1A120E]';
  }
}

function playTileTone(freq: number, durationSec: number, gainPeak: number): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(gainPeak, ctx.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationSec + 0.01);
    window.setTimeout(() => void ctx.close().catch(() => undefined), 320);
  } catch {
    // Ignore audio context autoplay restrictions
  }
}

export const Atelier2048Game: React.FC<Atelier2048GameProps> = ({
  isFullscreen = false,
  muted = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [board, setBoard] = useState<Grid>(() => createInitialBoard().grid);
  const [score, setScore] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(readBestScore);
  const [prevSnapshot, setPrevSnapshot] = useState<{ grid: Grid; score: number } | null>(null);
  const [mergedKeys, setMergedKeys] = useState<Set<string>>(() => new Set());
  const [spawnedKey, setSpawnedKey] = useState<string | null>(null);
  const [moveTick, setMoveTick] = useState<number>(0);
  const [won2048, setWon2048] = useState<boolean>(false);
  const [continueAfterWin, setContinueAfterWin] = useState<boolean>(false);
  const [gameOver, setGameOver] = useState<boolean>(false);

  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const winRecordedRef = useRef<boolean>(false);

  const resetGame = useCallback(() => {
    const initial = createInitialBoard();
    setBoard(initial.grid);
    setScore(0);
    setPrevSnapshot(null);
    setMergedKeys(new Set());
    setSpawnedKey(initial.spawnedKey);
    setMoveTick((t) => t + 1);
    setWon2048(false);
    setContinueAfterWin(false);
    setGameOver(false);
    winRecordedRef.current = false;
  }, []);

  const handleUndo = useCallback(() => {
    if (!prevSnapshot) return;
    setBoard(prevSnapshot.grid);
    setScore(prevSnapshot.score);
    setPrevSnapshot(null);
    setMergedKeys(new Set());
    setSpawnedKey(null);
    setGameOver(false);
  }, [prevSnapshot]);

  const applyMove = useCallback(
    (dir: Direction) => {
      if (gameOver || (won2048 && !continueAfterWin)) return;
      const result = moveGrid(board, dir);
      if (!result.moved) return;

      const withSpawn = spawnRandomTile(result.grid);
      const nextScore = score + result.gained;

      setPrevSnapshot({ grid: cloneGrid(board), score });
      setBoard(withSpawn.grid);
      setScore(nextScore);
      setMergedKeys(result.mergedKeys);
      setSpawnedKey(withSpawn.spawnedKey);
      setMoveTick((t) => t + 1);

      if (nextScore > bestScore) {
        setBestScore(nextScore);
        saveBestScore(nextScore);
      }

      if (!muted) {
        if (result.gained > 0) {
          playTileTone(440 + Math.min(340, result.gained * 0.4), 0.11, 0.055);
        } else {
          playTileTone(240, 0.06, 0.025);
        }
      }

      if (!won2048 && hasTileAtLeast(withSpawn.grid, 2048)) {
        setWon2048(true);
        if (!winRecordedRef.current) {
          winRecordedRef.current = true;
          recordArcadeResult('win');
        }
      } else if (!hasAnyMove(withSpawn.grid)) {
        setGameOver(true);
      }
    },
    [bestScore, board, continueAfterWin, gameOver, muted, score, won2048],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      let dir: Direction | null = null;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') dir = 'up';
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') dir = 'down';
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') dir = 'left';
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') dir = 'right';

      if (dir) {
        e.preventDefault();
        applyMove(dir);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applyMove]);

  const boardSizeClass = isFullscreen
    ? 'w-full max-w-[min(86vw,540px,calc(100dvh-210px))]'
    : 'w-full max-w-[480px]';

  return (
    <div className="w-full max-w-[960px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-center">
      {/* Left / Main 4x4 Warm Brown Sliding Board */}
      <div className="lg:col-span-7 flex flex-col items-center">
        <div
          data-cursor="active"
          onPointerDown={(e) => {
            pointerStartRef.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={(e) => {
            const start = pointerStartRef.current;
            pointerStartRef.current = null;
            if (!start) return;
            const dx = e.clientX - start.x;
            const dy = e.clientY - start.y;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
            if (Math.abs(dx) > Math.abs(dy)) {
              applyMove(dx > 0 ? 'right' : 'left');
            } else {
              applyMove(dy > 0 ? 'down' : 'up');
            }
          }}
          className={`relative aspect-square ${boardSizeClass} rounded-2xl bg-[#211814] border border-[#DFC8A6]/24 p-3 sm:p-4 touch-none select-none shadow-md`}
        >
          <div className="grid grid-cols-4 grid-rows-4 gap-2.5 sm:gap-3 w-full h-full">
            {board.map((row, r) =>
              row.map((val, c) => {
                const cellKey = `${r}-${c}`;
                const isMerged = mergedKeys.has(cellKey);
                const isSpawned = spawnedKey === cellKey;
                const digitSize =
                  val >= 1024
                    ? 'text-xl sm:text-2xl'
                    : val >= 128
                      ? 'text-2xl sm:text-3xl'
                      : 'text-3xl sm:text-4xl';

                return (
                  <motion.div
                    key={`${cellKey}-${isMerged || isSpawned ? moveTick : 0}`}
                    initial={
                      prefersReducedMotion
                        ? false
                        : isMerged
                          ? { scale: 1.12 }
                          : isSpawned
                            ? { scale: 0.72, opacity: 0.4 }
                            : false
                    }
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    className={`rounded-xl border flex items-center justify-center font-serif font-medium tabular-nums ${digitSize} ${getTileClasses(val)}`}
                  >
                    {val > 0 ? val : ''}
                  </motion.div>
                );
              }),
            )}
          </div>

          {/* Win 2048 / Game Over Overlay */}
          {((won2048 && !continueAfterWin) || gameOver) && (
            <div className="absolute inset-0 z-20 rounded-2xl bg-[#16100D]/88 flex flex-col items-center justify-center p-6 text-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] uppercase text-[#DFC8A6]">
                <Trophy className="size-3.5" aria-hidden="true" />
                {won2048 && !gameOver ? 'TARGET 2048 TERCAPAI' : 'LANGKAH HABIS'}
              </span>
              <h3 className="font-serif text-3xl text-[#F6F1E9] font-light">
                Skor Akhir {score}
              </h3>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {won2048 && !continueAfterWin && !gameOver && (
                  <button
                    type="button"
                    onClick={() => setContinueAfterWin(true)}
                    className="min-h-[42px] px-5 py-2 rounded-full bg-[#DFC8A6] text-[#211814] font-mono text-[11px] tracking-[0.15em] uppercase font-medium hover:bg-[#F6F1E9] transition-colors cursor-pointer"
                  >
                    Lanjut Main
                  </button>
                )}
                {gameOver && prevSnapshot && (
                  <button
                    type="button"
                    onClick={handleUndo}
                    className="min-h-[42px] px-4 py-2 rounded-full border border-[#DFC8A6]/40 text-[#DFC8A6] font-mono text-[11px] tracking-[0.15em] uppercase hover:border-[#DFC8A6] transition-colors cursor-pointer"
                  >
                    Undo 1 Langkah
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetGame}
                  className="min-h-[42px] px-5 py-2 rounded-full bg-[#33241C] border border-[#DFC8A6]/35 text-[#F6F1E9] font-mono text-[11px] tracking-[0.15em] uppercase hover:border-[#DFC8A6] transition-colors cursor-pointer"
                >
                  Ulangi
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Compact HUD Panel */}
      <div className="lg:col-span-5 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-[#211814] border border-[#DFC8A6]/20 p-4">
            <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#C2AA91]">
              SKOR
            </span>
            <p className="font-serif text-3xl sm:text-4xl text-[#F6F1E9] tabular-nums mt-1">
              {score}
            </p>
          </div>
          <div className="rounded-xl bg-[#211814] border border-[#DFC8A6]/20 p-4">
            <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#C2AA91]">
              TERBAIK
            </span>
            <p className="font-serif text-3xl sm:text-4xl text-[#DFC8A6] tabular-nums mt-1">
              {bestScore}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!prevSnapshot}
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-full border border-[#DFC8A6]/28 bg-[#211814] text-[#DFC8A6] hover:border-[#DFC8A6] disabled:opacity-35 disabled:cursor-not-allowed font-mono text-[11px] tracking-[0.15em] uppercase transition-colors cursor-pointer"
          >
            <Undo2 className="size-3.5" aria-hidden="true" />
            <span>Undo</span>
          </button>

          <button
            type="button"
            onClick={resetGame}
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-[#DFC8A6] text-[#211814] hover:bg-[#F6F1E9] font-mono text-[11px] tracking-[0.15em] uppercase font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Ulangi</span>
          </button>
        </div>

        <div className="rounded-xl bg-[#211814]/80 border border-[#DFC8A6]/14 p-4 space-y-1.5">
          <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#DFC8A6]">
            KONTROL
          </p>
          <p className="font-sans text-xs sm:text-sm text-[#EAE0D0]/82 leading-relaxed">
            Geser papan di layar sentuh atau tekan tombol panah / WASD untuk menggabungkan angka hingga mencapai ubin 2048.
          </p>
        </div>
      </div>
    </div>
  );
};
