import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeftRight,
  Cpu,
  Flag,
  Play,
  RotateCcw,
  Settings2,
  Trophy,
  Undo2,
  Users,
} from 'lucide-react';
import { ChessPieceSvg } from '@/components/games/ChessPieceSvg';
import {
  chooseChessAIMove,
  type ChessAIDifficulty,
} from '@/lib/games/chessAI';
import {
  computeMaterialBalance,
  coordToAlgebraic,
  createInitialChessState,
  findKing,
  getLegalMovesFromSquare,
  makeChessMove,
  oppositeColor,
  type ChessMove,
  type ChessPiece,
  type ChessState,
  type PieceColor,
  type PromotionType,
  type SquareCoord,
} from '@/lib/games/chessEngine';
import { EASE_LUXURY } from '@/utils/motion';

type ChessPlayMode = 'ai' | 'pvp';
type MatchPhase = 'setup' | 'playing';

interface SeriesScore {
  p1Wins: number;
  draws: number;
  p2Wins: number;
}

const FILES_LABEL = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const PROMOTION_ORDER: readonly PromotionType[] = ['q', 'r', 'b', 'n'];
const PROMOTION_NAMES: Record<PromotionType, string> = {
  q: 'Queen',
  r: 'Rook',
  b: 'Bishop',
  n: 'Knight',
};

const PIECE_SORT_WEIGHT: Record<ChessPiece['type'], number> = {
  q: 5,
  r: 4,
  b: 3,
  n: 2,
  p: 1,
  k: 0,
};

function sortCapturedPieces(list: ChessPiece[]): ChessPiece[] {
  return [...list].sort((a, b) => PIECE_SORT_WEIGHT[b.type] - PIECE_SORT_WEIGHT[a.type]);
}

