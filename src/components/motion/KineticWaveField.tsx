import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface KineticWaveFieldProps {
  active?: boolean;
  className?: string;
}

interface TopographicArc {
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

interface WarmMote {
  xFrac: number;
  yFrac: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

const TOPOGRAPHIC_ARCS: readonly TopographicArc[] = [
  {
    cxFrac: 0.5,
    cyFrac: 0.54,
    rScale: 0.44,
    startAngle: -2.4,
    span: 1.9,
    driftSpeed: 0.08,
    stroke: 'rgba(223, 200, 166, 0.14)',
    width: 0.9,
  },
  {
    cxFrac: 0.5,
    cyFrac: 0.54,
    rScale: 0.58,
    startAngle: 0.45,
    span: 2.1,
    driftSpeed: -0.06,
    stroke: 'rgba(185, 141, 97, 0.13)',
    width: 0.85,
    dashed: true,
  },
  {
    cxFrac: 0.14,
    cyFrac: 0.22,
    rScale: 0.36,
    startAngle: -0.25,
    span: 1.55,
    driftSpeed: 0.05,
    stroke: 'rgba(223, 200, 166, 0.11)',
    width: 0.8,
  },
  {
    cxFrac: 0.86,
    cyFrac: 0.82,
    rScale: 0.38,
    startAngle: 2.85,
    span: 1.5,
    driftSpeed: -0.07,
    stroke: 'rgba(185, 141, 97, 0.12)',
    width: 0.85,
  },
] as const;

function createWarmMotes(count: number): WarmMote[] {
  return Array.from({ length: count }, (_, idx) => ({
    xFrac: ((idx * 37 + 13) % 97) / 100,
    yFrac: ((idx * 53 + 29) % 97) / 100,
    vx: (((idx % 5) - 2) * 0.00013) || 0.0001,
    vy: -0.00015 - (idx % 3) * 0.00004,
    radius: 1.15 + (idx % 3) * 0.5,
    alpha: 0.18 + (idx % 3) * 0.05,
  }));
}

/**
 * 120fps Delta-Time Architectural Topographic & Meridian Field:
 * - Layered architectural topographic arcs + subtle intersecting radial meridian ticks
 *   + a single pointer-responsive curvature ribbon (calm autonomous drift on touch).
 * - DPR capped (`<= 1.25` Desktop / `<= 1.1` Mobile) and pauses automatically via
 *   `IntersectionObserver` + `visibilitychange` for zero idle burn.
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
      const dpr = Math.min(window.devicePixelRatio || 1, isTouch ? 1.1 : 1.25);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const moteCount = isTouch ? 4 : 6;
      if (motes.length !== moteCount) {
        motes = createWarmMotes(moteCount);
      }
    };

    const drawFrame = (t: number, dt: number) => {
      ctx.clearRect(0, 0, width, height);
      const minDim = Math.min(width, height);
      const isWide = width >= 768;

      const interactive = canHoverFine && !prefersReducedMotion;
      const pointerAlive =
        interactive &&
        pointer.active &&
        performance.now() - pointer.lastMoveAt < 2400;

      if (pointerAlive) {
        const damp = 1 - Math.exp(-5.5 * dt);
        pointer.x += (pointer.targetX - pointer.x) * damp;
        pointer.y += (pointer.targetY - pointer.y) * damp;
      } else {
        const damp = 1 - Math.exp(-2.2 * dt);
        pointer.x += (0.5 - pointer.x) * damp;
        pointer.y += (0.5 - pointer.y) * damp;
      }

      const pxOffset = (pointer.x - 0.5) * (isWide ? 28 : 0);
      const pyOffset = (pointer.y - 0.5) * (isWide ? 20 : 0);

      // 1. Layered Architectural Topographic Arcs
      const arcCount = isWide ? TOPOGRAPHIC_ARCS.length : 2;
      for (let i = 0; i < arcCount; i += 1) {
        const arc = TOPOGRAPHIC_ARCS[i];
        const cx = width * arc.cxFrac + pxOffset * (i % 2 === 0 ? 0.45 : -0.35);
        const cy = height * arc.cyFrac + pyOffset * (i % 2 === 0 ? 0.35 : -0.3);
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

      // 2. Delicate Intersecting Radial Meridian Ticks around Hero Center
      const meridianRadius = minDim * (isWide ? 0.44 : 0.42);
      const mCx = width * 0.5 + pxOffset * 0.25;
      const mCy = height * 0.54 + pyOffset * 0.2;
      const tickCount = isWide ? 12 : 8;
      ctx.strokeStyle = 'rgba(223, 200, 166, 0.14)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (let k = 0; k < tickCount; k += 1) {
        const angle = (Math.PI * 2 * k) / tickCount + (prefersReducedMotion ? 0 : t * 0.03);
        const inner = meridianRadius - 4;
        const outer = meridianRadius + (k % 3 === 0 ? 9 : 4);
        ctx.moveTo(mCx + Math.cos(angle) * inner, mCy + Math.sin(angle) * inner);
        ctx.lineTo(mCx + Math.cos(angle) * outer, mCy + Math.sin(angle) * outer);
      }
      ctx.stroke();

      // 3. Single Gentle Pointer-Responsive Diagonal Curvature Hairline
      const curveY1 = height * 0.72 + Math.sin(t * 0.28) * 14;
      const curveY2 = height * 0.28 + Math.cos(t * 0.24) * 14;
      const ctrlX = width * 0.5 + pxOffset * 2.2;
      const ctrlY = height * 0.48 + pyOffset * 2.4 + Math.sin(t * 0.35) * 18;
      ctx.strokeStyle = 'rgba(223, 200, 166, 0.12)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-24, curveY1);
      ctx.quadraticCurveTo(ctrlX, ctrlY, width + 24, curveY2);
      ctx.stroke();

      // 4. Subtle Floating Warm Champagne Motes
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
          : mote.alpha * (0.8 + 0.2 * Math.sin(t * 1.05 + m));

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
