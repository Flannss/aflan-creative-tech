import React, { useCallback, useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';
import {
  getSharedLayoutEpoch,
  isScrollActiveNow,
  subscribeSharedScrollGuard,
} from '@/hooks/useSpecularBorder';

interface SpotlightCardProps {
  children: React.ReactNode;
  tone?: 'dark' | 'light';
  className?: string;
  as?: 'div' | 'article';
}

/**
 * Zero-Reflow, Scroll-Paused, rAF-Throttled Spotlight Hover Wrapper (60–144 FPS):
 * - Shares the single global scroll/resize guard from `useSpecularBorder` (zero duplicate listeners).
 * - Pauses `--spot-x` / `--spot-y` writes during active scroll (`120ms` settle) for glassy scrolling.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  tone = 'dark',
  className = '',
  as = 'div',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<{ rect: DOMRect; epoch: number } | null>(null);
  const rafRef = useRef<number | null>(null);
  const pendingCoordsRef = useRef<{ x: number; y: number } | null>(null);

  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const active = canHoverFine && !prefersReducedMotion;

  const cancelPending = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingCoordsRef.current = null;
    rectRef.current = null;
  }, []);

  useEffect(() => {
    if (!active) return;
    const unsubscribe = subscribeSharedScrollGuard(cancelPending);
    return () => {
      unsubscribe();
      cancelPending();
    };
  }, [active, cancelPending]);

  const handlePointerEnter = () => {
    if (!active || !hostRef.current || isScrollActiveNow()) return;
    rectRef.current = {
      rect: hostRef.current.getBoundingClientRect(),
      epoch: getSharedLayoutEpoch(),
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!active || !hostRef.current || isScrollActiveNow()) return;
    const epoch = getSharedLayoutEpoch();
    if (!rectRef.current || rectRef.current.epoch !== epoch) {
      rectRef.current = {
        rect: hostRef.current.getBoundingClientRect(),
        epoch,
      };
    }
    pendingCoordsRef.current = {
      x: e.clientX - rectRef.current.rect.left,
      y: e.clientY - rectRef.current.rect.top,
    };
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        if (isScrollActiveNow()) {
          pendingCoordsRef.current = null;
          return;
        }
        const el = hostRef.current;
        const coords = pendingCoordsRef.current;
        pendingCoordsRef.current = null;
        if (!el || !coords) return;
        el.style.setProperty('--spot-x', `${coords.x.toFixed(1)}px`);
        el.style.setProperty('--spot-y', `${coords.y.toFixed(1)}px`);
      });
    }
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
      onPointerLeave={active ? cancelPending : undefined}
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
