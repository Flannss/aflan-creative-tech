import { useCallback } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

/**
 * Zero-Rerender DOM-Ref Pointer Specular Border Hook (120–160 FPS):
 * Writes `--sx` and `--sy` directly to the card DOM element on desktop fine-pointer hover.
 * Paired with `.specular-card` / `.specular-card-light` in `src/styles/index.css`.
 */
export function useSpecularBorder() {
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const active = canHoverFine && !prefersReducedMotion;

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!active) return;
      const el = e.currentTarget;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--sx', `${(e.clientX - rect.left).toFixed(1)}px`);
      el.style.setProperty('--sy', `${(e.clientY - rect.top).toFixed(1)}px`);
    },
    [active],
  );

  return active ? { onPointerMove } : {};
}
