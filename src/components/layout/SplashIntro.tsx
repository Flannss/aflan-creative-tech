import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { MonogramMark } from '@/components/brand/Monogram';
import { personalData } from '@/data/personal';
import { useCanHoverFine } from '@/hooks/useMediaQuery';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY } from '@/utils/motion';

export type SplashExitKind = 'auto' | 'skip';

interface SplashIntroProps {
  onEnter: (exitKind: SplashExitKind, targetPath?: string) => void;
}

const PORTFOLIO_LETTERS = 'PORTFOLIO'.split('');

function getPurwokertoWibTime(): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: personalData.timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
      .format(new Date())
      .replace('.', ':');
  } catch {
    return '--:--';
  }
}

/**
 * Auto-Enter Full-Stage Frosted Liquid Glass Intro Gate:
 * - Zero manual confirmation button, zero keyboard prompt banner, and zero mini center card.
 * - Restores the open architectural stage where compass rings, meridian hairlines, clean
 *   top/bottom editorial chrome (`AMDZ`, `PURWOKERTO · WIB`, `AFLAN · DOSSIER`), bold
 *   `PORTFOLIO`, `BY AMDZ`, and the 140px progress hairline float freely together.
 * - Strictly 1 blurred surface (`.glass-intro-stage` on the large outer curved frame at `z-10`,
 *   with 0 nested `backdrop-filter` children inside):
 *   - `z-0` (behind glass): semi-translucent Warm Espresso aperture panels letting subtle Hero
 *     depth bleed through + corner chestnut washes + 2 moving Caramel Bronze (`#B98D61`) &
 *     Champagne (`#DFC8A6`) radial refraction glows so `backdrop-filter: blur(24px)` produces
 *     a living frosted diffusion across the entire stage.
 *   - `z-10`: Full-stage `.glass-intro-stage` curved frame (`inset-3 sm:inset-5 md:inset-6`,
 *     `rounded-[28px] sm:rounded-[38px] md:rounded-[48px]`) housing all open typography and
 *     compass geometry cleanly inside.
 * - Snap-free exit: immediately unlocks pointer events & Lenis scroll, dissolves the frosted glass
 *   stage (`opacity: 1 -> 0`, `scale: 1 -> 1.02`, `0.36s`, `EASE_PAGE_EXIT`) with zero outer
 *   opacity stacking while warm curtains smoothly part into the Hero.
 */
