import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
}

function getActiveFullscreenElement(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const doc = document as FullscreenDocument;
  const el = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
  return el instanceof HTMLElement ? el : null;
}

const CURSOR_LABEL_MAP: Record<string, string> = {
  view: 'VIEW',
  open: 'OPEN ↗',
  zoom: 'ZOOM',
  copy: 'COPY',
  play: 'PLAY',
  cv: 'CV',
  pdf: 'PDF',
  archive: 'ARCHIVE',
  dossier: 'DOSSIER',
  contact: 'CONTACT',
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
 * 120fps Delta-Time AMDZ Precision Reticle (Fine-Pointer Desktop Only):
 * - Zero-lag rotated Burgundy × Champagne diamond core + exponentially damped
 *   Champagne hairline reticle halo with 4 corner calibration ticks (`0` idle rAF burn).
 * - Context-aware morph into a refined Deep Burgundy × Champagne pill when hovering
 *   `data-cursor-label` / `data-cursor` elements (`VIEW`, `OPEN`, `PLAY`, `CV`, `COPY`).
 * - Brief GPU-only click shockwave ring on pointer down.
 * - Restores native OS cursor instantaneously over inputs, textareas, selects,
 *   PDF embeds, and `[data-cursor-native="true"]` canvases.
 */
export const CustomCursor: React.FC = () => {
  const { pathname } = useLocation();
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const enabled = canHoverFine && !prefersReducedMotion;
  const [fullscreenContainer, setFullscreenContainer] = useState<HTMLElement | null>(
    () => getActiveFullscreenElement(),
  );

  // Move custom reticle portal into active Fullscreen element so Top Layer never hides cursor
  useEffect(() => {
    if (typeof document === 'undefined') return;
    let prevMarked: HTMLElement | null = null;

    const syncFullscreenPortal = () => {
      if (prevMarked) {
        delete prevMarked.dataset.aflanCursorPortal;
        prevMarked = null;
      }
      const nextFs = getActiveFullscreenElement();
      if (nextFs && enabled) {
        nextFs.dataset.aflanCursorPortal = 'true';
        prevMarked = nextFs;
      }
      setFullscreenContainer(nextFs);
    };

    syncFullscreenPortal();
    document.addEventListener('fullscreenchange', syncFullscreenPortal);
    document.addEventListener('webkitfullscreenchange', syncFullscreenPortal);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreenPortal);
      document.removeEventListener('webkitfullscreenchange', syncFullscreenPortal);
      if (prevMarked) {
        delete prevMarked.dataset.aflanCursorPortal;
      }
    };
  }, [enabled]);

  const coreWrapRef = useRef<HTMLDivElement | null>(null);
  const haloWrapRef = useRef<HTMLDivElement | null>(null);
  const coreRef = useRef<HTMLDivElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const shockRef = useRef<HTMLDivElement | null>(null);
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

    const triggerShockwave = () => {
      const el = shockRef.current;
      if (!el || typeof el.animate !== 'function') return;
      el.animate(
        [
          { opacity: 0.72, transform: 'translate(-50%, -50%) scale(0.55)' },
          { opacity: 0, transform: 'translate(-50%, -50%) scale(2.35)' },
        ],
        {
          duration: 380,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
        },
      );
    };

    const syncVisualState = () => {
      const core = coreRef.current;
      const halo = haloRef.current;
      const pill = pillRef.current;
      const labelEl = labelRef.current;

      if (core) {
        core.style.opacity = isVisible ? '1' : '0';
        const coreScale = isPressed ? 0.72 : isInteractive ? 1.18 : 1;
        const rot = isInteractive ? 135 : 45;
        core.style.transform = `translate(-50%, -50%) rotate(${rot}deg) scale(${coreScale})`;
      }

      if (halo) {
        if (!isVisible) {
          halo.style.opacity = '0';
          halo.style.transform = 'translate(-50%, -50%) scale(0.8)';
        } else if (currentLabel) {
          halo.style.opacity = '0.24';
          halo.style.transform = `translate(-50%, -50%) scale(${isPressed ? 0.85 : 1.32})`;
          halo.dataset.interactive = 'true';
        } else {
          const haloScale = isPressed ? 0.82 : isInteractive ? 1.4 : 1;
          halo.style.opacity = isInteractive ? '0.96' : '0.82';
          halo.style.transform = `translate(-50%, -50%) scale(${haloScale})`;
          halo.dataset.interactive = isInteractive ? 'true' : 'false';
        }
      }

      if (pill && labelEl) {
        if (isVisible && currentLabel) {
          labelEl.textContent = currentLabel;
          pill.style.opacity = '1';
          pill.style.transform = `translate(16px, 16px) scale(${isPressed ? 0.93 : 1})`;
        } else {
          pill.style.opacity = '0';
          pill.style.transform = 'translate(16px, 16px) scale(0.88)';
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

      const labeledEl = target?.closest<HTMLElement>('[data-cursor-label], [data-cursor]');
      const rawAttr = labeledEl?.dataset.cursorLabel || labeledEl?.dataset.cursor || '';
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
      triggerShockwave();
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
      {/* Zero-lag Diamond Core + Click Shockwave */}
      <div
        ref={coreWrapRef}
        aria-hidden="true"
        style={{ transform: 'translate3d(-180px, -180px, 0)' }}
        className="pointer-events-none fixed top-0 left-0 z-[10000] will-change-transform"
      >
        <div
          ref={shockRef}
          style={{
            opacity: 0,
            transform: 'translate(-50%, -50%) scale(0.55)',
          }}
          className="absolute top-0 left-0 size-7 rounded-full border border-[#DFC8A6]/85 shadow-[0_0_14px_rgba(158,42,55,0.5)]"
        />
        <div
          ref={coreRef}
          style={{
            opacity: 0,
            transform: 'translate(-50%, -50%) rotate(45deg) scale(1)',
          }}
          className="relative size-[8px] rounded-[1.5px] bg-linear-to-br from-[#B53442] to-[#6B1922] border border-[#DFC8A6] shadow-[0_0_10px_rgba(33,24,20,0.72)] transition-[opacity,transform] duration-180 ease-[cubic-bezier(0.22,1,0.36,1)]"
        />
      </div>

      {/* Lagging AMDZ Precision Reticle Halo with Corner Ticks + Context Pill */}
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
          className="relative size-8 rounded-full border border-[#DFC8A6]/75 bg-[#211814]/15 shadow-[0_0_0_1px_rgba(122,32,41,0.36),0_6px_18px_rgba(10,7,5,0.28)] data-[interactive=true]:border-[#DFC8A6] data-[interactive=true]:bg-[#7A2029]/28 transition-[opacity,transform,background-color,border-color] duration-200 ease-out"
        >
          {/* 4 Precision Architectural Reticle Ticks */}
          <span className="absolute -top-[3px] left-1/2 -translate-x-1/2 w-px h-[5px] bg-[#DFC8A6]/85" />
          <span className="absolute -bottom-[3px] left-1/2 -translate-x-1/2 w-px h-[5px] bg-[#DFC8A6]/85" />
          <span className="absolute top-1/2 -left-[3px] -translate-y-1/2 h-px w-[5px] bg-[#DFC8A6]/85" />
          <span className="absolute top-1/2 -right-[3px] -translate-y-1/2 h-px w-[5px] bg-[#DFC8A6]/85" />
        </div>

        <div
          ref={pillRef}
          style={{ opacity: 0, transform: 'translate(16px, 16px) scale(0.88)' }}
          className="inline-flex items-center gap-1.5 rounded-full bg-linear-to-r from-[#2A1718]/95 via-[#4A181F]/92 to-[#211814]/95 border border-[#DFC8A6]/65 shadow-[inset_0_1px_0_rgba(246,241,233,0.22),0_12px_28px_rgba(10,7,5,0.55)] px-3 py-1 transition-[opacity,transform] duration-200 ease-out"
        >
          <span
            aria-hidden="true"
            className="size-1.5 rotate-45 bg-[#DFC8A6] shrink-0"
          />
          <span
            ref={labelRef}
            className="font-mono text-[9px] font-medium tracking-[0.2em] uppercase text-[#F6F1E9] whitespace-nowrap"
          />
        </div>
      </div>
    </>,
    fullscreenContainer ?? document.body,
  );
};
