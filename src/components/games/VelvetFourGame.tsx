import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeftRight,
  Cpu,
  Play,
  RotateCcw,
  Settings2,
  Trophy,
  Users,
} from 'lucide-react';
import {
  C4_COLS,
  C4_ROWS,
  chooseConnectFourAIMove,
  createConnectFourState,
  dropConnectFourDisc,
  getAvailableDropRow,
  type ConnectFourDifficulty,
  type ConnectFourPlayer,
  type ConnectFourState,
} from '@/lib/games/connectFourEngine';
import { EASE_LUXURY } from '@/utils/motion';

type C4Mode = 'ai' | 'pvp';
type C4Phase = 'setup' | 'playing';

export const VelvetFourGame: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  const [phase, setPhase] = useState<C4Phase>('setup');
  const [mode, setMode] = useState<C4Mode>('ai');
  const [aiDifficulty, setAiDifficulty] = useState<ConnectFourDifficulty>('normal');
  const [humanPlayer, setHumanPlayer] = useState<ConnectFourPlayer>(1);
  const [player1Name, setPlayer1Name] = useState('Aflan');
  const [player2Name, setPlayer2Name] = useState('Ata');
  const [score, setScore] = useState({ p1Wins: 0, draws: 0, p2Wins: 0 });

  const [game, setGame] = useState<ConnectFourState>(() => createConnectFourState());
  const [hoverCol, setHoverCol] = useState<number | null>(null);
  const [aiThinking, setAiThinking] = useState(false);

  const matchIdRef = useRef(1);
  const scoredMatchRef = useRef(0);
  const aiTimerRef = useRef<number | null>(null);

  const aiPlayer: ConnectFourPlayer = humanPlayer === 1 ? 2 : 1;
  const p1Label = player1Name.trim() || 'Aflan';
  const p2Label =
    mode === 'ai'
      ? `AMDZ AI (${aiDifficulty === 'hard' ? 'Hard' : 'Normal'})`
      : player2Name.trim() || 'Ata';

  const disc1Owner = mode === 'ai' ? (humanPlayer === 1 ? p1Label : p2Label) : p1Label;
  const disc2Owner = mode === 'ai' ? (humanPlayer === 2 ? p1Label : p2Label) : p2Label;
  const isFinished = game.winner !== null || game.isDraw;

  useEffect(() => {
    if (phase !== 'playing' || !isFinished) return;
    if (scoredMatchRef.current === matchIdRef.current) return;
    scoredMatchRef.current = matchIdRef.current;

    if (game.isDraw) {
      setScore((s) => ({ ...s, draws: s.draws + 1 }));
      return;
    }

    const p1Disc: ConnectFourPlayer = mode === 'ai' ? humanPlayer : 1;
    if (game.winner === p1Disc) {
      setScore((s) => ({ ...s, p1Wins: s.p1Wins + 1 }));
    } else {
      setScore((s) => ({ ...s, p2Wins: s.p2Wins + 1 }));
    }
  }, [game.isDraw, game.winner, humanPlayer, isFinished, mode, phase]);

  useEffect(() => {
    if (phase !== 'playing' || mode !== 'ai' || isFinished) return;
    if (game.turn !== aiPlayer) return;

    setAiThinking(true);
    aiTimerRef.current = window.setTimeout(() => {
      const chosenCol = chooseConnectFourAIMove(game, aiDifficulty);
      if (chosenCol !== null) {
        setGame((prev) => dropConnectFourDisc(prev, chosenCol) ?? prev);
      }
      setAiThinking(false);
    }, aiDifficulty === 'hard' ? 280 : 200);

    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current);
        aiTimerRef.current = null;
      }
      setAiThinking(false);
    };
  }, [aiDifficulty, aiPlayer, game, isFinished, mode, phase]);

  const resetMatch = (swapFirst?: boolean) => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    setAiThinking(false);
    matchIdRef.current += 1;
    if (swapFirst && mode === 'ai') {
      setHumanPlayer((p) => (p === 1 ? 2 : 1));
    }
    setGame(createConnectFourState());
  };

  const handleColumnSelect = (col: number) => {
    if (phase !== 'playing' || isFinished || aiThinking) return;
    if (mode === 'ai' && game.turn === aiPlayer) return;
    const next = dropConnectFourDisc(game, col);
    if (next) setGame(next);
  };

  const isWinningCell = (r: number, c: number) =>
    game.winningCells.some(([wr, wc]) => wr === r && wc === c);

  if (phase === 'setup') {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          resetMatch(false);
          setPhase('playing');
        }}
        className="max-w-3xl mx-auto glass-prism-card rounded-2xl p-6 sm:p-8 lg:p-10 space-y-7"
      >
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-champagne/18">
          <div className="space-y-1">
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-champagne">
              VELVET FOUR · TACTICAL GRID (7×6)
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-light text-ivory">
              Konfigurasi Velvet Four
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="size-5 rounded-full bg-linear-to-br from-[#F6F1E9] via-[#DFC8A6] to-[#B98D61] border border-obsidian" />
            <span className="size-5 rounded-full bg-linear-to-br from-[#962834] to-[#4A1219] border border-champagne/40" />
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => {
              setMode('ai');
              setScore({ p1Wins: 0, draws: 0, p2Wins: 0 });
            }}
            aria-pressed={mode === 'ai'}
            className={`min-h-[64px] p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
              mode === 'ai'
                ? 'bg-espresso/90 border-champagne text-ivory'
                : 'bg-obsidian/55 border-champagne/20 text-ivory/80 hover:border-champagne/45'
            }`}
          >
            <Cpu className="size-5 text-champagne shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="block font-mono text-xs tracking-[0.16em] uppercase font-medium">
                VS AI (Normal / Hard)
              </span>
              <span className="block font-sans text-xs text-taupe mt-1">
                Susun 4 koin beruntun sebelum AI menutup ruang gerak Anda.
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('pvp');
              setScore({ p1Wins: 0, draws: 0, p2Wins: 0 });
            }}
            aria-pressed={mode === 'pvp'}
            className={`min-h-[64px] p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
              mode === 'pvp'
                ? 'bg-espresso/90 border-[#962834] text-ivory'
                : 'bg-obsidian/55 border-champagne/20 text-ivory/80 hover:border-champagne/45'
            }`}
          >
            <Users className="size-5 text-champagne shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="block font-mono text-xs tracking-[0.16em] uppercase font-medium">
                2 Pemain Lokal
              </span>
              <span className="block font-sans text-xs text-taupe mt-1">
                Duel cepat bergiliran menjatuhkan koin emas vs burgundy.
              </span>
            </div>
          </button>
        </div>

        {mode === 'ai' ? (
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-taupe">
                Level AI
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {(['normal', 'hard'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setAiDifficulty(lvl)}
                    aria-pressed={aiDifficulty === lvl}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border font-mono text-[10px] tracking-[0.15em] uppercase cursor-pointer transition-colors ${
                      aiDifficulty === lvl
                        ? lvl === 'hard'
                          ? 'bg-[#7A2029] border-champagne/55 text-ivory'
                          : 'bg-champagne border-champagne text-obsidian'
                        : 'bg-obsidian/55 border-champagne/22 text-champagne'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
            <label className="space-y-2">
              <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-taupe">
                Nama Pemain
              </span>
              <input
                type="text"
                maxLength={20}
                value={player1Name}
                onChange={(e) => setPlayer1Name(e.target.value)}
                placeholder="Aflan"
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-obsidian/80 border border-champagne/28 text-sm text-ivory focus:outline-none focus:border-champagne"
              />
            </label>
          </div>
        ) : (
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-champagne">
                Pemain 1 (Champagne Gold)
              </span>
              <input
                type="text"
                maxLength={20}
                value={player1Name}
                onChange={(e) => setPlayer1Name(e.target.value)}
                placeholder="Aflan"
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-obsidian/80 border border-champagne/28 text-sm text-ivory focus:outline-none focus:border-champagne"
              />
            </label>
            <label className="space-y-1.5">
              <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-champagne">
                Pemain 2 (Burgundy Maroon)
              </span>
              <input
                type="text"
                maxLength={20}
                value={player2Name}
                onChange={(e) => setPlayer2Name(e.target.value)}
                placeholder="Ata"
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-obsidian/80 border border-[#962834]/60 text-sm text-ivory focus:outline-none focus:border-champagne"
              />
            </label>
          </div>
        )}

        <div className="relative z-10 pt-2 border-t border-champagne/15 flex flex-wrap items-center justify-between gap-4">
          <p className="font-sans text-xs text-taupe">
            Ketuk atau klik kolom untuk menjatuhkan koin. Hubungkan 4 koin horizontal, vertikal, atau diagonal.
          </p>
          <button
            type="submit"
            data-cursor="play"
            className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-champagne text-obsidian font-mono text-xs tracking-[0.18em] uppercase font-medium hover:bg-ivory cursor-pointer transition-colors"
          >
            <Play className="size-3.5 fill-current" aria-hidden="true" />
            <span>Mulai Duel</span>
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Live Scoreboard */}
      <div className="glass-prism-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="relative z-10 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="size-3 rounded-full bg-linear-to-br from-[#F6F1E9] to-[#B98D61]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ivory">
              {p1Label}
            </span>
            <span className="font-serif text-xl text-champagne tabular-nums">
              {score.p1Wins}
            </span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-taupe tabular-nums">
            Seri {score.draws}
          </span>
          <div className="flex items-center gap-2">
            <span className="size-3 rounded-full bg-linear-to-br from-[#962834] to-[#56131B] border border-champagne/35" />
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ivory">
              {p2Label}
            </span>
            <span className="font-serif text-xl text-champagne tabular-nums">
              {score.p2Wins}
            </span>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => resetMatch(mode === 'ai')}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-full border border-champagne/25 text-champagne font-mono text-[10px] tracking-[0.14em] uppercase hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
          >
            {mode === 'ai' ? (
              <ArrowLeftRight className="size-3.5" aria-hidden="true" />
            ) : (
              <RotateCcw className="size-3.5" aria-hidden="true" />
            )}
            <span>{mode === 'ai' ? 'Tukar Giliran & Ulang' : 'Tanding Ulang'}</span>
          </button>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-full bg-espresso border border-champagne/30 text-ivory font-mono text-[10px] tracking-[0.14em] uppercase hover:border-champagne cursor-pointer transition-colors"
          >
            <Settings2 className="size-3.5" aria-hidden="true" />
            <span>Setup</span>
          </button>
        </div>
      </div>

      {/* Turn Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] uppercase text-ivory">
          <span
            aria-hidden="true"
            className={`size-2.5 rounded-full ${
              game.turn === 1 ? 'bg-[#DFC8A6]' : 'bg-[#962834]'
            }`}
          />
          {aiThinking
            ? 'AI mempertimbangkan kolom terbaik...'
            : isFinished
              ? game.winner
                ? `Pemenang: ${game.winner === 1 ? disc1Owner : disc2Owner}`
                : 'Hasil: Papan Penuh (Seri)'
              : `Giliran: ${game.turn === 1 ? disc1Owner : disc2Owner}`}
        </span>
        <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-taupe tabular-nums">
          {game.moveCount} / {C4_ROWS * C4_COLS} KOIN
        </span>
      </div>

      {/* 7x6 Interactive Glass Grid */}
      <div className="glass-prism-card relative rounded-2xl p-3 sm:p-5 select-none">
        {/* Column Selector / Preview Strip */}
        <div className="relative z-10 grid grid-cols-7 gap-1.5 sm:gap-2.5 pb-2">
          {Array.from({ length: C4_COLS }, (_, col) => {
            const hasRoom = getAvailableDropRow(game.board, col) >= 0;
            const showPreview = !isFinished && !aiThinking && hoverCol === col && hasRoom;
            return (
              <button
                key={`drop-col-${col}`}
                type="button"
                disabled={!hasRoom || isFinished || aiThinking}
                onMouseEnter={() => setHoverCol(col)}
                onMouseLeave={() => setHoverCol(null)}
                onClick={() => handleColumnSelect(col)}
                data-cursor="play"
                aria-label={`Jatuhkan koin ke kolom ${col + 1}`}
                className="h-8 sm:h-10 rounded-full flex items-center justify-center cursor-pointer disabled:cursor-not-allowed transition-opacity"
              >
                {showPreview ? (
                  <span
                    className={`size-5 sm:size-6 rounded-full opacity-90 shadow-md ${
                      game.turn === 1
                        ? 'bg-linear-to-br from-[#F6F1E9] to-[#B98D61]'
                        : 'bg-linear-to-br from-[#962834] to-[#56131B] border border-champagne/45'
                    }`}
                  />
                ) : (
                  <span className="font-mono text-[10px] text-taupe/60 tabular-nums">
                    {col + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Perforated Velvet Dark Grid */}
        <div
          onMouseLeave={() => setHoverCol(null)}
          className="relative z-10 grid grid-cols-7 gap-1.5 sm:gap-2.5 p-2 sm:p-3.5 rounded-2xl bg-[#1E1511] border border-champagne/25 shadow-[inset_0_2px_18px_rgba(0,0,0,0.65)]"
        >
          {game.board.map((row, rIdx) =>
            row.map((cell, cIdx) => {
              const winCell = isWinningCell(rIdx, cIdx);
              const isDropHighlight =
                hoverCol === cIdx && getAvailableDropRow(game.board, cIdx) === rIdx && !isFinished;
              return (
                <button
                  key={`c4-${rIdx}-${cIdx}`}
                  type="button"
                  onMouseEnter={() => setHoverCol(cIdx)}
                  onClick={() => handleColumnSelect(cIdx)}
                  data-cursor={!isFinished ? 'play' : undefined}
                  aria-label={`Baris ${rIdx + 1} kolom ${cIdx + 1}`}
                  className={`relative aspect-square w-full min-h-[40px] rounded-full border p-1 flex items-center justify-center transition-colors cursor-pointer ${
                    winCell
                      ? 'border-champagne bg-[#3A2820] shadow-[0_0_16px_rgba(223,200,166,0.5)]'
                      : isDropHighlight
                        ? 'border-champagne/45 bg-[#2A1D17]'
                        : 'border-champagne/14 bg-[#140E0B]'
                  }`}
                >
                  {cell !== null && (
                    <motion.span
                      initial={
                        prefersReducedMotion
                          ? false
                          : { y: -(rIdx + 1) * 44, opacity: 0.85 }
                      }
                      animate={{ y: 0, opacity: 1 }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : {
                              type: 'spring',
                              stiffness: 360,
                              damping: 26,
                              mass: 0.7,
                            }
                      }
                      className={`w-full h-full rounded-full shadow-[inset_0_2px_4px_rgba(255,255,255,0.28),0_4px_10px_rgba(0,0,0,0.55)] ${
                        cell === 1
                          ? 'bg-linear-to-br from-[#F6F1E9] via-[#DFC8A6] to-[#B98D61] border border-[#F6F1E9]/50'
                          : 'bg-linear-to-br from-[#A62F3D] via-[#7A2029] to-[#461117] border border-champagne/40'
                      } ${winCell ? 'ring-2 ring-champagne' : ''}`}
                    />
                  )}
                </button>
              );
            }),
          )}
        </div>

        {isFinished && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: EASE_LUXURY }}
            className="relative z-10 mt-4 rounded-xl border border-champagne/30 bg-obsidian/90 p-4 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <Trophy className="size-5 text-champagne shrink-0" aria-hidden="true" />
              <span className="font-serif text-xl text-ivory">
                {game.winner
                  ? `${game.winner === 1 ? disc1Owner : disc2Owner} menyusun 4 koin!`
                  : 'Permainan berakhir seri!'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => resetMatch(false)}
              className="min-h-[44px] px-5 py-2 rounded-full bg-champagne text-obsidian font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-ivory cursor-pointer transition-colors"
            >
              Tanding Ulang
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};
