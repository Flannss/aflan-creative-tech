import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  Cpu,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { OnlineLobbyBar } from '@/components/games/OnlineLobbyBar';
import { VictoryCelebration } from '@/components/games/VictoryCelebration';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useOnlineRoom } from '@/hooks/useOnlineRoom';
import { recordArcadeResult } from '@/lib/games/arcadeScore';
import { playChessSound } from '@/lib/games/chessSound';
import type { OnlineMessage } from '@/lib/games/onlineRoom';
import {
  RALLY_CORNER_CHAMFER,
  RALLY_GOAL_MAX_Y,
  RALLY_GOAL_MIN_Y,
  RALLY_MALLET_R,
  RALLY_OVERDRIVE_MAX_X,
  RALLY_OVERDRIVE_MIN_X,
  RALLY_PILLARS,
  RALLY_PUCK_R,
  RALLY_TABLE_H,
  RALLY_TABLE_W,
  RALLY_WALL_PAD,
  RALLY_WIN_SCORE,
  clampMalletTarget,
  computeRallyAITarget,
  createInitialRallyState,
  stepRallyPhysics,
  type RallyAIDifficulty,
  type RallyArenaVariant,
  type RallySide,
  type RallyState,
  type Vec2,
} from '@/lib/games/velvetRallyEngine';

type RallyPlayMode = 'ai' | 'pvp' | 'online';

/**
 * Normalized (0..1) online payload so Laptop Landscape <-> Mobile Portrait
 * stay 100% synchronized across different screen orientations.
 */
type RallyOnlinePayload =
  | {
      kind: 'snapshot';
      px: number;
      py: number;
      lx: number;
      ly: number;
      rx: number;
      ry: number;
      sl: number;
      sr: number;
      winner: RallySide | null;
      arena?: RallyArenaVariant;
      combo?: number;
    }
  | {
      kind: 'guest_target';
      nx: number;
      ny: number;
    }
  | {
      kind: 'arena';
      variant: RallyArenaVariant;
    };

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  color: string;
}

interface VelvetRallyGameProps {
  initialRoomCode?: string | null;
  isFullscreen?: boolean;
}

const CORNER_SEGMENTS: ReadonlyArray<readonly [number, number, number, number]> = [
  // 0: Top-Left
  [
    RALLY_WALL_PAD,
    RALLY_WALL_PAD + RALLY_CORNER_CHAMFER,
    RALLY_WALL_PAD + RALLY_CORNER_CHAMFER,
    RALLY_WALL_PAD,
  ],
  // 1: Top-Right
  [
    RALLY_TABLE_W - RALLY_WALL_PAD - RALLY_CORNER_CHAMFER,
    RALLY_WALL_PAD,
    RALLY_TABLE_W - RALLY_WALL_PAD,
    RALLY_WALL_PAD + RALLY_CORNER_CHAMFER,
  ],
  // 2: Bottom-Left
  [
    RALLY_WALL_PAD,
    RALLY_TABLE_H - RALLY_WALL_PAD - RALLY_CORNER_CHAMFER,
    RALLY_WALL_PAD + RALLY_CORNER_CHAMFER,
    RALLY_TABLE_H - RALLY_WALL_PAD,
  ],
  // 3: Bottom-Right
  [
    RALLY_TABLE_W - RALLY_WALL_PAD - RALLY_CORNER_CHAMFER,
    RALLY_TABLE_H - RALLY_WALL_PAD,
    RALLY_TABLE_W - RALLY_WALL_PAD,
    RALLY_TABLE_H - RALLY_WALL_PAD - RALLY_CORNER_CHAMFER,
  ],
];

