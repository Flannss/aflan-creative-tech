import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { EASE_LUXURY } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface MarkerHighlightProps {
  children: React.ReactNode;
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Editorial Marker Highlight (`scaleX: 0 -> 1` GPU-only behind 1 key phrase):
 * Soft warm Caramel/Champagne wash sweeping cleanly once when scrolled into view.
 */
export const MarkerHighlight: React.FC<MarkerHighlightProps> = ({
  children,
  tone = 'light',
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <span className={`relative inline-block px-1 -mx-0.5 ${className}`}>
      <motion.span
        aria-hidden="true"
        initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.52, delay: 0.08, ease: EASE_LUXURY }}
        className={`pointer-events-none absolute inset-x-0 bottom-[0.06em] h-[0.42em] origin-left rounded-[3px] will-change-transform ${
          tone === 'light'
            ? 'bg-linear-to-r from-[#DFC8A6]/75 via-[#C5A27B]/55 to-[#DFC8A6]/65'
            : 'bg-linear-to-r from-[#8A6D4B]/55 via-[#B08960]/42 to-[#8A6D4B]/35'
        }`}
      />
      <span className="relative z-10">{children}</span>
    </span>
  );
};

interface CountUpNumberProps {
  value: number;
  durationMs?: number;
  className?: string;
  suffix?: string;
}

/**
 * Verified-Figure Count-Up (`useInView` once, smooth rAF cubic ease-out, zero React re-renders):
 * Strictly reserved for real verified figures (e.g., 1.950 QA components, 769 passed).
 */
export const CountUpNumber: React.FC<CountUpNumberProps> = ({
  value,
  durationMs = 950,
  className = '',
  suffix = '',
}) => {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(spanRef, { once: true, amount: 'some' });
  const prefersReducedMotion = useReducedMotion();
  const hasRunRef = useRef(false);

  useEffect(() => {
    const el = spanRef.current;
    if (!el || !isInView || hasRunRef.current) return;
    hasRunRef.current = true;

    const formatter = new Intl.NumberFormat('id-ID');
    if (prefersReducedMotion) {
      el.textContent = `${formatter.format(value)}${suffix}`;
      return;
    }

    const startAt = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startAt) / durationMs);
      const eased = 1 - (1 - progress) ** 3;
      const current = Math.round(eased * value);
      el.textContent = `${formatter.format(current)}${suffix}`;
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [durationMs, isInView, prefersReducedMotion, suffix, value]);

  const initialLabel = `${new Intl.NumberFormat('id-ID').format(value)}${suffix}`;

  return (
    <span ref={spanRef} className={`tabular-nums ${className}`}>
      {initialLabel}
    </span>
  );
};

interface TrackingLinkProps {
  to: string;
  children: React.ReactNode;
  className?: string;
  cursorLabel?: string;
}

/**
 * Subtle Editorial Tracking-Expand Link:
 * Gently breathes letter-spacing on pointer hover while prefetching route chunk.
 */
export const TrackingLink: React.FC<TrackingLinkProps> = ({
  to,
  children,
  className = '',
  cursorLabel,
}) => (
  <Link
    to={to}
    data-cursor-label={cursorLabel}
    onMouseEnter={() => prefetchRoute(to)}
    onFocus={() => prefetchRoute(to)}
    onTouchStart={() => prefetchRoute(to)}
    className={`transition-[letter-spacing,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:tracking-[0.04em] ${className}`}
  >
    {children}
  </Link>
);
