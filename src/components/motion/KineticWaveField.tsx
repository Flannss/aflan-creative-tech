import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface KineticWaveFieldProps {
  active?: boolean;
  className?: string;
}

interface ContourSpec {
  baseRatio: number;
  tiltSlope: number;
  amp: number;
  freq: number;
  speed: number;
  phase: number;
  stroke: string;
  width: number;
}

interface WarmMote {
  xFrac: number;
  yFrac: number;
  vx: number;
  vy: number;
  radius: number;
  isBurgundy: boolean;
  alpha: number;
}

const ARCHITECTURAL_CONTOURS: readonly ContourSpec[] = [
  { baseRatio: 0.18, tiltSlope: -0.08, amp: 24, freq: 1.35, speed: 0.3, phase: 0.4, stroke: 'rgba(223, 200, 166, 0.19)', width: 1.05 },
  { baseRatio: 0.34, tiltSlope: 0.06, amp: 32, freq: 1.75, speed: -0.24, phase: 1.9, stroke: 'rgba(185, 141, 97, 0.21)', width: 1.1 },
  { baseRatio: 0.51, tiltSlope: -0.05, amp: 22, freq: 2.1, speed: 0.34, phase: 3.1, stroke: 'rgba(142, 107, 75, 0.22)', width: 0.9 },
  { baseRatio: 0.68, tiltSlope: 0.09, amp: 28, freq: 1.4, speed: -0.3, phase: 4.5, stroke: 'rgba(223, 200, 166, 0.16)', width: 0.95 },
  { baseRatio: 0.84, tiltSlope: -0.04, amp: 20, freq: 1.95, speed: 0.25, phase: 5.4, stroke: 'rgba(185, 141, 97, 0.16)', width: 0.85 },
] as const;

function createWarmMotes(count: number): WarmMote[] {
  return Array.from({ length: count }, (_, idx) => ({
    xFrac: ((idx * 37 + 13) % 97) / 100,
    yFrac: ((idx * 53 + 29) % 97) / 100,
    vx: (((idx % 5) - 2) * 0.00018) || 0.00015,
    vy: -0.0002 - (idx % 4) * 0.00006,
    radius: 1.35 + (idx % 3) * 0.7,
    isBurgundy: idx % 5 === 2,
    alpha: 0.24 + (idx % 4) * 0.06,
  }));
}

/**
 * Architectural Multi-Layer Hero Kinetic Canvas (Layer 1 & Layer 3):
 * - Layer 1: Asymmetric low-opacity topographic contours in Champagne & Luxury Brown,
 *   gently bending near fine-pointer Desktop movement.
 * - Layer 3: Quiet ambient studio dust motes (Champagne + subtle Deep Burgundy accents).
 * - Automatically caps DPR <= 1.5, reduces density on `< 768px`, pauses offscreen/hidden tabs,
 *   and paints a static architectural frame when `prefers-reduced-motion` is enabled.
 */
