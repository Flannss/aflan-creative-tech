import React, { useEffect, useRef } from 'react';
import { useHeroInViewRef } from '@/hooks/useHeroInViewRef';

interface SunlitAtelierBackdropProps {
  heroRef: React.RefObject<HTMLElement | null>;
  className?: string;
}

/**
 * Home Hero — Living "Sunlit Atelier" Atmosphere (60–120 FPS GPU-Only):
 * - 3 silky, wide multi-stop radial-gradient warm light pools drifting on asynchronous
 *   periods (26s, 34s reverse, 40s) using strictly compositor `transform` & `opacity`.
 * - Passive fine-pointer sheen updating `--atelier-x` / `--atelier-y` directly on the DOM
 *   node with dt-clamped exponential damping (zero React re-renders, zero idle rAF burn).
 * - Zero filter blur, zero SVG noise filters, auto-pauses offscreen via `useHeroInViewRef`.
 */
export const SunlitAtelierBackdrop: React.FC<SunlitAtelierBackdropProps> = ({
  heroRef,
  className = '',
}) => {
  const stageRef = useHeroInViewRef();
  const sheenRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const heroEl = heroRef.current;
    const sheenEl = sheenRef.current;
    if (!heroEl || !sheenEl || typeof window === 'undefined') return;

    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || isReducedMotion) return;

    let currentX = 50;
    let currentY = 42;
    let targetX = 50;
    let targetY = 42;
    let rafId: number | null = null;
    let lastTime = 0;
    let cachedRect: DOMRect | null = null;

    const syncRect = () => {
      cachedRect = heroEl.getBoundingClientRect();
    };

    const tick = (now: number) => {
      const stageEl = stageRef.current;
      if (stageEl && stageEl.dataset.inview === 'false') {
        rafId = null;
        return;
      }

      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = now;

      const alpha = 1 - Math.exp(-5.5 * dt);
      currentX += (targetX - currentX) * alpha;
      currentY += (targetY - currentY) * alpha;

      sheenEl.style.setProperty('--atelier-x', `${currentX.toFixed(2)}%`);
      sheenEl.style.setProperty('--atelier-y', `${currentY.toFixed(2)}%`);

      if (Math.abs(targetX - currentX) < 0.05 && Math.abs(targetY - currentY) < 0.05) {
        currentX = targetX;
        currentY = targetY;
        sheenEl.style.setProperty('--atelier-x', `${currentX.toFixed(2)}%`);
        sheenEl.style.setProperty('--atelier-y', `${currentY.toFixed(2)}%`);
        rafId = null;
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === null) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerEnter = () => {
      syncRect();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!cachedRect || cachedRect.width === 0 || cachedRect.height === 0) {
        syncRect();
      }
      if (!cachedRect || cachedRect.width === 0 || cachedRect.height === 0) return;

      const relX = ((event.clientX - cachedRect.left) / cachedRect.width) * 100;
      const relY = ((event.clientY - cachedRect.top) / cachedRect.height) * 100;
      targetX = Math.max(8, Math.min(92, relX));
      targetY = Math.max(8, Math.min(92, relY));
      startLoop();
    };

    const onPointerLeave = () => {
      targetX = 50;
      targetY = 42;
      startLoop();
    };

    const invalidateRect = () => {
      cachedRect = null;
    };

    heroEl.addEventListener('pointerenter', onPointerEnter, { passive: true });
    heroEl.addEventListener('pointermove', onPointerMove, { passive: true });
    heroEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('resize', invalidateRect, { passive: true });
    window.addEventListener('scroll', invalidateRect, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      heroEl.removeEventListener('pointerenter', onPointerEnter);
      heroEl.removeEventListener('pointermove', onPointerMove);
      heroEl.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', invalidateRect);
      window.removeEventListener('scroll', invalidateRect);
    };
  }, [heroRef, stageRef]);

  return (
    <div
      ref={stageRef}
      data-inview="true"
      aria-hidden="true"
      className={`hero-atmos-stage pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Pool A: Upper-Left Warm Window Glow (26s organic figure-8 drift) */}
      <div
        style={{
          background:
            'radial-gradient(ellipse 68% 64% at 44% 44%, rgba(223,200,166,0.145) 0%, rgba(223,200,166,0.095) 25%, rgba(176,137,96,0.056) 50%, rgba(176,137,96,0.018) 75%, transparent 100%)',
          animationDuration: '26s',
        }}
        className="aflan-calm-pool-a absolute -top-[18%] -left-[14%] w-[74%] h-[78%] will-change-[transform,opacity]"
      />

      {/* Pool B: Center-Right Portrait Halo (34s asynchronous reverse drift) */}
      <div
        style={{
          background:
            'radial-gradient(ellipse 62% 66% at 54% 48%, rgba(176,137,96,0.125) 0%, rgba(176,137,96,0.082) 25%, rgba(138,109,75,0.046) 50%, rgba(138,109,75,0.015) 75%, transparent 100%)',
          animationDuration: '34s',
        }}
        className="aflan-calm-pool-b absolute top-[4%] -right-[10%] w-[72%] h-[82%] will-change-[transform,opacity]"
      />

      {/* Pool C: Lower Architectural Undertone (40s quiet breathing undertone) */}
      <div
        style={{
          background:
            'radial-gradient(ellipse 72% 60% at 50% 56%, rgba(138,109,75,0.105) 0%, rgba(138,109,75,0.068) 25%, rgba(111,79,55,0.036) 50%, rgba(111,79,55,0.012) 75%, transparent 100%)',
          animationDuration: '40s',
        }}
        className="aflan-calm-pool-c absolute -bottom-[18%] left-[12%] w-[76%] h-[62%] will-change-[transform,opacity]"
      />

      {/* Fine-Pointer Responsive Matte Silk Sheen (DOM CSS vars, 0 React re-renders) */}
      <div
        ref={sheenRef}
        style={{
          background:
            'radial-gradient(620px circle at var(--atelier-x, 50%) var(--atelier-y, 42%), rgba(223,200,166,0.075) 0%, rgba(176,137,96,0.032) 38%, transparent 68%)',
        }}
        className="absolute inset-0"
      />

      {/* Delicate Horizon Architectural Framing Hairline */}
      <div
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(223,200,166,0.11) 24%, rgba(176,137,96,0.16) 50%, rgba(223,200,166,0.11) 76%, transparent 100%)',
        }}
        className="absolute inset-x-[6%] bottom-[12%] h-px opacity-75"
      />
    </div>
  );
};
