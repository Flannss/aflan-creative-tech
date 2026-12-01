import type { Variants } from 'framer-motion';

/**
 * Curated luxury editorial easing curve for arrivals: cubic-bezier(0.16, 1, 0.3, 1).
 */
export const EASE_LUXURY: [number, number, number, number] = [0.22, 1, 0.36, 1];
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
  stiffness: 380,
  damping: 34,
  mass: 0.85,
};

/**
 * Silk spring physics without bouncy overshoot for gliding pills and highlights.
 */
export const SPRING_SILK = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 32,
  mass: 0.85,
};

/**
 * Damped tactile spring for lightbox swipe snapback and draggable frames.
 */
export const SPRING_TACTILE = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 34,
  mass: 0.75,
};

/**
 * Calibrated editorial reveal duration matching Lenis cadence without "PPT pop".
 */
export const MOTION_DURATION = 0.45;

export type RouteTransitionKind = 'editorial' | 'showcase';

export interface PageTransitionCustom {
  direction: 1 | -1;
  kind: RouteTransitionKind;
}

export const biDirectionalPageVariants: Variants = {
  initial: (custom?: PageTransitionCustom) => {
    const direction = custom?.direction ?? 1;
    const kind = custom?.kind ?? 'editorial';
    return {
      opacity: 0,
      x: direction * 18,
      y: kind === 'showcase' ? 14 : 14 * direction,
      scale: 0.992,
    };
  },
  animate: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.42,
      ease: EASE_LUXURY,
    },
  },
  exit: (custom?: PageTransitionCustom) => {
    const direction = custom?.direction ?? 1;
    return {
      opacity: 0,
      x: direction * -16,
      y: -10 * direction,
      scale: 0.994,
      transition: {
        duration: 0.18,
        ease: EASE_PAGE_EXIT,
      },
    };
  },
};

export const reducedPageVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.12 } },
  exit: { opacity: 0, transition: { duration: 0.08 } },
};
