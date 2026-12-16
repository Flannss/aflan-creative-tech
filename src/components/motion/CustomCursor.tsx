import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

const CURSOR_LABEL_MAP: Record<string, string> = {
  view: 'VIEW',
  open: 'OPEN ↗',
  zoom: 'ZOOM',
  copy: 'COPY',
  play: 'PLAY',
};

const CURSOR_CLASS = 'aflan-cursor-active';
const NATIVE_CURSOR_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [data-cursor-native="true"], iframe, object, embed';
const INTERACTIVE_TARGET_SELECTOR =
  'a, button, [role="button"], label[for], [tabindex]:not([tabindex="-1"]), [data-cursor], [data-cursor-label]';

function resolveCursorLabel(rawValue: string): string {
  const trimmed = rawValue.trim();
  if (!trimmed) return '';
  return CURSOR_LABEL_MAP[trimmed.toLowerCase()] ?? trimmed.toUpperCase();
}

/**
 * 120fps Delta-Time Architectural Pointer Layer (Fine-Pointer Desktop Only):
 * - Zero-lag diamond core + exponentially damped spring halo (`1 - Math.exp(-speed * dt)`),
 *   rendering identically smooth at 60Hz, 120Hz, and 144Hz+ with 0 idle rAF burn when stationary.
 * - Restores native OS cursor instantaneously over inputs, textareas, selects, PDF embeds,
 *   and `[data-cursor-native="true"]` precision canvases.
 */
