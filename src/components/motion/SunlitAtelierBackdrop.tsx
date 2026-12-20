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

// Trimmed to 4 subtle motes to slash GPU layer overdraw by >50%
const AMBIENT_MOTES: readonly AmbientMote[] = [
  { id: 'm1', left: '18%', top: '74%', size: 2.5, duration: '10.2s', delay: '0s' },
  { id: 'm2', left: '42%', top: '78%', size: 2, duration: '11.8s', delay: '-3.4s' },
  { id: 'm3', left: '66%', top: '70%', size: 2.5, duration: '9.6s', delay: '-5.8s' },
  { id: 'm4', left: '84%', top: '66%', size: 2, duration: '11.4s', delay: '-2.1s' },
] as const;

/**
 * Low-Overdraw "Sunlit Atelier" Hero Backdrop (60–120 FPS GPU-Only):
 * - Cut simultaneous full-bleed layers >50%: 2 wide radial warm light pools +
 *   1 soft diagonal afternoon veil + 4 tiny CSS motes (zero JS frames).
 * - DOM-ref pointer sheen active strictly on desktop fine-pointer devices (omitted on touch).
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
      {/* Pool A: Upper-Left Warm Window Glow (14s organic drift) */}
      <div
        style={{
          background:
            'radial-gradient(ellipse 64% 60% at 44% 42%, rgba(223,200,166,0.20) 0%, rgba(223,200,166,0.12) 28%, rgba(176,137,96,0.065) 54%, transparent 94%)',
          animationDuration: '14s',
        }}
        className="aflan-calm-pool-a absolute -top-[20%] -left-[16%] w-[78%] h-[82%] will-change-transform"
      />

      {/* Pool B: Center-Right Portrait Halo (19s reverse drift) */}
      <div
        style={{
          background:
            'radial-gradient(ellipse 60% 64% at 54% 48%, rgba(176,137,96,0.18) 0%, rgba(176,137,96,0.105) 28%, rgba(138,109,75,0.05) 56%, transparent 94%)',
          animationDuration: '19s',
        }}
        className="aflan-calm-pool-b absolute top-[4%] -right-[12%] w-[76%] h-[84%] will-change-transform"
      />

      {/* 1 Soft Diagonal Afternoon Veil */}
      <div
        style={{
          background:
            'linear-gradient(120deg, transparent 14%, rgba(223,200,166,0.095) 42%, rgba(176,137,96,0.055) 66%, transparent 88%)',
        }}
        className="aflan-sunbeam-a absolute -top-[28%] -left-[10%] w-[74%] h-[136%] will-change-transform"
      />

      {/* 4 Tiny Warm Champagne Ambient Motes (Pure CSS GPU translate3d) */}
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
          className="aflan-dust-mote absolute rounded-full bg-[#DFC8A6]"
        />
      ))}

      {/* Fine-Pointer Responsive Matte Silk Sheen (Desktop Fine-Pointer Only) */}
      {canHoverFine && (
        <div
          ref={sheenRef}
          style={{
            background:
              'radial-gradient(620px circle at var(--atelier-x, 50%) var(--atelier-y, 42%), rgba(223,200,166,0.09) 0%, rgba(176,137,96,0.04) 38%, transparent 68%)',
          }}
          className="absolute inset-0"
        />
      )}
    </div>
  );
};
