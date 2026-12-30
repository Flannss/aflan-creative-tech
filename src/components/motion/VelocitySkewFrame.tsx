import React from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';

interface VelocitySkewFrameProps {
  children: React.ReactNode;
  className?: string;
  maxSkewDeg?: number;
}

/**
 * Lightweight GPU Scroll-Velocity Skew Frame (`±1.35deg` clamped, rests cleanly at `0deg`):
 * - Reacts smoothly to native browser compositor scroll velocity via Framer Motion
 *   `useScroll` + `useVelocity` + `useTransform` + `useSpring` (zero `getBoundingClientRect`
 *   in scroll loops, zero layout shift, disabled under `prefers-reduced-motion`).
 */
export const VelocitySkewFrame: React.FC<VelocitySkewFrameProps> = ({
  children,
  className = '',
  maxSkewDeg = 1.35,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const rawSkewY = useTransform(
    scrollVelocity,
    [-1800, 0, 1800],
    [-maxSkewDeg, 0, maxSkewDeg],
    { clamp: true },
  );
  const smoothSkewY = useSpring(rawSkewY, {
    stiffness: 280,
    damping: 32,
    mass: 0.45,
  });

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      style={{ skewY: smoothSkewY }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
};
