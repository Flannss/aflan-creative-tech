import React from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useCanHoverFine, useMediaQuery } from '@/hooks/useMediaQuery';
import { EASE_LUXURY } from '@/utils/motion';

interface KineticDisplayWordProps {
  word: string;
  ariaLabel?: string;
  className?: string;
  introReady?: boolean;
  scrollProgress?: MotionValue<number>;
}

// Independent staggered vertical parallax depths per letter (`A · F · L · A · N`)
const LETTER_PARALLAX_DEPTHS = [-10, -22, -6, -26, -14] as const;

interface ParallaxLetterProps {
  char: string;
  index: number;
  introReady: boolean;
  enableHover: boolean;
  enableParallax: boolean;
  smoothScroll: MotionValue<number>;
}

const ParallaxLetter: React.FC<ParallaxLetterProps> = ({
  char,
  index,
  introReady,
  enableHover,
  enableParallax,
  smoothScroll,
}) => {
  const depth = LETTER_PARALLAX_DEPTHS[index % LETTER_PARALLAX_DEPTHS.length];
  const letterY = useTransform(
    smoothScroll,
    [0, 1],
    enableParallax ? [0, depth] : [0, 0],
  );

  return (
    <motion.span
      style={{ y: letterY }}
      className="inline-block will-change-transform"
    >
      <span className="inline-block overflow-hidden py-2 -my-2">
        <motion.span
          initial={{ opacity: 0, y: '100%' }}
          animate={introReady ? { opacity: 1, y: '0%' } : { opacity: 0, y: '100%' }}
          whileHover={
            enableHover
              ? {
                  y: -6,
                  transition: {
                    type: 'spring',
                    stiffness: 320,
                    damping: 20,
                    mass: 0.4,
                  },
                }
              : undefined
          }
          transition={{
            duration: 0.54,
            delay: 0.02 + index * 0.032,
            ease: EASE_LUXURY,
          }}
          className={`inline-block cursor-default will-change-transform bg-linear-to-b from-[#DFC8A6] via-[#F6F1E9] to-[#B08960] bg-clip-text text-transparent px-[0.015em] ${
            enableHover ? 'transition-[filter] duration-300 hover:brightness-115' : ''
          }`}
        >
          {char}
        </motion.span>
      </span>
    </motion.span>
  );
};

/**
 * Commanding Editorial Masthead rendered in Playfair Display:
 * - True independent per-letter scroll-linked vertical parallax (`A · F · L · A · N`) smoothed
 *   via `useSpring` on GPU `y`, plus subtle magnetic hover lift per letter on fine-pointer desktop.
 */
export const KineticDisplayWord: React.FC<KineticDisplayWordProps> = ({
  word,
  ariaLabel,
  className = '',
  introReady = true,
  scrollProgress,
}) => {
  const canHoverFine = useCanHoverFine();
  const isTabletOrDesktop = useMediaQuery('(min-width: 768px)');
  const prefersReducedMotion = useReducedMotion();
  const disableMotion = Boolean(prefersReducedMotion);
  const enableInteractiveLetters = canHoverFine && !disableMotion;
  const enableParallax = isTabletOrDesktop && !disableMotion && Boolean(scrollProgress);

  const fallbackProgress = useMotionValue(0);
  const smoothScroll = useSpring(scrollProgress ?? fallbackProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.35,
  });

  const letters = word.split('');

  return (
    <div className="inline-flex items-center justify-center gap-4 sm:gap-7 max-w-full">
      <motion.span
        aria-hidden="true"
        initial={disableMotion ? { scaleX: 1, opacity: 0.4 } : { scaleX: 0, opacity: 0 }}
        animate={introReady ? { scaleX: 1, opacity: 0.42 } : { scaleX: 0, opacity: 0 }}
        transition={{ duration: 0.65, delay: 0.14, ease: EASE_LUXURY }}
        className="hidden md:block w-12 lg:w-20 h-px origin-right bg-linear-to-r from-transparent via-[#B08960] to-[#DFC8A6] will-change-transform"
      />

      <motion.h1
        aria-label={ariaLabel ?? word}
        initial={disableMotion ? false : { letterSpacing: '0.11em' }}
        animate={introReady ? { letterSpacing: '0.055em' } : { letterSpacing: '0.11em' }}
        transition={{ duration: 0.78, ease: EASE_LUXURY }}
        className={`font-masthead font-semibold uppercase text-center select-none text-[clamp(3.65rem,min(11.5vw,12.6vh),8.8rem)] leading-[0.88] ${className}`}
      >
        <span aria-hidden="true" className="inline-flex items-baseline justify-center">
          {letters.map((char, idx) =>
            disableMotion ? (
              <span
                key={`${char}-${idx}`}
                className="inline-block bg-linear-to-b from-[#DFC8A6] via-[#F6F1E9] to-[#B08960] bg-clip-text text-transparent px-[0.015em]"
              >
                {char}
              </span>
            ) : (
              <ParallaxLetter
                key={`${char}-${idx}`}
                char={char}
                index={idx}
                introReady={introReady}
                enableHover={enableInteractiveLetters}
                enableParallax={enableParallax}
                smoothScroll={smoothScroll}
              />
            ),
          )}
        </span>
      </motion.h1>

      <motion.span
        aria-hidden="true"
        initial={disableMotion ? { scaleX: 1, opacity: 0.4 } : { scaleX: 0, opacity: 0 }}
        animate={introReady ? { scaleX: 1, opacity: 0.42 } : { scaleX: 0, opacity: 0 }}
        transition={{ duration: 0.65, delay: 0.14, ease: EASE_LUXURY }}
        className="hidden md:block w-12 lg:w-20 h-px origin-left bg-linear-to-l from-transparent via-[#B08960] to-[#DFC8A6] will-change-transform"
      />
    </div>
  );
};
