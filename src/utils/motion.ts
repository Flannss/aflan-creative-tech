import type { Variants } from 'framer-motion';

/**
 * Fluid editorial deceleration curve (`[0.16, 1, 0.3, 1]`) & tactile zero-stiffness springs.
 */
export const EASE_LUXURY: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const EASE_PAGE_ENTER: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Crisp deceleration exit easing curve: cubic-bezier(0.4, 0, 0.2, 1).
 */
export const EASE_PAGE_EXIT: [number, number, number, number] = [0.4, 0, 0.2, 1];

/**
 * Responsive zero-overshoot navigation capsule spring synchronized with page transitions.
 */
export const SPRING_NAV_PILL = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 26,
  mass: 0.6,
};

/**
 * Silk spring physics without bouncy overshoot for gliding pills and highlights.
 */
export const SPRING_SILK = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 26,
  mass: 0.6,
};

/**
 * Damped tactile spring for hover micro-motion and draggable frames.
 */
export const SPRING_TACTILE = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 26,
  mass: 0.6,
};

/**
 * Calibrated editorial reveal duration matching 60-120Hz cadence.
 */
export const MOTION_DURATION = 0.44;

export type RouteTransitionKind = 'editorial' | 'showcase';

export interface PageTransitionCustom {
  direction: 1 | -1;
  kind: RouteTransitionKind;
}

export const biDirectionalPageVariants: Variants = {
  initial: {
    opacity: 0,
    y: 16,
    scale: 0.992,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.36,
      ease: EASE_PAGE_ENTER,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.08,
      ease: EASE_PAGE_EXIT,
    },
  },
};

export const reducedPageVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.12 } },
  exit: { opacity: 0, transition: { duration: 0.08 } },
};
