import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_LUXURY, MOTION_DURATION } from '@/utils/motion';

export type RevealVariant =
  | 'up'
  | 'left'
  | 'right'
  | 'fade'
  | 'clip'
  | 'clip-up'
  | 'scale-settle'
  | 'slide-left'
  | 'slide-right'
  | 'tilt-flatten'
  | 'fan-out';

interface RevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
  once?: boolean;
  immediate?: boolean;
}

/**
 * Varied GPU-Composited Reveal Presets (Active Across Desktop, Tablet & Mobile):
 * - `clip-up`: Masked editorial headline reveal (`clip-path` + `y: 14 -> 0`)
 * - `scale-settle`: Subtle `scale: 0.96 -> 1` for featured cards & media frames
 * - `slide-left` / `slide-right`: Alternating horizontal zigzag (`x: ±18 -> 0`)
 * - `tilt-flatten`: Subtle perspective `rotateX(5deg) -> 0deg` for structured grid cards
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  variant = 'up',
  delay = 0,
  duration = MOTION_DURATION,
  className = '',
  once = true,
  immediate = false,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const initialMap = {
    up: { opacity: 0, y: 10 },
    left: { opacity: 0, x: -10 },
    right: { opacity: 0, x: 10 },
    fade: { opacity: 0 },
    clip: { opacity: 0, y: 10 },
    'clip-up': { opacity: 0, y: 14, clipPath: 'inset(0% 0% 100% 0%)' },
    'scale-settle': { opacity: 0, scale: 0.96, y: 8 },
    'slide-left': { opacity: 0, x: -18 },
    'slide-right': { opacity: 0, x: 18 },
    'tilt-flatten': { opacity: 0, y: 12, rotateX: 5, transformPerspective: 900 },
    'fan-out': { opacity: 0, y: 14, rotate: -2, scale: 0.97 },
  };

  const visibleMap = {
    up: { opacity: 1, y: 0 },
    left: { opacity: 1, x: 0 },
    right: { opacity: 1, x: 0 },
    fade: { opacity: 1 },
    clip: { opacity: 1, y: 0 },
    'clip-up': { opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' },
    'scale-settle': { opacity: 1, scale: 1, y: 0 },
    'slide-left': { opacity: 1, x: 0 },
    'slide-right': { opacity: 1, x: 0 },
    'tilt-flatten': { opacity: 1, y: 0, rotateX: 0, transformPerspective: 900 },
    'fan-out': { opacity: 1, y: 0, rotate: 0, scale: 1 },
  };

  return (
    <motion.div
      initial={initialMap[variant]}
      {...(immediate
        ? { animate: visibleMap[variant] }
        : {
            whileInView: visibleMap[variant],
            viewport: { once, amount: 'some' },
          })}
      transition={{
        duration,
        delay,
        ease: EASE_LUXURY,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface StaggerGroupProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}

/**
 * Orchestrated staggered entrance container for editorial grids and lists.
 */
export const StaggerGroup: React.FC<StaggerGroupProps> = ({
  children,
  className = '',
  stagger = 0.04,
  delayChildren = 0.02,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 'some' }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface StaggerItemProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'up' | 'scale-settle' | 'tilt-flatten';
}

export const StaggerItem: React.FC<StaggerItemProps> = ({
  children,
  className = '',
  variant = 'up',
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const variantsByType = {
    up: {
      hidden: { opacity: 0, y: 10 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: MOTION_DURATION, ease: EASE_LUXURY },
      },
    },
    'scale-settle': {
      hidden: { opacity: 0, scale: 0.96, y: 8 },
      visible: {
        opacity: 1,
        scale: 1,
        y: 0,
        transition: { duration: MOTION_DURATION, ease: EASE_LUXURY },
      },
    },
    'tilt-flatten': {
      hidden: { opacity: 0, y: 12, rotateX: 5, transformPerspective: 900 },
      visible: {
        opacity: 1,
        y: 0,
        rotateX: 0,
        transformPerspective: 900,
        transition: { duration: MOTION_DURATION, ease: EASE_LUXURY },
      },
    },
  };

  return (
    <motion.div variants={variantsByType[variant]} className={className}>
      {children}
    </motion.div>
  );
};

interface HairlineRuleProps {
  className?: string;
  tone?: 'champagne' | 'espresso';
  origin?: 'left' | 'center';
  delay?: number;
  immediate?: boolean;
}

/**
 * Architectural 1px hairline divider that draws itself smoothly along scaleX (0 -> 1).
 */
export const HairlineRule: React.FC<HairlineRuleProps> = ({
  className = '',
  tone = 'champagne',
  origin = 'left',
  delay = 0,
  immediate = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const colorClass = tone === 'espresso' ? 'bg-espresso/15' : 'bg-champagne/20';
  const originClass = origin === 'center' ? 'origin-center' : 'origin-left';

  if (prefersReducedMotion) {
    return (
      <div
        aria-hidden="true"
        className={`h-px w-full ${colorClass} ${className}`}
      />
    );
  }

  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      {...(immediate
        ? { animate: { scaleX: 1 } }
        : {
            whileInView: { scaleX: 1 },
            viewport: { once: true, amount: 'some' },
          })}
      transition={{ duration: 0.44, delay, ease: EASE_LUXURY }}
      className={`h-px w-full will-change-transform ${originClass} ${colorClass} ${className}`}
    />
  );
};
