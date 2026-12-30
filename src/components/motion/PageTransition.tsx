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
 * Direction-Aware Page Content Settle (`360–420ms`, 100% GPU `transform`/`clip-path`/`opacity`):
 * - Clears CSS `transform` to `none` deterministically once settled so `position: sticky`
 *   inside `/about`, `/achievements`, `/projects/:slug`, and `/journey` stays rock-solid.
 */
export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  direction = 1,
  kind = 'logo-cover',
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
        const yZero =
          latest.y === undefined ||
          latest.y === 0 ||
          latest.y === '0px' ||
          latest.y === '0%';
        const scaleOne = latest.scale === undefined || latest.scale === 1;
        if (generated === 'none' || (yZero && scaleOne)) {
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
 * 4 Signature Direction-Aware Page Transitions (`~380–440ms`, GPU-only, always `pointer-events-none`):
 * 1. `logo-cover` (`/` & `/about`): Espresso cover rises displaying Aflan's geometric `A` monogram
 *    with Champagne ring draw, then glides upward unveiling the page.
 * 2. `diagonal-clip` (`/projects` & `/projects/:slug`): Crisp angled diagonal `clip-path: polygon(...)`
 *    wipe with Champagne leading edge.
 * 3. `box-clip` (`/lab` & `/games`): Centered architectural aperture border expanding cleanly as
 *    the incoming viewport expands from `inset(14% 16% round 16px) -> inset(0%)`.
 * 4. `stack-sweep` (`/journey`, `/skills`, `/achievements`, `/contact`): Velvety Espresso-to-Bronze
 *    gradient veil gliding smoothly while the incoming folio rises from below.
 */
export const RouteSweepIndicator: React.FC<RouteSweepIndicatorProps> = ({
  transitionId,
  direction,
  kind = 'logo-cover',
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

  return (
    <>
      {/* MODE 1: LOGO COVER (`/` & `/about`) */}
      {kind === 'logo-cover' && (
        <motion.div
          key={`logo-cover-${transitionId}`}
          aria-hidden="true"
          data-global-chrome="true"
          initial={{ y: '0%', opacity: 0.99 }}
          animate={{
            y: ['0%', '0%', exitTargetY],
            opacity: [0.99, 0.99, 0.94],
          }}
          transition={{
            duration: 0.42,
            times: [0, 0.34, 1],
            ease: SWEEP_EASE,
          }}
          className="pointer-events-none fixed inset-0 z-[78] bg-[#1B120E] overflow-hidden flex flex-col items-center justify-center gap-3 will-change-[transform,opacity]"
        >
          <svg
            viewBox="0 0 80 80"
            className="size-16 sm:size-20 overflow-visible"
            fill="none"
          >
            <motion.circle
              cx="40"
              cy="40"
              r="34"
              stroke="#E5D0AE"
              strokeOpacity="0.48"
              strokeWidth="1.2"
              initial={{ pathLength: 0.15, rotate: isForward ? -30 : 30 }}
              animate={{ pathLength: 1, rotate: 0 }}
              transition={{ duration: 0.32, ease: SWEEP_EASE }}
            />
            <motion.path
              d="M25 56 L40 22 L55 56 M31 44 H49"
              stroke="#FAF6F0"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.28, ease: SWEEP_EASE }}
            />
          </svg>
          <span className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#E5D0AE] tabular-nums pl-[0.26em]">
            {isForward ? '' : '← '}
            {routeCode} · {routeLabel}
          </span>
          <span
            className={`absolute inset-x-0 h-[1.5px] bg-linear-to-r from-transparent via-[#E5D0AE]/80 to-transparent ${
              isForward ? 'bottom-0' : 'top-0'
            }`}
          />
        </motion.div>
      )}

      {/* MODE 2: DIAGONAL CLIP REVEAL (`/projects` & `/projects/:slug`) */}
      {kind === 'diagonal-clip' && (
        <motion.div
          key={`diagonal-clip-${transitionId}`}
          aria-hidden="true"
          data-global-chrome="true"
          initial={{
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
          }}
          animate={{
            clipPath: isForward
              ? [
                  'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                  'polygon(54% 0%, 100% 0%, 100% 100%, 26% 100%)',
                  'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)',
                ]
              : [
                  'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                  'polygon(0% 0%, 74% 0%, 46% 100%, 0% 100%)',
                  'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)',
                ],
          }}
          transition={{
            duration: 0.42,
            times: [0, 0.42, 1],
            ease: SWEEP_EASE,
          }}
          className="pointer-events-none fixed inset-0 z-[78] bg-[#241914] flex flex-col items-center justify-center gap-2 will-change-[clip-path]"
        >
          <span
            style={{
              background:
                'linear-gradient(112deg, transparent 42%, rgba(229,208,174,0.22) 50%, transparent 58%)',
            }}
            className="pointer-events-none absolute inset-0"
          />
          <span className="relative z-10 font-mono text-[10.5px] tracking-[0.26em] uppercase text-[#E5D0AE] tabular-nums pl-[0.26em]">
            {isForward ? '' : '← '}
            {routeCode} · {routeLabel}
          </span>
          <span className="relative z-10 w-16 h-px bg-[#C29868]" />
        </motion.div>
      )}

      {/* MODE 3: BOX CLIP REVEAL FRAME (`/lab` & `/games`) */}
      {kind === 'box-clip' && (
        <motion.div
          key={`box-clip-${transitionId}`}
          aria-hidden="true"
          data-global-chrome="true"
          initial={{
            clipPath: 'inset(14% 16% 14% 16% round 16px)',
            opacity: 0.95,
          }}
          animate={{
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            opacity: [0.95, 0.65, 0],
          }}
          transition={{
            duration: 0.42,
            times: [0, 0.55, 1],
            ease: SWEEP_EASE,
          }}
          className="pointer-events-none fixed inset-0 z-[78] border border-[#E5D0AE]/55 bg-[#241914]/28 flex flex-col items-center justify-center will-change-[clip-path,opacity]"
        >
          <span className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#E5D0AE] tabular-nums pl-[0.26em]">
            {isForward ? '' : '← '}
            {routeCode} · {routeLabel}
          </span>
        </motion.div>
      )}

      {/* MODE 4: STACKED FOLIO & SOFT SWEEP (`/journey`, `/skills`, `/achievements`, `/contact`) */}
      {kind === 'stack-sweep' && (
        <motion.div
          key={`stack-sweep-${transitionId}`}
          aria-hidden="true"
          data-global-chrome="true"
          initial={{ y: '0%', opacity: 0.96 }}
          animate={{
            y: ['0%', '0%', exitTargetY],
            opacity: [0.96, 0.94, 0],
          }}
          transition={{
            duration: 0.4,
            times: [0, 0.24, 1],
            ease: SWEEP_EASE,
          }}
          style={{
            background:
              'linear-gradient(180deg, #1B120E 0%, #241914 58%, #3A281F 100%)',
          }}
          className="pointer-events-none fixed inset-0 z-[78] overflow-hidden flex flex-col items-center justify-center gap-2 will-change-[transform,opacity]"
        >
          <span className="font-mono text-[10.5px] tracking-[0.26em] uppercase text-[#E5D0AE] tabular-nums pl-[0.26em]">
            {isForward ? '' : '← '}
            {routeCode} · {routeLabel}
          </span>
          <span className="w-16 h-px bg-linear-to-r from-transparent via-[#C29868] to-transparent" />
          <span
            className={`absolute inset-x-0 h-[1.5px] bg-linear-to-r from-transparent via-[#E5D0AE]/75 to-transparent ${
              isForward ? 'bottom-0' : 'top-0'
            }`}
          />
        </motion.div>
      )}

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
          transition={{ duration: 0.4, ease: SWEEP_EASE }}
          style={{ background: ribbonGradient }}
          className={`block w-full h-full ${originClass} will-change-transform`}
        />
      </div>
    </>
  );
};
