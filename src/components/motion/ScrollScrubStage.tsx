import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_LUXURY } from '@/utils/motion';

export type ScrollScrubMode =
  | 'expand-clip'
  | 'tilt-flatten'
  | 'headline-spread'
  | 'parallax-media';

interface ScrollScrubStageProps {
  children: React.ReactNode;
  mode: ScrollScrubMode;
  className?: string;
}

/**
 * Lightweight 2D GPU Entrance Primitive (Zero Continuous `useScroll`/`useSpring`, Zero `clip-path`, Zero 3D `rotateX`):
 * - Replaces per-card continuous scroll scrubbers and 3D perspective layers that previously
 *   triggered GPU VRAM bloat and broke inner stacking/compositing on mid-range devices.
 * - Uses crisp one-shot `whileInView` 2D transforms (`opacity` + subtle `y`/`scale`) with
 *   zero permanent `will-change` locks and instant static rendering under `prefers-reduced-motion`.
 */
export const ScrollScrubStage: React.FC<ScrollScrubStageProps> = ({
  children,
  mode,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (mode === 'parallax-media') {
    return <div className={`overflow-hidden ${className}`}>{children}</div>;
  }

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const initial =
    mode === 'expand-clip'
      ? { opacity: 0.9, scale: 0.985, y: 10 }
      : mode === 'headline-spread'
        ? { opacity: 0.88, y: 10 }
        : { opacity: 0.9, y: 12 };

  return (
    <motion.div
      initial={initial}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.42, ease: EASE_LUXURY }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
