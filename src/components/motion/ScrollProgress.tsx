import React from 'react';
import { motion, useScroll } from 'framer-motion';

/**
 * Global Reading Filament synchronized frame-for-frame with Lenis scroll across every route.
 * Fixed top 1.5px Caramel Bronze -> Champagne progress line (GPU scaleX only, 0 double-smoothing).
 */
export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();

  return (
    <motion.div
      aria-hidden="true"
      data-global-chrome="true"
      style={{ scaleX: scrollYProgress }}
      className="fixed top-0 left-0 right-0 h-[1.5px] bg-linear-to-r from-[#B98D61] via-[#DFC8A6] to-[#DFC8A6] shadow-[0_0_8px_rgba(223,200,166,0.45)] origin-left z-[60] pointer-events-none will-change-transform"
    />
  );
};
