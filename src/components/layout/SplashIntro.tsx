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
 * Serene 2.0-Second Architectural Typographic Opening (`#221915`):
 * - Zero portrait box, zero visual clutter.
 * - Thin Champagne hairline draws cleanly across center -> `AMDZ` monogram & subtle
 *   `AFLAN DOSSIER` subtitle fade in softly -> smooth upward curtain dissolve into Home.
 * - Instant click, tap, or any-key skip (`220ms` fast dissolve) with guaranteed scroll unlock.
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

    const autoEnterDelayMs = prefersReducedMotion ? 240 : 1960;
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
        initial: { opacity: 1, y: '0%' },
        animate: { opacity: 1, y: '0%' },
        exit: (kind: SplashExitKind = 'auto') =>
          prefersReducedMotion
            ? { opacity: 0, transition: { duration: 0.14 } }
            : kind === 'skip'
              ? {
                  opacity: 0,
                  y: '-3%',
                  transition: { duration: 0.22, ease: EASE_LUXURY },
                }
              : {
                  opacity: 0,
                  y: '-8%',
                  transition: { duration: 0.54, ease: EASE_LUXURY },
                },
      }}
      className={`fixed inset-0 h-dvh z-[9990] bg-[#221915] text-ivory overflow-hidden select-none cursor-pointer flex flex-col items-center justify-center will-change-[transform,opacity] ${
        isExiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Subtle Warm Radial Tone */}
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 64% 52% at 50% 48%, rgba(185,141,97,0.09) 0%, rgba(34,25,21,0.98) 76%)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Horizontal Champagne Hairline Drawing Cleanly Across Center */}
      <motion.span
        aria-hidden="true"
        initial={prefersReducedMotion ? { scaleX: 1, opacity: 0.24 } : { scaleX: 0, opacity: 0.26 }}
        animate={{ scaleX: 1, opacity: 0.22 }}
        exit={{ scaleX: 1.04, opacity: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.12 : 0.72, ease: EASE_LUXURY }}
        className="pointer-events-none absolute inset-x-10 sm:inset-x-24 md:inset-x-36 top-1/2 -translate-y-1/2 h-px origin-center bg-[#DFC8A6] will-change-transform"
      />

      {/* Calm Typographic Centerpiece */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
        transition={{ duration: prefersReducedMotion ? 0.14 : 0.65, delay: prefersReducedMotion ? 0 : 0.24, ease: EASE_LUXURY }}
        className="relative z-10 flex flex-col items-center gap-3.5 px-6 py-4 bg-[#221915]/92 will-change-[transform,opacity]"
      >
        <MonogramMark size={38} className="text-[#DFC8A6]" />
        <span className="font-serif text-xl sm:text-2xl tracking-[0.26em] uppercase text-[#F6F1E9] font-light pl-[0.26em]">
          AMDZ
        </span>
        <motion.span
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 0.85 }}
          transition={{ duration: 0.52, delay: prefersReducedMotion ? 0 : 0.56, ease: EASE_LUXURY }}
          className="font-mono text-[10px] tracking-[0.32em] uppercase text-[#DFC8A6]/80 pl-[0.32em]"
        >
          AFLAN DOSSIER
        </motion.span>
      </motion.div>
    </motion.div>
  );
};
