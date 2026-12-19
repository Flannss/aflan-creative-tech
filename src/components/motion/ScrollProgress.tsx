import React from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';

/**
 * Global Reading Filament synchronized cleanly with Lenis scroll across every route.
 * Fixed top 1.5px Caramel Bronze -> Champagne progress line (GPU scaleX only).
 */
export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const prefersReducedMotion = useReducedMotion();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 190,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      data-global-chrome="true"
      style={{ scaleX: prefersReducedMotion ? scrollYProgress : scaleX }}
      className="fixed top-0 left-0 right-0 h-[1.5px] bg-linear-to-r from-[#B98D61] via-[#DFC8A6] to-[#DFC8A6] shadow-[0_0_8px_rgba(223,200,166,0.45)] origin-left z-[60] pointer-events-none will-change-transform"
    />
  );
};
