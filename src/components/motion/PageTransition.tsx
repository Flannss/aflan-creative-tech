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
 * Choreographed Incoming Content Rise (`scale: 0.992 -> 1`, `y: 16px -> 0`, `opacity: 0 -> 1`, `360ms`):
 * Non-blocking GPU compositor entrance synced underneath the Dual-Layer Silky Curtain Sweep.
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
  targetTone?: 'dark' | 'light';
  visible: boolean;
}

const SWEEP_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Contextual Dual-Layer Silky Curtain Sweep (`340ms`, 100% GPU `translate3d` + `opacity`):
 * - Layer 1: Ambient Tonal Veil tinted to the incoming route surface (`#1C1410` dark studio
 *   vs `#EAE0D0` warm Ivory-Champagne mist for light editorial routes).
 * - Layer 2: Razor-thin luminous `1px` Champagne-Caramel leading hairline ribbon.
 * - Zero `mode="wait"`, zero `clip-path`, zero filter blur, instant skip on `prefers-reduced-motion`.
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

  const fromX = direction === 1 ? '-100%' : '100%';
  const toX = direction === 1 ? '100%' : '-100%';
  const isLightTarget = targetTone === 'light';

  const veilGradient = isLightTarget
    ? direction === 1
      ? 'linear-gradient(104deg, transparent 0%, rgba(234,224,208,0.68) 38%, rgba(223,200,166,0.34) 68%, transparent 100%)'
      : 'linear-gradient(256deg, transparent 0%, rgba(234,224,208,0.68) 38%, rgba(223,200,166,0.34) 68%, transparent 100%)'
    : direction === 1
      ? 'linear-gradient(104deg, transparent 0%, rgba(28,20,16,0.74) 38%, rgba(176,137,96,0.28) 68%, transparent 100%)'
      : 'linear-gradient(256deg, transparent 0%, rgba(28,20,16,0.74) 38%, rgba(176,137,96,0.28) 68%, transparent 100%)';

  return (
    <div
      aria-hidden="true"
      data-global-chrome="true"
      className="pointer-events-none fixed inset-0 z-[75] overflow-hidden"
    >
      {/* Layer 1: Contextual Ambient Tonal Curtain Veil */}
      <motion.div
        key={`curtain-veil-${transitionId}`}
        initial={{ x: fromX, opacity: 0 }}
        animate={{ x: toX, opacity: [0, 0.42, 0] }}
        transition={{ duration: 0.34, ease: SWEEP_EASE }}
        style={{ background: veilGradient }}
        className="absolute inset-y-0 left-0 w-[76vw] will-change-transform"
      />

      {/* Layer 2: Leading Luminous Champagne-Caramel Vertical Edge Ribbon */}
      <motion.span
        key={`curtain-edge-${transitionId}`}
        initial={{ x: direction === 1 ? '-20vw' : '110vw', opacity: 0 }}
        animate={{
          x: direction === 1 ? '110vw' : '-20vw',
          opacity: [0, 0.55, 0],
        }}
        transition={{ duration: 0.34, ease: SWEEP_EASE }}
        className="absolute inset-y-0 left-0 w-px bg-linear-to-b from-transparent via-champagne to-transparent will-change-transform"
      />

      {/* Subtle Top Hairline Progress Accent */}
      <motion.span
        key={`sweep-top-${transitionId}`}
        initial={{ x: fromX, opacity: 0 }}
        animate={{ x: toX, opacity: [0, 0.9, 0] }}
        transition={{ duration: 0.32, ease: EASE_LUXURY }}
        className="absolute top-0 left-0 h-[1.5px] w-1/2 bg-linear-to-r from-transparent via-champagne to-brass will-change-transform"
      />
    </div>
  );
};
