import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface SpotlightCardProps {
  children: React.ReactNode;
  tone?: 'dark' | 'light';
  className?: string;
  as?: 'div' | 'article';
}

/**
 * Zero-Reflow, rAF-Throttled Spotlight Hover Wrapper (60–144 FPS):
 * - Caches card DOMRect on `pointerenter` (invalidated passively on scroll/resize).
 * - Writes `--spot-x` / `--spot-y` at most once per animation frame (0 React re-renders).
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  tone = 'dark',
  className = '',
  as = 'div',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);
  const pendingCoordsRef = useRef<{ x: number; y: number } | null>(null);

  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const active = canHoverFine && !prefersReducedMotion;

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    const invalidate = () => {
      rectRef.current = null;
    };
    window.addEventListener('scroll', invalidate, { passive: true });
    window.addEventListener('resize', invalidate, { passive: true });
    return () => {
      window.removeEventListener('scroll', invalidate);
      window.removeEventListener('resize', invalidate);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      pendingCoordsRef.current = null;
    };
  }, [active]);

  const handlePointerEnter = () => {
    if (!active || !hostRef.current) return;
    rectRef.current = hostRef.current.getBoundingClientRect();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!active || !hostRef.current) return;
    if (!rectRef.current) {
      rectRef.current = hostRef.current.getBoundingClientRect();
    }
    pendingCoordsRef.current = {
      x: e.clientX - rectRef.current.left,
      y: e.clientY - rectRef.current.top,
    };
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        const el = hostRef.current;
        const coords = pendingCoordsRef.current;
        pendingCoordsRef.current = null;
        if (!el || !coords) return;
        el.style.setProperty('--spot-x', `${coords.x.toFixed(1)}px`);
        el.style.setProperty('--spot-y', `${coords.y.toFixed(1)}px`);
      });
    }
  };

  const handlePointerLeave = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingCoordsRef.current = null;
  };

  const sheenBg =
    tone === 'dark'
      ? 'radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(223,200,166,0.12), transparent 65%)'
      : 'radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(138,109,75,0.09), transparent 65%)';

  const borderSheen =
    tone === 'dark'
      ? 'radial-gradient(280px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(223,200,166,0.28), transparent 65%)'
      : 'radial-gradient(280px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(138,109,75,0.26), transparent 65%)';

  const Tag = as;

  return (
    <Tag
      ref={hostRef}
      onPointerEnter={active ? handlePointerEnter : undefined}
      onPointerMove={active ? handlePointerMove : undefined}
      onPointerLeave={active ? handlePointerLeave : undefined}
      className={`group/spot relative overflow-hidden ${className}`}
    >
      {active && (
        <>
          <span
            aria-hidden="true"
            style={{ background: sheenBg }}
            className="pointer-events-none absolute inset-0 z-10 opacity-0 group-hover/spot:opacity-100 transition-opacity duration-300"
          />
          <span
            aria-hidden="true"
            style={{
              background: borderSheen,
              padding: '1px',
              WebkitMask:
                'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
            }}
            className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0 group-hover/spot:opacity-100 transition-opacity duration-300"
          />
        </>
      )}
      {children}
    </Tag>
  );
};
