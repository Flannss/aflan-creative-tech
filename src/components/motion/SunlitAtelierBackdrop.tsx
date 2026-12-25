import React, { useEffect, useRef } from 'react';
import { InteractiveBackdropCanvas } from '@/components/motion/InteractiveBackdropCanvas';
import { useHeroInViewRef } from '@/hooks/useHeroInViewRef';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface SunlitAtelierBackdropProps {
  heroRef: React.RefObject<HTMLElement | null>;
  className?: string;
}

/**
 * Interactive "Golden Meridian & Magnetic Filaments" Hero Backdrop (120–160 FPS):
 * - Pairs Semi-Dark Roasted Chocolate (`#241914`) gallery lighting + thin framing hairlines
 *   with `InteractiveBackdropCanvas` (`atelier-meridian`: orbital arcs, magnetic micro-nodes,
 *   pointer gravity well & click Champagne pulse ring) + smooth DOM-ref pointer sheen.
 */
export const SunlitAtelierBackdrop: React.FC<SunlitAtelierBackdropProps> = ({
  heroRef,
  className = '',
}) => {
  const stageRef = useHeroInViewRef();
  const canHoverFine = useCanHoverFine();
  const sheenRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!canHoverFine) return;
    const heroEl = heroRef.current;
    const sheenEl = sheenRef.current;
    if (!heroEl || !sheenEl || typeof window === 'undefined') return;

    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReducedMotion) return;

    let currentX = 50;
    let currentY = 42;
    let targetX = 50;
    let targetY = 42;
    let rafId: number | null = null;
    let scrollResumeTimer: number | null = null;
    let isScrolling = false;
    let lastTime = 0;
    let cachedRect: DOMRect | null = null;

    const syncRect = () => {
      cachedRect = heroEl.getBoundingClientRect();
    };

    const tick = (now: number) => {
      const stageEl = stageRef.current;
      if (isScrolling || document.hidden || (stageEl && stageEl.dataset.inview === 'false')) {
        rafId = null;
        return;
      }

      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = now;

      const alpha = 1 - Math.exp(-4.8 * dt);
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
      if (rafId === null && !isScrolling && !document.hidden) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerEnter = () => syncRect();

    const onPointerMove = (event: PointerEvent) => {
      if (isScrolling) return;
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

    const onResize = () => {
      cachedRect = null;
    };

    const onScroll = () => {
      cachedRect = null;
      isScrolling = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (scrollResumeTimer !== null) {
        window.clearTimeout(scrollResumeTimer);
      }
      scrollResumeTimer = window.setTimeout(() => {
        scrollResumeTimer = null;
        isScrolling = false;
      }, 120);
    };

    heroEl.addEventListener('pointerenter', onPointerEnter, { passive: true });
    heroEl.addEventListener('pointermove', onPointerMove, { passive: true });
    heroEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (scrollResumeTimer !== null) window.clearTimeout(scrollResumeTimer);
      heroEl.removeEventListener('pointerenter', onPointerEnter);
      heroEl.removeEventListener('pointermove', onPointerMove);
      heroEl.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
    };
  }, [canHoverFine, heroRef, stageRef]);

  return (
    <div
      ref={stageRef}
      data-inview="true"
      aria-hidden="true"
      className={`hero-atmos-stage pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Crisp Luminous Champagne-Gold Upper Gallery Spotlight */}
      <div
        style={{
          background:
            'radial-gradient(ellipse 68% 48% at 50% 0%, rgba(229,208,174,0.14) 0%, rgba(194,152,104,0.045) 46%, transparent 78%)',
        }}
        className="absolute inset-0"
      />

      {/* Subtle Warm Rim Behind Center Portrait */}
      <div
        style={{
          background:
            'radial-gradient(ellipse 38% 46% at 50% 50%, rgba(229,208,174,0.09) 0%, rgba(194,152,104,0.035) 48%, transparent 76%)',
        }}
        className="absolute inset-0"
      />

      {/* Clean Thin Architectural Framing Hairlines */}
      <div className="hidden lg:block absolute inset-y-0 left-[8%] w-px bg-linear-to-b from-transparent via-[#E5D0AE]/[0.07] to-transparent" />
      <div className="hidden lg:block absolute inset-y-0 right-[8%] w-px bg-linear-to-b from-transparent via-[#E5D0AE]/[0.07] to-transparent" />
      <div className="absolute inset-x-[6%] top-[86px] h-px bg-linear-to-r from-transparent via-[#E5D0AE]/[0.08] to-transparent" />

      {/* 120–160 FPS Interactive Golden Meridian & Magnetic Filaments Canvas */}
      <InteractiveBackdropCanvas motif="atelier-meridian" tone="dark" />

      {/* Smooth Desktop Fine-Pointer Champagne Sheen */}
      {canHoverFine && (
        <div
          ref={sheenRef}
          style={{
            background:
              'radial-gradient(560px circle at var(--atelier-x, 50%) var(--atelier-y, 42%), rgba(229,208,174,0.09) 0%, rgba(194,152,104,0.03) 40%, transparent 68%)',
          }}
          className="absolute inset-0"
        />
      )}
    </div>
  );
};
