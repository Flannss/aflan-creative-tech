import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';

export type SplashExitKind = 'auto' | 'skip';

interface SplashIntroProps {
  onEnter: (exitKind: SplashExitKind, targetPath?: string) => void;
}

const EASE_VEIL: [number, number, number, number] = [0.76, 0, 0.24, 1];
const EASE_SETTLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Architectural Atelier Splash Reveal (~1.7s total, 60–120 FPS GPU-only, zero white flash):
 * - Beat 1 (0–550ms): Two concentric Champagne meridian arcs draw smoothly around crisp `A` Crest.
 * - Beat 2 (550–1250ms): `AFLAN DOSSIER` Playfair tracking settle + `PURWOKERTO · CREATIVE TECHNOLOGIST`
 *   + ultra-thin Champagne progress hairline & synchronized tabular counter (`00` -> `100`).
 * - Beat 3 (1250–1750ms): Silky upward veil glide (`translate3d(0, -100%, 0)`) revealing mounted Home Hero.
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
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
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

    const counterDurationMs = prefersReducedMotion ? 120 : 1120;
    const autoEnterDelayMs = prefersReducedMotion ? 260 : 1250;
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
        triggerEnter('skip');
      }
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
      aria-label="Pembuka Portofolio AFLAN DOSSIER"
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
            duration: prefersReducedMotion ? 0.3 : kind === 'skip' ? 0.38 : 0.5,
          },
        }),
      }}
      className={`fixed inset-0 h-dvh z-[100] text-[#FAF6F0] overflow-hidden select-none cursor-pointer ${
        isExiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Beat 3: Single Clean Architectural Veil Glide (`translate3d(0, -100%, 0)`) */}
      <motion.div
        variants={{
          initial: { transform: 'translate3d(0, 0%, 0)', opacity: 1 },
          animate: { transform: 'translate3d(0, 0%, 0)', opacity: 1 },
          exit: (kind: SplashExitKind = 'auto') =>
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.3, ease: 'easeOut' } }
              : {
                  transform: 'translate3d(0, -102%, 0)',
                  transition: {
                    duration: kind === 'skip' ? 0.36 : 0.5,
                    ease: EASE_VEIL,
                  },
                },
        }}
        className="relative w-full h-full bg-[#241914] border-b border-[#E5D0AE]/35 overflow-hidden flex flex-col justify-between p-6 sm:p-10 will-change-transform"
      >
        {/* Subtle Warm Center Atelier Halo */}
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 52% 44% at 50% 48%, rgba(229,208,174,0.08) 0%, rgba(194,152,104,0.025) 52%, transparent 78%)',
          }}
          className="pointer-events-none absolute inset-0"
        />

        {/* Delicate Architectural Hairline Perimeter Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 sm:inset-7 border border-[#E5D0AE]/14 rounded-xl"
        />

        {/* Top Bar: Brand Index & Instant Skip Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, ease: EASE_SETTLE }}
          className="relative z-10 flex items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase"
        >
          <span className="text-[#E5D0AE]/80">AMDZ · EDITION</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerEnter('skip');
            }}
            className="min-h-[36px] px-3 py-1 rounded-full border border-[#E5D0AE]/24 text-[#E5D0AE]/85 hover:border-[#E5D0AE] hover:text-[#FAF6F0] transition-colors cursor-pointer"
          >
            LEWATI
          </button>
        </motion.div>

        {/* Center Architectural Composition: Beat 1 (Arcs + A Crest) & Beat 2 (Wordmark + Progress) */}
        <motion.div
          variants={{
            initial: { opacity: 1, y: 0 },
            animate: { opacity: 1, y: 0 },
            exit: {
              opacity: 0,
              y: prefersReducedMotion ? 0 : -18,
              transition: { duration: prefersReducedMotion ? 0.2 : 0.24, ease: EASE_SETTLE },
            },
          }}
          className="relative z-10 w-full max-w-xl mx-auto flex flex-col items-center gap-5 sm:gap-6 text-center px-4"
        >
          {/* Beat 1 (0–550ms): Two Concentric Champagne Meridian Arcs + Geometric `A` Crest */}
          <div className="relative size-[104px] sm:size-[120px] flex items-center justify-center">
            <svg
              viewBox="0 0 120 120"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full overflow-visible"
            >
              <motion.circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke="#E5D0AE"
                strokeOpacity="0.45"
                strokeWidth="0.95"
                strokeLinecap="round"
                initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.55, ease: EASE_SETTLE }}
                transform="rotate(-90 60 60)"
              />
              <motion.circle
                cx="60"
                cy="60"
                r="44"
                fill="none"
                stroke="#C29868"
                strokeOpacity="0.58"
                strokeWidth="0.8"
                strokeDasharray="190 90"
                strokeLinecap="round"
                initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.55,
                  delay: prefersReducedMotion ? 0 : 0.08,
                  ease: EASE_SETTLE,
                }}
                transform="rotate(90 60 60)"
              />
            </svg>

            <motion.svg
              viewBox="0 0 48 48"
              aria-hidden="true"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.48, ease: EASE_SETTLE }}
              className="relative z-10 size-11 sm:size-12"
            >
              <path
                d="M11 38 L24 9 L37 38 M16.5 28 H31.5"
                fill="none"
                stroke="#E5D0AE"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="24" cy="9" r="1.6" fill="#FAF6F0" />
            </motion.svg>
          </div>

          {/* Beat 2 (550–1250ms): Playfair Display `AFLAN DOSSIER` Tracking Settle + Subtitle */}
          <div className="space-y-2.5">
            <motion.h1
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 10, letterSpacing: '0.24em' }
              }
              animate={{ opacity: 1, y: 0, letterSpacing: '0.14em' }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.56,
                delay: prefersReducedMotion ? 0 : 0.42,
                ease: EASE_SETTLE,
              }}
              className="font-masthead font-normal text-2xl sm:text-4xl md:text-[2.65rem] leading-none text-[#FAF6F0] pl-[0.14em]"
            >
              AFLAN DOSSIER
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 0.88, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.42,
                delay: prefersReducedMotion ? 0 : 0.58,
                ease: EASE_SETTLE,
              }}
              className="font-mono text-[10px] sm:text-[11px] tracking-[0.24em] uppercase text-[#E5D0AE]"
            >
              PURWOKERTO · CREATIVE TECHNOLOGIST
            </motion.p>
          </div>

          {/* Synchronized Ultra-Thin Champagne Progress Hairline + Tabular Counter (00 -> 100) */}
          <div className="w-full max-w-[260px] space-y-2 pt-1">
            <div className="h-[1.5px] w-full bg-[#E5D0AE]/16 overflow-hidden rounded-full">
              <motion.span
                aria-hidden="true"
                initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 1.08,
                  delay: prefersReducedMotion ? 0 : 0.12,
                  ease: EASE_SETTLE,
                }}
                className="block h-full w-full origin-left bg-linear-to-r from-[#C29868] via-[#E5D0AE] to-[#FAF6F0] will-change-transform"
              />
            </div>
            <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#C4AB90] tabular-nums">
              <span>MENYIAPKAN HALAMAN</span>
              <span ref={counterRef} className="text-[#E5D0AE]">
                00
              </span>
            </div>
          </div>
        </motion.div>

        {/* Bottom Quiet Cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.72 }}
          transition={{ duration: 0.35, ease: EASE_SETTLE }}
          className="relative z-10 flex items-center justify-between gap-4 font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#C4AB90]"
        >
          <span>ESC / KLIK UNTUK LEWATI</span>
          <span className="tabular-nums text-[#E5D0AE]/80">2026</span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};