export const KineticWaveField: React.FC<KineticWaveFieldProps> = ({
  active = true,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isInView = true;
    let time = 0;
    let lastFrameTime = performance.now();
    let motes: WarmMote[] = [];

    const pointer = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      vy: 0,
      active: false,
      lastMoveAt: 0,
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const isMobile = rect.width < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const moteCount = !canHoverFine ? (isMobile ? 8 : 10) : isMobile ? 8 : 13;
      if (motes.length !== moteCount) {
        motes = createWarmMotes(moteCount);
      }
    };

    const drawFrame = (t: number, dt: number) => {
      ctx.clearRect(0, 0, width, height);

      const interactive = canHoverFine && !prefersReducedMotion;
      const pointerAlive =
        interactive &&
        pointer.active &&
        performance.now() - pointer.lastMoveAt < 2600;

      if (pointerAlive) {
        const damp = 1 - Math.exp(-7.2 * dt);
        const nextY = pointer.y + (pointer.targetY - pointer.y) * damp;
        pointer.vy = dt > 0 ? (nextY - pointer.y) / (dt * 60) : 0;
        pointer.x += (pointer.targetX - pointer.x) * damp;
        pointer.y = nextY;
      } else {
        pointer.vy *= Math.exp(-6.5 * dt);
      }

      const contourCount = width >= 768 ? ARCHITECTURAL_CONTOURS.length : 4;
      const segments = width >= 768 ? 20 : 14;

      // Layer 1: Asymmetric Architectural Topographic Contours
      for (let index = 0; index < contourCount; index += 1) {
        const contour = ARCHITECTURAL_CONTOURS[index];
        ctx.beginPath();
        const pts: Array<{ x: number; y: number }> = [];

        for (let s = 0; s <= segments; s += 1) {
          const u = s / segments;
          const x = -24 + u * (width + 48);
          const baseline =
            height * (contour.baseRatio + (u - 0.5) * contour.tiltSlope);
          let y =
            baseline +
            Math.sin(u * Math.PI * contour.freq + t * contour.speed + contour.phase) *
              contour.amp +
            Math.cos(u * Math.PI * 0.9 - t * 0.22 + contour.phase * 0.6) *
              (contour.amp * 0.34);

          if (pointerAlive) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const dist = Math.hypot(dx, dy);
            const radius = 260;
            if (dist < radius) {
              const influence = Math.pow(1 - dist / radius, 1.8);
              const dir = dy >= 0 ? 1 : -1;
              y +=
                dir * influence * 24 +
                Math.max(-16, Math.min(16, pointer.vy * 1.1)) * influence;
            }
          }

          pts.push({ x, y });
        }

        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i += 1) {
          const midX = (pts[i].x + pts[i + 1].x) * 0.5;
          const midY = (pts[i].y + pts[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);

        ctx.strokeStyle = contour.stroke;
        ctx.lineWidth = contour.width;
        ctx.stroke();
      }

      // Layer 3: Quiet Ambient Studio Dust Motes (Champagne & subtle Burgundy)
      for (let m = 0; m < motes.length; m += 1) {
        const mote = motes[m];
        if (!prefersReducedMotion) {
          const scaleStep = dt * 60;
          mote.xFrac += mote.vx * scaleStep;
          mote.yFrac += mote.vy * scaleStep;
          if (mote.yFrac < -0.04) mote.yFrac = 1.04;
          if (mote.xFrac < -0.04) mote.xFrac = 1.04;
          if (mote.xFrac > 1.04) mote.xFrac = -0.04;
        }

        const mx = mote.xFrac * width;
        const my = mote.yFrac * height;
        const pulseAlpha = prefersReducedMotion
          ? mote.alpha
          : mote.alpha * (0.78 + 0.22 * Math.sin(t * 1.3 + m));

        ctx.fillStyle = mote.isBurgundy
          ? `rgba(150, 40, 52, ${pulseAlpha * 1.15})`
          : `rgba(223, 200, 166, ${pulseAlpha})`;
        ctx.beginPath();
        ctx.arc(mx, my, mote.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!isInView || document.hidden || prefersReducedMotion) return;

      const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
      lastFrameTime = now;
      time += dt;

      drawFrame(time, dt);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReducedMotion) {
        drawFrame(0.8, 0);
        return;
      }
      if (!rafId && isInView && !document.hidden) {
        lastFrameTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    resize();
    startLoop();

    const handlePointerMove = (e: PointerEvent) => {
      if (!canHoverFine || prefersReducedMotion || e.pointerType !== 'mouse') {
        return;
      }
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.targetX = e.clientX - rect.left;
      pointer.targetY = e.clientY - rect.top;
      pointer.active = true;
      pointer.lastMoveAt = performance.now();
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isInView = Boolean(entry?.isIntersecting);
        if (isInView) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.02 },
    );
    observer.observe(canvas);

    window.addEventListener('resize', resize, { passive: true });
    if (canHoverFine) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      stopLoop();
      observer.disconnect();
      window.removeEventListener('resize', resize);
      if (canHoverFine) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [active, canHoverFine, prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
};
