import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
}

type CursorVisualState = 'default' | 'hover' | 'click' | 'active' | 'text';
type CursorSurfaceTone = 'dark' | 'light';

function getActiveFullscreenElement(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const doc = document as FullscreenDocument;
  const el = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
  return el instanceof HTMLElement ? el : null;
}

const CURSOR_CLASS = 'aflan-cursor-active';
const NATIVE_CURSOR_SELECTOR =
  'select, [contenteditable="true"], [data-cursor-native="true"], iframe, object, embed, input[type="file"], input[type="color"]';
const ACTIVE_STAGE_SELECTOR =
  '[data-cursor="active"], [data-cursor-interactive="true"], [role="slider"], input[type="range"], canvas';
const HOVER_TARGET_SELECTOR =
  'a, button, [role="button"], label[for], [tabindex]:not([tabindex="-1"]), [data-cursor], [data-cursor-label], article[role="button"]';
const TEXT_SELECT_SELECTOR =
  'p, blockquote, figcaption, textarea, input[type="text"], input[type="email"], input[type="search"]';

const CURSOR_LABEL_MAP: Record<string, string> = {
  view: 'Lihat ↗',
  lihat: 'Lihat ↗',
  archive: 'Lihat ↗',
  dossier: 'Lihat ↗',
  about: 'Lihat ↗',
  skills: 'Lihat ↗',
  detail: 'Detail ↗',
  open: 'Buka ↗',
  buka: 'Buka ↗',
  cv: 'Buka ↗',
  pdf: 'Buka ↗',
  print: 'Cetak',
  talk: 'Buka ↗',
  contact: 'Buka ↗',
  index: 'Cari',
  home: 'Beranda',
  top: 'Atas ↑',
  play: 'Main ▸',
  main: 'Main ▸',
  copy: 'Salin',
  salin: 'Salin',
  zoom: 'Perbesar',
};

