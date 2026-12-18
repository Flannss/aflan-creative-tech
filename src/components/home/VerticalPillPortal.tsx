import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { useMediaQuery } from '@/hooks/useMediaQuery';

const PILL_LETTERS = ['K', 'A', 'R', 'Y', 'A'] as const;

const DesktopVerticalPillPortal: React.FC = () => {
  const bridgeRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: bridgeRef,
    offset: ['start 88%', 'end 46%'],
  });

  // GPU-only portal expansion (`scaleX`, `scaleY`, `opacity` — zero width/height layout animation)
  const stageScaleX = useTransform(scrollYProgress, [0.18, 0.92], [0.09, 1]);
  const stageScaleY = useTransform(scrollYProgress, [0.18, 0.92], [0.58, 1]);
  const stageOpacity = useTransform(scrollYProgress, [0.08, 0.34, 0.92], [0, 0.96, 1]);

  const pillScale = useTransform(scrollYProgress, [0, 0.45, 0.85], [0.94, 1.06, 1.18]);
  const pillOpacity = useTransform(scrollYProgress, [0, 0.52, 0.82], [1, 1, 0]);
  const pillY = useTransform(scrollYProgress, [0, 0.82], [6, -10]);
  const sideRuleOpacity = useTransform(scrollYProgress, [0, 0.48], [0.65, 0]);

  return (
    <div
      ref={bridgeRef}
      aria-hidden="true"
      className="relative h-[36vh] lg:h-[42vh] min-h-[260px] max-h-[400px] bg-[#F2EAE0] border-t border-[#8A6D4B]/20 flex items-center justify-center overflow-hidden select-none -mb-px"
    >
      {/* Subtle architectural flanking labels that yield as the portal expands */}
      <motion.div
        style={{ opacity: sideRuleOpacity }}
        className="pointer-events-none absolute inset-x-10 top-1/2 -translate-y-1/2 flex items-center justify-between max-w-[1440px] mx-auto"
      >
        <span className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#654B39]">
          ARSIP PILIHAN
        </span>
        <span className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#654B39] tabular-nums">
          01 — 04
        </span>
      </motion.div>

      {/* Expanding Warm Espresso Portal Plate (100% GPU transform/opacity) */}
      <motion.div
        style={{
          scaleX: stageScaleX,
          scaleY: stageScaleY,
          opacity: stageOpacity,
        }}
        className="pointer-events-none absolute inset-0 origin-bottom bg-[#211814] will-change-[transform,opacity]"
      />

      {/* Centered Vertical Architectural Capsule: K A R Y A */}
      <motion.div
        style={{
          scale: pillScale,
          opacity: pillOpacity,
          y: pillY,
        }}
        className="relative z-10 w-[56px] py-5 rounded-full bg-[#33241C] border border-[#B08960]/60 shadow-[0_22px_50px_rgba(33,24,20,0.28)] flex flex-col items-center justify-center gap-1.5 will-change-[transform,opacity]"
      >
        <span className="size-1 rounded-full bg-[#DFC8A6]/80 mb-0.5" />
        {PILL_LETTERS.map((letter) => (
          <span
            key={letter}
            className="font-mono text-[11px] leading-none font-medium text-[#DFC8A6]"
          >
            {letter}
          </span>
        ))}
        <span className="w-px h-3.5 bg-linear-to-b from-[#DFC8A6]/75 to-transparent mt-0.5" />
      </motion.div>
    </div>
  );
};

/**
 * Vertical Pill Portal Transition (`HomePage` Hero -> Selected Works):
 * - Desktop (`>=768px`): Compact scroll-linked bridge (`h-[36vh] lg:h-[42vh]`) expanding
 *   a centered vertical `K A R Y A` capsule into the full-width Warm Espresso stage.
 * - Mobile (`<768px`) / reduced motion: Lightweight compact bridge with zero scroll listeners.
 */
export const VerticalPillPortal: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const isTabletOrDesktop = useMediaQuery('(min-width: 768px)');

  if (!isTabletOrDesktop || prefersReducedMotion) {
    return (
      <div
        aria-hidden="true"
        className="relative bg-[#F2EAE0] border-t border-[#8A6D4B]/20 pt-10 pb-8 px-5 flex flex-col items-center justify-center overflow-x-clip -mb-px"
      >
        <div className="flex items-center gap-4 w-full max-w-xs justify-center">
          <span className="h-px flex-1 bg-[#8A6D4B]/30" />
          <div className="px-5 py-2 rounded-full bg-[#33241C] border border-[#B08960]/55 shadow-[0_12px_28px_rgba(33,24,20,0.18)]">
            <span className="font-mono text-[10px] tracking-[0.34em] text-[#DFC8A6] uppercase pl-[0.34em]">
              KARYA
            </span>
          </div>
          <span className="h-px flex-1 bg-[#8A6D4B]/30" />
        </div>
        <span className="mt-4 w-px h-6 bg-linear-to-b from-[#8A6D4B]/55 to-[#211814]" />
        <div className="absolute inset-x-0 bottom-0 h-3 bg-linear-to-b from-transparent to-[#211814]" />
      </div>
    );
  }

  return <DesktopVerticalPillPortal />;
};
