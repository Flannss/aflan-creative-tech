import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';

export type SplashExitKind = 'auto' | 'skip';

interface SplashIntroProps {
  onEnter: (exitKind: SplashExitKind, targetPath?: string) => void;
}

const EASE_SHUTTER: [number, number, number, number] = [0.76, 0, 0.24, 1];
const EASE_SETTLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const DIAL_TICK_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330] as const;
const CURTAIN_COLUMNS = [0, 1, 2, 3] as const;
const STATUS_PHASES = ['PURWOKERTO', 'WEB & UI CRAFT', 'SIAP DIBUKA'] as const;

/**
 * 3-Beat Architectural Atelier Opening (`~1.75s` total, 100% GPU-composited, instant skip):
 * - Beat 1 (`0–550ms`): Deep `#1B120E` Espresso stage with 4 corner crosshair registration ticks,
 *   concentric compass arcs drawing around the geometric `A` Monogram, and diagonal Champagne sheen.
 * - Beat 2 (`550–1250ms`): Masked `AFLAN DOSSIER` typographic rise paired with a 3-beat status
 *   cycle (`PURWOKERTO` -> `WEB & UI CRAFT` -> `SIAP DIBUKA`) + synchronized `00`->`100` progress hairline.
 * - Beat 3 (`1250–1750ms`): Silky 4-Column Staggered Atelier Curtain Lift (`delay: i * 45ms`)
 *   with razor-thin `1px` Champagne vertical seams unveiling the mounted Home Hero underneath.
 */
