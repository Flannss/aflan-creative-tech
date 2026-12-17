import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Cpu,
  Flag,
  Footprints,
  Minus,
  Radio,
  RotateCcw,
  RotateCw,
  Trophy,
  Undo2,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { OnlineLobbyBar } from '@/components/games/OnlineLobbyBar';
import { useOnlineRoom } from '@/hooks/useOnlineRoom';
import { playChessSound } from '@/lib/games/chessSound';
import {
  CORRIDOR_SIZE,
  CORRIDOR_WALL_SLOTS,
  applyCorridorAction,
  canPlaceWall,
  chooseCorridorAIMove,
  createInitialCorridorState,
  getLegalPawnMoves,
  getShortestPathLength,
  goalRowForPlayer,
  oppositeCorridorPlayer,
  type CorridorAIDifficulty,
  type CorridorAction,
  type CorridorPlayer,
  type CorridorState,
  type WallOrientation,
} from '@/lib/games/corridorEngine';
import type { OnlineMessage } from '@/lib/games/onlineRoom';

type CorridorPlayMode = 'ai' | 'pvp' | 'online';
type InputTool = 'move' | 'wall';

interface AtelierCorridorGameProps {
  initialRoomCode?: string | null;
}

const PAWN_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 28,
  mass: 0.78,
};

