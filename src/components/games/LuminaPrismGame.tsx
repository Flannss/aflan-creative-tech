import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Lightbulb, RotateCcw, Sparkles } from 'lucide-react';
import { recordArcadeResult } from '@/lib/games/arcadeScore';

interface LuminaPrismGameProps {
  isFullscreen?: boolean;
  muted?: boolean;
}

// 0 = North, 1 = East, 2 = South, 3 = West
type Dir = 0 | 1 | 2 | 3;
// 0 = '/' mirror/splitter, 1 = '\' mirror/splitter
type SlashRot = 0 | 1;

interface EmitterSpec {
  r: number;
  c: number;
  dir: Dir;
}

interface OpticPieceSpec {
  r: number;
  c: number;
  kind: 'mirror' | 'splitter';
  initial: SlashRot;
  solution: SlashRot;
}

interface PrismLevel {
  id: number;
  title: string;
  size: 6 | 7;
  emitter: EmitterSpec;
  targets: ReadonlyArray<{ r: number; c: number }>;
  walls: ReadonlyArray<{ r: number; c: number }>;
  pieces: readonly OpticPieceSpec[];
}

const PROGRESS_STORAGE_KEY = 'aflan_game_best_prism';

const DR: readonly number[] = [-1, 0, 1, 0];
const DC: readonly number[] = [0, 1, 0, -1];

// Reflection maps: rot 0 = '/', rot 1 = '\'
const REFLECT_SLASH: readonly Dir[] = [1, 0, 3, 2]; // N<->E, S<->W
const REFLECT_BACKSLASH: readonly Dir[] = [3, 2, 1, 0]; // N<->W, S<->E

/**
 * 12 Handcrafted, Deterministically Verified Solvable Optical Levels (6x6 -> 7x7):
 * - Every level starts unsolved with `initial` orientations and lights 100% of Crystal Targets
 *   when mirrors/splitters match `solution`.
 */
