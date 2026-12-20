import React, { useEffect, useRef } from 'react';
import { useHeroInViewRef } from '@/hooks/useHeroInViewRef';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface SunlitAtelierBackdropProps {
  heroRef: React.RefObject<HTMLElement | null>;
  className?: string;
}

interface AmbientMote {
  id: string;
  left: string;
  top: string;
  size: number;
  duration: string;
  delay: string;
}

const AMBIENT_MOTES: readonly AmbientMote[] = [
  { id: 'm1', left: '18%', top: '74%', size: 2.5, duration: '10.2s', delay: '0s' },
  { id: 'm2', left: '42%', top: '78%', size: 2, duration: '11.8s', delay: '-3.4s' },
  { id: 'm3', left: '66%', top: '70%', size: 2.5, duration: '9.6s', delay: '-5.8s' },
  { id: 'm4', left: '84%', top: '66%', size: 2, duration: '11.4s', delay: '-2.1s' },
] as const;

/**
 * Pristine Architectural Gallery Hero Lighting (60–120 FPS GPU-Only):
 * - Zero muddy brown fog blobs: 1 crisp Champagne-Gold upper gallery spotlight +
 *   1 subtle portrait rim + thin architectural framing hairlines + 4 luminous motes.
 * - Smooth DOM-ref pointer sheen (`--atelier-x`/`--atelier-y`) on desktop fine-pointer only.
 * - Auto-pauses offscreen & on hidden tabs via `useHeroInViewRef`.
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

      const alpha = 1 - Math.exp(-6.0 * dt);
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

    const onPointerEnter = () => syncRect();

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
            'radial-gradient(ellipse 68% 48% at 50% 0%, rgba(232,213,181,0.13) 0%, rgba(197,162,118,0.04) 46%, transparent 78%)',
        }}
        className="absolute inset-0"
      />

      {/* Subtle Deep-Warm Rim Behind Center Portrait */}
      <div
        style={{
          background:
            'radial-gradient(ellipse 36% 44% at 50% 50%, rgba(232,213,181,0.085) 0%, rgba(197,162,118,0.03) 48%, transparent 76%)',
        }}
        className="aflan-calm-pool-c absolute inset-0 will-change-[transform,opacity]"
      />

      {/* Clean Thin Architectural Framing Hairlines */}
      <div className="hidden lg:block absolute inset-y-0 left-[8%] w-px bg-linear-to-b from-transparent via-[#DFC8A6]/[0.07] to-transparent" />
      <div className="hidden lg:block absolute inset-y-0 right-[8%] w-px bg-linear-to-b from-transparent via-[#DFC8A6]/[0.07] to-transparent" />
      <div className="absolute inset-x-[6%] top-[86px] h-px bg-linear-to-r from-transparent via-[#DFC8A6]/[0.08] to-transparent" />

      {/* 4 Crisp Tiny Luminous Champagne Motes (Pure CSS GPU translate3d) */}
      {AMBIENT_MOTES.map((mote) => (
        <span
          key={mote.id}
          style={{
            left: mote.left,
            top: mote.top,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            animationDuration: mote.duration,
            animationDelay: mote.delay,
          }}
          className="aflan-dust-mote absolute rounded-full bg-[#EFE0C6]"
        />
      ))}

      {/* Smooth Desktop Fine-Pointer Champagne Sheen */}
      {canHoverFine && (
        <div
          ref={sheenRef}
          style={{
            background:
              'radial-gradient(560px circle at var(--atelier-x, 50%) var(--atelier-y, 42%), rgba(232,213,181,0.08) 0%, rgba(197,162,118,0.025) 40%, transparent 68%)',
          }}
          className="absolute inset-0"
        />
      )}
    </div>
  );
};
