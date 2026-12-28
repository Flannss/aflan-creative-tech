import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { useCanHoverFine } from '@/hooks/useMediaQuery';

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
}

type CursorVisualState = 'default' | 'hover' | 'label' | 'click';
type CursorSurfaceTone = 'dark' | 'light';

function getActiveFullscreenElement(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const doc = document as FullscreenDocument;
  const el = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
  return el instanceof HTMLElement ? el : null;
}

const CURSOR_CLASS = 'aflan-cursor-active';
const NATIVE_CURSOR_SELECTOR =
  'input[type="text"], input[type="email"], input[type="search"], input[type="password"], input[type="url"], input[type="tel"], input[type="number"], textarea, select, [contenteditable="true"], [data-cursor-native="true"], iframe, object, embed, input[type="file"], input[type="color"]';
const HOVER_TARGET_SELECTOR =
  'a, button, [role="button"], label[for], [tabindex]:not([tabindex="-1"]), [data-cursor], [data-cursor-label], article[role="button"]';
const MAGNETIC_SELECTOR = '[data-magnetic="true"]';
const MAX_MAGNETIC_PULL = 4;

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
  cv: 'CV',
  pdf: 'Buka PDF',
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
  closer: 'Inspeksi ↗',
};

const LIGHT_CLASS_REGEX =
  /\b(bg-\[#FAF6F0\]|bg-\[#EFE6D8\]|bg-\[#F4EDE2\]|bg-\[#FAF7F1\]|bg-\[#FDFBF7\]|bg-\[#F3ECE0\]|bg-ivory|bg-offwhite|bg-warm-almond|bg-warm-paper|surface-warm-stationery|surface-inset-well-light|glass-liquid-lens-light)\b/;
const DARK_CLASS_REGEX =
  /\b(bg-\[#241914\]|bg-\[#302119\]|bg-\[#1B120E\]|bg-\[#211814\]|bg-\[#33241C\]|bg-\[#2A1D16\]|bg-obsidian|bg-espresso|bg-warm-atelier|surface-atelier-bevel|surface-dossier-folio|surface-inset-well|glass-atelier-sheet|glass-liquid-lens)\b/;

function resolveCursorLabel(target: HTMLElement | null): string {
  if (!target) return '';
  const labeledEl = target.closest<HTMLElement>('[data-cursor-label], [data-cursor]');
  if (!labeledEl) return '';

  const explicit = labeledEl.dataset.cursorLabel?.trim();
  if (explicit) {
    return CURSOR_LABEL_MAP[explicit.toLowerCase()] ?? explicit;
  }

  const fallback = labeledEl.dataset.cursor?.trim();
  if (!fallback || fallback.toLowerCase() === 'active') return '';
  return CURSOR_LABEL_MAP[fallback.toLowerCase()] ?? '';
}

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
 * Adaptive Precision Reticle Cursor (120 FPS rAF, Desktop Fine-Pointer Only):
 * - Single-core `22x22` architectural crosshair ring with 4 micro cardinal ticks + `3px` pinpoint
 *   (Champagne `#E5D0AE` on dark, Espresso `#241914` on light; ZERO lagging duplicate circles).
 * - Morphs cleanly in-place (`180ms`) into an editorial View Label Pill on `[data-cursor-label]`.
 * - Gently pulls `[data-magnetic="true"]` buttons (max `4px` GPU translate3d, resting hitbox locked).
 * - Triggers ONE crisp, fast-fading (`280ms`) Champagne hairline click ripple on `pointerdown`.
 * - Fades out over native text inputs and never mounts on touch/coarse-pointer devices.
 */
export const CustomCursor: React.FC = () => {
  const { pathname } = useLocation();
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const isTouchPrimary =
    typeof window !== 'undefined' &&
    (window.matchMedia('(pointer: coarse)').matches ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  const enabled = canHoverFine && !isTouchPrimary && !prefersReducedMotion;

  const [fullscreenContainer, setFullscreenContainer] = useState<HTMLElement | null>(
    () => getActiveFullscreenElement(),
  );

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const labelTextRef = useRef<HTMLSpanElement | null>(null);
  const rippleRef = useRef<HTMLSpanElement | null>(null);
  const resetMagneticRef = useRef<(() => void) | null>(null);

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
    resetMagneticRef.current?.();
    const el = cursorRef.current;
    if (el) {
      el.dataset.cursorState = 'default';
      el.dataset.cursorTone = 'dark';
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
    let rafId = 0;
    let rippleFlip = false;
    let activeMagneticEl: HTMLElement | null = null;
    let magneticRestRect: DOMRect | null = null;

    const resetMagnetic = () => {
      if (activeMagneticEl) {
        activeMagneticEl.style.transform = '';
        activeMagneticEl = null;
        magneticRestRect = null;
      }
    };
    resetMagneticRef.current = resetMagnetic;

    const updateMagnetic = (target: HTMLElement | null, clientX: number, clientY: number) => {
      const nextMag = target?.closest<HTMLElement>(MAGNETIC_SELECTOR) ?? null;
      if (nextMag !== activeMagneticEl) {
        resetMagnetic();
        if (nextMag) {
          activeMagneticEl = nextMag;
          magneticRestRect = nextMag.getBoundingClientRect();
        }
      }
      if (activeMagneticEl && magneticRestRect) {
        const relX =
          ((clientX - magneticRestRect.left) / Math.max(1, magneticRestRect.width) - 0.5) * 2;
        const relY =
          ((clientY - magneticRestRect.top) / Math.max(1, magneticRestRect.height) - 0.5) * 2;
        const dx = Math.max(-MAX_MAGNETIC_PULL, Math.min(MAX_MAGNETIC_PULL, relX * MAX_MAGNETIC_PULL));
        const dy = Math.max(-MAX_MAGNETIC_PULL, Math.min(MAX_MAGNETIC_PULL, relY * MAX_MAGNETIC_PULL));
        activeMagneticEl.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      }
    };

    const setCursorActiveClass = (active: boolean) => {
      if (active) rootEl.classList.add(CURSOR_CLASS);
      else rootEl.classList.remove(CURSOR_CLASS);
    };

    const syncDomState = () => {
      const el = cursorRef.current;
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

      if (labelEl && labelEl.textContent !== activeLabel) {
        labelEl.textContent = activeLabel;
      }
    };

    const flushPosition = () => {
      rafId = 0;
      const el = cursorRef.current;
      if (el && isVisible) {
        el.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }
    };

    const schedulePosition = () => {
      if (!rafId && isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(flushPosition);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const triggerClickRipple = (x: number, y: number, tone: CursorSurfaceTone) => {
      const rippleEl = rippleRef.current;
      if (!rippleEl) return;
      rippleFlip = !rippleFlip;
      rippleEl.style.left = `${x}px`;
      rippleEl.style.top = `${y}px`;
      rippleEl.dataset.cursorTone = tone;
      rippleEl.dataset.ripple = rippleFlip ? 'a' : 'b';
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') {
        handleLeave();
        return;
      }

      const target = e.target as HTMLElement | null;
      if (target?.closest(NATIVE_CURSOR_SELECTOR)) {
        resetMagnetic();
        setCursorActiveClass(false);
        if (isVisible) {
          isVisible = false;
          isPressed = false;
          baseState = 'default';
          activeLabel = '';
          lastCheckedTarget = null;
          stopLoop();
          syncDomState();
        }
        return;
      }

      const wasHidden = !isVisible;
      setCursorActiveClass(true);
      isVisible = true;
      targetX = e.clientX;
      targetY = e.clientY;
      schedulePosition();
      updateMagnetic(target, e.clientX, e.clientY);

      if (target !== lastCheckedTarget || wasHidden) {
        lastCheckedTarget = target;
        const isInteractive = Boolean(target?.closest(HOVER_TARGET_SELECTOR));
        const nextLabel = isInteractive ? resolveCursorLabel(target) : '';
        const nextBase: Exclude<CursorVisualState, 'click'> = nextLabel
          ? 'label'
          : isInteractive
            ? 'hover'
            : 'default';
        const nextTone = resolveSurfaceTone(target);

        if (
          nextBase !== baseState ||
          nextLabel !== activeLabel ||
          nextTone !== surfaceTone ||
          wasHidden
        ) {
          baseState = nextBase;
          activeLabel = nextLabel;
          surfaceTone = nextTone;
          syncDomState();
        }
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') {
        handleLeave();
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target?.closest(NATIVE_CURSOR_SELECTOR)) return;
      isPressed = true;
      syncDomState();
      triggerClickRipple(e.clientX, e.clientY, surfaceTone);
    };

    const handlePointerUp = () => {
      if (!isPressed) return;
      isPressed = false;
      syncDomState();
    };

    const handleLeave = () => {
      resetMagnetic();
      setCursorActiveClass(false);
      isVisible = false;
      isPressed = false;
      baseState = 'default';
      activeLabel = '';
      lastCheckedTarget = null;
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
      if (target?.closest(NATIVE_CURSOR_SELECTOR)) {
        handleLeave();
      }
    };

    const handleEscapeReset = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      resetMagnetic();
      activeLabel = '';
      isPressed = false;
      baseState = 'default';
      lastCheckedTarget = null;
      syncDomState();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('scroll', resetMagnetic, { passive: true });
    window.addEventListener('blur', handleLeave);
    window.addEventListener('focusin', handleFocusIn, { passive: true });
    window.addEventListener('keydown', handleEscapeReset, { passive: true });
    document.addEventListener('pointerleave', handleLeave);
    document.addEventListener('mouseout', handleMouseOut);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      stopLoop();
      resetMagnetic();
      resetMagneticRef.current = null;
      setCursorActiveClass(false);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('scroll', resetMagnetic);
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
      <div
        ref={cursorRef}
        aria-hidden="true"
        data-cursor-state="default"
        data-cursor-tone="dark"
        style={{
          opacity: 0,
          transform: 'translate3d(-120px, -120px, 0)',
        }}
        className="atelier-reticle-root pointer-events-none fixed top-0 left-0 z-[10000] will-change-transform"
      >
        {/* Single-Core 22x22 Architectural Precision Reticle (4 Cardinal Ticks + 3px Center Pinpoint) */}
        <div className="atelier-reticle-shell">
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="overflow-visible"
          >
            {/* Subtle Contrast Backing Halo for Legibility Over Photos */}
            <circle
              cx="11"
              cy="11"
              r="7.6"
              stroke="var(--reticle-halo, rgba(36, 25, 20, 0.45))"
              strokeWidth="1.2"
            />
            {/* Crisp Primary Precision Ring */}
            <circle
              cx="11"
              cy="11"
              r="7"
              stroke="var(--reticle-primary, #E5D0AE)"
              strokeWidth="1.25"
            />
            {/* 4 Micro Cardinal Ticks */}
            <line
              x1="11"
              y1="0.8"
              x2="11"
              y2="3.2"
              stroke="var(--reticle-primary, #E5D0AE)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <line
              x1="11"
              y1="18.8"
              x2="11"
              y2="21.2"
              stroke="var(--reticle-primary, #E5D0AE)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <line
              x1="0.8"
              y1="11"
              x2="3.2"
              y2="11"
              stroke="var(--reticle-primary, #E5D0AE)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <line
              x1="18.8"
              y1="11"
              x2="21.2"
              y2="11"
              stroke="var(--reticle-primary, #E5D0AE)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            {/* Crisp 3px Center Pinpoint */}
            <circle
              cx="11"
              cy="11"
              r="1.5"
              fill="var(--reticle-primary, #E5D0AE)"
            />
          </svg>
        </div>

        {/* In-Place Morphed View Label Pill (Visible ONLY on labeled hover targets) */}
        <div className="atelier-reticle-pill">
          <span
            ref={labelTextRef}
            className="font-mono text-[9.5px] tracking-[0.15em] uppercase font-medium whitespace-nowrap"
          />
        </div>
      </div>

      {/* Single Fast-Fading (280ms) Champagne Click Ripple Ring (Auto-Fades to 0, Zero Lingering Circle) */}
      <span
        ref={rippleRef}
        aria-hidden="true"
        data-cursor-tone="dark"
        className="atelier-reticle-ripple pointer-events-none fixed z-[9999] rounded-full will-change-[transform,opacity]"
      />
    </>,
    fullscreenContainer ?? document.body,
  );
};
