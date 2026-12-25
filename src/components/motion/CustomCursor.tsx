import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
}

type CursorVisualState = 'default' | 'hover' | 'click' | 'active' | 'text';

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
  view: 'Lihat',
  lihat: 'Lihat',
  archive: 'Lihat',
  dossier: 'Lihat',
  about: 'Lihat',
  skills: 'Lihat',
  open: 'Buka',
  buka: 'Buka',
  cv: 'Buka',
  pdf: 'Buka',
  print: 'Cetak',
  talk: 'Buka',
  contact: 'Buka',
  index: 'Cari',
  home: 'Beranda',
  top: 'Atas',
  play: 'Main',
  main: 'Main',
  copy: 'Salin',
  salin: 'Salin',
  zoom: 'Perbesar',
};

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
 * Quiet-Luxury Architectural "Precision Loupe" Cursor (Desktop Fine-Pointer Only, Single rAF, 0 React Re-Renders):
 * - Precision Loupe crosshair at exact `(11, 11)` hotspot.
 * - `Lag Ring`: 34px 1px Brushed Champagne ring trailing with `dt`-normalized `0.15` damping.
 * - `View Label`: Smoothly morphs the trailing ring into a sleek Roasted-Chocolate/Champagne
 *   micro-pill on `[data-cursor-label]` / focal targets ("Lihat", "Buka", "Main", "Salin").
 * - `Click Ripple`: 1 pooled DOM ring firing a calm 280ms Champagne hairline ripple on pointerdown.
 * - `Text Select`: Transitions the loupe into a slender Champagne vertical hairline on text & inputs.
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
    }
    const ringEl = lagRingRef.current;
    if (ringEl) {
      ringEl.dataset.ringMode = 'idle';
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
    let activeLabel = '';
    let targetX = -120;
    let targetY = -120;
    let ringX = -120;
    let ringY = -120;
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
      const labelEl = labelTextRef.current;
      const nextState: CursorVisualState = isPressed ? 'click' : baseState;

      if (el) {
        el.style.opacity = isVisible ? '1' : '0';
        if (el.dataset.cursorState !== nextState) {
          el.dataset.cursorState = nextState;
        }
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
      ringX += (targetX - ringX) * alpha;
      ringY += (targetY - ringY) * alpha;

      const ringEl = lagRingRef.current;
      if (ringEl) {
        ringEl.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
      }

      if (Math.abs(targetX - ringX) > 0.18 || Math.abs(targetY - ringY) > 0.18) {
        rafId = window.requestAnimationFrame(stepFrame);
      } else {
        ringX = targetX;
        ringY = targetY;
        if (ringEl) {
          ringEl.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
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
      }
      ensureLoop();

      const nextBase = resolveBaseState(target);
      const nextLabel = nextBase === 'hover' ? resolveCursorLabel(target) : '';
      if (
        nextBase !== baseState ||
        nextLabel !== activeLabel ||
        cursorRef.current?.style.opacity !== '1'
      ) {
        baseState = nextBase;
        activeLabel = nextLabel;
        syncDomState();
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
    };

    const handleLeave = () => {
      setCursorActiveClass(false);
      isVisible = false;
      isPressed = false;
      baseState = 'default';
      activeLabel = '';
      stopLoop();
      syncDomState();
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
      {/* Pooled Single-Element Click Ripple (280ms Champagne Hairline Ring, Zero DOM Churn) */}
      <div
        ref={rippleRef}
        aria-hidden="true"
        data-ripple-pulse="idle"
        style={{ transform: 'translate3d(-120px, -120px, 0)' }}
        className="atelier-click-ripple-host pointer-events-none fixed top-0 left-0 z-[9998] will-change-transform"
      >
        <span className="atelier-click-ripple-ring block rounded-full border border-[#E5D0AE]" />
      </div>

      {/* Trailing Lag Ring & Morphed View-Label Micro-Pill */}
      <div
        ref={lagRingRef}
        aria-hidden="true"
        data-ring-mode="idle"
        style={{
          opacity: 0,
          transform: 'translate3d(-120px, -120px, 0)',
        }}
        className="atelier-lag-ring-host pointer-events-none fixed top-0 left-0 z-[9999] will-change-transform"
      >
        <div className="atelier-lag-ring-body flex items-center justify-center rounded-full">
          <span
            ref={labelTextRef}
            className="atelier-lag-ring-label font-mono text-[9.5px] tracking-[0.18em] uppercase font-medium whitespace-nowrap text-[#FAF6F0]"
          />
        </div>
      </div>

      {/* Exact-Hotspot Architectural Precision Loupe + Text-Select Hairline */}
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
        {/* Text Select Mode: Slender Champagne Vertical Hairline */}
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
            <defs>
              <linearGradient
                id="precisionLoupeRim"
                x1="3"
                y1="3"
                x2="19"
                y2="19"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#E5D0AE" />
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
                stroke="#E5D0AE"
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
              fill="#241914"
              stroke="#E5D0AE"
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
              stroke="#E5D0AE"
              strokeWidth="0.45"
            />

            {/* Subtle Dark Smoked Optical Glass Interior (100% Legible Underneath) */}
            <circle cx="11" cy="11" r="8.2" fill="rgba(27, 18, 14, 0.18)" />

            {/* Crisp Outer Contrast Halo (Ensures Visibility on Both Light & Dark Surfaces) */}
            <circle
              cx="11"
              cy="11"
              r="8.8"
              stroke="#241914"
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
              stroke="#E5D0AE"
              strokeWidth="1.45"
              className="atelier-loupe-hover-glow"
            />

            {/* Delicate Inner Optical Arc Highlight */}
            <path
              d="M6.4 8.6 A5.2 5.2 0 0 1 8.8 6.2"
              stroke="#FAF6F0"
              strokeOpacity="0.72"
              strokeWidth="0.85"
              strokeLinecap="round"
            />

            {/* 4 Whisper-Thin 2px Drafting Crosshair Ticks (N / S / E / W) */}
            <g
              className="atelier-loupe-ticks"
              stroke="#E5D0AE"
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
              fill="#E5D0AE"
              stroke="#241914"
              strokeWidth="0.55"
            />
          </svg>
        </div>
      </div>
    </>,
    fullscreenContainer ?? document.body,
  );
};