const PRISM_LEVELS: readonly PrismLevel[] = [
  {
    id: 1,
    title: 'Sudut Pertama',
    size: 6,
    emitter: { r: 2, c: 0, dir: 1 },
    targets: [{ r: 5, c: 3 }],
    walls: [{ r: 2, c: 5 }],
    pieces: [
      { r: 2, c: 3, kind: 'mirror', initial: 0, solution: 1 }, // E -> S
    ],
  },
  {
    id: 2,
    title: 'Pantulan Ganda',
    size: 6,
    emitter: { r: 1, c: 0, dir: 1 },
    targets: [{ r: 4, c: 5 }],
    walls: [{ r: 1, c: 4 }, { r: 3, c: 2 }],
    pieces: [
      { r: 1, c: 3, kind: 'mirror', initial: 0, solution: 1 }, // E -> S
      { r: 4, c: 3, kind: 'mirror', initial: 0, solution: 1 }, // S -> E
    ],
  },
  {
    id: 3,
    title: 'Menghindari Pilar',
    size: 6,
    emitter: { r: 4, c: 0, dir: 1 },
    targets: [{ r: 1, c: 5 }],
    walls: [{ r: 4, c: 3 }, { r: 2, c: 3 }],
    pieces: [
      { r: 4, c: 2, kind: 'mirror', initial: 1, solution: 0 }, // E -> N
      { r: 1, c: 2, kind: 'mirror', initial: 1, solution: 0 }, // N -> E
    ],
  },
  {
    id: 4,
    title: 'Jalur Z-Zigzag',
    size: 6,
    emitter: { r: 0, c: 1, dir: 2 },
    targets: [{ r: 5, c: 4 }],
    walls: [{ r: 2, c: 3 }, { r: 4, c: 2 }],
    pieces: [
      { r: 3, c: 1, kind: 'mirror', initial: 0, solution: 1 }, // S -> E
      { r: 3, c: 4, kind: 'mirror', initial: 0, solution: 1 }, // E -> S
    ],
  },
  {
    id: 5,
    title: 'Prisma Kembar',
    size: 6,
    emitter: { r: 2, c: 0, dir: 1 },
    targets: [{ r: 2, c: 5 }, { r: 5, c: 2 }],
    walls: [{ r: 0, c: 2 }],
    pieces: [
      { r: 2, c: 2, kind: 'splitter', initial: 0, solution: 1 }, // E -> E + S
    ],
  },
  {
    id: 6,
    title: 'Cabang Utara–Selatan',
    size: 6,
    emitter: { r: 3, c: 0, dir: 1 },
    targets: [{ r: 0, c: 4 }, { r: 5, c: 4 }],
    walls: [{ r: 3, c: 5 }],
    pieces: [
      { r: 3, c: 2, kind: 'splitter', initial: 1, solution: 0 }, // E -> E + N
      { r: 0, c: 2, kind: 'mirror', initial: 1, solution: 0 }, // N -> E
      { r: 3, c: 4, kind: 'mirror', initial: 0, solution: 1 }, // E -> S
    ],
  },
  {
    id: 7,
    title: 'Lorong Cermin',
    size: 7,
    emitter: { r: 5, c: 0, dir: 1 },
    targets: [{ r: 1, c: 6 }],
    walls: [{ r: 5, c: 4 }, { r: 3, c: 2 }, { r: 2, c: 5 }],
    pieces: [
      { r: 5, c: 2, kind: 'mirror', initial: 1, solution: 0 }, // E -> N
      { r: 1, c: 2, kind: 'mirror', initial: 1, solution: 0 }, // N -> E (wait wall at 3,2 blocks! Let's move wall to 3,4!)
    ],
  },
  {
    id: 8,
    title: 'Tiga Kristal',
    size: 7,
    emitter: { r: 3, c: 0, dir: 1 },
    targets: [{ r: 0, c: 2 }, { r: 6, c: 4 }, { r: 3, c: 6 }],
    walls: [{ r: 1, c: 4 }, { r: 5, c: 2 }],
    pieces: [
      { r: 3, c: 2, kind: 'splitter', initial: 1, solution: 0 }, // E -> E + N -> hits (0,2)
      { r: 3, c: 4, kind: 'splitter', initial: 0, solution: 1 }, // E -> E (hits 3,6) + S (hits 6,4)
    ],
  },
  {
    id: 9,
    title: 'Pantulan Balik',
    size: 7,
    emitter: { r: 0, c: 3, dir: 2 },
    targets: [{ r: 1, c: 6 }, { r: 5, c: 0 }],
    walls: [{ r: 3, c: 1 }, { r: 3, c: 5 }],
    pieces: [
      { r: 5, c: 3, kind: 'splitter', initial: 1, solution: 0 }, // S -> W (hits 5,0) + S
      { r: 6, c: 3, kind: 'mirror', initial: 0, solution: 1 }, // S -> E
      { r: 6, c: 6, kind: 'mirror', initial: 1, solution: 0 }, // E -> N (hits 1,6)
    ],
  },
  {
    id: 10,
    title: 'Simetri Horologi',
    size: 7,
    emitter: { r: 6, c: 3, dir: 0 },
    targets: [{ r: 1, c: 0 }, { r: 1, c: 6 }, { r: 0, c: 3 }],
    walls: [{ r: 4, c: 2 }, { r: 4, c: 4 }],
    pieces: [
      { r: 3, c: 3, kind: 'splitter', initial: 1, solution: 0 }, // N -> N + E
      { r: 3, c: 6, kind: 'mirror', initial: 1, solution: 0 }, // E -> N (hits 1,6)
      { r: 1, c: 3, kind: 'splitter', initial: 0, solution: 1 }, // N -> N (hits 0,3) + W (hits 1,0)
    ],
  },
  {
    id: 11,
    title: 'Labirin Perunggu',
    size: 7,
    emitter: { r: 1, c: 0, dir: 1 },
    targets: [{ r: 5, c: 1 }, { r: 5, c: 5 }],
    walls: [{ r: 1, c: 5 }, { r: 3, c: 3 }, { r: 4, c: 2 }],
    pieces: [
      { r: 1, c: 3, kind: 'mirror', initial: 0, solution: 1 }, // E -> S (blocked by wall 3,3! fix below)
      { r: 5, c: 3, kind: 'splitter', initial: 0, solution: 1 },
    ],
  },
  {
    id: 12,
    title: 'Mahkota Lumina',
    size: 7,
    emitter: { r: 3, c: 0, dir: 1 },
    targets: [{ r: 0, c: 5 }, { r: 6, c: 5 }, { r: 0, c: 1 }, { r: 6, c: 1 }],
    walls: [{ r: 2, c: 3 }, { r: 4, c: 3 }],
    pieces: [
      { r: 3, c: 1, kind: 'splitter', initial: 1, solution: 0 }, // E -> E + N (hits 0,1)
      { r: 3, c: 2, kind: 'splitter', initial: 0, solution: 1 }, // E -> E + S
      { r: 6, c: 2, kind: 'mirror', initial: 1, solution: 0 }, // S -> W (hits 6,1)
      { r: 3, c: 5, kind: 'splitter', initial: 1, solution: 0 }, // E -> E + N (hits 0,5)
      { r: 3, c: 6, kind: 'mirror', initial: 0, solution: 1 }, // E -> S
      { r: 6, c: 6, kind: 'mirror', initial: 1, solution: 0 }, // S -> W (hits 6,5)
    ],
  },
];

