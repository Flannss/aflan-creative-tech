import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';

export type SplashExitKind = 'auto' | 'skip';

interface SplashIntroProps {
  onEnter: (exitKind: SplashExitKind, targetPath?: string) => void;
}

const EASE_SHUTTER: [number, number, number, number] = [0.76, 0, 0.24, 1];
const EASE_SETTLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const DIAL_TICK_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330] as const;

/**
 * 3-Act Kinetic Atelier Shutter Splash (~1.8s total, 60–120 FPS GPU-only, zero white flash):
 * - Act 1 (0–550ms): Subtle rotating architectural dial ticks + 2 Champagne meridian arcs drawing
 *   around geometric `A` Crest + diagonal Champagne light-sheen sweep.
 * - Act 2 (550–1250ms): Masked split letter-spread reveal of `AFLAN` & `DOSSIER` + mono phase
 *   indicator (`PURWOKERTO · CREATIVE TECHNOLOGIST`) + synchronized tabular counter (`00` -> `100`).
 * - Act 3 (1250–1800ms): Dual-panel warm-espresso Atelier Curtain Split gliding apart with crisp
 *   `1px` Champagne center seam, revealing the already-mounted Home Hero smoothly underneath.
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

    const counterDurationMs = prefersReducedMotion ? 120 : 1140;
    const autoEnterDelayMs = prefersReducedMotion ? 260 : 1260;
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
            duration: prefersReducedMotion ? 0.28 : kind === 'skip' ? 0.42 : 0.54,
          },
        }),
      }}
      className={`fixed inset-0 h-dvh z-[100] text-[#FAF6F0] overflow-hidden select-none cursor-pointer ${
        isExiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Act 3: Dual-Panel Atelier Curtain Split (Top Half) */}
      <motion.div
        aria-hidden="true"
        variants={{
          initial: { transform: 'translate3d(0, 0%, 0)', opacity: 1 },
          animate: { transform: 'translate3d(0, 0%, 0)', opacity: 1 },
          exit: (kind: SplashExitKind = 'auto') =>
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.28, ease: 'easeOut' } }
              : {
                  transform: 'translate3d(0, -104%, 0)',
                  transition: {
                    duration: kind === 'skip' ? 0.38 : 0.52,
                    delay: kind === 'skip' ? 0.02 : 0.06,
                    ease: EASE_SHUTTER,
                  },
                },
        }}
        className="pointer-events-none absolute inset-x-0 top-0 h-[50.5%] bg-[#241914] will-change-transform overflow-hidden"
      >
        <div
          style={{
            background:
              'radial-gradient(ellipse 56% 80% at 50% 100%, rgba(229,208,174,0.08) 0%, rgba(194,152,104,0.025) 54%, transparent 80%)',
          }}
          className="absolute inset-0"
        />
        {/* Crisp 1px Champagne Seam Line Along Lower Edge of Top Shutter */}
        <motion.span
          variants={{
            initial: { scaleX: 0, opacity: 0 },
            animate: { scaleX: 0, opacity: 0 },
            exit: {
              scaleX: 1,
              opacity: 0.78,
              transition: { duration: 0.24, ease: EASE_SETTLE },
            },
          }}
          className="absolute inset-x-0 bottom-0 h-px origin-center bg-linear-to-r from-transparent via-[#E5D0AE] to-transparent"
        />
      </motion.div>

      {/* Act 3: Dual-Panel Atelier Curtain Split (Bottom Half) */}
      <motion.div
        aria-hidden="true"
        variants={{
          initial: { transform: 'translate3d(0, 0%, 0)', opacity: 1 },
          animate: { transform: 'translate3d(0, 0%, 0)', opacity: 1 },
          exit: (kind: SplashExitKind = 'auto') =>
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.28, ease: 'easeOut' } }
              : {
                  transform: 'translate3d(0, 104%, 0)',
                  transition: {
                    duration: kind === 'skip' ? 0.38 : 0.52,
                    delay: kind === 'skip' ? 0.02 : 0.06,
                    ease: EASE_SHUTTER,
                  },
                },
        }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[50.5%] bg-[#241914] will-change-transform overflow-hidden"
      >
        <div
          style={{
            background:
              'radial-gradient(ellipse 56% 80% at 50% 0%, rgba(229,208,174,0.08) 0%, rgba(194,152,104,0.025) 54%, transparent 80%)',
          }}
          className="absolute inset-0"
        />
        {/* Crisp 1px Champagne Seam Line Along Upper Edge of Bottom Shutter */}
        <motion.span
          variants={{
            initial: { scaleX: 0, opacity: 0 },
            animate: { scaleX: 0, opacity: 0 },
            exit: {
              scaleX: 1,
              opacity: 0.78,
              transition: { duration: 0.24, ease: EASE_SETTLE },
            },
          }}
          className="absolute inset-x-0 top-0 h-px origin-center bg-linear-to-r from-transparent via-[#E5D0AE] to-transparent"
        />
      </motion.div>

      {/* Foreground Stage Content (Fades Cleanly Right Before Dual Shutters Separate) */}
      <motion.div
        variants={{
          initial: { opacity: 1, scale: 1 },
          animate: { opacity: 1, scale: 1 },
          exit: {
            opacity: 0,
            scale: prefersReducedMotion ? 1 : 0.96,
            transition: { duration: prefersReducedMotion ? 0.16 : 0.2, ease: EASE_SETTLE },
          },
        }}
        className="relative z-10 w-full h-full flex flex-col justify-between p-5 sm:p-10 will-change-[transform,opacity]"
      >
        {/* Delicate Architectural Hairline Perimeter Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 sm:inset-7 border border-[#E5D0AE]/14 rounded-xl"
        />

        {/* Top Bar: Brand Index & Instant Skip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.32, ease: EASE_SETTLE }}
          className="relative z-10 flex items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase"
        >
          <span className="text-[#E5D0AE]/82">AMDZ · EDITION</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerEnter('skip');
            }}
            className="min-h-[36px] px-3.5 py-1 rounded-full border border-[#E5D0AE]/28 text-[#E5D0AE]/90 hover:border-[#E5D0AE] hover:text-[#FAF6F0] transition-colors cursor-pointer"
          >
            LEWATI
          </button>
        </motion.div>

        {/* Center Architectural Composition: Act 1 (Dial + Crest + Sheen) & Act 2 (Split Spread + Progress) */}
        <div className="relative z-10 w-full max-w-xl mx-auto flex flex-col items-center gap-5 sm:gap-6 text-center px-3">
          {/* Act 1 (0–550ms): Rotating Architectural Ticks + Dual Champagne Meridian Arcs + Geometric `A` Crest */}
          <div className="relative size-[110px] sm:size-[126px] flex items-center justify-center">
            {/* Subtle Rotating Concentric Architectural Dial Ticks */}
            <motion.svg
              viewBox="0 0 126 126"
              aria-hidden="true"
              initial={prefersReducedMotion ? { rotate: 0, opacity: 0.7 } : { rotate: 0, opacity: 0 }}
              animate={{ rotate: prefersReducedMotion ? 0 : 12, opacity: 0.85 }}
              transition={{ duration: prefersReducedMotion ? 0 : 1.35, ease: EASE_SETTLE }}
              className="absolute inset-0 w-full h-full overflow-visible will-change-transform"
            >
              {DIAL_TICK_ANGLES.map((angle, idx) => (
                <line
                  key={angle}
                  x1="63"
                  y1={idx % 3 === 0 ? '2' : '4.5'}
                  x2="63"
                  y2="8.5"
                  stroke="#E5D0AE"
                  strokeOpacity={idx % 3 === 0 ? '0.52' : '0.26'}
                  strokeWidth={idx % 3 === 0 ? '1' : '0.75'}
                  strokeLinecap="round"
                  transform={`rotate(${angle} 63 63)`}
                />
              ))}
            </motion.svg>

            {/* Dual Drawing Champagne Meridian Arcs */}
            <svg
              viewBox="0 0 120 120"
              aria-hidden="true"
              className="absolute inset-1.5 w-[calc(100%-12px)] h-[calc(100%-12px)] overflow-visible"
            >
              <motion.circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="#E5D0AE"
                strokeOpacity="0.52"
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
                r="42"
                fill="none"
                stroke="#C29868"
                strokeOpacity="0.62"
                strokeWidth="0.85"
                strokeDasharray="185 88"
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

            {/* Geometric `A` Monogram Crest + Soft Diagonal Champagne Light-Sheen Sweep */}
            <div className="relative z-10 size-14 sm:size-16 rounded-full overflow-hidden flex items-center justify-center">
              <motion.svg
                viewBox="0 0 48 48"
                aria-hidden="true"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.48, ease: EASE_SETTLE }}
                className="relative z-10 size-11 sm:size-12"
              >
                <path
                  d="M11 38 L24 9 L37 38 M16.5 28 H31.5"
                  fill="none"
                  stroke="#E5D0AE"
                  strokeWidth="1.85"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="24" cy="9" r="1.6" fill="#FAF6F0" />
              </motion.svg>

              {!prefersReducedMotion && (
                <motion.span
                  aria-hidden="true"
                  initial={{ x: '-145%', opacity: 0 }}
                  animate={{ x: '165%', opacity: [0, 0.85, 0] }}
                  transition={{
                    duration: 0.72,
                    delay: 0.24,
                    ease: EASE_SETTLE,
                  }}
                  style={{
                    background:
                      'linear-gradient(108deg, transparent 0%, rgba(250,246,240,0.48) 50%, transparent 100%)',
                  }}
                  className="pointer-events-none absolute inset-y-0 -inset-x-4 skew-x-[-20deg] will-change-transform"
                />
              )}
            </div>
          </div>

          {/* Act 2 (550–1250ms): Masked Split Letter-Spread `AFLAN` & `DOSSIER` */}
          <div className="space-y-2.5">
            <h1 className="flex flex-wrap items-baseline justify-center gap-x-3 sm:gap-x-4 font-masthead font-normal text-2xl sm:text-4xl md:text-[2.75rem] leading-[1.08] text-[#FAF6F0]">
              <span className="inline-block overflow-hidden py-0.5">
                <motion.span
                  initial={
                    prefersReducedMotion
                      ? false
                      : { y: '108%', opacity: 0, letterSpacing: '0.26em' }
                  }
                  animate={{ y: '0%', opacity: 1, letterSpacing: '0.14em' }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.54,
                    delay: prefersReducedMotion ? 0 : 0.36,
                    ease: EASE_SETTLE,
                  }}
                  className="inline-block pl-[0.14em] will-change-transform"
                >
                  AFLAN
                </motion.span>
              </span>
              <span className="inline-block overflow-hidden py-0.5">
                <motion.span
                  initial={
                    prefersReducedMotion
                      ? false
                      : { y: '108%', opacity: 0, letterSpacing: '0.26em' }
                  }
                  animate={{ y: '0%', opacity: 1, letterSpacing: '0.14em' }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.56,
                    delay: prefersReducedMotion ? 0 : 0.48,
                    ease: EASE_SETTLE,
                  }}
                  className="inline-block italic text-[#E5D0AE] pl-[0.14em] will-change-transform"
                >
                  DOSSIER
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 0.88, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.42,
                delay: prefersReducedMotion ? 0 : 0.62,
                ease: EASE_SETTLE,
              }}
              className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] sm:tracking-[0.25em] uppercase text-[#E5D0AE]"
            >
              PURWOKERTO · CREATIVE TECHNOLOGIST
            </motion.p>
          </div>

          {/* Synchronized Ultra-Thin Champagne Progress Hairline + Tabular Counter (`00` -> `100`) */}
          <div className="w-full max-w-[260px] space-y-2 pt-1">
            <div className="h-[1.5px] w-full bg-[#E5D0AE]/16 overflow-hidden rounded-full">
              <motion.span
                aria-hidden="true"
                initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 1.08,
                  delay: prefersReducedMotion ? 0 : 0.14,
                  ease: EASE_SETTLE,
                }}
                className="block h-full w-full origin-left bg-linear-to-r from-[#C29868] via-[#E5D0AE] to-[#FAF6F0] will-change-transform"
              />
            </div>
            <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#C4AB90] tabular-nums">
              <span>MEMBUKA ARSIP</span>
              <span ref={counterRef} className="text-[#E5D0AE]">
                00
              </span>
            </div>
          </div>
        </div>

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
