import React, { useEffect, useRef } from 'react';
import { useHeroInViewRef } from '@/hooks/useHeroInViewRef';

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
  { id: 'm1', left: '14%', top: '76%', size: 2.5, duration: '9.5s', delay: '0s' },
  { id: 'm2', left: '26%', top: '64%', size: 2, duration: '11.5s', delay: '-3.2s' },
  { id: 'm3', left: '38%', top: '82%', size: 3, duration: '10.2s', delay: '-5.8s' },
  { id: 'm4', left: '49%', top: '58%', size: 2, duration: '12.4s', delay: '-1.6s' },
  { id: 'm5', left: '62%', top: '78%', size: 2.5, duration: '8.8s', delay: '-4.4s' },
  { id: 'm6', left: '73%', top: '66%', size: 3, duration: '11.2s', delay: '-7.1s' },
  { id: 'm7', left: '84%', top: '74%', size: 2, duration: '10.6s', delay: '-2.4s' },
  { id: 'm8', left: '91%', top: '60%', size: 2.5, duration: '12.0s', delay: '-6.3s' },
] as const;

/**
 * Home Hero — "Living Afternoon Sunbeams & Dust Motes" (60–120 FPS GPU-Only):
 * - 3 silky multi-stop warm radial light pools (0.16–0.22 peak opacity, 14s / 19s / 24s drift).
 * - 2 feathered diagonal afternoon light veils gliding gently across upper Espresso.
 * - 8 tiny warm Champagne ambient dust motes rising calmly via pure CSS translate3d (0 JS frames).
 * - Passive fine-pointer DOM-ref sheen (`--atelier-x` / `--atelier-y`, zero React re-renders).
 * - Auto-pauses offscreen & on hidden tabs via `useHeroInViewRef`.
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
  }, [heroRef, stageRef]);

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
            'radial-gradient(ellipse 64% 60% at 44% 42%, rgba(223,200,166,0.21) 0%, rgba(223,200,166,0.13) 26%, rgba(176,137,96,0.072) 52%, rgba(176,137,96,0.022) 76%, transparent 100%)',
          animationDuration: '14s',
        }}
        className="aflan-calm-pool-a absolute -top-[20%] -left-[16%] w-[78%] h-[82%] will-change-[transform,opacity]"
      />

      {/* Pool B: Center-Right Portrait Halo (19s asynchronous reverse drift) */}
      <div
        style={{
          background:
            'radial-gradient(ellipse 60% 64% at 54% 48%, rgba(176,137,96,0.19) 0%, rgba(176,137,96,0.115) 26%, rgba(138,109,75,0.06) 52%, rgba(138,109,75,0.018) 76%, transparent 100%)',
          animationDuration: '19s',
        }}
        className="aflan-calm-pool-b absolute top-[2%] -right-[12%] w-[76%] h-[86%] will-change-[transform,opacity]"
      />

      {/* Pool C: Lower Architectural Undertone (24s calm breath) */}
      <div
        style={{
          background:
            'radial-gradient(ellipse 70% 58% at 50% 56%, rgba(138,109,75,0.165) 0%, rgba(138,109,75,0.095) 28%, rgba(111,79,55,0.048) 54%, rgba(111,79,55,0.014) 76%, transparent 100%)',
          animationDuration: '24s',
        }}
        className="aflan-calm-pool-c absolute -bottom-[18%] left-[10%] w-[80%] h-[66%] will-change-[transform,opacity]"
      />

      {/* 2 Feathered Diagonal Afternoon Sunbeam Veils (Soft Wide Gradients, Never Harsh Stripes) */}
      <div
        style={{
          background:
            'linear-gradient(118deg, transparent 14%, rgba(223,200,166,0.095) 40%, rgba(246,241,233,0.05) 52%, rgba(176,137,96,0.055) 66%, transparent 88%)',
        }}
        className="aflan-sunbeam-a absolute -top-[28%] -left-[12%] w-[76%] h-[138%] will-change-[transform,opacity]"
      />
      <div
        style={{
          background:
            'linear-gradient(128deg, transparent 18%, rgba(176,137,96,0.085) 44%, rgba(223,200,166,0.065) 58%, transparent 84%)',
        }}
        className="aflan-sunbeam-b absolute -top-[22%] left-[22%] w-[68%] h-[132%] will-change-[transform,opacity]"
      />

      {/* 8 Tiny Warm Champagne Ambient Dust Motes (Pure CSS GPU translate3d, 0 JS Frames) */}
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

      {/* Fine-Pointer Responsive Matte Silk Sheen (DOM CSS vars, 0 React re-renders) */}
      <div
        ref={sheenRef}
        style={{
          background:
            'radial-gradient(640px circle at var(--atelier-x, 50%) var(--atelier-y, 42%), rgba(223,200,166,0.095) 0%, rgba(176,137,96,0.042) 38%, transparent 68%)',
        }}
        className="absolute inset-0"
      />

      {/* Delicate Horizon Architectural Framing Hairline */}
      <div
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(223,200,166,0.14) 24%, rgba(176,137,96,0.20) 50%, rgba(223,200,166,0.14) 76%, transparent 100%)',
        }}
        className="absolute inset-x-[6%] bottom-[12%] h-px opacity-80"
      />
    </div>
  );
};