export const CustomCursor: React.FC = () => {
  const { pathname } = useLocation();
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const enabled = canHoverFine && !prefersReducedMotion;

  const coreWrapRef = useRef<HTMLDivElement | null>(null);
  const haloWrapRef = useRef<HTMLDivElement | null>(null);
  const coreRef = useRef<HTMLDivElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (coreRef.current) coreRef.current.style.opacity = '0';
    if (haloRef.current) haloRef.current.style.opacity = '0';
    if (pillRef.current) pillRef.current.style.opacity = '0';
  }, [pathname]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (!enabled) {
      document.documentElement.classList.remove(CURSOR_CLASS);
      return;
    }

    let isVisible = false;
    let isInteractive = false;
    let isPressed = false;
    let currentLabel = '';
    let targetX = -180;
    let targetY = -180;
    let smoothX = -180;
    let smoothY = -180;
    let rafId = 0;
    let lastTime = performance.now();

    const rootEl = document.documentElement;

    const setCursorActiveClass = (active: boolean) => {
      if (active) rootEl.classList.add(CURSOR_CLASS);
      else rootEl.classList.remove(CURSOR_CLASS);
    };

    const applyPositions = () => {
      if (coreWrapRef.current) {
        coreWrapRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }
      if (haloWrapRef.current) {
        haloWrapRef.current.style.transform = `translate3d(${smoothX}px, ${smoothY}px, 0)`;
      }
    };

    const syncVisualState = () => {
      const core = coreRef.current;
      const halo = haloRef.current;
      const pill = pillRef.current;
      const labelEl = labelRef.current;

      if (core) {
        core.style.opacity = isVisible ? '1' : '0';
        const coreScale = isPressed ? 0.78 : isInteractive ? 1.15 : 1;
        core.style.transform = `translate(-50%, -50%) rotate(45deg) scale(${coreScale})`;
      }

      if (halo) {
        if (!isVisible) {
          halo.style.opacity = '0';
          halo.style.transform = 'translate(-50%, -50%) scale(0.85)';
        } else if (currentLabel) {
          halo.style.opacity = '0.28';
          halo.style.transform = `translate(-50%, -50%) scale(${isPressed ? 0.85 : 1.25})`;
        } else {
          const haloScale = isPressed ? 0.84 : isInteractive ? 1.38 : 1;
          halo.style.opacity = isInteractive ? '0.96' : '0.78';
          halo.style.transform = `translate(-50%, -50%) scale(${haloScale})`;
          halo.dataset.interactive = isInteractive ? 'true' : 'false';
        }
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

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (document.hidden || !isVisible) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Frame-rate independent exponential damping (identical feel across 60Hz/120Hz/144Hz+)
      const alpha = 1 - Math.exp(-20 * dt);
      smoothX += (targetX - smoothX) * alpha;
      smoothY += (targetY - smoothY) * alpha;

      const dx = targetX - smoothX;
      const dy = targetY - smoothY;
      if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) {
        smoothX = targetX;
        smoothY = targetY;
        applyPositions();
        return; // Sleep with 0 idle rAF burn once settled
      }

      applyPositions();
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && isVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        return;
      }

      const target = e.target as HTMLElement | null;
      if (target?.closest(NATIVE_CURSOR_SELECTOR)) {
        setCursorActiveClass(false);
        isVisible = false;
        isInteractive = false;
        currentLabel = '';
        stopLoop();
        syncVisualState();
        return;
      }

      setCursorActiveClass(true);

      const wasHidden = !isVisible;
      isVisible = true;
      targetX = e.clientX;
      targetY = e.clientY;
      if (wasHidden) {
        smoothX = targetX;
        smoothY = targetY;
      }
      applyPositions();
      startLoop();

      const labeledEl = target?.closest<HTMLElement>('[data-cursor], [data-cursor-label]');
      const rawAttr = labeledEl?.dataset.cursor || labeledEl?.dataset.cursorLabel || '';
      const nextLabel = resolveCursorLabel(rawAttr);
      const nextInteractive = Boolean(target?.closest(INTERACTIVE_TARGET_SELECTOR));

      if (wasHidden || nextLabel !== currentLabel || nextInteractive !== isInteractive) {
        currentLabel = nextLabel;
        isInteractive = nextInteractive;
        syncVisualState();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest(NATIVE_CURSOR_SELECTOR)) return;
      isPressed = true;
      syncVisualState();
    };

    const handlePointerUp = () => {
      if (!isPressed) return;
      isPressed = false;
      syncVisualState();
    };

    const handleLeave = () => {
      setCursorActiveClass(false);
      isVisible = false;
      isInteractive = false;
      isPressed = false;
      currentLabel = '';
      stopLoop();
      syncVisualState();
    };

    const handleMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) handleLeave();
    };

    const handleVisibility = () => {
      if (document.hidden) handleLeave();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('blur', handleLeave);
    document.addEventListener('pointerleave', handleLeave);
    document.addEventListener('mouseout', handleMouseOut);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      stopLoop();
      setCursorActiveClass(false);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('blur', handleLeave);
      document.removeEventListener('pointerleave', handleLeave);
      document.removeEventListener('mouseout', handleMouseOut);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [enabled]);

  if (!enabled || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <>
      <div
        ref={coreWrapRef}
        aria-hidden="true"
        style={{ transform: 'translate3d(-180px, -180px, 0)' }}
        className="pointer-events-none fixed top-0 left-0 z-[10000] will-change-transform"
      >
        <div
          ref={coreRef}
          style={{
            opacity: 0,
            transform: 'translate(-50%, -50%) rotate(45deg) scale(1)',
          }}
          className="relative size-[8px] rounded-[1.5px] bg-linear-to-br from-[#A82E3B] to-[#6B1922] border border-[#DFC8A6] shadow-[0_0_10px_rgba(33,24,20,0.65)] transition-[opacity,transform] duration-150 ease-out"
        />
      </div>

      <div
        ref={haloWrapRef}
        aria-hidden="true"
        style={{ transform: 'translate3d(-180px, -180px, 0)' }}
        className="pointer-events-none fixed top-0 left-0 z-[9999] will-change-transform"
      >
        <div
          ref={haloRef}
          data-interactive="false"
          style={{ opacity: 0, transform: 'translate(-50%, -50%) scale(1)' }}
          className="size-7 rounded-full border border-[#DFC8A6]/75 bg-[#211814]/15 shadow-[0_0_0_1px_rgba(122,32,41,0.38),0_6px_18px_rgba(10,7,5,0.28)] data-[interactive=true]:border-[#DFC8A6] data-[interactive=true]:bg-[#7A2029]/22 transition-[opacity,transform,background-color,border-color] duration-200 ease-out"
        />

        <div
          ref={pillRef}
          style={{ opacity: 0, transform: 'translate(16px, 18px) scale(0.9)' }}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#211814]/94 border border-[#DFC8A6]/55 shadow-[inset_0_0_0_1px_rgba(150,40,52,0.45),0_12px_28px_rgba(10,7,5,0.52)] px-3 py-1 transition-[opacity,transform] duration-200 ease-out"
        >
          <span
            aria-hidden="true"
            className="size-1.5 rotate-45 bg-[#962834] border border-[#DFC8A6]/75 shrink-0"
          />
          <span
            ref={labelRef}
            className="font-mono text-[9px] font-medium tracking-[0.2em] uppercase text-[#F6F1E9] whitespace-nowrap"
          />
        </div>
      </div>
    </>,
    document.body,
  );
};
