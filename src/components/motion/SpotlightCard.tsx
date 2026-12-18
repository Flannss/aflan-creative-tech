import React, { useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface SpotlightCardProps {
  children: React.ReactNode;
  tone?: 'dark' | 'light';
  className?: string;
  as?: 'div' | 'article';
}

/**
 * Zero-Rerender Spotlight Hover Wrapper (120 FPS):
 * - Writes `--spot-x` and `--spot-y` directly via native `onPointerMove` (0 React state updates).
 * - Renders a soft Warm Champagne/Bronze radial sheen + subtle illuminated border edge on hover.
 * - Automatically stays passive on touch devices and `prefers-reduced-motion`.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  tone = 'dark',
  className = '',
  as = 'div',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const active = canHoverFine && !prefersReducedMotion;

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!active || !hostRef.current) return;
    const rect = hostRef.current.getBoundingClientRect();
    hostRef.current.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    hostRef.current.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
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
      onPointerMove={active ? handlePointerMove : undefined}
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
