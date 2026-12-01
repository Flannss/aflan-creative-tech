import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  RotateCcw,
  Trophy,
  Undo2,
} from 'lucide-react';
import {
  createInitial2048State,
  slide2048,
  undo2048Move,
  type Game2048State,
  type SwipeDirection,
} from '@/lib/games/game2048Engine';
import { EASE_LUXURY } from '@/utils/motion';

function getTileSurfaceClasses(value: number): string {
  if (value === 0) return 'bg-[#1D1511]/85 border-champagne/10 text-transparent';
  if (value === 2) return 'bg-[#EAE0D0] border-[#D8C6AA] text-[#211814]';
  if (value === 4) return 'bg-[#DFC8A6] border-[#C9A87C] text-[#211814]';
  if (value === 8) return 'bg-[#B98D61] border-[#DFC8A6]/45 text-[#1A120E]';
  if (value === 16) return 'bg-[#8E6B4B] border-[#DFC8A6]/40 text-[#F6F1E9]';
  if (value === 32) return 'bg-[#6E4F3A] border-[#DFC8A6]/40 text-[#F6F1E9]';
  if (value === 64) return 'bg-[#4D3428] border-[#DFC8A6]/45 text-[#DFC8A6]';
  if (value === 128) {
    return 'bg-linear-to-br from-[#DFC8A6] to-[#B98D61] border-[#F6F1E9]/60 text-[#211814] shadow-[0_8px_20px_rgba(223,200,166,0.22)]';
  }
  if (value === 256 || value === 512) {
    return 'bg-linear-to-br from-[#F6F1E9] via-[#DFC8A6] to-[#B98D61] border-[#F6F1E9]/75 text-[#211814] shadow-[0_10px_24px_rgba(223,200,166,0.3)]';
  }
  if (value === 1024) {
    return 'bg-linear-to-br from-[#962834] to-[#5E161E] border-[#DFC8A6]/70 text-[#F6F1E9] shadow-[0_12px_28px_rgba(150,40,52,0.4)]';
  }
  return 'bg-linear-to-br from-[#A62F3D] via-[#7A2029] to-[#2B1517] border-[#F6F1E9] text-[#FCF8F1] shadow-[0_14px_34px_rgba(150,40,52,0.55)]';
}

