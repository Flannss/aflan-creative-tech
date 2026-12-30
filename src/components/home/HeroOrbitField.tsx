import React, { useEffect } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface HeroOrbitFieldProps {
  scrollProgress: MotionValue<number>;
  active?: boolean;
}

/**
 * Layer 2 Hero Architectural Meridian & Orbit Backdrop:
 * - Concentric dashed/solid Champagne & Caramel Bronze orbital arcs orbiting silently behind HeroPortrait.
 * - Desktop fine-pointer: subtle reactive pan via `useMotionValue` + `useSpring` (0 React re-renders).
 * - Scroll-synced calm counter-drift via `useTransform`; static architectural lines when reduced-motion is set.
 */
export const HeroOrbitField: React.FC<HeroOrbitFieldProps> = ({
  scrollProgress,
  active = true,
}) => {
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const disableMotion = Boolean(prefersReducedMotion);
  const enableInteractive = canHoverFine && !disableMotion && active;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 90, damping: 24, mass: 0.8 });
  const springY = useSpring(rawY, { stiffness: 90, damping: 24, mass: 0.8 });
  const scrollShiftY = useTransform(
    scrollProgress,
    [0, 1],
    [0, disableMotion ? 0 : -18],
  );

  useEffect(() => {
    if (!enableInteractive) return;
    let scrolling = false;
    let scrollTimer: number | null = null;

    const handleScroll = () => {
      scrolling = true;
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        scrolling = false;
        scrollTimer = null;
      }, 120);
    };

    const handleMove = (e: PointerEvent) => {
      if (scrolling) return;
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (window.scrollY > window.innerHeight) return;
      const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      rawX.set(nx * -18);
      rawY.set(ny * -14);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handleMove);
    };
  }, [enableInteractive, rawX, rawY]);

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: enableInteractive ? springX : 0,
        y: enableInteractive ? springY : 0,
        translateY: scrollShiftY,
      }}
      className="pointer-events-none absolute inset-0 z-[3] flex items-center justify-center overflow-hidden will-change-transform"
    >
      <svg
        viewBox="0 0 820 820"
        className="w-[460px] sm:w-[620px] md:w-[700px] lg:w-[760px] h-[460px] sm:h-[620px] md:h-[700px] lg:h-[760px] opacity-65"
        fill="none"
      >
        <g className={active ? 'aflan-ring-cw origin-center' : 'origin-center'}>
          <circle
            cx="410"
            cy="410"
            r="380"
            stroke="rgba(223,200,166,0.12)"
            strokeWidth="1"
          />
          <circle
            cx="410"
            cy="410"
            r="380"
            stroke="rgba(185,141,97,0.28)"
            strokeWidth="1.2"
            strokeDasharray="36 220"
          />
          <circle cx="410" cy="30" r="2.5" fill="rgba(223,200,166,0.45)" />
          <circle cx="410" cy="790" r="2.2" fill="rgba(194,152,104,0.45)" />
        </g>

        <g className={active ? 'aflan-ring-ccw origin-center' : 'origin-center'}>
          <circle
            cx="410"
            cy="410"
            r="310"
            stroke="rgba(185,141,97,0.16)"
            strokeWidth="1"
            strokeDasharray="4 9"
          />
          <circle
            cx="410"
            cy="410"
            r="242"
            stroke="rgba(223,200,166,0.09)"
            strokeWidth="0.9"
          />
          <line x1="168" y1="410" x2="184" y2="410" stroke="rgba(223,200,166,0.3)" strokeWidth="1" />
          <line x1="636" y1="410" x2="652" y2="410" stroke="rgba(223,200,166,0.3)" strokeWidth="1" />
        </g>
      </svg>
    </motion.div>
  );
};
