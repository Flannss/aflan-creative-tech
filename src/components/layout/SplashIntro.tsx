import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MonogramMark } from '@/components/brand/Monogram';
import { personalData } from '@/data/personal';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY } from '@/utils/motion';

export type SplashExitKind = 'auto' | 'skip';

interface SplashIntroProps {
  onEnter: (exitKind: SplashExitKind, targetPath?: string) => void;
}

const DISCIPLINE_TICKS = ['FRONTEND', 'UI/UX', 'SOFTWARE QA'] as const;

/**
 * 3-Phase Architectural Micro-Vignette Intro (`0.0s -> 1.35s` handoff into Hero):
 * - Phase A (`0.00s - 0.65s`): Warm Muted Espresso (`#221915`) canvas, paired 1px
 *   Champagne drafting hairlines drawing from center, centered miniature arched plinth
 *   (`72px x 96px` subtle portrait silhouette + thin AMDZ mark) and crisp discipline ticker
 *   (`FRONTEND` -> `UI/UX` -> `SOFTWARE QA`).
 * - Phase B (`0.65s - 1.35s`): Seamless GPU aperture expansion (`scale` + `clip-path`
 *   + warm veil dissolve) into `HeroPortrait` without harsh contrast flashes.
 * - Auto-completes cleanly, skips instantly on click/tap/Esc/Enter/Space, and always
 *   releases Lenis scroll lock on exit or unmount.
 */
export const SplashIntro: React.FC<SplashIntroProps> = ({ onEnter }) => {
  const prefersReducedMotion = useReducedMotion();
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const [isExiting, setIsExiting] = useState(false);
  const [tickIdx, setTickIdx] = useState(0);
  const exitingRef = useRef(false);
  const scrollReleasedRef = useRef(false);

  const releaseScrollOnce = useCallback(() => {
    if (scrollReleasedRef.current) return;
    scrollReleasedRef.current = true;
    resumeScroll();
  }, [resumeScroll]);

  const triggerEnter = useCallback(
    (exitKind: SplashExitKind) => {
      if (exitingRef.current) return;
      exitingRef.current = true;
      setIsExiting(true);
      releaseScrollOnce();
      onEnter(exitKind);
    },
    [onEnter, releaseScrollOnce],
  );

  useEffect(() => {
    pauseScroll();

    const tick1 = window.setTimeout(() => setTickIdx(1), 220);
    const tick2 = window.setTimeout(() => setTickIdx(2), 440);
    const autoEnterDelayMs = prefersReducedMotion ? 220 : 780;
    const autoTimerId = window.setTimeout(
      () => triggerEnter('auto'),
      autoEnterDelayMs,
    );

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        triggerEnter('skip');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(tick1);
      window.clearTimeout(tick2);
      window.clearTimeout(autoTimerId);
      releaseScrollOnce();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [pauseScroll, prefersReducedMotion, releaseScrollOnce, triggerEnter]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Pembuka Portofolio AFLAN"
      onClick={() => triggerEnter('skip')}
      initial="initial"
      animate="animate"
      exit="exit"
      variants={{
        initial: { opacity: 1 },
        animate: { opacity: 1 },
        exit: (kind: SplashExitKind = 'auto') => ({
          opacity: 0,
          transition: {
            duration: prefersReducedMotion ? 0.14 : kind === 'skip' ? 0.28 : 0.56,
            ease: EASE_LUXURY,
          },
        }),
      }}
      className={`fixed inset-0 h-dvh z-[9990] bg-[#221915] text-ivory overflow-hidden select-none cursor-pointer flex flex-col items-center justify-center will-change-[opacity] ${
        isExiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Subtle Warm Studio Radial Depth */}
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 48%, rgba(185,141,97,0.12) 0%, rgba(43,33,28,0.45) 48%, rgba(34,25,21,0.98) 100%)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Paired 1px Champagne Drafting Hairlines Drawing from Center */}
      <motion.span
        aria-hidden="true"
        initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        exit={{ scaleX: 1.06, opacity: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.1 : 0.55, ease: EASE_LUXURY }}
        className="pointer-events-none absolute inset-x-8 sm:inset-x-16 top-1/2 -translate-y-1/2 h-px origin-center bg-[#DFC8A6]/[0.22] will-change-transform"
      />
      <motion.span
        aria-hidden="true"
        initial={prefersReducedMotion ? { scaleY: 1 } : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        exit={{ scaleY: 1.06, opacity: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.1 : 0.55, ease: EASE_LUXURY }}
        className="pointer-events-none absolute inset-y-8 sm:inset-y-14 left-1/2 -translate-x-1/2 w-px origin-center bg-[#DFC8A6]/[0.22] will-change-transform"
      />

      {/* Centered Miniature Arched Visual Plinth (72px x 96px) -> Seamless Aperture Expansion */}
      <div className="relative z-10 flex flex-col items-center gap-4">
        <motion.div
          variants={{
            initial: prefersReducedMotion
              ? { opacity: 1, scale: 1 }
              : {
                  opacity: 0,
                  scale: 0.9,
                  clipPath: 'inset(18% 12% 18% 12% round 999px 999px 14px 14px)',
                },
            animate: {
              opacity: 1,
              scale: 1,
              clipPath: 'inset(0% 0% 0% 0% round 999px 999px 14px 14px)',
              transition: { duration: prefersReducedMotion ? 0.12 : 0.48, ease: EASE_LUXURY },
            },
            exit: (kind: SplashExitKind = 'auto') =>
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.14 } }
                : {
                    scale: 3.15,
                    opacity: 0,
                    clipPath: 'inset(0% 0% 0% 0% round 195px 195px 24px 24px)',
                    transition: {
                      duration: kind === 'skip' ? 0.26 : 0.54,
                      ease: EASE_LUXURY,
                    },
                  },
          }}
          className="relative w-[72px] h-[96px] rounded-t-full rounded-b-[14px] border border-[#DFC8A6]/45 bg-[#2B211C] overflow-hidden shadow-[0_14px_34px_rgba(10,7,5,0.45)] will-change-[transform,opacity,clip-path]"
        >
          <img
            src={personalData.portraitPath}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-[50%_18%] opacity-45 brightness-90 contrast-105 scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-[#221915]/90 via-[#221915]/25 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-2 flex justify-center">
            <MonogramMark size={16} className="text-[#DFC8A6]/90" />
          </div>
        </motion.div>

        {/* Crisp Micro Discipline Ticker: FRONTEND -> UI/UX -> SOFTWARE QA */}
        <motion.div
          variants={{
            initial: { opacity: 0, y: 6 },
            animate: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.32, delay: 0.08, ease: EASE_LUXURY },
            },
            exit: {
              opacity: 0,
              y: -8,
              transition: { duration: 0.2, ease: EASE_LUXURY },
            },
          }}
          className="h-5 overflow-hidden flex items-center justify-center"
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={DISCIPLINE_TICKS[tickIdx]}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.16, ease: EASE_LUXURY }}
              className="block font-mono text-[10px] tracking-[0.28em] uppercase text-[#DFC8A6]/90 whitespace-nowrap"
            >
              {DISCIPLINE_TICKS[tickIdx]}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.div>
  );
};
