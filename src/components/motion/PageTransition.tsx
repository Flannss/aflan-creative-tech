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
const COLLAPSING_STRIP_INDICES = [0, 1, 2, 3, 4] as const;

/**
 * Direction-Aware Editorial Page Settle (`340ms`, 100% GPU `transform` + `opacity`):
 * - Forward (`direction = 1`): glides upward (`y: 12 -> 0`) smoothly as overlay parts.
 * - Backward (`direction = -1`): settles gently from above (`y: -10 -> 0`).
 * - Clears CSS `transform` to `none` deterministically once settled so `position: sticky` stays intact.
 */
export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  direction = 1,
  kind = 'strips',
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
      transformTemplate={(latest, generated) => {
        if (
          generated === 'none' ||
          latest.y === 0 ||
          latest.y === '0px' ||
          latest.y === '0%'
        ) {
          return 'none';
        }
        return generated;
      }}
      className="relative"
    >
      {children}
    </motion.div>
  );
};

interface RouteSweepIndicatorProps {
  transitionId: number;
  direction: 1 | -1;
  kind?: RouteTransitionKind;
  targetTone?: 'dark' | 'light';
  routeCode?: string;
  routeLabel?: string;
  visible: boolean;
}

/**
 * 3 Route-Matched Architectural Transition Modes (`~360-390ms`, GPU-only, always `pointer-events-none`):
 * - Mode A (`strips` — Showcase/Story): 5 vertical Roasted Chocolate strips with 1px Champagne seams
 *   staggering smoothly out in a directional wave (reversed on Back `←`).
 * - Mode B (`shutter` — Lab/Games): Dual horizontal split shutters parting outward from a glowing
 *   1px Champagne center rule.
 * - Mode C (`veil` — About/Skills/Contact): Weighted single architectural curtain with diagonal
 *   Champagne gleam gliding smoothly up (Forward) or down (Back).
 */
