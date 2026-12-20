import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
}

type CursorVisualState = 'default' | 'hover' | 'click' | 'active';

function getActiveFullscreenElement(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const doc = document as FullscreenDocument;
  const el = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
  return el instanceof HTMLElement ? el : null;
}

const CURSOR_CLASS = 'aflan-cursor-active';
const NATIVE_CURSOR_SELECTOR =
  'input:not([type="range"]), textarea, select, [contenteditable="true"], [data-cursor-native="true"], iframe, object, embed';
const ACTIVE_STAGE_SELECTOR =
  '[data-cursor="active"], [data-cursor-interactive="true"], [role="slider"], input[type="range"], canvas';
const HOVER_TARGET_SELECTOR =
  'a, button, [role="button"], label[for], [tabindex]:not([tabindex="-1"]), [data-cursor], [data-cursor-label], article[role="button"]';

/**
 * Mature Architectural "Precision Loupe" Cursor (120 FPS Zero-Filter Architecture):
 * - 30x30 razor-crisp hairline SVG watchmaker loupe, ZERO SVG filters / drop-shadows.
 * - Optical crosshair center `(11, 11)` aligned directly to pointer hotspot via `translate3d`.
 * - 4 GPU states (`default | hover | click | active`) driven via DOM `data-cursor-state`
 *   with 150ms cubic-bezier transitions (zero React re-renders).
 * - Preserves Fullscreen Top-Layer portal & native pointer fallback on touch/inputs.
 */
