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
 * Bespoke 4-State "Atelier Loupe" Cursor (120 FPS Zero React Re-Render Architecture):
 * - Direct DOM `translate3d` updates inside a self-idling `requestAnimationFrame` loop.
 * - Visual states (`default | hover | click | active`) controlled via `data-cursor-state`
 *   with crisp 160ms CSS GPU transitions.
 * - Sculpted Warm Champagne / Caramel Bronze magnifying loupe with micro-Burgundy collar gem,
 *   precisely hotspot-aligned at upper-left lens reticle `(5, 5)` so clicking feels exact.
 * - Preserves Fullscreen Top-Layer portal & native cursor fallback on touch/inputs.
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
    let renderX = -120;
    let renderY = -120;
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
      renderX = targetX;
      renderY = targetY;
      el.style.transform = `translate3d(${renderX}px, ${renderY}px, 0)`;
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
      <div className="atelier-loupe-shell relative size-8">
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible drop-shadow-[0_4px_10px_rgba(12,8,6,0.52)]"
        >
          <defs>
            <linearGradient id="loupeBezelOuter" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FAF3E6" />
              <stop offset="42%" stopColor="#DFC8A6" />
              <stop offset="78%" stopColor="#B08960" />
              <stop offset="100%" stopColor="#654B39" />
            </linearGradient>
            <linearGradient id="loupeBezelInner" x1="5" y1="5" x2="19" y2="19" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#654B39" />
              <stop offset="50%" stopColor="#DFC8A6" />
              <stop offset="100%" stopColor="#453227" />
            </linearGradient>
            <linearGradient id="loupeHandle" x1="19.5" y1="19.5" x2="30" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#5C4131" />
              <stop offset="28%" stopColor="#33241C" />
              <stop offset="100%" stopColor="#160F0C" />
            </linearGradient>
            <radialGradient id="loupeLensSmoke" cx="35%" cy="32%" r="70%">
              <stop offset="0%" stopColor="rgba(246, 241, 233, 0.24)" />
              <stop offset="48%" stopColor="rgba(33, 24, 20, 0.34)" />
              <stop offset="100%" stopColor="rgba(18, 12, 9, 0.56)" />
            </radialGradient>
          </defs>

          {/* State 4 (Active): Rotating Fine Hairline Halo + Twin 4-Point Champagne Micro-Sparks */}
          <g className="atelier-loupe-active-halo">
            <circle
              cx="12"
              cy="12"
              r="11.5"
              stroke="#DFC8A6"
              strokeOpacity="0.65"
              strokeWidth="0.75"
              strokeDasharray="3 3.5"
            />
            <path d="M12 -1.2 L12.55 0.3 L14.05 0.85 L12.55 1.4 L12 2.9 L11.45 1.4 L9.95 0.85 L11.45 0.3 Z" fill="#FAF3E6" />
            <path d="M23.2 10.5 L23.65 11.6 L24.75 12.05 L23.65 12.5 L23.2 13.6 L22.75 12.5 L21.65 12.05 L22.75 11.6 Z" fill="#DFC8A6" />
          </g>

          {/* State 2 (Hover): Warm Golden Rim Glow + Inner Lens Highlight */}
          <g className="atelier-loupe-hover-glow">
            <circle
              cx="12"
              cy="12"
              r="10.2"
              stroke="#DFC8A6"
              strokeOpacity="0.58"
              strokeWidth="1.2"
            />
            <circle cx="12" cy="12" r="7.2" fill="rgba(223, 200, 166, 0.16)" />
          </g>

          {/* State 3 (Click): Two Outward Precision Impact Ticks */}
          <g className="atelier-loupe-click-ticks" stroke="#DFC8A6" strokeWidth="1.15" strokeLinecap="round">
            <line x1="2.2" y1="2.2" x2="0.2" y2="0.2" />
            <line x1="5.2" y1="0.8" x2="4.6" y2="-1.2" />
          </g>

          {/* Tapered Deep Espresso Handle with Champagne Ferrule */}
          <path
            d="M18.6 18.6 L29.2 29.2"
            stroke="url(#loupeHandle)"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M18.6 18.6 L29.2 29.2"
            stroke="#DFC8A6"
            strokeOpacity="0.32"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
          {/* Bronze Collar Ferrule */}
          <path
            d="M17.8 17.8 L21.2 21.2"
            stroke="url(#loupeBezelOuter)"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Micro-Burgundy Gemstone Dot at Collar (#8C2430) */}
          <circle
            cx="19.6"
            cy="19.6"
            r="1.35"
            fill="#8C2430"
            stroke="#DFC8A6"
            strokeWidth="0.55"
          />

          {/* Smoked Glass Lens Interior */}
          <circle cx="12" cy="12" r="7.8" fill="url(#loupeLensSmoke)" />

          {/* State 3 (Click): Subtle Burgundy Lens Flash */}
          <circle
            cx="12"
            cy="12"
            r="7.4"
            fill="#8C2430"
            className="atelier-loupe-click-flash"
          />

          {/* Metallic Champagne-to-Caramel Bronze Double Bezel */}
          <circle
            cx="12"
            cy="12"
            r="8.4"
            stroke="url(#loupeBezelOuter)"
            strokeWidth="2.1"
          />
          <circle
            cx="12"
            cy="12"
            r="6.9"
            stroke="url(#loupeBezelInner)"
            strokeWidth="0.75"
          />

          {/* Steady Upper-Left Champagne Specular Glint */}
          <path
            d="M7.6 9.8 A5.1 5.1 0 0 1 10.6 6.8"
            stroke="#FAF3E6"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeOpacity="0.9"
          />

          {/* Exact Hotspot Reticle Pin at Upper-Left Lens Rim (5, 5) */}
          <circle cx="5.2" cy="5.2" r="1.25" fill="#FAF3E6" stroke="#211814" strokeWidth="0.5" />
        </svg>
      </div>
    </div>,
    fullscreenContainer ?? document.body,
  );
};
