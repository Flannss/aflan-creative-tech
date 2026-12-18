import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';
import { EASE_LUXURY } from '@/utils/motion';

interface KineticDisplayWordProps {
  word: string;
  ariaLabel?: string;
  className?: string;
  introReady?: boolean;
}

/**
 * Commanding Editorial Masthead rendered in Playfair Display:
 * - Enlarged scale (`clamp(3.65rem, min(11.5vw, 12.6vh), 8.8rem)`) with Champagne -> Ivory -> Caramel satin gradient.
 * - Subtle entrance letter-tracking breath + delicate flanking hairline ticks on desktop without clutter.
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
        <span
          aria-hidden="true"
          className="inline-flex items-baseline justify-center overflow-hidden py-2 -my-2"
        >
          {letters.map((char, idx) =>
            disableMotion ? (
              <span
                key={`${char}-${idx}`}
                className="inline-block bg-linear-to-b from-[#DFC8A6] via-[#F6F1E9] to-[#B08960] bg-clip-text text-transparent px-[0.015em]"
              >
                {char}
              </span>
            ) : (
              <motion.span
                key={`${char}-${idx}`}
                initial={{ opacity: 0, y: '100%' }}
                animate={
                  introReady ? { opacity: 1, y: '0%' } : { opacity: 0, y: '100%' }
                }
                whileHover={
                  enableInteractiveLetters
                    ? {
                        y: -5,
                        transition: {
                          type: 'spring',
                          stiffness: 320,
                          damping: 22,
                          mass: 0.45,
                        },
                      }
                    : undefined
                }
                transition={{
                  duration: 0.54,
                  delay: 0.02 + idx * 0.032,
                  ease: EASE_LUXURY,
                }}
                className={`inline-block cursor-default will-change-transform bg-linear-to-b from-[#DFC8A6] via-[#F6F1E9] to-[#B08960] bg-clip-text text-transparent px-[0.015em] ${
                  enableInteractiveLetters
                    ? 'transition-[filter] duration-300 hover:brightness-115'
                    : ''
                }`}
              >
                {char}
              </motion.span>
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
