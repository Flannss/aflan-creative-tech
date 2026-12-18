import React, { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useMediaQuery } from '@/hooks/useMediaQuery';

const PILL_LETTERS = ['K', 'A', 'R', 'Y', 'A'] as const;
const LIQUID_SPRING = { stiffness: 110, damping: 24, mass: 0.35 } as const;

const DesktopLiquidAperturePortal: React.FC = () => {
  const portalRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: portalRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, LIQUID_SPRING);

  // GPU-only clip-path bloom from sleek vertical capsule to full-bleed Velvet Mocha (`#2A1F1A`)
  const insetY = useTransform(smoothProgress, [0.04, 0.88], [20, 0]);
  const insetX = useTransform(smoothProgress, [0.04, 0.88], [41, 0]);
  const radius = useTransform(smoothProgress, [0.04, 0.88], [999, 0]);
  const apertureClip = useMotionTemplate`inset(${insetY}% ${insetX}% ${insetY}% ${insetX}% round ${radius}px)`;

  // Caramel Bronze capsule hairline gleams while closed and dissolves cleanly as aperture widens
  const rimScaleX = useTransform(smoothProgress, [0.04, 0.82], [1, 4.6]);
  const rimScaleY = useTransform(smoothProgress, [0.04, 0.82], [1, 1.55]);
  const rimOpacity = useTransform(smoothProgress, [0.04, 0.56, 0.82], [0.85, 0.4, 0]);

  // Kinetic typography split
  const karyaY = useTransform(smoothProgress, [0.12, 0.78], [0, -48]);
  const karyaOpacity = useTransform(smoothProgress, [0.08, 0.45, 0.78], [1, 0.92, 0]);
  const leftFlankX = useTransform(smoothProgress, [0.06, 0.72], ['0vw', '-14vw']);
  const rightFlankX = useTransform(smoothProgress, [0.06, 0.72], ['0vw', '14vw']);
  const flankOpacity = useTransform(smoothProgress, [0.06, 0.42, 0.72], [0.85, 0.48, 0]);

  return (
    <div
      ref={portalRef}
      aria-hidden="true"
      className="relative h-[115vh] bg-[#1A120E] select-none -mb-px"
    >
      <div className="sticky top-0 h-[100dvh] flex items-center justify-center bg-[#1A120E] overflow-x-clip">
        {/* Expanding Full-Bleed Velvet Mocha Stage (`#2A1F1A`) */}
        <motion.div
          style={{ clipPath: apertureClip }}
          className="absolute inset-0 bg-[#2A1F1A] will-change-[clip-path]"
        >
          <div
            style={{
              background:
                'radial-gradient(ellipse 56% 52% at 50% 50%, rgba(176,137,96,0.14) 0%, rgba(138,109,75,0.05) 48%, transparent 78%)',
            }}
            className="pointer-events-none absolute inset-0"
          />
        </motion.div>

        {/* Fine Caramel Bronze Capsule Rim Following Aperture Opening */}
        <motion.div
          style={{ scaleX: rimScaleX, scaleY: rimScaleY, opacity: rimOpacity }}
          className="pointer-events-none absolute w-[18vw] h-[60vh] rounded-full border border-[#B08960]/60 shadow-[inset_0_0_24px_rgba(223,200,166,0.1)] will-change-[transform,opacity]"
        />

        {/* Flanking Micro Labels Parting Outward */}
        <motion.span
          style={{ x: leftFlankX, opacity: flankOpacity }}
          className="pointer-events-none absolute right-[calc(50%+12vw)] font-mono text-[11px] tracking-[0.28em] uppercase text-[#C2AA91] tabular-nums will-change-[transform,opacity]"
        >
          01 — 04
        </motion.span>
        <motion.span
          style={{ x: rightFlankX, opacity: flankOpacity }}
          className="pointer-events-none absolute left-[calc(50%+12vw)] font-mono text-[11px] tracking-[0.28em] uppercase text-[#C2AA91] will-change-[transform,opacity]"
        >
          PILIHAN
        </motion.span>

        {/* Centered Vertical `K A R Y A` Label Gliding Gently Upward */}
        <motion.div
          style={{ y: karyaY, opacity: karyaOpacity }}
          className="relative z-10 flex flex-col items-center justify-center gap-2.5 will-change-[transform,opacity]"
        >
          <span className="size-1.5 rounded-full bg-[#DFC8A6]/80" />
          {PILL_LETTERS.map((letter) => (
            <span
              key={letter}
              className="font-mono text-xs tracking-[0.22em] font-medium text-[#DFC8A6] leading-none"
            >
              {letter}
            </span>
          ))}
          <span className="w-px h-6 bg-linear-to-b from-[#DFC8A6]/70 to-transparent mt-1" />
        </motion.div>
      </div>
    </div>
  );
};

/**
 * Liquid Aperture Portal Transition (`Hero` #211814 -> `Selected Works` #2A1F1A):
 * - Desktop (`>=1024px`): Spring-damped `115vh` sticky aperture blooming a Warm Dark Brown
 *   vertical capsule into the full-bleed Velvet Mocha Selected Works stage.
 * - Mobile & Tablet (`<1024px`) / reduced motion: Compact `py-12` pill-to-stage reveal with 0 sticky trap.
 */
export const VerticalPillPortal: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  if (isDesktop && !prefersReducedMotion) {
    return <DesktopLiquidAperturePortal />;
  }

  return (
    <div
      aria-hidden="true"
      className="relative bg-linear-to-b from-[#211814] via-[#1A120E] to-[#2A1F1A] py-12 px-5 flex items-center justify-center overflow-x-clip select-none -mb-px"
    >
      <div className="flex items-center justify-center gap-4 sm:gap-6 w-full max-w-md">
        <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C2AA91] tabular-nums">
          01 — 04
        </span>
        <span className="h-px flex-1 bg-[#453227]" />
        <div className="px-5 py-2.5 rounded-full bg-[#33241C] border border-[#B08960]/55 shadow-[0_12px_28px_rgba(10,6,4,0.34)]">
          <span className="font-mono text-[10px] tracking-[0.34em] uppercase text-[#DFC8A6] pl-[0.34em]">
            KARYA
          </span>
        </div>
        <span className="h-px flex-1 bg-[#453227]" />
        <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C2AA91]">
          PILIHAN
        </span>
      </div>
    </div>
  );
};