export const Atelier2048Game: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [game, setGame] = useState<Game2048State>(() => createInitial2048State());
  const boardRef = useRef<HTMLDivElement | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

  const performMove = useCallback((dir: SwipeDirection) => {
    setGame((prev) => slide2048(prev, dir));
  }, []);

  // Intercept arrow/WASD keys only when this board container or its controls hold focus
  const handleBoardKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const keyMap: Record<string, SwipeDirection | undefined> = {
      ArrowUp: 'up',
      w: 'up',
      W: 'up',
      ArrowDown: 'down',
      s: 'down',
      S: 'down',
      ArrowLeft: 'left',
      a: 'left',
      A: 'left',
      ArrowRight: 'right',
      d: 'right',
      D: 'right',
    };

    const dir = keyMap[e.key];
    if (!dir) return;
    e.preventDefault();
    performMove(dir);
  };

  useEffect(() => {
    const handlePointerMoveSwipe = (e: KeyboardEvent) => {
      if (document.activeElement !== boardRef.current) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', handlePointerMoveSwipe);
    return () => window.removeEventListener('keydown', handlePointerMoveSwipe);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    boardRef.current?.focus({ preventScroll: true });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (Math.max(absX, absY) < 26) return;

    if (absX > absY) {
      performMove(dx > 0 ? 'right' : 'left');
    } else {
      performMove(dy > 0 ? 'down' : 'up');
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-5">
      {/* Live Score & Controls Header */}
      <div className="glass-prism-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="relative z-10 flex items-center gap-4 sm:gap-6">
          <div>
            <span className="block font-mono text-[9px] tracking-[0.2em] uppercase text-taupe">
              SKOR SAAT INI
            </span>
            <span className="font-serif text-2xl sm:text-3xl font-light text-champagne tabular-nums">
              {game.score}
            </span>
          </div>
          <div className="pl-4 border-l border-champagne/18">
            <span className="block font-mono text-[9px] tracking-[0.2em] uppercase text-taupe">
              REKOR TERBAIK
            </span>
            <span className="font-serif text-2xl sm:text-3xl font-light text-ivory tabular-nums">
              {game.bestScore}
            </span>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setGame((prev) => undo2048Move(prev))}
            disabled={!game.previousSnapshot}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-full border border-champagne/25 text-champagne font-mono text-[10px] tracking-[0.15em] uppercase hover:border-champagne hover:text-ivory disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <Undo2 className="size-3.5" aria-hidden="true" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={() => setGame((prev) => createInitial2048State(prev.bestScore))}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-4 py-1.5 rounded-full bg-champagne text-obsidian font-mono text-[10px] tracking-[0.15em] uppercase font-medium hover:bg-ivory cursor-pointer transition-colors"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Ulang</span>
          </button>
        </div>
      </div>

      {/* Interactive 4x4 Tile Grid (Swipe + Keyboard Focus) */}
      <div
        ref={boardRef}
        tabIndex={0}
        role="application"
        aria-label="Papan Atelier 2048. Klik lalu gunakan tombol panah, WASD, atau geser sentuhan."
        onKeyDown={handleBoardKeyDown}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        data-cursor="play"
        className="glass-prism-card relative rounded-2xl p-3 sm:p-4 touch-none select-none focus:outline-none focus:ring-2 focus:ring-champagne/65"
      >
        <div className="relative z-10 grid grid-cols-4 gap-2.5 sm:gap-3 aspect-square w-full">
          {game.board.map((row, r) =>
            row.map((val, c) => {
              const isMerged = game.mergedPositions[r][c];
              const isLargeDigits = val >= 1024;
              return (
                <div
                  key={`slot-${r}-${c}`}
                  className="relative aspect-square rounded-xl border border-champagne/12 bg-[#1B130F] flex items-center justify-center overflow-hidden"
                >
                  {val > 0 && (
                    <motion.div
                      key={`tile-${r}-${c}-${val}`}
                      initial={
                        prefersReducedMotion
                          ? false
                          : isMerged
                            ? { scale: 1.14 }
                            : { scale: 0.85, opacity: 0.7 }
                      }
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.16, ease: EASE_LUXURY }}
                      className={`w-full h-full rounded-xl border flex items-center justify-center font-serif font-medium tabular-nums select-none ${
                        isLargeDigits
                          ? 'text-xl sm:text-3xl'
                          : 'text-2xl sm:text-4xl'
                      } ${getTileSurfaceClasses(val)}`}
                    >
                      {val}
                    </motion.div>
                  )}
                </div>
              );
            }),
          )}
        </div>

        {/* 2048 Win Celebration Banner (Allows Continuing) */}
        {game.won && !game.hasAcknowledgedWin && (
          <div className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-[#1A120F]/85 p-5">
            <div className="rounded-2xl border border-champagne/45 bg-obsidian/95 p-6 text-center space-y-4 max-w-xs w-full shadow-2xl">
              <div className="mx-auto size-11 rounded-full bg-[#7A2029]/85 border border-champagne/45 flex items-center justify-center text-champagne">
                <Trophy className="size-5" aria-hidden="true" />
              </div>
              <h4 className="font-serif text-2xl text-ivory">
                Tile 2048 Tercapai!
              </h4>
              <p className="font-sans text-xs text-taupe">
                Anda berhasil menyatukan blok Royal Burgundy 2048. Lanjutkan untuk mencetak rekor lebih tinggi?
              </p>
              <div className="flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setGame((prev) => ({ ...prev, hasAcknowledgedWin: true }))
                  }
                  className="min-h-[44px] px-4 py-2 rounded-full bg-champagne text-obsidian font-mono text-[10px] tracking-[0.16em] uppercase font-medium hover:bg-ivory cursor-pointer"
                >
                  Lanjut Main
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setGame((prev) => createInitial2048State(prev.bestScore))
                  }
                  className="min-h-[44px] px-4 py-2 rounded-full border border-champagne/30 text-champagne font-mono text-[10px] tracking-[0.16em] uppercase hover:border-champagne cursor-pointer"
                >
                  Main Baru
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Game Over Overlay */}
        {game.over && (
          <div className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-[#1A120F]/85 p-5">
            <div className="rounded-2xl border border-[#962834]/60 bg-obsidian/95 p-6 text-center space-y-4 max-w-xs w-full shadow-2xl">
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-champagne">
                TIDAK ADA LANGKAH TERSISA
              </p>
              <h4 className="font-serif text-2xl text-ivory">
                Skor Akhir: {game.score}
              </h4>
              <div className="flex items-center justify-center gap-2.5">
                {game.previousSnapshot && (
                  <button
                    type="button"
                    onClick={() => setGame((prev) => undo2048Move(prev))}
                    className="min-h-[44px] px-4 py-2 rounded-full border border-champagne/35 text-champagne font-mono text-[10px] tracking-[0.15em] uppercase hover:border-champagne cursor-pointer"
                  >
                    Undo 1x
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setGame((prev) => createInitial2048State(prev.bestScore))
                  }
                  className="min-h-[44px] px-5 py-2 rounded-full bg-champagne text-obsidian font-mono text-[10px] tracking-[0.16em] uppercase font-medium hover:bg-ivory cursor-pointer"
                >
                  Main Lagi
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tactile Directional Pad & Hint Strip */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-1">
        <p className="font-sans text-xs text-taupe text-center sm:text-left leading-relaxed">
          Geser sentuh langsung di atas papan, klik papan lalu tekan Panah / WASD, atau gunakan tombol arah.
        </p>
        <div
          role="group"
          aria-label="Kontrol arah 2048"
          className="grid grid-cols-3 gap-1.5 w-[156px] shrink-0"
        >
          <span />
          <button
            type="button"
            onClick={() => performMove('up')}
            aria-label="Geser ke atas"
            className="size-11 rounded-xl border border-champagne/25 bg-espresso/75 flex items-center justify-center text-champagne hover:border-champagne hover:bg-champagne hover:text-obsidian active:scale-95 transition-all cursor-pointer"
          >
            <ArrowUp className="size-4" aria-hidden="true" />
          </button>
          <span />
          <button
            type="button"
            onClick={() => performMove('left')}
            aria-label="Geser ke kiri"
            className="size-11 rounded-xl border border-champagne/25 bg-espresso/75 flex items-center justify-center text-champagne hover:border-champagne hover:bg-champagne hover:text-obsidian active:scale-95 transition-all cursor-pointer"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => performMove('down')}
            aria-label="Geser ke bawah"
            className="size-11 rounded-xl border border-champagne/25 bg-espresso/75 flex items-center justify-center text-champagne hover:border-champagne hover:bg-champagne hover:text-obsidian active:scale-95 transition-all cursor-pointer"
          >
            <ArrowDown className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => performMove('right')}
            aria-label="Geser ke kanan"
            className="size-11 rounded-xl border border-champagne/25 bg-espresso/75 flex items-center justify-center text-champagne hover:border-champagne hover:bg-champagne hover:text-obsidian active:scale-95 transition-all cursor-pointer"
          >
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
