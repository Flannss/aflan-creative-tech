import React, { useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface MagneticButtonProps {
  children: React.ReactNode;
  maxPull?: number;
  className?: string;
}

/**
 * Anti-Jitter Decoupled Magnetic Wrapper:
 * - Outer wrapper stays 100% stationary so the cursor NEVER slips off the hitbox edge.
 * - Inner visual layer translates calmly (`±3px` max) with critically-damped CSS easing
 *   (`220ms cubic-bezier(0.22, 1, 0.36, 1)`), disabled completely on touch devices.
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  maxPull = 3,
  className = '',
}) => {
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const active = canHoverFine && !prefersReducedMotion;
  const clampedMaxPull = Math.min(Math.max(0, maxPull), 3);

  const innerRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!active) return;
    rectRef.current = e.currentTarget.getBoundingClientRect();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!active || !innerRef.current) return;
    const rect = rectRef.current ?? e.currentTarget.getBoundingClientRect();
    rectRef.current = rect;
    const relX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const relY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    const dx = Math.max(-clampedMaxPull, Math.min(clampedMaxPull, relX * clampedMaxPull));
    const dy = Math.max(-clampedMaxPull, Math.min(clampedMaxPull, relY * clampedMaxPull));
    innerRef.current.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
  };

  const handleMouseLeave = () => {
    rectRef.current = null;
    if (!innerRef.current) return;
    innerRef.current.style.transform = 'translate3d(0px, 0px, 0)';
  };

  return (
    <div
      onMouseEnter={active ? handleMouseEnter : undefined}
      onMouseMove={active ? handleMouseMove : undefined}
      onMouseLeave={active ? handleMouseLeave : undefined}
      className={`inline-flex ${className}`}
    >
      <div
        ref={innerRef}
        className="inline-flex transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transform-none"
      >
        {children}
      </div>
    </div>
  );
};
