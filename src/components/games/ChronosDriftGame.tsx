import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, RotateCcw, Sparkles, Zap } from 'lucide-react';
import { recordArcadeResult } from '@/lib/games/arcadeScore';

interface ChronosDriftGameProps {
  isFullscreen?: boolean;
  muted?: boolean;
}

interface BarrierArc {
  radius: number;
  gapAngle: number;
  gapWidth: number;
  rotSpeed: number;
  passed: boolean;
}

interface ResonanceOrb {
  radius: number;
  angle: number;
  collected: boolean;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

type RunPhase = 'ready' | 'playing' | 'gameover';

const BEST_STORAGE_KEY = 'aflan_game_best_chronos';
const TWO_PI = Math.PI * 2;

function readBestScore(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(BEST_STORAGE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeBestScore(score: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BEST_STORAGE_KEY, String(Math.round(score)));
    window.dispatchEvent(new CustomEvent('aflan-game-best-updated'));
  } catch {
    // Ignore storage quota restrictions
  }
}

function normalizeAngle(a: number): number {
  let out = a % TWO_PI;
  if (out < 0) out += TWO_PI;
  return out;
}

function angleDiff(a: number, b: number): number {
  const d = Math.abs(normalizeAngle(a) - normalizeAngle(b));
  return d > Math.PI ? TWO_PI - d : d;
}

function createGlowSprite(innerRgba: string, midRgba: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 36;
  c.height = 36;
  const gctx = c.getContext('2d');
  if (!gctx) return null;
  const grad = gctx.createRadialGradient(18, 18, 1, 18, 18, 18);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.42, midRgba);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, 36, 36);
  return c;
}

/**
 * Game #2 — Chronos Drift (Modern Orbital Dodge & Focus-Pulse Arcade):
 * - Smooth dt-normalized 60–120fps HTML5 canvas (DPR <= 1.5, pre-baked radial glow sprites).
 * - Keyboard (`A/D`, `Left/Right`, `Space` Focus Pulse) + Mobile Press-Hold Left/Right.
 * - Progressive speed tiers (`Tenang -> Cepat -> Presisi`), Resonance Orbs (`x1 -> x8`),
 *   and 1.5s Slow-Motion Focus Pulse bullet-time.
 */
