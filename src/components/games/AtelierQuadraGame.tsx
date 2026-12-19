import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Cpu,
  Radio,
  RotateCcw,
  RotateCw,
  Undo2,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { OnlineLobbyBar } from '@/components/games/OnlineLobbyBar';
import { VictoryCelebration } from '@/components/games/VictoryCelebration';
import { useOnlineRoom } from '@/hooks/useOnlineRoom';
import { recordArcadeResult } from '@/lib/games/arcadeScore';
import { playChessSound } from '@/lib/games/chessSound';
import type { OnlineMessage } from '@/lib/games/onlineRoom';
import {
  applyQuadraPlacement,
  applyQuadraRotation,
  applyQuadraTurn,
  chooseQuadraAIMove,
  createInitialQuadraState,
  oppositeQuadraPlayer,
  type QuadraAIDifficulty,
  type QuadraDirection,
  type QuadraPlayer,
  type QuadraQuadrant,
  type QuadraState,
  type QuadraTurnAction,
} from '@/lib/games/quadraEngine';
import { EASE_LUXURY } from '@/utils/motion';

type QuadraPlayMode = 'ai' | 'pvp' | 'online';

interface AtelierQuadraGameProps {
  initialRoomCode?: string | null;
  isFullscreen?: boolean;
}

const QUADRANT_META: ReadonlyArray<{
  id: QuadraQuadrant;
  label: string;
  r0: number;
  c0: number;
}> = [
  { id: 0, label: 'TL', r0: 0, c0: 0 },
  { id: 1, label: 'TR', r0: 0, c0: 3 },
  { id: 2, label: 'BL', r0: 3, c0: 0 },
  { id: 3, label: 'BR', r0: 3, c0: 3 },
];

/**
 * Atelier Quadra — 6x6 Rotating-Quadrant Strategy Duel (Inspired by Pentago):
 * - 4 independent 3x3 architectural marble quadrants (`TL, TR, BL, BR`).
 * - Step 1: Place 1 sculpted orb (`Champagne Pearl` vs `Smoked Obsidian-Bronze`).
 * - Step 2: Rotate any quadrant 90deg CW or CCW with silky GPU spring rotation.
 * - First to align 5 in a row wins. Supports VS AI (Normal/Hard), Local 2P & Online 1v1.
 */
