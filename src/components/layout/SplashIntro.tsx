import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MonogramMark } from '@/components/brand/Monogram';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY } from '@/utils/motion';

export type SplashExitKind = 'auto' | 'skip';

interface SplashIntroProps {
  onEnter: (exitKind: SplashExitKind, targetPath?: string) => void;
}

/**
 * Curated Signature Opening (`Mask Rise` + `Text Shimmer` + `1px Percent Bar` + `Split Halves`):
 * - Calm `~1.65s` cadence, instant click/tap/key skip, guaranteed Lenis scroll unlock.
 * - Direct ref-updated percentage counter (`00 -> 100`) keeps React re-renders at 0.
 * - Exits via opposing Warm Espresso (`#211814`) Split Halves parting seamlessly to unveil Hero.
 */
export const SplashIntro: React.FC<SplashIntroProps> = ({ onEnter }) => {
  const prefersReducedMotion = useReducedMotion();
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const [isExiting, setIsExiting] = useState(false);
  const exitingRef = useRef(false);
  const scrollReleasedRef = useRef(false);
  const counterRef = useRef<HTMLSpanElement | null>(null);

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

    const durationMs = prefersReducedMotion ? 140 : 1320;
    const autoEnterDelayMs = prefersReducedMotion ? 170 : 1540;
    const startAt = performance.now();
    let rafId = 0;

    const tickCounter = (now: number) => {
      if (exitingRef.current) return;
      const elapsed = now - startAt;
      const progress = Math.min(1, elapsed / durationMs);
      // Cubic ease-out progression for crisp editorial cadence
      const eased = 1 - (1 - progress) ** 3;
      const val = Math.round(eased * 100);
      if (counterRef.current) {
        counterRef.current.textContent = String(val).padStart(2, '0');
      }
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tickCounter);
      }
    };

    if (prefersReducedMotion) {
      if (counterRef.current) counterRef.current.textContent = '100';
    } else {
      rafId = window.requestAnimationFrame(tickCounter);
    }

    const autoTimerId = window.setTimeout(
      () => triggerEnter('auto'),
      autoEnterDelayMs,
    );

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
      }
      triggerEnter('skip');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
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
          opacity: 1,
          transition: {
            duration: prefersReducedMotion ? 0.14 : kind === 'skip' ? 0.36 : 0.62,
          },
        }),
      }}
      className={`fixed inset-0 h-dvh z-[9990] text-[#F6F1E9] overflow-hidden select-none cursor-pointer flex items-center justify-center ${
        isExiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Top Split Half Panel (GPU translate3d only) */}
      <motion.div
        aria-hidden="true"
        variants={{
          initial: { transform: 'translate3d(0, 0%, 0)' },
          animate: { transform: 'translate3d(0, 0%, 0)' },
          exit: (kind: SplashExitKind = 'auto') =>
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.14 } }
              : {
                  transform: 'translate3d(0, -100%, 0)',
                  transition: {
                    duration: kind === 'skip' ? 0.32 : 0.56,
                    ease: EASE_LUXURY,
                  },
                },
        }}
        className="absolute inset-x-0 top-0 h-1/2 bg-[#211814] border-b border-[#DFC8A6]/12 will-change-transform"
      />

      {/* Bottom Split Half Panel (GPU translate3d only) */}
      <motion.div
        aria-hidden="true"
        variants={{
          initial: { transform: 'translate3d(0, 0%, 0)' },
          animate: { transform: 'translate3d(0, 0%, 0)' },
          exit: (kind: SplashExitKind = 'auto') =>
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.14 } }
              : {
                  transform: 'translate3d(0, 100%, 0)',
                  transition: {
                    duration: kind === 'skip' ? 0.32 : 0.56,
                    ease: EASE_LUXURY,
                  },
                },
        }}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#211814] border-t border-[#DFC8A6]/12 will-change-transform"
      />

      {/* Centered Mask Rise + Text Shimmer + 1px Percent Bar */}
      <motion.div
        variants={{
          initial: { opacity: 1, scale: 1 },
          animate: { opacity: 1, scale: 1 },
          exit: (kind: SplashExitKind = 'auto') => ({
            opacity: 0,
            scale: prefersReducedMotion ? 1 : 0.96,
            transition: {
              duration: prefersReducedMotion ? 0.1 : kind === 'skip' ? 0.14 : 0.22,
              ease: EASE_LUXURY,
            },
          }),
        }}
        className="relative z-10 w-full max-w-sm px-6 flex flex-col items-center gap-5 will-change-[transform,opacity]"
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: EASE_LUXURY }}
        >
          <MonogramMark size={28} className="text-[#DFC8A6]" />
        </motion.div>

        {/* Mask Rise + Champagne Text Shimmer Wordmark */}
        <div className="overflow-hidden py-1">
          <motion.span
            initial={prefersReducedMotion ? false : { y: '112%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.58,
              delay: prefersReducedMotion ? 0 : 0.08,
              ease: EASE_LUXURY,
            }}
            className="block font-masthead font-semibold text-4xl sm:text-5xl md:text-6xl tracking-[0.22em] pl-[0.22em] leading-none aflan-intro-shimmer will-change-[transform,opacity]"
          >
            AFLAN
          </motion.span>
        </div>

        {/* Razor-Thin 1px Percent Bar + Quiet Monospace Counter */}
        <div className="w-full max-w-[260px] flex items-center gap-3.5">
          <div className="relative h-px flex-1 bg-[#DFC8A6]/18 overflow-hidden">
            <motion.span
              aria-hidden="true"
              initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 1.32,
                ease: EASE_LUXURY,
              }}
              className="block h-full w-full origin-left bg-linear-to-r from-[#B08960] via-[#DFC8A6] to-[#FAF3E6] will-change-transform"
            />
          </div>
          <span
            ref={counterRef}
            className="font-mono text-[10px] tracking-[0.2em] text-[#DFC8A6]/85 tabular-nums w-6 text-right"
          >
            00
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
};
