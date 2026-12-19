import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import Lenis from 'lenis';
import { cancelFrame, frame, useReducedMotion, type FrameData } from 'framer-motion';
import {
  SmoothScrollContext,
  type SmoothScrollOptions,
} from '@/hooks/useSmoothScroll';

interface SmoothScrollProviderProps {
  children: React.ReactNode;
}

/**
 * Refresh-Rate-Independent 60-120 FPS Desktop Lenis Smooth Scroll Provider:
 * - Active strictly on Desktop fine-pointer devices (`(pointer: fine)`), disabled on
 *   touchscreens and `prefers-reduced-motion: reduce`.
 * - Uses time-based exponential easing (`duration: 1.05`) instead of frame-dependent `lerp`
 *   so 60Hz, 90Hz, 120Hz, and 144Hz monitors glide with identical, stutter-free inertia.
 * - Driven strictly inside Framer Motion's unified `frame.update(..., true)` loop.
 */
export const SmoothScrollProvider: React.FC<SmoothScrollProviderProps> = ({
  children,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const lockCountRef = useRef<number>(0);
  const prevBodyOverflowRef = useRef<string>('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const isCoarseTouch = window.matchMedia('(pointer: coarse)').matches;

    if (prefersReducedMotion || !isFinePointer || isCoarseTouch) {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 0.9,
      smoothWheel: true,
      syncTouch: false,
      autoRaf: false,
    });

    lenisRef.current = lenis;
    if (lockCountRef.current > 0) {
      lenis.stop();
    }

    const updateLenis = (data: FrameData) => {
      if (document.hidden) return;
      lenis.raf(data.timestamp);
    };

    frame.update(updateLenis, true);

    const handleVisibility = () => {
      if (document.hidden) {
        cancelFrame(updateLenis);
      } else {
        frame.update(updateLenis, true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      cancelFrame(updateLenis);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReducedMotion]);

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
    lenisRef.current?.stop();
  }, []);

  const resumeScroll = useCallback(() => {
    lockCountRef.current = Math.max(0, lockCountRef.current - 1);
    if (lockCountRef.current === 0) {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = prevBodyOverflowRef.current;
      }
      lenisRef.current?.start();
    }
  }, []);

  const scrollTo = useCallback(
    (
      target: number | string | HTMLElement,
      options?: SmoothScrollOptions,
    ) => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, {
          offset: options?.offset ?? 0,
          immediate: options?.immediate ?? false,
          duration: options?.duration,
          force: options?.immediate ?? false,
        });
        if (options?.immediate && typeof target === 'number' && typeof window !== 'undefined') {
          window.scrollTo({
            top: Math.max(0, target + (options?.offset ?? 0)),
            left: 0,
            behavior: 'auto',
          });
        }
        return;
      }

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
