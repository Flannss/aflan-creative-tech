import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeftRight,
  Cpu,
  Flag,
  Play,
  RotateCcw,
  Settings2,
  Sparkles,
  Trophy,
  Undo2,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ChessPieceSvg } from '@/components/games/ChessPieceSvg';
import {
  chooseChessAIMove,
  evaluateChessState,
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

interface PositionedPiece {
  piece: ChessPiece;
  r: number;
  c: number;
}

const FILES_UPPER = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;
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
  stiffness: 320,
  damping: 28,
  mass: 0.8,
};

function boardToDisplay(
  r: number,
  c: number,
  flipped: boolean,
): { displayRow: number; displayCol: number } {
  return {
    displayRow: flipped ? 7 - r : r,
    displayCol: flipped ? 7 - c : c,
  };
}

function sortCapturedPieces(list: ChessPiece[]): ChessPiece[] {
  return [...list].sort((a, b) => PIECE_SORT_WEIGHT[b.type] - PIECE_SORT_WEIGHT[a.type]);
}

function resolveSoundForState(
  nextState: ChessState,
): 'move' | 'capture' | 'castle' | 'check' | 'gameover' {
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
  phase: MatchPhase;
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
  phase,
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

  let statusText = phase === 'setup' ? 'Siap Main' : 'Menunggu';
  let statusTone = 'border-champagne/18 bg-obsidian/60 text-taupe/80';

  if (phase === 'playing') {
    if (isGameOver) {
      statusText = 'Selesai';
    } else if (isInCheck) {
      statusText = 'SKAK!';
      statusTone = 'border-champagne/50 bg-[#7A2029] text-ivory font-medium';
    } else if (isActiveTurn) {
      if (isAiThinking) {
        statusText = 'AI Berpikir...';
        statusTone = 'border-champagne/45 bg-champagne/15 text-champagne';
      } else {
        statusText = isHumanTurn ? 'Giliran Anda' : 'Giliran Jalan';
        statusTone = 'border-champagne/50 bg-champagne text-obsidian font-medium';
      }
    }
  } else if (isActiveTurn) {
    statusText = isChampagne ? 'Jalan Pertama' : 'Siap';
    statusTone = isChampagne
      ? 'border-champagne/40 bg-champagne/15 text-champagne'
      : 'border-champagne/18 bg-obsidian/60 text-taupe/80';
  }

  return (
    <div
      className={`w-full rounded-xl border px-3 sm:px-3.5 py-2 sm:py-2.5 flex items-center justify-between gap-2.5 transition-colors duration-200 ${
        phase === 'playing' && isActiveTurn && !isGameOver
          ? 'bg-espresso/95 border-champagne/45 shadow-[0_10px_24px_rgba(10,7,5,0.35)]'
          : 'bg-obsidian/75 border-champagne/18'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          aria-hidden="true"
          className={`size-2.5 shrink-0 rounded-full transition-all duration-200 ${
            isChampagne ? 'bg-[#DFC8A6]' : 'bg-[#9E2A37] border border-champagne/45'
          } ${
            phase === 'playing' && isActiveTurn && !isGameOver
              ? isChampagne
                ? 'shadow-[0_0_10px_rgba(223,200,166,0.85)] scale-110'
                : 'shadow-[0_0_10px_rgba(158,42,55,0.9)] scale-110'
              : 'opacity-55'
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

          <div className="flex items-center gap-1 min-h-[16px] mt-0.5 flex-wrap">
            {sortedCaps.length === 0 ? (
              <span className="font-mono text-[9px] tracking-[0.12em] uppercase text-taupe/55">
                {isChampagne ? 'Champagne Ivory' : 'Deep Burgundy'}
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

  const [selectedSquare, setSelectedSquare] = useState<SquareCoord | null>(null);
  const [pendingPromotionMoves, setPendingPromotionMoves] = useState<ChessMove[] | null>(
    null,
  );
  const [resignedWinner, setResignedWinner] = useState<PieceColor | null>(null);
  const [aiThinking, setAiThinking] = useState(false);

  const scoredMatchIdRef = useRef<number>(0);
  const matchIdRef = useRef<number>(1);
  const aiTimerRef = useRef<number | null>(null);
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

  // Flatten and ID-sort active pieces for stable decoupled Layer 2 DOM rendering
  const activePieces = useMemo<PositionedPiece[]>(() => {
    const items: PositionedPiece[] = [];
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const piece = currentState.board[r][c];
        if (piece) {
          items.push({ piece, r, c });
        }
      }
    }
    items.sort((a, b) => a.piece.id.localeCompare(b.piece.id));
    return items;
  }, [currentState.board]);

  // Real-time evaluation score from White (Champagne) perspective for Advantage Bar
  const evalTelemetry = useMemo(() => {
    if (resignedWinner) {
      const champPct = resignedWinner === 'w' ? 100 : 0;
      return { champPct, label: resignedWinner === 'w' ? '+M' : '-M' };
    }
    if (currentState.status === 'checkmate') {
      const champPct = currentState.winner === 'w' ? 100 : 0;
      return { champPct, label: currentState.winner === 'w' ? '+M' : '-M' };
    }
    if (currentState.status === 'stalemate' || currentState.status === 'draw_insufficient') {
      return { champPct: 50, label: '0.0' };
    }

    const cp = evaluateChessState(currentState, 'w');
    const champPct = Math.round(50 + Math.max(-46, Math.min(46, Math.tanh(cp / 650) * 46)));
    const pawns = cp / 100;
    const label =
      Math.abs(pawns) < 0.05
        ? '0.0'
        : `${pawns > 0 ? '+' : ''}${pawns.toFixed(1)}`;
    return { champPct, label };
  }, [currentState, resignedWinner]);

  // Keep notation book scrolled to latest move
  useEffect(() => {
    const el = moveLogRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [currentState.moveHistory.length]);

  // Record series point exactly once per completed match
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

  // Execute AI turn asynchronously after human piece glide completes
  useEffect(() => {
    if (phase !== 'playing' || mode !== 'ai' || isGameOver) return;
    if (currentState.turn !== aiSide) return;

    setAiThinking(true);
    const delayMs = prefersReducedMotion ? 160 : aiDifficulty === 'hard' ? 320 : 290;

    aiTimerRef.current = window.setTimeout(() => {
      const chosen = chooseChessAIMove(currentState, aiDifficulty);
      if (chosen) {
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
  ]);

  const legalMovesForSelected = useMemo(() => {
    if (!selectedSquare || isGameOver) return [];
    if (phase === 'playing' && mode === 'ai' && currentState.turn === aiSide) return [];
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

  const resetBoardForMatch = (nextHumanSide?: PieceColor, nextMode?: ChessPlayMode) => {
    clearAITimer();
    const resolvedSide = nextHumanSide ?? humanSide;
    const resolvedMode = nextMode ?? mode;
    matchIdRef.current += 1;
    setMatchKey((k) => k + 1);
    if (nextHumanSide) setHumanSide(nextHumanSide);
    setBoardFlipped(resolvedMode === 'ai' && resolvedSide === 'b');
    setHistoryStates([createInitialChessState()]);
    setSelectedSquare(null);
    setPendingPromotionMoves(null);
    setResignedWinner(null);
  };

  const handleStartMatch = (e?: React.FormEvent) => {
    e?.preventDefault();
    resetBoardForMatch();
    setPhase('playing');
  };

  const handleSelectHumanSide = (side: PieceColor) => {
    setHumanSide(side);
    setBoardFlipped(mode === 'ai' && side === 'b');
    setSelectedSquare(null);
  };

  const handleSwitchMode = (nextMode: ChessPlayMode) => {
    setMode(nextMode);
    setScore({ p1Wins: 0, draws: 0, p2Wins: 0 });
    setBoardFlipped(nextMode === 'ai' && humanSide === 'b');
    setSelectedSquare(null);
  };

  const commitMove = (move: ChessMove) => {
    const nextState = makeChessMove(currentState, move);
    setHistoryStates((prev) => [...prev, nextState]);
    setSelectedSquare(null);
    setPendingPromotionMoves(null);
    playChessSound(resolveSoundForState(nextState), soundMuted);
  };

  const handleSquareClick = (r: number, c: number) => {
    if (pendingPromotionMoves) return;

    // Instant Play directly from Setup phase by interacting with the live 8x8 board
    if (phase === 'setup') {
      const needsFreshReset = historyStates.length > 1 || isGameOver;
      const clicked = currentState.board[r][c];
      if (needsFreshReset) {
        const fresh = createInitialChessState();
        resetBoardForMatch();
        setPhase('playing');
        if (!(mode === 'ai' && humanSide === 'b') && fresh.board[r][c]?.color === 'w') {
          setSelectedSquare({ r, c });
        }
        return;
      }

      if (mode === 'ai' && humanSide === 'b') {
        setPhase('playing');
        return;
      }

      if (clicked && clicked.color === 'w') {
        setPhase('playing');
        setSelectedSquare({ r, c });
      }
      return;
    }

    if (isGameOver) return;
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
      phase,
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

  return (
    <div className="relative max-w-[1360px] mx-auto w-full">
      {/* Ambient Warm Studio Spotlight behind full arena (radial gradient only, non-negative z) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(62% 58% at 36% 48%, rgba(185,141,97,0.14) 0%, rgba(122,32,41,0.06) 52%, transparent 82%)',
        }}
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1.3fr)_420px] gap-6 xl:gap-8 items-stretch">
        {/* LEFT COLUMN — Full-Stage 8x8 Board + Eval Bar + Top/Bottom Tournament Bars */}
        <div className="flex items-stretch justify-center gap-2.5 sm:gap-3.5 min-w-0">
          {/* Real-Time Material & Positional Evaluation Bar (Desktop/Tablet) */}
          <div
            className="hidden sm:flex flex-col items-center justify-between py-2 select-none shrink-0"
            title={`Evaluasi Posisi: ${evalTelemetry.label}`}
          >
            <span className="font-mono text-[9px] tracking-wider uppercase text-taupe tabular-nums">
              {boardFlipped ? 'W' : 'B'}
            </span>
            <div
              className={`relative w-2.5 flex-1 my-2 rounded-full overflow-hidden border border-champagne/28 bg-[#3D0D13] flex flex-col ${
                boardFlipped ? 'justify-start' : 'justify-end'
              }`}
              aria-label={`Balance Evaluasi: ${evalTelemetry.label}`}
            >
              <motion.div
                animate={{ height: `${evalTelemetry.champPct}%` }}
                transition={{ duration: prefersReducedMotion ? 0.1 : 0.45, ease: EASE_LUXURY }}
                className="w-full bg-gradient-to-t from-[#DFC8A6] to-[#FAF5EC]"
              />
            </div>
            <span className="font-mono text-[10px] tracking-wider text-champagne tabular-nums">
              {evalTelemetry.label}
            </span>
          </div>

          {/* Board Column Pinned to Board Width */}
          <div className="w-full max-w-[min(92vw,620px)] lg:max-w-[min(68vh,640px)] xl:max-w-[min(72vh,680px)] flex flex-col gap-2.5 min-w-0">
            <PlayerBar {...getPlayerProps(topColor)} />

            {/* Chamfered Luxury Architectural Frame */}
            <div className="glass-prism-card relative rounded-2xl p-2 sm:p-3.5 select-none">
              <div className="relative z-10 rounded-xl border border-champagne/30 bg-[#18110D]/95 p-2 sm:p-2.5 shadow-[0_22px_54px_rgba(8,5,4,0.62)]">
                <div className="grid grid-cols-[18px_minmax(0,1fr)] gap-1.5 sm:gap-2 items-stretch">
                  {/* Exterior Rank Labels (1-8) */}
                  <div
                    aria-hidden="true"
                    className="grid grid-rows-[repeat(8,minmax(0,1fr))] h-full select-none"
                  >
                    {renderedRows.map((r) => (
                      <span
                        key={`rank-${r}`}
                        className="flex items-center justify-center font-mono text-[9px] sm:text-[10px] tracking-wider text-champagne/70"
                      >
                        {8 - r}
                      </span>
                    ))}
                  </div>

                  {/* LOCKED 1:1 BOARD CORE — Strictly Decoupled 2-Layer Architecture */}
                  <div className="relative w-full aspect-square rounded-lg border border-champagne/32 shadow-[0_12px_32px_rgba(0,0,0,0.48)] overflow-hidden">
                    {/* LAYER 1: Locked 8x8 Square Grid (Zero Piece SVGs inside) */}
                    <div className="grid grid-cols-[repeat(8,minmax(0,1fr))] grid-rows-[repeat(8,minmax(0,1fr))] w-full h-full">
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
                          const matchingLegalMove = legalMovesForSelected.find(
                            (m) => m.to.r === r && m.to.c === c,
                          );
                          const isLegalTarget = Boolean(matchingLegalMove);
                          const isLegalCapture = Boolean(
                            matchingLegalMove && (piece || matchingLegalMove.isEnPassant),
                          );
                          const canInteract =
                            (phase === 'setup' &&
                              Boolean(piece && (piece.color === 'w' || mode === 'pvp'))) ||
                            (phase === 'playing' &&
                              !isGameOver &&
                              !aiThinking &&
                              (isLegalTarget ||
                                Boolean(piece && piece.color === currentState.turn)));

                          return (
                            <button
                              key={`${r}-${c}`}
                              type="button"
                              onClick={() => handleSquareClick(r, c)}
                              data-cursor={canInteract ? 'play' : undefined}
                              aria-label={`Petak ${coordToAlgebraic(r, c)}${
                                piece
                                  ? ` berisi ${
                                      piece.color === 'w' ? 'Champagne' : 'Burgundy'
                                    } ${piece.type}`
                                  : ''
                              }`}
                              className={`group relative w-full h-full min-w-0 min-h-0 aspect-square overflow-hidden flex items-center justify-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-champagne ${
                                isLightSq
                                  ? 'bg-gradient-to-br from-[#EDE2CE] to-[#E4D6BE] shadow-[inset_0_0_0_0.5px_rgba(142,107,75,0.22)]'
                                  : 'bg-gradient-to-br from-[#2A1D17] to-[#211611] shadow-[inset_0_0_0_0.5px_rgba(223,200,166,0.08)]'
                              } ${
                                isSelected
                                  ? 'ring-2 ring-inset ring-[#DFC8A6] brightness-105'
                                  : ''
                              } ${canInteract ? 'cursor-pointer' : 'cursor-default'}`}
                            >
                              {/* Selected Square Subtle Champagne Wash */}
                              {isSelected && (
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 z-[3] bg-[#DFC8A6]/24"
                                />
                              )}

                              {/* Last Move Caramel Bronze Translucent Wash */}
                              {(isLastFrom || isLastTo) && (
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 z-[4] bg-[#B98D61]/32 shadow-[inset_0_0_0_1px_rgba(223,200,166,0.42)]"
                                />
                              )}

                              {/* Checked King Pulsing Deep Burgundy Maroon Halo */}
                              {isCheckedKing && (
                                <motion.span
                                  aria-hidden="true"
                                  initial={{ opacity: 0.72 }}
                                  animate={
                                    prefersReducedMotion
                                      ? { opacity: 0.85 }
                                      : { opacity: [0.55, 0.96, 0.55] }
                                  }
                                  transition={{
                                    duration: 1.5,
                                    repeat: Infinity,
                                    ease: 'easeInOut',
                                  }}
                                  className="pointer-events-none absolute inset-0 z-[5] bg-radial from-[#9E2A37]/92 via-[#6B1923]/65 to-transparent"
                                />
                              )}

                              {/* Champagne Landing Pulse Ring */}
                              <AnimatePresence>
                                {isLastTo && !prefersReducedMotion && (
                                  <motion.span
                                    key={`pulse-${currentState.moveHistory.length}`}
                                    aria-hidden="true"
                                    initial={{ scale: 0.45, opacity: 0.85 }}
                                    animate={{ scale: 1.15, opacity: 0 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.48, ease: EASE_LUXURY }}
                                    className="pointer-events-none absolute inset-[12%] z-[6] rounded-full border border-[#DFC8A6]"
                                  />
                                )}
                              </AnimatePresence>

                              {/* Legal Empty Target Crystal Dot */}
                              {isLegalTarget && !isLegalCapture && (
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none relative z-20 size-2.5 sm:size-3 rounded-full bg-[#DFC8A6]/88 border border-[#261B16]/55 shadow-[0_0_8px_rgba(223,200,166,0.55)] transition-transform duration-150 group-hover:scale-125"
                                />
                              )}

                              {/* Legal Capture Target 4-Corner Reticle Brackets */}
                              {isLegalCapture && (
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-1.5 z-20 transition-transform duration-150 group-hover:scale-95"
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

                    {/* LAYER 2: Decoupled GPU Animated Chess Pieces Layer */}
                    <div
                      key={`pieces-stage-${matchKey}`}
                      className="pointer-events-none absolute inset-0"
                    >
                      <AnimatePresence initial={false}>
                        {activePieces.map(({ piece, r, c }) => {
                          const { displayRow, displayCol } = boardToDisplay(
                            r,
                            c,
                            boardFlipped,
                          );
                          const isSelected =
                            selectedSquare?.r === r && selectedSquare?.c === c;
                          const isLastMoved = Boolean(
                            currentState.lastMove &&
                              (piece.id === currentState.lastMove.piece.id ||
                                piece.id === currentState.lastMove.castlingRookId),
                          );
                          const isElevated = isSelected || isLastMoved;

                          return (
                            <motion.div
                              key={piece.id}
                              initial={
                                prefersReducedMotion
                                  ? false
                                  : {
                                      x: `${displayCol * 100}%`,
                                      y: `${displayRow * 100}%`,
                                      scale: 0.72,
                                      opacity: 0,
                                    }
                              }
                              animate={{
                                x: `${displayCol * 100}%`,
                                y: `${displayRow * 100}%`,
                                scale: isSelected ? 1.08 : 1,
                                opacity: 1,
                              }}
                              exit={
                                prefersReducedMotion
                                  ? { opacity: 0 }
                                  : {
                                      scale: 0.35,
                                      opacity: 0,
                                      transition: { duration: 0.22, ease: EASE_LUXURY },
                                    }
                              }
                              transition={
                                prefersReducedMotion
                                  ? { duration: 0.08 }
                                  : PIECE_GLIDE_SPRING
                              }
                              style={{ width: '12.5%', height: '12.5%' }}
                              className={`absolute top-0 left-0 flex items-center justify-center ${
                                isElevated ? 'z-30' : 'z-10'
                              }`}
                            >
                              <div className="w-[78%] h-[78%] drop-shadow-[0_4px_7px_rgba(12,8,6,0.46)]">
                                <ChessPieceSvg type={piece.type} color={piece.color} />
                              </div>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Exterior File Labels (A-H) */}
                  <div aria-hidden="true" />
                  <div
                    aria-hidden="true"
                    className="grid grid-cols-[repeat(8,minmax(0,1fr))] pt-1 select-none"
                  >
                    {renderedCols.map((c) => (
                      <span
                        key={`file-${c}`}
                        className="flex items-center justify-center font-mono text-[9px] sm:text-[10px] tracking-wider uppercase text-champagne/70"
                      >
                        {FILES_UPPER[c]}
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
                        onClick={() => {
                          resetBoardForMatch();
                          setPhase('playing');
                        }}
                        className="min-h-[44px] px-5 py-2.5 rounded-full bg-champagne text-obsidian font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-ivory cursor-pointer transition-colors"
                      >
                        Tanding Ulang
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (mode === 'ai') {
                            resetBoardForMatch(oppositeColor(humanSide));
                          } else {
                            setBoardFlipped((prev) => !prev);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-champagne/35 text-champagne font-mono text-[11px] tracking-[0.15em] uppercase hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
                      >
                        <ArrowLeftRight className="size-3.5" aria-hidden="true" />
                        <span>{mode === 'ai' ? 'Tukar Sisi' : 'Putar Papan'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <PlayerBar {...getPlayerProps(bottomColor)} />
          </div>
        </div>

        {/* RIGHT COLUMN — Dynamic Studio Panel (Setup <-> Live Match Dossier) */}
        <aside className="glass-prism-card rounded-2xl p-5 sm:p-6 flex flex-col w-full h-full">
          <AnimatePresence mode="wait">
            {phase === 'setup' ? (
              <motion.form
                key="studio-setup"
                onSubmit={handleStartMatch}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: prefersReducedMotion ? 0.1 : 0.24, ease: EASE_LUXURY }}
                className="relative z-10 flex flex-col justify-between gap-5 h-full"
              >
                <div className="space-y-5">
                  {/* Panel Header */}
                  <div className="space-y-1 pb-3.5 border-b border-champagne/15">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-champagne">
                        STUDIO SETUP
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[9px] tracking-[0.14em] uppercase text-taupe">
                        <Sparkles className="size-3 text-champagne" aria-hidden="true" />
                        Live Board
                      </span>
                    </div>
                    <h2 className="font-serif text-xl sm:text-2xl font-light text-ivory">
                      Siapkan Pertandingan
                    </h2>
                  </div>

                  {/* Mode Segmented Picker */}
                  <div className="space-y-2">
                    <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-taupe">
                      01 · MODE PERMAINAN
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleSwitchMode('ai')}
                        aria-pressed={mode === 'ai'}
                        className={`min-h-[46px] px-3 py-2 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                          mode === 'ai'
                            ? 'bg-espresso/95 border-champagne text-ivory shadow-[0_8px_18px_rgba(10,7,5,0.28)]'
                            : 'bg-obsidian/60 border-champagne/18 text-ivory/75 hover:border-champagne/45'
                        }`}
                      >
                        <Cpu
                          className={`size-4 shrink-0 ${
                            mode === 'ai' ? 'text-champagne' : 'text-brass'
                          }`}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="block font-mono text-[10px] tracking-[0.14em] uppercase font-medium truncate">
                            VS AI
                          </span>
                          <span className="block font-sans text-[11px] text-taupe truncate">
                            Solo Engine
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSwitchMode('pvp')}
                        aria-pressed={mode === 'pvp'}
                        className={`min-h-[46px] px-3 py-2 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                          mode === 'pvp'
                            ? 'bg-espresso/95 border-[#9E2A37] text-ivory shadow-[0_8px_18px_rgba(10,7,5,0.28)]'
                            : 'bg-obsidian/60 border-champagne/18 text-ivory/75 hover:border-champagne/45'
                        }`}
                      >
                        <Users
                          className={`size-4 shrink-0 ${
                            mode === 'pvp' ? 'text-champagne' : 'text-brass'
                          }`}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="block font-mono text-[10px] tracking-[0.14em] uppercase font-medium truncate">
                            Duel 2P
                          </span>
                          <span className="block font-sans text-[11px] text-taupe truncate">
                            Satu Layar
                          </span>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Mode Specific Options */}
                  {mode === 'ai' ? (
                    <>
                      <div className="space-y-2">
                        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-taupe">
                          02 · KESULITAN AI &amp; SISI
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
                                className={`min-h-[44px] px-3 py-2 rounded-xl border font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                                  active
                                    ? level === 'hard'
                                      ? 'bg-[#7A2029] border-champagne/55 text-ivory font-medium'
                                      : 'bg-champagne border-champagne text-obsidian font-medium'
                                    : 'bg-obsidian/60 border-champagne/20 text-champagne hover:border-champagne/50'
                                }`}
                              >
                                {level === 'hard' ? 'Hard · Taktis' : 'Normal'}
                              </button>
                            );
                          })}
                        </div>
                        <p className="font-sans text-xs text-taupe/90 leading-relaxed">
                          {aiDifficulty === 'hard'
                            ? 'Evaluasi posisi lebih dalam dengan Alpha-Beta & Quiescence tajam.'
                            : 'Tempo permainan alami dengan variasi pembukaan untuk latihan taktik.'}
                        </p>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleSelectHumanSide('w')}
                            aria-pressed={humanSide === 'w'}
                            className={`min-h-[44px] px-2.5 py-2 rounded-xl border font-mono text-[10px] tracking-[0.1em] uppercase flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                              humanSide === 'w'
                                ? 'bg-champagne border-champagne text-obsidian font-medium'
                                : 'bg-obsidian/60 border-champagne/20 text-champagne hover:border-champagne/50'
                            }`}
                          >
                            <span className="size-4 shrink-0">
                              <ChessPieceSvg type="k" color="w" />
                            </span>
                            <span>Champagne</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSelectHumanSide('b')}
                            aria-pressed={humanSide === 'b'}
                            className={`min-h-[44px] px-2.5 py-2 rounded-xl border font-mono text-[10px] tracking-[0.1em] uppercase flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                              humanSide === 'b'
                                ? 'bg-[#7A2029] border-champagne/55 text-ivory font-medium'
                                : 'bg-obsidian/60 border-champagne/20 text-champagne hover:border-champagne/50'
                            }`}
                          >
                            <span className="size-4 shrink-0">
                              <ChessPieceSvg type="k" color="b" />
                            </span>
                            <span>Burgundy</span>
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-taupe">
                          03 · NAMA PEMAIN
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <label className="block">
                            <span className="sr-only">Nama Pemain</span>
                            <input
                              type="text"
                              maxLength={20}
                              value={player1Name}
                              onChange={(e) => setPlayer1Name(e.target.value)}
                              placeholder="Aflan"
                              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-obsidian/80 border border-champagne/25 text-sm text-ivory placeholder:text-taupe/55 focus:outline-none focus:border-champagne"
                            />
                          </label>
                          <div className="min-h-[44px] px-3 py-2 rounded-xl bg-obsidian/45 border border-champagne/14 flex items-center justify-between text-xs">
                            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-taupe">
                              vs
                            </span>
                            <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-champagne">
                              AMDZ AI
                            </span>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-3">
                      <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-taupe">
                        02 · NAMA PEMAIN DUEL
                      </p>
                      <label className="block space-y-1">
                        <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.15em] uppercase text-champagne">
                          <span className="size-3.5">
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

                      <label className="block space-y-1">
                        <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.15em] uppercase text-champagne">
                          <span className="size-3.5">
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
                  )}
                </div>

                {/* Primary CTA + Quick Action Footer */}
                <div className="space-y-2.5 pt-4 border-t border-champagne/15">
                  <button
                    type="submit"
                    data-cursor="play"
                    className="w-full inline-flex items-center justify-center gap-2.5 min-h-[46px] px-6 py-3 rounded-full bg-champagne text-obsidian font-mono text-xs tracking-[0.16em] uppercase font-medium hover:bg-ivory active:scale-[0.98] transition-all cursor-pointer shadow-[0_10px_24px_rgba(10,7,5,0.35)]"
                  >
                    <Play className="size-3.5 fill-current" aria-hidden="true" />
                    <span>Mulai Pertandingan</span>
                  </button>

                  <div className="flex items-center justify-between gap-2 text-[11px] text-taupe/85">
                    <span>
                      Atau klik langsung bidak Champagne di papan untuk mulai instan.
                    </span>
                    <button
                      type="button"
                      onClick={() => setSoundMuted((m) => !m)}
                      aria-label={soundMuted ? 'Aktifkan suara' : 'Bisukan suara'}
                      className="min-h-[36px] min-w-[36px] shrink-0 rounded-lg border border-champagne/20 bg-obsidian/55 flex items-center justify-center text-champagne hover:border-champagne cursor-pointer transition-colors"
                    >
                      {soundMuted ? (
                        <VolumeX className="size-3.5" aria-hidden="true" />
                      ) : (
                        <Volume2 className="size-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </motion.form>
            ) : (
              <motion.div
                key="studio-dossier"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: prefersReducedMotion ? 0.1 : 0.24, ease: EASE_LUXURY }}
                className="relative z-10 flex flex-col gap-4 h-full"
              >
                {/* Live Match Dossier Header & Series Tally */}
                <div className="space-y-3 pb-3.5 border-b border-champagne/15">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-champagne">
                      LIVE MATCH DOSSIER
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-taupe tabular-nums">
                      {currentState.moveHistory.length} PLY · BABAK {currentState.fullMoveNumber}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-champagne/18 bg-obsidian/65 p-2.5 text-center">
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

                {/* 2x3 Precision Toolbar */}
                <div className="grid grid-cols-2 gap-2">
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
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-champagne/25 bg-obsidian/60 text-champagne font-mono text-[10px] tracking-[0.14em] uppercase hover:border-champagne hover:text-ivory disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <Undo2 className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Undo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBoardFlipped((prev) => !prev)}
                    aria-pressed={boardFlipped}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-champagne/25 bg-obsidian/60 text-champagne font-mono text-[10px] tracking-[0.14em] uppercase hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
                  >
                    <ArrowLeftRight className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Putar Papan</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSoundMuted((prev) => !prev)}
                    aria-pressed={!soundMuted}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-champagne/25 bg-obsidian/60 text-champagne font-mono text-[10px] tracking-[0.14em] uppercase hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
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
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-[#9E2A37]/60 bg-obsidian/60 text-ivory/90 font-mono text-[10px] tracking-[0.14em] uppercase hover:bg-[#7A2029] hover:border-champagne/40 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <Flag className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Menyerah</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => resetBoardForMatch()}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-champagne/25 bg-obsidian/60 text-champagne font-mono text-[10px] tracking-[0.14em] uppercase hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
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
                    <span>Ubah Mode</span>
                  </button>
                </div>

                {/* 2-Column Algebraic Move Notation Book */}
                <div className="flex-1 flex flex-col min-h-0 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-taupe">
                      NOTASI ALJABAR
                    </p>
                    <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-bronze">
                      {currentState.turn === 'w' ? 'Champagne' : 'Burgundy'} Turn
                    </span>
                  </div>
                  <div
                    ref={moveLogRef}
                    data-lenis-prevent
                    className="flex-1 min-h-[210px] max-h-[340px] lg:max-h-[360px] overflow-y-auto overscroll-contain rounded-xl border border-champagne/18 bg-obsidian/70 p-3 font-mono text-xs tabular-nums space-y-1"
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
                              isLatestPair ? 'bg-champagne/10' : ''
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
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>
    </div>
  );
};
