import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MonogramMark } from '@/components/brand/Monogram';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY } from '@/utils/motion';

export type SplashExitKind = 'auto' | 'skip';

interface SplashIntroProps {
  onEnter: (exitKind: SplashExitKind, targetPath?: string) => void;
}

const WORDMARK_LETTERS = ['A', 'F', 'L', 'A', 'N'] as const;

/**
 * Signature Editorial Opening (`Telha Clarke` Masked Logo Reveal + `CoMinVi` Curtain Lift):
 * - Duration `~1.65s` (instant skip on click, tap, or any key with guaranteed scroll unlock).
 * - Masked letters `A F L A N` rise cleanly over a Champagne hairline, then glide upward as
 *   the Warm Espresso (`#211814`) curtain lifts seamlessly (`y: 0 -> -100%`) to unveil Hero.
 */
export const SplashIntro: React.FC<SplashIntroProps> = ({ onEnter }) => {
  const prefersReducedMotion = useReducedMotion();
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const [isExiting, setIsExiting] = useState(false);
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

    const autoEnterDelayMs = prefersReducedMotion ? 180 : 1620;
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
        initial: { y: '0%', opacity: 1 },
        animate: { y: '0%', opacity: 1 },
        exit: (kind: SplashExitKind = 'auto') =>
          prefersReducedMotion
            ? { opacity: 0, transition: { duration: 0.14 } }
            : {
                y: '-100%',
                transition: {
                  duration: kind === 'skip' ? 0.34 : 0.62,
                  ease: EASE_LUXURY,
                },
              },
      }}
      className={`fixed inset-0 h-dvh z-[9990] bg-[#211814] text-[#F6F1E9] overflow-hidden select-none cursor-pointer flex flex-col items-center justify-center will-change-transform ${
        isExiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Subtle Fluted Glass Architectural Ribbing */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(223,200,166,0.035) 0px, rgba(223,200,166,0.01) 1px, transparent 1px, transparent 20px)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Centered Masked Logo Reveal (`Telha Clarke` Baseline Alignment) */}
      <motion.div
        variants={{
          initial: { opacity: 1, y: 0 },
          animate: { opacity: 1, y: 0 },
          exit: (kind: SplashExitKind = 'auto') => ({
            opacity: 0,
            y: prefersReducedMotion ? 0 : -28,
            transition: {
              duration: prefersReducedMotion ? 0.1 : kind === 'skip' ? 0.16 : 0.28,
              ease: EASE_LUXURY,
            },
          }),
        }}
        className="relative z-10 w-full max-w-lg px-6 flex flex-col items-center gap-5 will-change-[transform,opacity]"
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE_LUXURY }}
          className="flex flex-col items-center gap-2"
        >
          <MonogramMark size={30} className="text-[#DFC8A6]" />
        </motion.div>

        {/* Masked Letters A F L A N Rising into Baseline Alignment */}
        <div className="w-full flex flex-col items-center gap-3">
          <div className="overflow-hidden py-1">
            <div className="flex items-baseline justify-center gap-3 sm:gap-5 font-masthead font-semibold text-4xl sm:text-5xl md:text-6xl tracking-[0.16em] pl-[0.16em] leading-none text-[#F6F1E9]">
              {WORDMARK_LETTERS.map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  initial={prefersReducedMotion ? false : { y: '115%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.62,
                    delay: prefersReducedMotion ? 0 : 0.12 + idx * 0.055,
                    ease: EASE_LUXURY,
                  }}
                  className="inline-block bg-linear-to-b from-[#DFC8A6] via-[#F6F1E9] to-[#B08960] bg-clip-text text-transparent will-change-[transform,opacity]"
                >
                  {char}
                </motion.span>
              ))}
            </div>
          </div>

          {/* Crisp Champagne Baseline Hairline */}
          <motion.span
            aria-hidden="true"
            initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.68,
              delay: prefersReducedMotion ? 0 : 0.1,
              ease: EASE_LUXURY,
            }}
            className="block h-px w-full max-w-[280px] origin-center bg-linear-to-r from-transparent via-[#DFC8A6]/65 to-transparent will-change-transform"
          />
        </div>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 0.8 }}
          transition={{ duration: 0.45, delay: 0.48, ease: EASE_LUXURY }}
          className="font-mono text-[10px] tracking-[0.28em] uppercase text-[#C2AA91] pl-[0.28em]"
        >
          AMDZ · DOSSIER
        </motion.p>
      </motion.div>
    </motion.div>
  );
};
