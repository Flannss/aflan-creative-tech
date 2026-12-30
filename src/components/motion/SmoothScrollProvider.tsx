import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  SmoothScrollContext,
  type SmoothScrollOptions,
} from '@/hooks/useSmoothScroll';

interface SmoothScrollProviderProps {
  children: React.ReactNode;
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) * (1 - t) * (1 - t);
}

/**
 * 60–120 FPS Native-Compositor Scroll Provider (Zero Wheel Hijacking / Zero "Dag-Dig"):
 * - Delegates all user wheel and touch scrolling 100% to the browser's dedicated GPU compositor
 *   thread, eliminating frame-rate-dependent lerp mismatches across 60Hz/120Hz/144Hz monitors
 *   and preventing JS-main-thread vs Framer Motion `useScroll` desync.
 * - Provides ref-counted `pauseScroll()` / `resumeScroll()` with scrollbar-width compensation
 *   so modals never cause horizontal layout shift.
 * - Provides a single-rAF cubic ease-out programmatic `scrollTo()` that cancels immediately on
 *   any user wheel/touch/key interaction.
 */
export const SmoothScrollProvider: React.FC<SmoothScrollProviderProps> = ({
  children,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const lockCountRef = useRef<number>(0);
  const prevBodyOverflowRef = useRef<string>('');
  const prevBodyPaddingRightRef = useRef<string>('');
  const scrollAnimRafRef = useRef<number | null>(null);
  const cancelScrollAnimRef = useRef<(() => void) | null>(null);

  const stopProgrammaticScroll = useCallback(() => {
    if (scrollAnimRafRef.current !== null) {
      window.cancelAnimationFrame(scrollAnimRafRef.current);
      scrollAnimRafRef.current = null;
    }
    if (cancelScrollAnimRef.current) {
      cancelScrollAnimRef.current();
      cancelScrollAnimRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopProgrammaticScroll();
      if (lockCountRef.current > 0 && typeof document !== 'undefined') {
        document.body.style.overflow = prevBodyOverflowRef.current;
        document.body.style.paddingRight = prevBodyPaddingRightRef.current;
        lockCountRef.current = 0;
      }
    };
  }, [stopProgrammaticScroll]);

  const pauseScroll = useCallback(() => {
    stopProgrammaticScroll();
    if (lockCountRef.current === 0 && typeof document !== 'undefined') {
      prevBodyOverflowRef.current = document.body.style.overflow;
      prevBodyPaddingRightRef.current = document.body.style.paddingRight;
      const scrollbarWidth =
        typeof window !== 'undefined'
          ? Math.max(0, window.innerWidth - document.documentElement.clientWidth)
          : 0;
      if (scrollbarWidth > 0) {
        const computedPr = Number.parseFloat(
          window.getComputedStyle(document.body).paddingRight || '0',
        );
        document.body.style.paddingRight = `${computedPr + scrollbarWidth}px`;
      }
      document.body.style.overflow = 'hidden';
    }
    lockCountRef.current += 1;
  }, [stopProgrammaticScroll]);

  const resumeScroll = useCallback(() => {
    lockCountRef.current = Math.max(0, lockCountRef.current - 1);
    if (lockCountRef.current === 0 && typeof document !== 'undefined') {
      document.body.style.overflow = prevBodyOverflowRef.current || '';
      document.body.style.paddingRight = prevBodyPaddingRightRef.current || '';
    }
  }, []);

  const scrollTo = useCallback(
    (
      target: number | string | HTMLElement,
      options?: SmoothScrollOptions,
    ) => {
      if (typeof window === 'undefined') return;
      stopProgrammaticScroll();

      let resolvedTop = 0;
      if (typeof target === 'number') {
        resolvedTop = target;
      } else if (typeof target === 'string') {
        const el = document.querySelector<HTMLElement>(target);
        if (el) {
          resolvedTop = el.getBoundingClientRect().top + window.scrollY;
        }
      } else {
        resolvedTop = target.getBoundingClientRect().top + window.scrollY;
      }

      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const finalTop = Math.max(
        0,
        Math.min(maxScroll, resolvedTop + (options?.offset ?? 0)),
      );
      const useInstant = Boolean(options?.immediate || prefersReducedMotion);

      if (useInstant || Math.abs(finalTop - window.scrollY) < 2) {
        window.scrollTo({ top: finalTop, left: 0, behavior: 'auto' });
        return;
      }

      const startY = window.scrollY;
      const distance = finalTop - startY;
      const durationMs = Math.max(
        220,
        Math.min(900, Math.round((options?.duration ?? 0.55) * 1000)),
      );
      const startTime = performance.now();

      const interrupt = () => stopProgrammaticScroll();
      const onKeyInterrupt = (e: KeyboardEvent) => {
        if (
          e.key === 'ArrowUp' ||
          e.key === 'ArrowDown' ||
          e.key === 'PageUp' ||
          e.key === 'PageDown' ||
          e.key === 'Home' ||
          e.key === 'End' ||
          e.key === ' '
        ) {
          stopProgrammaticScroll();
        }
      };

      window.addEventListener('wheel', interrupt, { passive: true });
      window.addEventListener('touchstart', interrupt, { passive: true });
      window.addEventListener('pointerdown', interrupt, { passive: true });
      window.addEventListener('keydown', onKeyInterrupt);

      cancelScrollAnimRef.current = () => {
        window.removeEventListener('wheel', interrupt);
        window.removeEventListener('touchstart', interrupt);
        window.removeEventListener('pointerdown', interrupt);
        window.removeEventListener('keydown', onKeyInterrupt);
      };

      const tick = (now: number) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        const eased = easeOutCubic(progress);
        window.scrollTo({
          top: startY + distance * eased,
          left: 0,
          behavior: 'auto',
        });
        if (progress < 1) {
          scrollAnimRafRef.current = window.requestAnimationFrame(tick);
        } else {
          stopProgrammaticScroll();
        }
      };

      scrollAnimRafRef.current = window.requestAnimationFrame(tick);
    },
    [prefersReducedMotion, stopProgrammaticScroll],
  );

  const value = useMemo(
    () => ({
      scrollTo,
      pauseScroll,
      resumeScroll,
    }),
    [scrollTo, pauseScroll, resumeScroll],
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
};