export const ChronosDriftGame: React.FC<ChronosDriftGameProps> = ({
  isFullscreen = false,
  muted = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef<boolean>(muted);
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const [phase, setPhase] = useState<RunPhase>('ready');
  const [hudScore, setHudScore] = useState<number>(0);
  const [hudCombo, setHudCombo] = useState<number>(1);
  const [hudMaxCombo, setHudMaxCombo] = useState<number>(1);
  const [hudPulsePct, setHudPulsePct] = useState<number>(60);
  const [hudPulseActive, setHudPulseActive] = useState<boolean>(false);
  const [hudTier, setHudTier] = useState<'Tenang' | 'Cepat' | 'Presisi'>('Tenang');
  const [bestScore, setBestScore] = useState<number>(readBestScore);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);

  const playTone = useCallback(
    (freq: number, duration: number, type: OscillatorType = 'sine', gainPeak = 0.06) => {
      if (mutedRef.current || typeof window === 'undefined') return;
      try {
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtor();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch {
        // Ignore audio autoplay blocks
      }
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => undefined);
        audioCtxRef.current = null;
      }
    };
  }, []);

  // Mutable simulation state inside ref (zero React setState per frame)
  const simRef = useRef({
    phase: 'ready' as RunPhase,
    playerAngle: -Math.PI * 0.5,
    inputLeft: false,
    inputRight: false,
    score: 0,
    combo: 1,
    maxCombo: 1,
    pulseCharge: 60, // 0..100
    pulseTimer: 0, // >0 while slow-mo active
    elapsed: 0,
    spawnTimer: 0.75,
    barriers: [] as BarrierArc[],
    orbs: [] as ResonanceOrb[],
    sparks: [] as SparkParticle[],
    hitFlash: 0,
    best: readBestScore(),
    hudSyncAcc: 0,
  });

  const triggerFocusPulse = useCallback(() => {
    const s = simRef.current;
    if (s.phase !== 'playing' || s.pulseTimer > 0 || s.pulseCharge < 35) return;
    s.pulseCharge = Math.max(0, s.pulseCharge - 35);
    s.pulseTimer = 1.5;
    setHudPulseActive(true);
    setHudPulsePct(Math.round(s.pulseCharge));
    playTone(392, 0.22, 'triangle', 0.07);
    playTone(587.3, 0.28, 'sine', 0.05);
  }, [playTone]);

  const startRun = useCallback(() => {
    const s = simRef.current;
    s.phase = 'playing';
    s.playerAngle = -Math.PI * 0.5;
    s.score = 0;
    s.combo = 1;
    s.maxCombo = 1;
    s.pulseCharge = 60;
    s.pulseTimer = 0;
    s.elapsed = 0;
    s.spawnTimer = 0.55;
    s.barriers = [];
    s.orbs = [];
    s.sparks = [];
    s.hitFlash = 0;
    s.hudSyncAcc = 0;

    setIsNewBest(false);
    setHudScore(0);
    setHudCombo(1);
    setHudMaxCombo(1);
    setHudPulsePct(60);
    setHudPulseActive(false);
    setHudTier('Tenang');
    setPhase('playing');
    playTone(523.25, 0.14, 'triangle', 0.06);
  }, [playTone]);

  // Keyboard controls (A/D, ArrowLeft/Right, Space for Focus Pulse / Start)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        simRef.current.inputLeft = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        simRef.current.inputRight = true;
      } else if (e.key === ' ' || e.key === 'Enter') {
        if (simRef.current.phase !== 'playing') {
          e.preventDefault();
          startRun();
        } else if (e.key === ' ') {
          e.preventDefault();
          triggerFocusPulse();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        simRef.current.inputLeft = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        simRef.current.inputRight = false;
      }
    };

    const onBlur = () => {
      simRef.current.inputLeft = false;
      simRef.current.inputRight = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [startRun, triggerFocusPulse]);

  // Main dt-normalized Canvas 2D Loop (DPR <= 1.5, pre-baked glow sprites)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const champSprite = createGlowSprite('rgba(250,246,240,0.95)', 'rgba(229,208,174,0.45)');
    const orbSprite = createGlowSprite('rgba(229,208,174,0.95)', 'rgba(194,152,104,0.38)');

    let w = 640;
    let h = 420;
    let dpr = 1;
    let rafId: number | null = null;
    let lastTs = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      w = Math.max(300, Math.round(rect.width));
      h = Math.max(280, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnBurst = (x: number, y: number, count: number) => {
      const s = simRef.current;
      for (let i = 0; i < count; i += 1) {
        const ang = (TWO_PI * i) / count + Math.random() * 0.4;
        const spd = 48 + Math.random() * 120;
        s.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.28,
          size: 1.8 + Math.random() * 2.2,
        });
      }
      if (s.sparks.length > 60) {
        s.sparks.splice(0, s.sparks.length - 60);
      }
    };

    const tick = (now: number) => {
      if (document.hidden) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const dt = lastTs ? Math.min((now - lastTs) / 1000, 0.05) : 1 / 60;
      lastTs = now;

      const s = simRef.current;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const minDim = Math.min(w, h);
      const orbitR = Math.max(46, Math.min(82, minDim * 0.2));
      const maxSpawnR = Math.hypot(cx, cy) + 28;

      if (s.phase === 'playing') {
        const timeScale = s.pulseTimer > 0 ? 0.38 : 1;
        const simDt = dt * timeScale;
        s.elapsed += simDt;

        if (s.pulseTimer > 0) {
          s.pulseTimer = Math.max(0, s.pulseTimer - dt);
          if (s.pulseTimer === 0) {
            setHudPulseActive(false);
          }
        } else {
          s.pulseCharge = Math.min(100, s.pulseCharge + dt * 4.5);
        }

        // Player orbital angular velocity (feels crisp even during bullet-time)
        const turnDir = (s.inputRight ? 1 : 0) - (s.inputLeft ? 1 : 0);
        const angularSpeed = s.pulseTimer > 0 ? 4.4 : 4.9;
        s.playerAngle = normalizeAngle(s.playerAngle + turnDir * angularSpeed * dt);

        // Progressive tiers
        const tierSpeed = Math.min(205, 92 + s.elapsed * 3.2);
        const spawnCadence = Math.max(0.68, 1.48 - s.elapsed * 0.017);
        const gapWidth = Math.max(0.84, 1.24 - s.elapsed * 0.008);

        s.spawnTimer -= simDt;
        if (s.spawnTimer <= 0) {
          s.spawnTimer = spawnCadence;
          const gapAngle = Math.random() * TWO_PI;
          const rotSign = Math.random() > 0.5 ? 1 : -1;
          const rotSpeed = s.elapsed > 14 ? rotSign * (0.16 + Math.min(0.45, (s.elapsed - 14) * 0.014)) : 0;

          s.barriers.push({
            radius: maxSpawnR,
            gapAngle,
            gapWidth,
            rotSpeed,
            passed: false,
          });

          // Spawn a golden Resonance Orb neatly aligned with the safe corridor
          if (Math.random() < 0.78) {
            s.orbs.push({
              radius: maxSpawnR + 18,
              angle: normalizeAngle(gapAngle + (Math.random() - 0.5) * (gapWidth * 0.45)),
              collected: false,
            });
          }
        }

        // Survival points tick smoothly
        s.score += dt * 12 * s.combo;

        // Update barriers & check fair polar collision
        const px = cx + Math.cos(s.playerAngle) * orbitR;
        const py = cy + Math.sin(s.playerAngle) * orbitR;

        for (let i = s.barriers.length - 1; i >= 0; i -= 1) {
          const b = s.barriers[i];
          b.radius -= tierSpeed * simDt;
          b.gapAngle = normalizeAngle(b.gapAngle + b.rotSpeed * simDt);

          if (!b.passed && b.radius < orbitR - 11) {
            b.passed = true;
            s.score += 35 * s.combo;
            playTone(330 + Math.min(260, s.combo * 24), 0.07, 'sine', 0.032);
          }

          if (Math.abs(b.radius - orbitR) < 9.5) {
            const diff = angleDiff(s.playerAngle, b.gapAngle);
            const safeHalf = b.gapWidth * 0.5 - 0.07;
            if (diff > safeHalf) {
              // Collision -> Game Over
              s.phase = 'gameover';
              s.hitFlash = 1;
              spawnBurst(px, py, 18);
              playTone(135, 0.34, 'sawtooth', 0.07);
              const finalScore = Math.round(s.score);
              setHudScore(finalScore);
              setHudCombo(s.combo);
              setHudMaxCombo(s.maxCombo);
              setHudPulseActive(false);
              if (finalScore > s.best) {
                s.best = finalScore;
                setBestScore(finalScore);
                setIsNewBest(true);
                writeBestScore(finalScore);
                if (finalScore >= 250) {
                  recordArcadeResult('win');
                }
              }
              setPhase('gameover');
              break;
            }
          }

          if (b.radius < 18) {
            s.barriers.splice(i, 1);
          }
        }

        // Update Resonance Orbs
        for (let i = s.orbs.length - 1; i >= 0; i -= 1) {
          const orb = s.orbs[i];
          orb.radius -= tierSpeed * simDt;
          if (!orb.collected && Math.abs(orb.radius - orbitR) < 16) {
            if (angleDiff(s.playerAngle, orb.angle) < 0.28) {
              orb.collected = true;
              s.combo = Math.min(8, s.combo + 1);
              s.maxCombo = Math.max(s.maxCombo, s.combo);
              s.score += 90 * s.combo;
              s.pulseCharge = Math.min(100, s.pulseCharge + 28);
              spawnBurst(
                cx + Math.cos(orb.angle) * orb.radius,
                cy + Math.sin(orb.angle) * orb.radius,
                10,
              );
              playTone(587 + s.combo * 45, 0.12, 'triangle', 0.055);
            }
          }
          if (orb.collected || orb.radius < 20) {
            s.orbs.splice(i, 1);
          }
        }

        // Throttled HUD React sync (every 90ms — zero 120Hz React churn)
        s.hudSyncAcc += dt;
        if (s.hudSyncAcc >= 0.09) {
          s.hudSyncAcc = 0;
          setHudScore(Math.round(s.score));
          setHudCombo(s.combo);
          setHudPulsePct(Math.round(s.pulseCharge));
          const nextTier =
            s.elapsed >= 32 ? 'Presisi' : s.elapsed >= 14 ? 'Cepat' : 'Tenang';
          setHudTier(nextTier);
        }
      } else {
        // Gentle idle orbital drift in ready state
        s.playerAngle = normalizeAngle(s.playerAngle + dt * 0.55);
      }

      if (s.hitFlash > 0) {
        s.hitFlash = Math.max(0, s.hitFlash - dt * 2.4);
      }

      for (let i = s.sparks.length - 1; i >= 0; i -= 1) {
        const sp = s.sparks[i];
        sp.life += dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= Math.exp(-3.5 * dt);
        sp.vy *= Math.exp(-3.5 * dt);
        if (sp.life >= sp.maxLife) s.sparks.splice(i, 1);
      }

      // ---- RENDER SCENE ----
      ctx.fillStyle = s.pulseTimer > 0 ? '#1F1510' : '#1B120E';
      ctx.fillRect(0, 0, w, h);

      // Subtle Concentric Horology Dial Rings
      const ringSteps = [orbitR, orbitR * 1.85, orbitR * 2.75, orbitR * 3.65];
      ctx.lineWidth = 1;
      for (let i = 0; i < ringSteps.length; i += 1) {
        ctx.strokeStyle =
          i === 0 ? 'rgba(229,208,174,0.28)' : 'rgba(194,152,104,0.09)';
        ctx.beginPath();
        ctx.arc(cx, cy, ringSteps[i], 0, TWO_PI);
        ctx.stroke();
      }

      // 12 Subtle Watch-Dial Hour Ticks on Orbit Ring
      ctx.strokeStyle = 'rgba(229,208,174,0.2)';
      for (let t = 0; t < 12; t += 1) {
        const a = (t / 12) * TWO_PI;
        const r1 = orbitR - 4;
        const r2 = orbitR + 4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
        ctx.stroke();
      }

      // Center Core Emblem & Focus Pulse Aura
      if (s.pulseTimer > 0) {
        ctx.strokeStyle = 'rgba(229,208,174,0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, orbitR * (1.08 + (1.5 - s.pulseTimer) * 0.25), 0, TWO_PI);
        ctx.stroke();
      }

      ctx.fillStyle = '#241914';
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, TWO_PI);
      ctx.fill();
      ctx.strokeStyle = s.pulseCharge >= 35 ? '#E5D0AE' : 'rgba(194,152,104,0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Charge arc around center dial
      const chargeAngle = (s.pulseCharge / 100) * TWO_PI;
      ctx.strokeStyle = s.pulseTimer > 0 ? '#FAF6F0' : '#C29868';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 29, -Math.PI * 0.5, -Math.PI * 0.5 + chargeAngle);
      ctx.stroke();

      // Closing Bronze Arc Barriers
      for (let i = 0; i < s.barriers.length; i += 1) {
        const b = s.barriers[i];
        const startA = b.gapAngle + b.gapWidth * 0.5;
        const endA = b.gapAngle - b.gapWidth * 0.5 + TWO_PI;
        const nearDanger = b.radius < orbitR + 58 && b.radius > orbitR - 8;

        ctx.strokeStyle = nearDanger
          ? '#D48A5A'
          : s.pulseTimer > 0
            ? 'rgba(229,208,174,0.72)'
            : '#B08960';
        ctx.lineWidth = nearDanger ? 8.5 : 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(4, b.radius), startA, endA);
        ctx.stroke();

        // Crisp inner Champagne highlight rim
        ctx.strokeStyle = nearDanger ? '#FAF6F0' : 'rgba(229,208,174,0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(4, b.radius - 3), startA, endA);
        ctx.stroke();
      }

      // Resonance Orbs
      for (let i = 0; i < s.orbs.length; i += 1) {
        const orb = s.orbs[i];
        const ox = cx + Math.cos(orb.angle) * orb.radius;
        const oy = cy + Math.sin(orb.angle) * orb.radius;
        if (orbSprite) {
          ctx.drawImage(orbSprite, ox - 14, oy - 14, 28, 28);
        }
        ctx.fillStyle = '#FAF6F0';
        ctx.beginPath();
        ctx.arc(ox, oy, 4.5, 0, TWO_PI);
        ctx.fill();
      }

      // Player Champagne Orbital Pointer (Sleek Directional Chevron)
      const px = cx + Math.cos(s.playerAngle) * orbitR;
      const py = cy + Math.sin(s.playerAngle) * orbitR;
      if (champSprite) {
        ctx.drawImage(champSprite, px - 18, py - 18, 36, 36);
      }

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(s.playerAngle + Math.PI * 0.5);
      ctx.fillStyle = '#FAF6F0';
      ctx.beginPath();
      ctx.moveTo(0, -8.5);
      ctx.lineTo(6.5, 6);
      ctx.lineTo(0, 3);
      ctx.lineTo(-6.5, 6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8C2430';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      // Spark Particles
      for (let i = 0; i < s.sparks.length; i += 1) {
        const sp = s.sparks[i];
        const alpha = 1 - sp.life / sp.maxLife;
        ctx.fillStyle = `rgba(229,208,174,${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, TWO_PI);
        ctx.fill();
      }

      // Brief Burgundy Impact Rim Flash on Collision
      if (s.hitFlash > 0) {
        ctx.fillStyle = `rgba(140,36,48,${(s.hitFlash * 0.28).toFixed(2)})`;
        ctx.fillRect(0, 0, w, h);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [playTone]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (simRef.current.phase !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    if (relX < rect.width * 0.5) {
      simRef.current.inputLeft = true;
      simRef.current.inputRight = false;
    } else {
      simRef.current.inputRight = true;
      simRef.current.inputLeft = false;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    simRef.current.inputLeft = false;
    simRef.current.inputRight = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div
      className={`rounded-2xl border border-[#4B3529] bg-[#241914] p-4 sm:p-5 flex flex-col gap-4 ${
        isFullscreen ? 'h-full' : ''
      }`}
    >
      {/* Top Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 font-mono text-[10px] tracking-[0.15em] uppercase tabular-nums">
          <div className="px-3 py-1.5 rounded-xl bg-[#1B120E] border border-[#4B3529]">
            <span className="text-[#C4AB90]">Skor </span>
            <span className="text-[#FAF6F0] font-medium">{hudScore}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-[#1B120E] border border-[#4B3529]">
            <span className="text-[#C4AB90]">Combo </span>
            <span className="text-[#E5D0AE] font-medium">×{hudCombo}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-[#1B120E] border border-[#4B3529]">
            <span className="text-[#C4AB90]">Terbaik </span>
            <span className="text-[#E5D0AE] font-medium">{bestScore}</span>
          </div>
          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full border border-[#E5D0AE]/25 bg-[#302119] text-[#E5D0AE]">
            Tempo: {hudTier}
          </span>
        </div>

        {/* Focus Pulse Action Gauge */}
        <button
          type="button"
          disabled={phase !== 'playing' || hudPulsePct < 35 || hudPulseActive}
          onClick={triggerFocusPulse}
          className={`inline-flex items-center gap-2 min-h-[38px] px-4 py-1.5 rounded-full border font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
            hudPulseActive
              ? 'bg-[#FAF6F0] text-[#241914] border-[#FAF6F0] font-medium'
              : hudPulsePct >= 35 && phase === 'playing'
                ? 'bg-[#E5D0AE] text-[#241914] border-[#E5D0AE] font-medium hover:bg-[#FAF6F0]'
                : 'bg-[#1B120E] text-[#C4AB90] border-[#4B3529]'
          }`}
        >
          <Zap className="size-3.5" aria-hidden="true" />
          <span>
            {hudPulseActive ? 'Slow-Mo Aktif' : `Focus Pulse (${hudPulsePct}%)`}
          </span>
        </button>
      </div>

      {/* Main Orbital Canvas Arena */}
      <div
        className={`relative w-full rounded-xl overflow-hidden border border-[#E5D0AE]/20 bg-[#1B120E] ${
          isFullscreen ? 'flex-1 min-h-[340px]' : 'h-[380px] sm:h-[440px]'
        }`}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handleStagePointerDown}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={handleStagePointerUp}
          className="block w-full h-full touch-none select-none cursor-crosshair"
        />

        {/* Ready / Game Over Overlay */}
        {phase !== 'playing' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center p-4 bg-[#1B120E]/74">
            <div className="w-full max-w-sm rounded-2xl bg-[#241914] border border-[#E5D0AE]/35 p-6 text-center space-y-4 shadow-[0_20px_50px_rgba(8,5,3,0.7)]">
              <div className="space-y-1.5">
                <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#E5D0AE]">
                  {phase === 'ready' ? 'ORBITAL DODGE · REFLEKS' : 'RUN SELESAI'}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-light text-[#FAF6F0]">
                  {phase === 'ready' ? 'Chronos Drift' : `Skor ${hudScore}`}
                </h2>
                <p className="font-sans text-xs sm:text-sm text-[#EFE6D8]/80 leading-relaxed">
                  {phase === 'ready'
                    ? 'Putar jarum Champagne melewati celah cincin perunggu. Ambil orb untuk combo ×8 dan tekan Spasi untuk Focus Pulse (slow-motion 1.5 dtk).'
                    : isNewBest
                      ? 'Rekor pribadi baru tercatat di perangkat ini.'
                      : 'Tetap tenang di kecepatan tinggi dan manfaatkan Focus Pulse saat celah menyempit.'}
                </p>
              </div>

              {phase === 'gameover' && (
                <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[10px] uppercase tracking-[0.12em] tabular-nums">
                  <div className="rounded-xl bg-[#1B120E] border border-[#4B3529] p-2.5">
                    <span className="block text-[#C4AB90]">Skor</span>
                    <span className="text-sm text-[#FAF6F0] font-medium">{hudScore}</span>
                  </div>
                  <div className="rounded-xl bg-[#1B120E] border border-[#4B3529] p-2.5">
                    <span className="block text-[#C4AB90]">Combo Maks</span>
                    <span className="text-sm text-[#E5D0AE] font-medium">×{hudMaxCombo}</span>
                  </div>
                  <div className="rounded-xl bg-[#1B120E] border border-[#4B3529] p-2.5">
                    <span className="block text-[#C4AB90]">Terbaik</span>
                    <span className="text-sm text-[#E5D0AE] font-medium">{bestScore}</span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={startRun}
                className="btn-atelier-primary w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#E5D0AE] text-[#241914] hover:bg-[#FAF6F0] font-mono text-[11px] tracking-[0.16em] uppercase font-medium transition-colors cursor-pointer"
              >
                {phase === 'ready' ? (
                  <>
                    <Play className="size-3.5" aria-hidden="true" />
                    <span>Mulai Drift</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    <span>Main Lagi (Enter)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Mobile Tactile Left/Right Steering Controls */}
        {phase === 'playing' && (
          <div className="md:hidden absolute inset-x-3 bottom-3 z-10 flex items-center justify-between pointer-events-none">
            <button
              type="button"
              aria-label="Putar kiri"
              onPointerDown={() => {
                simRef.current.inputLeft = true;
              }}
              onPointerUp={() => {
                simRef.current.inputLeft = false;
              }}
              onPointerLeave={() => {
                simRef.current.inputLeft = false;
              }}
              className="pointer-events-auto size-12 rounded-full bg-[#241914]/88 border border-[#E5D0AE]/35 text-[#E5D0AE] flex items-center justify-center active:bg-[#E5D0AE] active:text-[#241914]"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Putar kanan"
              onPointerDown={() => {
                simRef.current.inputRight = true;
              }}
              onPointerUp={() => {
                simRef.current.inputRight = false;
              }}
              onPointerLeave={() => {
                simRef.current.inputRight = false;
              }}
              className="pointer-events-auto size-12 rounded-full bg-[#241914]/88 border border-[#E5D0AE]/35 text-[#E5D0AE] flex items-center justify-center active:bg-[#E5D0AE] active:text-[#241914]"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Minimal Bottom Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] uppercase text-[#C4AB90]">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="size-3 text-[#E5D0AE]" aria-hidden="true" />
          <span>A/D atau ←/→ putar orbit · Spasi aktifkan Focus Pulse</span>
        </span>
        <span className="hidden sm:inline text-[#E5D0AE]/80">Sentuh kiri / kanan layar di ponsel</span>
      </div>
    </div>
  );
};
