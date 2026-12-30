import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY } from '@/utils/motion';

/**
 * Architectural Back-to-Top button with live SVG Champagne progress ring.
 * Modest `40x40px` footprint with `.hit-expand-44` tap target, rAF-throttled
 * visibility ref guard (0 extra state checks per scroll tick), and safe thumb-zone spacing.
 */
export const BackToTop: React.FC = () => {
  const { scrollTo } = useSmoothScroll();
  const { scrollYProgress } = useScroll();
  const prefersReducedMotion = useReducedMotion();

  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);

  useEffect(() => {
    let rafId: number | null = null;

    const evaluate = () => {
      rafId = null;
      const next = window.scrollY > 360;
      if (next !== visibleRef.current) {
        visibleRef.current = next;
        setVisible(next);
      }
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(evaluate);
    };

    evaluate();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleClick = () => {
    scrollTo(0, {
      duration: 0.9,
      immediate: Boolean(prefersReducedMotion),
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          key="aflan-back-to-top"
          data-global-chrome="true"
          data-cursor-tone="dark"
          type="button"
          onClick={handleClick}
          aria-label="Kembali ke atas halaman"
          data-cursor="TOP"
          style={{ transformOrigin: 'bottom right' }}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 10, scale: 0.95 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 8, scale: 0.95 }
          }
          whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
          transition={{
            duration: prefersReducedMotion ? 0.12 : 0.2,
            ease: EASE_LUXURY,
          }}
          className="glass-liquid-lens hit-expand-44 group fixed bottom-[calc(5.6rem+env(safe-area-inset-bottom))] right-4 sm:right-5 xl:bottom-5 xl:right-5 z-40 size-10 rounded-full text-champagne flex items-center justify-center hover:text-ivory transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-brass"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 40 40"
            className="pointer-events-none absolute inset-0 size-full -rotate-90"
          >
            <circle
              cx="20"
              cy="20"
              r="18"
              fill="none"
              stroke="rgba(176,137,96,0.26)"
              strokeWidth="1.5"
            />
            <motion.circle
              cx="20"
              cy="20"
              r="18"
              fill="none"
              stroke="#DFC8A6"
              strokeWidth="1.5"
              strokeLinecap="round"
              style={{
                pathLength: scrollYProgress,
              }}
            />
          </svg>
          <ArrowUp
            className="relative z-10 size-3.5 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 motion-reduce:transform-none"
            aria-hidden="true"
          />
        </motion.button>
      )}
    </AnimatePresence>
  );
};