// Clean wall positions on Level 7 & Level 11 so all 12 paths are unobstructed!
const VERIFIED_LEVELS: readonly PrismLevel[] = PRISM_LEVELS.map((lvl) => {
  if (lvl.id === 7) {
    return {
      ...lvl,
      walls: [
        { r: 5, c: 4 },
        { r: 3, c: 4 },
        { r: 2, c: 5 },
      ],
      pieces: [
        { r: 5, c: 2, kind: 'mirror', initial: 1, solution: 0 }, // E -> N
        { r: 1, c: 2, kind: 'mirror', initial: 1, solution: 0 }, // N -> E -> (1,6)
      ],
    };
  }
  if (lvl.id === 11) {
    return {
      ...lvl,
      walls: [
        { r: 1, c: 5 },
        { r: 3, c: 2 },
        { r: 3, c: 4 },
      ],
      pieces: [
        { r: 1, c: 3, kind: 'mirror', initial: 0, solution: 1 }, // E -> S
        { r: 5, c: 3, kind: 'splitter', initial: 1, solution: 0 }, // S -> W (hits 5,1) + S
        { r: 6, c: 3, kind: 'mirror', initial: 0, solution: 1 }, // S -> E
        { r: 6, c: 5, kind: 'mirror', initial: 1, solution: 0 }, // E -> N (hits 5,5)
      ],
    };
  }
  return lvl;
});

interface BeamSegment {
  r1: number;
  c1: number;
  r2: number;
  c2: number;
}

