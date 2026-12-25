import React, { useMemo, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { EASE_LUXURY } from '@/utils/motion';

interface RollingNumberProps {
  value: number | string;
  rollOnView?: boolean;
  className?: string;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

interface DigitRollerProps {
  digit: number;
  active: boolean;
  index: number;
}

const DigitRoller: React.FC<DigitRollerProps> = ({ digit, active, index }) => {
  const targetDigit = active ? digit : 0;

  return (
    <span
      aria-hidden="true"
      className="relative inline-block h-[1.08em] w-[0.64em] overflow-hidden align-baseline"
    >
      <motion.span
        initial={false}
        animate={{ y: `${-targetDigit * 10}%` }}
        transition={{
          duration: 0.48,
          delay: Math.min(index * 0.035, 0.14),
          ease: EASE_LUXURY,
        }}
        className="flex flex-col items-center will-change-transform"
      >
        {DIGITS.map((d) => (
          <span
            key={d}
            className="flex h-[1.08em] items-center justify-center leading-none"
          >
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
};

/**
 * Lightweight zero-dependency GPU Odometer Rolling Digit display:
 * - Animates only compositor `transform` (`translateY`) inside masked `1.08em` slots.
 * - Keeps screen readers clean via `sr-only` formatted string + `aria-hidden` digit strips.
 * - Falls back instantaneously to static tabular text under `prefers-reduced-motion`.
 */
export const RollingNumber: React.FC<RollingNumberProps> = ({
  value,
  rollOnView = false,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(containerRef, { once: true, amount: 0.25 });

  const formatted = useMemo(() => String(value), [value]);
  const chars = useMemo(() => formatted.split(''), [formatted]);

  if (prefersReducedMotion) {
    return <span className={`tabular-nums ${className}`}>{formatted}</span>;
  }

  const isActive = rollOnView ? inView : true;

  return (
    <span
      ref={containerRef}
      className={`inline-flex items-baseline tabular-nums ${className}`}
    >
      <span className="sr-only">{formatted}</span>
      {chars.map((char, idx) => {
        const rightAlignedKey = `slot-${chars.length - 1 - idx}`;
        if (char >= '0' && char <= '9') {
          return (
            <DigitRoller
              key={rightAlignedKey}
              digit={Number(char)}
              active={isActive}
              index={idx}
            />
          );
        }
        return (
          <span key={`${rightAlignedKey}-${char}`} aria-hidden="true" className="leading-none">
            {char}
          </span>
        );
      })}
    </span>
  );
};
