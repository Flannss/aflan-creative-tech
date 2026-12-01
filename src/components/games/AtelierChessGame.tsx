import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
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
  Volume2,
  VolumeX,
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
  type PieceType,
  type PromotionType,
  type SquareCoord,
} from '@/lib/games/chessEngine';
import { playChessSound } from '@/lib/games/chessSound';
import { EASE_LUXURY } from '@/utils/motion';

type ChessPlayMode = 'ai' | 'pvp';
type MatchPhase = 'setup' | 'playing';

interface SeriesScore {
  p1Wins: number;
  draws: number;
  p2Wins: number;
}

interface CaptureGhost {
  piece: ChessPiece;
  r: number;
  c: number;
  key: number;
}

const FILES_LABEL = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const PROMOTION_ORDER: readonly PromotionType[] = ['q', 'r', 'b', 'n'];
const PROMOTION_NAMES: Record<PromotionType, string> = {
  q: 'Queen',
  r: 'Rook',
  b: 'Bishop',
  n: 'Knight',
};

const PIECE_SORT_WEIGHT: Record<PieceType, number> = {
  q: 5,
  r: 4,
  b: 3,
  n: 2,
  p: 1,
  k: 0,
};

const PIECE_GLIDE_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 30,
  mass: 0.85,
};

const PREVIEW_BOARD_PIECES: Array<Array<{ type: PieceType; color: PieceColor } | null>> = [
  [{ type: 'r', color: 'b' }, null, { type: 'k', color: 'b' }, null],
  [null, { type: 'q', color: 'b' }, { type: 'p', color: 'b' }, null],
  [null, { type: 'n', color: 'w' }, null, { type: 'p', color: 'w' }],
  [null, { type: 'q', color: 'w' }, { type: 'k', color: 'w' }, null],
];

function sortCapturedPieces(list: ChessPiece[]): ChessPiece[] {
  return [...list].sort((a, b) => PIECE_SORT_WEIGHT[b.type] - PIECE_SORT_WEIGHT[a.type]);
}

function resolveSoundForState(nextState: ChessState): 'move' | 'capture' | 'castle' | 'check' | 'gameover' {
  if (
    nextState.status === 'checkmate' ||
    nextState.status === 'stalemate' ||
    nextState.status === 'draw_insufficient'
  ) {
    return 'gameover';
  }
  if (nextState.status === 'check') return 'check';
  if (nextState.lastMove?.isCastling) return 'castle';
  if (nextState.lastMove?.captured) return 'capture';
  return 'move';
}

interface PlayerBarProps {
  color: PieceColor;
  name: string;
  isActiveTurn: boolean;
  isAiThinking: boolean;
  isInCheck: boolean;
  isGameOver: boolean;
  isHumanTurn: boolean;
  capturedPieces: ChessPiece[];
  materialAdvantage: number;
  seriesWins: number;
}