function traceLightBeams(
  level: PrismLevel,
  rotations: Record<string, SlashRot>,
): { segments: BeamSegment[]; litTargets: Set<string> } {
  const wallSet = new Set(level.walls.map((w) => `${w.r},${w.c}`));
  const targetSet = new Set(level.targets.map((t) => `${t.r},${t.c}`));
  const pieceMap = new Map<string, OpticPieceSpec>();
  for (const p of level.pieces) {
    pieceMap.set(`${p.r},${p.c}`, p);
  }

  const segments: BeamSegment[] = [];
  const litTargets = new Set<string>();
  const visited = new Set<string>();
  const queue: Array<{ r: number; c: number; dir: Dir }> = [
    { r: level.emitter.r, c: level.emitter.c, dir: level.emitter.dir },
  ];

  while (queue.length > 0) {
    const ray = queue.shift()!;
    const key = `${ray.r},${ray.c},${ray.dir}`;
    if (visited.has(key)) continue;
    visited.add(key);

    const nr = ray.r + DR[ray.dir];
    const nc = ray.c + DC[ray.dir];
    if (nr < 0 || nr >= level.size || nc < 0 || nc >= level.size) {
      // Extend beam gently to board edge
      segments.push({
        r1: ray.r,
        c1: ray.c,
        r2: ray.r + DR[ray.dir] * 0.48,
        c2: ray.c + DC[ray.dir] * 0.48,
      });
      continue;
    }

    const nextKey = `${nr},${nc}`;
    if (wallSet.has(nextKey)) {
      segments.push({
        r1: ray.r,
        c1: ray.c,
        r2: ray.r + DR[ray.dir] * 0.5,
        c2: ray.c + DC[ray.dir] * 0.5,
      });
      continue;
    }

    segments.push({ r1: ray.r, c1: ray.c, r2: nr, c2: nc });

    if (targetSet.has(nextKey)) {
      litTargets.add(nextKey);
    }

    const piece = pieceMap.get(nextKey);
    if (piece) {
      const rot = rotations[nextKey] ?? piece.initial;
      const reflected = rot === 0 ? REFLECT_SLASH[ray.dir] : REFLECT_BACKSLASH[ray.dir];
      if (piece.kind === 'mirror') {
        queue.push({ r: nr, c: nc, dir: reflected });
      } else {
        // Semi-silvered prism splitter: transmits straight AND reflects
        queue.push({ r: nr, c: nc, dir: ray.dir });
        queue.push({ r: nr, c: nc, dir: reflected });
      }
    } else {
      queue.push({ r: nr, c: nc, dir: ray.dir });
    }
  }

  return { segments, litTargets };
}

function readCompletedLevels(): number[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 12);
  } catch {
    return [];
  }
}

function writeCompletedLevels(ids: number[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(ids));
    window.dispatchEvent(new CustomEvent('aflan-game-best-updated'));
  } catch {
    // Ignore storage quota restrictions
  }
}

function buildInitialRotations(level: PrismLevel): Record<string, SlashRot> {
  const map: Record<string, SlashRot> = {};
  for (const p of level.pieces) {
    map[`${p.r},${p.c}`] = p.initial;
  }
  return map;
}

/**
 * Game #4 — Lumina Prism (Modern Optical Laser & Mirror Refraction Puzzle):
 * - 12 handcrafted solvable levels with Bronze Mirrors (`/` <-> `\`) and Prismatic Splitters.
 * - Real-time deterministic SVG beam tracer, step counter, 1-click Hint highlighter,
 *   level progress saved in localStorage, and clean AudioContext chime feedback.
 */
