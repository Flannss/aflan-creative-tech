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
 * Monumental Editorial Masthead rendered in Playfair Display (`500/600`):
 * - Rises cleanly through an `overflow-hidden` baseline mask (`y: 100% -> 0%`)
 *   synchronised with Phase C Hero settle, then rests quietly in crisp editorial stasis.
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
    <h1
      aria-label={ariaLabel ?? word}
      className={`font-masthead font-semibold uppercase text-center select-none text-[clamp(2.85rem,min(9.6vw,10.2vh),7.4rem)] leading-[0.94] tracking-[0.04em] sm:tracking-[0.06em] ${className}`}
    >
      <span
        aria-hidden="true"
        className="inline-flex items-baseline justify-center overflow-hidden py-2 -my-2"
      >
        {letters.map((char, idx) =>
          disableMotion ? (
            <span
              key={`${char}-${idx}`}
              className="inline-block bg-linear-to-b from-[#F4EEE4] via-[#DFC9A8] to-[#B0875E] bg-clip-text text-transparent px-[0.015em]"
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
              className={`inline-block cursor-default will-change-transform bg-linear-to-b from-[#F4EEE4] via-[#DFC9A8] to-[#B0875E] bg-clip-text text-transparent px-[0.015em] ${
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
    </h1>
  );
};