export const SplashIntro: React.FC<SplashIntroProps> = ({ onEnter }) => {
  const prefersReducedMotion = useReducedMotion();
  const canHoverFine = useCanHoverFine();
  const enableCursorFx = canHoverFine && !prefersReducedMotion;
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const [isExiting, setIsExiting] = useState(false);
  const [wibTime, setWibTime] = useState<string>(() => getPurwokertoWibTime());
  const exitingRef = useRef(false);
  const scrollReleasedRef = useRef(false);

  const pointerRotRaw = useMotionValue(0);
  const compassRawX = useMotionValue(0);
  const compassRawY = useMotionValue(0);
  const subtitleRawX = useMotionValue(0);
  const subtitleRawY = useMotionValue(0);

  const springCfg = { stiffness: 105, damping: 24, mass: 0.7 };
  const compassRotate = useSpring(pointerRotRaw, springCfg);
  const compassX = useSpring(compassRawX, springCfg);
  const compassY = useSpring(compassRawY, springCfg);
  const subtitleX = useSpring(subtitleRawX, springCfg);
  const subtitleY = useSpring(subtitleRawY, springCfg);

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

    const clockId = window.setInterval(() => {
      setWibTime(getPurwokertoWibTime());
    }, 15000);

    const autoEnterDelayMs = prefersReducedMotion ? 280 : 1620;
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
      window.clearTimeout(autoTimerId);
      window.clearInterval(clockId);
      releaseScrollOnce();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [pauseScroll, prefersReducedMotion, releaseScrollOnce, triggerEnter]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableCursorFx) return;
    const rx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
    const ry = e.clientY / Math.max(1, window.innerHeight) - 0.5;
    pointerRotRaw.set(rx * 10);
    compassRawX.set(rx * 16);
    compassRawY.set(ry * 12);
    subtitleRawX.set(rx * 14);
    subtitleRawY.set(ry * 8);
  };

  const handleMouseLeave = () => {
    if (!enableCursorFx) return;
    pointerRotRaw.set(0);
    compassRawX.set(0);
    compassRawY.set(0);
    subtitleRawX.set(0);
    subtitleRawY.set(0);
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Pembuka Portofolio AFLAN"
      onClick={() => triggerEnter('skip')}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial="initial"
      animate="animate"
      exit="exit"
      variants={{
        initial: { opacity: 1 },
        animate: { opacity: 1 },
        exit: (kind: SplashExitKind = 'auto') => ({
          opacity: 1,
          transition: {
            duration: prefersReducedMotion
              ? 0.16
              : kind === 'skip'
                ? 0.38
                : 0.72,
          },
        }),
      }}
      className={`fixed inset-0 h-dvh z-[9990] bg-transparent text-ivory overflow-hidden select-none cursor-pointer ${
        isExiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* LAYER z-0 (Outside Glass Stage) — Unified Warm Depth Veil + Living Refraction Glows */}
      <motion.div
        aria-hidden="true"
        variants={{
          initial: { opacity: 1, scale: 1 },
          animate: { opacity: 1, scale: 1 },
          exit: (kind: SplashExitKind = 'auto') =>
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.16 } }
              : {
                  opacity: 0,
                  scale: 1.025,
                  transition: {
                    duration: kind === 'skip' ? 0.36 : 0.68,
                    ease: EASE_LUXURY,
                  },
                },
        }}
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden will-change-[transform,opacity]"
      >
        <div
          style={{
            background:
              'radial-gradient(ellipse 92% 84% at 50% 44%, rgba(62,44,34,0.74) 0%, rgba(35,25,19,0.90) 56%, rgba(27,19,15,0.96) 100%)',
          }}
          className="absolute inset-0"
        />
        {/* Split-Curtain Silk Veil Halves — gently part horizontally on exit */}
        <motion.div
          variants={{
            initial: { x: '0%', opacity: 0.72 },
            animate: { x: '0%', opacity: 0.72 },
            exit: (kind: SplashExitKind = 'auto') =>
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.16 } }
                : {
                    x: '-14%',
                    opacity: 0,
                    transition: {
                      duration: kind === 'skip' ? 0.34 : 0.64,
                      ease: EASE_LUXURY,
                    },
                  },
          }}
          style={{
            background:
              'linear-gradient(90deg, rgba(33,24,20,0.88) 0%, rgba(44,31,24,0.52) 78%, transparent 100%)',
          }}
          className="absolute inset-y-0 left-0 w-1/2 will-change-[transform,opacity]"
        />
        <motion.div
          variants={{
            initial: { x: '0%', opacity: 0.72 },
            animate: { x: '0%', opacity: 0.72 },
            exit: (kind: SplashExitKind = 'auto') =>
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.16 } }
                : {
                    x: '14%',
                    opacity: 0,
                    transition: {
                      duration: kind === 'skip' ? 0.34 : 0.64,
                      ease: EASE_LUXURY,
                    },
                  },
          }}
          style={{
            background:
              'linear-gradient(270deg, rgba(33,24,20,0.88) 0%, rgba(44,31,24,0.52) 78%, transparent 100%)',
          }}
          className="absolute inset-y-0 right-0 w-1/2 will-change-[transform,opacity]"
        />
        {/* Moving Light A — Soft Caramel Bronze (#B98D61) */}
        <div
          style={{
            background:
              'radial-gradient(ellipse 68% 50% at 30% 38%, rgba(185,141,97,0.42) 0%, rgba(185,141,97,0.18) 48%, transparent 74%)',
          }}
          className="absolute -inset-12 aflan-aurora-a will-change-transform"
        />
        {/* Moving Light B — Warm Champagne Silk (#DFC8A6) */}
        <div
          style={{
            background:
              'radial-gradient(ellipse 64% 48% at 70% 60%, rgba(223,200,166,0.36) 0%, rgba(185,141,97,0.16) 48%, transparent 74%)',
          }}
          className="absolute -inset-12 aflan-aurora-b will-change-transform"
        />
        {/* Soft Warm Silk Horizon Band */}
        <div
          style={{
            background:
              'linear-gradient(118deg, transparent 18%, rgba(223,200,166,0.14) 46%, rgba(185,141,97,0.16) 54%, transparent 82%)',
          }}
          className="absolute inset-0"
        />
      </motion.div>

      {/* LAYER z-10 — Single Full-Stage Frosted Liquid Glass Outer Curved Box (0 Nested Blurs Inside) */}
      <motion.div
        variants={{
          initial: prefersReducedMotion
            ? { opacity: 1, scale: 1, y: 0 }
            : { opacity: 0, scale: 0.985, y: 0 },
          animate: {
            opacity: 1,
            scale: 1,
            y: 0,
            transition: { duration: 0.52, ease: EASE_LUXURY },
          },
          exit: (kind: SplashExitKind = 'auto') =>
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.16 } }
              : {
                  opacity: 0,
                  y: -30,
                  scale: 1.04,
                  transition: {
                    duration: kind === 'skip' ? 0.38 : 0.72,
                    ease: EASE_LUXURY,
                  },
                },
        }}
        className="glass-intro-stage absolute inset-3 sm:inset-5 md:inset-6 z-10 isolate rounded-[28px] sm:rounded-[38px] md:rounded-[48px] flex flex-col px-4 sm:px-8 md:px-12 py-6 sm:py-8 md:py-9 overflow-hidden will-change-[transform,opacity]"
      >
        {/* Subtle Inner Architectural Frame Hairlines, Coordinate Corner Ticks & Meridians */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <span className="absolute top-0 inset-x-10 h-px bg-linear-to-r from-[#8E6B4B]/20 via-[#DFC8A6]/65 to-[#B98D61]/35" />
          <span className="absolute bottom-0 inset-x-10 h-px bg-linear-to-r from-[#B98D61]/35 via-[#DFC8A6]/55 to-[#8E6B4B]/20" />
          <div className="absolute inset-[6px] sm:inset-[8px] rounded-[22px] sm:rounded-[31px] md:rounded-[40px] border border-[#DFC8A6]/14" />
          <span className="absolute top-5 left-5 sm:top-7 sm:left-7 size-3.5 border-t border-l border-[#DFC8A6]/45" />
          <span className="absolute top-5 right-5 sm:top-7 sm:right-7 size-3.5 border-t border-r border-[#DFC8A6]/45" />
          <span className="absolute bottom-5 left-5 sm:bottom-7 sm:left-7 size-3.5 border-b border-l border-[#DFC8A6]/45" />
          <span className="absolute bottom-5 right-5 sm:bottom-7 sm:right-7 size-3.5 border-b border-r border-[#DFC8A6]/45" />
          <div className="absolute inset-y-6 left-1/2 -translate-x-1/2 w-px bg-champagne/8" />
          <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 h-px bg-champagne/8" />
        </div>

        {/* Inner Content Unit — Dissolves slightly ahead of outer glass lift */}
        <motion.div
          variants={{
            initial: { opacity: 1, y: 0 },
            animate: { opacity: 1, y: 0 },
            exit: (kind: SplashExitKind = 'auto') =>
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.12 } }
                : {
                    opacity: 0,
                    y: -16,
                    transition: {
                      duration: kind === 'skip' ? 0.2 : 0.32,
                      ease: EASE_LUXURY,
                    },
                  },
          }}
          className="relative z-10 w-full flex-1 flex flex-col items-center justify-between will-change-[transform,opacity]"
        >

        {/* Clean Editorial Corner Header (0 blur / 0 nested backdrop-filter) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, ease: EASE_LUXURY }}
          className="relative z-10 w-full max-w-[1320px] flex items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] tracking-[0.24em] uppercase"
        >
          <span className="inline-flex items-center gap-2.5 text-champagne">
            <MonogramMark size={22} className="text-champagne shrink-0" />
            <span>AMDZ</span>
          </span>
          <span className="inline-flex items-center gap-2 text-ivory/85 tabular-nums whitespace-nowrap">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-champagne animate-pulse motion-reduce:animate-none"
            />
            <span>PURWOKERTO · {wibTime} WIB</span>
          </span>
        </motion.div>

        {/* Open Centerpiece — Uncluttered Typography Floating Over Counter-Rotating Compass Rings */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center my-auto px-1 max-w-full">
          <motion.div
            aria-hidden="true"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: EASE_LUXURY }}
            style={
              enableCursorFx
                ? { rotate: compassRotate, x: compassX, y: compassY }
                : undefined
            }
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[280px] sm:size-[420px] md:size-[480px] flex items-center justify-center will-change-transform"
          >
            <svg
              viewBox="0 0 460 460"
              className="w-full h-full overflow-visible"
              aria-hidden="true"
            >
              <g className="aflan-ring-cw origin-center">
                <circle
                  cx="230"
                  cy="230"
                  r="224"
                  stroke="rgba(223,200,166,0.22)"
                  strokeWidth="1"
                  fill="none"
                />
                <line x1="230" y1="0" x2="230" y2="12" stroke="rgba(223,200,166,0.48)" strokeWidth="1" />
                <line x1="230" y1="448" x2="230" y2="460" stroke="rgba(223,200,166,0.48)" strokeWidth="1" />
                <line x1="0" y1="230" x2="12" y2="230" stroke="rgba(223,200,166,0.48)" strokeWidth="1" />
                <line x1="448" y1="230" x2="460" y2="230" stroke="rgba(223,200,166,0.48)" strokeWidth="1" />
                <circle cx="230" cy="6" r="2" fill="rgba(223,200,166,0.58)" />
                <circle cx="230" cy="454" r="2" fill="rgba(223,200,166,0.58)" />
                <circle cx="6" cy="230" r="2" fill="rgba(223,200,166,0.58)" />
                <circle cx="454" cy="230" r="2" fill="rgba(223,200,166,0.58)" />
              </g>
              <g className="aflan-ring-ccw origin-center">
                <circle
                  cx="230"
                  cy="230"
                  r="184"
                  stroke="rgba(185,141,97,0.26)"
                  strokeWidth="1"
                  strokeDasharray="4 7"
                  fill="none"
                />
                <circle cx="100" cy="100" r="1.6" fill="rgba(223,200,166,0.46)" />
                <circle cx="360" cy="100" r="1.6" fill="rgba(223,200,166,0.46)" />
                <circle cx="100" cy="360" r="1.6" fill="rgba(223,200,166,0.46)" />
                <circle cx="360" cy="360" r="1.6" fill="rgba(223,200,166,0.46)" />
              </g>
            </svg>
          </motion.div>

          {/* Engraved AMDZ Monogram Crest */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.48, delay: 0.04, ease: EASE_LUXURY }}
            className="relative z-10 mb-3 sm:mb-4 flex items-center gap-3"
          >
            <span aria-hidden="true" className="w-8 sm:w-10 h-px bg-linear-to-r from-transparent to-champagne/55" />
            <MonogramMark size={34} className="text-champagne/95 drop-shadow-[0_4px_14px_rgba(223,200,166,0.26)]" />
            <span aria-hidden="true" className="w-8 sm:w-10 h-px bg-linear-to-l from-transparent to-champagne/55" />
          </motion.div>

          <h1
            aria-label="Portfolio by AMDZ"
            className="relative z-10 flex flex-col items-center max-w-full"
          >
            <motion.span
              aria-hidden="true"
              initial={
                prefersReducedMotion
                  ? false
                  : { letterSpacing: '0.24em' }
              }
              animate={{ letterSpacing: '0.16em' }}
              transition={{ duration: 0.65, ease: EASE_LUXURY }}
              className="inline-flex items-baseline justify-center py-2 px-1 -my-2 max-w-full"
            >
              {PORTFOLIO_LETTERS.map((char, idx) => (
                <span
                  key={`${char}-${idx}`}
                  className="inline-block overflow-hidden py-1 -my-1"
                >
                  <motion.span
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, y: '115%' }
                    }
                    animate={{ opacity: 1, y: '0%' }}
                    whileHover={
                      enableCursorFx
                        ? {
                            y: -6,
                            rotate: idx % 2 === 0 ? -2.5 : 2.5,
                            scale: 1.04,
                            transition: {
                              type: 'spring',
                              stiffness: 280,
                              damping: 20,
                              mass: 0.48,
                            },
                          }
                        : undefined
                    }
                    transition={{
                      duration: 0.52,
                      delay: 0.06 + idx * 0.028,
                      ease: EASE_LUXURY,
                    }}
                    className={`inline-block font-serif font-bold uppercase text-[clamp(2.1rem,6.4vw,5.4rem)] leading-[1.12] px-[0.02em] aflan-title-shimmer cursor-default will-change-transform ${
                      enableCursorFx
                        ? 'transition-[filter] duration-300 hover:brightness-110 hover:drop-shadow-[0_6px_16px_rgba(223,200,166,0.28)]'
                        : ''
                    }`}
                  >
                    {char}
                  </motion.span>
                </span>
              ))}
            </motion.span>

            <motion.span
              aria-hidden="true"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.44, delay: 0.34, ease: EASE_LUXURY }}
              style={
                enableCursorFx ? { x: subtitleX, y: subtitleY } : undefined
              }
              className="mt-2.5 md:mt-3 inline-block will-change-transform"
            >
              <motion.span
                whileHover={
                  enableCursorFx
                    ? {
                        scale: 1.03,
                        y: -2,
                        transition: {
                          type: 'spring',
                          stiffness: 280,
                          damping: 20,
                        },
                      }
                    : undefined
                }
                className={`inline-block py-1.5 px-3 -my-1.5 font-serif italic font-medium uppercase tracking-[0.14em] text-engraved-champagne text-xl sm:text-3xl md:text-4xl leading-[1.2] select-none cursor-default will-change-transform ${
                  enableCursorFx
                    ? 'transition-[filter] duration-300 hover:drop-shadow-[0_0_16px_rgba(223,200,166,0.42)]'
                    : ''
                }`}
              >
                BY AMDZ
              </motion.span>
            </motion.span>
          </h1>

          {/* Phase 2 Precision Progress Hairline */}
          <div
            aria-hidden="true"
            className="relative z-10 mt-8 sm:mt-9 w-[140px] h-[1.5px] rounded-full bg-champagne/20 overflow-hidden"
          >
            <motion.span
              initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0.24 : 1.42,
                delay: prefersReducedMotion ? 0 : 0.18,
                ease: EASE_LUXURY,
              }}
              className="block h-full w-full origin-left bg-linear-to-r from-brass via-champagne to-ivory will-change-transform"
            />
          </div>
        </div>

        {/* Calm Atelier Micro-Signature & Geographic Coordinates */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.44, delay: 0.28, ease: EASE_LUXURY }}
          className="relative z-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-[10px] tracking-[0.24em] uppercase text-taupe/90"
        >
          <span>AFLAN · DOSSIER</span>
          <span aria-hidden="true" className="text-champagne/35">·</span>
          <span className="text-champagne/80 tabular-nums">PURWOKERTO · 7.42°S 109.23°E</span>
        </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};