const LIGHT_CLASS_REGEX =
  /\b(bg-\[#FAF6F0\]|bg-\[#EFE6D8\]|bg-\[#FAF7F1\]|bg-\[#FDFBF7\]|bg-\[#F3ECE0\]|bg-ivory|bg-offwhite|bg-warm-almond|bg-warm-paper|surface-warm-stationery|surface-inset-well-light|glass-liquid-lens-light)\b/;
const DARK_CLASS_REGEX =
  /\b(bg-\[#241914\]|bg-\[#302119\]|bg-\[#1B120E\]|bg-\[#211814\]|bg-\[#33241C\]|bg-\[#2A1D16\]|bg-obsidian|bg-espresso|bg-warm-atelier|surface-atelier-bevel|surface-dossier-folio|surface-inset-well|glass-atelier-sheet|glass-liquid-lens)\b/;

function resolveCursorLabel(target: HTMLElement | null): string {
  if (!target) return '';
  const labeledEl = target.closest<HTMLElement>('[data-cursor-label], [data-cursor]');
  if (!labeledEl) return '';

  const explicit = labeledEl.dataset.cursorLabel?.trim();
  if (explicit) {
    const mapped = CURSOR_LABEL_MAP[explicit.toLowerCase()];
    return mapped ?? explicit;
  }

  const fallback = labeledEl.dataset.cursor?.trim();
  if (!fallback || fallback.toLowerCase() === 'active') return '';
  return CURSOR_LABEL_MAP[fallback.toLowerCase()] ?? '';
}

/**
 * Zero-reflow O(1) DOM polarity detection (walks data attributes & class tokens,
 * NEVER invokes getComputedStyle or getBoundingClientRect).
 */
function resolveSurfaceTone(target: HTMLElement | null): CursorSurfaceTone {
  let node: HTMLElement | null = target;
  let depth = 0;

  while (node && depth < 12) {
    const explicitTone = node.dataset?.cursorTone;
    if (explicitTone === 'light' || explicitTone === 'dark') {
      return explicitTone;
    }
    if (node.dataset?.navSurface === 'dark') {
      return 'dark';
    }
    const cls = typeof node.className === 'string' ? node.className : '';
    if (cls) {
      if (LIGHT_CLASS_REGEX.test(cls)) return 'light';
      if (DARK_CLASS_REGEX.test(cls)) return 'dark';
    }
    node = node.parentElement;
    depth += 1;
  }
  return 'dark';
}

/**
 * Next-Level Architectural "Precision Loupe" Cursor (Desktop Fine-Pointer Only, Single rAF, 0 React Re-Renders):
 * - Velocity-Sensitive `Lag Ring`: 34px hairline ring stretching smoothly (`1.0->1.18` X, `1.0->0.88` Y)
 *   along movement angle and settling cleanly to 1:1 when idle.
 * - Adaptive Dark/Light Polarity (`data-cursor-tone`): Champagne on dark Roasted Chocolate,
 *   Espresso/Antique Bronze on light Porcelain Ivory / Almond Sand.
 * - Directional `View Label` Micro-Pill (`Lihat ↗`, `Buka ↗`, `Main ▸`, `Salin`, `Detail ↗`).
 * - Hold-to-Calibrate feedback + 1 pooled DOM `Click Ripple` + `Text Select` hairline.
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
  const lagRingRef = useRef<HTMLDivElement | null>(null);
  const lagRingBodyRef = useRef<HTMLDivElement | null>(null);
  const labelTextRef = useRef<HTMLSpanElement | null>(null);
  const rippleRef = useRef<HTMLDivElement | null>(null);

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
      el.dataset.cursorTone = 'dark';
    }
    const ringEl = lagRingRef.current;
    if (ringEl) {
      ringEl.dataset.ringMode = 'idle';
      ringEl.dataset.cursorTone = 'dark';
    }
    if (labelTextRef.current) {
      labelTextRef.current.textContent = '';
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
    let surfaceTone: CursorSurfaceTone = 'dark';
    let activeLabel = '';
    let lastCheckedTarget: EventTarget | null = null;
    let targetX = -120;
    let targetY = -120;
    let ringX = -120;
    let ringY = -120;
    let smoothStretch = 0;
    let smoothAngleDeg = 0;
    let lastTs = 0;
    let rafId = 0;
    let rippleFlip = false;

    const setCursorActiveClass = (active: boolean) => {
      if (active) rootEl.classList.add(CURSOR_CLASS);
      else rootEl.classList.remove(CURSOR_CLASS);
    };

    const syncDomState = () => {
      const el = cursorRef.current;
      const ringEl = lagRingRef.current;
      const bodyEl = lagRingBodyRef.current;
      const rippleEl = rippleRef.current;
      const labelEl = labelTextRef.current;
      const nextState: CursorVisualState = isPressed ? 'click' : baseState;

      if (el) {
        el.style.opacity = isVisible ? '1' : '0';
        if (el.dataset.cursorState !== nextState) {
          el.dataset.cursorState = nextState;
        }
        if (el.dataset.cursorTone !== surfaceTone) {
          el.dataset.cursorTone = surfaceTone;
        }
      }

      if (rippleEl && rippleEl.dataset.cursorTone !== surfaceTone) {
        rippleEl.dataset.cursorTone = surfaceTone;
      }

      if (ringEl) {
        const showRing = isVisible && baseState !== 'text';
        ringEl.style.opacity = showRing ? '1' : '0';
        const nextRingMode = !showRing
          ? 'idle'
          : activeLabel
            ? 'label'
            : nextState === 'click'
              ? 'click'
              : nextState === 'hover'
                ? 'hover'
                : 'default';
        if (ringEl.dataset.ringMode !== nextRingMode) {
          ringEl.dataset.ringMode = nextRingMode;
          if (nextRingMode === 'label' && bodyEl) {
            bodyEl.style.removeProperty('transform');
          }
        }
        if (ringEl.dataset.cursorTone !== surfaceTone) {
          ringEl.dataset.cursorTone = surfaceTone;
        }
      }

      if (labelEl && labelEl.textContent !== activeLabel) {
        labelEl.textContent = activeLabel;
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTs = 0;
    };

    const stepFrame = (now: number) => {
      rafId = 0;
      if (document.hidden || !isVisible) return;

      const dt = lastTs ? Math.min((now - lastTs) / 1000, 0.05) : 1 / 60;
      lastTs = now;

      // Exact hotspot loupe
      const el = cursorRef.current;
      if (el) {
        el.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }

      // Smooth dt-normalized Lag Ring (~0.15 per 60Hz frame, rate-independent 60-165Hz)
      const alpha = 1 - Math.exp(-9.8 * dt);
      const dx = targetX - ringX;
      const dy = targetY - ringY;
      ringX += dx * alpha;
      ringY += dy * alpha;

      const speed = Math.hypot(dx, dy);
      const targetStretch = activeLabel || isPressed ? 0 : Math.min(1, speed / 54);
      const stretchAlpha = 1 - Math.exp(-12 * dt);
      smoothStretch += (targetStretch - smoothStretch) * stretchAlpha;

      if (speed > 1.4) {
        smoothAngleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      }

      const ringEl = lagRingRef.current;
      const bodyEl = lagRingBodyRef.current;
      if (ringEl) {
        ringEl.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
      }
      if (bodyEl && !activeLabel && baseState !== 'text') {
        const baseScale = isPressed ? 0.86 : baseState === 'hover' ? 1.12 : 1;
        const sx = baseScale * (1 + smoothStretch * 0.11);
        const sy = baseScale * (1 - smoothStretch * 0.08);
        bodyEl.style.transform = `translate(-50%, -50%) rotate(${smoothAngleDeg.toFixed(1)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      }

      if (
        Math.abs(targetX - ringX) > 0.18 ||
        Math.abs(targetY - ringY) > 0.18 ||
        smoothStretch > 0.008
      ) {
        rafId = window.requestAnimationFrame(stepFrame);
      } else {
        ringX = targetX;
        ringY = targetY;
        smoothStretch = 0;
        if (ringEl) {
          ringEl.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        }
        if (bodyEl && !activeLabel && baseState !== 'text') {
          const baseScale = isPressed ? 0.86 : baseState === 'hover' ? 1.12 : 1;
          bodyEl.style.transform = `translate(-50%, -50%) scale(${baseScale})`;
        }
        lastTs = 0;
      }
    };

    const ensureLoop = () => {
      if (!rafId && isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(stepFrame);
      }
    };

    const resolveBaseState = (target: HTMLElement | null): Exclude<CursorVisualState, 'click'> => {
      if (!target) return 'default';
      if (target.closest(ACTIVE_STAGE_SELECTOR)) return 'active';
      if (target.closest(HOVER_TARGET_SELECTOR)) return 'hover';
      if (target.closest(TEXT_SELECT_SELECTOR)) return 'text';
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
        activeLabel = '';
        lastCheckedTarget = null;
        stopLoop();
        syncDomState();
        return;
      }

      const wasHidden = !isVisible;
      setCursorActiveClass(true);
      isVisible = true;
      targetX = e.clientX;
      targetY = e.clientY;
      if (wasHidden) {
        ringX = targetX;
        ringY = targetY;
        smoothStretch = 0;
      }
      ensureLoop();

      if (target !== lastCheckedTarget || wasHidden) {
        lastCheckedTarget = target;
        const nextBase = resolveBaseState(target);
        const nextLabel = nextBase === 'hover' ? resolveCursorLabel(target) : '';
        const nextTone = resolveSurfaceTone(target);
        if (
          nextBase !== baseState ||
          nextLabel !== activeLabel ||
          nextTone !== surfaceTone ||
          cursorRef.current?.style.opacity !== '1'
        ) {
          baseState = nextBase;
          activeLabel = nextLabel;
          surfaceTone = nextTone;
          syncDomState();
        }
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target?.closest(NATIVE_CURSOR_SELECTOR)) return;

      isPressed = true;
      syncDomState();
      ensureLoop();

      // Trigger pooled Click Ripple without layout reflow (alternates 2 identical CSS keyframes)
      const rippleEl = rippleRef.current;
      if (rippleEl && isVisible) {
        rippleFlip = !rippleFlip;
        rippleEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
        rippleEl.dataset.ripplePulse = rippleFlip ? 'a' : 'b';
      }
    };

    const handlePointerUp = () => {
      if (!isPressed) return;
      isPressed = false;
      syncDomState();
      ensureLoop();
    };

    const handleLeave = () => {
      setCursorActiveClass(false);
      isVisible = false;
      isPressed = false;
      baseState = 'default';
      activeLabel = '';
      lastCheckedTarget = null;
      smoothStretch = 0;
      stopLoop();
      syncDomState();
    };

    const handleMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) handleLeave();
    };

    const handleVisibility = () => {
      if (document.hidden) handleLeave();
    };

    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        activeLabel = '';
        baseState = 'text';
        lastCheckedTarget = null;
        syncDomState();
      }
    };

    const handleEscapeReset = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      activeLabel = '';
      isPressed = false;
      baseState = 'default';
      lastCheckedTarget = null;
      syncDomState();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('blur', handleLeave);
    window.addEventListener('focusin', handleFocusIn, { passive: true });
    window.addEventListener('keydown', handleEscapeReset, { passive: true });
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
      window.removeEventListener('focusin', handleFocusIn);
      window.removeEventListener('keydown', handleEscapeReset);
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
      {/* Pooled Single-Element Click Ripple (280ms Hairline Ring, Zero DOM Churn) */}
      <div
        ref={rippleRef}
        aria-hidden="true"
        data-ripple-pulse="idle"
        data-cursor-tone="dark"
        style={{ transform: 'translate3d(-120px, -120px, 0)' }}
        className="atelier-click-ripple-host pointer-events-none fixed top-0 left-0 z-[9998] will-change-transform"
      >
        <span className="atelier-click-ripple-ring block rounded-full border" />
      </div>

      {/* Velocity-Sensitive Trailing Lag Ring & Morphed View-Label Micro-Pill */}
      <div
        ref={lagRingRef}
        aria-hidden="true"
        data-ring-mode="idle"
        data-cursor-tone="dark"
        style={{
          opacity: 0,
          transform: 'translate3d(-120px, -120px, 0)',
        }}
        className="atelier-lag-ring-host pointer-events-none fixed top-0 left-0 z-[9999] will-change-transform"
      >
        <div
          ref={lagRingBodyRef}
          className="atelier-lag-ring-body flex items-center justify-center rounded-full"
        >
          <span
            ref={labelTextRef}
            className="atelier-lag-ring-label font-mono text-[9.5px] tracking-[0.16em] uppercase font-medium whitespace-nowrap text-[#FAF6F0]"
          />
        </div>
      </div>

      {/* Exact-Hotspot Architectural Precision Loupe + Text-Select Hairline */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        data-cursor-state="default"
        data-cursor-tone="dark"
        style={{
          opacity: 0,
          transform: 'translate3d(-120px, -120px, 0)',
        }}
        className="atelier-loupe-root pointer-events-none fixed top-0 left-0 z-[10000] will-change-transform"
      >
        {/* Text Select Mode: Adaptive Slender Vertical Hairline */}
        <span className="atelier-text-caret" />

        {/* Loupe Mode: Architectural Watchmaker Magnifier */}
        <div className="atelier-loupe-shell relative size-[30px]">
          <svg
            width="30"
            height="30"
            viewBox="0 0 30 30"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="overflow-visible"
          >
            {/* State 4 (Active): Slow Hairline Outer Calibration Ring */}
            <g className="atelier-loupe-active-halo">
              <circle
                cx="11"
                cy="11"
                r="11.4"
                stroke="var(--loupe-primary, #E5D0AE)"
                strokeOpacity="0.68"
                strokeWidth="0.75"
                strokeDasharray="2.5 3.2"
              />
            </g>

            {/* State 3 (Click / Hold-to-Calibrate): Subtle Burgundy Impact Pulse Ring */}
            <circle
              cx="11"
              cy="11"
              r="9.8"
              stroke="#8C2430"
              strokeWidth="1.6"
              className="atelier-loupe-click-flash"
            />

            {/* Slender Chamfered Architectural Handle (45deg Lower-Right) */}
            <polygon
              points="17.1,16.4 18.6,17.9 28.4,26.8 26.8,28.4 16.4,18.6"
              fill="var(--loupe-handle-fill, #241914)"
              stroke="var(--loupe-primary, #E5D0AE)"
              strokeOpacity="0.82"
              strokeWidth="0.85"
              strokeLinejoin="round"
            />

            {/* Micro-Burgundy Precision Jewel Rivet at Collar (#8C2430) */}
            <circle
              cx="18.6"
              cy="18.6"
              r="1.35"
              fill="#8C2430"
              stroke="var(--loupe-primary, #E5D0AE)"
              strokeWidth="0.45"
            />

            {/* Subtle Optical Glass Interior (100% Legible Underneath) */}
            <circle cx="11" cy="11" r="8.2" fill="var(--loupe-glass, rgba(27, 18, 14, 0.16))" />

            {/* Crisp Outer Contrast Halo (Ensures Visibility Across All Contrast Transitions) */}
            <circle
              cx="11"
              cy="11"
              r="8.8"
              stroke="var(--loupe-halo, rgba(36, 25, 20, 0.52))"
              strokeWidth="0.85"
            />

            {/* Thin Precision Adaptive Rim */}
            <circle
              cx="11"
              cy="11"
              r="8.2"
              stroke="var(--loupe-primary, #E5D0AE)"
              strokeWidth="1.35"
              className="atelier-loupe-rim"
            />

            {/* State 2 (Hover): Brightened Rim Accent */}
            <circle
              cx="11"
              cy="11"
              r="8.2"
              stroke="var(--loupe-accent, #FAF6F0)"
              strokeWidth="1.45"
              className="atelier-loupe-hover-glow"
            />

            {/* Delicate Inner Optical Arc Highlight */}
            <path
              d="M6.4 8.6 A5.2 5.2 0 0 1 8.8 6.2"
              stroke="var(--loupe-spec, rgba(250, 246, 240, 0.72))"
              strokeWidth="0.85"
              strokeLinecap="round"
            />

            {/* 4 Whisper-Thin 2px Drafting Crosshair Ticks (N / S / E / W) */}
            <g
              className="atelier-loupe-ticks"
              stroke="var(--loupe-tick, #E5D0AE)"
              strokeOpacity="0.88"
              strokeWidth="0.95"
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
              r="1.4"
              fill="var(--loupe-dot, #E5D0AE)"
              stroke="var(--loupe-halo, #241914)"
              strokeWidth="0.55"
              className="atelier-loupe-hotspot"
            />
          </svg>
        </div>
      </div>
    </>,
    fullscreenContainer ?? document.body,
  );
};
