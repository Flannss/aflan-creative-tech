import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Eye,
  FileText,
  Rotate3d,
} from 'lucide-react';
import type { ProjectEntry } from '@/data/projects';
import { TypographicDossierPlate } from '@/components/projects/TypographicDossierPlate';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { EASE_LUXURY } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface SpatialProjectsRingProps {
  projects: readonly ProjectEntry[];
  onInspect: (project: ProjectEntry) => void;
  onOpenSatuRuangPdf?: () => void;
  onResetFilters?: () => void;
}

function wrapIndex(idx: number, count: number): number {
  if (count <= 0) return 0;
  return ((idx % count) + count) % count;
}

function shortestSignedDelta(itemIndex: number, currentFloat: number, count: number): number {
  if (count <= 1) return 0;
  let diff = itemIndex - currentFloat;
  if (count >= 3) {
    const half = count / 2;
    while (diff > half) diff -= count;
    while (diff < -half) diff += count;
  }
  return diff;
}

function clampValue(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

interface CardVisualProps {
  project: ProjectEntry;
  eager?: boolean;
}

const SpatialMediaPlate: React.FC<CardVisualProps> = ({ project, eager = false }) => {
  if (!project.previewImage) {
    return (
      <TypographicDossierPlate
        project={project}
        compact
        className="w-full h-full border-0 rounded-xl overflow-hidden"
      />
    );
  }

  if (project.previewImageFit === 'contain') {
    return (
      <div className="relative w-full h-full rounded-xl overflow-hidden border border-[#E5D0AE]/35 bg-linear-to-br from-[#FAF6F0] via-[#EFE6D8] to-[#E5D0AE]/70 flex items-center justify-center p-5 sm:p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
        <SmoothImage
          src={project.previewImage}
          alt={project.previewCaption}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          style={{ objectPosition: project.previewObjectPosition ?? 'center' }}
          className="max-h-[122px] sm:max-h-[146px] w-auto object-contain select-none pointer-events-none"
        />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden border border-[#E5D0AE]/16 bg-[#241914]">
      <SmoothImage
        src={project.previewImage}
        alt={project.previewCaption}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        style={{ objectPosition: project.previewObjectPosition ?? 'center' }}
        className="w-full h-full object-cover select-none pointer-events-none"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_0_1px_rgba(229,208,174,0.14)] bg-linear-to-t from-[#1B120E]/42 via-transparent to-[#1B120E]/12"
      />
    </div>
  );
};

/**
 * Pure CSS 3D `SPASIAL` Depth-Sorted Coverflow Arc (100% DOM + GPU CSS transforms):
 * - Eliminates Z-plane piercing by projecting each card with `perspective(1200px)` in a flat
 *   depth-sorted stacking stage (`zIndex = 50 - round(|offset| * 10)`), wide lateral spread,
 *   and rear-card culling (`opacity = 0` beyond `|offset| > 1.65`, `pointerEvents = 'none'` beyond `1.45`).
 * - Input-driven stillness (`Ombry`): 0 idle RAF ticks, damped inertia (`0.92`) on drag release,
 *   and `touch-action: pan-y` so vertical scroll never traps.
 * - Handles `0`, `1`, `2`, and `3+` filtered items cleanly + ergonomic mobile swipe carousel `<768px`.
 */
export const SpatialProjectsRing: React.FC<SpatialProjectsRingProps> = ({
  projects,
  onInspect,
  onOpenSatuRuangPdf,
  onResetFilters,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isTabletOrDesktop = useMediaQuery('(min-width: 768px)');
  const isLargeDesktop = useMediaQuery('(min-width: 1024px)');
  const count = projects.length;

  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [mobileDirection, setMobileDirection] = useState<1 | -1>(1);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const safeActiveIdx = count > 0 ? Math.min(activeIdx, count - 1) : 0;
  const activeProject = projects[safeActiveIdx] ?? null;

  // Direct DOM refs for 60–120 FPS updates (0 React re-renders during drag/inertia)
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const floatIndexRef = useRef<number>(0);
  const targetIndexRef = useRef<number | null>(0);
  const velocityRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);

  const dragActiveRef = useRef<boolean>(false);
  const dragPointerIdRef = useRef<number | null>(null);
  const dragStartXRef = useRef<number>(0);
  const dragLastXRef = useRef<number>(0);
  const dragLastTimeRef = useRef<number>(0);
  const dragMovedRef = useRef<boolean>(false);

  const touchStartXRef = useRef<number>(0);
  const touchStartYRef = useRef<number>(0);

  const applyDesktopTransforms = useCallback(
    (currentFloat: number) => {
      if (count <= 0) return;

      const cardSpread = isLargeDesktop ? 360 : 300;

      for (let i = 0; i < count; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;

        if (count === 1) {
          el.style.transform =
            'perspective(1200px) translate3d(0px, 0px, 0px) rotateY(0deg) scale(1)';
          el.style.opacity = '1';
          el.style.zIndex = '50';
          el.style.pointerEvents = 'auto';
          el.style.visibility = 'visible';
          continue;
        }

        if (count === 2) {
          const offset = i - currentFloat;
          const absOffset = Math.abs(offset);
          const x = offset * (isLargeDesktop ? 345 : 290);
          const z = -absOffset * 120;
          const rotY = clampValue(-offset * 20, -28, 28);
          const scale = Math.max(0.84, 1 - absOffset * 0.12);
          const opacity = Math.max(0.48, 1 - absOffset * 0.36);

          el.style.transform = `perspective(1200px) translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.zIndex = String(50 - Math.round(absOffset * 10));
          el.style.pointerEvents = 'auto';
          el.style.visibility = 'visible';
          continue;
        }

        // Clean Depth-Sorted Curved Coverflow Arc for 3+ projects (Zero Z-intersection)
        const offset = shortestSignedDelta(i, currentFloat, count);
        const absOffset = Math.abs(offset);

        // Smooth curved spread pushes flanking cards cleanly outside the front card width
        const x = Math.tanh(offset * 0.78) * cardSpread * 1.48;
        const z = -absOffset * 140;
        const scale = Math.max(0.76, 1 - absOffset * 0.14);
        const rotY = clampValue(-offset * 24, -36, 36);
        const opacity =
          absOffset > 1.65 ? 0 : Math.max(0.32, 1 - absOffset * 0.42);
        const zIndex = 50 - Math.round(absOffset * 10);

        el.style.transform = `perspective(1200px) translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.pointerEvents = absOffset > 1.45 ? 'none' : 'auto';
        el.style.visibility = absOffset > 1.75 ? 'hidden' : 'visible';
      }
    },
    [count, isLargeDesktop],
  );

  const stopPhysics = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const syncNearestActive = useCallback(
    (floatVal: number) => {
      if (count <= 0) return;
      const snapped =
        count >= 3
          ? wrapIndex(Math.round(floatVal), count)
          : clampValue(Math.round(floatVal), 0, count - 1);
      setActiveIdx((prev) => (prev === snapped ? prev : snapped));
    },
    [count],
  );

  const runPhysicsStep = useCallback(
    (now: number) => {
      rafRef.current = null;
      if (count <= 1) return;

      const dt = Math.min(
        0.05,
        lastFrameTimeRef.current > 0 ? (now - lastFrameTimeRef.current) / 1000 : 1 / 60,
      );
      lastFrameTimeRef.current = now;
      const frames = dt * 60;

      if (!dragActiveRef.current) {
        if (targetIndexRef.current !== null) {
          const diff = targetIndexRef.current - floatIndexRef.current;
          const step = diff * (1 - Math.pow(0.84, frames));
          floatIndexRef.current += step;
          velocityRef.current = 0;

          if (Math.abs(diff) < 0.002) {
            floatIndexRef.current = targetIndexRef.current;
            if (count >= 3) {
              floatIndexRef.current = wrapIndex(floatIndexRef.current, count);
            }
            targetIndexRef.current = null;
            applyDesktopTransforms(floatIndexRef.current);
            syncNearestActive(floatIndexRef.current);
            return;
          }
        } else if (Math.abs(velocityRef.current) > 0.0008) {
          floatIndexRef.current += velocityRef.current * frames;
          velocityRef.current *= Math.pow(0.92, frames);

          if (count === 2) {
            if (floatIndexRef.current < -0.15) {
              floatIndexRef.current = -0.15;
              velocityRef.current = 0;
            } else if (floatIndexRef.current > 1.15) {
              floatIndexRef.current = 1.15;
              velocityRef.current = 0;
            }
          }

          if (Math.abs(velocityRef.current) <= 0.006) {
            const nearest =
              count >= 3
                ? Math.round(floatIndexRef.current)
                : clampValue(Math.round(floatIndexRef.current), 0, count - 1);
            targetIndexRef.current = nearest;
            velocityRef.current = 0;
          }
        } else {
          return;
        }
      }

      applyDesktopTransforms(floatIndexRef.current);
      syncNearestActive(floatIndexRef.current);
      rafRef.current = window.requestAnimationFrame(runPhysicsStep);
    },
    [applyDesktopTransforms, count, syncNearestActive],
  );

  const kickPhysics = useCallback(() => {
    if (rafRef.current !== null || !isTabletOrDesktop) return;
    lastFrameTimeRef.current = 0;
    rafRef.current = window.requestAnimationFrame(runPhysicsStep);
  }, [isTabletOrDesktop, runPhysicsStep]);

  const navigateToIndex = useCallback(
    (nextIdx: number, dirHint?: 1 | -1) => {
      if (count <= 0) return;
      const clamped =
        count >= 3 ? wrapIndex(nextIdx, count) : clampValue(nextIdx, 0, count - 1);
      if (dirHint) {
        setMobileDirection(dirHint);
      } else {
        setMobileDirection(clamped >= safeActiveIdx ? 1 : -1);
      }
      setActiveIdx(clamped);

      if (!isTabletOrDesktop) return;

      if (prefersReducedMotion) {
        stopPhysics();
        floatIndexRef.current = clamped;
        targetIndexRef.current = null;
        velocityRef.current = 0;
        applyDesktopTransforms(clamped);
        return;
      }

      const delta = shortestSignedDelta(clamped, floatIndexRef.current, count);
      targetIndexRef.current = floatIndexRef.current + delta;
      velocityRef.current = 0;
      kickPhysics();
    },
    [
      applyDesktopTransforms,
      count,
      isTabletOrDesktop,
      kickPhysics,
      prefersReducedMotion,
      safeActiveIdx,
      stopPhysics,
    ],
  );

  const handleStep = useCallback(
    (delta: 1 | -1) => {
      if (count <= 1) return;
      if (count === 2) {
        navigateToIndex(safeActiveIdx === 0 ? 1 : 0, delta);
        return;
      }
      navigateToIndex(wrapIndex(safeActiveIdx + delta, count), delta);
    },
    [count, navigateToIndex, safeActiveIdx],
  );

  // Re-sync deterministic rest layout on list filter/breakpoint change
  useEffect(() => {
    stopPhysics();
    const clamped = count > 0 ? Math.min(safeActiveIdx, count - 1) : 0;
    floatIndexRef.current = clamped;
    targetIndexRef.current = null;
    velocityRef.current = 0;
    if (isTabletOrDesktop) {
      applyDesktopTransforms(clamped);
    }
    return () => stopPhysics();
  }, [applyDesktopTransforms, count, isTabletOrDesktop, safeActiveIdx, stopPhysics]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isTabletOrDesktop || count <= 1) return;
    if ((e.target as HTMLElement).closest('button, a')) return;

    dragActiveRef.current = true;
    dragPointerIdRef.current = e.pointerId;
    dragStartXRef.current = e.clientX;
    dragLastXRef.current = e.clientX;
    dragLastTimeRef.current = performance.now();
    dragMovedRef.current = false;
    targetIndexRef.current = null;
    velocityRef.current = 0;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    kickPhysics();
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragActiveRef.current || dragPointerIdRef.current !== e.pointerId) return;
    const now = performance.now();
    const dx = e.clientX - dragLastXRef.current;
    const dtMs = Math.max(8, now - dragLastTimeRef.current);

    if (Math.abs(e.clientX - dragStartXRef.current) > 6) {
      dragMovedRef.current = true;
    }

    const indexShift = -dx / 280;
    floatIndexRef.current += indexShift;
    if (count === 2) {
      floatIndexRef.current = clampValue(floatIndexRef.current, -0.2, 1.2);
    }

    velocityRef.current = (indexShift / dtMs) * 16.67;
    dragLastXRef.current = e.clientX;
    dragLastTimeRef.current = now;
    applyDesktopTransforms(floatIndexRef.current);
    syncNearestActive(floatIndexRef.current);
  };

  const finishDesktopDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragActiveRef.current || dragPointerIdRef.current !== e.pointerId) return;
    dragActiveRef.current = false;
    dragPointerIdRef.current = null;
    setIsDragging(false);

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (Math.abs(velocityRef.current) < 0.01) {
      const nearest =
        count >= 3
          ? Math.round(floatIndexRef.current)
          : clampValue(Math.round(floatIndexRef.current), 0, count - 1);
      targetIndexRef.current = nearest;
      velocityRef.current = 0;
    }
    kickPhysics();
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleStep(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleStep(1);
    }
  };

  if (count === 0) {
    return (
      <div className="surface-atelier-bevel max-w-xl mx-auto my-6 p-8 rounded-2xl text-center space-y-4">
        <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#E5D0AE]">
          RUANG SPASIAL KOSONG
        </p>
        <p className="font-sans text-sm text-[#EFE6D8]/80">
          Tidak ada karya yang cocok dengan filter atau pencarian saat ini.
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="btn-atelier-primary inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-full bg-[#E5D0AE] text-[#241914] font-mono text-[10.5px] uppercase tracking-[0.15em] font-medium hover:bg-[#FAF6F0] transition-colors cursor-pointer"
          >
            Tampilkan Semua Karya
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      tabIndex={0}
      onKeyDown={handleStageKeyDown}
      aria-label="Galeri spasial 3D proyek. Gunakan tombol panah kiri atau kanan untuk berganti karya."
      className="space-y-6 focus-visible:outline-2 focus-visible:outline-[#E5D0AE] rounded-2xl"
    >
      {/* Top Contextual Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.18em] uppercase text-[#B9A38A]">
        <span className="inline-flex items-center gap-2 text-[#E5D0AE]">
          <Rotate3d className="size-3.5 shrink-0" aria-hidden="true" />
          <span>MODE SPASIAL · KURVA 3D</span>
        </span>
        <span className="hidden md:inline">
          {count > 1
            ? 'GESER HORIZONTAL, KLIK KARTU SAMPING, ATAU TEKAN ← / →'
            : 'MENAMPILKAN 1 KARYA TERFILTER'}
        </span>
        <span className="md:hidden">
          {count > 1 ? 'USAP KIRI / KANAN UNTUK GANTI KARYA' : '1 KARYA TERFILTER'}
        </span>
      </div>

      {/* DESKTOP (`>= 768px`): Zero-Collision Depth-Sorted Curved 3D Exhibition Arc */}
      {isTabletOrDesktop ? (
        <div
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={finishDesktopDrag}
          onPointerCancel={finishDesktopDrag}
          style={{ touchAction: 'pan-y' }}
          className={`relative w-full min-h-[430px] lg:min-h-[470px] overflow-x-clip flex items-center justify-center rounded-2xl border border-[#E5D0AE]/14 bg-linear-to-b from-[#241914] via-[#1C120E] to-[#241914] select-none ${
            count > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'
          }`}
        >
          {/* Subtle Architectural Stage Hairline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 bottom-7 h-px bg-linear-to-r from-transparent via-[#E5D0AE]/20 to-transparent"
          />

          {/* Flat Stacking Stage Ensures Strict `zIndex` Depth Sorting (Zero Z-Plane Intersection) */}
          <div className="relative w-[340px] lg:w-[410px] h-[320px] lg:h-[360px]">
            {projects.map((project, idx) => {
              const isFront = idx === safeActiveIdx;
              return (
                <div
                  key={project.slug}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  onClick={() => {
                    if (dragMovedRef.current) {
                      dragMovedRef.current = false;
                      return;
                    }
                    if (!isFront) {
                      navigateToIndex(idx);
                    } else {
                      onInspect(project);
                    }
                  }}
                  onMouseEnter={() => prefetchRoute(`/projects/${project.slug}`)}
                  data-cursor-label={isFront ? 'closer' : 'Fokus'}
                  className={`absolute inset-0 rounded-2xl border bg-[#241914] overflow-hidden flex flex-col will-change-[transform,opacity] transition-[border-color,box-shadow] duration-250 cursor-pointer ${
                    isFront
                      ? 'border-[#E5D0AE]/60 shadow-[0_24px_48px_-18px_rgba(8,4,2,0.86)]'
                      : 'border-[#E5D0AE]/16 hover:border-[#E5D0AE]/42'
                  }`}
                >
                  <div className="bezel-window-bar shrink-0">
                    <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#E5D0AE] tabular-nums">
                      {project.index} · {project.showcaseGroup}
                    </span>
                    <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#B9A38A]">
                      {project.year}
                    </span>
                  </div>

                  <div className="flex-1 min-h-0 p-3 bg-[#1B120E]">
                    <SpatialMediaPlate project={project} eager={idx === 0} />
                  </div>

                  {/* Crisp Metadata Emphasized Strictly on Front Card (Subdued on Flanks) */}
                  <div
                    className={`px-4 py-3 bg-[#241914] border-t border-[#E5D0AE]/12 flex items-center justify-between gap-3 transition-opacity duration-250 ${
                      isFront ? 'opacity-100' : 'opacity-45'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-serif text-base lg:text-lg font-light text-[#FAF6F0] truncate">
                        {project.title}
                      </p>
                      <p className="font-mono text-[9px] tracking-[0.13em] uppercase text-[#C29868] truncate">
                        {project.role}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[9px] tracking-[0.14em] uppercase text-[#E5D0AE]/85">
                      {isFront ? 'Aktif' : 'Pilih'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* MOBILE (`< 768px`): Ergonomic 3D Perspective Swipe Stage (0 Overflow at 360px) */
        <div
          style={{ perspective: '1000px', touchAction: 'pan-y' }}
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? 0;
            touchStartYRef.current = e.touches[0]?.clientY ?? 0;
          }}
          onTouchEnd={(e) => {
            if (count <= 1) return;
            const endX = e.changedTouches[0]?.clientX ?? 0;
            const endY = e.changedTouches[0]?.clientY ?? 0;
            const dx = endX - touchStartXRef.current;
            const dy = endY - touchStartYRef.current;
            if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
              handleStep(dx < 0 ? 1 : -1);
            }
          }}
          className="relative w-full overflow-x-clip"
        >
          <AnimatePresence mode="wait" initial={false}>
            {activeProject && (
              <motion.article
                key={activeProject.slug}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        x: mobileDirection * 32,
                        rotateY: mobileDirection * -12,
                        scale: 0.94,
                      }
                }
                animate={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        x: mobileDirection * -32,
                        rotateY: mobileDirection * 12,
                        scale: 0.94,
                      }
                }
                transition={{ duration: 0.28, ease: EASE_LUXURY }}
                className="rounded-2xl border border-[#E5D0AE]/28 bg-[#241914] overflow-hidden shadow-[0_16px_34px_-16px_rgba(10,6,4,0.68)] will-change-[transform,opacity]"
              >
                <div className="bezel-window-bar">
                  <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#E5D0AE] tabular-nums">
                    {activeProject.index} · {activeProject.showcaseGroup}
                  </span>
                  <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#B9A38A]">
                    {activeProject.statusBadge}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onInspect(activeProject)}
                  aria-label={`Lihat lebih dekat ${activeProject.title}`}
                  className="block w-full aspect-[16/10] bg-[#1B120E] p-3 text-left cursor-zoom-in"
                >
                  <SpatialMediaPlate project={activeProject} eager />
                </button>
              </motion.article>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Focused Project Editorial Deck + Crisp Navigation Controls */}
      {activeProject && (
        <div className="rounded-2xl border border-[#E5D0AE]/18 bg-[#241914] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-[#C29868]">
              <span>{activeProject.role}</span>
              <span aria-hidden="true" className="text-[#7A5C3E]">·</span>
              <span className="text-[#B9A38A]">{activeProject.yearLabel}</span>
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-light text-[#FAF6F0] leading-snug">
              {activeProject.title}
            </h2>
            <p className="font-sans text-xs sm:text-sm text-[#EFE6D8]/80 leading-relaxed line-clamp-2 max-w-[64ch]">
              {activeProject.summary}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between lg:justify-end gap-3 shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onInspect(activeProject)}
                data-cursor-label="closer"
                className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full border border-[#E5D0AE]/35 bg-[#302119] text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
              >
                <Eye className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Lihat Lebih Dekat</span>
              </button>

              {activeProject.slug === 'satu-ruang-creative' && onOpenSatuRuangPdf && (
                <button
                  type="button"
                  onClick={onOpenSatuRuangPdf}
                  data-cursor-label="Buka PDF"
                  className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full border border-[#E5D0AE]/26 text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[10px] tracking-[0.13em] uppercase transition-colors cursor-pointer"
                >
                  <FileText className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>PDF</span>
                </button>
              )}

              <Link
                to={`/projects/${activeProject.slug}`}
                data-cursor-label="Buka ↗"
                onMouseEnter={() => prefetchRoute(`/projects/${activeProject.slug}`)}
                className="btn-atelier-primary inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-[#E5D0AE] text-[#241914] hover:bg-[#FAF6F0] font-mono text-[10.5px] tracking-[0.14em] uppercase font-medium transition-colors"
              >
                <span>Buka Studi Kasus</span>
                <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>

            {count > 1 && (
              <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 sm:border-l border-[#E5D0AE]/14 sm:pl-3">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label="Karya sebelumnya"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full border border-[#E5D0AE]/28 bg-[#1B120E] text-[#E5D0AE] hover:border-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </button>
                <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#E5D0AE] tabular-nums min-w-[54px] text-center">
                  {String(safeActiveIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label="Karya berikutnya"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full border border-[#E5D0AE]/28 bg-[#1B120E] text-[#E5D0AE] hover:border-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] transition-colors cursor-pointer"
                >
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