export const CustomCursor: React.FC = () => {
  const { pathname } = useLocation();
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const enabled = canHoverFine && !prefersReducedMotion;
  const [fullscreenContainer, setFullscreenContainer] = useState<HTMLElement | null>(
    () => getActiveFullscreenElement(),
  );

  const cursorRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    const el = cursorRef.current;
    if (el) {
      el.dataset.cursorState = 'default';
    }
  }, [pathname]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (!enabled) {
      document.documentElement.classList.remove(CURSOR_CLASS);
      return;
    }

    const rootEl = document.documentElement;
    let isVisible = false;
    let isPressed = false;
    let baseState: Exclude<CursorVisualState, 'click'> = 'default';
    let targetX = -120;
    let targetY = -120;
    let rafId = 0;

    const setCursorActiveClass = (active: boolean) => {
      if (active) rootEl.classList.add(CURSOR_CLASS);
      else rootEl.classList.remove(CURSOR_CLASS);
    };

    const syncStateAttr = () => {
      const el = cursorRef.current;
      if (!el) return;
      el.style.opacity = isVisible ? '1' : '0';
      const nextState: CursorVisualState = isPressed ? 'click' : baseState;
      if (el.dataset.cursorState !== nextState) {
        el.dataset.cursorState = nextState;
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const flushPosition = () => {
      rafId = 0;
      if (document.hidden || !isVisible) return;
      const el = cursorRef.current;
      if (!el) return;
      el.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
    };

    const schedulePosition = () => {
      if (!rafId && isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(flushPosition);
      }
    };

    const resolveBaseState = (target: HTMLElement | null): Exclude<CursorVisualState, 'click'> => {
      if (!target) return 'default';
      if (target.closest(ACTIVE_STAGE_SELECTOR)) return 'active';
      if (target.closest(HOVER_TARGET_SELECTOR)) return 'hover';
      return 'default';
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        return;
      }

      const target = e.target as HTMLElement | null;
      if (target?.closest(NATIVE_CURSOR_SELECTOR)) {
        setCursorActiveClass(false);
        isVisible = false;
        isPressed = false;
        baseState = 'default';
        stopLoop();
        syncStateAttr();
        return;
      }

      setCursorActiveClass(true);
      isVisible = true;
      targetX = e.clientX;
      targetY = e.clientY;
      schedulePosition();

      const nextBase = resolveBaseState(target);
      if (nextBase !== baseState || cursorRef.current?.style.opacity !== '1') {
        baseState = nextBase;
        syncStateAttr();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest(NATIVE_CURSOR_SELECTOR)) return;
      isPressed = true;
      syncStateAttr();
    };

    const handlePointerUp = () => {
      if (!isPressed) return;
      isPressed = false;
      syncStateAttr();
    };

    const handleLeave = () => {
      setCursorActiveClass(false);
      isVisible = false;
      isPressed = false;
      baseState = 'default';
      stopLoop();
      syncStateAttr();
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
    <div
      ref={cursorRef}
      aria-hidden="true"
      data-cursor-state="default"
      style={{
        opacity: 0,
        transform: 'translate3d(-120px, -120px, 0)',
      }}
      className="atelier-loupe-root pointer-events-none fixed top-0 left-0 z-[10000] will-change-transform"
    >
      <div className="atelier-loupe-shell relative size-[30px]">
        <svg
          width="30"
          height="30"
          viewBox="0 0 30 30"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible"
        >
          <defs>
            <linearGradient
              id="precisionLoupeRim"
              x1="3"
              y1="3"
              x2="19"
              y2="19"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#DFC8A6" />
              <stop offset="55%" stopColor="#C5A27B" />
              <stop offset="100%" stopColor="#B08960" />
            </linearGradient>
          </defs>

          {/* State 4 (Active): Slow Hairline Outer Calibration Ring */}
          <g className="atelier-loupe-active-halo">
            <circle
              cx="11"
              cy="11"
              r="11.4"
              stroke="#DFC8A6"
              strokeOpacity="0.62"
              strokeWidth="0.75"
              strokeDasharray="2.5 3.2"
            />
          </g>

          {/* State 3 (Click): Subtle Burgundy Impact Pulse Ring */}
          <circle
            cx="11"
            cy="11"
            r="9.8"
            stroke="#8C2430"
            strokeWidth="1.5"
            className="atelier-loupe-click-flash"
          />

          {/* Slender Chamfered Architectural Handle (45deg Lower-Right) */}
          <polygon
            points="17.1,16.4 18.6,17.9 28.4,26.8 26.8,28.4 16.4,18.6"
            fill="#211814"
            stroke="#DFC8A6"
            strokeOpacity="0.78"
            strokeWidth="0.85"
            strokeLinejoin="round"
          />

          {/* Micro-Burgundy Precision Jewel Rivet at Collar (#8C2430) */}
          <circle
            cx="18.6"
            cy="18.6"
            r="1.3"
            fill="#8C2430"
            stroke="#DFC8A6"
            strokeWidth="0.45"
          />

          {/* Subtle Dark Smoked Optical Glass Interior (100% Legible Underneath) */}
          <circle cx="11" cy="11" r="8.2" fill="rgba(22, 16, 13, 0.18)" />

          {/* Crisp Outer Contrast Halo (Ensures Visibility on Both Light & Dark Surfaces) */}
          <circle
            cx="11"
            cy="11"
            r="8.8"
            stroke="#211814"
            strokeOpacity="0.48"
            strokeWidth="0.8"
          />

          {/* Thin Precision Champagne-Bronze Ring */}
          <circle
            cx="11"
            cy="11"
            r="8.2"
            stroke="url(#precisionLoupeRim)"
            strokeWidth="1.35"
            className="atelier-loupe-rim"
          />

          {/* State 2 (Hover): Pure Champagne Rim Brightening */}
          <circle
            cx="11"
            cy="11"
            r="8.2"
            stroke="#DFC8A6"
            strokeWidth="1.45"
            className="atelier-loupe-hover-glow"
          />

          {/* Delicate Inner Optical Arc Highlight */}
          <path
            d="M6.4 8.6 A5.2 5.2 0 0 1 8.8 6.2"
            stroke="#FAF3E6"
            strokeOpacity="0.72"
            strokeWidth="0.85"
            strokeLinecap="round"
          />

          {/* 4 Whisper-Thin 2px Drafting Crosshair Ticks (N / S / E / W) */}
          <g
            className="atelier-loupe-ticks"
            stroke="#DFC8A6"
            strokeOpacity="0.85"
            strokeWidth="0.9"
            strokeLinecap="round"
          >
            <line x1="11" y1="3.4" x2="11" y2="5.4" />
            <line x1="11" y1="16.6" x2="11" y2="18.6" />
            <line x1="3.4" y1="11" x2="5.4" y2="11" />
            <line x1="16.6" y1="11" x2="18.6" y2="11" />
          </g>

          {/* Exact Surgical Click Hotspot Dot Centered at (11, 11) */}
          <circle
            cx="11"
            cy="11"
            r="1.35"
            fill="#DFC8A6"
            stroke="#211814"
            strokeWidth="0.55"
          />
        </svg>
      </div>
    </div>,
    fullscreenContainer ?? document.body,
  );
};
