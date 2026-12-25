import React, { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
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

const SWEEP_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Editorial Silk Cross-Glide (`240ms`, 100% GPU, ZERO full-page `scale` re-rasterization):
 * - Clears CSS `transform` to `none` once settled via `transformTemplate` so `position: sticky`
 *   children inside routes (`AboutPage`, `JourneyPage`, `Selected Works`, etc.) stay rock-solid.
 * - Instant `100ms` crossfade under `prefers-reduced-motion: reduce`.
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
      transformTemplate={(_, generated) =>
        generated === 'none' || generated === 'translateY(0px)' || generated === 'translateY(0px) translateZ(0)'
          ? 'none'
          : generated
      }
      className="relative"
    >
      {children}
    </motion.div>
  );
};

interface RouteSweepIndicatorProps {
  transitionId: number;
  direction: 1 | -1;
  targetTone?: 'dark' | 'light';
  visible: boolean;
}

/**
 * Razor-Sharp Top Brushed-Champagne Progress Ribbon (`2px`, `320ms`, GPU `scaleX` + `opacity`):
 * Replaces heavy full-viewport sliding curtains so clicking any menu feels instant & weightless.
 */
export const RouteSweepIndicator: React.FC<RouteSweepIndicatorProps> = ({
  transitionId,
  direction,
  targetTone = 'dark',
  visible,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion || !visible || transitionId <= 0) {
    return null;
  }

  const originClass = direction === 1 ? 'origin-left' : 'origin-right';
  const ribbonGradient =
    targetTone === 'light'
      ? 'linear-gradient(90deg, #8A6D4B 0%, #C29868 50%, #654B39 100%)'
      : 'linear-gradient(90deg, #C29868 0%, #E5D0AE 55%, #FAF6F0 100%)';

  return (
    <div
      aria-hidden="true"
      data-global-chrome="true"
      className="pointer-events-none fixed top-0 inset-x-0 z-[80] h-[2px] overflow-hidden"
    >
      <motion.span
        key={`silk-ribbon-${transitionId}`}
        initial={{ scaleX: 0, opacity: 0.95 }}
        animate={{ scaleX: 1, opacity: [0.95, 1, 0] }}
        transition={{ duration: 0.32, ease: SWEEP_EASE }}
        style={{ background: ribbonGradient }}
        className={`block w-full h-full ${originClass} will-change-transform`}
      />
    </div>
  );
};
