import type { Variants } from 'framer-motion';

/**
 * Fluid editorial deceleration curve (`[0.22, 1, 0.36, 1]`) & tactile zero-overshoot springs.
 */
export const EASE_LUXURY: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_PAGE_ENTER: [number, number, number, number] = [0.22, 1, 0.36, 1];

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
  damping: 32,
  mass: 0.75,
};

/**
 * Silk spring physics without bouncy overshoot for gliding pills and highlights.
 */
export const SPRING_SILK = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 32,
  mass: 0.75,
};

/**
 * Damped tactile spring for hover micro-motion and draggable frames.
 */
export const SPRING_TACTILE = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 32,
  mass: 0.75,
};

/**
 * Calibrated editorial reveal duration matching 60-120Hz cadence.
 */
export const MOTION_DURATION = 0.42;

export type RouteTransitionKind =
  | 'logo-cover'
  | 'diagonal-clip'
  | 'box-clip'
  | 'stack-sweep';

export interface PageTransitionCustom {
  direction: 1 | -1;
  kind: RouteTransitionKind;
}

export const biDirectionalPageVariants: Variants = {
  initial: (custom?: PageTransitionCustom) => {
    const isBack = custom?.direction === -1;
    switch (custom?.kind) {
      case 'box-clip':
        return {
          opacity: 0.55,
          scale: 0.96,
          y: 0,
        };
      case 'stack-sweep':
        return {
          opacity: 0,
          y: isBack ? -22 : 26,
        };
      case 'diagonal-clip':
        return {
          opacity: 0,
          y: isBack ? -12 : 14,
        };
      default:
        return {
          opacity: 0,
          y: isBack ? -14 : 16,
        };
    }
  },
  animate: (custom?: PageTransitionCustom) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: custom?.kind === 'box-clip' ? 0.42 : 0.36,
      delay: custom?.kind === 'box-clip' ? 0.04 : 0.08,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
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
  animate: { opacity: 1, transition: { duration: 0.18 } },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};
