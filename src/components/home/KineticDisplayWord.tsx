import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';
import { EASE_LUXURY, SPRING_TACTILE } from '@/utils/motion';

interface KineticDisplayWordProps {
  word: string;
  ariaLabel?: string;
  className?: string;
  introReady?: boolean;
}

/**
 * Commanding Editorial Masthead rendered in Playfair Display:
 * - Zero redundant per-letter scroll listeners & zero layout-thrashing `letterSpacing` animation.
 * - Pure GPU `Mask Rise` entrance (`y: 100% -> 0%`) + tactile hover spring per letter on fine-pointer desktop.
 */
export const KineticDisplayWord: React.FC<KineticDisplayWordProps> = ({
  word,
  ariaLabel,
  className = '',
  introReady = true,
}) => {
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const disableMotion = Boolean(prefersReducedMotion);
  const enableInteractiveLetters = canHoverFine && !disableMotion;

  const letters = word.split('');

  return (
    <div className="inline-flex items-center justify-center gap-4 sm:gap-7 max-w-full">
      <motion.span
        aria-hidden="true"
        initial={disableMotion ? { scaleX: 1, opacity: 0.42 } : { scaleX: 0, opacity: 0 }}
        animate={introReady ? { scaleX: 1, opacity: 0.42 } : { scaleX: 0, opacity: 0 }}
        transition={{ duration: 0.62, delay: 0.12, ease: EASE_LUXURY }}
        className="hidden md:block w-12 lg:w-20 h-px origin-right bg-linear-to-r from-transparent via-[#B08960] to-[#DFC8A6] will-change-transform"
      />

      <h1
        aria-label={ariaLabel ?? word}
        className={`font-masthead font-semibold uppercase tracking-[0.055em] text-center select-none text-[clamp(3.65rem,min(11.5vw,12.6vh),8.8rem)] leading-[0.88] ${className}`}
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
              <span key={`${char}-${idx}`} className="inline-block overflow-hidden py-2 -my-2">
                <motion.span
                  initial={{ opacity: 0, y: '100%' }}
                  animate={introReady ? { opacity: 1, y: '0%' } : { opacity: 0, y: '100%' }}
                  whileHover={
                    enableInteractiveLetters
                      ? {
                          y: -6,
                          transition: SPRING_TACTILE,
                        }
                      : undefined
                  }
                  transition={{
                    duration: 0.56,
                    delay: 0.02 + idx * 0.032,
                    ease: EASE_LUXURY,
                  }}
                  className="inline-block cursor-default will-change-transform bg-linear-to-b from-[#DFC8A6] via-[#F6F1E9] to-[#B08960] bg-clip-text text-transparent px-[0.015em]"
                >
                  {char}
                </motion.span>
              </span>
            ),
          )}
        </span>
      </h1>

      <motion.span
        aria-hidden="true"
        initial={disableMotion ? { scaleX: 1, opacity: 0.42 } : { scaleX: 0, opacity: 0 }}
        animate={introReady ? { scaleX: 1, opacity: 0.42 } : { scaleX: 0, opacity: 0 }}
        transition={{ duration: 0.62, delay: 0.12, ease: EASE_LUXURY }}
        className="hidden md:block w-12 lg:w-20 h-px origin-left bg-linear-to-l from-transparent via-[#B08960] to-[#DFC8A6] will-change-transform"
      />
    </div>
  );
};