export const AtelierCorridorGame: React.FC<AtelierCorridorGameProps> = ({
  initialRoomCode = null,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const [mode, setMode] = useState<CorridorPlayMode>(() =>
    initialRoomCode ? 'online' : 'ai',
  );
  const [aiDifficulty, setAiDifficulty] = useState<CorridorAIDifficulty>('normal');
  const [player1Name, setPlayer1Name] = useState('Aflan');
  const [player2Name, setPlayer2Name] = useState('Ata');
  const [score, setScore] = useState({ p1: 0, p2: 0 });
  const [soundMuted, setSoundMuted] = useState(false);

  const [history, setHistory] = useState<CorridorState[]>([
    createInitialCorridorState(),
  ]);
  const [tool, setTool] = useState<InputTool>('move');
  const [wallOrientation, setWallOrientation] = useState<WallOrientation>('h');
  const [hoverWallSlot, setHoverWallSlot] = useState<{ r: number; c: number } | null>(
    null,
  );
  const [resignedWinner, setResignedWinner] = useState<CorridorPlayer | null>(null);
  const [aiThinking, setAiThinking] = useState(false);

  const historyRef = useRef<CorridorState[]>(history);
  const soundMutedRef = useRef(soundMuted);
  const aiTimerRef = useRef<number | null>(null);
  const matchIdRef = useRef(1);
  const scoredMatchRef = useRef(0);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  useEffect(() => {
    soundMutedRef.current = soundMuted;
  }, [soundMuted]);

  const currentState = history[history.length - 1];
  const effectiveWinner = resignedWinner ?? currentState.winner;
  const isGameOver = effectiveWinner !== null;

  const resetBoard = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    setAiThinking(false);
    matchIdRef.current += 1;
    setHistory([createInitialCorridorState()]);
    setResignedWinner(null);
    setHoverWallSlot(null);
    setTool('move');
  }, []);

  const handleOnlineMessage = useCallback(
    (msg: OnlineMessage<CorridorAction>) => {
      if (msg.type === 'action') {
        const latest = historyRef.current[historyRef.current.length - 1];
        const next = applyCorridorAction(latest, msg.payload);
        if (next) {
          setHistory((prev) => [...prev, next]);
          playChessSound(
            next.winner ? 'gameover' : msg.payload.kind === 'wall' ? 'wall' : 'move',
            soundMutedRef.current,
          );
        }
      } else if (msg.type === 'resign') {
        setResignedWinner(msg.by === 'host' ? 'p2' : 'p1');
        playChessSound('gameover', soundMutedRef.current);
      } else if (msg.type === 'rematch' || msg.type === 'reset') {
        resetBoard();
      }
    },
    [resetBoard],
  );

  const onlineRoom = useOnlineRoom<CorridorAction>({
    game: 'corridor',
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
      setMode('online');
    }
  }, [initialRoomCode]);

  // Keyboard shortcut `R` to toggle wall orientation while in wall mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key.toLowerCase() === 'r') {
        setWallOrientation((prev) => (prev === 'h' ? 'v' : 'h'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Score recording once per match
  useEffect(() => {
    if (!isGameOver || !effectiveWinner) return;
    if (scoredMatchRef.current === matchIdRef.current) return;
    scoredMatchRef.current = matchIdRef.current;
    setScore((prev) => ({
      p1: prev.p1 + (effectiveWinner === 'p1' ? 1 : 0),
      p2: prev.p2 + (effectiveWinner === 'p2' ? 1 : 0),
    }));
  }, [effectiveWinner, isGameOver]);

  // AI turn execution
  useEffect(() => {
    if (mode !== 'ai' || isGameOver || currentState.turn !== 'p2') return;
    setAiThinking(true);
    const delayMs = prefersReducedMotion ? 160 : 320;
    aiTimerRef.current = window.setTimeout(() => {
      const action = chooseCorridorAIMove(currentState, aiDifficulty);
      if (action) {
        const next = applyCorridorAction(currentState, action);
        if (next) {
          setHistory((prev) => [...prev, next]);
          playChessSound(
            next.winner ? 'gameover' : action.kind === 'wall' ? 'wall' : 'move',
            soundMutedRef.current,
          );
        }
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
  }, [aiDifficulty, currentState, isGameOver, mode, prefersReducedMotion]);

  const localOnlinePlayer: CorridorPlayer | null =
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
    (mode === 'pvp' ||
      (mode === 'ai' && currentState.turn === 'p1') ||
      (mode === 'online' &&
        onlineRoom.status === 'connected' &&
        localOnlinePlayer === currentState.turn));

  const legalMoves = useMemo(
    () => (canLocalAct ? getLegalPawnMoves(currentState) : []),
    [canLocalAct, currentState],
  );

  const pathTelemetry = useMemo(() => {
    const p1Steps = getShortestPathLength(
      currentState.walls,
      currentState.pawns.p1,
      goalRowForPlayer('p1'),
    );
    const p2Steps = getShortestPathLength(
      currentState.walls,
      currentState.pawns.p2,
      goalRowForPlayer('p2'),
    );
    return { p1Steps: p1Steps ?? 0, p2Steps: p2Steps ?? 0 };
  }, [currentState.pawns.p1, currentState.pawns.p2, currentState.walls]);

  const commitAction = (action: CorridorAction) => {
    if (!canLocalAct) return;
    const next = applyCorridorAction(currentState, action);
    if (!next) return;
    setHistory((prev) => [...prev, next]);
    setHoverWallSlot(null);
    playChessSound(
      next.winner ? 'gameover' : action.kind === 'wall' ? 'wall' : 'move',
      soundMuted,
    );
    if (mode === 'online' && onlineRoom.status === 'connected') {
      onlineRoom.sendAction(action);
    }
  };

  const handleSwitchMode = (nextMode: CorridorPlayMode) => {
    if (mode === 'online' && nextMode !== 'online') {
      onlineRoom.disconnect();
    }
    setMode(nextMode);
    setScore({ p1: 0, p2: 0 });
    resetBoard();
  };

  const handleUndo = () => {
    if (mode === 'online' || aiThinking || resignedWinner) return;
    const popCount = mode === 'ai' ? 2 : 1;
    if (history.length <= popCount) return;
    setHistory((prev) => prev.slice(0, prev.length - popCount));
  };

  const handleResign = () => {
    if (aiThinking || isGameOver) return;
    if (mode === 'online') {
      if (onlineRoom.status !== 'connected' || !localOnlinePlayer) return;
      setResignedWinner(oppositeCorridorPlayer(localOnlinePlayer));
      onlineRoom.sendResign();
    } else {
      setResignedWinner(oppositeCorridorPlayer(currentState.turn));
    }
    playChessSound('gameover', soundMuted);
  };

  const handleRematch = () => {
    resetBoard();
    if (mode === 'online' && onlineRoom.status === 'connected') {
      onlineRoom.sendRematch(p1Label);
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

  const boardFlipped = mode === 'online' && onlineRoom.role === 'guest';
  const toDisplayCoord = (r: number, c: number) => ({
    dr: boardFlipped ? CORRIDOR_SIZE - 1 - r : r,
    dc: boardFlipped ? CORRIDOR_SIZE - 1 - c : c,
  });
  const toDisplayWall = (r: number, c: number) => ({
    dr: boardFlipped ? CORRIDOR_WALL_SLOTS - 1 - r : r,
    dc: boardFlipped ? CORRIDOR_WALL_SLOTS - 1 - c : c,
  });

  const hoverWallValid =
    tool === 'wall' &&
    canLocalAct &&
    hoverWallSlot !== null &&
    canPlaceWall(currentState, hoverWallSlot.r, hoverWallSlot.c, wallOrientation);

  const activePlayerWallsLeft = currentState.wallsLeft[currentState.turn];

  return (
    <div className="relative max-w-[1520px] mx-auto w-full">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 z-0 rounded-3xl"
        style={{
          background:
            currentState.turn === 'p1'
              ? 'radial-gradient(62% 56% at 36% 48%, rgba(223,200,166,0.14) 0%, rgba(185,141,97,0.06) 52%, transparent 82%)'
              : 'radial-gradient(62% 56% at 36% 48%, rgba(158,42,55,0.14) 0%, rgba(185,141,97,0.06) 52%, transparent 82%)',
        }}
      />
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_370px] gap-6 xl:gap-8 items-start">
        {/* LEFT COLUMN — 9x9 Architectural Maze Board */}
        <div className="flex flex-col items-center min-w-0 w-full">
          <div className="w-full max-w-[min(94vw,720px)] lg:max-w-[min(80vh,740px)] xl:max-w-[min(84vh,780px)] flex flex-col gap-3 min-w-0">
            {/* Top Status Bar */}
            <div className="rounded-xl border border-champagne/18 bg-obsidian/75 px-3.5 py-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="size-3 rounded-full bg-[#B43443] border border-champagne/55 shrink-0" />
                <span className="font-serif text-sm sm:text-base text-ivory truncate">
                  {boardFlipped ? p1Label : p2Label}
                </span>
                <span className="font-mono text-[10px] tracking-[0.12em] text-taupe tabular-nums shrink-0">
                  Dinding: {currentState.wallsLeft[boardFlipped ? 'p1' : 'p2']}
                </span>
              </div>
              <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-champagne/80 tabular-nums shrink-0">
                Jarak {boardFlipped ? pathTelemetry.p1Steps : pathTelemetry.p2Steps}
              </span>
            </div>

            {/* 9x9 Architectural Grid Container */}
            <div className="glass-prism-card relative rounded-2xl p-2 sm:p-3 select-none">
              <div className="relative z-10 rounded-xl border border-champagne/36 bg-linear-to-br from-[#241914] via-[#1B130F] to-[#140D0A] p-2.5 sm:p-3.5 shadow-[inset_0_1px_0_rgba(235,214,182,0.20),0_24px_58px_rgba(8,5,4,0.62)]">
                <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 size-2.5 border-t border-l border-champagne/50" />
                <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 size-2.5 border-t border-r border-champagne/50" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 size-2.5 border-b border-l border-champagne/50" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 size-2.5 border-b border-r border-champagne/50" />
                {/* Goal Direction Micro Labels */}
                <div className="flex items-center justify-between text-[9px] font-mono tracking-[0.18em] uppercase text-taupe/70 pb-1.5">
                  <span>{boardFlipped ? 'FINIS BURGUNDY ↑' : 'FINIS CHAMPAGNE ↑'}</span>
                  <span>GRID 9×9 · BFS ANTI-KURUNG</span>
                </div>

                <div className="relative w-full aspect-square rounded-lg border border-champagne/28 bg-[#150E0B] overflow-hidden">
                  {/* LAYER 1: 9x9 Locked Square Cells */}
                  <div className="grid grid-cols-[repeat(9,minmax(0,1fr))] grid-rows-[repeat(9,minmax(0,1fr))] w-full h-full gap-[3px] p-[3px]">
                    {Array.from({ length: CORRIDOR_SIZE }, (_, visualR) =>
                      Array.from({ length: CORRIDOR_SIZE }, (_, visualC) => {
                        const r = boardFlipped ? CORRIDOR_SIZE - 1 - visualR : visualR;
                        const c = boardFlipped ? CORRIDOR_SIZE - 1 - visualC : visualC;
                        const isLegalMove =
                          tool === 'move' &&
                          legalMoves.some((m) => m.r === r && m.c === c);
                        const isP1Goal = r === 0;
                        const isP2Goal = r === CORRIDOR_SIZE - 1;

                        return (
                          <button
                            key={`cell-${r}-${c}`}
                            type="button"
                            onClick={() => {
                              if (isLegalMove) {
                                commitAction({ kind: 'move', to: { r, c } });
                              }
                            }}
                            data-cursor={isLegalMove ? 'play' : undefined}
                            aria-label={`Petak labirin baris ${r + 1} kolom ${c + 1}`}
                            className={`relative w-full h-full min-w-0 min-h-0 rounded-[5px] border transition-colors duration-150 flex items-center justify-center ${
                              isP1Goal
                                ? 'bg-[#31231B] border-champagne/25'
                                : isP2Goal
                                  ? 'bg-[#2C1819] border-[#9E2A37]/30'
                                  : 'bg-[#261B15] border-champagne/10'
                            } ${
                              isLegalMove
                                ? 'hover:bg-champagne/25 hover:border-champagne/60 cursor-pointer'
                                : 'cursor-default'
                            }`}
                          >
                            {isLegalMove && (
                              <span
                                aria-hidden="true"
                                className={`size-2.5 sm:size-3 rounded-full shadow-[0_0_10px_rgba(223,200,166,0.6)] ${
                                  currentState.turn === 'p1'
                                    ? 'bg-[#DFC8A6]'
                                    : 'bg-[#D95967]'
                                }`}
                              />
                            )}
                          </button>
                        );
                      }),
                    )}
                  </div>

                  {/* LAYER 2: Placed Luminous Architectural Walls */}
                  <div className="pointer-events-none absolute inset-0 z-20">
                    {currentState.walls.map((wall) => {
                      const { dr, dc } = toDisplayWall(wall.r, wall.c);
                      const isP1Wall = wall.owner === 'p1';
                      const cellPct = 100 / CORRIDOR_SIZE;

                      const style: React.CSSProperties =
                        wall.orientation === 'h'
                          ? {
                              left: `${dc * cellPct + 0.8}%`,
                              top: `${(dr + 1) * cellPct}%`,
                              width: `${cellPct * 2 - 1.6}%`,
                              height: '7px',
                              transform: 'translateY(-50%)',
                            }
                          : {
                              left: `${(dc + 1) * cellPct}%`,
                              top: `${dr * cellPct + 0.8}%`,
                              width: '7px',
                              height: `${cellPct * 2 - 1.6}%`,
                              transform: 'translateX(-50%)',
                            };

                      return (
                        <motion.div
                          key={wall.id}
                          initial={prefersReducedMotion ? false : { scale: 0.7, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.2 }}
                          style={style}
                          className={`absolute rounded-full ${
                            isP1Wall
                              ? 'bg-linear-to-r from-[#FAF3E6] via-[#DFC8A6] to-[#B98D61] shadow-[0_0_12px_rgba(223,200,166,0.55)]'
                              : 'bg-linear-to-r from-[#D94E5D] via-[#9E2A37] to-[#6B1923] border border-champagne/40 shadow-[0_0_12px_rgba(158,42,55,0.65)]'
                          }`}
                        />
                      );
                    })}

                    {/* Ghost Wall Preview on Hover */}
                    {tool === 'wall' && hoverWallSlot && canLocalAct && (() => {
                      const { dr, dc } = toDisplayWall(hoverWallSlot.r, hoverWallSlot.c);
                      const cellPct = 100 / CORRIDOR_SIZE;
                      const style: React.CSSProperties =
                        wallOrientation === 'h'
                          ? {
                              left: `${dc * cellPct + 0.8}%`,
                              top: `${(dr + 1) * cellPct}%`,
                              width: `${cellPct * 2 - 1.6}%`,
                              height: '8px',
                              transform: 'translateY(-50%)',
                            }
                          : {
                              left: `${(dc + 1) * cellPct}%`,
                              top: `${dr * cellPct + 0.8}%`,
                              width: '8px',
                              height: `${cellPct * 2 - 1.6}%`,
                              transform: 'translateX(-50%)',
                            };

                      return (
                        <div
                          style={style}
                          className={`absolute rounded-full transition-colors ${
                            hoverWallValid
                              ? 'bg-champagne/75 shadow-[0_0_14px_rgba(223,200,166,0.75)]'
                              : 'bg-[#9E2A37]/55 border border-[#DF9DA3]/60'
                          }`}
                        />
                      );
                    })()}
                  </div>

                  {/* LAYER 3: Interactive 8x8 Wall Slot Targets (Active only in 'wall' mode) */}
                  {tool === 'wall' && canLocalAct && activePlayerWallsLeft > 0 && (
                    <div
                      onMouseLeave={() => setHoverWallSlot(null)}
                      className="absolute inset-0 z-30"
                    >
                      {Array.from({ length: CORRIDOR_WALL_SLOTS }, (_, visualR) =>
                        Array.from({ length: CORRIDOR_WALL_SLOTS }, (_, visualC) => {
                          const r = boardFlipped
                            ? CORRIDOR_WALL_SLOTS - 1 - visualR
                            : visualR;
                          const c = boardFlipped
                            ? CORRIDOR_WALL_SLOTS - 1 - visualC
                            : visualC;
                          const cellPct = 100 / CORRIDOR_SIZE;
                          const valid = canPlaceWall(currentState, r, c, wallOrientation);

                          return (
                            <button
                              key={`slot-${r}-${c}`}
                              type="button"
                              onMouseEnter={() => setHoverWallSlot({ r, c })}
                              onFocus={() => setHoverWallSlot({ r, c })}
                              onClick={() => {
                                if (valid) {
                                  commitAction({
                                    kind: 'wall',
                                    r,
                                    c,
                                    orientation: wallOrientation,
                                  });
                                }
                              }}
                              aria-label={`Pasang dinding ${
                                wallOrientation === 'h' ? 'horizontal' : 'vertikal'
                              } di titik ${r + 1},${c + 1}`}
                              style={{
                                left: `${(visualC + 1) * cellPct}%`,
                                top: `${(visualR + 1) * cellPct}%`,
                                width: `${cellPct * 0.72}%`,
                                height: `${cellPct * 0.72}%`,
                                transform: 'translate(-50%, -50%)',
                              }}
                              className={`absolute rounded-full flex items-center justify-center ${
                                valid ? 'cursor-pointer' : 'cursor-not-allowed'
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className={`size-2 rounded-full transition-opacity ${
                                  valid
                                    ? 'bg-champagne/45 hover:bg-champagne'
                                    : 'bg-champagne/10'
                                }`}
                              />
                            </button>
                          );
                        }),
                      )}
                    </div>
                  )}

                  {/* LAYER 4: Decoupled 60fps Crystal Pawns */}
                  <div className="pointer-events-none absolute inset-0 z-25">
                    {(['p1', 'p2'] as const).map((playerKey) => {
                      const pos = currentState.pawns[playerKey];
                      const { dr, dc } = toDisplayCoord(pos.r, pos.c);
                      const isP1 = playerKey === 'p1';
                      const isTurn = currentState.turn === playerKey && !isGameOver;

                      return (
                        <motion.div
                          key={playerKey}
                          animate={{
                            x: `${dc * 100}%`,
                            y: `${dr * 100}%`,
                            scale: isTurn ? 1.06 : 1,
                          }}
                          transition={prefersReducedMotion ? { duration: 0.08 } : PAWN_SPRING}
                          style={{
                            width: `${100 / CORRIDOR_SIZE}%`,
                            height: `${100 / CORRIDOR_SIZE}%`,
                          }}
                          className="absolute top-0 left-0 flex items-center justify-center"
                        >
                          <div
                            className={`size-[66%] rounded-full border-2 flex items-center justify-center shadow-[0_6px_14px_rgba(8,5,4,0.6)] ${
                              isP1
                                ? 'bg-linear-to-br from-[#FFFDF8] via-[#E6CFA8] to-[#B58958] border-[#241711]'
                                : 'bg-linear-to-br from-[#C73D4D] via-[#831E2A] to-[#3A0C12] border-[#EAD4B0]'
                            } ${
                              isTurn
                                ? isP1
                                  ? 'ring-2 ring-champagne/65'
                                  : 'ring-2 ring-[#D95967]/75'
                                : ''
                            }`}
                          >
                            <span
                              className={`size-2 rounded-full ${
                                isP1 ? 'bg-[#6E4F3A]' : 'bg-[#F6F1E9]/90'
                              }`}
                            />
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Game Over Overlay */}
              {isGameOver && (
                <div
                  role="status"
                  className="absolute inset-0 z-40 flex items-center justify-center rounded-2xl bg-[#160F0C]/88 p-5"
                >
                  <div className="rounded-2xl border border-champagne/45 bg-obsidian p-6 text-center space-y-4 max-w-sm w-full shadow-2xl">
                    <div className="mx-auto size-11 rounded-full bg-[#7A2029]/85 border border-champagne/45 flex items-center justify-center text-champagne">
                      <Trophy className="size-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-champagne">
                        {resignedWinner ? 'MATCH CONCEDED' : 'CORRIDOR CLEARED'}
                      </p>
                      <h4 className="font-serif text-2xl font-light text-ivory">
                        {effectiveWinner === 'p1' ? p1Label : p2Label} Menang
                      </h4>
                      <p className="font-sans text-xs text-taupe">
                        {resignedWinner
                          ? 'Lawan menyatakan menyerah.'
                          : 'Berhasil menembus labirin ke garis seberang lebih dulu.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRematch}
                      className="min-h-[44px] px-6 py-2.5 rounded-full bg-champagne text-obsidian font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-ivory cursor-pointer transition-colors"
                    >
                      Tanding Ulang
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Status Bar */}
            <div className="rounded-xl border border-champagne/28 bg-espresso/85 px-3.5 py-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="size-3 rounded-full bg-[#DFC8A6] border border-[#241711] shrink-0" />
                <span className="font-serif text-sm sm:text-base text-ivory truncate">
                  {boardFlipped ? p2Label : p1Label}
                </span>
                <span className="font-mono text-[10px] tracking-[0.12em] text-champagne/85 tabular-nums shrink-0">
                  Dinding: {currentState.wallsLeft[boardFlipped ? 'p2' : 'p1']}
                </span>
              </div>
              <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-champagne tabular-nums shrink-0">
                Jarak {boardFlipped ? pathTelemetry.p2Steps : pathTelemetry.p1Steps}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN — Clean Controls & Action Mode */}
        <aside className="glass-prism-card rounded-2xl p-4 sm:p-5 flex flex-col gap-4 w-full">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-champagne/15">
            <div>
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-champagne">
                ATELIER CORRIDOR
              </span>
              <h2 className="font-serif text-xl font-light text-ivory">
                Duel Labirin 9×9
              </h2>
            </div>
            <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-taupe tabular-nums">
              {score.p1} — {score.p2}
            </span>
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
                  className={`min-h-[44px] px-2.5 py-2 rounded-xl border font-mono text-[10px] tracking-[0.12em] uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? id === 'online'
                        ? 'bg-[#7A2029] border-champagne/55 text-ivory font-medium'
                        : 'bg-champagne border-champagne text-obsidian font-medium'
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
              onFallbackLocal={() => handleSwitchMode('pvp')}
              onFallbackAI={() => handleSwitchMode('ai')}
            />
          )}

          {mode === 'ai' && (
            <div className="grid grid-cols-2 gap-2">
              {(['normal', 'hard'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setAiDifficulty(lvl)}
                  aria-pressed={aiDifficulty === lvl}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl border font-mono text-[10px] tracking-[0.14em] uppercase cursor-pointer transition-colors ${
                    aiDifficulty === lvl
                      ? lvl === 'hard'
                        ? 'bg-[#7A2029] border-champagne/55 text-ivory font-medium'
                        : 'bg-champagne border-champagne text-obsidian font-medium'
                      : 'bg-obsidian/60 border-champagne/20 text-champagne hover:border-champagne/50'
                  }`}
                >
                  {lvl === 'hard' ? 'AI Hard' : 'AI Normal'}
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
                placeholder="Aflan"
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-obsidian/80 border border-champagne/25 text-xs text-ivory focus:outline-none focus:border-champagne"
              />
              <input
                type="text"
                maxLength={16}
                value={player2Name}
                onChange={(e) => setPlayer2Name(e.target.value)}
                aria-label="Nama Pemain 2"
                placeholder="Ata"
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-obsidian/80 border border-[#9E2A37]/50 text-xs text-ivory focus:outline-none focus:border-champagne"
              />
            </div>
          )}

          {/* Turn Action Tool: Move Pawn vs Place Wall */}
          <div className="space-y-2.5 rounded-xl border border-champagne/18 bg-obsidian/65 p-3">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em]">
              <span className="text-taupe">AKSI GILIRAN</span>
              <span className="text-champagne">
                {aiThinking
                  ? 'AI Berpikir...'
                  : currentState.turn === 'p1'
                    ? `${p1Label}`
                    : `${p2Label}`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTool('move')}
                aria-pressed={tool === 'move'}
                className={`min-h-[44px] px-3 py-2 rounded-xl border font-mono text-[10px] tracking-[0.12em] uppercase flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  tool === 'move'
                    ? 'bg-champagne border-champagne text-obsidian font-medium'
                    : 'bg-obsidian/70 border-champagne/22 text-champagne hover:border-champagne/55'
                }`}
              >
                <Footprints className="size-3.5" aria-hidden="true" />
                <span>Gerak Pion</span>
              </button>

              <button
                type="button"
                onClick={() => setTool('wall')}
                disabled={activePlayerWallsLeft <= 0}
                aria-pressed={tool === 'wall'}
                className={`min-h-[44px] px-3 py-2 rounded-xl border font-mono text-[10px] tracking-[0.12em] uppercase flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-35 ${
                  tool === 'wall'
                    ? 'bg-[#7A2029] border-champagne/55 text-ivory font-medium'
                    : 'bg-obsidian/70 border-champagne/22 text-champagne hover:border-champagne/55'
                }`}
              >
                <Minus className="size-3.5" aria-hidden="true" />
                <span>Dinding ({activePlayerWallsLeft})</span>
              </button>
            </div>

            {tool === 'wall' && (
              <button
                type="button"
                onClick={() =>
                  setWallOrientation((prev) => (prev === 'h' ? 'v' : 'h'))
                }
                className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-champagne/25 bg-espresso/75 text-champagne font-mono text-[10px] tracking-[0.14em] uppercase flex items-center justify-center gap-2 hover:border-champagne cursor-pointer transition-colors"
              >
                <RotateCw className="size-3.5" aria-hidden="true" />
                <span>
                  Arah: {wallOrientation === 'h' ? 'Horizontal (—)' : 'Vertikal (|)'} · Tekan R
                </span>
              </button>
            )}
          </div>

          {/* Single-Row Icon Toolbar */}
          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={mode === 'online' || aiThinking || history.length <= (mode === 'ai' ? 2 : 1)}
              title="Undo"
              aria-label="Undo langkah"
              className="min-h-[44px] rounded-xl border border-champagne/22 bg-obsidian/65 flex items-center justify-center text-champagne hover:border-champagne hover:text-ivory disabled:opacity-35 cursor-pointer transition-colors"
            >
              <Undo2 className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setSoundMuted((m) => !m)}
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
              title="Ulang permainan"
              aria-label="Ulang permainan"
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
              className="min-h-[44px] rounded-xl border border-[#9E2A37]/60 bg-obsidian/65 flex items-center justify-center text-[#E49AA2] hover:bg-[#7A2029] hover:text-ivory disabled:opacity-35 cursor-pointer transition-colors"
            >
              <Flag className="size-4" aria-hidden="true" />
            </button>
          </div>

          <p className="font-sans text-xs text-taupe/85 leading-relaxed">
            Capai baris seberang papan lebih dulu. Pasang dinding bercahaya untuk memutar jalur lawan — sistem BFS menjamin selalu ada jalan keluar.
          </p>
        </aside>
      </div>
    </div>
  );
};