export const AtelierChessGame: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  const [phase, setPhase] = useState<MatchPhase>('setup');
  const [mode, setMode] = useState<ChessPlayMode>('ai');
  const [aiDifficulty, setAiDifficulty] = useState<ChessAIDifficulty>('normal');
  const [humanSide, setHumanSide] = useState<PieceColor>('w');
  const [player1Name, setPlayer1Name] = useState('Aflan');
  const [player2Name, setPlayer2Name] = useState('Ata');
  const [score, setScore] = useState<SeriesScore>({ p1Wins: 0, draws: 0, p2Wins: 0 });

  const [historyStates, setHistoryStates] = useState<ChessState[]>([
    createInitialChessState(),
  ]);
  const [selectedSquare, setSelectedSquare] = useState<SquareCoord | null>(null);
  const [pendingPromotionMoves, setPendingPromotionMoves] = useState<ChessMove[] | null>(
    null,
  );
  const [resignedWinner, setResignedWinner] = useState<PieceColor | null>(null);
  const [aiThinking, setAiThinking] = useState(false);

  const scoredMatchIdRef = useRef<number>(0);
  const matchIdRef = useRef<number>(1);
  const aiTimerRef = useRef<number | null>(null);

  const currentState = historyStates[historyStates.length - 1];
  const aiSide: PieceColor = oppositeColor(humanSide);

  const p1Display = player1Name.trim() || 'Aflan';
  const p2Display =
    mode === 'ai'
      ? `AMDZ AI (${aiDifficulty === 'hard' ? 'Hard' : 'Normal'})`
      : player2Name.trim() || 'Ata';

  const whiteOwnerName =
    mode === 'ai' ? (humanSide === 'w' ? p1Display : p2Display) : p1Display;
  const blackOwnerName =
    mode === 'ai' ? (humanSide === 'b' ? p1Display : p2Display) : p2Display;

  const isGameOver =
    resignedWinner !== null ||
    currentState.status === 'checkmate' ||
    currentState.status === 'stalemate' ||
    currentState.status === 'draw_insufficient';

  const effectiveWinner: PieceColor | null = resignedWinner ?? currentState.winner;

  // Record series point exactly once per finished match
  useEffect(() => {
    if (phase !== 'playing' || !isGameOver) return;
    if (scoredMatchIdRef.current === matchIdRef.current) return;
    scoredMatchIdRef.current = matchIdRef.current;

    if (!effectiveWinner) {
      setScore((s) => ({ ...s, draws: s.draws + 1 }));
      return;
    }

    const p1Color: PieceColor = mode === 'ai' ? humanSide : 'w';
    if (effectiveWinner === p1Color) {
      setScore((s) => ({ ...s, p1Wins: s.p1Wins + 1 }));
    } else {
      setScore((s) => ({ ...s, p2Wins: s.p2Wins + 1 }));
    }
  }, [effectiveWinner, humanSide, isGameOver, mode, phase]);

  // Execute AI turn asynchronously so canvas & React UI stay responsive
  useEffect(() => {
    if (phase !== 'playing' || mode !== 'ai' || isGameOver) return;
    if (currentState.turn !== aiSide) return;

    setAiThinking(true);
    const delayMs = aiDifficulty === 'hard' ? 280 : 210;

    aiTimerRef.current = window.setTimeout(() => {
      const chosen = chooseChessAIMove(currentState, aiDifficulty);
      if (chosen) {
        setHistoryStates((prev) => [...prev, makeChessMove(prev[prev.length - 1], chosen)]);
        setSelectedSquare(null);
        setPendingPromotionMoves(null);
      }
      setAiThinking(false);
    }, delayMs);

    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current);
        aiTimerRef.current = null;
      }
      setAiThinking(false);
    };
  }, [aiDifficulty, aiSide, currentState, isGameOver, mode, phase]);

  const legalMovesForSelected = useMemo(() => {
    if (!selectedSquare || isGameOver || phase !== 'playing') return [];
    if (mode === 'ai' && currentState.turn === aiSide) return [];
    return getLegalMovesFromSquare(currentState, selectedSquare.r, selectedSquare.c);
  }, [aiSide, currentState, isGameOver, mode, phase, selectedSquare]);

  const checkedKingSquare = useMemo(() => {
    if (currentState.status !== 'check' && currentState.status !== 'checkmate') {
      return null;
    }
    return findKing(currentState.board, currentState.turn);
  }, [currentState.board, currentState.status, currentState.turn]);

  const materialBalance = useMemo(
    () => computeMaterialBalance(currentState),
    [currentState],
  );

  const movePairs = useMemo(() => {
    const pairs: Array<{ moveNum: number; white?: string; black?: string }> = [];
    for (let i = 0; i < currentState.moveHistory.length; i += 2) {
      pairs.push({
        moveNum: Math.floor(i / 2) + 1,
        white: currentState.moveHistory[i]?.notation,
        black: currentState.moveHistory[i + 1]?.notation,
      });
    }
    return pairs;
  }, [currentState.moveHistory]);

  const clearAITimer = () => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    setAiThinking(false);
  };

  const resetBoardForMatch = (nextHumanSide?: PieceColor) => {
    clearAITimer();
    matchIdRef.current += 1;
    if (nextHumanSide) setHumanSide(nextHumanSide);
    setHistoryStates([createInitialChessState()]);
    setSelectedSquare(null);
    setPendingPromotionMoves(null);
    setResignedWinner(null);
  };

  const handleStartMatch = (e: React.FormEvent) => {
    e.preventDefault();
    resetBoardForMatch();
    setPhase('playing');
  };

  const handleSwitchMode = (nextMode: ChessPlayMode) => {
    setMode(nextMode);
    setScore({ p1Wins: 0, draws: 0, p2Wins: 0 });
  };

  const commitMove = (move: ChessMove) => {
    setHistoryStates((prev) => [...prev, makeChessMove(prev[prev.length - 1], move)]);
    setSelectedSquare(null);
    setPendingPromotionMoves(null);
  };

  const handleSquareClick = (r: number, c: number) => {
    if (phase !== 'playing' || isGameOver || pendingPromotionMoves) return;
    if (mode === 'ai' && (currentState.turn === aiSide || aiThinking)) return;

    const clickedPiece = currentState.board[r][c];

    if (selectedSquare) {
      if (selectedSquare.r === r && selectedSquare.c === c) {
        setSelectedSquare(null);
        return;
      }

      const matchingMoves = legalMovesForSelected.filter(
        (m) => m.to.r === r && m.to.c === c,
      );

      if (matchingMoves.length > 0) {
        if (matchingMoves.length > 1 && matchingMoves[0].promotion) {
          setPendingPromotionMoves(matchingMoves);
          return;
        }
        commitMove(matchingMoves[0]);
        return;
      }
    }

    if (clickedPiece && clickedPiece.color === currentState.turn) {
      setSelectedSquare({ r, c });
    } else {
      setSelectedSquare(null);
    }
  };

  const handleUndo = () => {
    if (aiThinking || pendingPromotionMoves || resignedWinner) return;
    if (mode === 'ai') {
      // Undo back to human's previous turn cleanly
      const stepsToPop = currentState.turn === humanSide ? 2 : 1;
      if (historyStates.length <= stepsToPop) return;
      setHistoryStates((prev) => prev.slice(0, prev.length - stepsToPop));
    } else {
      if (historyStates.length <= 1) return;
      setHistoryStates((prev) => prev.slice(0, prev.length - 1));
    }
    setSelectedSquare(null);
  };

  const flipBoard = mode === 'ai' && humanSide === 'b';
  const renderedRows = flipBoard ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const renderedCols = flipBoard ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  const turnLabel =
    currentState.turn === 'w'
      ? `${whiteOwnerName} (Champagne)`
      : `${blackOwnerName} (Burgundy)`;

  if (phase === 'setup') {
    return (
      <form
        onSubmit={handleStartMatch}
        className="max-w-3xl mx-auto glass-prism-card rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8"
      >
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-champagne/18">
          <div className="space-y-1">
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-champagne">
              ATELIER CHESS · MATCH SETUP
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-light text-ivory">
              Konfigurasi Pertandingan Catur
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="size-6 inline-block">
              <ChessPieceSvg type="k" color="w" />
            </span>
            <span className="size-6 inline-block">
              <ChessPieceSvg type="q" color="b" />
            </span>
          </div>
        </div>

        {/* Mode Selection */}
        <div className="relative z-10 space-y-3">
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-taupe">
            01 · PILIH MODE PERTANDINGAN
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => handleSwitchMode('ai')}
              aria-pressed={mode === 'ai'}
              className={`min-h-[68px] p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
                mode === 'ai'
                  ? 'bg-espresso/90 border-champagne text-ivory shadow-[0_12px_28px_rgba(10,7,5,0.35)]'
                  : 'bg-obsidian/55 border-champagne/20 text-ivory/80 hover:border-champagne/45'
              }`}
            >
              <Cpu
                className={`size-5 shrink-0 mt-0.5 ${
                  mode === 'ai' ? 'text-champagne' : 'text-brass'
                }`}
                aria-hidden="true"
              />
              <div>
                <span className="block font-mono text-xs tracking-[0.16em] uppercase font-medium">
                  VS AI (Solo)
                </span>
                <span className="block font-sans text-xs text-taupe mt-1">
                  Tantang engine Minimax Alpha-Beta mode Normal atau Hard.
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchMode('pvp')}
              aria-pressed={mode === 'pvp'}
              className={`min-h-[68px] p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
                mode === 'pvp'
                  ? 'bg-espresso/90 border-[#962834] text-ivory shadow-[0_12px_28px_rgba(10,7,5,0.35)]'
                  : 'bg-obsidian/55 border-champagne/20 text-ivory/80 hover:border-champagne/45'
              }`}
            >
              <Users
                className={`size-5 shrink-0 mt-0.5 ${
                  mode === 'pvp' ? 'text-[#DFC8A6]' : 'text-brass'
                }`}
                aria-hidden="true"
              />
              <div>
                <span className="block font-mono text-xs tracking-[0.16em] uppercase font-medium">
                  2 Pemain (Duel Lokal)
                </span>
                <span className="block font-sans text-xs text-taupe mt-1">
                  Bertanding bergantian di satu layar lengkap dengan papan skor seri.
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Difficulty & Side (AI) or Dual Names (2P) */}
        {mode === 'ai' ? (
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-taupe">
                02 · TINGKAT KESULITAN AI
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {(['normal', 'hard'] as const).map((level) => {
                  const active = aiDifficulty === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setAiDifficulty(level)}
                      aria-pressed={active}
                      className={`min-h-[44px] px-4 py-2.5 rounded-xl border font-mono text-[11px] tracking-[0.16em] uppercase transition-colors cursor-pointer ${
                        active
                          ? level === 'hard'
                            ? 'bg-[#7A2029] border-[#DFC8A6]/60 text-ivory font-medium'
                            : 'bg-champagne border-champagne text-obsidian font-medium'
                          : 'bg-obsidian/55 border-champagne/22 text-champagne hover:border-champagne/55'
                      }`}
                    >
                      {level === 'hard' ? 'Hard · Strategis' : 'Normal · Santai'}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-taupe">
                03 · PILIH SISI BIDAK &amp; NAMA
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setHumanSide('w')}
                  aria-pressed={humanSide === 'w'}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl border font-mono text-[10px] tracking-[0.14em] uppercase flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    humanSide === 'w'
                      ? 'bg-champagne border-champagne text-obsidian font-medium'
                      : 'bg-obsidian/55 border-champagne/22 text-champagne hover:border-champagne/55'
                  }`}
                >
                  <span className="size-4">
                    <ChessPieceSvg type="p" color="w" />
                  </span>
                  <span>Putih (Jalan 1)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHumanSide('b')}
                  aria-pressed={humanSide === 'b'}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl border font-mono text-[10px] tracking-[0.14em] uppercase flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    humanSide === 'b'
                      ? 'bg-[#7A2029] border-[#DFC8A6]/60 text-ivory font-medium'
                      : 'bg-obsidian/55 border-champagne/22 text-champagne hover:border-champagne/55'
                  }`}
                >
                  <span className="size-4">
                    <ChessPieceSvg type="p" color="b" />
                  </span>
                  <span>Burgundy (2)</span>
                </button>
              </div>
              <label className="block pt-1">
                <span className="sr-only">Nama Pemain</span>
                <input
                  type="text"
                  maxLength={20}
                  value={player1Name}
                  onChange={(e) => setPlayer1Name(e.target.value)}
                  placeholder="Nama Pemain (misal: Aflan)"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-obsidian/80 border border-champagne/28 text-sm text-ivory placeholder:text-taupe/55 focus:outline-none focus:border-champagne"
                />
              </label>
            </div>
          </div>
        ) : (
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase text-champagne">
                <span className="size-4">
                  <ChessPieceSvg type="k" color="w" />
                </span>
                Pemain Putih (Champagne)
              </span>
              <input
                type="text"
                maxLength={20}
                value={player1Name}
                onChange={(e) => setPlayer1Name(e.target.value)}
                placeholder="Aflan"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-obsidian/80 border border-champagne/28 text-sm text-ivory placeholder:text-taupe/55 focus:outline-none focus:border-champagne"
              />
            </label>
            <label className="space-y-1.5">
              <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase text-champagne">
                <span className="size-4">
                  <ChessPieceSvg type="k" color="b" />
                </span>
                Pemain Gelap (Burgundy)
              </span>
              <input
                type="text"
                maxLength={20}
                value={player2Name}
                onChange={(e) => setPlayer2Name(e.target.value)}
                placeholder="Ata"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-obsidian/80 border border-[#962834]/60 text-sm text-ivory placeholder:text-taupe/55 focus:outline-none focus:border-champagne"
              />
            </label>
          </div>
        )}

        <div className="relative z-10 pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-champagne/15">
          <p className="font-sans text-xs text-taupe leading-relaxed">
            Mendukung aturan resmi lengkap: Castling (Rokade), En Passant, Pawn Promotion, Check/Checkmate, dan Stalemate.
          </p>
          <button
            type="submit"
            data-cursor="play"
            className="inline-flex items-center gap-2.5 min-h-[46px] px-6 py-3 rounded-full bg-champagne text-obsidian font-mono text-xs tracking-[0.18em] uppercase font-medium hover:bg-ivory active:scale-[0.98] transition-all cursor-pointer"
          >
            <Play className="size-3.5 fill-current" aria-hidden="true" />
            <span>Mulai Pertandingan</span>
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      {/* Live Series Scoreboard & Action Strip */}
      <div className="glass-prism-card rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative z-10 flex flex-wrap items-center gap-3 sm:gap-5">
          <div className="flex items-center gap-2.5">
            <span className="inline-block size-2.5 rounded-full bg-[#DFC8A6] border border-obsidian" />
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-ivory">
              {p1Display}
            </span>
            <span className="font-serif text-xl text-champagne tabular-nums">
              {score.p1Wins}
            </span>
          </div>
          <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-taupe tabular-nums">
            Seri {score.draws}
          </span>
          <div className="flex items-center gap-2.5">
            <span className="inline-block size-2.5 rounded-full bg-[#962834] border border-champagne/50" />
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-ivory">
              {p2Display}
            </span>
            <span className="font-serif text-xl text-champagne tabular-nums">
              {score.p2Wins}
            </span>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={
              aiThinking ||
              resignedWinner !== null ||
              Boolean(pendingPromotionMoves) ||
              (mode === 'ai'
                ? historyStates.length <= (currentState.turn === humanSide ? 2 : 1)
                : historyStates.length <= 1)
            }
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-full border border-champagne/25 text-champagne font-mono text-[10px] tracking-[0.15em] uppercase hover:border-champagne hover:text-ivory disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <Undo2 className="size-3.5" aria-hidden="true" />
            <span>Undo</span>
          </button>

          {!isGameOver && (
            <button
              type="button"
              onClick={() => setResignedWinner(oppositeColor(currentState.turn))}
              disabled={aiThinking}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#962834]/60 text-ivory/90 font-mono text-[10px] tracking-[0.15em] uppercase hover:bg-[#7A2029] hover:border-champagne/40 disabled:opacity-35 cursor-pointer transition-colors"
            >
              <Flag className="size-3.5" aria-hidden="true" />
              <span>Menyerah</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => resetBoardForMatch()}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-full border border-champagne/25 text-champagne font-mono text-[10px] tracking-[0.15em] uppercase hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Tanding Ulang</span>
          </button>

          <button
            type="button"
            onClick={() => {
              clearAITimer();
              setPhase('setup');
            }}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-full bg-espresso border border-champagne/30 text-ivory font-mono text-[10px] tracking-[0.15em] uppercase hover:border-champagne cursor-pointer transition-colors"
          >
            <Settings2 className="size-3.5" aria-hidden="true" />
            <span>Setup / Mode</span>
          </button>
        </div>
      </div>

      {/* Main Board + Telemetry Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Chess Board Frame */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full max-w-[540px] space-y-3">
            {/* Turn & Check Telemetry Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] uppercase">
                <span
                  aria-hidden="true"
                  className={`size-2 rounded-full ${
                    currentState.turn === 'w'
                      ? 'bg-[#DFC8A6] shadow-[0_0_8px_rgba(223,200,166,0.75)]'
                      : 'bg-[#962834] shadow-[0_0_8px_rgba(150,40,52,0.85)]'
                  }`}
                />
                <span className="text-ivory">
                  {aiThinking
                    ? 'AI sedang menganalisis langkah...'
                    : `Giliran: ${turnLabel}`}
                </span>
              </div>

              {currentState.status === 'check' && !isGameOver && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#7A2029] border border-champagne/40 font-mono text-[10px] tracking-[0.18em] uppercase text-ivory">
                  CHECK!
                </span>
              )}
            </div>

            {/* 8x8 Board */}
            <div className="glass-prism-card relative rounded-2xl p-2.5 sm:p-4 select-none">
              <div className="relative z-10 grid grid-cols-8 aspect-square w-full overflow-hidden rounded-xl border border-champagne/30 shadow-[0_20px_50px_rgba(8,5,4,0.6)]">
                {renderedRows.map((r) =>
                  renderedCols.map((c) => {
                    const isLightSq = (r + c) % 2 === 0;
                    const piece = currentState.board[r][c];
                    const isSelected =
                      selectedSquare?.r === r && selectedSquare?.c === c;
                    const isLastFrom =
                      currentState.lastMove?.from.r === r &&
                      currentState.lastMove?.from.c === c;
                    const isLastTo =
                      currentState.lastMove?.to.r === r &&
                      currentState.lastMove?.to.c === c;
                    const isCheckedKing =
                      checkedKingSquare?.r === r && checkedKingSquare?.c === c;
                    const isLegalTarget = legalMovesForSelected.some(
                      (m) => m.to.r === r && m.to.c === c,
                    );
                    const rankLabel = c === renderedCols[0] ? String(8 - r) : null;
                    const fileLabel = r === renderedRows[7] ? FILES_LABEL[c] : null;

                    return (
                      <button
                        key={`${r}-${c}`}
                        type="button"
                        onClick={() => handleSquareClick(r, c)}
                        data-cursor={piece || isLegalTarget ? 'play' : undefined}
                        aria-label={`Petak ${coordToAlgebraic(r, c)}${
                          piece
                            ? ` berisi ${piece.color === 'w' ? 'putih' : 'burgundy'} ${piece.type}`
                            : ''
                        }`}
                        className={`relative flex items-center justify-center p-1 sm:p-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-champagne ${
                          isLightSq ? 'bg-[#E8DDCB]' : 'bg-[#463125]'
                        } ${
                          isLastFrom || isLastTo
                            ? 'after:pointer-events-none after:absolute after:inset-0 after:bg-[#B98D61]/30'
                            : ''
                        } ${
                          isSelected
                            ? 'ring-2 ring-inset ring-[#DFC8A6] brightness-105'
                            : ''
                        } ${
                          isCheckedKing
                            ? 'bg-radial from-[#962834] via-[#7A2029]/85 to-transparent'
                            : ''
                        } ${
                          (piece && piece.color === currentState.turn && !isGameOver) ||
                          isLegalTarget
                            ? 'cursor-pointer'
                            : 'cursor-default'
                        }`}
                      >
                        {rankLabel && (
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute top-0.5 left-1 font-mono text-[8px] sm:text-[9px] leading-none opacity-65 ${
                              isLightSq ? 'text-[#33241C]' : 'text-[#DFC8A6]'
                            }`}
                          >
                            {rankLabel}
                          </span>
                        )}
                        {fileLabel && (
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute bottom-0.5 right-1 font-mono text-[8px] sm:text-[9px] leading-none opacity-65 ${
                              isLightSq ? 'text-[#33241C]' : 'text-[#DFC8A6]'
                            }`}
                          >
                            {fileLabel}
                          </span>
                        )}

                        {piece && (
                          <motion.div
                            key={`${piece.color}-${piece.type}-${r}-${c}`}
                            initial={
                              prefersReducedMotion || !isLastTo
                                ? false
                                : { scale: 0.86, opacity: 0.75 }
                            }
                            animate={{ scale: isSelected ? 1.08 : 1, opacity: 1 }}
                            transition={{ duration: 0.18, ease: EASE_LUXURY }}
                            className="relative z-10 w-[86%] h-[86%] drop-shadow-[0_3px_6px_rgba(12,8,6,0.35)]"
                          >
                            <ChessPieceSvg type={piece.type} color={piece.color} />
                          </motion.div>
                        )}

                        {isLegalTarget && (
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute z-20 rounded-full ${
                              piece
                                ? 'inset-1 border-2 border-[#7A2029]/85 shadow-[0_0_8px_rgba(150,40,52,0.45)]'
                                : 'size-2.5 sm:size-3 bg-[#7A2029]/65 border border-[#DFC8A6]/70'
                            }`}
                          />
                        )}
                      </button>
                    );
                  }),
                )}
              </div>

              {/* Pawn Promotion Modal Overlay */}
              {pendingPromotionMoves && (
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Pilih bidak promosi pion"
                  className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-[#1C1410]/86 p-4"
                >
                  <div className="rounded-2xl border border-champagne/40 bg-espresso p-5 text-center space-y-4 max-w-xs w-full shadow-2xl">
                    <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-champagne">
                      PAWN PROMOTION
                    </p>
                    <p className="font-serif text-xl text-ivory">
                      Pilih transformasi bidak:
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {PROMOTION_ORDER.map((promoType) => {
                        const moveOption = pendingPromotionMoves.find(
                          (m) => m.promotion === promoType,
                        );
                        if (!moveOption) return null;
                        return (
                          <button
                            key={promoType}
                            type="button"
                            onClick={() => commitMove(moveOption)}
                            aria-label={`Promosi ke ${PROMOTION_NAMES[promoType]}`}
                            className="min-h-[56px] p-2 rounded-xl border border-champagne/30 bg-obsidian/70 hover:border-champagne hover:bg-champagne/15 flex flex-col items-center gap-1 cursor-pointer transition-colors"
                          >
                            <span className="size-8">
                              <ChessPieceSvg
                                type={promoType}
                                color={currentState.turn}
                              />
                            </span>
                            <span className="font-mono text-[9px] uppercase text-champagne">
                              {promoType.toUpperCase()}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* End-of-Match Result Overlay */}
              {isGameOver && (
                <div
                  role="status"
                  className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-[#1A120F]/84 p-5"
                >
                  <div className="rounded-2xl border border-champagne/45 bg-obsidian/95 p-6 sm:p-7 text-center space-y-4 max-w-sm w-full shadow-2xl">
                    <div className="mx-auto size-11 rounded-full bg-[#7A2029]/80 border border-champagne/45 flex items-center justify-center text-champagne">
                      <Trophy className="size-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-champagne">
                        {resignedWinner
                          ? 'MATCH CONCEDED'
                          : currentState.status === 'checkmate'
                            ? 'CHECKMATE'
                            : 'SERI / DRAW'}
                      </p>
                      <h4 className="font-serif text-2xl sm:text-3xl font-light text-ivory">
                        {effectiveWinner
                          ? `${
                              effectiveWinner === 'w' ? whiteOwnerName : blackOwnerName
                            } Menang`
                          : 'Pertandingan Seri'}
                      </h4>
                      <p className="font-sans text-xs text-taupe">
                        {resignedWinner
                          ? 'Salah satu pihak menyatakan menyerah.'
                          : currentState.status === 'stalemate'
                            ? 'Tidak ada langkah legal tersisa tanpa status skak.'
                            : currentState.status === 'draw_insufficient'
                              ? 'Materi tidak mencukupi untuk skakmat.'
                              : 'Raja lawan tidak memiliki petak pelarian yang aman.'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => resetBoardForMatch()}
                        className="min-h-[44px] px-5 py-2.5 rounded-full bg-champagne text-obsidian font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-ivory cursor-pointer transition-colors"
                      >
                        Tanding Ulang
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          resetBoardForMatch(
                            mode === 'ai' ? oppositeColor(humanSide) : undefined,
                          )
                        }
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-champagne/35 text-champagne font-mono text-[11px] tracking-[0.15em] uppercase hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
                      >
                        <ArrowLeftRight className="size-3.5" aria-hidden="true" />
                        <span>Tukar Sisi</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Telemetry Side Panel: Captured Pieces & Move Log */}
        <aside className="lg:col-span-5 glass-prism-card rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="relative z-10 flex items-center justify-between pb-3 border-b border-champagne/15">
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-champagne">
              MATCH TELEMETRY
            </span>
            <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-taupe tabular-nums">
              {currentState.moveHistory.length} PLY · BABAK {currentState.fullMoveNumber}
            </span>
          </div>

          {/* Captured Pieces & Material Edge */}
          <div className="relative z-10 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-champagne">
                Dimakan {whiteOwnerName}
              </span>
              {materialBalance.whiteAdvantage > 0 && (
                <span className="font-mono text-[10px] text-champagne tabular-nums">
                  +{materialBalance.whiteAdvantage}
                </span>
              )}
            </div>
            <div className="min-h-[30px] flex flex-wrap items-center gap-1 rounded-xl bg-obsidian/55 border border-champagne/12 px-2.5 py-1.5">
              {currentState.capturedByWhite.length === 0 ? (
                <span className="font-mono text-[10px] text-taupe/60">—</span>
              ) : (
                sortCapturedPieces(currentState.capturedByWhite).map((cap, i) => (
                  <span key={`cw-${cap.type}-${i}`} className="size-5">
                    <ChessPieceSvg type={cap.type} color={cap.color} />
                  </span>
                ))
              )}
            </div>

            <div className="flex items-center justify-between gap-2 text-xs pt-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-ivory/85">
                Dimakan {blackOwnerName}
              </span>
              {materialBalance.whiteAdvantage < 0 && (
                <span className="font-mono text-[10px] text-[#DFC8A6] tabular-nums">
                  +{Math.abs(materialBalance.whiteAdvantage)}
                </span>
              )}
            </div>
            <div className="min-h-[30px] flex flex-wrap items-center gap-1 rounded-xl bg-obsidian/55 border border-champagne/12 px-2.5 py-1.5">
              {currentState.capturedByBlack.length === 0 ? (
                <span className="font-mono text-[10px] text-taupe/60">—</span>
              ) : (
                sortCapturedPieces(currentState.capturedByBlack).map((cap, i) => (
                  <span key={`cb-${cap.type}-${i}`} className="size-5">
                    <ChessPieceSvg type={cap.type} color={cap.color} />
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Algebraic Notation Log */}
          <div className="relative z-10 space-y-2">
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-taupe">
              RIWAYAT LANGKAH
            </p>
            <div
              data-lenis-prevent
              className="h-44 sm:h-56 overflow-y-auto overscroll-contain rounded-xl border border-champagne/15 bg-obsidian/65 p-3 font-mono text-xs tabular-nums space-y-1"
            >
              {movePairs.length === 0 ? (
                <p className="text-taupe/70 text-[11px]">
                  Sentuh bidak Putih pada papan untuk memulai pembukaan.
                </p>
              ) : (
                movePairs.map((pair) => (
                  <div
                    key={pair.moveNum}
                    className="grid grid-cols-[2.2rem_1fr_1fr] gap-2 py-0.5 border-b border-champagne/8 last:border-b-0"
                  >
                    <span className="text-bronze">{pair.moveNum}.</span>
                    <span className="text-champagne">{pair.white}</span>
                    <span className="text-ivory/85">{pair.black ?? ''}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