export const AtelierQuadraGame: React.FC<AtelierQuadraGameProps> = ({
  initialRoomCode = null,
  isFullscreen = false,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const [mode, setMode] = useState<QuadraPlayMode>(() =>
    initialRoomCode ? 'online' : 'ai',
  );
  const [aiDifficulty, setAiDifficulty] = useState<QuadraAIDifficulty>('normal');
  const [player1Name, setPlayer1Name] = useState('Aflan');
  const [player2Name, setPlayer2Name] = useState('Ata');
  const [soundMuted, setSoundMuted] = useState(false);

  const [history, setHistory] = useState<QuadraState[]>([createInitialQuadraState()]);
  const [resignedWinner, setResignedWinner] = useState<QuadraPlayer | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [victoryReward, setVictoryReward] = useState({ delta: 0, multiplier: 1 });
  const [score, setScore] = useState({ p1: 0, draws: 0, p2: 0 });
  const [aiThinking, setAiThinking] = useState(false);

  // Smooth GPU twist feedback before committing rotated grid
  const [twisting, setTwisting] = useState<{
    quadrant: QuadraQuadrant;
    angle: number;
  } | null>(null);

  const historyRef = useRef<QuadraState[]>(history);
  const modeRef = useRef<QuadraPlayMode>(mode);
  const soundMutedRef = useRef(soundMuted);
  const aiTimerRef = useRef<number | null>(null);
  const twistTimerRef = useRef<number | null>(null);
  const matchIdRef = useRef(1);
  const scoredMatchRef = useRef(0);
  const pendingPlacementRef = useRef<{ r: number; c: number } | null>(null);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    soundMutedRef.current = soundMuted;
  }, [soundMuted]);

  const currentState = history[history.length - 1];
  const effectiveWinner = resignedWinner ?? currentState.winner;
  const isGameOver = effectiveWinner !== null;

  const clearTimers = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    if (twistTimerRef.current !== null) {
      window.clearTimeout(twistTimerRef.current);
      twistTimerRef.current = null;
    }
    setAiThinking(false);
    setTwisting(null);
  }, []);

  const resetBoard = useCallback(() => {
    clearTimers();
    matchIdRef.current += 1;
    pendingPlacementRef.current = null;
    setHistory([createInitialQuadraState()]);
    setResignedWinner(null);
    setBannerDismissed(false);
    setVictoryReward({ delta: 0, multiplier: 1 });
  }, [clearTimers]);

  const animateAndCommitRotation = useCallback(
    (
      baseState: QuadraState,
      quadrant: QuadraQuadrant,
      direction: QuadraDirection,
      afterCommit?: (nextState: QuadraState) => void,
    ) => {
      const next = applyQuadraRotation(baseState, quadrant, direction);
      if (!next) return;

      if (prefersReducedMotion) {
        setHistory((prev) => [...prev, next]);
        playChessSound(next.winner ? 'gameover' : 'wall', soundMutedRef.current);
        afterCommit?.(next);
        return;
      }

      setTwisting({ quadrant, angle: direction === 'cw' ? 90 : -90 });
      playChessSound('wall', soundMutedRef.current);

      if (twistTimerRef.current !== null) {
        window.clearTimeout(twistTimerRef.current);
      }
      twistTimerRef.current = window.setTimeout(() => {
        twistTimerRef.current = null;
        setTwisting(null);
        setHistory((prev) => [...prev, next]);
        if (next.winner) {
          playChessSound('gameover', soundMutedRef.current);
        }
        afterCommit?.(next);
      }, 280);
    },
    [prefersReducedMotion],
  );

  const handleOnlineMessage = useCallback(
    (msg: OnlineMessage<QuadraTurnAction>) => {
      if (msg.type === 'action') {
        const latest = historyRef.current[historyRef.current.length - 1];
        const placed = applyQuadraPlacement(latest, msg.payload.row, msg.payload.col);
        if (!placed) return;
        if (placed.winner !== null) {
          setHistory((prev) => [...prev, placed]);
          playChessSound('gameover', soundMutedRef.current);
          return;
        }
        setHistory((prev) => [...prev, placed]);
        animateAndCommitRotation(placed, msg.payload.quadrant, msg.payload.direction);
      } else if (msg.type === 'resign') {
        setResignedWinner(msg.by === 'host' ? 'p2' : 'p1');
        playChessSound('gameover', soundMutedRef.current);
      } else if (msg.type === 'rematch' || msg.type === 'reset') {
        resetBoard();
      }
    },
    [animateAndCommitRotation, resetBoard],
  );

  const onlineRoom = useOnlineRoom<QuadraTurnAction>({
    game: 'quadra',
    onMessage: handleOnlineMessage,
  });

  const wasOnlineConnectedRef = useRef(false);

  useEffect(() => {
    const isNowConnected = mode === 'online' && onlineRoom.status === 'connected';
    if (isNowConnected && !wasOnlineConnectedRef.current) {
      resetBoard();
    }
    wasOnlineConnectedRef.current = isNowConnected;
  }, [mode, onlineRoom.status, resetBoard]);

  useEffect(() => {
    if (initialRoomCode) {
      modeRef.current = 'online';
      setMode('online');
    }
  }, [initialRoomCode]);

  // Score tally once per completed match + cross-game Arcade session score
  useEffect(() => {
    if (!isGameOver || !effectiveWinner) return;
    if (scoredMatchRef.current === matchIdRef.current) return;
    scoredMatchRef.current = matchIdRef.current;

    setScore((prev) => ({
      p1: prev.p1 + (effectiveWinner === 'p1' ? 1 : 0),
      draws: prev.draws + (effectiveWinner === 'draw' ? 1 : 0),
      p2: prev.p2 + (effectiveWinner === 'p2' ? 1 : 0),
    }));

    if (effectiveWinner === 'draw') {
      const reward = recordArcadeResult('draw');
      setVictoryReward({ delta: reward.delta, multiplier: reward.multiplier });
    } else {
      const localSide: QuadraPlayer =
        mode === 'online'
          ? onlineRoom.role === 'guest'
            ? 'p2'
            : 'p1'
          : 'p1';
      const outcome =
        mode === 'pvp' || effectiveWinner === localSide ? 'win' : 'loss';
      const reward = recordArcadeResult(outcome);
      setVictoryReward({ delta: reward.delta, multiplier: reward.multiplier });
    }
  }, [effectiveWinner, isGameOver, mode, onlineRoom.role]);

  // Hard-guarded AI execution (100% impossible while in Online or Local mode)
  useEffect(() => {
    if (mode !== 'ai' || isGameOver || twisting !== null) return;
    if (currentState.turn !== 'p2' || currentState.step !== 'place') return;

    setAiThinking(true);
    const delayMs = prefersReducedMotion ? 160 : 320;
    aiTimerRef.current = window.setTimeout(() => {
      if (modeRef.current !== 'ai') {
        setAiThinking(false);
        return;
      }
      const latest = historyRef.current[historyRef.current.length - 1];
      const action = chooseQuadraAIMove(latest, aiDifficulty);
      if (!action) {
        setAiThinking(false);
        return;
      }
      const placed = applyQuadraPlacement(latest, action.row, action.col);
      if (!placed) {
        setAiThinking(false);
        return;
      }
      setHistory((prev) => [...prev, placed]);
      playChessSound(placed.winner ? 'gameover' : 'move', soundMutedRef.current);

      if (placed.winner !== null) {
        setAiThinking(false);
        return;
      }

      aiTimerRef.current = window.setTimeout(() => {
        if (modeRef.current !== 'ai') {
          setAiThinking(false);
          return;
        }
        animateAndCommitRotation(placed, action.quadrant, action.direction, () => {
          setAiThinking(false);
        });
      }, prefersReducedMotion ? 80 : 240);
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
    animateAndCommitRotation,
    currentState.step,
    currentState.turn,
    isGameOver,
    mode,
    prefersReducedMotion,
    twisting,
  ]);

  // Clean unmount teardown
  useEffect(() => () => clearTimers(), [clearTimers]);

  const localOnlinePlayer: QuadraPlayer | null =
    mode === 'online'
      ? onlineRoom.role === 'host'
        ? 'p1'
        : onlineRoom.role === 'guest'
          ? 'p2'
          : null
      : null;

  const canLocalAct =
    !isGameOver &&
    !aiThinking &&
    twisting === null &&
    (mode === 'pvp' ||
      (mode === 'ai' && currentState.turn === 'p1') ||
      (mode === 'online' &&
        onlineRoom.status === 'connected' &&
        localOnlinePlayer === currentState.turn));

  const winningSet = useMemo(() => {
    const set = new Set<string>();
    for (const cell of currentState.winningCells) {
      set.add(`${cell.r}-${cell.c}`);
    }
    return set;
  }, [currentState.winningCells]);

  const handleCellClick = (row: number, col: number) => {
    if (!canLocalAct || currentState.step !== 'place') return;
    const placed = applyQuadraPlacement(currentState, row, col);
    if (!placed) return;

    pendingPlacementRef.current = { r: row, c: col };
    setHistory((prev) => [...prev, placed]);
    playChessSound(placed.winner ? 'gameover' : 'move', soundMuted);

    // If placement won immediately before rotation, sync immediately in Online mode
    if (placed.winner !== null && mode === 'online' && onlineRoom.status === 'connected') {
      onlineRoom.sendAction({ row, col, quadrant: 0, direction: 'cw' });
      pendingPlacementRef.current = null;
    }
  };

  const handleRotateQuadrant = (
    quadrant: QuadraQuadrant,
    direction: QuadraDirection,
  ) => {
    if (!canLocalAct || currentState.step !== 'rotate') return;
    const placedCoord = pendingPlacementRef.current ?? currentState.lastPlaced;

    animateAndCommitRotation(currentState, quadrant, direction, () => {
      if (
        mode === 'online' &&
        onlineRoom.status === 'connected' &&
        placedCoord
      ) {
        onlineRoom.sendAction({
          row: placedCoord.r,
          col: placedCoord.c,
          quadrant,
          direction,
        });
      }
      pendingPlacementRef.current = null;
    });
  };

  const handleSwitchMode = (nextMode: QuadraPlayMode) => {
    if (mode === 'online' && nextMode !== 'online') {
      onlineRoom.disconnect();
    }
    clearTimers();
    modeRef.current = nextMode;
    setMode(nextMode);
    setScore({ p1: 0, draws: 0, p2: 0 });
    resetBoard();
  };

  const handleUndo = () => {
    if (mode === 'online' || aiThinking || twisting !== null || resignedWinner) return;
    if (history.length <= 1) return;
    // Step back cleanly to the last placement turn
    let idx = history.length - 2;
    if (mode === 'ai') {
      while (idx > 0 && (history[idx].turn !== 'p1' || history[idx].step !== 'place')) {
        idx -= 1;
      }
    }
    pendingPlacementRef.current = null;
    setHistory((prev) => prev.slice(0, idx + 1));
  };

  const handleRematch = () => {
    resetBoard();
    if (mode === 'online' && onlineRoom.status === 'connected') {
      onlineRoom.sendRematch(player1Name.trim() || 'Aflan');
    }
  };

  const handleResign = () => {
    if (aiThinking || isGameOver) return;
    if (mode === 'online') {
      if (onlineRoom.status !== 'connected' || !localOnlinePlayer) return;
      setResignedWinner(oppositeQuadraPlayer(localOnlinePlayer));
      onlineRoom.sendResign();
      playChessSound('gameover', soundMuted);
    } else {
      setResignedWinner(oppositeQuadraPlayer(currentState.turn));
      playChessSound('gameover', soundMuted);
    }
  };

  const p1Label =
    mode === 'online'
      ? onlineRoom.role === 'guest'
        ? onlineRoom.opponentName
        : player1Name.trim() || 'Aflan'
      : player1Name.trim() || 'Aflan';

  const p2Label =
    mode === 'ai'
      ? `AMDZ AI (${aiDifficulty === 'hard' ? 'Hard' : 'Normal'})`
      : mode === 'online'
        ? onlineRoom.role === 'guest'
          ? player1Name.trim() || 'Aflan'
          : onlineRoom.opponentName
        : player2Name.trim() || 'Ata';

  const activeName = currentState.turn === 'p1' ? p1Label : p2Label;

  // Unused atomic turn helper reference check kept clean for strict TS
  void applyQuadraTurn;

  return (
    <div className="relative max-w-[1520px] mx-auto w-full">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 z-0 rounded-3xl"
        style={{
          background:
            'radial-gradient(62% 56% at 36% 48%, rgba(223,200,166,0.13) 0%, rgba(185,141,97,0.06) 54%, transparent 82%)',
        }}
      />

      <div
        className={`relative z-10 grid grid-cols-1 ${
          isFullscreen
            ? 'lg:grid-cols-[minmax(0,1fr)_270px] gap-4 items-center max-w-[1280px] mx-auto w-full'
            : 'xl:grid-cols-[minmax(0,1fr)_340px] items-start gap-6 xl:gap-8'
        }`}
      >
        {/* LEFT COLUMN — 6x6 Four-Quadrant Architectural Marble Board */}
        <div className="flex flex-col items-center min-w-0 w-full">
          <div
            style={
              isFullscreen
                ? {
                    maxWidth:
                      'min(92vw, calc(100dvh - 178px), calc(100vw - 330px), 580px)',
                  }
                : undefined
            }
            className={`w-full flex flex-col min-w-0 ${
              isFullscreen ? 'gap-2' : 'max-w-[min(95vw,700px)] gap-3'
            }`}
          >
            {/* Live Turn & Step Indicator Strip */}
            <div className="rounded-xl border border-champagne/22 bg-obsidian/80 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  aria-hidden="true"
                  className={`size-3 rounded-full shrink-0 ${
                    currentState.turn === 'p1'
                      ? 'bg-[#EAE0CE] border border-[#241711] shadow-[0_0_10px_rgba(223,200,166,0.7)]'
                      : 'bg-[#3C2D24] border border-champagne/70 shadow-[0_0_10px_rgba(185,141,97,0.5)]'
                  }`}
                />
                <span className="font-serif text-base text-ivory truncate">
                  {isGameOver
                    ? effectiveWinner === 'draw'
                      ? 'Seri · 5-in-a-Row Simultan'
                      : `${effectiveWinner === 'p1' ? p1Label : p2Label} Menang`
                    : mode === 'online' && onlineRoom.status !== 'connected'
                      ? 'Menunggu Koneksi Online 1v1'
                      : aiThinking
                        ? 'AMDZ AI Memutar Strategi...'
                        : `Giliran ${activeName}`}
                </span>
              </div>

              <span className="px-2.5 py-1 rounded-full border border-champagne/30 bg-espresso/75 font-mono text-[9.5px] tracking-[0.15em] uppercase text-champagne shrink-0">
                {isGameOver
                  ? 'SELESAI'
                  : currentState.step === 'place'
                    ? 'TAHAP 1 · LETAKKAN ORB'
                    : 'TAHAP 2 · PUTAR KUADRAN 90°'}
              </span>
            </div>

            {/* Chamfered Tabletop Frame with 4 Independent Rotating 3x3 Quadrants */}
            <div className="glass-prism-card relative rounded-2xl p-2.5 sm:p-4 select-none">
              <div className="relative z-10 rounded-xl border border-champagne/38 bg-linear-to-br from-[#281C15] via-[#1C140F] to-[#130D0A] p-3 sm:p-5 shadow-[inset_0_1px_0_rgba(235,214,182,0.22),0_26px_64px_rgba(8,5,4,0.65)]">
                <div className="flex items-center justify-between text-[9px] font-mono tracking-[0.18em] uppercase text-taupe/80 pb-2.5">
                  <span>ATELIER QUADRA · 5 SEJAJAR MENANG</span>
                  <span>
                    {mode === 'online' && onlineRoom.status === 'connected'
                      ? `ONLINE 1V1 · ${p1Label} vs ${p2Label}`
                      : '4 KUADRAN 3×3'}
                  </span>
                </div>

                {/* 2x2 Grid of 4 Independent Marble Quadrants */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full aspect-square">
                  {QUADRANT_META.map((quad) => {
                    const isThisTwisting = twisting?.quadrant === quad.id;
                    const showRotateButtons =
                      canLocalAct && currentState.step === 'rotate';

                    return (
                      <div
                        key={quad.id}
                        className="relative flex flex-col justify-between rounded-xl border border-champagne/24 bg-[#18110D]/90 p-2 sm:p-2.5"
                      >
                        {/* Quadrant Micro Header + Crisp CW/CCW Twist Controls */}
                        <div className="flex items-center justify-between gap-1 pb-1.5">
                          <span className="font-mono text-[9px] tracking-[0.18em] uppercase text-taupe/75">
                            Q{quad.id + 1} · {quad.label}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={!showRotateButtons}
                              onClick={() => handleRotateQuadrant(quad.id, 'ccw')}
                              aria-label={`Putar kuadran ${quad.label} 90 derajat berlawanan jarum jam`}
                              title="Putar 90° CCW"
                              className={`inline-flex items-center justify-center size-7 sm:size-8 rounded-full border transition-all ${
                                showRotateButtons
                                  ? 'border-champagne/55 bg-champagne text-obsidian hover:bg-ivory cursor-pointer shadow-[0_0_12px_rgba(223,200,166,0.35)]'
                                  : 'border-champagne/15 bg-obsidian/50 text-taupe/40 cursor-not-allowed'
                              }`}
                            >
                              <RotateCcw className="size-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={!showRotateButtons}
                              onClick={() => handleRotateQuadrant(quad.id, 'cw')}
                              aria-label={`Putar kuadran ${quad.label} 90 derajat searah jarum jam`}
                              title="Putar 90° CW"
                              className={`inline-flex items-center justify-center size-7 sm:size-8 rounded-full border transition-all ${
                                showRotateButtons
                                  ? 'border-champagne/55 bg-champagne text-obsidian hover:bg-ivory cursor-pointer shadow-[0_0_12px_rgba(223,200,166,0.35)]'
                                  : 'border-champagne/15 bg-obsidian/50 text-taupe/40 cursor-not-allowed'
                              }`}
                            >
                              <RotateCw className="size-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        {/* Rotating 3x3 Marble Plate */}
                        <motion.div
                          animate={{
                            rotate: isThisTwisting ? twisting.angle : 0,
                          }}
                          transition={
                            isThisTwisting
                              ? { duration: 0.27, ease: EASE_LUXURY }
                              : { duration: 0 }
                          }
                          className={`grid grid-cols-3 grid-rows-3 gap-1.5 sm:gap-2 flex-1 rounded-lg p-1.5 sm:p-2 border bg-linear-to-br from-[#2F221B] via-[#241A15] to-[#1B130F] will-change-transform ${
                            showRotateButtons
                              ? 'border-champagne/45'
                              : 'border-champagne/18'
                          }`}
                        >
                          {Array.from({ length: 3 }, (_, dr) =>
                            Array.from({ length: 3 }, (_, dc) => {
                              const r = quad.r0 + dr;
                              const c = quad.c0 + dc;
                              const cellVal = currentState.board[r][c];
                              const isPlaceable =
                                canLocalAct &&
                                currentState.step === 'place' &&
                                cellVal === null;
                              const isWinCell = winningSet.has(`${r}-${c}`);
                              const isLastPlaced =
                                currentState.lastPlaced?.r === r &&
                                currentState.lastPlaced?.c === c;

                              return (
                                <button
                                  key={`${r}-${c}`}
                                  type="button"
                                  onClick={() => handleCellClick(r, c)}
                                  disabled={!isPlaceable}
                                  data-cursor={isPlaceable ? 'play' : undefined}
                                  aria-label={`Petak baris ${r + 1} kolom ${c + 1}${
                                    cellVal === 'p1'
                                      ? ' berisi Champagne Pearl'
                                      : cellVal === 'p2'
                                        ? ' berisi Obsidian Bronze'
                                        : ' kosong'
                                  }`}
                                  className={`relative w-full h-full min-w-0 min-h-0 rounded-full border flex items-center justify-center transition-all duration-150 ${
                                    isWinCell
                                      ? 'border-champagne bg-champagne/20 shadow-[0_0_16px_rgba(223,200,166,0.55)]'
                                      : isLastPlaced
                                        ? 'border-champagne/45 bg-obsidian/70'
                                        : 'border-champagne/15 bg-[#150E0B]/85'
                                  } ${
                                    isPlaceable
                                      ? 'hover:border-champagne/60 hover:bg-champagne/10 cursor-pointer'
                                      : 'cursor-default'
                                  }`}
                                >
                                  {cellVal && (
                                    <motion.span
                                      initial={
                                        prefersReducedMotion
                                          ? false
                                          : { scale: 0.55, opacity: 0 }
                                      }
                                      animate={{ scale: 1, opacity: 1 }}
                                      transition={{
                                        type: 'spring',
                                        stiffness: 360,
                                        damping: 24,
                                      }}
                                      className="block w-[78%] h-[78%] rounded-full"
                                      style={
                                        cellVal === 'p1'
                                          ? {
                                              background:
                                                'radial-gradient(circle at 32% 28%, #FFFDF9 0%, #EAD7B7 48%, #A67B4C 100%)',
                                              boxShadow:
                                                'inset 0 1px 2px rgba(255,255,255,0.75), 0 4px 10px rgba(8,5,4,0.55)',
                                            }
                                          : {
                                              background:
                                                'radial-gradient(circle at 32% 28%, #6B5548 0%, #31231C 52%, #140D0A 100%)',
                                              border: '1.5px solid rgba(223,200,166,0.58)',
                                              boxShadow:
                                                'inset 0 0 0 3px rgba(122,32,41,0.42), 0 4px 10px rgba(8,5,4,0.65)',
                                            }
                                      }
                                    />
                                  )}
                                </button>
                              );
                            }),
                          )}
                        </motion.div>
                      </div>
                    );
                  })}
                </div>

                {/* Victory Celebration + 120FPS Fireworks Overlay */}
                <VictoryCelebration
                  open={isGameOver && !bannerDismissed}
                  eyebrow={
                    effectiveWinner === 'draw'
                      ? 'SERI / DRAW'
                      : 'KEMENANGAN · 5-IN-A-ROW'
                  }
                  title={
                    effectiveWinner === 'draw'
                      ? 'Pertandingan Seri'
                      : `${effectiveWinner === 'p1' ? p1Label : p2Label} Menang!`
                  }
                  subtitle={
                    effectiveWinner === 'draw'
                      ? 'Seluruh 36 petak terisi seimbang.'
                      : 'Berhasil menyusun 5 bidak sejajar melewati putaran kuadran.'
                  }
                  pointsDelta={victoryReward.delta}
                  multiplier={victoryReward.multiplier}
                  isDraw={effectiveWinner === 'draw'}
                  soundMuted={soundMuted}
                  onRematch={handleRematch}
                  onDismiss={() => setBannerDismissed(true)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN — Compact Control & Telemetry Panel */}
        <aside
          className={`glass-prism-card rounded-2xl p-4 sm:p-5 space-y-4 ${
            isFullscreen ? 'lg:max-h-[calc(100dvh-84px)] lg:overflow-y-auto overscroll-contain' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-champagne/15">
            <div>
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-champagne">
                02 · ATELIER QUADRA
              </span>
              <h2 className="font-serif text-xl font-light text-ivory">
                Duel Rotasi 6×6
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSoundMuted((m) => !m)}
              aria-label={soundMuted ? 'Aktifkan suara' : 'Bisukan suara'}
              className="size-10 rounded-lg border border-champagne/20 bg-obsidian/60 flex items-center justify-center text-champagne hover:border-champagne cursor-pointer transition-colors"
            >
              {soundMuted ? (
                <VolumeX className="size-4" aria-hidden="true" />
              ) : (
                <Volume2 className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Mode Selector */}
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
                  className={`min-h-[42px] px-2 py-2 rounded-xl border font-mono text-[10px] tracking-[0.12em] uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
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

          {mode === 'online' && (
            <OnlineLobbyBar
              room={onlineRoom}
              localName={player1Name}
              onLocalNameChange={setPlayer1Name}
              initialRoomCode={initialRoomCode}
              onEnsureOnlineMode={() => {
                clearTimers();
                modeRef.current = 'online';
                setMode('online');
              }}
              onFallbackLocal={() => handleSwitchMode('pvp')}
              onFallbackAI={() => handleSwitchMode('ai')}
            />
          )}

          {mode === 'ai' && (
            <div className="grid grid-cols-2 gap-2">
              {(['normal', 'hard'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setAiDifficulty(level)}
                  aria-pressed={aiDifficulty === level}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl border font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                    aiDifficulty === level
                      ? 'bg-champagne border-champagne text-obsidian font-medium'
                      : 'bg-obsidian/60 border-champagne/20 text-champagne hover:border-champagne/50'
                  }`}
                >
                  {level === 'hard' ? 'AI Hard' : 'AI Normal'}
                </button>
              ))}
            </div>
          )}

          {mode === 'pvp' && (
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                maxLength={16}
                value={player1Name}
                onChange={(e) => setPlayer1Name(e.target.value)}
                aria-label="Nama Pemain 1"
                placeholder="Pemain 1"
                className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg bg-obsidian border border-champagne/25 text-xs text-ivory focus:outline-none focus:border-champagne"
              />
              <input
                type="text"
                maxLength={16}
                value={player2Name}
                onChange={(e) => setPlayer2Name(e.target.value)}
                aria-label="Nama Pemain 2"
                placeholder="Pemain 2"
                className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg bg-obsidian border border-champagne/25 text-xs text-ivory focus:outline-none focus:border-champagne"
              />
            </div>
          )}

          {/* Scoreboard */}
          <div className="grid grid-cols-3 rounded-xl border border-champagne/18 bg-obsidian/70 py-2.5 px-1 text-center">
            <div className="min-w-0 px-1">
              <span className="block font-mono text-[9px] tracking-[0.12em] uppercase text-taupe truncate">
                {p1Label}
              </span>
              <span className="font-serif text-xl text-champagne tabular-nums">
                {score.p1}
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
                {p2Label}
              </span>
              <span className="font-serif text-xl text-champagne tabular-nums">
                {score.p2}
              </span>
            </div>
          </div>

          {/* Compact Action Buttons */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={mode === 'online' || history.length <= 1 || aiThinking}
              className="min-h-[42px] rounded-xl border border-champagne/22 bg-obsidian/60 font-mono text-[10px] tracking-[0.12em] uppercase text-champagne flex items-center justify-center gap-1 hover:border-champagne disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <Undo2 className="size-3.5" aria-hidden="true" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={handleRematch}
              className="min-h-[42px] rounded-xl border border-champagne/22 bg-obsidian/60 font-mono text-[10px] tracking-[0.12em] uppercase text-champagne hover:border-champagne cursor-pointer transition-colors"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={handleResign}
              disabled={isGameOver || aiThinking || (mode === 'online' && onlineRoom.status !== 'connected')}
              className="min-h-[42px] rounded-xl border border-champagne/22 bg-obsidian/60 font-mono text-[10px] tracking-[0.12em] uppercase text-taupe hover:border-champagne hover:text-ivory disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Menyerah
            </button>
          </div>

          {/* 2-Line Rule Summary */}
          <p className="font-sans text-xs text-ivory/75 leading-[1.68] pt-2 border-t border-champagne/14">
            Setiap giliran: letakkan 1 orb pada petak kosong, lalu putar salah satu dari 4 kuadran 3×3 sebesar 90° (CW/CCW). Susun 5 orb sejajar untuk menang.
          </p>
        </aside>
      </div>
    </div>
  );
};