const PlayerBar: React.FC<PlayerBarProps> = ({
  color,
  name,
  isActiveTurn,
  isAiThinking,
  isInCheck,
  isGameOver,
  isHumanTurn,
  capturedPieces,
  materialAdvantage,
  seriesWins,
}) => {
  const isChampagne = color === 'w';
  const sortedCaps = useMemo(() => sortCapturedPieces(capturedPieces), [capturedPieces]);

  let statusText = 'Menunggu';
  let statusTone = 'border-champagne/18 bg-obsidian/55 text-taupe/75';

  if (isGameOver) {
    statusText = 'Selesai';
  } else if (isInCheck) {
    statusText = 'SKAK!';
    statusTone = 'border-champagne/45 bg-[#7A2029] text-ivory';
  } else if (isActiveTurn) {
    if (isAiThinking) {
      statusText = 'AI Berpikir...';
      statusTone = 'border-champagne/45 bg-champagne/15 text-champagne';
    } else {
      statusText = isHumanTurn ? 'Giliran Anda' : 'Giliran Jalan';
      statusTone = 'border-champagne/45 bg-champagne text-obsidian font-medium';
    }
  }

  return (
    <div
      className={`w-full rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors duration-200 ${
        isActiveTurn && !isGameOver
          ? 'bg-espresso/95 border-champagne/42 shadow-[0_10px_24px_rgba(10,7,5,0.35)]'
          : 'bg-obsidian/70 border-champagne/16'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          aria-hidden="true"
          className={`size-2.5 shrink-0 rounded-full transition-all duration-200 ${
            isChampagne ? 'bg-[#DFC8A6]' : 'bg-[#9E2A37] border border-champagne/45'
          } ${
            isActiveTurn && !isGameOver
              ? isChampagne
                ? 'shadow-[0_0_10px_rgba(223,200,166,0.85)] scale-110'
                : 'shadow-[0_0_10px_rgba(158,42,55,0.9)] scale-110'
              : 'opacity-50'
          }`}
        />
        <span className="size-6 shrink-0" aria-hidden="true">
          <ChessPieceSvg type="k" color={color} />
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-serif text-sm sm:text-base text-ivory truncate">
              {name}
            </span>
            <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-champagne/75 tabular-nums shrink-0">
              [{seriesWins}]
            </span>
          </div>

          <div className="flex items-center gap-1 min-h-[18px] mt-0.5 flex-wrap">
            {sortedCaps.length === 0 ? (
              <span className="font-mono text-[9px] tracking-[0.12em] uppercase text-taupe/55">
                Belum ada bidak termakan
              </span>
            ) : (
              <>
                <div className="flex items-center -space-x-1">
                  {sortedCaps.map((cap) => (
                    <span key={cap.id} className="size-4 inline-block">
                      <ChessPieceSvg type={cap.type} color={cap.color} />
                    </span>
                  ))}
                </div>
                {materialAdvantage > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded bg-champagne/15 font-mono text-[9px] text-champagne tabular-nums">
                    +{materialAdvantage}
                  </span>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <span
        className={`px-2.5 py-1 rounded-full border font-mono text-[9px] sm:text-[10px] tracking-[0.15em] uppercase shrink-0 ${statusTone}`}
      >
        {statusText}
      </span>
    </div>
  );
};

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
  const [matchKey, setMatchKey] = useState<number>(1);
  const [boardFlipped, setBoardFlipped] = useState<boolean>(false);
  const [soundMuted, setSoundMuted] = useState<boolean>(false);
  const [captureGhost, setCaptureGhost] = useState<CaptureGhost | null>(null);

  const [selectedSquare, setSelectedSquare] = useState<SquareCoord | null>(null);
  const [pendingPromotionMoves, setPendingPromotionMoves] = useState<ChessMove[] | null>(
    null,
  );
  const [resignedWinner, setResignedWinner] = useState<PieceColor | null>(null);
  const [aiThinking, setAiThinking] = useState(false);

  const scoredMatchIdRef = useRef<number>(0);
  const matchIdRef = useRef<number>(1);
  const aiTimerRef = useRef<number | null>(null);
  const captureTimerRef = useRef<number | null>(null);
  const moveLogRef = useRef<HTMLDivElement | null>(null);
  const soundMutedRef = useRef<boolean>(soundMuted);

  useEffect(() => {
    soundMutedRef.current = soundMuted;
  }, [soundMuted]);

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

  const whiteSeriesWins =
    mode === 'ai' ? (humanSide === 'w' ? score.p1Wins : score.p2Wins) : score.p1Wins;
  const blackSeriesWins =
    mode === 'ai' ? (humanSide === 'b' ? score.p1Wins : score.p2Wins) : score.p2Wins;

  const isGameOver =
    resignedWinner !== null ||
    currentState.status === 'checkmate' ||
    currentState.status === 'stalemate' ||
    currentState.status === 'draw_insufficient';

  const effectiveWinner: PieceColor | null = resignedWinner ?? currentState.winner;

  const triggerCaptureGhost = useCallback(
    (move: ChessMove) => {
      if (!move.captured) return;
      const capSq = move.capturedSquare ?? move.to;
      if (captureTimerRef.current !== null) {
        window.clearTimeout(captureTimerRef.current);
      }
      setCaptureGhost({
        piece: move.captured,
        r: capSq.r,
        c: capSq.c,
        key: Date.now() + Math.random(),
      });
      captureTimerRef.current = window.setTimeout(() => {
        setCaptureGhost(null);
        captureTimerRef.current = null;
      }, prefersReducedMotion ? 80 : 250);
    },
    [prefersReducedMotion],
  );

  // Clean up capture ghost timer on unmount
  useEffect(() => {
    return () => {
      if (captureTimerRef.current !== null) {
        window.clearTimeout(captureTimerRef.current);
      }
    };
  }, []);

  // Scroll algebraic notation log to latest move cleanly inside container
  useEffect(() => {
    const el = moveLogRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [currentState.moveHistory.length]);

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

  // Execute AI turn after human piece completes its glide transition
  useEffect(() => {
    if (phase !== 'playing' || mode !== 'ai' || isGameOver) return;
    if (currentState.turn !== aiSide) return;

    setAiThinking(true);
    const delayMs = prefersReducedMotion ? 160 : aiDifficulty === 'hard' ? 320 : 290;

    aiTimerRef.current = window.setTimeout(() => {
      const chosen = chooseChessAIMove(currentState, aiDifficulty);
      if (chosen) {
        triggerCaptureGhost(chosen);
        const nextState = makeChessMove(currentState, chosen);
        setHistoryStates((prev) => [...prev, nextState]);
        setSelectedSquare(null);
        setPendingPromotionMoves(null);
        playChessSound(resolveSoundForState(nextState), soundMutedRef.current);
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
  }, [
    aiDifficulty,
    aiSide,
    currentState,
    isGameOver,
    mode,
    phase,
    prefersReducedMotion,
    triggerCaptureGhost,
  ]);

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
    if (captureTimerRef.current !== null) {
      window.clearTimeout(captureTimerRef.current);
      captureTimerRef.current = null;
    }
    const targetSide = nextHumanSide ?? humanSide;
    matchIdRef.current += 1;
    setMatchKey((k) => k + 1);
    if (nextHumanSide) setHumanSide(nextHumanSide);
    setBoardFlipped(mode === 'ai' && targetSide === 'b');
    setHistoryStates([createInitialChessState()]);
    setSelectedSquare(null);
    setPendingPromotionMoves(null);
    setResignedWinner(null);
    setCaptureGhost(null);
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
    triggerCaptureGhost(move);
    const nextState = makeChessMove(currentState, move);
    setHistoryStates((prev) => [...prev, nextState]);
    setSelectedSquare(null);
    setPendingPromotionMoves(null);
    playChessSound(resolveSoundForState(nextState), soundMuted);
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
      const stepsToPop = currentState.turn === humanSide ? 2 : 1;
      if (historyStates.length <= stepsToPop) return;
      setHistoryStates((prev) => prev.slice(0, prev.length - stepsToPop));
    } else {
      if (historyStates.length <= 1) return;
      setHistoryStates((prev) => prev.slice(0, prev.length - 1));
    }
    setCaptureGhost(null);
    setSelectedSquare(null);
  };

  const handleResign = () => {
    if (aiThinking || isGameOver) return;
    const winner = oppositeColor(currentState.turn);
    setResignedWinner(winner);
    playChessSound('gameover', soundMuted);
  };

  const renderedRows = boardFlipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const renderedCols = boardFlipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  const topColor: PieceColor = boardFlipped ? 'w' : 'b';
  const bottomColor: PieceColor = boardFlipped ? 'b' : 'w';

  const getPlayerProps = (sideColor: PieceColor): PlayerBarProps => {
    const isWhite = sideColor === 'w';
    const isActiveTurn = currentState.turn === sideColor;
    const isAiPlayer = mode === 'ai' && sideColor === aiSide;
    const capturedPieces = isWhite
      ? currentState.capturedByWhite
      : currentState.capturedByBlack;
    const advantage = isWhite
      ? materialBalance.whiteAdvantage > 0
        ? materialBalance.whiteAdvantage
        : 0
      : materialBalance.whiteAdvantage < 0
        ? Math.abs(materialBalance.whiteAdvantage)
        : 0;

    return {
      color: sideColor,
      name: isWhite ? whiteOwnerName : blackOwnerName,
      isActiveTurn,
      isAiThinking: isAiPlayer && aiThinking,
      isInCheck:
        isActiveTurn &&
        (currentState.status === 'check' || currentState.status === 'checkmate'),
      isGameOver,
      isHumanTurn: mode === 'ai' ? sideColor === humanSide : isActiveTurn,
      capturedPieces,
      materialAdvantage: advantage,
      seriesWins: isWhite ? whiteSeriesWins : blackSeriesWins,
    };
  };

  if (phase === 'setup') {
    return (
      <form
        onSubmit={handleStartMatch}
        className="max-w-4xl mx-auto glass-prism-card rounded-2xl p-5 sm:p-7 lg:p-8"
      >
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] gap-6 lg:gap-8 items-start">
          {/* Column 1 Top: Mini Sculpted Preview & Active Match Summary */}
          <div className="space-y-4 md:col-start-1 md:row-start-1">
            <div className="space-y-1">
              <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-champagne">
                ATELIER CHESS · MATCH SETUP
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-light text-ivory">
                Konfigurasi Pertandingan
              </h3>
            </div>

            {/* 4x4 Sculpted Miniature Preview */}
            <div className="rounded-xl border border-champagne/25 bg-[#18110D]/90 p-3 shadow-[0_14px_32px_rgba(8,5,4,0.45)] max-w-[240px]">
              <div className="grid grid-cols-4 aspect-square w-full overflow-hidden rounded-lg border border-champagne/25">
                {PREVIEW_BOARD_PIECES.map((row, r) =>
                  row.map((cell, c) => {
                    const isLight = (r + c) % 2 === 0;
                    return (
                      <div
                        key={`prev-${r}-${c}`}
                        className={`flex items-center justify-center p-1 ${
                          isLight ? 'bg-[#EADFCB]' : 'bg-[#261B16]'
                        }`}
                      >
                        {cell && (
                          <ChessPieceSvg
                            type={cell.type}
                            color={cell.color}
                            className="w-[84%] h-[84%]"
                          />
                        )}
                      </div>
                    );
                  }),
                )}
              </div>
              <div className="mt-2.5 flex items-center justify-between font-mono text-[9px] tracking-[0.16em] uppercase text-champagne/80">
                <span>Champagne Ivory</span>
                <span className="text-taupe">×</span>
                <span>Burgundy</span>
              </div>
            </div>

            {/* Live Configuration Summary */}
            <div className="rounded-xl border border-champagne/16 bg-obsidian/55 px-3.5 py-2.5 space-y-1 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-taupe">
                  Format
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-champagne">
                  {mode === 'ai' ? `Solo vs AI (${aiDifficulty})` : 'Duel Lokal 2P'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-taupe">
                  Pertandingan
                </span>
                <span className="font-sans text-xs text-ivory truncate">
                  {whiteOwnerName} vs {blackOwnerName}
                </span>
              </div>
            </div>
          </div>

          {/* Column 2: Structured Controls */}
          <div className="space-y-5 md:col-start-2 md:row-start-1 md:row-span-2">
            {/* Mode Switcher */}
            <div className="space-y-2">
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-taupe">
                01 · MODE PERMAINAN
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSwitchMode('ai')}
                  aria-pressed={mode === 'ai'}
                  className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                    mode === 'ai'
                      ? 'bg-espresso/95 border-champagne text-ivory shadow-[0_8px_20px_rgba(10,7,5,0.3)]'
                      : 'bg-obsidian/55 border-champagne/18 text-ivory/75 hover:border-champagne/45'
                  }`}
                >
                  <Cpu
                    className={`size-4 shrink-0 ${
                      mode === 'ai' ? 'text-champagne' : 'text-brass'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block font-mono text-[11px] tracking-[0.14em] uppercase font-medium">
                      VS AI (Solo)
                    </span>
                    <span className="block font-sans text-[11px] text-taupe">
                      Engine Taktis
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleSwitchMode('pvp')}
                  aria-pressed={mode === 'pvp'}
                  className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                    mode === 'pvp'
                      ? 'bg-espresso/95 border-[#9E2A37] text-ivory shadow-[0_8px_20px_rgba(10,7,5,0.3)]'
                      : 'bg-obsidian/55 border-champagne/18 text-ivory/75 hover:border-champagne/45'
                  }`}
                >
                  <Users
                    className={`size-4 shrink-0 ${
                      mode === 'pvp' ? 'text-champagne' : 'text-brass'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block font-mono text-[11px] tracking-[0.14em] uppercase font-medium">
                      Duel 2 Pemain
                    </span>
                    <span className="block font-sans text-[11px] text-taupe">
                      Satu Layar
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {mode === 'ai' ? (
              <>
                {/* Difficulty */}
                <div className="space-y-2">
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-taupe">
                    02 · KESULITAN AI &amp; SISI BIDAK
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['normal', 'hard'] as const).map((level) => {
                      const active = aiDifficulty === level;
                      return (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setAiDifficulty(level)}
                          aria-pressed={active}
                          className={`min-h-[44px] px-3 py-2 rounded-xl border font-mono text-[11px] tracking-[0.15em] uppercase transition-colors cursor-pointer ${
                            active
                              ? level === 'hard'
                                ? 'bg-[#7A2029] border-champagne/55 text-ivory font-medium'
                                : 'bg-champagne border-champagne text-obsidian font-medium'
                              : 'bg-obsidian/55 border-champagne/20 text-champagne hover:border-champagne/50'
                          }`}
                        >
                          {level === 'hard' ? 'Hard · Taktis' : 'Normal · Seimbang'}
                        </button>
                      );
                    })}
                  </div>
                  <p className="font-sans text-xs text-taupe/90">
                    {aiDifficulty === 'hard'
                      ? 'Hard: Pencarian Alpha-Beta lebih dalam dengan prioritas kontrol posisi & taktik.'
                      : 'Normal: Tempo bermain alami dengan variasi pembukaan untuk sesi kasual.'}
                  </p>

                  {/* Side Selection */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setHumanSide('w')}
                      aria-pressed={humanSide === 'w'}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border font-mono text-[10px] tracking-[0.12em] uppercase flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                        humanSide === 'w'
                          ? 'bg-champagne border-champagne text-obsidian font-medium'
                          : 'bg-obsidian/55 border-champagne/20 text-champagne hover:border-champagne/50'
                      }`}
                    >
                      <span className="size-4">
                        <ChessPieceSvg type="k" color="w" />
                      </span>
                      <span>Champagne (Jalan 1)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setHumanSide('b')}
                      aria-pressed={humanSide === 'b'}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border font-mono text-[10px] tracking-[0.12em] uppercase flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                        humanSide === 'b'
                          ? 'bg-[#7A2029] border-champagne/55 text-ivory font-medium'
                          : 'bg-obsidian/55 border-champagne/20 text-champagne hover:border-champagne/50'
                      }`}
                    >
                      <span className="size-4">
                        <ChessPieceSvg type="k" color="b" />
                      </span>
                      <span>Burgundy (Jalan 2)</span>
                    </button>
                  </div>
                </div>

                {/* Player Name */}
                <div className="space-y-2">
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-taupe">
                    03 · IDENTITAS PEMAIN
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <label className="block">
                      <span className="sr-only">Nama Pemain</span>
                      <input
                        type="text"
                        maxLength={20}
                        value={player1Name}
                        onChange={(e) => setPlayer1Name(e.target.value)}
                        placeholder="Aflan"
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-obsidian/80 border border-champagne/25 text-sm text-ivory placeholder:text-taupe/55 focus:outline-none focus:border-champagne"
                      />
                    </label>
                    <div className="min-h-[44px] px-3.5 py-2 rounded-xl bg-obsidian/45 border border-champagne/14 flex items-center justify-between text-xs text-taupe">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em]">
                        Lawan
                      </span>
                      <span className="font-sans text-ivory/90">AMDZ AI</span>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-taupe">
                  02 · NAMA KEDUA PEMAIN
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1.5">
                    <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-champagne">
                      <span className="size-4">
                        <ChessPieceSvg type="k" color="w" />
                      </span>
                      Champagne (Jalan 1)
                    </span>
                    <input
                      type="text"
                      maxLength={20}
                      value={player1Name}
                      onChange={(e) => setPlayer1Name(e.target.value)}
                      placeholder="Aflan"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-obsidian/80 border border-champagne/25 text-sm text-ivory placeholder:text-taupe/55 focus:outline-none focus:border-champagne"
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-champagne">
                      <span className="size-4">
                        <ChessPieceSvg type="k" color="b" />
                      </span>
                      Burgundy (Jalan 2)
                    </span>
                    <input
                      type="text"
                      maxLength={20}
                      value={player2Name}
                      onChange={(e) => setPlayer2Name(e.target.value)}
                      placeholder="Ata"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-obsidian/80 border border-[#9E2A37]/55 text-sm text-ivory placeholder:text-taupe/55 focus:outline-none focus:border-champagne"
                    />
                  </label>
                </div>
                <p className="font-sans text-xs text-taupe leading-relaxed">
                  Gunakan tombol Putar Papan di dalam arena untuk membalik perspektif antar giliran secara instan.
                </p>
              </div>
            )}
          </div>

          {/* Column 1 Bottom: Proportional Primary CTA */}
          <div className="md:col-start-1 md:row-start-2 md:self-end pt-1 flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-start justify-between gap-3">
            <button
              type="submit"
              data-cursor="play"
              className="inline-flex items-center justify-center gap-2.5 min-h-[44px] px-6 py-2.5 rounded-full bg-champagne text-obsidian font-mono text-xs tracking-[0.16em] uppercase font-medium hover:bg-ivory active:scale-[0.98] transition-all cursor-pointer shadow-[0_10px_24px_rgba(10,7,5,0.35)]"
            >
              <Play className="size-3.5 fill-current" aria-hidden="true" />
              <span>Mulai Pertandingan</span>
            </button>
            <p className="font-sans text-[11px] text-taupe/85 leading-relaxed">
              Aturan FIDE penuh: Castling, En Passant, Promotion &amp; Stalemate.
            </p>
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,380px)] gap-6 lg:gap-8 items-start">
      {/* Left Column: Pinned Tournament Board + Top/Bottom Player Bars */}
      <div className="w-full max-w-[min(86vw,560px)] lg:max-w-[580px] mx-auto space-y-2.5">
        {/* Top Opponent Player Bar */}
        <PlayerBar {...getPlayerProps(topColor)} />

        {/* Architectural Chamfered Chess Board Frame */}
        <div className="glass-prism-card relative rounded-2xl p-2 sm:p-3.5 select-none">
          <div className="relative z-10 rounded-xl border border-champagne/28 bg-[#18110D]/95 p-2 sm:p-3 shadow-[0_22px_52px_rgba(8,5,4,0.62)]">
            <div className="grid grid-cols-[18px_minmax(0,1fr)] gap-1.5 sm:gap-2 items-stretch">
              {/* Exterior Rank Rail (1-8) */}
              <div
                aria-hidden="true"
                className="grid grid-rows-8 py-0.5 select-none"
              >
                {renderedRows.map((r) => (
                  <span
                    key={`rank-${r}`}
                    className="flex items-center justify-center font-mono text-[9px] sm:text-[10px] tracking-wider text-champagne/65"
                  >
                    {8 - r}
                  </span>
                ))}
              </div>

              {/* 8x8 Playable Board Grid (overflow-visible so pieces glide freely across squares) */}
              <LayoutGroup id={`atelier-chess-${matchKey}`}>
                <div className="grid grid-cols-8 aspect-square w-full rounded-lg border border-champagne/30 shadow-[0_10px_28px_rgba(0,0,0,0.45)] overflow-visible">
                  {renderedRows.map((r, rIdx) =>
                    renderedCols.map((c, cIdx) => {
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
                      const matchingLegalMove = legalMovesForSelected.find(
                        (m) => m.to.r === r && m.to.c === c,
                      );
                      const isLegalTarget = Boolean(matchingLegalMove);
                      const isLegalCapture = Boolean(
                        matchingLegalMove && (piece || matchingLegalMove.isEnPassant),
                      );
                      const isLastMovedPiece = Boolean(
                        piece &&
                          currentState.lastMove &&
                          (piece.id === currentState.lastMove.piece.id ||
                            piece.id === currentState.lastMove.castlingRookId),
                      );
                      const isElevated = Boolean(piece && (isSelected || isLastMovedPiece));

                      const cornerClass =
                        rIdx === 0 && cIdx === 0
                          ? 'rounded-tl-[7px]'
                          : rIdx === 0 && cIdx === 7
                            ? 'rounded-tr-[7px]'
                            : rIdx === 7 && cIdx === 0
                              ? 'rounded-bl-[7px]'
                              : rIdx === 7 && cIdx === 7
                                ? 'rounded-br-[7px]'
                                : '';

                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          onClick={() => handleSquareClick(r, c)}
                          data-cursor={piece || isLegalTarget ? 'play' : undefined}
                          aria-label={`Petak ${coordToAlgebraic(r, c)}${
                            piece
                              ? ` berisi ${
                                  piece.color === 'w' ? 'Champagne' : 'Burgundy'
                                } ${piece.type}`
                              : ''
                          }`}
                          className={`group relative flex items-center justify-center p-[7%] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-champagne ${cornerClass} ${
                            isLightSq
                              ? 'bg-[#EADFCB] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-1px_0_rgba(140,115,85,0.2)]'
                              : 'bg-[#261B16] shadow-[inset_0_1px_0_rgba(223,200,166,0.08),inset_0_-1px_0_rgba(0,0,0,0.45)]'
                          } ${isElevated ? 'z-30' : 'z-10'} ${
                            isSelected
                              ? 'ring-2 ring-inset ring-[#DFC8A6] brightness-105'
                              : ''
                          } ${
                            (piece && piece.color === currentState.turn && !isGameOver) ||
                            isLegalTarget
                              ? 'cursor-pointer'
                              : 'cursor-default'
                          }`}
                        >
                          {/* Last Move Translucent Caramel Bronze Tint */}
                          {(isLastFrom || isLastTo) && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 z-[5] bg-[#B98D61]/30 shadow-[inset_0_0_0_1px_rgba(223,200,166,0.42)]"
                            />
                          )}

                          {/* Checked King Pulsing Burgundy Maroon Halo */}
                          {isCheckedKing && (
                            <motion.span
                              aria-hidden="true"
                              initial={{ opacity: 0.7 }}
                              animate={
                                prefersReducedMotion
                                  ? { opacity: 0.85 }
                                  : { opacity: [0.55, 0.95, 0.55] }
                              }
                              transition={{
                                duration: 1.6,
                                repeat: Infinity,
                                ease: 'easeInOut',
                              }}
                              className="pointer-events-none absolute inset-0 z-[4] bg-radial from-[#9E2A37]/90 via-[#6B1923]/65 to-transparent"
                            />
                          )}

                          {/* Champagne Landing Pulse Ring on Destination Square */}
                          <AnimatePresence>
                            {isLastTo && !prefersReducedMotion && (
                              <motion.span
                                key={`pulse-${currentState.moveHistory.length}`}
                                aria-hidden="true"
                                initial={{ scale: 0.45, opacity: 0.85 }}
                                animate={{ scale: 1.15, opacity: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.48, ease: EASE_LUXURY }}
                                className="pointer-events-none absolute inset-[10%] z-[6] rounded-full border border-[#DFC8A6]"
                              />
                            )}
                          </AnimatePresence>

                          {/* Captured Piece Smooth Exit Transition (underneath incoming gliding piece) */}
                          <AnimatePresence>
                            {captureGhost &&
                              captureGhost.r === r &&
                              captureGhost.c === c && (
                                <motion.div
                                  key={`ghost-${captureGhost.key}`}
                                  initial={{ scale: 1, opacity: 0.95 }}
                                  animate={{ scale: 0.35, opacity: 0 }}
                                  exit={{ opacity: 0 }}
                                  transition={{
                                    duration: prefersReducedMotion ? 0.08 : 0.24,
                                    ease: EASE_LUXURY,
                                  }}
                                  className="pointer-events-none absolute inset-[8%] z-[8]"
                                >
                                  <ChessPieceSvg
                                    type={captureGhost.piece.type}
                                    color={captureGhost.piece.color}
                                  />
                                </motion.div>
                              )}
                          </AnimatePresence>

                          {/* Chess Piece with Persistent layoutId Smooth Glide */}
                          {piece && (
                            <motion.div
                              key={piece.id}
                              layout={prefersReducedMotion ? false : 'position'}
                              layoutId={
                                prefersReducedMotion ? undefined : `chess-piece-${piece.id}`
                              }
                              animate={{
                                scale: isSelected ? 1.09 : 1,
                                y: isSelected && !prefersReducedMotion ? -2 : 0,
                              }}
                              transition={
                                prefersReducedMotion
                                  ? { duration: 0.08 }
                                  : PIECE_GLIDE_SPRING
                              }
                              className={`relative w-[90%] h-[90%] drop-shadow-[0_4px_7px_rgba(12,8,6,0.4)] ${
                                isElevated ? 'z-30' : 'z-10'
                              }`}
                            >
                              <ChessPieceSvg type={piece.type} color={piece.color} />
                            </motion.div>
                          )}

                          {/* Legal Target Indicators */}
                          {isLegalTarget && !isLegalCapture && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute z-20 size-2.5 sm:size-3 rounded-full bg-[#DFC8A6]/85 border border-[#261B16]/50 shadow-[0_0_8px_rgba(223,200,166,0.55)] transition-transform duration-150 group-hover:scale-125"
                            />
                          )}

                          {isLegalCapture && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-1 z-20 transition-transform duration-150 group-hover:scale-95"
                            >
                              <span className="absolute top-0 left-0 size-2.5 border-t-2 border-l-2 border-[#9E2A37]" />
                              <span className="absolute top-0 right-0 size-2.5 border-t-2 border-r-2 border-[#9E2A37]" />
                              <span className="absolute bottom-0 left-0 size-2.5 border-b-2 border-l-2 border-[#9E2A37]" />
                              <span className="absolute bottom-0 right-0 size-2.5 border-b-2 border-r-2 border-[#9E2A37]" />
                            </span>
                          )}
                        </button>
                      );
                    }),
                  )}
                </div>
              </LayoutGroup>

              {/* Empty corner spacer + Exterior File Rail (a-h) */}
              <div aria-hidden="true" />
              <div aria-hidden="true" className="grid grid-cols-8 pt-1 select-none">
                {renderedCols.map((c) => (
                  <span
                    key={`file-${c}`}
                    className="flex items-center justify-center font-mono text-[9px] sm:text-[10px] tracking-wider uppercase text-champagne/65"
                  >
                    {FILES_LABEL[c]}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Pawn Promotion Modal Overlay (solid obsidian veil, zero nested filter) */}
          {pendingPromotionMoves && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Pilih bidak promosi pion"
              className="absolute inset-0 z-40 flex items-center justify-center rounded-2xl bg-[#160F0C]/90 p-4"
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
                        className="min-h-[56px] p-2 rounded-xl border border-champagne/30 bg-obsidian/80 hover:border-champagne hover:bg-champagne/15 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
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

          {/* End-of-Match Result Overlay (solid obsidian veil, zero nested filter) */}
          {isGameOver && (
            <div
              role="status"
              className="absolute inset-0 z-40 flex items-center justify-center rounded-2xl bg-[#160F0C]/88 p-5"
            >
              <div className="rounded-2xl border border-champagne/45 bg-obsidian p-6 sm:p-7 text-center space-y-4 max-w-sm w-full shadow-2xl">
                <div className="mx-auto size-11 rounded-full bg-[#7A2029]/85 border border-champagne/45 flex items-center justify-center text-champagne">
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
                    <span>{mode === 'ai' ? 'Tukar Sisi' : 'Putar Sisi'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Active/Local Player Bar */}
        <PlayerBar {...getPlayerProps(bottomColor)} />
      </div>

      {/* Right Column: Match Dossier, Controls & 2-Col Algebraic Notation */}
      <aside className="glass-prism-card rounded-2xl p-5 space-y-5 w-full">
        {/* Series Score Summary & Turn Counter */}
        <div className="relative z-10 space-y-3 pb-4 border-b border-champagne/15">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-champagne">
              MATCH DOSSIER
            </span>
            <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-taupe tabular-nums">
              {currentState.moveHistory.length} PLY · BABAK {currentState.fullMoveNumber}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-xl border border-champagne/16 bg-obsidian/65 p-2.5 text-center">
            <div>
              <span className="block font-mono text-[9px] tracking-[0.14em] uppercase text-taupe truncate">
                {p1Display}
              </span>
              <span className="font-serif text-xl text-champagne tabular-nums">
                {score.p1Wins}
              </span>
            </div>
            <div className="border-x border-champagne/12">
              <span className="block font-mono text-[9px] tracking-[0.14em] uppercase text-taupe">
                Seri
              </span>
              <span className="font-serif text-xl text-ivory/80 tabular-nums">
                {score.draws}
              </span>
            </div>
            <div>
              <span className="block font-mono text-[9px] tracking-[0.14em] uppercase text-taupe truncate">
                {mode === 'ai' ? 'AMDZ AI' : p2Display}
              </span>
              <span className="font-serif text-xl text-champagne tabular-nums">
                {score.p2Wins}
              </span>
            </div>
          </div>
        </div>

        {/* Compact Accessible Action Controls */}
        <div className="relative z-10 grid grid-cols-2 gap-2">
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
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-champagne/25 bg-obsidian/55 text-champagne font-mono text-[10px] tracking-[0.14em] uppercase hover:border-champagne hover:text-ivory disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <Undo2 className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Undo</span>
          </button>

          <button
            type="button"
            onClick={() => setBoardFlipped((prev) => !prev)}
            aria-pressed={boardFlipped}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-champagne/25 bg-obsidian/55 text-champagne font-mono text-[10px] tracking-[0.14em] uppercase hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
          >
            <ArrowLeftRight className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Putar Papan</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundMuted((prev) => !prev)}
            aria-pressed={!soundMuted}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-champagne/25 bg-obsidian/55 text-champagne font-mono text-[10px] tracking-[0.14em] uppercase hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
          >
            {soundMuted ? (
              <VolumeX className="size-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Volume2 className="size-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{soundMuted ? 'Suara Mati' : 'Suara Aktif'}</span>
          </button>

          <button
            type="button"
            onClick={handleResign}
            disabled={aiThinking || isGameOver}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-[#9E2A37]/60 bg-obsidian/55 text-ivory/90 font-mono text-[10px] tracking-[0.14em] uppercase hover:bg-[#7A2029] hover:border-champagne/40 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <Flag className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Menyerah</span>
          </button>

          <button
            type="button"
            onClick={() => resetBoardForMatch()}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-champagne/25 bg-obsidian/55 text-champagne font-mono text-[10px] tracking-[0.14em] uppercase hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
          >
            <RotateCcw className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Tanding Ulang</span>
          </button>

          <button
            type="button"
            onClick={() => {
              clearAITimer();
              setPhase('setup');
            }}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl bg-espresso border border-champagne/30 text-ivory font-mono text-[10px] tracking-[0.14em] uppercase hover:border-champagne cursor-pointer transition-colors"
          >
            <Settings2 className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Pengaturan</span>
          </button>
        </div>

        {/* 2-Column Algebraic Move Notation Log */}
        <div className="relative z-10 space-y-2">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-taupe">
              NOTASI ALJABAR
            </p>
            <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-bronze">
              {currentState.turn === 'w' ? 'Champagne' : 'Burgundy'} Turn
            </span>
          </div>
          <div
            ref={moveLogRef}
            data-lenis-prevent
            className="h-52 sm:h-64 lg:h-[310px] overflow-y-auto overscroll-contain rounded-xl border border-champagne/16 bg-obsidian/70 p-3 font-mono text-xs tabular-nums space-y-1"
          >
            {movePairs.length === 0 ? (
              <p className="text-taupe/70 text-[11px] leading-relaxed">
                Sentuh bidak Champagne pada papan untuk memulai pembukaan.
              </p>
            ) : (
              movePairs.map((pair, idx) => {
                const isLatestPair = idx === movePairs.length - 1;
                return (
                  <div
                    key={pair.moveNum}
                    className={`grid grid-cols-[2.2rem_1fr_1fr] gap-2 px-1.5 py-1 rounded border-b border-champagne/8 last:border-b-0 ${
                      isLatestPair ? 'bg-champagne/8' : ''
                    }`}
                  >
                    <span className="text-bronze">{pair.moveNum}.</span>
                    <span className="text-champagne">{pair.white}</span>
                    <span className="text-ivory/85">{pair.black ?? ''}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};
