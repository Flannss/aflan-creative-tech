import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';

/**
 * Seamless Dark Editorial Bridge (`Hero` #211814 -> `Selected Works` #2A1F1A):
 * - Zero color clash and zero dead scroll space (`py-10 sm:py-14`).
 * - Combines a scroll-drawn 1px Champagne hairline (`scaleX: 0 -> 1`) with a calm,
 *   low-contrast scroll-scrubbed `Sideways Text` ribbon on pure GPU `transform`.
 */
export const VerticalPillPortal: React.FC = () => {
  const bridgeRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const disableMotion = Boolean(prefersReducedMotion);

  const { scrollYProgress } = useScroll({
    target: bridgeRef,
    offset: ['start 92%', 'end 18%'],
  });

  const hairlineScaleX = useTransform(
    scrollYProgress,
    [0, 0.55],
    disableMotion ? [1, 1] : [0, 1],
  );
  const ribbonX = useTransform(
    scrollYProgress,
    [0, 1],
    disableMotion ? ['0%', '0%'] : ['4%', '-8%'],
  );

  return (
    <div
      ref={bridgeRef}
      aria-hidden="true"
      className="relative bg-linear-to-b from-[#211814] via-[#251B16] to-[#2A1F1A] py-10 sm:py-14 overflow-x-clip select-none"
    >
      {/* Scroll-Drawn 1px Champagne Hairline */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-7 md:px-10 lg:px-12 mb-6 sm:mb-7">
        <div className="h-px w-full bg-[#453227]/65 overflow-hidden">
          <motion.div
            style={{ scaleX: hairlineScaleX }}
            className="h-full w-full origin-left bg-linear-to-r from-[#8A6D4B] via-[#DFC8A6]/80 to-[#8A6D4B]/40 will-change-transform"
          />
        </div>
      </div>

      {/* Ultra-Subtle Scroll-Scrubbed Sideways Text Editorial Ribbon (120 FPS GPU) */}
      <div className="overflow-hidden">
        <motion.p
          style={{ x: ribbonX }}
          className="whitespace-nowrap font-serif italic font-light text-2xl sm:text-3xl md:text-[2.15rem] tracking-[0.12em] uppercase text-[#DFC8A6]/[0.18] will-change-transform"
        >
          KARYA PILIHAN · FRONTEND · UI/UX · SOFTWARE QA &nbsp;—&nbsp; KARYA PILIHAN · FRONTEND · UI/UX · SOFTWARE QA &nbsp;—&nbsp; KARYA PILIHAN · FRONTEND · UI/UX · SOFTWARE QA
        </motion.p>
      </div>
    </div>
  );
};
