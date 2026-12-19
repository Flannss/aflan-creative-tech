import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface KineticWaveFieldProps {
  active?: boolean;
  className?: string;
}

interface MinimalArc {
  cxFrac: number;
  cyFrac: number;
  rScale: number;
  startAngle: number;
  span: number;
  driftSpeed: number;
  stroke: string;
  width: number;
  dashed?: boolean;
}

const MINIMAL_ARCS: readonly MinimalArc[] = [
  {
    cxFrac: 0.5,
    cyFrac: 0.54,
    rScale: 0.44,
    startAngle: -2.4,
    span: 1.9,
    driftSpeed: 0.06,
    stroke: 'rgba(223, 200, 166, 0.13)',
    width: 0.9,
  },
  {
    cxFrac: 0.5,
    cyFrac: 0.54,
    rScale: 0.58,
    startAngle: 0.45,
    span: 2.0,
    driftSpeed: -0.045,
    stroke: 'rgba(185, 141, 97, 0.11)',
    width: 0.85,
    dashed: true,
  },
] as const;

/**
 * Ultra-Light 120 FPS Architectural Arc Field:
 * - Only 2 crisp arcs + 1 gentle curvature ribbon, DPR capped `<= 1.15` (`<= 1.0` touch).
 * - Immediately pauses via `IntersectionObserver` + `visibilitychange` when Hero scrolls out of view.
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

    const pointer = {
      x: 0.5,
      y: 0.5,
      targetX: 0.5,
      targetY: 0.5,
      active: false,
      lastMoveAt: 0,
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const isTouch = !canHoverFine || rect.width < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isTouch ? 1.0 : 1.15);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (t: number, dt: number) => {
      ctx.clearRect(0, 0, width, height);
      const minDim = Math.min(width, height);
      const isWide = width >= 768;

      const interactive = canHoverFine && !prefersReducedMotion;
      const pointerAlive =
        interactive &&
        pointer.active &&
        performance.now() - pointer.lastMoveAt < 2200;

      if (pointerAlive) {
        const damp = 1 - Math.exp(-5 * dt);
        pointer.x += (pointer.targetX - pointer.x) * damp;
        pointer.y += (pointer.targetY - pointer.y) * damp;
      } else {
        const damp = 1 - Math.exp(-2 * dt);
        pointer.x += (0.5 - pointer.x) * damp;
        pointer.y += (0.5 - pointer.y) * damp;
      }

      const pxOffset = (pointer.x - 0.5) * (isWide ? 22 : 0);
      const pyOffset = (pointer.y - 0.5) * (isWide ? 16 : 0);

      const arcCount = isWide ? MINIMAL_ARCS.length : 1;
      for (let i = 0; i < arcCount; i += 1) {
        const arc = MINIMAL_ARCS[i];
        const cx = width * arc.cxFrac + pxOffset * (i === 0 ? 0.4 : -0.3);
        const cy = height * arc.cyFrac + pyOffset * (i === 0 ? 0.3 : -0.25);
        const radius = minDim * arc.rScale;
        const rot = prefersReducedMotion ? 0 : t * arc.driftSpeed;

        ctx.save();
        ctx.strokeStyle = arc.stroke;
        ctx.lineWidth = arc.width;
        if (arc.dashed) ctx.setLineDash([4, 8]);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, arc.startAngle + rot, arc.startAngle + arc.span + rot);
        ctx.stroke();
        ctx.restore();
      }

      const curveY1 = height * 0.72 + Math.sin(t * 0.24) * 12;
      const curveY2 = height * 0.28 + Math.cos(t * 0.2) * 12;
      const ctrlX = width * 0.5 + pxOffset * 1.8;
      const ctrlY = height * 0.48 + pyOffset * 2.0 + Math.sin(t * 0.3) * 14;
      ctx.strokeStyle = 'rgba(223, 200, 166, 0.11)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-24, curveY1);
      ctx.quadraticCurveTo(ctrlX, ctrlY, width + 24, curveY2);
      ctx.stroke();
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
      pointer.targetX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      pointer.targetY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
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
      { threshold: 0.01 },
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
