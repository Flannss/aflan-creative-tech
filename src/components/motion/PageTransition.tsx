import React, { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  EASE_LUXURY,
  biDirectionalPageVariants,
  reducedPageVariants,
  type PageTransitionCustom,
  type RouteTransitionKind,
} from '@/utils/motion';

let hasCompletedInitialRender = false;

interface PageTransitionProps {
  children: React.ReactNode;
  direction?: 1 | -1;
  kind?: RouteTransitionKind;
}

/**
 * Choreographed Rise Route Transition (`y: 14px -> 0`, `opacity: 0 -> 1`, `320ms`):
 * Zero blocking `mode="wait"`, zero `clip-path` slicing, 100% GPU compositor only.
 */
export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  direction = 1,
  kind = 'editorial',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const skipInitialEntrance = !hasCompletedInitialRender;

  useEffect(() => {
    hasCompletedInitialRender = true;
  }, []);

  const customPayload: PageTransitionCustom = { direction, kind };

  return (
    <motion.div
      custom={customPayload}
      variants={prefersReducedMotion ? reducedPageVariants : biDirectionalPageVariants}
      initial={skipInitialEntrance ? false : 'initial'}
      animate="animate"
      exit="exit"
      className="relative"
    >
      {children}
    </motion.div>
  );
};

interface RouteSweepIndicatorProps {
  transitionId: number;
  direction: 1 | -1;
  visible: boolean;
}

/**
 * "Fade & Sweep" GPU Route Veil (`260ms`):
 * - Non-blocking (`pointer-events-none`), pure `translate3d` + `opacity` (zero filter blur).
 * - Sweeps a delicate warm Espresso-to-Caramel satin veil + crisp leading Champagne hairline
 *   across the viewport along navigation direction for a bespoke studio transition feel.
 */
export const RouteSweepIndicator: React.FC<RouteSweepIndicatorProps> = ({
  transitionId,
  direction,
  visible,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion || !visible || transitionId <= 0) {
    return null;
  }

  const fromX = direction === 1 ? '-100%' : '100%';
  const toX = direction === 1 ? '100%' : '-100%';

  return (
    <div
      aria-hidden="true"
      data-global-chrome="true"
      className="pointer-events-none fixed inset-0 z-[75] overflow-hidden"
    >
      {/* Whisper-Fast Warm Espresso-to-Caramel Satin Sweep Veil (260ms) */}
      <motion.div
        key={`sweep-veil-${transitionId}`}
        initial={{ x: fromX, opacity: 0 }}
        animate={{ x: toX, opacity: [0, 0.34, 0] }}
        transition={{ duration: 0.26, ease: EASE_LUXURY }}
        style={{
          background:
            direction === 1
              ? 'linear-gradient(104deg, transparent 0%, rgba(33,24,20,0.68) 38%, rgba(176,137,96,0.28) 68%, transparent 100%)'
              : 'linear-gradient(256deg, transparent 0%, rgba(33,24,20,0.68) 38%, rgba(176,137,96,0.28) 68%, transparent 100%)',
        }}
        className="absolute inset-y-0 left-0 w-[68vw] will-change-transform"
      />

      {/* Crisp Top Champagne Leading Hairline */}
      <motion.span
        key={`sweep-line-${transitionId}`}
        initial={{ x: fromX, opacity: 0 }}
        animate={{ x: toX, opacity: [0, 0.95, 0] }}
        transition={{ duration: 0.26, ease: EASE_LUXURY }}
        className="absolute top-0 left-0 h-[1.5px] w-1/2 bg-linear-to-r from-transparent via-champagne to-brass will-change-transform"
      />
    </div>
  );
};