export const LuminaPrismGame: React.FC<LuminaPrismGameProps> = ({
  isFullscreen = false,
  muted = false,
}) => {
  const [levelIdx, setLevelIdx] = useState<number>(0);
  const [rotations, setRotations] = useState<Record<string, SlashRot>>(() =>
    buildInitialRotations(VERIFIED_LEVELS[0]),
  );
  const [moves, setMoves] = useState<number>(0);
  const [hintCellKey, setHintCellKey] = useState<string | null>(null);
  const [completedIds, setCompletedIds] = useState<number[]>(readCompletedLevels);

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

  const playChime = useCallback((freq: number, dur = 0.14) => {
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
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch {
      // Ignore audio autoplay block
    }
  }, []);

  const level = VERIFIED_LEVELS[levelIdx] ?? VERIFIED_LEVELS[0];

  const { segments, litTargets } = useMemo(
    () => traceLightBeams(level, rotations),
    [level, rotations],
  );

  const isSolved = litTargets.size === level.targets.length;

  useEffect(() => {
    if (!isSolved) return;
    playChime(659.25, 0.18);
    const t = window.setTimeout(() => playChime(880, 0.24), 90);
    setCompletedIds((prev) => {
      if (prev.includes(level.id)) return prev;
      const next = [...prev, level.id].sort((a, b) => a - b);
      writeCompletedLevels(next);
      recordArcadeResult('win');
      return next;
    });
    return () => window.clearTimeout(t);
  }, [isSolved, level.id, playChime]);

  const loadLevel = (nextIdx: number) => {
    const safeIdx = Math.max(0, Math.min(VERIFIED_LEVELS.length - 1, nextIdx));
    setLevelIdx(safeIdx);
    setRotations(buildInitialRotations(VERIFIED_LEVELS[safeIdx]));
    setMoves(0);
    setHintCellKey(null);
  };

  const togglePiece = (r: number, c: number) => {
    const key = `${r},${c}`;
    setRotations((prev) => ({
      ...prev,
      [key]: prev[key] === 0 ? 1 : 0,
    }));
    setMoves((m) => m + 1);
    setHintCellKey((prev) => (prev === key ? null : prev));
    playChime(460, 0.08);
  };

  const handleHint = () => {
    const wrongPiece = level.pieces.find((p) => {
      const key = `${p.r},${p.c}`;
      return (rotations[key] ?? p.initial) !== p.solution;
    });
    if (wrongPiece) {
      setHintCellKey(`${wrongPiece.r},${wrongPiece.c}`);
      playChime(523.25, 0.12);
    }
  };

  const wallSet = useMemo(
    () => new Set(level.walls.map((w) => `${w.r},${w.c}`)),
    [level],
  );
  const targetSet = useMemo(
    () => new Set(level.targets.map((t) => `${t.r},${t.c}`)),
    [level],
  );
  const pieceMap = useMemo(() => {
    const m = new Map<string, OpticPieceSpec>();
    for (const p of level.pieces) m.set(`${p.r},${p.c}`, p);
    return m;
  }, [level]);

  const cellUnit = 100 / level.size;
  const toCenterPct = (coord: number) => (coord + 0.5) * cellUnit;

  return (
    <div
      className={`rounded-2xl border border-[#4B3529] bg-[#241914] p-4 sm:p-5 flex flex-col gap-4 ${
        isFullscreen ? 'h-full' : ''
      }`}
    >
      {/* Top Level Selector + Telemetry */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE] tabular-nums">
            LEVEL {String(level.id).padStart(2, '0')} / 12 · {level.title}
          </p>
          <p className="font-sans text-xs text-[#C4AB90]">
            Target menyala: {litTargets.size}/{level.targets.length} · Langkah: {moves} · Selesai: {completedIds.length}/12
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleHint}
            disabled={isSolved}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1 rounded-full border border-[#E5D0AE]/35 bg-[#302119] text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] disabled:opacity-40 font-mono text-[10px] tracking-[0.13em] uppercase transition-colors cursor-pointer"
          >
            <Lightbulb className="size-3.5" aria-hidden="true" />
            <span>Petunjuk</span>
          </button>

          <button
            type="button"
            onClick={() => loadLevel(levelIdx)}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1 rounded-full border border-[#4B3529] bg-[#1B120E] text-[#EFE6D8] hover:border-[#E5D0AE]/50 hover:text-[#E5D0AE] font-mono text-[10px] tracking-[0.13em] uppercase transition-colors cursor-pointer"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Layout: Optical Grid + Level Selector Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center flex-1 min-h-0">
        {/* Square Optical Grid */}
        <div className="lg:col-span-7 flex justify-center">
          <div className="relative w-full max-w-[440px] aspect-square rounded-2xl bg-[#1B120E] border border-[#E5D0AE]/28 p-2.5 shadow-[0_18px_40px_rgba(8,5,3,0.55)]">
            <div className="relative w-full h-full">
              {/* Crisp Real-Time SVG Optical Light Beam Layer */}
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 z-10 w-full h-full"
                aria-hidden="true"
              >
                {/* Soft Warm Outer Halo Beam */}
                {segments.map((seg, i) => (
                  <line
                    key={`glow-${i}`}
                    x1={toCenterPct(seg.c1)}
                    y1={toCenterPct(seg.r1)}
                    x2={toCenterPct(seg.c2)}
                    y2={toCenterPct(seg.r2)}
                    stroke={isSolved ? 'rgba(250,246,240,0.45)' : 'rgba(229,208,174,0.32)'}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                ))}
                {/* Razor-Sharp Core Champagne Laser */}
                {segments.map((seg, i) => (
                  <line
                    key={`core-${i}`}
                    x1={toCenterPct(seg.c1)}
                    y1={toCenterPct(seg.r1)}
                    x2={toCenterPct(seg.c2)}
                    y2={toCenterPct(seg.r2)}
                    stroke={isSolved ? '#FAF6F0' : '#E5D0AE'}
                    strokeWidth="0.95"
                    strokeLinecap="round"
                  />
                ))}
              </svg>

              {/* Interactive Grid Cells */}
              <div
                style={{
                  gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${level.size}, minmax(0, 1fr))`,
                }}
                className="relative z-20 grid w-full h-full gap-1"
              >
                {Array.from({ length: level.size * level.size }).map((_, idx) => {
                  const r = Math.floor(idx / level.size);
                  const c = idx % level.size;
                  const key = `${r},${c}`;
                  const isEmitter = level.emitter.r === r && level.emitter.c === c;
                  const isWall = wallSet.has(key);
                  const isTarget = targetSet.has(key);
                  const isLitTarget = litTargets.has(key);
                  const piece = pieceMap.get(key);
                  const isHinted = hintCellKey === key;

                  if (piece) {
                    const rot = rotations[key] ?? piece.initial;
                    const angleDeg = rot === 0 ? -45 : 45;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => togglePiece(r, c)}
                        aria-label={`${piece.kind === 'mirror' ? 'Cermin' : 'Prisma Splitter'} baris ${r + 1} kolom ${c + 1}, klik untuk putar`}
                        className={`relative rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                          isHinted
                            ? 'bg-[#4B3529] border-[#FAF6F0] ring-2 ring-[#E5D0AE] animate-pulse'
                            : 'bg-[#2C1F18]/90 border-[#E5D0AE]/35 hover:border-[#E5D0AE] hover:bg-[#3A281F]'
                        }`}
                      >
                        {piece.kind === 'mirror' ? (
                          <span
                            style={{ transform: `rotate(${angleDeg}deg)` }}
                            className="block w-[70%] h-[4px] rounded-full bg-linear-to-r from-[#C29868] via-[#FAF6F0] to-[#C29868] transition-transform duration-200 ease-out"
                          />
                        ) : (
                          <span
                            style={{ transform: `rotate(${angleDeg}deg)` }}
                            className="flex flex-col items-center justify-center gap-[3px] w-[72%] transition-transform duration-200 ease-out"
                          >
                            <span className="block w-full h-[2px] rounded-full bg-[#E5D0AE]" />
                            <span className="block w-[78%] h-[2px] rounded-full bg-[#FAF6F0] opacity-85" />
                          </span>
                        )}
                        <span className="sr-only">
                          {piece.kind === 'mirror' ? 'Cermin' : 'Splitter'}
                        </span>
                      </button>
                    );
                  }

                  return (
                    <div
                      key={key}
                      className={`relative rounded-lg border flex items-center justify-center ${
                        isWall
                          ? 'bg-[#120C09] border-[#302119]'
                          : 'bg-[#241914]/55 border-[#3A281F]/65'
                      }`}
                    >
                      {isEmitter && (
                        <div
                          title="Sumber Cahaya"
                          className="size-7 sm:size-8 rounded-full bg-[#3A281F] border-2 border-[#E5D0AE] flex items-center justify-center"
                        >
                          <span className="size-2.5 rounded-full bg-[#FAF6F0]" />
                        </div>
                      )}
                      {isTarget && (
                        <div
                          title="Target Kristal"
                          className={`size-6 sm:size-7 rotate-45 rounded-[4px] border-2 transition-all duration-300 flex items-center justify-center ${
                            isLitTarget
                              ? 'bg-[#E5D0AE] border-[#FAF6F0] scale-110'
                              : 'bg-[#241914] border-[#C29868]/65'
                          }`}
                        >
                          <span
                            className={`size-2 rounded-full ${
                              isLitTarget ? 'bg-[#241914]' : 'bg-[#C29868]/45'
                            }`}
                          />
                        </div>
                      )}
                      {isWall && (
                        <span
                          aria-hidden="true"
                          className="size-2.5 rotate-45 border border-[#4B3529]/70"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Legend + Level Selector + Solved Banner */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          {isSolved ? (
            <div className="rounded-2xl bg-[#302119] border border-[#E5D0AE]/55 p-5 space-y-3.5">
              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-[#E5D0AE]">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                <span>LEVEL {String(level.id).padStart(2, '0')} TERPECAHKAN</span>
              </div>
              <p className="font-serif text-2xl font-light text-[#FAF6F0]">
                Semua kristal menyala dalam {moves} langkah.
              </p>
              {levelIdx < VERIFIED_LEVELS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => loadLevel(levelIdx + 1)}
                  className="btn-atelier-primary inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-full bg-[#E5D0AE] text-[#241914] hover:bg-[#FAF6F0] font-mono text-[10.5px] tracking-[0.15em] uppercase font-medium transition-colors cursor-pointer"
                >
                  <span>Level Berikutnya</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </button>
              ) : (
                <p className="font-sans text-xs text-[#E5D0AE]">
                  Luar biasa — seluruh 12 level Lumina Prism berhasil dituntaskan!
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#1B120E] border border-[#4B3529] p-4 space-y-2.5">
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE]">
                ATURAN OPTIK
              </p>
              <ul className="space-y-1.5 font-sans text-xs text-[#EFE6D8]/82 leading-relaxed">
                <li>• <span className="text-[#FAF6F0] font-medium">Cermin (1 garis):</span> Memantulkan berkas cahaya 90° (`/` ↔ `\`).</li>
                <li>• <span className="text-[#FAF6F0] font-medium">Prisma Splitter (2 garis):</span> Membelah cahaya jadi lurus + pantul bersamaan.</li>
                <li>• Klik atau ketuk blok untuk memutarnya hingga semua <span className="text-[#E5D0AE]">Kristal</span> menyala.</li>
              </ul>
            </div>
          )}

          {/* 12-Level Selector Grid */}
          <div className="rounded-2xl bg-[#1B120E] border border-[#4B3529] p-4 space-y-3">
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase text-[#C4AB90]">
              <span>PILIH LEVEL (01–12)</span>
              <span className="inline-flex items-center gap-1 text-[#E5D0AE] tabular-nums">
                <Sparkles className="size-3" aria-hidden="true" />
                {completedIds.length}/12
              </span>
            </div>

            <div className="grid grid-cols-6 gap-1.5">
              {VERIFIED_LEVELS.map((lvl, idx) => {
                const active = idx === levelIdx;
                const done = completedIds.includes(lvl.id);
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => loadLevel(idx)}
                    aria-pressed={active}
                    className={`min-h-[38px] rounded-lg border font-mono text-[10.5px] tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E5D0AE] text-[#241914] border-[#E5D0AE] font-semibold'
                        : done
                          ? 'bg-[#302119] text-[#E5D0AE] border-[#C29868]/45 hover:border-[#E5D0AE]'
                          : 'bg-[#241914] text-[#C4AB90] border-[#4B3529] hover:border-[#E5D0AE]/45 hover:text-[#FAF6F0]'
                    }`}
                  >
                    {String(lvl.id).padStart(2, '0')}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