export const RouteSweepIndicator: React.FC<RouteSweepIndicatorProps> = ({
  transitionId,
  direction,
  kind = 'strips',
  targetTone = 'dark',
  routeCode = 'AMDZ',
  routeLabel = 'DOSSIER',
  visible,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion || !visible || transitionId <= 0) {
    return null;
  }

  const isForward = direction === 1;
  const originClass = isForward ? 'origin-left' : 'origin-right';
  const ribbonGradient =
    targetTone === 'light'
      ? 'linear-gradient(90deg, #8A6D4B 0%, #C29868 50%, #654B39 100%)'
      : 'linear-gradient(90deg, #C29868 0%, #E5D0AE 55%, #FAF6F0 100%)';

  const exitTargetY = isForward ? '-104%' : '104%';

  const routeWhisperOverlay = (
    <motion.div
      key={`whisper-${transitionId}`}
      initial={{ opacity: 0.96, y: 0 }}
      animate={{ opacity: [0.96, 1, 0], y: [0, 0, isForward ? -10 : 10] }}
      transition={{ duration: 0.28, times: [0, 0.48, 1], ease: SWEEP_EASE }}
      className="pointer-events-none fixed inset-0 z-[79] flex flex-col items-center justify-center gap-2 px-6 text-center select-none"
    >
      <span className="font-mono text-[10.5px] sm:text-[11px] tracking-[0.26em] uppercase text-[#E5D0AE] tabular-nums pl-[0.26em]">
        {isForward ? '' : '← '}
        {routeCode} · {routeLabel}
      </span>
      <span className="w-16 h-px bg-linear-to-r from-transparent via-[#C29868] to-transparent" />
    </motion.div>
  );

  return (
    <>
      {kind === 'strips' && (
        <div
          key={`strips-${transitionId}`}
          aria-hidden="true"
          data-global-chrome="true"
          className="pointer-events-none fixed inset-0 z-[78] grid grid-cols-5 overflow-hidden"
        >
          {COLLAPSING_STRIP_INDICES.map((idx) => {
            const staggerOrder = isForward
              ? idx
              : COLLAPSING_STRIP_INDICES.length - 1 - idx;
            return (
              <motion.span
                key={`strip-${transitionId}-${idx}`}
                initial={{ y: '0%', opacity: 0.99 }}
                animate={{
                  y: ['0%', '0%', exitTargetY],
                  opacity: [0.99, 0.99, 0.94],
                }}
                transition={{
                  duration: 0.34,
                  delay: staggerOrder * 0.028,
                  times: [0, 0.22, 1],
                  ease: SWEEP_EASE,
                }}
                className="relative block h-full w-full bg-[#241914] border-r border-[#E5D0AE]/16 last:border-r-0 will-change-transform"
              >
                <span
                  className={`absolute inset-x-0 h-[1.5px] bg-[#E5D0AE]/65 ${
                    isForward ? 'bottom-0' : 'top-0'
                  }`}
                />
              </motion.span>
            );
          })}
        </div>
      )}

      {kind === 'shutter' && (
        <div
          key={`shutter-${transitionId}`}
          aria-hidden="true"
          data-global-chrome="true"
          className="pointer-events-none fixed inset-0 z-[78] overflow-hidden"
        >
          {/* Top Half Shutter */}
          <motion.div
            initial={{ y: '0%' }}
            animate={{ y: ['0%', '0%', '-104%'] }}
            transition={{ duration: 0.36, times: [0, 0.24, 1], ease: SWEEP_EASE }}
            className="absolute top-0 inset-x-0 h-1/2 bg-[#241914] border-b border-[#E5D0AE]/45 will-change-transform"
          />
          {/* Bottom Half Shutter */}
          <motion.div
            initial={{ y: '0%' }}
            animate={{ y: ['0%', '0%', '104%'] }}
            transition={{ duration: 0.36, times: [0, 0.24, 1], ease: SWEEP_EASE }}
            className="absolute bottom-0 inset-x-0 h-1/2 bg-[#241914] border-t border-[#E5D0AE]/45 will-change-transform"
          />
          {/* Center Champagne Split Rule Glow */}
          <motion.span
            initial={{ scaleX: 0.35, opacity: 0.95 }}
            animate={{ scaleX: 1, opacity: [0.95, 1, 0] }}
            transition={{ duration: 0.3, ease: SWEEP_EASE }}
            className="absolute top-1/2 inset-x-0 -translate-y-1/2 h-[1.5px] origin-center bg-linear-to-r from-transparent via-[#E5D0AE] to-transparent will-change-transform"
          />
        </div>
      )}

      {kind === 'veil' && (
        <motion.div
          key={`atelier-veil-${transitionId}`}
          aria-hidden="true"
          data-global-chrome="true"
          initial={{ y: '0%', opacity: 0.98 }}
          animate={{
            y: ['0%', '0%', exitTargetY],
            opacity: [0.98, 0.98, 0.92],
          }}
          transition={{
            duration: 0.34,
            times: [0, 0.24, 1],
            ease: SWEEP_EASE,
          }}
          className="pointer-events-none fixed inset-0 z-[78] bg-[#241914] overflow-hidden will-change-[transform,opacity]"
        >
          <motion.span
            initial={{ x: isForward ? '-60%' : '60%', opacity: 0 }}
            animate={{ x: isForward ? '65%' : '-65%', opacity: [0, 0.55, 0] }}
            transition={{ duration: 0.32, ease: SWEEP_EASE }}
            style={{
              background:
                'linear-gradient(108deg, transparent 0%, rgba(229,208,174,0.14) 50%, transparent 100%)',
            }}
            className="pointer-events-none absolute inset-y-0 w-2/3 skew-x-[-16deg] will-change-transform"
          />
          <span
            className={`absolute inset-x-0 h-[1.5px] bg-linear-to-r from-transparent via-[#E5D0AE]/85 to-transparent ${
              isForward ? 'bottom-0' : 'top-0'
            }`}
          />
        </motion.div>
      )}

      {routeWhisperOverlay}

      {/* Top Brushed-Champagne Route Transition Flash Ribbon (`2px`, directional origin) */}
      <div
        aria-hidden="true"
        data-global-chrome="true"
        className="pointer-events-none fixed top-0 inset-x-0 z-[80] h-[2px] overflow-hidden"
      >
        <motion.span
          key={`silk-ribbon-${transitionId}`}
          initial={{ scaleX: 0, opacity: 0.95 }}
          animate={{ scaleX: 1, opacity: [0.95, 1, 0] }}
          transition={{ duration: 0.35, ease: SWEEP_EASE }}
          style={{ background: ribbonGradient }}
          className={`block w-full h-full ${originClass} will-change-transform`}
        />
      </div>
    </>
  );
};
