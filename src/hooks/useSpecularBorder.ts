import { useCallback, useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface CachedRectEntry {
  rect: DOMRect;
  epoch: number;
}

// Single shared passive scroll/resize tracker across all specular & spotlight cards (0 duplicate listeners)
const SCROLL_SETTLE_MS = 120;
let sharedSubscribers = 0;
let sharedEpoch = 0;
let sharedIsScrolling = false;
let sharedScrollTimer: number | null = null;
const scrollCancelCallbacks = new Set<() => void>();

function onSharedScroll() {
  sharedEpoch += 1;
  if (!sharedIsScrolling) {
    sharedIsScrolling = true;
    scrollCancelCallbacks.forEach((cb) => cb());
  }
  if (sharedScrollTimer !== null) {
    window.clearTimeout(sharedScrollTimer);
  }
  sharedScrollTimer = window.setTimeout(() => {
    sharedScrollTimer = null;
    sharedIsScrolling = false;
  }, SCROLL_SETTLE_MS);
}

function onSharedResize() {
  sharedEpoch += 1;
}

export function subscribeSharedScrollGuard(onScrollStart?: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  if (onScrollStart) {
    scrollCancelCallbacks.add(onScrollStart);
  }
  if (sharedSubscribers === 0) {
    window.addEventListener('scroll', onSharedScroll, { passive: true });
    window.addEventListener('resize', onSharedResize, { passive: true });
  }
  sharedSubscribers += 1;

  return () => {
    if (onScrollStart) {
      scrollCancelCallbacks.delete(onScrollStart);
    }
    sharedSubscribers = Math.max(0, sharedSubscribers - 1);
    if (sharedSubscribers === 0) {
      window.removeEventListener('scroll', onSharedScroll);
      window.removeEventListener('resize', onSharedResize);
      if (sharedScrollTimer !== null) {
        window.clearTimeout(sharedScrollTimer);
        sharedScrollTimer = null;
      }
      sharedIsScrolling = false;
    }
  };
}

export function isScrollActiveNow(): boolean {
  return sharedIsScrolling;
}

export function getSharedLayoutEpoch(): number {
  return sharedEpoch;
}

/**
 * Zero-Reflow, Scroll-Paused, rAF-Throttled Pointer Specular Border Hook (60–144 FPS):
 * - Shares ONE passive `scroll`/`resize` listener globally across all mounted cards.
 * - Automatically pauses `--sx`/`--sy` writes and `getBoundingClientRect` during active scroll (`120ms` settle).
 */
export function useSpecularBorder() {
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const active = canHoverFine && !prefersReducedMotion;

  const cacheRef = useRef<WeakMap<HTMLElement, CachedRectEntry>>(new WeakMap());
  const rafIdRef = useRef<number | null>(null);
  const pendingRef = useRef<{ el: HTMLElement; x: number; y: number } | null>(null);

  const cancelPending = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    pendingRef.current = null;
  }, []);

  useEffect(() => {
    if (!active) return;
    const unsubscribe = subscribeSharedScrollGuard(cancelPending);
    return () => {
      unsubscribe();
      cancelPending();
    };
  }, [active, cancelPending]);

  const onPointerEnter = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!active || isScrollActiveNow()) return;
      const el = e.currentTarget;
      cacheRef.current.set(el, {
        rect: el.getBoundingClientRect(),
        epoch: getSharedLayoutEpoch(),
      });
    },
    [active],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!active || isScrollActiveNow()) return;
      const el = e.currentTarget;
      const epoch = getSharedLayoutEpoch();
      let cached = cacheRef.current.get(el);
      if (!cached || cached.epoch !== epoch) {
        cached = {
          rect: el.getBoundingClientRect(),
          epoch,
        };
        cacheRef.current.set(el, cached);
      }

      pendingRef.current = {
        el,
        x: e.clientX - cached.rect.left,
        y: e.clientY - cached.rect.top,
      };

      if (rafIdRef.current === null) {
        rafIdRef.current = window.requestAnimationFrame(() => {
          rafIdRef.current = null;
          if (isScrollActiveNow()) {
            pendingRef.current = null;
            return;
          }
          const next = pendingRef.current;
          pendingRef.current = null;
          if (!next || !next.el.isConnected) return;
          next.el.style.setProperty('--sx', `${next.x.toFixed(1)}px`);
          next.el.style.setProperty('--sy', `${next.y.toFixed(1)}px`);
        });
      }
    },
    [active],
  );

  return active
    ? { onPointerEnter, onPointerMove, onPointerLeave: cancelPending }
    : {};
}
