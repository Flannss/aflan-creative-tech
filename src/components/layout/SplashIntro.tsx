import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FlutedGlassBackdrop } from '@/components/motion/FlutedGlassBackdrop';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';

export type SplashExitKind = 'auto' | 'skip';

interface SplashIntroProps {
  onEnter: (exitKind: SplashExitKind, targetPath?: string) => void;
}

const WORDMARK_LETTERS = ['A', 'F', 'L', 'A', 'N'] as const;
const EASE_CURTAIN: [number, number, number, number] = [0.76, 0, 0.24, 1];
const EASE_RISE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Full-Canvas Dual-Layer Editorial Curtain Opening (~1.65s total):
 * - Plays reliably on every fresh visit or full browser reload at `/`, skipped on internal SPA routes.
 * - Beat 1 (0.00s–0.85s): Geometric `AMDZ` hairline monogram draws in above `A F L A N` Mask Rise,
 *   expanding 1px Champagne rule, and calm Indonesian role line (`Web · UI/UX · Software QA`).
 * - Beat 2 (0.95s–1.65s): Center lockup lifts while Espresso curtain + trailing Walnut curtain (85ms)
 *   glide cleanly off-screen using pure GPU `translate3d` (0 clip-path slicing on Hero).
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

    const counterDurationMs = prefersReducedMotion ? 100 : 840;
    const autoEnterDelayMs = prefersReducedMotion ? 160 : 950;
    const startAt = performance.now();
    let rafId = 0;

    const tickCounter = (now: number) => {
      if (exitingRef.current) return;
      const elapsed = now - startAt;
      const progress = Math.min(1, elapsed / counterDurationMs);
      const eased = 1 - (1 - progress) ** 3;
      if (counterRef.current) {
        counterRef.current.textContent = `${String(Math.round(eased * 100)).padStart(2, '0')}%`;
      }
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tickCounter);
      }
    };

    if (prefersReducedMotion) {
      if (counterRef.current) counterRef.current.textContent = '100%';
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
            duration: prefersReducedMotion ? 0.14 : kind === 'skip' ? 0.44 : 0.7,
          },
        }),
      }}
      className={`fixed inset-0 h-dvh z-[100] text-[#F6F1E9] overflow-hidden select-none cursor-pointer ${
        isExiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Layer 2 (Trailing 85ms Behind): Warm Walnut Accent Curtain with Luminous Champagne Lower Rim */}
      <motion.div
        aria-hidden="true"
        variants={{
          initial: { transform: 'translate3d(0, 0%, 0)' },
          animate: { transform: 'translate3d(0, 0%, 0)' },
          exit: (kind: SplashExitKind = 'auto') =>
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.14 } }
              : {
                  transform: 'translate3d(0, -102%, 0)',
                  transition: {
                    delay: kind === 'skip' ? 0.06 : 0.155,
                    duration: kind === 'skip' ? 0.36 : 0.54,
                    ease: EASE_CURTAIN,
                  },
                },
        }}
        className="absolute inset-0 bg-[#2B1F18] border-b border-[#DFC8A6]/48 will-change-transform"
      />

      {/* Layer 1 (Primary): Warm Espresso Architectural Editorial Curtain */}
      <motion.div
        variants={{
          initial: { transform: 'translate3d(0, 0%, 0)' },
          animate: { transform: 'translate3d(0, 0%, 0)' },
          exit: (kind: SplashExitKind = 'auto') =>
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.14 } }
              : {
                  transform: 'translate3d(0, -102%, 0)',
                  transition: {
                    delay: kind === 'skip' ? 0.0 : 0.07,
                    duration: kind === 'skip' ? 0.34 : 0.54,
                    ease: EASE_CURTAIN,
                  },
                },
        }}
        className="relative w-full h-full bg-[#1A120E] border-b border-[#DFC8A6]/24 overflow-hidden flex flex-col justify-between p-7 sm:p-11 will-change-transform"
      >
        {/* Ultra-Subtle Static Fluted Vertical Sheen + Clean Soft Center Radial Glow */}
        <FlutedGlassBackdrop withLightRays={false} className="opacity-[0.06]" />
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 56% 48% at 50% 48%, rgba(223,200,166,0.09) 0%, rgba(176,137,96,0.03) 48%, transparent 78%)',
          }}
          className="pointer-events-none absolute inset-0"
        />

        {/* Crisp Architectural Outer Inset Frame + 4 Champagne L-Corner Registration Ticks (10px) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 sm:inset-7 border border-[#DFC8A6]/16 rounded-xl"
        >
          <span className="absolute -top-px -left-px size-[10px] border-t border-l border-[#DFC8A6]/75 rounded-tl-[2px]" />
          <span className="absolute -top-px -right-px size-[10px] border-t border-r border-[#DFC8A6]/75 rounded-tr-[2px]" />
          <span className="absolute -bottom-px -left-px size-[10px] border-b border-l border-[#DFC8A6]/75 rounded-bl-[2px]" />
          <span className="absolute -bottom-px -right-px size-[10px] border-b border-r border-[#DFC8A6]/75 rounded-br-[2px]" />
        </div>

        {/* Top Editorial Corner Index (AMDZ · PURWOKERTO + Smooth 00%->100% DOM-Ref Counter) */}
        <motion.div
          variants={{
            initial: { opacity: 0 },
            animate: {
              opacity: 1,
              transition: { duration: 0.4, ease: EASE_RISE },
            },
            exit: {
              opacity: 0,
              transition: { duration: 0.16, ease: EASE_RISE },
            },
          }}
          className="relative z-10 flex items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase"
        >
          <span className="text-[#DFC8A6]/85 tabular-nums">AMDZ · PURWOKERTO</span>
          <span
            ref={counterRef}
            className="text-[#DFC8A6] tabular-nums"
          >
            00%
          </span>
        </motion.div>

        {/* Center Composed Lockup: AMDZ Hairline Monogram + A F L A N Mask Rise + Hairline + Role */}
        <motion.div
          variants={{
            initial: { opacity: 1, y: 0 },
            animate: { opacity: 1, y: 0 },
            exit: (kind: SplashExitKind = 'auto') => ({
              opacity: 0,
              y: prefersReducedMotion ? 0 : -32,
              transition: {
                duration: prefersReducedMotion ? 0.1 : kind === 'skip' ? 0.14 : 0.24,
                ease: EASE_RISE,
              },
            }),
          }}
          className="relative z-10 w-full max-w-3xl mx-auto flex flex-col items-center gap-4 sm:gap-5 will-change-[transform,opacity]"
        >
          {/* Minimal Geometric AMDZ Hairline Monogram Drawing In (0.55s) */}
          <svg
            viewBox="0 0 184 36"
            aria-hidden="true"
            className="w-[108px] sm:w-[126px] h-auto overflow-visible"
          >
            <g
              fill="none"
              stroke="#DFC8A6"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <motion.path
                d="M10 30 L21 6 L32 30 M14 22 H28"
                initial={prefersReducedMotion ? { pathLength: 1, opacity: 0.85 } : { pathLength: 0, opacity: 0.3 }}
                animate={{ pathLength: 1, opacity: 0.9 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.55, ease: EASE_RISE }}
              />
              <motion.path
                d="M52 30 V6 L64 21 L76 6 V30"
                initial={prefersReducedMotion ? { pathLength: 1, opacity: 0.85 } : { pathLength: 0, opacity: 0.3 }}
                animate={{ pathLength: 1, opacity: 0.9 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.55, delay: prefersReducedMotion ? 0 : 0.06, ease: EASE_RISE }}
              />
              <motion.path
                d="M98 6 V30 H108 C119 30 123 24 123 18 C123 12 119 6 108 6 Z"
                initial={prefersReducedMotion ? { pathLength: 1, opacity: 0.85 } : { pathLength: 0, opacity: 0.3 }}
                animate={{ pathLength: 1, opacity: 0.9 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.55, delay: prefersReducedMotion ? 0 : 0.12, ease: EASE_RISE }}
              />
              <motion.path
                d="M144 6 H172 L144 30 H172"
                initial={prefersReducedMotion ? { pathLength: 1, opacity: 0.85 } : { pathLength: 0, opacity: 0.3 }}
                animate={{ pathLength: 1, opacity: 0.9 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.55, delay: prefersReducedMotion ? 0 : 0.18, ease: EASE_RISE }}
              />
            </g>
          </svg>

          {/* Oversized Playfair Display A F L A N Mask Rise */}
          <div className="overflow-hidden py-1.5">
            <div className="flex items-baseline justify-center gap-3 sm:gap-6 font-masthead font-semibold text-5xl sm:text-7xl md:text-8xl tracking-[0.14em] pl-[0.14em] leading-none">
              {WORDMARK_LETTERS.map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  initial={prefersReducedMotion ? false : { y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.52,
                    delay: prefersReducedMotion ? 0 : 0.08 + idx * 0.035,
                    ease: EASE_RISE,
                  }}
                  className="inline-block bg-linear-to-b from-[#DFC8A6] via-[#F6F1E9] to-[#B08960] bg-clip-text text-transparent will-change-[transform,opacity]"
                >
                  {char}
                </motion.span>
              ))}
            </div>
          </div>

          {/* Center-Out Expanding 1px Champagne Architectural Rule */}
          <motion.span
            aria-hidden="true"
            initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.65,
              delay: prefersReducedMotion ? 0 : 0.12,
              ease: EASE_RISE,
            }}
            className="block h-px w-full origin-center bg-linear-to-r from-transparent via-[#DFC8A6]/52 to-transparent will-change-transform"
          />

          {/* Calm Indonesian Role Line */}
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 0.88, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.44,
              delay: prefersReducedMotion ? 0 : 0.26,
              ease: EASE_RISE,
            }}
            className="font-mono text-[10px] sm:text-xs tracking-[0.26em] uppercase text-[#DFC8A6]/90 text-center"
          >
            Web · UI/UX · Software QA
          </motion.p>
        </motion.div>

        {/* Bottom Subtle Skip Hint & Edition Mark */}
        <motion.div
          variants={{
            initial: { opacity: 0 },
            animate: {
              opacity: 1,
              transition: { duration: 0.4, ease: EASE_RISE },
            },
            exit: {
              opacity: 0,
              transition: { duration: 0.16, ease: EASE_RISE },
            },
          }}
          className="relative z-10 flex items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#C2AA91]/72"
        >
          <span>KLIK UNTUK LEWATI</span>
          <span className="tabular-nums text-[#DFC8A6]/75">AFLAN DOSSIER</span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};
