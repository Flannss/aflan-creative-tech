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
 * Unified Single-Layer 120 FPS Precision Loupe Cursor (Desktop Fine-Pointer Only):
 * - Zero trailing circles, zero duplicate halos, zero click-ripple rings.
 * - Cleanly morphs in-place (`180ms`, GPU transform/opacity) into a compact label pill
 *   when `[data-cursor-label]` is hovered, or scales `1.12` on standard interactive targets.
 * - Fades out cleanly over text inputs so the native I-beam cursor takes over seamlessly.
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

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        return;
      }

      const target = e.target as HTMLElement | null;
      if (target?.closest(NATIVE_CURSOR_SELECTOR)) {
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
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const target = e.target as HTMLElement | null;
      if (target?.closest(NATIVE_CURSOR_SELECTOR)) return;
      isPressed = true;
      syncDomState();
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
      {/* Single Unified Precision Loupe (Clean Hollow Glass + Slender Handle — Zero Extra Circles) */}
      <div className="atelier-loupe-shell">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible"
        >
          {/* Slender Chamfered Handle (45deg Lower-Right) */}
          <line
            x1="15.2"
            y1="15.2"
            x2="21.6"
            y2="21.6"
            stroke="var(--loupe-primary, #E5D0AE)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Subtle Contrast Backing Ring for Crisp Visibility Over Images */}
          <circle
            cx="9.5"
            cy="9.5"
            r="7.4"
            stroke="var(--loupe-halo, rgba(36, 25, 20, 0.48))"
            strokeWidth="1"
          />
          {/* Clean Hollow Loupe Glass Rim */}
          <circle
            cx="9.5"
            cy="9.5"
            r="6.8"
            fill="var(--loupe-glass, rgba(27, 18, 14, 0.08))"
            stroke="var(--loupe-primary, #E5D0AE)"
            strokeWidth="1.45"
          />
          {/* Whisper Optical Specular Arc */}
          <path
            d="M5.9 7.6 A4.2 4.2 0 0 1 7.8 5.7"
            stroke="var(--loupe-spec, rgba(250, 246, 240, 0.65))"
            strokeWidth="0.85"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* In-Place Morphed Compact Pill (Appears ONLY when loupe morphs into a labeled target) */}
      <div className="atelier-loupe-pill">
        <span
          ref={labelTextRef}
          className="font-mono text-[9.5px] tracking-[0.15em] uppercase font-medium whitespace-nowrap"
        />
      </div>
    </div>,
    fullscreenContainer ?? document.body,
  );
};