export const SplashIntro: React.FC<SplashIntroProps> = ({ onEnter }) => {
  const prefersReducedMotion = useReducedMotion();
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const [isExiting, setIsExiting] = useState(false);
  const [statusIndex, setStatusIndex] = useState(0);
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
    const autoEnterDelayMs = prefersReducedMotion ? 260 : 1240;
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

    const phaseTimer1 = prefersReducedMotion
      ? null
      : window.setTimeout(() => setStatusIndex(1), 420);
    const phaseTimer2 = prefersReducedMotion
      ? null
      : window.setTimeout(() => setStatusIndex(2), 860);

    if (prefersReducedMotion) {
      if (counterRef.current) counterRef.current.textContent = '100';
      setStatusIndex(2);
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
      if (phaseTimer1 !== null) window.clearTimeout(phaseTimer1);
      if (phaseTimer2 !== null) window.clearTimeout(phaseTimer2);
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
            duration: prefersReducedMotion ? 0.26 : kind === 'skip' ? 0.44 : 0.62,
          },
        }),
      }}
      className={`fixed inset-0 h-dvh z-[100] text-[#FAF6F0] overflow-hidden select-none cursor-pointer ${
        isExiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Beat 3: Silky 4-Column Staggered Atelier Curtain Lift (Zero White Flash, 1px Champagne Seams) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex">
        {CURTAIN_COLUMNS.map((colIndex) => (
          <motion.div
            key={colIndex}
            variants={{
              initial: { transform: 'translate3d(0, 0%, 0)', opacity: 1 },
              animate: { transform: 'translate3d(0, 0%, 0)', opacity: 1 },
              exit: (kind: SplashExitKind = 'auto') =>
                prefersReducedMotion
                  ? { opacity: 0, transition: { duration: 0.26, ease: 'easeOut' } }
                  : {
                      transform: 'translate3d(0, -104%, 0)',
                      transition: {
                        duration: kind === 'skip' ? 0.34 : 0.48,
                        delay:
                          (kind === 'skip' ? 0.02 : 0.05) + colIndex * 0.045,
                        ease: EASE_SHUTTER,
                      },
                    },
            }}
            className="relative flex-1 h-full bg-[#1B120E] will-change-transform"
          >
            {/* Subtle Warm Atmospheric Sheen Centered Across Columns */}
            <div
              style={{
                background:
                  colIndex === 1 || colIndex === 2
                    ? 'radial-gradient(ellipse 140% 54% at 50% 48%, rgba(229,208,174,0.065) 0%, rgba(194,152,104,0.02) 55%, transparent 82%)'
                    : 'radial-gradient(ellipse 110% 45% at 50% 50%, rgba(194,152,104,0.03) 0%, transparent 78%)',
              }}
              className="absolute inset-0"
            />
            {/* Razor-Thin 1px Vertical Champagne Architectural Seam Between Columns */}
            {colIndex > 0 && (
              <span className="absolute inset-y-0 left-0 w-px bg-[#E5D0AE]/14" />
            )}
            {/* Subtle Bottom Lifting Edge Highlight */}
            <span className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-[#E5D0AE]/42 to-transparent" />
          </motion.div>
        ))}
      </div>

      {/* Foreground Architectural Stage Content (Clears Smoothly Ahead of 4-Column Lift) */}
      <motion.div
        variants={{
          initial: { opacity: 1, scale: 1 },
          animate: { opacity: 1, scale: 1 },
          exit: {
            opacity: 0,
            scale: prefersReducedMotion ? 1 : 0.96,
            transition: { duration: prefersReducedMotion ? 0.14 : 0.18, ease: EASE_SETTLE },
          },
        }}
        className="relative z-10 w-full h-full flex flex-col justify-between p-5 sm:p-10 will-change-[transform,opacity]"
      >
        {/* Subtle Perimeter Frame + 4 Corner Crosshair Registration Marks (`4px` Champagne Ticks) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 sm:inset-7 border border-[#E5D0AE]/12 rounded-xl"
        >
          <span className="absolute -top-[2px] -left-[2px] size-1 border-t border-l border-[#E5D0AE]/65" />
          <span className="absolute -top-[2px] -right-[2px] size-1 border-t border-r border-[#E5D0AE]/65" />
          <span className="absolute -bottom-[2px] -left-[2px] size-1 border-b border-l border-[#E5D0AE]/65" />
          <span className="absolute -bottom-[2px] -right-[2px] size-1 border-b border-r border-[#E5D0AE]/65" />
        </div>

        {/* Top Bar: Brand Edition & Instant Skip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, ease: EASE_SETTLE }}
          className="relative z-10 flex items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase"
        >
          <span className="text-[#E5D0AE]/82">AMDZ · DOSSIER</span>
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

        {/* Center Architectural Stage: Beat 1 (Compass Arcs + Crest + Sheen) & Beat 2 (Wordmark + 3-Beat Status) */}
        <div className="relative z-10 w-full max-w-xl mx-auto flex flex-col items-center gap-5 sm:gap-6 text-center px-3">
          <div className="relative size-[116px] sm:size-[132px] flex items-center justify-center">
            {/* Rotating Architectural Compass Ticks */}
            <motion.svg
              viewBox="0 0 132 132"
              aria-hidden="true"
              initial={prefersReducedMotion ? { rotate: 0, opacity: 0.72 } : { rotate: 0, opacity: 0 }}
              animate={{ rotate: prefersReducedMotion ? 0 : 14, opacity: 0.88 }}
              transition={{ duration: prefersReducedMotion ? 0 : 1.35, ease: EASE_SETTLE }}
              className="absolute inset-0 w-full h-full overflow-visible will-change-transform"
            >
              {DIAL_TICK_ANGLES.map((angle, idx) => (
                <line
                  key={angle}
                  x1="66"
                  y1={idx % 3 === 0 ? '2' : '5'}
                  x2="66"
                  y2="9.5"
                  stroke="#E5D0AE"
                  strokeOpacity={idx % 3 === 0 ? '0.56' : '0.26'}
                  strokeWidth={idx % 3 === 0 ? '1' : '0.75'}
                  strokeLinecap="round"
                  transform={`rotate(${angle} 66 66)`}
                />
              ))}
            </motion.svg>

            {/* Dual Concentric Compass Arcs Drawing Smoothly Around Geometric `A` Crest */}
            <svg
              viewBox="0 0 120 120"
              aria-hidden="true"
              className="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] overflow-visible"
            >
              <motion.circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="#E5D0AE"
                strokeOpacity="0.54"
                strokeWidth="0.95"
                strokeLinecap="round"
                initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.54, ease: EASE_SETTLE }}
                transform="rotate(-90 60 60)"
              />
              <motion.circle
                cx="60"
                cy="60"
                r="42"
                fill="none"
                stroke="#C29868"
                strokeOpacity="0.64"
                strokeWidth="0.85"
                strokeDasharray="185 88"
                strokeLinecap="round"
                initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.54,
                  delay: prefersReducedMotion ? 0 : 0.08,
                  ease: EASE_SETTLE,
                }}
                transform="rotate(90 60 60)"
              />
            </svg>

            {/* Geometric `A` Monogram Crest + Soft Diagonal Champagne Light Sheen */}
            <div className="relative z-10 size-14 sm:size-16 rounded-full overflow-hidden flex items-center justify-center">
              <motion.svg
                viewBox="0 0 48 48"
                aria-hidden="true"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: EASE_SETTLE }}
                className="relative z-10 size-11 sm:size-12"
              >
                <path
                  d="M11 38 L24 9 L37 38 M16.5 28 H31.5"
                  fill="none"
                  stroke="#E5D0AE"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polygon points="24,31 26.2,33.2 24,35.4 21.8,33.2" fill="#C29868" />
                <circle cx="24" cy="9" r="1.5" fill="#FAF6F0" />
              </motion.svg>

              {!prefersReducedMotion && (
                <motion.span
                  aria-hidden="true"
                  initial={{ x: '-145%', opacity: 0 }}
                  animate={{ x: '165%', opacity: [0, 0.85, 0] }}
                  transition={{
                    duration: 0.7,
                    delay: 0.22,
                    ease: EASE_SETTLE,
                  }}
                  style={{
                    background:
                      'linear-gradient(108deg, transparent 0%, rgba(250,246,240,0.50) 50%, transparent 100%)',
                  }}
                  className="pointer-events-none absolute inset-y-0 -inset-x-4 skew-x-[-20deg] will-change-transform"
                />
              )}
            </div>
          </div>

          {/* Beat 2: Masked Typographic Rise `AFLAN DOSSIER` + 3-Beat Mono Status Cycle */}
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
                    duration: prefersReducedMotion ? 0 : 0.52,
                    delay: prefersReducedMotion ? 0 : 0.34,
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
                    duration: prefersReducedMotion ? 0 : 0.54,
                    delay: prefersReducedMotion ? 0 : 0.45,
                    ease: EASE_SETTLE,
                  }}
                  className="inline-block italic text-[#E5D0AE] pl-[0.14em] will-change-transform"
                >
                  DOSSIER
                </motion.span>
              </span>
            </h1>

            <div className="h-5 flex items-center justify-center overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={STATUS_PHASES[statusIndex]}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 0.9, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: EASE_SETTLE }}
                  className="font-mono text-[10px] sm:text-[11px] tracking-[0.24em] uppercase text-[#E5D0AE]"
                >
                  {STATUS_PHASES[statusIndex]}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          {/* Synchronized Thin Champagne Progress Bar + Tabular Counter (`00` -> `100`) */}
          <div className="w-full max-w-[260px] space-y-2 pt-1">
            <div className="h-[1.5px] w-full bg-[#E5D0AE]/16 overflow-hidden rounded-full">
              <motion.span
                aria-hidden="true"
                initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 1.06,
                  delay: prefersReducedMotion ? 0 : 0.14,
                  ease: EASE_SETTLE,
                }}
                className="block h-full w-full origin-left bg-linear-to-r from-[#C29868] via-[#E5D0AE] to-[#FAF6F0] will-change-transform"
              />
            </div>
            <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#B9A38A] tabular-nums">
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
          transition={{ duration: 0.34, ease: EASE_SETTLE }}
          className="relative z-10 flex items-center justify-between gap-4 font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#B9A38A]"
        >
          <span>ESC / KLIK UNTUK LEWATI</span>
          <span className="tabular-nums text-[#E5D0AE]/82">2026</span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};
