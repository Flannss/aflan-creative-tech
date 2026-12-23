import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface MagneticButtonProps {
  children: React.ReactNode;
  maxPull?: number;
  className?: string;
}

/**
 * Zero-Reflow Magnetic Cursor Wrapper:
 * Caches element DOMRect on `onMouseEnter` and pulls inner CTA gently toward pointer
 * on fine-pointer desktop devices without React state updates or layout shifts.
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  maxPull = 7,
  className = '',
}) => {
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const active = canHoverFine && !prefersReducedMotion;
  const rectRef = useRef<DOMRect | null>(null);

  const pullX = useMotionValue(0);
  const pullY = useMotionValue(0);
  const springConfig = { stiffness: 260, damping: 18, mass: 0.4 };
  const smoothX = useSpring(pullX, springConfig);
  const smoothY = useSpring(pullY, springConfig);

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!active) return;
    rectRef.current = e.currentTarget.getBoundingClientRect();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!active) return;
    const rect = rectRef.current ?? e.currentTarget.getBoundingClientRect();
    rectRef.current = rect;
    const relX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const relY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    pullX.set(Math.max(-maxPull, Math.min(maxPull, relX * maxPull)));
    pullY.set(Math.max(-maxPull, Math.min(maxPull, relY * maxPull)));
  };

  const handleMouseLeave = () => {
    rectRef.current = null;
    if (!active) return;
    pullX.set(0);
    pullY.set(0);
  };

  return (
    <motion.div
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={active ? { x: smoothX, y: smoothY } : undefined}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
};
