import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

const CURSOR_LABEL_MAP: Record<string, string> = {
  view: 'VIEW',
  open: 'OPEN ↗',
  zoom: 'ZOOM',
  copy: 'COPY',
};

function resolveCursorLabel(rawValue: string): string {
  const trimmed = rawValue.trim();
  if (!trimmed) return '';
  return CURSOR_LABEL_MAP[trimmed.toLowerCase()] ?? trimmed.toUpperCase();
}

/**
 * Contextual Warm Luxury Editorial Pointer Layer (Fine-Pointer Desktop Only):
 * - Preserves the native OS cursor (`cursor: none` is never forced) so pointer precision remains 100%.
 * - Uses Framer Motion `useMotionValue` + `useSpring` for 60fps updates with zero React re-renders.
 * - Expands gently into a micro monospace Champagne badge when hovering elements annotated with
 *   `data-cursor="view" | "open" | "zoom" | "copy"` (or `data-cursor-label`).
 * - Disabled automatically on touch devices (`pointer: coarse`) and `prefers-reduced-motion`.
 */
export const CustomCursor: React.FC = () => {
  const { pathname } = useLocation();
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const enabled = canHoverFine && !prefersReducedMotion;

  const rawX = useMotionValue(-160);
  const rawY = useMotionValue(-160);
  const springCfg = { stiffness: 420, damping: 32, mass: 0.42 };
  const smoothX = useSpring(rawX, springCfg);
  const smoothY = useSpring(rawY, springCfg);

  const auraRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (auraRef.current) auraRef.current.style.opacity = '0';
    if (pillRef.current) pillRef.current.style.opacity = '0';
  }, [pathname]);

  useEffect(() => {
    if (!enabled) return;

    let isVisible = false;
    let currentLabel = '';
    let isPressed = false;

    const aura = auraRef.current;
    const pill = pillRef.current;
    const labelEl = labelRef.current;

    const syncVisualState = () => {
      if (aura) {
        aura.style.opacity = isVisible && !currentLabel ? (isPressed ? '0.75' : '0.42') : '0';
        aura.style.transform = `translate(-50%, -50%) scale(${isPressed ? 0.8 : 1})`;
      }
      if (pill && labelEl) {
        if (isVisible && currentLabel) {
          labelEl.textContent = currentLabel;
          pill.style.opacity = '1';
          pill.style.transform = `translate(16px, 18px) scale(${isPressed ? 0.94 : 1})`;
        } else {
          pill.style.opacity = '0';
          pill.style.transform = 'translate(16px, 18px) scale(0.9)';
        }
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        return;
      }

      const wasHidden = !isVisible;
      isVisible = true;
      if (wasHidden) {
        rawX.jump(e.clientX);
        rawY.jump(e.clientY);
        smoothX.jump(e.clientX);
        smoothY.jump(e.clientY);
      } else {
        rawX.set(e.clientX);
        rawY.set(e.clientY);
      }

      const target = e.target as HTMLElement | null;
      const isInputTarget = Boolean(
        target?.closest('input, textarea, select, [contenteditable="true"]'),
      );

      if (isInputTarget) {
        isVisible = false;
        currentLabel = '';
        syncVisualState();
        return;
      }

      const labeledEl = target?.closest<HTMLElement>('[data-cursor], [data-cursor-label]');
      const rawAttr = labeledEl?.dataset.cursor || labeledEl?.dataset.cursorLabel || '';
      currentLabel = resolveCursorLabel(rawAttr);
      syncVisualState();
    };

    const handlePointerDown = () => {
      isPressed = true;
      syncVisualState();
    };

    const handlePointerUp = () => {
      isPressed = false;
      syncVisualState();
    };

    const handleLeave = () => {
      isVisible = false;
      isPressed = false;
      currentLabel = '';
      syncVisualState();
    };

    const handleMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        handleLeave();
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        handleLeave();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('blur', handleLeave);
    document.addEventListener('pointerleave', handleLeave);
    document.addEventListener('mouseout', handleMouseOut);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('blur', handleLeave);
      document.removeEventListener('pointerleave', handleLeave);
      document.removeEventListener('mouseout', handleMouseOut);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [enabled, rawX, rawY, smoothX, smoothY]);

  if (!enabled || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <motion.div
      aria-hidden="true"
      style={{ x: smoothX, y: smoothY }}
      className="pointer-events-none fixed top-0 left-0 z-[9999] will-change-transform"
    >
      {/* Subtle Ambient Aura Follower Around Native Cursor */}
      <div
        ref={auraRef}
        style={{ opacity: 0, transform: 'translate(-50%, -50%) scale(1)' }}
        className="size-6 rounded-full border border-[#DFC8A6]/45 transition-[opacity,transform] duration-200 ease-out"
      />

      {/* Contextual Editorial Micro Badge (Offset Below-Right so Native Click Remains Clear) */}
      <div
        ref={pillRef}
        style={{ opacity: 0, transform: 'translate(16px, 18px) scale(0.9)' }}
        className="inline-flex items-center justify-center rounded-full bg-[#211814]/92 border border-[#DFC8A6]/55 text-[#DFC8A6] px-3 py-1 shadow-[0_10px_28px_rgba(10,7,5,0.45)] transition-[opacity,transform] duration-200 ease-out"
      >
        <span
          ref={labelRef}
          className="font-mono text-[9px] font-medium tracking-[0.2em] uppercase whitespace-nowrap"
        />
      </div>
    </motion.div>,
    document.body,
  );
};
