import { useCallback, useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface CachedRectEntry {
  rect: DOMRect;
  epoch: number;
}

/**
 * Zero-Reflow, rAF-Throttled Pointer Specular Border Hook (60–144 FPS):
 * - Caches each element's DOMRect on `pointerenter` and invalidates via a lightweight
 *   passive `scroll`/`resize` epoch counter (0 synchronous layout reflows during pointermove).
 * - Batches `--sx` / `--sy` writes strictly to 1 DOM write per animation frame via `rAF`,
 *   and auto-cancels pending `rAF` on `pointerleave` or unmount.
 */
export function useSpecularBorder() {
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const active = canHoverFine && !prefersReducedMotion;

  const cacheRef = useRef<WeakMap<HTMLElement, CachedRectEntry>>(new WeakMap());
  const layoutEpochRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);
  const pendingRef = useRef<{ el: HTMLElement; x: number; y: number } | null>(null);

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;

    const bumpEpoch = () => {
      layoutEpochRef.current += 1;
    };

    window.addEventListener('scroll', bumpEpoch, { passive: true });
    window.addEventListener('resize', bumpEpoch, { passive: true });

    return () => {
      window.removeEventListener('scroll', bumpEpoch);
      window.removeEventListener('resize', bumpEpoch);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      pendingRef.current = null;
    };
  }, [active]);

  const onPointerEnter = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!active) return;
      const el = e.currentTarget;
      cacheRef.current.set(el, {
        rect: el.getBoundingClientRect(),
        epoch: layoutEpochRef.current,
      });
    },
    [active],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!active) return;
      const el = e.currentTarget;
      let cached = cacheRef.current.get(el);
      if (!cached || cached.epoch !== layoutEpochRef.current) {
        cached = {
          rect: el.getBoundingClientRect(),
          epoch: layoutEpochRef.current,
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

  const onPointerLeave = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    pendingRef.current = null;
  }, []);

  return active ? { onPointerEnter, onPointerMove, onPointerLeave } : {};
}
