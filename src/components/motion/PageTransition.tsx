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
 * Editorial Page Settle (`280ms`, GPU transform/opacity only):
 * - Clears CSS `transform` to `none` once settled via `transformTemplate` so `position: sticky`
 *   children inside routes (`AboutPage`, `JourneyPage`, `SkillsPage`, etc.) stay rock-solid.
 * - Clean `100ms` opacity fade under `prefers-reduced-motion: reduce`.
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
        generated === 'none' ||
        generated === 'translateY(0px)' ||
        generated === 'translateY(0px) translateZ(0)'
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
  routeCode?: string;
  routeLabel?: string;
  visible: boolean;
}

/**
 * Signature Atelier Curtain / Silk Veil Sweep (`300ms` total, 100% GPU `transform` + `opacity`):
 * - Sweeps a sleek Roasted Chocolate (`#241914`) veil edged with a crisp Champagne (`#E5D0AE`)
 *   hairline & fleeting editorial route whisper (`03 · JOURNEY`, `06 · CREATIVE LAB`, etc.).
 * - Always `pointer-events-none` so clicks are never blocked; disabled under reduced motion.
 */
export const RouteSweepIndicator: React.FC<RouteSweepIndicatorProps> = ({
  transitionId,
  direction,
  targetTone = 'dark',
  routeCode = 'AMDZ',
  routeLabel = 'DOSSIER',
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

  const exitTargetY = direction === 1 ? '-104%' : '104%';

  return (
    <>
      {/* 1. Atelier Silk Veil Sweep (`300ms`, pure GPU transform + Champagne edge rule) */}
      <motion.div
        key={`atelier-veil-${transitionId}`}
        aria-hidden="true"
        data-global-chrome="true"
        initial={{ y: '0%', opacity: 0.98 }}
        animate={{
          y: ['0%', '0%', exitTargetY],
          opacity: [0.98, 0.98, 0.9],
        }}
        transition={{
          duration: 0.31,
          times: [0, 0.24, 1],
          ease: SWEEP_EASE,
        }}
        className="pointer-events-none fixed inset-0 z-[78] bg-[#241914] flex flex-col items-center justify-center will-change-[transform,opacity]"
      >
        {/* Crisp Champagne Leading Edge Rule */}
        <span
          className={`absolute inset-x-0 h-[1.5px] bg-linear-to-r from-transparent via-[#E5D0AE]/80 to-transparent ${
            direction === 1 ? 'bottom-0' : 'top-0'
          }`}
        />

        {/* Fleeting Editorial Route Whisper */}
        <motion.div
          initial={{ opacity: 0.95, y: 0 }}
          animate={{ opacity: [0.95, 1, 0], y: [0, 0, direction === 1 ? -8 : 8] }}
          transition={{ duration: 0.24, times: [0, 0.45, 1], ease: SWEEP_EASE }}
          className="flex flex-col items-center gap-2 px-6 text-center select-none"
        >
          <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.28em] uppercase text-[#E5D0AE] tabular-nums pl-[0.28em]">
            {routeCode} · {routeLabel}
          </span>
          <span className="w-16 h-px bg-linear-to-r from-transparent via-[#C29868] to-transparent" />
        </motion.div>
      </motion.div>

      {/* 2. Top Brushed-Champagne Progress Ribbon (`2px`, `320ms`) */}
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
    </>
  );
};
