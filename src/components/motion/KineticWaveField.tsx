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
  alpha: number;
}

const ARCHITECTURAL_CONTOURS: readonly ContourSpec[] = [
  { baseRatio: 0.24, tiltSlope: -0.06, amp: 20, freq: 1.3, speed: 0.22, phase: 0.5, stroke: 'rgba(223, 200, 166, 0.14)', width: 0.95 },
  { baseRatio: 0.52, tiltSlope: 0.05, amp: 24, freq: 1.65, speed: -0.19, phase: 2.1, stroke: 'rgba(185, 141, 97, 0.15)', width: 1.0 },
  { baseRatio: 0.78, tiltSlope: -0.04, amp: 18, freq: 1.45, speed: 0.24, phase: 4.2, stroke: 'rgba(223, 200, 166, 0.11)', width: 0.85 },
] as const;

function createWarmMotes(count: number): WarmMote[] {
  return Array.from({ length: count }, (_, idx) => ({
    xFrac: ((idx * 37 + 13) % 97) / 100,
    yFrac: ((idx * 53 + 29) % 97) / 100,
    vx: (((idx % 5) - 2) * 0.00014) || 0.00012,
    vy: -0.00016 - (idx % 3) * 0.00005,
    radius: 1.2 + (idx % 3) * 0.55,
    alpha: 0.2 + (idx % 3) * 0.05,
  }));
}

/**
 * Lightweight 120fps Delta-Time Architectural Hero Canvas:
 * - Capped DPR (`<= 1.25` desktop / `<= 1.1` touch) and minimal draw calls (3 contours + 5-7 motes)
 *   for genuinely snappy rendering across low-to-high spec devices.
 * - Automatically pauses via `IntersectionObserver` & `visibilitychange` when offscreen.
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
    const ctx = canvas.getContext('2d', { alpha: true });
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
      active: false,
      lastMoveAt: 0,
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const isTouch = !canHoverFine || rect.width < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isTouch ? 1.1 : 1.25);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const moteCount = isTouch ? 5 : 7;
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
        performance.now() - pointer.lastMoveAt < 2200;

      if (pointerAlive) {
        const damp = 1 - Math.exp(-6.8 * dt);
        pointer.x += (pointer.targetX - pointer.x) * damp;
        pointer.y += (pointer.targetY - pointer.y) * damp;
      }

      const contourCount = width >= 768 ? ARCHITECTURAL_CONTOURS.length : 2;
      const segments = width >= 768 ? 14 : 10;

      for (let index = 0; index < contourCount; index += 1) {
        const contour = ARCHITECTURAL_CONTOURS[index];
        ctx.beginPath();
        let prevX = -20;
        let prevY = 0;

        for (let s = 0; s <= segments; s += 1) {
          const u = s / segments;
          const x = -20 + u * (width + 40);
          const baseline =
            height * (contour.baseRatio + (u - 0.5) * contour.tiltSlope);
          let y =
            baseline +
            Math.sin(u * Math.PI * contour.freq + t * contour.speed + contour.phase) *
              contour.amp;

          if (pointerAlive) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 52900) {
              const dist = Math.sqrt(distSq);
              const influence = 1 - dist / 230;
              y += (dy >= 0 ? 1 : -1) * influence * influence * 18;
            }
          }

          if (s === 0) {
            ctx.moveTo(x, y);
          } else {
            const midX = (prevX + x) * 0.5;
            const midY = (prevY + y) * 0.5;
            ctx.quadraticCurveTo(prevX, prevY, midX, midY);
            if (s === segments) ctx.lineTo(x, y);
          }
          prevX = x;
          prevY = y;
        }

        ctx.strokeStyle = contour.stroke;
        ctx.lineWidth = contour.width;
        ctx.stroke();
      }

      // Subtle floating studio Champagne motes
      const scaleStep = dt * 60;
      for (let m = 0; m < motes.length; m += 1) {
        const mote = motes[m];
        if (!prefersReducedMotion) {
          mote.xFrac += mote.vx * scaleStep;
          mote.yFrac += mote.vy * scaleStep;
          if (mote.yFrac < -0.04) mote.yFrac = 1.04;
          if (mote.xFrac < -0.04) mote.xFrac = 1.04;
          if (mote.xFrac > 1.04) mote.xFrac = -0.04;
        }

        const pulseAlpha = prefersReducedMotion
          ? mote.alpha
          : mote.alpha * (0.8 + 0.2 * Math.sin(t * 1.1 + m));

        ctx.fillStyle = `rgba(223, 200, 166, ${pulseAlpha})`;
        ctx.beginPath();
        ctx.arc(mote.xFrac * width, mote.yFrac * height, mote.radius, 0, Math.PI * 2);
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
      if (!canHoverFine || prefersReducedMotion || e.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.targetX = e.clientX - rect.left;
      pointer.targetY = e.clientY - rect.top;
      pointer.active = true;
      pointer.lastMoveAt = performance.now();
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