export const VelvetRallyGame: React.FC<VelvetRallyGameProps> = ({
  initialRoomCode = null,
  isFullscreen = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isPortrait = useMediaQuery('(max-width: 767px)');

  const [mode, setMode] = useState<RallyPlayMode>(() =>
    initialRoomCode ? 'online' : 'ai',
  );
  const [aiDifficulty, setAiDifficulty] = useState<RallyAIDifficulty>('normal');
  const [arenaVariant, setArenaVariant] = useState<RallyArenaVariant>('classic');
  const [player1Name, setPlayer1Name] = useState('Aflan');
  const [player2Name, setPlayer2Name] = useState('Ata');
  const [soundMuted, setSoundMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hudScore, setHudScore] = useState({ left: 0, right: 0 });
  const [hudCombo, setHudCombo] = useState(0);
  const [winner, setWinner] = useState<RallySide | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [victoryReward, setVictoryReward] = useState({ delta: 0, multiplier: 1 });
  const scoredMatchRef = useRef(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<RallyState>(createInitialRallyState());
  const leftTargetRef = useRef<Vec2>({ x: 112, y: RALLY_TABLE_H / 2 });
  const rightTargetRef = useRef<Vec2>({ x: RALLY_TABLE_W - 112, y: RALLY_TABLE_H / 2 });
  const keysRef = useRef<Set<string>>(new Set());
  const trailRef = useRef<Vec2[]>([]);
  const sparksRef = useRef<SparkParticle[]>([]);
  const shockwavesRef = useRef<ShockwaveRing[]>([]);
  const bumperFlashRef = useRef<[number, number, number, number]>([0, 0, 0, 0]);
  const goalFlashRef = useRef<{ alpha: number; side: RallySide }>({
    alpha: 0,
    side: 'left',
  });
  const shakeRef = useRef<number>(0);

  const soundMutedRef = useRef(soundMuted);
  const pausedRef = useRef(paused);
  const modeRef = useRef(mode);
  const aiDiffRef = useRef(aiDifficulty);
  const arenaVariantRef = useRef(arenaVariant);
  const lastHudComboRef = useRef(0);
  const isPortraitRef = useRef(isPortrait);
  const reducedMotionRef = useRef(Boolean(prefersReducedMotion));
  const lastNetSendRef = useRef(0);

  useEffect(() => {
    soundMutedRef.current = soundMuted;
  }, [soundMuted]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    aiDiffRef.current = aiDifficulty;
  }, [aiDifficulty]);

  useEffect(() => {
    arenaVariantRef.current = arenaVariant;
  }, [arenaVariant]);

  useEffect(() => {
    isPortraitRef.current = isPortrait;
  }, [isPortrait]);

  useEffect(() => {
    reducedMotionRef.current = Boolean(prefersReducedMotion);
  }, [prefersReducedMotion]);

  const spawnSparks = useCallback((x: number, y: number, color: string, count = 10) => {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 75 + Math.random() * 185;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color,
      });
    }
    if (sparksRef.current.length > 64) {
      sparksRef.current = sparksRef.current.slice(-64);
    }
  }, []);

  const spawnShockwave = useCallback(
    (x: number, y: number, color: string, maxRadius = 64) => {
      shockwavesRef.current.push({
        x,
        y,
        radius: RALLY_PUCK_R,
        maxRadius,
        life: 1,
        color,
      });
      if (shockwavesRef.current.length > 8) {
        shockwavesRef.current = shockwavesRef.current.slice(-8);
      }
    },
    [],
  );

  const resetMatch = useCallback(() => {
    const fresh = createInitialRallyState();
    stateRef.current = fresh;
    leftTargetRef.current = { x: fresh.left.x, y: fresh.left.y };
    rightTargetRef.current = { x: fresh.right.x, y: fresh.right.y };
    trailRef.current = [];
    sparksRef.current = [];
    shockwavesRef.current = [];
    bumperFlashRef.current = [0, 0, 0, 0];
    goalFlashRef.current = { alpha: 0, side: 'left' };
    shakeRef.current = 0;
    lastHudComboRef.current = 0;
    scoredMatchRef.current = false;
    setHudScore({ left: 0, right: 0 });
    setHudCombo(0);
    setWinner(null);
    setBannerDismissed(false);
    setVictoryReward({ delta: 0, multiplier: 1 });
    setPaused(false);
  }, []);

  const handleOnlineMessage = useCallback(
    (msg: OnlineMessage<RallyOnlinePayload>) => {
      if (msg.type === 'rematch' || msg.type === 'reset') {
        resetMatch();
        return;
      }
      if (msg.type !== 'action') return;
      const payload = msg.payload;

      if (payload.kind === 'arena') {
        arenaVariantRef.current = payload.variant;
        setArenaVariant(payload.variant);
        resetMatch();
      } else if (payload.kind === 'guest_target') {
        rightTargetRef.current = clampMalletTarget(
          'right',
          payload.nx * RALLY_TABLE_W,
          payload.ny * RALLY_TABLE_H,
        );
      } else if (payload.kind === 'snapshot') {
        const cur = stateRef.current;
        const prevL = cur.score.left;
        const prevR = cur.score.right;

        if (payload.arena && payload.arena !== arenaVariantRef.current) {
          arenaVariantRef.current = payload.arena;
          setArenaVariant(payload.arena);
        }

        if (payload.combo !== undefined && payload.combo !== lastHudComboRef.current) {
          lastHudComboRef.current = payload.combo;
          setHudCombo(payload.combo);
        }

        stateRef.current = {
          ...cur,
          puck: {
            x: payload.px * RALLY_TABLE_W,
            y: payload.py * RALLY_TABLE_H,
            vx: 0,
            vy: 0,
          },
          left: {
            x: payload.lx * RALLY_TABLE_W,
            y: payload.ly * RALLY_TABLE_H,
            vx: 0,
            vy: 0,
          },
          right: {
            x: payload.rx * RALLY_TABLE_W,
            y: payload.ry * RALLY_TABLE_H,
            vx: 0,
            vy: 0,
          },
          score: { left: payload.sl, right: payload.sr },
          winner: payload.winner,
        };

        if (payload.sl !== prevL || payload.sr !== prevR) {
          const scoredSide: RallySide = payload.sl > prevL ? 'left' : 'right';
          setHudScore({ left: payload.sl, right: payload.sr });
          goalFlashRef.current = { alpha: 0.9, side: scoredSide };
          if (!reducedMotionRef.current) shakeRef.current = 4;
          playChessSound(payload.winner ? 'gameover' : 'goal', soundMutedRef.current);
        }
        if (payload.winner !== cur.winner) {
          setWinner(payload.winner);
        }
      }
    },
    [resetMatch],
  );

  const onlineRoom = useOnlineRoom<RallyOnlinePayload>({
    game: 'rally',
    onMessage: handleOnlineMessage,
  });

  const onlineRef = useRef(onlineRoom);
  useEffect(() => {
    onlineRef.current = onlineRoom;
  }, [onlineRoom]);

  const wasOnlineConnectedRef = useRef(false);

  useEffect(() => {
    const isNowConnected = mode === 'online' && onlineRoom.status === 'connected';
    if (isNowConnected && !wasOnlineConnectedRef.current) {
      resetMatch();
    }
    wasOnlineConnectedRef.current = isNowConnected;
  }, [mode, onlineRoom.status, resetMatch]);

  useEffect(() => {
    if (initialRoomCode) {
      modeRef.current = 'online';
      setMode('online');
    }
  }, [initialRoomCode]);

  useEffect(() => {
    if (!winner || scoredMatchRef.current) return;
    scoredMatchRef.current = true;
    const localSide: RallySide =
      mode === 'online' && onlineRoom.role === 'guest' ? 'right' : 'left';
    const outcome = mode === 'pvp' || winner === localSide ? 'win' : 'loss';
    const reward = recordArcadeResult(outcome);
    setVictoryReward({ delta: reward.delta, multiplier: reward.multiplier });
  }, [mode, onlineRoom.role, winner]);

  // Keyboard controls for Local 2P (WASD = Left Champagne, Arrows = Right Burgundy)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (
        [
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
          'w',
          'a',
          's',
          'd',
          'W',
          'A',
          'S',
          'D',
        ].includes(e.key)
      ) {
        if (modeRef.current === 'pvp' && e.key.startsWith('Arrow')) {
          e.preventDefault();
        }
        keysRef.current.add(e.key.toLowerCase());
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main 120fps Offscreen-Cached Luxury Stadium Render Loop (Zero Idle Burn)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Pre-render static stadium board onto an offscreen canvas (eliminates per-frame static redraws)
    const staticCanvas = document.createElement('canvas');
    let cachedDpr = 0;

    const buildStaticBoard = (dpr: number) => {
      cachedDpr = dpr;
      staticCanvas.width = Math.round(RALLY_TABLE_W * dpr);
      staticCanvas.height = Math.round(RALLY_TABLE_H * dpr);
      const sctx = staticCanvas.getContext('2d');
      if (!sctx) return;

      sctx.save();
      sctx.scale(dpr, dpr);

      const surfaceGrad = sctx.createRadialGradient(
        RALLY_TABLE_W / 2,
        RALLY_TABLE_H / 2,
        24,
        RALLY_TABLE_W / 2,
        RALLY_TABLE_H / 2,
        RALLY_TABLE_W * 0.62,
      );
      surfaceGrad.addColorStop(0, '#2C1F19');
      surfaceGrad.addColorStop(0.55, '#201612');
      surfaceGrad.addColorStop(1, '#140E0B');
      sctx.fillStyle = surfaceGrad;
      sctx.fillRect(0, 0, RALLY_TABLE_W, RALLY_TABLE_H);

      sctx.strokeStyle = 'rgba(223, 200, 166, 0.025)';
      sctx.lineWidth = 1;
      for (let y = 26; y < RALLY_TABLE_H; y += 22) {
        sctx.beginPath();
        sctx.moveTo(RALLY_WALL_PAD, y);
        sctx.lineTo(RALLY_TABLE_W - RALLY_WALL_PAD, y);
        sctx.stroke();
      }

      const leftGlow = sctx.createRadialGradient(
        0,
        RALLY_TABLE_H / 2,
        10,
        0,
        RALLY_TABLE_H / 2,
        220,
      );
      leftGlow.addColorStop(0, 'rgba(223, 200, 166, 0.14)');
      leftGlow.addColorStop(1, 'transparent');
      sctx.fillStyle = leftGlow;
      sctx.fillRect(0, 0, 260, RALLY_TABLE_H);

      const rightGlow = sctx.createRadialGradient(
        RALLY_TABLE_W,
        RALLY_TABLE_H / 2,
        10,
        RALLY_TABLE_W,
        RALLY_TABLE_H / 2,
        220,
      );
      rightGlow.addColorStop(0, 'rgba(180, 52, 67, 0.18)');
      rightGlow.addColorStop(1, 'transparent');
      sctx.fillStyle = rightGlow;
      sctx.fillRect(RALLY_TABLE_W - 260, 0, 260, RALLY_TABLE_H);

      // Double Center Line & AMDZ Center Crest
      sctx.strokeStyle = 'rgba(223, 200, 166, 0.22)';
      sctx.lineWidth = 1.4;
      sctx.beginPath();
      sctx.moveTo(RALLY_TABLE_W / 2 - 3, RALLY_WALL_PAD);
      sctx.lineTo(RALLY_TABLE_W / 2 - 3, RALLY_TABLE_H - RALLY_WALL_PAD);
      sctx.moveTo(RALLY_TABLE_W / 2 + 3, RALLY_WALL_PAD);
      sctx.lineTo(RALLY_TABLE_W / 2 + 3, RALLY_TABLE_H - RALLY_WALL_PAD);
      sctx.stroke();

      sctx.beginPath();
      sctx.arc(RALLY_TABLE_W / 2, RALLY_TABLE_H / 2, 74, 0, Math.PI * 2);
      sctx.strokeStyle = 'rgba(223, 200, 166, 0.28)';
      sctx.lineWidth = 1.6;
      sctx.stroke();

      sctx.beginPath();
      sctx.arc(RALLY_TABLE_W / 2, RALLY_TABLE_H / 2, 56, 0, Math.PI * 2);
      sctx.strokeStyle = 'rgba(185, 141, 97, 0.16)';
      sctx.lineWidth = 1;
      sctx.stroke();

      sctx.fillStyle = 'rgba(223, 200, 166, 0.13)';
      sctx.font = '600 18px "IBM Plex Mono", monospace';
      sctx.textAlign = 'center';
      sctx.textBaseline = 'middle';
      sctx.fillText('AMDZ', RALLY_TABLE_W / 2, RALLY_TABLE_H / 2);

      // Goal Creases
      sctx.beginPath();
      sctx.arc(RALLY_WALL_PAD, RALLY_TABLE_H / 2, 96, -Math.PI / 2, Math.PI / 2);
      sctx.strokeStyle = 'rgba(223, 200, 166, 0.40)';
      sctx.lineWidth = 1.5;
      sctx.stroke();

      sctx.beginPath();
      sctx.arc(
        RALLY_TABLE_W - RALLY_WALL_PAD,
        RALLY_TABLE_H / 2,
        96,
        Math.PI / 2,
        (3 * Math.PI) / 2,
      );
      sctx.strokeStyle = 'rgba(199, 61, 77, 0.45)';
      sctx.stroke();

      // Octagonal Rails
      const C = RALLY_CORNER_CHAMFER;
      const P = RALLY_WALL_PAD;
      sctx.strokeStyle = 'rgba(223, 200, 166, 0.56)';
      sctx.lineWidth = 5;
      sctx.lineCap = 'round';
      sctx.beginPath();
      sctx.moveTo(P + C, P);
      sctx.lineTo(RALLY_TABLE_W - P - C, P);
      sctx.moveTo(P + C, RALLY_TABLE_H - P);
      sctx.lineTo(RALLY_TABLE_W - P - C, RALLY_TABLE_H - P);
      sctx.moveTo(P, P + C);
      sctx.lineTo(P, RALLY_GOAL_MIN_Y);
      sctx.moveTo(P, RALLY_GOAL_MAX_Y);
      sctx.lineTo(P, RALLY_TABLE_H - P - C);
      sctx.moveTo(RALLY_TABLE_W - P, P + C);
      sctx.lineTo(RALLY_TABLE_W - P, RALLY_GOAL_MIN_Y);
      sctx.moveTo(RALLY_TABLE_W - P, RALLY_GOAL_MAX_Y);
      sctx.lineTo(RALLY_TABLE_W - P, RALLY_TABLE_H - P - C);
      sctx.stroke();

      sctx.restore();
    };

    let rafId = 0;
    let isInView = true;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      rafId = 0;
      if (!isInView || document.hidden) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const portrait = isPortraitRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, portrait ? 1.5 : 2);
      if (cachedDpr !== dpr) {
        buildStaticBoard(dpr);
      }

      const canvasLogicalW = portrait ? RALLY_TABLE_H : RALLY_TABLE_W;
      const canvasLogicalH = portrait ? RALLY_TABLE_W : RALLY_TABLE_H;
      const desiredW = Math.round(canvasLogicalW * dpr);
      const desiredH = Math.round(canvasLogicalH * dpr);

      if (canvas.width !== desiredW || canvas.height !== desiredH) {
        canvas.width = desiredW;
        canvas.height = desiredH;
      }

      const curMode = modeRef.current;
      const room = onlineRef.current;
      const isOnlineGuest = curMode === 'online' && room.role === 'guest';
      const isWaitingOnline = curMode === 'online' && room.status !== 'connected';

      // Keyboard movement in Local 2P
      if (curMode === 'pvp' && !pausedRef.current) {
        const kbSpeed = 640 * dt;
        const keys = keysRef.current;
        if (keys.has('w')) leftTargetRef.current.y -= kbSpeed;
        if (keys.has('s')) leftTargetRef.current.y += kbSpeed;
        if (keys.has('a')) leftTargetRef.current.x -= kbSpeed;
        if (keys.has('d')) leftTargetRef.current.x += kbSpeed;
        leftTargetRef.current = clampMalletTarget(
          'left',
          leftTargetRef.current.x,
          leftTargetRef.current.y,
        );

        if (keys.has('arrowup')) rightTargetRef.current.y -= kbSpeed;
        if (keys.has('arrowdown')) rightTargetRef.current.y += kbSpeed;
        if (keys.has('arrowleft')) rightTargetRef.current.x -= kbSpeed;
        if (keys.has('arrowright')) rightTargetRef.current.x += kbSpeed;
        rightTargetRef.current = clampMalletTarget(
          'right',
          rightTargetRef.current.x,
          rightTargetRef.current.y,
        );
      }

      // Authoritative Physics Step
      if (!pausedRef.current && !isOnlineGuest && !isWaitingOnline) {
        const curState = stateRef.current;
        const resolvedRightTarget =
          curMode === 'ai'
            ? computeRallyAITarget(curState, aiDiffRef.current)
            : rightTargetRef.current;
        const rightMaxSpeed =
          curMode === 'ai' ? (aiDiffRef.current === 'hard' ? 790 : 540) : 1650;

        const { nextState, events } = stepRallyPhysics(
          curState,
          dt,
          leftTargetRef.current,
          resolvedRightTarget,
          rightMaxSpeed,
          1850,
          arenaVariantRef.current,
        );
        stateRef.current = nextState;

        if (nextState.rallyCombo !== lastHudComboRef.current) {
          lastHudComboRef.current = nextState.rallyCombo;
          setHudCombo(nextState.rallyCombo);
        }

        for (const ev of events) {
          if (ev.type === 'hit') {
            spawnSparks(ev.x, ev.y, '#DFC8A6', portrait ? 5 : 8);
            if ((ev.speed ?? 0) > 540) {
              spawnShockwave(ev.x, ev.y, 'rgba(223, 200, 166, 0.72)', 68);
            }
            playChessSound('hit', soundMutedRef.current);
          } else if (ev.type === 'wall') {
            spawnSparks(ev.x, ev.y, '#B98D61', portrait ? 3 : 5);
            playChessSound('wall', soundMutedRef.current);
          } else if (ev.type === 'bumper') {
            if (ev.cornerIndex !== undefined) {
              bumperFlashRef.current[ev.cornerIndex] = 1;
            }
            spawnSparks(ev.x, ev.y, '#FAF3E6', portrait ? 5 : 8);
            spawnShockwave(ev.x, ev.y, 'rgba(235, 214, 182, 0.75)', 52);
            playChessSound('wall', soundMutedRef.current);
          } else if (ev.type === 'goal' || ev.type === 'gameover') {
            const scorer = ev.scorer ?? 'left';
            goalFlashRef.current = { alpha: 1, side: scorer };
            if (!reducedMotionRef.current) shakeRef.current = 4.2;
            spawnSparks(
              ev.x,
              ev.y,
              scorer === 'left' ? '#FAF3E6' : '#D95967',
              portrait ? 10 : 16,
            );
            spawnShockwave(
              ev.x,
              ev.y,
              scorer === 'left'
                ? 'rgba(235, 214, 182, 0.85)'
                : 'rgba(217, 89, 103, 0.85)',
              110,
            );
            setHudScore({ ...nextState.score });
            if (nextState.winner) setWinner(nextState.winner);
            playChessSound(
              ev.type === 'gameover' ? 'gameover' : 'goal',
              soundMutedRef.current,
            );
          }
        }

        // Stream normalized snapshot to Online Guest (20Hz throttled for crisp WSS relay)
        if (
          curMode === 'online' &&
          room.role === 'host' &&
          room.status === 'connected' &&
          now - lastNetSendRef.current >= 50
        ) {
          lastNetSendRef.current = now;
          room.sendAction({
            kind: 'snapshot',
            px: Number((nextState.puck.x / RALLY_TABLE_W).toFixed(4)),
            py: Number((nextState.puck.y / RALLY_TABLE_H).toFixed(4)),
            lx: Number((nextState.left.x / RALLY_TABLE_W).toFixed(4)),
            ly: Number((nextState.left.y / RALLY_TABLE_H).toFixed(4)),
            rx: Number((nextState.right.x / RALLY_TABLE_W).toFixed(4)),
            ry: Number((nextState.right.y / RALLY_TABLE_H).toFixed(4)),
            sl: nextState.score.left,
            sr: nextState.score.right,
            winner: nextState.winner,
            arena: arenaVariantRef.current,
            combo: nextState.rallyCombo,
          });
        }
      }

      // Frame-rate independent exponential decay for flashes, shake, trail & particles
      const s = stateRef.current;
      const puckSpeed = Math.hypot(s.puck.vx, s.puck.vy);
      const trailMaxLen = portrait
        ? 10
        : Math.min(18, Math.max(9, Math.round(9 + puckSpeed / 90)));
      trailRef.current.push({ x: s.puck.x, y: s.puck.y });
      while (trailRef.current.length > trailMaxLen) trailRef.current.shift();

      const flashDecay = 1 - Math.exp(-5.5 * dt);
      for (let i = 0; i < 4; i += 1) {
        bumperFlashRef.current[i] *= 1 - flashDecay;
        if (bumperFlashRef.current[i] < 0.01) bumperFlashRef.current[i] = 0;
      }
      goalFlashRef.current.alpha = Math.max(0, goalFlashRef.current.alpha - dt * 1.9);
      shakeRef.current = Math.max(0, shakeRef.current - dt * 14);

      sparksRef.current = sparksRef.current
        .map((sp) => ({
          ...sp,
          x: sp.x + sp.vx * dt,
          y: sp.y + sp.vy * dt,
          life: sp.life - dt * 2.8,
        }))
        .filter((sp) => sp.life > 0);

      const swLerp = 1 - Math.exp(-11 * dt);
      shockwavesRef.current = shockwavesRef.current
        .map((sw) => ({
          ...sw,
          radius: sw.radius + (sw.maxRadius - sw.radius) * swLerp,
          life: sw.life - dt * 3.0,
        }))
        .filter((sw) => sw.life > 0);

      // Begin Fast GPU Canvas Draw
      ctx.save();
      ctx.scale(dpr, dpr);

      if (!reducedMotionRef.current && shakeRef.current > 0.1) {
        const amp = shakeRef.current;
        ctx.translate((Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp);
      }

      if (portrait) {
        if (isOnlineGuest) {
          ctx.translate(RALLY_TABLE_H, 0);
          ctx.rotate(Math.PI / 2);
        } else {
          ctx.translate(0, RALLY_TABLE_W);
          ctx.rotate(-Math.PI / 2);
        }
      } else if (isOnlineGuest) {
        ctx.translate(RALLY_TABLE_W, RALLY_TABLE_H);
        ctx.rotate(Math.PI);
      }

      // 1. Blit pre-rendered static stadium table in 1 GPU call
      ctx.drawImage(staticCanvas, 0, 0, RALLY_TABLE_W, RALLY_TABLE_H);

      // 1b. Arena Variation Overlays (Overdrive Speed Band or Twin Marble Pillars — 0 shadowBlur)
      const activeArena = arenaVariantRef.current;
      if (activeArena === 'overdrive') {
        const bandW = RALLY_OVERDRIVE_MAX_X - RALLY_OVERDRIVE_MIN_X;
        const bandGrad = ctx.createLinearGradient(
          RALLY_OVERDRIVE_MIN_X,
          0,
          RALLY_OVERDRIVE_MAX_X,
          0,
        );
        bandGrad.addColorStop(0, 'rgba(185, 141, 97, 0.02)');
        bandGrad.addColorStop(0.5, 'rgba(223, 200, 166, 0.11)');
        bandGrad.addColorStop(1, 'rgba(185, 141, 97, 0.02)');
        ctx.fillStyle = bandGrad;
        ctx.fillRect(
          RALLY_OVERDRIVE_MIN_X,
          RALLY_WALL_PAD,
          bandW,
          RALLY_TABLE_H - RALLY_WALL_PAD * 2,
        );

        ctx.strokeStyle = 'rgba(223, 200, 166, 0.28)';
        ctx.lineWidth = 1;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(RALLY_OVERDRIVE_MIN_X, RALLY_WALL_PAD + 8);
        ctx.lineTo(RALLY_OVERDRIVE_MIN_X, RALLY_TABLE_H - RALLY_WALL_PAD - 8);
        ctx.moveTo(RALLY_OVERDRIVE_MAX_X, RALLY_WALL_PAD + 8);
        ctx.lineTo(RALLY_OVERDRIVE_MAX_X, RALLY_TABLE_H - RALLY_WALL_PAD - 8);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (activeArena === 'pillars') {
        for (const pillar of RALLY_PILLARS) {
          ctx.beginPath();
          ctx.arc(pillar.x, pillar.y, pillar.r + 7, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(223, 200, 166, 0.12)';
          ctx.fill();

          const pg = ctx.createRadialGradient(
            pillar.x - 6,
            pillar.y - 6,
            2,
            pillar.x,
            pillar.y,
            pillar.r,
          );
          pg.addColorStop(0, '#F6ECE0');
          pg.addColorStop(0.55, '#C4A073');
          pg.addColorStop(1, '#583E2B');
          ctx.beginPath();
          ctx.arc(pillar.x, pillar.y, pillar.r, 0, Math.PI * 2);
          ctx.fillStyle = pg;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#DFC8A6';
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(pillar.x, pillar.y, pillar.r * 0.45, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(33, 24, 20, 0.55)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      // 2. Four Active 45-Degree Champagne Corner Bumpers (Zero shadowBlur, crisp dual-stroke glow)
      CORNER_SEGMENTS.forEach(([x1, y1, x2, y2], idx) => {
        const flash = bumperFlashRef.current[idx];
        ctx.lineCap = 'round';
        if (flash > 0.04) {
          ctx.strokeStyle = `rgba(223, 200, 166, ${flash * 0.35})`;
          ctx.lineWidth = 14 + flash * 4;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.strokeStyle =
          flash > 0.04
            ? `rgba(255, 250, 238, ${0.75 + flash * 0.25})`
            : 'rgba(223, 200, 166, 0.72)';
        ctx.lineWidth = 6 + flash * 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });

      // 3. Luminous Goal Gates (Lightweight dual-stroke, 0 shadowBlur)
      const gf = goalFlashRef.current;
      ctx.lineCap = 'round';
      ctx.strokeStyle = `rgba(223, 200, 166, ${0.26 + (gf.side === 'right' ? gf.alpha * 0.35 : 0)})`;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(4, RALLY_GOAL_MIN_Y);
      ctx.lineTo(4, RALLY_GOAL_MAX_Y);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(235, 214, 182, 0.9)';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.strokeStyle = `rgba(217, 89, 103, ${0.28 + (gf.side === 'left' ? gf.alpha * 0.38 : 0)})`;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(RALLY_TABLE_W - 4, RALLY_GOAL_MIN_Y);
      ctx.lineTo(RALLY_TABLE_W - 4, RALLY_GOAL_MAX_Y);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(217, 89, 103, 0.92)';
      ctx.lineWidth = 4;
      ctx.stroke();

      if (gf.alpha > 0.02) {
        ctx.fillStyle =
          gf.side === 'left'
            ? `rgba(223, 200, 166, ${gf.alpha * 0.16})`
            : `rgba(199, 61, 77, ${gf.alpha * 0.18})`;
        ctx.fillRect(0, 0, RALLY_TABLE_W, RALLY_TABLE_H);
      }

      // 4. Shockwave Rings
      for (const sw of shockwavesRef.current) {
        ctx.globalAlpha = Math.max(0, sw.life);
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 2 * sw.life + 0.6;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // 5. Dynamic Comet Puck Trail
      trailRef.current.forEach((pt, idx) => {
        const ratio = (idx + 1) / trailRef.current.length;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, RALLY_PUCK_R * (0.35 + ratio * 0.62), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235, 214, 182, ${ratio * (0.17 + Math.min(0.22, puckSpeed / 2600))})`;
        ctx.fill();
      });

      // 6. Sculpted Luminous Puck (Zero shadowBlur — soft concentric halo)
      ctx.beginPath();
      ctx.arc(s.puck.x, s.puck.y, RALLY_PUCK_R + 7, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(235, 214, 182, 0.14)';
      ctx.fill();

      const puckGrad = ctx.createRadialGradient(
        s.puck.x - 5,
        s.puck.y - 5,
        2,
        s.puck.x,
        s.puck.y,
        RALLY_PUCK_R,
      );
      puckGrad.addColorStop(0, '#FFFDF9');
      puckGrad.addColorStop(0.55, '#E5CEA8');
      puckGrad.addColorStop(1, '#9E7347');
      ctx.beginPath();
      ctx.arc(s.puck.x, s.puck.y, RALLY_PUCK_R, 0, Math.PI * 2);
      ctx.fillStyle = puckGrad;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#241711';
      ctx.stroke();

      // 7. 3D Glass-Metal Double-Ring Mallets (Zero shadowBlur)
      const drawMallet = (x: number, y: number, isChampagne: boolean) => {
        ctx.beginPath();
        ctx.arc(x, y, RALLY_MALLET_R + 8, 0, Math.PI * 2);
        ctx.fillStyle = isChampagne
          ? 'rgba(223, 200, 166, 0.14)'
          : 'rgba(199, 61, 77, 0.18)';
        ctx.fill();

        const grad = ctx.createRadialGradient(x - 8, y - 8, 3, x, y, RALLY_MALLET_R);
        if (isChampagne) {
          grad.addColorStop(0, '#FFFDF9');
          grad.addColorStop(0.52, '#E6CFA8');
          grad.addColorStop(1, '#A37748');
        } else {
          grad.addColorStop(0, '#D44656');
          grad.addColorStop(0.55, '#821F2B');
          grad.addColorStop(1, '#300A0F');
        }

        ctx.beginPath();
        ctx.arc(x, y, RALLY_MALLET_R, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = isChampagne ? '#261812' : '#ECD7B5';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y, RALLY_MALLET_R * 0.7, 0, Math.PI * 2);
        ctx.strokeStyle = isChampagne
          ? 'rgba(255, 252, 245, 0.55)'
          : 'rgba(236, 215, 181, 0.38)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y, RALLY_MALLET_R * 0.38, 0, Math.PI * 2);
        ctx.fillStyle = isChampagne
          ? 'rgba(67, 47, 36, 0.28)'
          : 'rgba(236, 215, 181, 0.25)';
        ctx.fill();
        ctx.strokeStyle = isChampagne ? '#5E422C' : '#ECD7B5';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      };

      drawMallet(s.left.x, s.left.y, true);
      drawMallet(s.right.x, s.right.y, false);

      // 8. Impact Sparks
      for (const sp of sparksRef.current) {
        ctx.globalAlpha = Math.max(0, sp.life);
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 2.5 * sp.life + 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (!rafId && isInView && !document.hidden) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isInView = Boolean(entry?.isIntersecting);
        if (isInView) startLoop();
        else stopLoop();
      },
      { threshold: 0.02 },
    );
    observer.observe(canvas);

    document.addEventListener('visibilitychange', handleVisibility);
    startLoop();

    return () => {
      stopLoop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [spawnShockwave, spawnSparks]);

  const mapPointerToTable = (clientX: number, clientY: number): Vec2 | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    const portrait = isPortraitRef.current;
    const isGuest = mode === 'online' && onlineRoom.role === 'guest';

    const sx = ((clientX - rect.left) / rect.width) * (portrait ? RALLY_TABLE_H : RALLY_TABLE_W);
    const sy = ((clientY - rect.top) / rect.height) * (portrait ? RALLY_TABLE_W : RALLY_TABLE_H);

    if (portrait) {
      if (isGuest) {
        return { x: sy, y: RALLY_TABLE_H - sx };
      }
      return { x: RALLY_TABLE_W - sy, y: sx };
    }

    if (isGuest) {
      return { x: RALLY_TABLE_W - sx, y: RALLY_TABLE_H - sy };
    }
    return { x: sx, y: sy };
  };

  const handleCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = mapPointerToTable(e.clientX, e.clientY);
    if (!pt) return;

    if (mode === 'online' && onlineRoom.role === 'guest') {
      const clamped = clampMalletTarget('right', pt.x, pt.y);
      rightTargetRef.current = clamped;
      const now = performance.now();
      if (onlineRoom.status === 'connected' && now - lastNetSendRef.current >= 45) {
        lastNetSendRef.current = now;
        onlineRoom.sendAction({
          kind: 'guest_target',
          nx: Number((clamped.x / RALLY_TABLE_W).toFixed(4)),
          ny: Number((clamped.y / RALLY_TABLE_H).toFixed(4)),
        });
      }
      return;
    }

    if (mode === 'pvp') {
      if (pt.x > RALLY_TABLE_W / 2) {
        rightTargetRef.current = clampMalletTarget('right', pt.x, pt.y);
      } else {
        leftTargetRef.current = clampMalletTarget('left', pt.x, pt.y);
      }
      return;
    }

    leftTargetRef.current = clampMalletTarget('left', pt.x, pt.y);
  };

  const handleSwitchMode = (nextMode: RallyPlayMode) => {
    if (mode === 'online' && nextMode !== 'online') {
      onlineRoom.disconnect();
    }
    modeRef.current = nextMode;
    setMode(nextMode);
    resetMatch();
  };

  const handleSelectArena = (variant: RallyArenaVariant) => {
    if (mode === 'online' && onlineRoom.role === 'guest') return;
    arenaVariantRef.current = variant;
    setArenaVariant(variant);
    resetMatch();
    if (
      mode === 'online' &&
      onlineRoom.role === 'host' &&
      onlineRoom.status === 'connected'
    ) {
      onlineRoom.sendAction({ kind: 'arena', variant });
    }
  };

  const handleRematch = () => {
    resetMatch();
    if (mode === 'online' && onlineRoom.status === 'connected') {
      onlineRoom.sendRematch(player1Name.trim() || 'Aflan');
    }
  };

  const leftName =
    mode === 'online'
      ? onlineRoom.role === 'guest'
        ? onlineRoom.opponentName
        : player1Name.trim() || 'Aflan'
      : player1Name.trim() || 'Aflan';

  const rightName =
    mode === 'ai'
      ? `AMDZ AI (${aiDifficulty === 'hard' ? 'Hard' : 'Normal'})`
      : mode === 'online'
        ? onlineRoom.role === 'guest'
          ? player1Name.trim() || 'Aflan'
          : onlineRoom.opponentName
        : player2Name.trim() || 'Ata';

  const isGuestView = mode === 'online' && onlineRoom.role === 'guest';
  const hudLeftLabel = isGuestView ? rightName : leftName;
  const hudRightLabel = isGuestView ? leftName : rightName;
  const hudLeftVal = isGuestView ? hudScore.right : hudScore.left;
  const hudRightVal = isGuestView ? hudScore.left : hudScore.right;

  return (
    <div className="relative max-w-[1520px] mx-auto w-full">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 z-0 rounded-3xl"
        style={{
          background:
            'radial-gradient(62% 58% at 36% 48%, rgba(223,200,166,0.13) 0%, rgba(158,42,55,0.08) 54%, transparent 82%)',
        }}
      />
      <div
        className={`relative z-10 grid grid-cols-1 ${
          isFullscreen
            ? 'lg:grid-cols-[minmax(0,1fr)_270px] gap-4 items-center max-w-[1280px] mx-auto w-full'
            : 'lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px] items-start gap-6 xl:gap-8'
        }`}
      >
        {/* LEFT COLUMN — Widescreen Luxury Stadium (Desktop) / Portrait Arena (Mobile) */}
        <div className="flex flex-col items-center min-w-0 w-full">
          <div
            style={
              isFullscreen
                ? {
                    maxWidth: isPortrait
                      ? 'min(92vw, calc((100dvh - 190px) * 0.625), 400px)'
                      : 'min(calc((100dvh - 156px) * 1.6), calc(100vw - 330px), 940px)',
                  }
                : undefined
            }
            className={`w-full flex flex-col min-w-0 ${
              isFullscreen
                ? 'gap-2'
                : isPortrait
                  ? 'max-w-[min(94vw,440px)] gap-3'
                  : 'max-w-[960px] gap-3'
            }`}
          >
            {/* Integrated Stadium Scoreboard Bar */}
            <div className="rounded-xl border border-champagne/24 bg-obsidian/82 px-4 py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  aria-hidden="true"
                  className={`size-3 rounded-full shrink-0 ${
                    isGuestView
                      ? 'bg-[#C73D4D] border border-champagne/60'
                      : 'bg-[#DFC8A6] border border-[#241711]'
                  }`}
                />
                <span className="font-serif text-sm sm:text-base text-ivory truncate">
                  {hudLeftLabel}
                </span>
              </div>

              <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                <span className="font-serif text-2xl sm:text-3xl text-champagne tabular-nums">
                  {hudLeftVal}
                </span>
                <div className="text-center">
                  <span className="block font-mono text-[9px] tracking-[0.18em] uppercase text-taupe">
                    FIRST TO {RALLY_WIN_SCORE}
                  </span>
                  <span className="block font-mono text-[9px] tracking-[0.16em] uppercase text-champagne/80">
                    {arenaVariant === 'overdrive'
                      ? `OVERDRIVE · ×${hudCombo}`
                      : arenaVariant === 'pillars'
                        ? 'TWIN PILLARS'
                        : hudCombo >= 3
                          ? `RALLY ×${hudCombo}`
                          : '45° BUMPERS'}
                  </span>
                </div>
                <span className="font-serif text-2xl sm:text-3xl text-[#E49AA2] tabular-nums">
                  {hudRightVal}
                </span>
              </div>

              <div className="flex items-center gap-2.5 min-w-0 justify-end">
                <span className="font-serif text-sm sm:text-base text-ivory truncate">
                  {hudRightLabel}
                </span>
                <span
                  aria-hidden="true"
                  className={`size-3 rounded-full shrink-0 ${
                    isGuestView
                      ? 'bg-[#DFC8A6] border border-[#241711]'
                      : 'bg-[#C73D4D] border border-champagne/60'
                  }`}
                />
              </div>
            </div>

            {/* Stadium Frame & Canvas */}
            <div className="glass-prism-card relative rounded-2xl p-2 sm:p-3 select-none">
              <div className="relative z-10 rounded-xl overflow-hidden border border-champagne/35 bg-[#140E0B] shadow-[inset_0_1px_0_rgba(235,214,182,0.20),0_24px_60px_rgba(8,5,4,0.65)]">
                <canvas
                  ref={canvasRef}
                  data-cursor-native="true"
                  onPointerDown={handleCanvasPointer}
                  onPointerMove={(e) => {
                    if (e.pointerType === 'mouse' || e.buttons > 0) {
                      handleCanvasPointer(e);
                    }
                  }}
                  style={{ touchAction: 'none' }}
                  aria-label="Stadion Velvet Rally 60fps"
                  className={`block w-full cursor-crosshair ${
                    isPortrait ? 'aspect-[5/8]' : 'aspect-[16/10]'
                  }`}
                />
              </div>

              <VictoryCelebration
                open={Boolean(winner) && !bannerDismissed}
                eyebrow={`KEMENANGAN · ${hudScore.left} – ${hudScore.right}`}
                title={`${winner === 'left' ? leftName : rightName} Menang!`}
                subtitle={
                  arenaVariant === 'overdrive'
                    ? 'Menuntaskan duel kecepatan tinggi di arena Overdrive.'
                    : arenaVariant === 'pillars'
                      ? 'Menaklukkan pantulan taktis arena Twin Pillars.'
                      : `Mencapai ${RALLY_WIN_SCORE} gol pertama di Velvet Rally.`
                }
                pointsDelta={victoryReward.delta}
                multiplier={victoryReward.multiplier}
                soundMuted={soundMuted}
                onRematch={handleRematch}
                onDismiss={() => setBannerDismissed(true)}
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN — Compact Stadium Controls */}
        <aside
          className={`glass-prism-card rounded-2xl p-4 sm:p-5 flex flex-col gap-4 w-full ${
            isFullscreen ? 'lg:max-h-[calc(100dvh-84px)] lg:overflow-y-auto overscroll-contain' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-champagne/15">
            <div>
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-champagne">
                VELVET RALLY
              </span>
              <h2 className="font-serif text-xl font-light text-ivory">
                Widescreen Stadium
              </h2>
            </div>
            <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-taupe">
              120FPS
            </span>
          </div>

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

          {mode === 'online' && (
            <OnlineLobbyBar
              room={onlineRoom}
              localName={player1Name}
              onLocalNameChange={setPlayer1Name}
              initialRoomCode={initialRoomCode}
              onEnsureOnlineMode={() => {
                modeRef.current = 'online';
                setMode('online');
              }}
              onFallbackLocal={() => handleSwitchMode('pvp')}
              onFallbackAI={() => handleSwitchMode('ai')}
            />
          )}

          {/* 3 Selectable Arena Variations */}
          <div className="space-y-1.5">
            <span className="block font-mono text-[9px] tracking-[0.18em] uppercase text-taupe">
              VARIASI ARENA
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'classic', label: 'Classic' },
                  { id: 'pillars', label: 'Pillars' },
                  { id: 'overdrive', label: 'Overdrive' },
                ] as const
              ).map(({ id, label }) => {
                const active = arenaVariant === id;
                const lockedForGuest = mode === 'online' && onlineRoom.role === 'guest';
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={lockedForGuest}
                    onClick={() => handleSelectArena(id)}
                    aria-pressed={active}
                    className={`min-h-[38px] px-2 py-1.5 rounded-xl border font-mono text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer disabled:opacity-45 ${
                      active
                        ? 'bg-champagne/18 border-champagne text-champagne font-medium'
                        : 'bg-obsidian/60 border-champagne/18 text-ivory/75 hover:border-champagne/45'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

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
                      ? 'bg-champagne border-champagne text-obsidian font-medium'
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
                aria-label="Nama Pemain Kiri"
                placeholder="Aflan"
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-obsidian/80 border border-champagne/25 text-xs text-ivory focus:outline-none focus:border-champagne"
              />
              <input
                type="text"
                maxLength={16}
                value={player2Name}
                onChange={(e) => setPlayer2Name(e.target.value)}
                aria-label="Nama Pemain Kanan"
                placeholder="Ata"
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-obsidian/80 border border-[#9E2A37]/50 text-xs text-ivory focus:outline-none focus:border-champagne"
              />
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              disabled={mode === 'online' || winner !== null}
              className="min-h-[44px] rounded-xl border border-champagne/25 bg-obsidian/65 flex items-center justify-center gap-1.5 text-champagne font-mono text-[10px] tracking-[0.12em] uppercase hover:border-champagne hover:text-ivory disabled:opacity-35 cursor-pointer transition-colors"
            >
              {paused ? (
                <>
                  <Play className="size-3.5" aria-hidden="true" />
                  <span>Lanjut</span>
                </>
              ) : (
                <>
                  <Pause className="size-3.5" aria-hidden="true" />
                  <span>Jeda</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setSoundMuted((m) => !m)}
              aria-label={soundMuted ? 'Aktifkan suara' : 'Bisukan suara'}
              className="min-h-[44px] rounded-xl border border-champagne/25 bg-obsidian/65 flex items-center justify-center text-champagne hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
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
              aria-label="Ulang pertandingan"
              className="min-h-[44px] rounded-xl border border-champagne/25 bg-obsidian/65 flex items-center justify-center text-champagne hover:border-champagne hover:text-ivory cursor-pointer transition-colors"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="rounded-xl border border-champagne/16 bg-obsidian/60 p-3 space-y-1.5 font-sans text-xs text-taupe/90 leading-relaxed">
            <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-champagne">
              KONTROL &amp; FISIKA
            </p>
            <p>
              {mode === 'pvp'
                ? 'Desktop: W/A/S/D (Kiri) vs Panah (Kanan). HP/Tablet: sentuh langsung sisi masing-masing.'
                : 'Desktop: gerakkan mouse di sisi kiri (Champagne). HP: geser jari di sisi bawah. Keempat sudut 45° memantulkan puck aktif.'}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
