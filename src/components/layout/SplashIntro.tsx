import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MonogramMark } from '@/components/brand/Monogram';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY } from '@/utils/motion';

export type SplashExitKind = 'auto' | 'skip';

interface SplashIntroProps {
  onEnter: (exitKind: SplashExitKind, targetPath?: string) => void;
}

const COLUMN_INDICES = [0, 1, 2, 3] as const;

/**
 * Curated Editorial Opening (`~1.9s`, 120fps GPU-Only):
 * - Combo: Split-line Reveal (`AFLAN MU'AFA DZULFIQAR` emerging cleanly between hairlines)
 *   + Sliding Counter (`00 -> 100` monospace odometer via tabular-nums)
 *   + Column Split exit (4 warm muted espresso `#221915` vertical panels sliding apart).
 * - Instant click, tap, or any-key skip with guaranteed scroll unlock.
 */
export const SplashIntro: React.FC<SplashIntroProps> = ({ onEnter }) => {
  const prefersReducedMotion = useReducedMotion();
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const [isExiting, setIsExiting] = useState(false);
  const [counter, setCounter] = useState<number>(() => (prefersReducedMotion ? 100 : 0));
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
      setCounter(100);
      setIsExiting(true);
      releaseScrollOnce();
      onEnter(exitKind);
    },
    [onEnter, releaseScrollOnce],
  );

  useEffect(() => {
    pauseScroll();

    let rafId = 0;
    const durationMs = 1420;
    const startAt = performance.now();

    if (!prefersReducedMotion) {
      const tick = (now: number) => {
        if (exitingRef.current) return;
        const progress = Math.min(1, (now - startAt) / durationMs);
        // Smooth cubic ease-out odometer progression 00 -> 100
        const eased = 1 - Math.pow(1 - progress, 3);
        const nextVal = Math.min(100, Math.round(eased * 100));
        setCounter((prev) => (prev === nextVal ? prev : nextVal));
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    }

    const autoEnterDelayMs = prefersReducedMotion ? 200 : 1740;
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

  const counterText = String(counter).padStart(2, '0');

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
            duration: prefersReducedMotion ? 0.14 : kind === 'skip' ? 0.34 : 0.68,
          },
        }),
      }}
      className={`fixed inset-0 h-dvh z-[9990] text-ivory overflow-hidden select-none cursor-pointer flex flex-col items-center justify-center ${
        isExiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* 4-Column Split Curtain Backdrop (`#221915`) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 grid grid-cols-4"
      >
        {COLUMN_INDICES.map((colIdx) => (
          <motion.div
            key={colIdx}
            variants={{
              initial: { y: '0%' },
              animate: { y: '0%' },
              exit: (kind: SplashExitKind = 'auto') =>
                prefersReducedMotion
                  ? { opacity: 0, transition: { duration: 0.14 } }
                  : {
                      y: colIdx % 2 === 0 ? '-102%' : '102%',
                      transition: {
                        duration: kind === 'skip' ? 0.32 : 0.56,
                        delay: kind === 'skip' ? colIdx * 0.02 : colIdx * 0.045,
                        ease: EASE_LUXURY,
                      },
                    },
            }}
            className="relative h-full w-full bg-[#221915] border-r last:border-r-0 border-[#DFC8A6]/[0.06] will-change-transform"
          />
        ))}
      </div>

      {/* Center Editorial Content: Monogram + Split-Line Reveal + Sliding Counter */}
      <motion.div
        variants={{
          initial: { opacity: 1, y: 0 },
          animate: { opacity: 1, y: 0 },
          exit: (kind: SplashExitKind = 'auto') => ({
            opacity: 0,
            y: prefersReducedMotion ? 0 : -14,
            transition: {
              duration: prefersReducedMotion ? 0.1 : kind === 'skip' ? 0.16 : 0.24,
              ease: EASE_LUXURY,
            },
          }),
        }}
        className="relative z-10 w-full max-w-xl px-6 flex flex-col items-center gap-5 will-change-[transform,opacity]"
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: EASE_LUXURY }}
          className="flex flex-col items-center gap-2"
        >
          <MonogramMark size={36} className="text-[#DFC8A6]" />
          <span className="font-mono text-[10px] tracking-[0.34em] uppercase text-[#DFC8A6]/80 pl-[0.34em]">
            AMDZ · DOSSIER
          </span>
        </motion.div>

        {/* Split-Line Masked Editorial Reveal */}
        <div className="w-full space-y-2.5">
          <motion.span
            aria-hidden="true"
            initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.56, ease: EASE_LUXURY }}
            className="block h-px w-full origin-center bg-[#DFC8A6]/25 will-change-transform"
          />

          <div className="overflow-hidden py-1 text-center">
            <motion.p
              initial={prefersReducedMotion ? false : { y: '108%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0.12 : 0.62,
                delay: prefersReducedMotion ? 0 : 0.16,
                ease: EASE_LUXURY,
              }}
              className="font-serif text-xl sm:text-2xl md:text-[1.75rem] tracking-[0.14em] uppercase text-[#F6F1E9] font-light will-change-[transform,opacity]"
            >
              AFLAN MU&apos;AFA DZULFIQAR
            </motion.p>
          </div>

          <motion.span
            aria-hidden="true"
            initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.56, delay: 0.08, ease: EASE_LUXURY }}
            className="block h-px w-full origin-center bg-[#DFC8A6]/25 will-change-transform"
          />
        </div>

        {/* Crisp Sliding Odometer Counter (`00` -> `100`) */}
        <div className="w-full flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.22em] uppercase text-[#B99E82]">
          <span>PURWOKERTO · ID</span>
          <span className="inline-flex items-baseline gap-1 text-[#DFC8A6] tabular-nums">
            <span className="text-sm sm:text-base font-medium tracking-[0.12em]">
              {counterText}
            </span>
            <span className="text-[9px] text-[#B99E82]">/ 100</span>
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
};
