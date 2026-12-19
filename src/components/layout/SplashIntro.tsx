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
 * Signature Arched-Aperture Opening (~1.45s total with Hero arch bloom):
 * - Beat 1 (0–0.68s): Masked `A F L A N` rises staggered (`0.03s`) over a razor-thin
 *   Champagne hairline + quiet DOM-ref `00 -> 100` counter on Warm Espresso (`#1A120E`).
 * - Beat 2 (0.72–1.42s): Wordmark glides upward (`y: -26px`, `opacity: 0`) while the
 *   central arch silhouette blooms outward seamlessly into the live Hero aperture.
 * - Instant click/tap/Esc skip with guaranteed Lenis scroll unlock.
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

    const counterDurationMs = prefersReducedMotion ? 100 : 660;
    const autoEnterDelayMs = prefersReducedMotion ? 140 : 740;
    const startAt = performance.now();
    let rafId = 0;

    const tickCounter = (now: number) => {
      if (exitingRef.current) return;
      const elapsed = now - startAt;
      const progress = Math.min(1, elapsed / counterDurationMs);
      const eased = 1 - (1 - progress) ** 3;
      if (counterRef.current) {
        counterRef.current.textContent = String(Math.round(eased * 100)).padStart(2, '0');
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
          opacity: 0,
          transition: {
            duration: prefersReducedMotion ? 0.12 : kind === 'skip' ? 0.18 : 0.3,
            ease: EASE_LUXURY,
          },
        }),
      }}
      className={`fixed inset-0 h-dvh z-[9990] bg-[#1A120E] text-[#F6F1E9] overflow-hidden select-none cursor-pointer flex items-center justify-center will-change-opacity ${
        isExiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Delicate Central Arch Portal Hairline Echoing Hero Silhouette */}
      <motion.div
        aria-hidden="true"
        variants={{
          initial: { opacity: 0, scale: 0.94 },
          animate: {
            opacity: 1,
            scale: 1,
            transition: { duration: 0.56, ease: EASE_LUXURY },
          },
          exit: (kind: SplashExitKind = 'auto') => ({
            opacity: 0,
            scale: prefersReducedMotion ? 1 : 2.6,
            transition: {
              duration: prefersReducedMotion ? 0.12 : kind === 'skip' ? 0.24 : 0.44,
              ease: EASE_LUXURY,
            },
          }),
        }}
        className="pointer-events-none absolute w-[min(62vw,280px)] sm:w-[300px] aspect-[4/5] rounded-t-[999px] rounded-b-[24px] border border-[#DFC8A6]/18 will-change-[transform,opacity]"
      />

      {/* Beat 1: Centered Masked `A F L A N` + Hairline + Quiet Counter */}
      <motion.div
        variants={{
          initial: { opacity: 1, y: 0 },
          animate: { opacity: 1, y: 0 },
          exit: (kind: SplashExitKind = 'auto') => ({
            opacity: 0,
            y: prefersReducedMotion ? 0 : -26,
            transition: {
              duration: prefersReducedMotion ? 0.1 : kind === 'skip' ? 0.14 : 0.24,
              ease: EASE_LUXURY,
            },
          }),
        }}
        className="relative z-10 w-full max-w-sm px-6 flex flex-col items-center gap-4 will-change-[transform,opacity]"
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: EASE_LUXURY }}
        >
          <MonogramMark size={26} className="text-[#DFC8A6]" />
        </motion.div>

        {/* Staggered Masked Serif Wordmark `A F L A N` */}
        <div className="overflow-hidden py-1">
          <div className="flex items-baseline justify-center gap-3 sm:gap-4 font-masthead font-semibold text-4xl sm:text-5xl md:text-[3.4rem] tracking-[0.14em] pl-[0.14em] leading-none">
            {WORDMARK_LETTERS.map((char, idx) => (
              <motion.span
                key={`${char}-${idx}`}
                initial={prefersReducedMotion ? false : { y: '112%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.48,
                  delay: prefersReducedMotion ? 0 : 0.04 + idx * 0.03,
                  ease: EASE_LUXURY,
                }}
                className="inline-block bg-linear-to-b from-[#DFC8A6] via-[#F6F1E9] to-[#B08960] bg-clip-text text-transparent will-change-[transform,opacity]"
              >
                {char}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Razor-Thin Champagne Hairline + Whisper-Quiet Monospace Counter */}
        <div className="w-full max-w-[236px] flex items-center gap-3">
          <div className="relative h-px flex-1 bg-[#DFC8A6]/18 overflow-hidden">
            <motion.span
              aria-hidden="true"
              initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.64,
                ease: EASE_LUXURY,
              }}
              className="block h-full w-full origin-left bg-linear-to-r from-[#B08960] via-[#DFC8A6] to-[#FAF3E6] will-change-transform"
            />
          </div>
          <span
            ref={counterRef}
            className="font-mono text-[10px] tracking-[0.2em] text-[#DFC8A6]/80 tabular-nums w-6 text-right"
          >
            00
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
};
