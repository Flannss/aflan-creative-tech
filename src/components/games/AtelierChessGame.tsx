import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeftRight,
  Cpu,
  Flag,
  Play,
  Radio,
  RotateCcw,
  Settings2,
  Undo2,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ChessPieceSvg } from '@/components/games/ChessPieceSvg';
import { OnlineLobbyBar } from '@/components/games/OnlineLobbyBar';
import { VictoryCelebration } from '@/components/games/VictoryCelebration';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useOnlineRoom } from '@/hooks/useOnlineRoom';
import { recordArcadeResult } from '@/lib/games/arcadeScore';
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
import type { OnlineMessage } from '@/lib/games/onlineRoom';
import { EASE_LUXURY } from '@/utils/motion';

type ChessPlayMode = 'ai' | 'pvp' | 'online';
type MatchPhase = 'setup' | 'playing';
type ChessBoardTheme = 'walnut' | 'slate';

interface ChessOnlineAction {
  from: SquareCoord;
  to: SquareCoord;
  promotion?: PromotionType;
}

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

interface AtelierChessGameProps {
  initialRoomCode?: string | null;
  isFullscreen?: boolean;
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
  stiffness: 240,
  damping: 26,
  mass: 0.95,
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
  isLocalTurn: boolean;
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
  isLocalTurn,
  capturedPieces,
  materialAdvantage,
  seriesWins,
}) => {
  const isChampagne = color === 'w';
  const sortedCaps = useMemo(() => sortCapturedPieces(capturedPieces), [capturedPieces]);

  let statusText = phase === 'setup' ? 'Siap' : 'Menunggu';
  let statusTone = 'border-champagne/18 bg-obsidian/60 text-taupe/80';

  if (phase === 'playing') {
    if (isGameOver) {
      statusText = 'Selesai';
    } else if (isInCheck) {
      statusText = 'SKAK!';
      statusTone = 'border-champagne/55 bg-[#7A2029] text-ivory font-medium';
    } else if (isActiveTurn) {
      if (isAiThinking) {
        statusText = 'AI Berpikir...';
        statusTone = 'border-champagne/45 bg-champagne/15 text-champagne';
      } else {
        statusText = isLocalTurn ? 'Giliran Anda' : 'Giliran Lawan';
        statusTone = 'border-champagne/50 bg-champagne text-obsidian font-medium';
      }
    }
  } else if (isActiveTurn) {
    statusText = isChampagne ? 'Jalan 1' : 'Jalan 2';
    statusTone = isChampagne
      ? 'border-champagne/40 bg-champagne/15 text-champagne'
      : 'border-champagne/18 bg-obsidian/60 text-taupe/80';
  }

  return (
    <div
      className={`w-full rounded-xl border px-3 sm:px-3.5 py-2 flex items-center justify-between gap-2.5 transition-colors duration-200 ${
        phase === 'playing' && isActiveTurn && !isGameOver
          ? 'bg-espresso/95 border-champagne/45 shadow-[0_8px_20px_rgba(10,7,5,0.32)]'
          : 'bg-obsidian/75 border-champagne/16'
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

          <div className="flex items-center gap-1 min-h-[16px] flex-wrap">
            {sortedCaps.length === 0 ? (
              <span className="font-mono text-[9px] tracking-[0.12em] uppercase text-taupe/55">
                {isChampagne ? 'Champagne Ivory' : 'Royal Burgundy'}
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
        className={`px-2.5 py-1 rounded-full border font-mono text-[9px] sm:text-[10px] tracking-[0.14em] uppercase shrink-0 ${statusTone}`}
      >
        {statusText}
      </span>
    </div>
  );
};

export const AtelierChessGame: React.FC<AtelierChessGameProps> = ({
  initialRoomCode = null,
  isFullscreen = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isWideViewport = useMediaQuery('(min-width: 640px)');

  const [phase, setPhase] = useState<MatchPhase>('setup');
  const [mode, setMode] = useState<ChessPlayMode>(() =>
    initialRoomCode ? 'online' : 'ai',
  );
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
  const [boardTheme, setBoardTheme] = useState<ChessBoardTheme>('walnut');
  const [soundMuted, setSoundMuted] = useState<boolean>(false);

  const [selectedSquare, setSelectedSquare] = useState<SquareCoord | null>(null);
  const [pendingPromotionMoves, setPendingPromotionMoves] = useState<ChessMove[] | null>(
    null,
  );
  const [resignedWinner, setResignedWinner] = useState<PieceColor | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [victoryReward, setVictoryReward] = useState({ delta: 0, multiplier: 1 });
  const [aiThinking, setAiThinking] = useState(false);

  const scoredMatchIdRef = useRef<number>(0);
  const matchIdRef = useRef<number>(1);
  const aiTimerRef = useRef<number | null>(null);
  const moveLogRef = useRef<HTMLDivElement | null>(null);
  const soundMutedRef = useRef<boolean>(soundMuted);
  const historyRef = useRef<ChessState[]>(historyStates);
  const modeRef = useRef<ChessPlayMode>(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    soundMutedRef.current = soundMuted;
  }, [soundMuted]);

  useEffect(() => {
    historyRef.current = historyStates;
  }, [historyStates]);

  const currentState = historyStates[historyStates.length - 1];
  const aiSide: PieceColor = oppositeColor(humanSide);

  const clearAITimer = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    setAiThinking(false);
  }, []);

  const resetBoardInternal = useCallback(
    (flipOverride?: boolean) => {
      clearAITimer();
      matchIdRef.current += 1;
      setMatchKey((k) => k + 1);
      if (flipOverride !== undefined) {
        setBoardFlipped(flipOverride);
      }
      setHistoryStates([createInitialChessState()]);
      setSelectedSquare(null);
      setPendingPromotionMoves(null);
      setResignedWinner(null);
      setBannerDismissed(false);
      setVictoryReward({ delta: 0, multiplier: 1 });
    },
    [clearAITimer],
  );

  const handleOnlineMessage = useCallback(
    (msg: OnlineMessage<ChessOnlineAction>) => {
      if (msg.type === 'action') {
        const latest = historyRef.current[historyRef.current.length - 1];
        const legal = getLegalMovesFromSquare(
          latest,
          msg.payload.from.r,
          msg.payload.from.c,
        );
        const match = legal.find(
          (m) =>
            m.to.r === msg.payload.to.r &&
            m.to.c === msg.payload.to.c &&
            (msg.payload.promotion ? m.promotion === msg.payload.promotion : true),
        );
        if (match) {
          const nextState = makeChessMove(latest, match);
          setHistoryStates((prev) => [...prev, nextState]);
          setSelectedSquare(null);
          setPendingPromotionMoves(null);
          playChessSound(resolveSoundForState(nextState), soundMutedRef.current);
        }
      } else if (msg.type === 'resign') {
        const winner: PieceColor = msg.by === 'host' ? 'b' : 'w';
        setResignedWinner(winner);
        playChessSound('gameover', soundMutedRef.current);
      } else if (msg.type === 'rematch' || msg.type === 'reset') {
        resetBoardInternal();
        setPhase('playing');
      }
    },
    [resetBoardInternal],
  );

  const onlineRoom = useOnlineRoom<ChessOnlineAction>({
    game: 'chess',
    onMessage: handleOnlineMessage,
  });

  const wasOnlineConnectedRef = useRef(false);

  // Rising-edge online handshake -> enter playing phase & orient board cleanly
  useEffect(() => {
    const isNowConnected = mode === 'online' && onlineRoom.status === 'connected';
    if (isNowConnected && !wasOnlineConnectedRef.current) {
      const isGuest = onlineRoom.role === 'guest';
      resetBoardInternal(isGuest);
      setPhase('playing');
    }
    wasOnlineConnectedRef.current = isNowConnected;
  }, [mode, onlineRoom.role, onlineRoom.status, resetBoardInternal]);

  // Switch to online mode automatically if an invite room code arrives
  useEffect(() => {
    if (initialRoomCode) {
      modeRef.current = 'online';
      setMode('online');
      setPhase('setup');
    }
  }, [initialRoomCode]);

  const localOnlineColor: PieceColor | null =
    mode === 'online'
      ? onlineRoom.role === 'host'
        ? 'w'
        : onlineRoom.role === 'guest'
          ? 'b'
          : null
      : null;

  const p1Display = player1Name.trim() || 'Aflan';
  const p2Display =
    mode === 'ai'
      ? `AMDZ AI (${aiDifficulty === 'hard' ? 'Hard' : 'Normal'})`
      : mode === 'online'
        ? onlineRoom.opponentName
        : player2Name.trim() || 'Ata';

  const whiteOwnerName =
    mode === 'online'
      ? onlineRoom.role === 'guest'
        ? onlineRoom.opponentName
        : p1Display
      : mode === 'ai'
        ? humanSide === 'w'
          ? p1Display
          : p2Display
        : p1Display;

  const blackOwnerName =
    mode === 'online'
      ? onlineRoom.role === 'guest'
        ? p1Display
        : onlineRoom.opponentName
      : mode === 'ai'
        ? humanSide === 'b'
          ? p1Display
          : p2Display
        : p2Display;

  const whiteSeriesWins =
    mode === 'online'
      ? onlineRoom.role === 'guest'
        ? score.p2Wins
        : score.p1Wins
      : mode === 'ai'
        ? humanSide === 'w'
          ? score.p1Wins
          : score.p2Wins
        : score.p1Wins;

  const blackSeriesWins =
    mode === 'online'
      ? onlineRoom.role === 'guest'
        ? score.p1Wins
        : score.p2Wins
      : mode === 'ai'
        ? humanSide === 'b'
          ? score.p1Wins
          : score.p2Wins
        : score.p2Wins;

  const isGameOver =
    resignedWinner !== null ||
    currentState.status === 'checkmate' ||
    currentState.status === 'stalemate' ||
    currentState.status === 'draw_insufficient';

  const effectiveWinner: PieceColor | null = resignedWinner ?? currentState.winner;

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

  useEffect(() => {
    const el = moveLogRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [currentState.moveHistory.length]);

  useEffect(() => {
    if (phase !== 'playing' || !isGameOver) return;
    if (scoredMatchIdRef.current === matchIdRef.current) return;
    scoredMatchIdRef.current = matchIdRef.current;

    if (!effectiveWinner) {
      setScore((s) => ({ ...s, draws: s.draws + 1 }));
      const reward = recordArcadeResult('draw');
      setVictoryReward({ delta: reward.delta, multiplier: reward.multiplier });
      return;
    }

    const localColor: PieceColor =
      mode === 'online'
        ? localOnlineColor ?? 'w'
        : mode === 'ai'
          ? humanSide
          : 'w';

    if (effectiveWinner === localColor) {
      setScore((s) => ({ ...s, p1Wins: s.p1Wins + 1 }));
      const reward = recordArcadeResult('win');
      setVictoryReward({ delta: reward.delta, multiplier: reward.multiplier });
    } else {
      setScore((s) => ({ ...s, p2Wins: s.p2Wins + 1 }));
      const reward = recordArcadeResult(mode === 'pvp' ? 'win' : 'loss');
      setVictoryReward({ delta: reward.delta, multiplier: reward.multiplier });
    }
  }, [effectiveWinner, humanSide, isGameOver, localOnlineColor, mode, phase]);

  useEffect(() => {
    if (phase !== 'playing' || mode !== 'ai' || isGameOver) return;
    if (currentState.turn !== aiSide) return;

    setAiThinking(true);
    const delayMs = prefersReducedMotion ? 160 : 320;

    aiTimerRef.current = window.setTimeout(() => {
      if (modeRef.current !== 'ai') {
        setAiThinking(false);
        return;
      }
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

  const canLocalActNow =
    phase === 'playing' &&
    !isGameOver &&
    !aiThinking &&
    (mode === 'pvp' ||
      (mode === 'ai' && currentState.turn === humanSide) ||
      (mode === 'online' &&
        onlineRoom.status === 'connected' &&
        localOnlineColor === currentState.turn));

  const legalMovesForSelected = useMemo(() => {
    if (!selectedSquare || isGameOver) return [];
    if (phase === 'playing' && !canLocalActNow) return [];
    return getLegalMovesFromSquare(currentState, selectedSquare.r, selectedSquare.c);
  }, [canLocalActNow, currentState, isGameOver, phase, selectedSquare]);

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

  const resetBoardForMatch = (nextHumanSide?: PieceColor, nextMode?: ChessPlayMode) => {
    const resolvedSide = nextHumanSide ?? humanSide;
    const resolvedMode = nextMode ?? mode;
    if (nextHumanSide) setHumanSide(nextHumanSide);
    const shouldFlip =
      resolvedMode === 'online'
        ? onlineRoom.role === 'guest'
        : resolvedMode === 'ai' && resolvedSide === 'b';
    resetBoardInternal(shouldFlip);
  };

  const handleStartMatch = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (mode === 'online' && onlineRoom.status !== 'connected') return;
    resetBoardForMatch();
    setPhase('playing');
  };

  const handleSelectHumanSide = (side: PieceColor) => {
    setHumanSide(side);
    setBoardFlipped(mode === 'ai' && side === 'b');
    setSelectedSquare(null);
  };

  const handleSwitchMode = (nextMode: ChessPlayMode) => {
    if (mode === 'online' && nextMode !== 'online') {
      onlineRoom.disconnect();
    }
    clearAITimer();
    modeRef.current = nextMode;
    setMode(nextMode);
    setScore({ p1Wins: 0, draws: 0, p2Wins: 0 });
    setBoardFlipped(nextMode === 'ai' && humanSide === 'b');
    setSelectedSquare(null);
    if (nextMode === 'online') {
      setPhase('setup');
    }
  };

  const commitMove = (move: ChessMove) => {
    const nextState = makeChessMove(currentState, move);
    setHistoryStates((prev) => [...prev, nextState]);
    setSelectedSquare(null);
    setPendingPromotionMoves(null);
    playChessSound(resolveSoundForState(nextState), soundMuted);

    if (mode === 'online' && onlineRoom.status === 'connected') {
      onlineRoom.sendAction({
        from: move.from,
        to: move.to,
        promotion: move.promotion,
      });
    }
  };

  const handleSquareClick = (r: number, c: number) => {
    if (pendingPromotionMoves) return;

    if (phase === 'setup') {
      if (mode === 'online') return;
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

    if (!canLocalActNow) return;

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
    if (mode === 'online' || aiThinking || pendingPromotionMoves || resignedWinner) return;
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
    if (mode === 'online') {
      if (onlineRoom.status !== 'connected' || !localOnlineColor) return;
      setResignedWinner(oppositeColor(localOnlineColor));
      onlineRoom.sendResign();
      playChessSound('gameover', soundMuted);
      return;
    }
    const winner = oppositeColor(currentState.turn);
    setResignedWinner(winner);
    playChessSound('gameover', soundMuted);
  };

  const handleRematch = () => {
    resetBoardForMatch();
    setPhase('playing');
    if (mode === 'online' && onlineRoom.status === 'connected') {
      onlineRoom.sendRematch(p1Display);
    }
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

    const isLocalTurn =
      mode === 'online'
        ? localOnlineColor === sideColor && isActiveTurn
        : mode === 'ai'
          ? sideColor === humanSide
          : isActiveTurn;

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
      isLocalTurn,
      capturedPieces,
      materialAdvantage: advantage,
      seriesWins: isWhite ? whiteSeriesWins : blackSeriesWins,
    };
  };

  const modeBadgeLabel =
    mode === 'online'
      ? 'Online 1v1'
      : mode === 'pvp'
        ? 'Lokal 2P'
        : `VS AI · ${aiDifficulty === 'hard' ? 'Hard' : 'Normal'}`;

  const canUndo =
    mode !== 'online' &&
    !aiThinking &&
    resignedWinner === null &&
    !pendingPromotionMoves &&
    (mode === 'ai'
      ? historyStates.length > (currentState.turn === humanSide ? 2 : 1)
      : historyStates.length > 1);

  return (
    <div className="relative max-w-[1520px] mx-auto w-full">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 z-0 rounded-3xl"
        style={{
          background:
            currentState.turn === 'w'
              ? 'radial-gradient(64% 58% at 36% 48%, rgba(223,200,166,0.16) 0%, rgba(185,141,97,0.08) 52%, transparent 82%)'
              : 'radial-gradient(64% 58% at 36% 48%, rgba(158,42,55,0.16) 0%, rgba(185,141,97,0.07) 52%, transparent 82%)',
        }}
      />

      <div
        className={`relative z-10 grid grid-cols-1 ${
          isFullscreen
            ? 'lg:grid-cols-[minmax(0,1fr)_270px] gap-4 items-center max-w-[1280px] mx-auto w-full'
            : 'xl:grid-cols-[minmax(0,1fr)_316px] items-start gap-6'
        }`}
      >
        {/* LEFT COLUMN — Significantly Wider Panoramic Staunton Wideboard Stage */}
        <div className="flex flex-col items-center min-w-0 w-full">
          <div
            style={
              isFullscreen
                ? {
                    maxWidth: isWideViewport
                      ? 'min(calc((100dvh - 172px) * 1.2), calc(100vw - 330px), 860px)'
                      : 'min(94vw, calc((100dvh - 230px) * 1.06))',
                  }
                : undefined
            }
            className={`w-full flex flex-col min-w-0 ${
              isFullscreen ? 'gap-2' : 'max-w-[min(96vw,1060px)] gap-3'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-champagne/85">
                {mode === 'online' && onlineRoom.status === 'connected'
                  ? `ONLINE 1V1 · LIVE (${whiteOwnerName} vs ${blackOwnerName})`
                  : 'STAUNTON WIDEBOARD · 120FPS GLIDE'}
              </span>
              <div
                role="group"
                aria-label="Pilih tema permukaan papan catur"
                className="inline-flex items-center gap-1 rounded-full border border-champagne/22 bg-obsidian/70 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setBoardTheme('walnut')}
                  aria-pressed={boardTheme === 'walnut'}
                  className={`px-2.5 py-1 rounded-full font-mono text-[9px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                    boardTheme === 'walnut'
                      ? 'bg-champagne text-obsidian font-medium'
                      : 'text-taupe hover:text-ivory'
                  }`}
                >
                  Walnut Marble
                </button>
                <button
                  type="button"
                  onClick={() => setBoardTheme('slate')}
                  aria-pressed={boardTheme === 'slate'}
                  className={`px-2.5 py-1 rounded-full font-mono text-[9px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                    boardTheme === 'slate'
                      ? 'bg-champagne text-obsidian font-medium'
                      : 'text-taupe hover:text-ivory'
                  }`}
                >
                  Smoked Espresso
                </button>
              </div>
            </div>

            <PlayerBar {...getPlayerProps(topColor)} />

            {/* Tiered Luxury Tabletop Frame with Dual Champagne Hairline & Corner Ticks */}
            <div className="glass-prism-card relative rounded-2xl p-2.5 sm:p-3.5 select-none">
              <div className="relative z-10 rounded-xl border border-champagne/42 bg-linear-to-br from-[#291C15] via-[#1D140F] to-[#130C09] p-3 sm:p-4 shadow-[inset_0_1px_0_rgba(235,214,182,0.26),0_28px_72px_rgba(8,5,4,0.68)]">
                {/* Architectural Double Hairline & Geometric Corner Ticks */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[5px] rounded-[9px] border border-champagne/15"
                />
                <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 size-2.5 border-t border-l border-champagne/55" />
                <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 size-2.5 border-t border-r border-champagne/55" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 size-2.5 border-b border-l border-champagne/55" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 size-2.5 border-b border-r border-champagne/55" />

                <div className="relative z-10 grid grid-cols-[16px_minmax(0,1fr)] gap-1.5 sm:gap-2 items-stretch">
                  {/* Exterior Rank Labels (1–8) */}
                  <div
                    aria-hidden="true"
                    className="grid grid-rows-[repeat(8,minmax(0,1fr))] h-full select-none"
                  >
                    {renderedRows.map((r) => (
                      <span
                        key={`rank-${r}`}
                        className="flex items-center justify-center font-mono text-[9px] sm:text-[10px] tracking-wider text-champagne/72"
                      >
                        {8 - r}
                      </span>
                    ))}
                  </div>

                  {/* LOCKED PANORAMIC WIDEBOARD CORE — Strictly Decoupled 2-Layer Zero-Collapse Grid */}
                  <div className="relative w-full aspect-[1.06/1] sm:aspect-[1.28/1] rounded-lg border border-champagne/42 shadow-[inset_0_0_0_1px_rgba(223,200,166,0.18),0_14px_34px_rgba(0,0,0,0.54)] overflow-hidden">
                    {/* LAYER 1: Locked 8x8 Rectangular Grid (Zero Piece SVGs inside) */}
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
                              mode !== 'online' &&
                              Boolean(piece && (piece.color === 'w' || mode === 'pvp'))) ||
                            (canLocalActNow &&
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
                              className={`group relative w-full h-full min-w-0 min-h-0 overflow-hidden flex items-center justify-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-champagne ${
                                isLightSq
                                  ? boardTheme === 'walnut'
                                    ? 'bg-linear-to-br from-[#F4EBDC] via-[#ECE0CC] to-[#DFCEB2] shadow-[inset_0_1px_0_rgba(255,252,246,0.5),inset_0_0_0_0.5px_rgba(142,107,75,0.20)]'
                                    : 'bg-linear-to-br from-[#E6DED3] via-[#DAD0C2] to-[#CCC0AF] shadow-[inset_0_1px_0_rgba(255,252,246,0.45),inset_0_0_0_0.5px_rgba(95,78,65,0.22)]'
                                  : boardTheme === 'walnut'
                                    ? 'bg-linear-to-br from-[#37261E] via-[#2B1D17] to-[#201510] shadow-[inset_0_1px_0_rgba(223,200,166,0.10),inset_0_0_0_0.5px_rgba(223,200,166,0.08)]'
                                    : 'bg-linear-to-br from-[#2C2521] via-[#221C19] to-[#181311] shadow-[inset_0_1px_0_rgba(223,200,166,0.09),inset_0_0_0_0.5px_rgba(223,200,166,0.07)]'
                              } ${
                                isSelected
                                  ? 'ring-2 ring-inset ring-[#DFC8A6] brightness-105'
                                  : ''
                              } ${canInteract ? 'cursor-pointer' : 'cursor-default'}`}
                            >
                              {isSelected && (
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 z-[3] bg-[#DFC8A6]/26"
                                />
                              )}

                              {(isLastFrom || isLastTo) && (
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 z-[4] bg-[#B98D61]/30 shadow-[inset_0_0_0_1px_rgba(223,200,166,0.44)]"
                                />
                              )}

                              {isCheckedKing && (
                                <motion.span
                                  aria-hidden="true"
                                  initial={{ opacity: 0.72 }}
                                  animate={
                                    prefersReducedMotion
                                      ? { opacity: 0.85 }
                                      : { opacity: [0.58, 0.96, 0.58] }
                                  }
                                  transition={{
                                    duration: 1.4,
                                    repeat: Infinity,
                                    ease: 'easeInOut',
                                  }}
                                  className="pointer-events-none absolute inset-0 z-[5] bg-radial from-[#A62C39]/92 via-[#6B1923]/68 to-transparent"
                                />
                              )}

                              {/* Landing Pulse & Subtle Capture Spark Burst */}
                              <AnimatePresence>
                                {isLastTo && !prefersReducedMotion && (
                                  <motion.span
                                    key={`pulse-${currentState.moveHistory.length}`}
                                    aria-hidden="true"
                                    initial={{ scale: 0.4, opacity: 0.9 }}
                                    animate={{ scale: 1.22, opacity: 0 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.52, ease: EASE_LUXURY }}
                                    className={`pointer-events-none absolute inset-[10%] z-[6] rounded-full border-2 ${
                                      currentState.lastMove?.captured
                                        ? 'border-[#D95967]'
                                        : 'border-[#DFC8A6]'
                                    }`}
                                  />
                                )}
                              </AnimatePresence>

                              {isLegalTarget && !isLegalCapture && (
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none relative z-20 size-2.5 sm:size-3 rounded-full bg-[#DFC8A6]/90 border border-[#261B16]/55 shadow-[0_0_10px_rgba(223,200,166,0.62)] transition-transform duration-150 group-hover:scale-125"
                                />
                              )}

                              {isLegalCapture && (
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-1.5 z-20 transition-transform duration-150 group-hover:scale-95"
                                >
                                  <span className="absolute top-0 left-0 size-2.5 border-t-2 border-l-2 border-[#B43443]" />
                                  <span className="absolute top-0 right-0 size-2.5 border-t-2 border-r-2 border-[#B43443]" />
                                  <span className="absolute bottom-0 left-0 size-2.5 border-b-2 border-l-2 border-[#B43443]" />
                                  <span className="absolute bottom-0 right-0 size-2.5 border-b-2 border-r-2 border-[#B43443]" />
                                </span>
                              )}
                            </button>
                          );
                        }),
                      )}
                    </div>

                    {/* LAYER 2: Decoupled GPU Smooth-Glide Pieces (Pure x/y transform keyed by persistent piece.id) */}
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
                              initial={false}
                              animate={{
                                x: `${displayCol * 100}%`,
                                y: `${displayRow * 100}%`,
                              }}
                              exit={
                                prefersReducedMotion
                                  ? { opacity: 0 }
                                  : {
                                      opacity: 0,
                                      transition: { duration: 0.2, ease: EASE_LUXURY },
                                    }
                              }
                              transition={
                                prefersReducedMotion
                                  ? { duration: 0.08 }
                                  : PIECE_GLIDE_SPRING
                              }
                              style={{ width: '12.5%', height: '12.5%' }}
                              className={`absolute top-0 left-0 flex items-center justify-center will-change-transform ${
                                isElevated ? 'z-30' : 'z-10'
                              }`}
                            >
                              {/* Strictly 1:1 Aspect-Locked Collector Piece (inner scale never interrupts x/y glide) */}
                              <motion.div
                                animate={
                                  prefersReducedMotion
                                    ? undefined
                                    : {
                                        scale: isSelected ? 1.09 : 1,
                                        y: isSelected ? -2 : 0,
                                      }
                                }
                                transition={{ duration: 0.2, ease: EASE_LUXURY }}
                                className={`h-[88%] aspect-square w-auto mx-auto transition-[filter] duration-200 ${
                                  isSelected
                                    ? 'drop-shadow-[0_10px_14px_rgba(8,5,4,0.68)]'
                                    : 'drop-shadow-[0_5px_9px_rgba(10,6,4,0.52)]'
                                }`}
                              >
                                <ChessPieceSvg type={piece.type} color={piece.color} />
                              </motion.div>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Exterior File Labels (A–H) */}
                  <div aria-hidden="true" />
                  <div
                    aria-hidden="true"
                    className="grid grid-cols-[repeat(8,minmax(0,1fr))] pt-1 select-none"
                  >
                    {renderedCols.map((c) => (
                      <span
                        key={`file-${c}`}
                        className="flex items-center justify-center font-mono text-[9px] sm:text-[10px] tracking-wider uppercase text-champagne/72"
                      >
                        {FILES_UPPER[c]}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pawn Promotion Modal Overlay */}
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

              {/* End-of-Match Victory Celebration + 120FPS Fireworks */}
              <VictoryCelebration
                open={isGameOver && !bannerDismissed}
                eyebrow={
                  resignedWinner
                    ? 'MATCH CONCEDED'
                    : currentState.status === 'checkmate'
                      ? 'KEMENANGAN · SKAKMAT'
                      : 'SERI / DRAW'
                }
                title={
                  effectiveWinner
                    ? `${
                        effectiveWinner === 'w' ? whiteOwnerName : blackOwnerName
                      } Menang`
                    : 'Pertandingan Seri'
                }
                subtitle={
                  resignedWinner
                    ? 'Salah satu pemain menyatakan menyerah.'
                    : currentState.status === 'stalemate'
                      ? 'Tidak ada langkah legal tersisa tanpa skak.'
                      : currentState.status === 'draw_insufficient'
                        ? 'Materi di papan tidak cukup untuk skakmat.'
                        : 'Raja lawan tidak punya petak aman tersisa.'
                }
                pointsDelta={victoryReward.delta}
                multiplier={victoryReward.multiplier}
                isDraw={!effectiveWinner}
                soundMuted={soundMuted}
                onRematch={handleRematch}
                onDismiss={() => setBannerDismissed(true)}
                secondaryAction={
                  mode !== 'online' ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (mode === 'ai') {
                          resetBoardForMatch(oppositeColor(humanSide));
                        } else {
                          setBoardFlipped((prev) => !prev);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-full border border-champagne/35 text-champagne font-mono text-[11px] tracking-[0.14em] uppercase hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
                    >
                      <ArrowLeftRight className="size-3.5" aria-hidden="true" />
                      <span>{mode === 'ai' ? 'Tukar Sisi' : 'Putar'}</span>
                    </button>
                  ) : undefined
                }
              />
            </div>

            <PlayerBar {...getPlayerProps(bottomColor)} />
          </div>
        </div>

        {/* RIGHT COLUMN — Clean Simplified Studio Panel (Setup <-> Match Dossier) */}
        <aside
          className={`glass-prism-card rounded-2xl p-4 sm:p-5 flex flex-col w-full ${
            isFullscreen ? 'lg:max-h-[calc(100dvh-84px)] lg:overflow-y-auto overscroll-contain' : ''
          }`}
        >
          <AnimatePresence mode="wait">
            {phase === 'setup' ? (
              <motion.div
                key="chess-setup"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0.1 : 0.22, ease: EASE_LUXURY }}
                className="relative z-10 flex flex-col gap-4"
              >
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-champagne/15">
                  <div>
                    <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-champagne">
                      ATELIER CHESS
                    </span>
                    <h2 className="font-serif text-xl font-light text-ivory">
                      Pengaturan Laga
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSoundMuted((m) => !m)}
                    aria-label={soundMuted ? 'Aktifkan suara' : 'Bisukan suara'}
                    title={soundMuted ? 'Suara Mati' : 'Suara Aktif'}
                    className="size-10 rounded-lg border border-champagne/20 bg-obsidian/60 flex items-center justify-center text-champagne hover:border-champagne cursor-pointer transition-colors"
                  >
                    {soundMuted ? (
                      <VolumeX className="size-4" aria-hidden="true" />
                    ) : (
                      <Volume2 className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {/* 3-Way Mode Selector: VS AI | Lokal | Online */}
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'ai', label: 'VS AI', icon: Cpu },
                      { id: 'pvp', label: 'Lokal', icon: Users },
                      { id: 'online', label: 'Online', icon: Radio },
                    ] as const
                  ).map(({ id, label, icon: Icon }) => {
                    const active = mode === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleSwitchMode(id)}
                        aria-pressed={active}
                        className={`min-h-[44px] px-2.5 py-2 rounded-xl border font-mono text-[10px] tracking-[0.12em] uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          active
                            ? 'bg-champagne border-champagne text-obsidian font-medium'
                            : 'bg-obsidian/60 border-champagne/18 text-ivory/80 hover:border-champagne/45'
                        }`}
                      >
                        <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                {mode === 'online' ? (
                  <OnlineLobbyBar
                    room={onlineRoom}
                    localName={player1Name}
                    onLocalNameChange={setPlayer1Name}
                    initialRoomCode={initialRoomCode}
                    onEnsureOnlineMode={() => {
                      clearAITimer();
                      modeRef.current = 'online';
                      setMode('online');
                    }}
                    onFallbackLocal={() => handleSwitchMode('pvp')}
                    onFallbackAI={() => handleSwitchMode('ai')}
                  />
                ) : mode === 'ai' ? (
                  <div className="space-y-3.5">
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
                                ? 'bg-champagne border-champagne text-obsidian font-medium'
                                : 'bg-obsidian/60 border-champagne/20 text-champagne hover:border-champagne/50'
                            }`}
                          >
                            {level === 'hard' ? 'AI Hard' : 'AI Normal'}
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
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
                            ? 'bg-espresso border-champagne text-ivory font-medium'
                            : 'bg-obsidian/60 border-champagne/20 text-champagne hover:border-champagne/50'
                        }`}
                      >
                        <span className="size-4 shrink-0">
                          <ChessPieceSvg type="k" color="b" />
                        </span>
                        <span>Ebony</span>
                      </button>
                    </div>

                    <label className="block space-y-1">
                      <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-taupe">
                        Nama Pemain
                      </span>
                      <input
                        type="text"
                        maxLength={20}
                        value={player1Name}
                        onChange={(e) => setPlayer1Name(e.target.value)}
                        placeholder="Aflan"
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-obsidian/80 border border-champagne/25 text-sm text-ivory placeholder:text-taupe/55 focus:outline-none focus:border-champagne"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => handleStartMatch()}
                      data-cursor="play"
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-3 rounded-full bg-champagne text-obsidian font-mono text-xs tracking-[0.16em] uppercase font-medium hover:bg-ivory active:scale-[0.98] transition-all cursor-pointer shadow-[0_10px_24px_rgba(10,7,5,0.32)]"
                    >
                      <Play className="size-3.5 fill-current" aria-hidden="true" />
                      <span>Mulai Pertandingan</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="block space-y-1">
                      <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-champagne">
                        Champagne (Pemain 1)
                      </span>
                      <input
                        type="text"
                        maxLength={20}
                        value={player1Name}
                        onChange={(e) => setPlayer1Name(e.target.value)}
                        placeholder="Aflan"
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-obsidian/80 border border-champagne/25 text-sm text-ivory placeholder:text-taupe/55 focus:outline-none focus:border-champagne"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-taupe">
                        Burgundy (Pemain 2)
                      </span>
                      <input
                        type="text"
                        maxLength={20}
                        value={player2Name}
                        onChange={(e) => setPlayer2Name(e.target.value)}
                        placeholder="Ata"
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-obsidian/80 border border-[#9E2A37]/55 text-sm text-ivory placeholder:text-taupe/55 focus:outline-none focus:border-champagne"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => handleStartMatch()}
                      data-cursor="play"
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-3 rounded-full bg-champagne text-obsidian font-mono text-xs tracking-[0.16em] uppercase font-medium hover:bg-ivory active:scale-[0.98] transition-all cursor-pointer shadow-[0_10px_24px_rgba(10,7,5,0.32)]"
                    >
                      <Play className="size-3.5 fill-current" aria-hidden="true" />
                      <span>Mulai Duel Lokal</span>
                    </button>
                  </div>
                )}

                {mode !== 'online' && (
                  <p className="text-[11px] text-taupe/80 leading-relaxed">
                    Sentuh langsung bidak di papan untuk langsung memulai permainan.
                  </p>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="chess-dossier"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0.1 : 0.22, ease: EASE_LUXURY }}
                className="relative z-10 flex flex-col gap-4"
              >
                {mode === 'online' && (
                  <OnlineLobbyBar
                    room={onlineRoom}
                    localName={player1Name}
                    onLocalNameChange={setPlayer1Name}
                    initialRoomCode={initialRoomCode}
                    onEnsureOnlineMode={() => {
                      clearAITimer();
                      modeRef.current = 'online';
                      setMode('online');
                    }}
                    onFallbackLocal={() => handleSwitchMode('pvp')}
                    onFallbackAI={() => handleSwitchMode('ai')}
                  />
                )}

                {/* BLOK 1 — Compact Scoreboard + Mode Strip + Slim Eval Bar */}
                <div className="space-y-3 pb-3 border-b border-champagne/15">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full border border-champagne/25 bg-obsidian/70 font-mono text-[9px] tracking-[0.16em] uppercase text-champagne">
                      {modeBadgeLabel}
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-taupe tabular-nums">
                      BABAK {currentState.fullMoveNumber} · EVAL {evalTelemetry.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 rounded-xl border border-champagne/18 bg-obsidian/70 py-2 px-1 text-center">
                    <div className="min-w-0 px-1">
                      <span className="block font-mono text-[9px] tracking-[0.12em] uppercase text-taupe truncate">
                        {p1Display}
                      </span>
                      <span className="font-serif text-xl text-champagne tabular-nums">
                        {score.p1Wins}
                      </span>
                    </div>
                    <div className="border-x border-champagne/12 px-1">
                      <span className="block font-mono text-[9px] tracking-[0.12em] uppercase text-taupe">
                        Seri
                      </span>
                      <span className="font-serif text-xl text-ivory/80 tabular-nums">
                        {score.draws}
                      </span>
                    </div>
                    <div className="min-w-0 px-1">
                      <span className="block font-mono text-[9px] tracking-[0.12em] uppercase text-taupe truncate">
                        {mode === 'ai' ? 'AMDZ AI' : p2Display}
                      </span>
                      <span className="font-serif text-xl text-champagne tabular-nums">
                        {score.p2Wins}
                      </span>
                    </div>
                  </div>

                  {/* Integrated Slim Horizontal Evaluation Bar */}
                  <div
                    className="h-1.5 w-full rounded-full overflow-hidden bg-[#4C1219] border border-champagne/20"
                    aria-label={`Evaluasi posisi ${evalTelemetry.label}`}
                  >
                    <motion.div
                      animate={{ width: `${evalTelemetry.champPct}%` }}
                      transition={{
                        duration: prefersReducedMotion ? 0.1 : 0.4,
                        ease: EASE_LUXURY,
                      }}
                      className="h-full bg-linear-to-r from-[#DFC8A6] to-[#FAF5EC]"
                    />
                  </div>
                </div>

                {mode === 'online' && (
                  <OnlineLobbyBar
                    room={onlineRoom}
                    localName={player1Name}
                    onLocalNameChange={setPlayer1Name}
                    initialRoomCode={initialRoomCode}
                    onFallbackLocal={() => {
                      handleSwitchMode('pvp');
                      setPhase('playing');
                    }}
                    onFallbackAI={() => {
                      handleSwitchMode('ai');
                      setPhase('playing');
                    }}
                  />
                )}

                {/* BLOK 2 — Clean Single-Row 6-Icon Precision Toolbar */}
                <div
                  role="toolbar"
                  aria-label="Kontrol pertandingan catur"
                  className="grid grid-cols-6 gap-1.5"
                >
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={!canUndo}
                    title="Undo langkah"
                    aria-label="Undo langkah"
                    className="min-h-[44px] rounded-xl border border-champagne/22 bg-obsidian/65 flex items-center justify-center text-champagne hover:border-champagne hover:text-ivory disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <Undo2 className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setBoardFlipped((prev) => !prev)}
                    aria-pressed={boardFlipped}
                    title="Putar papan"
                    aria-label="Putar papan"
                    className="min-h-[44px] rounded-xl border border-champagne/22 bg-obsidian/65 flex items-center justify-center text-champagne hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
                  >
                    <ArrowLeftRight className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSoundMuted((prev) => !prev)}
                    aria-pressed={!soundMuted}
                    title={soundMuted ? 'Aktifkan suara' : 'Bisukan suara'}
                    aria-label={soundMuted ? 'Aktifkan suara' : 'Bisukan suara'}
                    className="min-h-[44px] rounded-xl border border-champagne/22 bg-obsidian/65 flex items-center justify-center text-champagne hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
                  >
                    {soundMuted ? (
                      <VolumeX className="size-4" aria-hidden="true" />
                    ) : (
                      <Volume2 className="size-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleRematch}
                    title="Tanding ulang"
                    aria-label="Tanding ulang"
                    className="min-h-[44px] rounded-xl border border-champagne/22 bg-obsidian/65 flex items-center justify-center text-champagne hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleResign}
                    disabled={aiThinking || isGameOver}
                    title="Menyerah"
                    aria-label="Menyerah"
                    className="min-h-[44px] rounded-xl border border-[#9E2A37]/60 bg-obsidian/65 flex items-center justify-center text-[#E49AA2] hover:bg-[#7A2029] hover:text-ivory disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <Flag className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearAITimer();
                      setPhase('setup');
                    }}
                    title="Pengaturan mode"
                    aria-label="Pengaturan mode"
                    className="min-h-[44px] rounded-xl border border-champagne/30 bg-espresso flex items-center justify-center text-ivory hover:border-champagne cursor-pointer transition-colors"
                  >
                    <Settings2 className="size-4" aria-hidden="true" />
                  </button>
                </div>

                {/* BLOK 3 — Clean 2-Column Move History */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-taupe">
                      RIWAYAT LANGKAH
                    </p>
                    <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-champagne/80">
                      {currentState.turn === 'w' ? 'Champagne' : 'Burgundy'}
                    </span>
                  </div>
                  <div
                    ref={moveLogRef}
                    data-lenis-prevent
                    className="min-h-[210px] max-h-[340px] lg:max-h-[400px] overflow-y-auto overscroll-contain rounded-xl border border-champagne/18 bg-obsidian/70 p-3 font-mono text-xs tabular-nums space-y-1"
                  >
                    {movePairs.length === 0 ? (
                      <p className="text-taupe/70 text-[11px] leading-relaxed">
                        Belum ada langkah. Sentuh bidak Champagne untuk membuka permainan.
                      </p>
                    ) : (
                      movePairs.map((pair, idx) => {
                        const isLatest = idx === movePairs.length - 1;
                        return (
                          <div
                            key={pair.moveNum}
                            className={`grid grid-cols-[2.2rem_1fr_1fr] gap-2 px-1.5 py-1 rounded border-b border-champagne/8 last:border-b-0 ${
                              isLatest ? 'bg-champagne/10' : ''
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
