import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  SmoothScrollContext,
  type SmoothScrollOptions,
} from '@/hooks/useSmoothScroll';

interface SmoothScrollProviderProps {
  children: React.ReactNode;
}

/**
 * Native 60-120 FPS Compositor Scroll Provider:
 * - Zero JS wheel/touch hijacking: lets the browser compositor drive native 60-120Hz scroll
 *   in perfect lockstep with Framer Motion `useScroll`.
 * - Preserves atomic reference-counted `pauseScroll` / `resumeScroll` for modals/splash
 *   and exposes consistent `scrollTo` helper for anchor jumps & instant route resets.
 */
export const SmoothScrollProvider: React.FC<SmoothScrollProviderProps> = ({
  children,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const lockCountRef = useRef<number>(0);
  const prevBodyOverflowRef = useRef<string>('');

  useEffect(() => {
    return () => {
      if (lockCountRef.current > 0 && typeof document !== 'undefined') {
        document.body.style.overflow = prevBodyOverflowRef.current;
        lockCountRef.current = 0;
      }
    };
  }, []);

  const pauseScroll = useCallback(() => {
    if (lockCountRef.current === 0 && typeof document !== 'undefined') {
      prevBodyOverflowRef.current = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    lockCountRef.current += 1;
  }, []);

  const resumeScroll = useCallback(() => {
    lockCountRef.current = Math.max(0, lockCountRef.current - 1);
    if (lockCountRef.current === 0 && typeof document !== 'undefined') {
      document.body.style.overflow = prevBodyOverflowRef.current;
    }
  }, []);

  const scrollTo = useCallback(
    (
      target: number | string | HTMLElement,
      options?: SmoothScrollOptions,
    ) => {
      if (typeof window === 'undefined') return;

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

      const finalTop = Math.max(0, resolvedTop + (options?.offset ?? 0));
      const useInstant = Boolean(options?.immediate || prefersReducedMotion);

      window.scrollTo({
        top: finalTop,
        left: 0,
        behavior: useInstant ? 'auto' : 'smooth',
      });
    },
    [prefersReducedMotion],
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
