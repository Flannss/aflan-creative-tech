import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Cpu,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { OnlineLobbyBar } from '@/components/games/OnlineLobbyBar';
import { useOnlineRoom } from '@/hooks/useOnlineRoom';
import { playChessSound } from '@/lib/games/chessSound';
import type { OnlineMessage } from '@/lib/games/onlineRoom';
import {
  RALLY_GOAL_MAX_X,
  RALLY_GOAL_MIN_X,
  RALLY_MALLET_R,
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
  type RallySide,
  type RallyState,
  type Vec2,
} from '@/lib/games/velvetRallyEngine';

type RallyPlayMode = 'ai' | 'pvp' | 'online';

type RallyOnlinePayload =
  | {
      kind: 'snapshot';
      px: number;
      py: number;
      bx: number;
      by: number;
      tx: number;
      ty: number;
      sb: number;
      st: number;
      winner: RallySide | null;
    }
  | {
      kind: 'guest_target';
      x: number;
      y: number;
    };

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface VelvetRallyGameProps {
  initialRoomCode?: string | null;
}

export const VelvetRallyGame: React.FC<VelvetRallyGameProps> = ({
  initialRoomCode = null,
}) => {
  const [mode, setMode] = useState<RallyPlayMode>(() =>
    initialRoomCode ? 'online' : 'ai',
  );
  const [aiDifficulty, setAiDifficulty] = useState<RallyAIDifficulty>('normal');
  const [player1Name, setPlayer1Name] = useState('Aflan');
  const [player2Name, setPlayer2Name] = useState('Ata');
  const [soundMuted, setSoundMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hudScore, setHudScore] = useState({ bottom: 0, top: 0 });
  const [winner, setWinner] = useState<RallySide | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<RallyState>(createInitialRallyState());
  const bottomTargetRef = useRef<Vec2>({ x: RALLY_TABLE_W / 2, y: RALLY_TABLE_H - 110 });
  const topTargetRef = useRef<Vec2>({ x: RALLY_TABLE_W / 2, y: 110 });
  const keysRef = useRef<Set<string>>(new Set());
  const trailRef = useRef<Vec2[]>([]);
  const sparksRef = useRef<SparkParticle[]>([]);
  const soundMutedRef = useRef(soundMuted);
  const pausedRef = useRef(paused);
  const modeRef = useRef(mode);
  const aiDiffRef = useRef(aiDifficulty);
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

  const spawnSparks = useCallback((x: number, y: number, color: string, count = 10) => {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 70 + Math.random() * 190;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color,
      });
    }
  }, []);

  const resetMatch = useCallback(() => {
    const fresh = createInitialRallyState();
    stateRef.current = fresh;
    bottomTargetRef.current = { x: fresh.bottom.x, y: fresh.bottom.y };
    topTargetRef.current = { x: fresh.top.x, y: fresh.top.y };
    trailRef.current = [];
    sparksRef.current = [];
    setHudScore({ bottom: 0, top: 0 });
    setWinner(null);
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

      if (payload.kind === 'guest_target') {
        topTargetRef.current = clampMalletTarget('top', payload.x, payload.y);
      } else if (payload.kind === 'snapshot') {
        const cur = stateRef.current;
        const prevB = cur.score.bottom;
        const prevT = cur.score.top;

        stateRef.current = {
          ...cur,
          puck: { x: payload.px, y: payload.py, vx: 0, vy: 0 },
          bottom: { x: payload.bx, y: payload.by, vx: 0, vy: 0 },
          top: { x: payload.tx, y: payload.ty, vx: 0, vy: 0 },
          score: { bottom: payload.sb, top: payload.st },
          winner: payload.winner,
        };

        if (payload.sb !== prevB || payload.st !== prevT) {
          setHudScore({ bottom: payload.sb, top: payload.st });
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

  useEffect(() => {
    if (mode === 'online' && onlineRoom.status === 'connected') {
      resetMatch();
    }
  }, [mode, onlineRoom.status, resetMatch]);

  useEffect(() => {
    if (initialRoomCode) {
      setMode('online');
    }
  }, [initialRoomCode]);

  // Keyboard listener for Local 2P (WASD for top, Arrows for bottom)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(
          e.key,
        )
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

  // Main 60fps Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = RALLY_TABLE_W * dpr;
    canvas.height = RALLY_TABLE_H * dpr;

    let rafId = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const curMode = modeRef.current;
      const room = onlineRef.current;
      const isOnlineGuest = curMode === 'online' && room.role === 'guest';
      const isWaitingOnline = curMode === 'online' && room.status !== 'connected';

      // Keyboard movement for Local 2P
      if (curMode === 'pvp' && !pausedRef.current) {
        const kbSpeed = 620 * dt;
        const keys = keysRef.current;
        if (keys.has('w')) topTargetRef.current.y -= kbSpeed;
        if (keys.has('s')) topTargetRef.current.y += kbSpeed;
        if (keys.has('a')) topTargetRef.current.x -= kbSpeed;
        if (keys.has('d')) topTargetRef.current.x += kbSpeed;
        topTargetRef.current = clampMalletTarget(
          'top',
          topTargetRef.current.x,
          topTargetRef.current.y,
        );

        if (keys.has('arrowup')) bottomTargetRef.current.y -= kbSpeed;
        if (keys.has('arrowdown')) bottomTargetRef.current.y += kbSpeed;
        if (keys.has('arrowleft')) bottomTargetRef.current.x -= kbSpeed;
        if (keys.has('arrowright')) bottomTargetRef.current.x += kbSpeed;
        bottomTargetRef.current = clampMalletTarget(
          'bottom',
          bottomTargetRef.current.x,
          bottomTargetRef.current.y,
        );
      }

      // Physics step (authoritative for AI, Local 2P, and Online Host)
      if (!pausedRef.current && !isOnlineGuest && !isWaitingOnline) {
        const curState = stateRef.current;
        const resolvedTopTarget =
          curMode === 'ai'
            ? computeRallyAITarget(curState, aiDiffRef.current)
            : topTargetRef.current;
        const topMaxSpeed =
          curMode === 'ai' ? (aiDiffRef.current === 'hard' ? 760 : 510) : 1650;

        const { nextState, events } = stepRallyPhysics(
          curState,
          dt,
          bottomTargetRef.current,
          resolvedTopTarget,
          topMaxSpeed,
        );
        stateRef.current = nextState;

        for (const ev of events) {
          if (ev.type === 'hit') {
            spawnSparks(ev.x, ev.y, '#DFC8A6', 8);
            playChessSound('hit', soundMutedRef.current);
          } else if (ev.type === 'wall') {
            spawnSparks(ev.x, ev.y, '#B98D61', 6);
            playChessSound('wall', soundMutedRef.current);
          } else if (ev.type === 'goal' || ev.type === 'gameover') {
            spawnSparks(
              ev.x,
              ev.y,
              ev.scorer === 'bottom' ? '#FAF3E6' : '#D95967',
              18,
            );
            setHudScore({ ...nextState.score });
            if (nextState.winner) setWinner(nextState.winner);
            playChessSound(
              ev.type === 'gameover' ? 'gameover' : 'goal',
              soundMutedRef.current,
            );
          }
        }

        // Stream authoritative state to Online Guest (~30Hz)
        if (
          curMode === 'online' &&
          room.role === 'host' &&
          room.status === 'connected' &&
          now - lastNetSendRef.current >= 32
        ) {
          lastNetSendRef.current = now;
          room.sendAction({
            kind: 'snapshot',
            px: Math.round(nextState.puck.x),
            py: Math.round(nextState.puck.y),
            bx: Math.round(nextState.bottom.x),
            by: Math.round(nextState.bottom.y),
            tx: Math.round(nextState.top.x),
            ty: Math.round(nextState.top.y),
            sb: nextState.score.bottom,
            st: nextState.score.top,
            winner: nextState.winner,
          });
        }
      }

      // Update puck trail & sparks
      const s = stateRef.current;
      trailRef.current.push({ x: s.puck.x, y: s.puck.y });
      if (trailRef.current.length > 12) trailRef.current.shift();

      sparksRef.current = sparksRef.current
        .map((sp) => ({
          ...sp,
          x: sp.x + sp.vx * dt,
          y: sp.y + sp.vy * dt,
          life: sp.life - dt * 2.8,
        }))
        .filter((sp) => sp.life > 0);

      // Draw Table
      ctx.save();
      ctx.scale(dpr, dpr);
      if (isOnlineGuest) {
        ctx.translate(RALLY_TABLE_W, RALLY_TABLE_H);
        ctx.rotate(Math.PI);
      }

      const bgGrad = ctx.createLinearGradient(0, 0, 0, RALLY_TABLE_H);
      bgGrad.addColorStop(0, '#1D1410');
      bgGrad.addColorStop(0.5, '#251A15');
      bgGrad.addColorStop(1, '#1B130F');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, RALLY_TABLE_W, RALLY_TABLE_H);

      // Court Hairlines
      ctx.strokeStyle = 'rgba(223, 200, 166, 0.22)';
      ctx.lineWidth = 1.5;

      // Center line
      ctx.beginPath();
      ctx.moveTo(RALLY_WALL_PAD, RALLY_TABLE_H / 2);
      ctx.lineTo(RALLY_TABLE_W - RALLY_WALL_PAD, RALLY_TABLE_H / 2);
      ctx.stroke();

      // Center circle & crest dot
      ctx.beginPath();
      ctx.arc(RALLY_TABLE_W / 2, RALLY_TABLE_H / 2, 68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(RALLY_TABLE_W / 2, RALLY_TABLE_H / 2, 5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(223, 200, 166, 0.45)';
      ctx.fill();

      // Goal arcs
      ctx.beginPath();
      ctx.arc(RALLY_TABLE_W / 2, RALLY_WALL_PAD, 88, 0, Math.PI);
      ctx.strokeStyle = 'rgba(180, 52, 67, 0.45)';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(RALLY_TABLE_W / 2, RALLY_TABLE_H - RALLY_WALL_PAD, 88, Math.PI, Math.PI * 2);
      ctx.strokeStyle = 'rgba(223, 200, 166, 0.42)';
      ctx.stroke();

      // Outer Rails (with open goal mouths)
      ctx.strokeStyle = 'rgba(223, 200, 166, 0.55)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';

      // Left & Right rails
      ctx.beginPath();
      ctx.moveTo(RALLY_WALL_PAD, RALLY_WALL_PAD);
      ctx.lineTo(RALLY_WALL_PAD, RALLY_TABLE_H - RALLY_WALL_PAD);
      ctx.moveTo(RALLY_TABLE_W - RALLY_WALL_PAD, RALLY_WALL_PAD);
      ctx.lineTo(RALLY_TABLE_W - RALLY_WALL_PAD, RALLY_TABLE_H - RALLY_WALL_PAD);
      // Top side segments
      ctx.moveTo(RALLY_WALL_PAD, RALLY_WALL_PAD);
      ctx.lineTo(RALLY_GOAL_MIN_X, RALLY_WALL_PAD);
      ctx.moveTo(RALLY_GOAL_MAX_X, RALLY_WALL_PAD);
      ctx.lineTo(RALLY_TABLE_W - RALLY_WALL_PAD, RALLY_WALL_PAD);
      // Bottom side segments
      ctx.moveTo(RALLY_WALL_PAD, RALLY_TABLE_H - RALLY_WALL_PAD);
      ctx.lineTo(RALLY_GOAL_MIN_X, RALLY_TABLE_H - RALLY_WALL_PAD);
      ctx.moveTo(RALLY_GOAL_MAX_X, RALLY_TABLE_H - RALLY_WALL_PAD);
      ctx.lineTo(RALLY_TABLE_W - RALLY_WALL_PAD, RALLY_TABLE_H - RALLY_WALL_PAD);
      ctx.stroke();

      // Goal Mouth Glows
      ctx.strokeStyle = 'rgba(199, 61, 77, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(RALLY_GOAL_MIN_X, 3);
      ctx.lineTo(RALLY_GOAL_MAX_X, 3);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(232, 210, 174, 0.85)';
      ctx.beginPath();
      ctx.moveTo(RALLY_GOAL_MIN_X, RALLY_TABLE_H - 3);
      ctx.lineTo(RALLY_GOAL_MAX_X, RALLY_TABLE_H - 3);
      ctx.stroke();

      // Puck Motion Trail
      trailRef.current.forEach((pt, idx) => {
        const ratio = (idx + 1) / trailRef.current.length;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, RALLY_PUCK_R * (0.45 + ratio * 0.52), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(223, 200, 166, ${ratio * 0.22})`;
        ctx.fill();
      });

      // Puck
      const puckGrad = ctx.createRadialGradient(
        s.puck.x - 5,
        s.puck.y - 5,
        2,
        s.puck.x,
        s.puck.y,
        RALLY_PUCK_R,
      );
      puckGrad.addColorStop(0, '#FFFDF8');
      puckGrad.addColorStop(0.55, '#DFC8A6');
      puckGrad.addColorStop(1, '#9E7347');
      ctx.beginPath();
      ctx.arc(s.puck.x, s.puck.y, RALLY_PUCK_R, 0, Math.PI * 2);
      ctx.fillStyle = puckGrad;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#241711';
      ctx.stroke();

      // Draw Mallets Helper
      const drawMallet = (x: number, y: number, isChampagne: boolean) => {
        const grad = ctx.createRadialGradient(x - 8, y - 8, 4, x, y, RALLY_MALLET_R);
        if (isChampagne) {
          grad.addColorStop(0, '#FFFDF8');
          grad.addColorStop(0.55, '#E2C8A0');
          grad.addColorStop(1, '#A67A4B');
        } else {
          grad.addColorStop(0, '#C73D4D');
          grad.addColorStop(0.6, '#7E1E29');
          grad.addColorStop(1, '#330A0F');
        }
        ctx.beginPath();
        ctx.arc(x, y, RALLY_MALLET_R, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = isChampagne ? '#261812' : '#E8D2AE';
        ctx.stroke();

        // Inner glass handle ring
        ctx.beginPath();
        ctx.arc(x, y, RALLY_MALLET_R * 0.45, 0, Math.PI * 2);
        ctx.strokeStyle = isChampagne
          ? 'rgba(38, 24, 18, 0.45)'
          : 'rgba(232, 210, 174, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      };

      drawMallet(s.top.x, s.top.y, false);
      drawMallet(s.bottom.x, s.bottom.y, true);

      // Sparks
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

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [spawnSparks]);

  const mapPointerToTable = (clientX: number, clientY: number): Vec2 | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    let x = ((clientX - rect.left) / rect.width) * RALLY_TABLE_W;
    let y = ((clientY - rect.top) / rect.height) * RALLY_TABLE_H;

    // Guest renders rotated 180deg, so invert input back into Host's logical top half
    if (mode === 'online' && onlineRoom.role === 'guest') {
      x = RALLY_TABLE_W - x;
      y = RALLY_TABLE_H - y;
    }

    return { x, y };
  };

  const handleCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = mapPointerToTable(e.clientX, e.clientY);
    if (!pt) return;

    if (mode === 'online' && onlineRoom.role === 'guest') {
      const clamped = clampMalletTarget('top', pt.x, pt.y);
      topTargetRef.current = clamped;
      const now = performance.now();
      if (onlineRoom.status === 'connected' && now - lastNetSendRef.current >= 24) {
        lastNetSendRef.current = now;
        onlineRoom.sendAction({
          kind: 'guest_target',
          x: Math.round(clamped.x),
          y: Math.round(clamped.y),
        });
      }
      return;
    }

    if (mode === 'pvp') {
      // Split-screen touch / pointer support
      if (pt.y < RALLY_TABLE_H / 2) {
        topTargetRef.current = clampMalletTarget('top', pt.x, pt.y);
      } else {
        bottomTargetRef.current = clampMalletTarget('bottom', pt.x, pt.y);
      }
      return;
    }

    bottomTargetRef.current = clampMalletTarget('bottom', pt.x, pt.y);
  };

  const handleSwitchMode = (nextMode: RallyPlayMode) => {
    if (mode === 'online' && nextMode !== 'online') {
      onlineRoom.disconnect();
    }
    setMode(nextMode);
    resetMatch();
  };

  const handleRematch = () => {
    resetMatch();
    if (mode === 'online' && onlineRoom.status === 'connected') {
      onlineRoom.sendRematch(player1Name.trim() || 'Aflan');
    }
  };

  const bottomName =
    mode === 'online'
      ? onlineRoom.role === 'guest'
        ? onlineRoom.opponentName
        : player1Name.trim() || 'Aflan'
      : player1Name.trim() || 'Aflan';

  const topName =
    mode === 'ai'
      ? `AMDZ AI (${aiDifficulty === 'hard' ? 'Hard' : 'Normal'})`
      : mode === 'online'
        ? onlineRoom.role === 'guest'
          ? player1Name.trim() || 'Aflan'
          : onlineRoom.opponentName
        : player2Name.trim() || 'Ata';

  const isGuestView = mode === 'online' && onlineRoom.role === 'guest';

  return (
    <div className="relative max-w-[1380px] mx-auto w-full">
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_370px] gap-6 xl:gap-8 items-start">
        {/* LEFT COLUMN — 60fps Velvet Rally Canvas Arena */}
        <div className="flex flex-col items-center min-w-0 w-full">
          <div className="w-full max-w-[min(92vw,440px)] sm:max-w-[min(86vw,460px)] lg:max-w-[min(52vh,460px)] flex flex-col gap-2.5 min-w-0">
            {/* Live Scoreboard Header */}
            <div className="rounded-xl border border-champagne/22 bg-obsidian/80 px-4 py-2.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="block font-mono text-[9px] tracking-[0.14em] uppercase text-taupe truncate">
                  {isGuestView ? bottomName : topName}
                </span>
                <span className="font-serif text-2xl text-[#E49AA2] tabular-nums">
                  {isGuestView ? hudScore.bottom : hudScore.top}
                </span>
              </div>
              <div className="text-center">
                <span className="block font-mono text-[9px] tracking-[0.18em] uppercase text-champagne">
                  FIRST TO {RALLY_WIN_SCORE}
                </span>
                <span className="font-mono text-[10px] text-taupe">60FPS KINETIC</span>
              </div>
              <div className="min-w-0 text-right">
                <span className="block font-mono text-[9px] tracking-[0.14em] uppercase text-taupe truncate">
                  {isGuestView ? topName : bottomName}
                </span>
                <span className="font-serif text-2xl text-champagne tabular-nums">
                  {isGuestView ? hudScore.top : hudScore.bottom}
                </span>
              </div>
            </div>

            {/* Canvas Stage */}
            <div className="glass-prism-card relative rounded-2xl p-2 sm:p-2.5 select-none">
              <div className="relative z-10 rounded-xl overflow-hidden border border-champagne/30 bg-[#1A120E] shadow-[0_22px_54px_rgba(8,5,4,0.62)]">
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
                  aria-label="Arena Velvet Rally 60fps"
                  className="block w-full aspect-[5/8] cursor-crosshair"
                />
              </div>

              {winner && (
                <div
                  role="status"
                  className="absolute inset-0 z-40 flex items-center justify-center rounded-2xl bg-[#160F0C]/88 p-5"
                >
                  <div className="rounded-2xl border border-champagne/45 bg-obsidian p-6 text-center space-y-4 max-w-xs w-full shadow-2xl">
                    <div className="mx-auto size-11 rounded-full bg-[#7A2029]/85 border border-champagne/45 flex items-center justify-center text-champagne">
                      <Trophy className="size-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-champagne">
                        MATCH COMPLETE · {hudScore.bottom} – {hudScore.top}
                      </p>
                      <h4 className="font-serif text-2xl font-light text-ivory">
                        {winner === 'bottom' ? bottomName : topName} Menang
                      </h4>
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
          </div>
        </div>

        {/* RIGHT COLUMN — Controls & Mode */}
        <aside className="glass-prism-card rounded-2xl p-4 sm:p-5 flex flex-col gap-4 w-full">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-champagne/15">
            <div>
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-champagne">
                VELVET RALLY
              </span>
              <h2 className="font-serif text-xl font-light text-ivory">
                Kinetic Table Duel
              </h2>
            </div>
            <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-taupe">
              TARGET {RALLY_WIN_SCORE} POIN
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
                aria-label="Nama Pemain Bawah"
                placeholder="Aflan"
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-obsidian/80 border border-champagne/25 text-xs text-ivory focus:outline-none focus:border-champagne"
              />
              <input
                type="text"
                maxLength={16}
                value={player2Name}
                onChange={(e) => setPlayer2Name(e.target.value)}
                aria-label="Nama Pemain Atas"
                placeholder="Ata"
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-obsidian/80 border border-[#9E2A37]/50 text-xs text-ivory focus:outline-none focus:border-champagne"
              />
            </div>
          )}

          {/* Compact Action Toolbar */}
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
              KONTROL
            </p>
            <p>
              {mode === 'pvp'
                ? 'Desktop: W/A/S/D (Atas) vs Panah (Bawah). Tablet/HP: sentuh langsung bagian atas & bawah meja.'
                : 'Gerakkan pemukul memakai mouse/trackpad di Desktop atau geser langsung dengan jari di HP/Tablet.'}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
