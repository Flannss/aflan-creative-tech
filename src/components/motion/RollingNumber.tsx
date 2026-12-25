import React, { useMemo, useRef } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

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
  const delayMs = Math.min(index * 28, 112);

  return (
    <span
      aria-hidden="true"
      className="relative inline-block h-[1.08em] w-[0.64em] overflow-hidden align-baseline"
    >
      <span
        style={
          {
            '--digit': targetDigit,
            transform: 'translate3d(0, calc(var(--digit, 0) * -10%), 0)',
            transitionDelay: `${delayMs}ms`,
          } as React.CSSProperties
        }
        className="flex flex-col items-center transition-transform duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        {DIGITS.map((d) => (
          <span
            key={d}
            className="flex h-[1.08em] items-center justify-center leading-none"
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
};

/**
 * Zero-Runtime Pure-CSS GPU Odometer Rolling Digit Display:
 * - Zero per-digit Framer Motion runtime nodes (uses pure CSS `translate3d` with `--digit`).
 * - Screen-reader safe via `sr-only` formatted string + `aria-hidden` digit strips.
 * - Renders static tabular text immediately when `prefers-reduced-motion: reduce` is active.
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
