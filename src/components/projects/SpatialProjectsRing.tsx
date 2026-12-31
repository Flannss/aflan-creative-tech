import React, { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Eye,
  FileText,
  Layers,
} from 'lucide-react';
import type { ProjectEntry } from '@/data/projects';
import { TypographicDossierPlate } from '@/components/projects/TypographicDossierPlate';
import { SmoothImage } from '@/components/ui/SmoothImage';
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

interface PlateVisualProps {
  project: ProjectEntry;
  eager?: boolean;
  compact?: boolean;
}

const ShowcaseMediaPlate: React.FC<PlateVisualProps> = ({
  project,
  eager = false,
  compact = false,
}) => {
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
      <div
        className={`relative w-full h-full rounded-xl overflow-hidden border border-[#E5D0AE]/35 bg-linear-to-br from-[#FAF6F0] via-[#EFE6D8] to-[#E5D0AE]/70 flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] ${
          compact ? 'p-3' : 'p-6 sm:p-8'
        }`}
      >
        <SmoothImage
          src={project.previewImage}
          alt={project.previewCaption}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          style={{ objectPosition: project.previewObjectPosition ?? 'center' }}
          className={`${
            compact ? 'max-h-[46px]' : 'max-h-[148px] sm:max-h-[190px]'
          } w-auto object-contain select-none pointer-events-none`}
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
        className="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_0_1px_rgba(229,208,174,0.14)] bg-linear-to-t from-[#1B120E]/40 via-transparent to-[#1B120E]/10"
      />
    </div>
  );
};

/**
 * Zero-Overlap Interactive Editorial `ETALASE` Showcase Stage (Pure 2D GPU, 0 Overlapping Boxes):
 * - Replaces overlapping CSS 3D rotated cards with 1 full-clarity featured stage paired with
 *   a synchronized horizontal thumbnail index strip below.
 * - Supports horizontal touch swipe, keyboard `←`/`→`, instant thumbnail click, and 0 idle RAF loops.
 * - Cleanly adapts across `0`, `1`, `2`, and `3+` filtered projects from `360px` mobile to `2xl` desktop.
 */
export const SpatialProjectsRing: React.FC<SpatialProjectsRingProps> = ({
  projects,
  onInspect,
  onOpenSatuRuangPdf,
  onResetFilters,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const count = projects.length;

  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const touchStartXRef = useRef<number>(0);
  const touchStartYRef = useRef<number>(0);

  const safeActiveIdx = count > 0 ? Math.min(activeIdx, count - 1) : 0;
  const activeProject = projects[safeActiveIdx] ?? null;

  const navigateTo = useCallback(
    (nextIdx: number, dirHint?: 1 | -1) => {
      if (count <= 0) return;
      const wrapped = wrapIndex(nextIdx, count);
      setDirection(dirHint ?? (wrapped >= safeActiveIdx ? 1 : -1));
      setActiveIdx(wrapped);
    },
    [count, safeActiveIdx],
  );

  const handleStep = useCallback(
    (delta: 1 | -1) => {
      if (count <= 1) return;
      navigateTo(safeActiveIdx + delta, delta);
    },
    [count, navigateTo, safeActiveIdx],
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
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
          ETALASE KOSONG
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
      onKeyDown={handleKeyDown}
      aria-label="Etalase interaktif proyek. Gunakan tombol panah kiri atau kanan untuk berganti karya."
      className="space-y-5 focus-visible:outline-2 focus-visible:outline-[#E5D0AE] rounded-2xl"
    >
      {/* Top Contextual Bar + Step Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE]">
          <Layers className="size-3.5 shrink-0" aria-hidden="true" />
          <span>MODE ETALASE · FOKUS PENUH</span>
        </div>

        {count > 1 && (
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Karya sebelumnya"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full border border-[#E5D0AE]/28 bg-[#241914] text-[#E5D0AE] hover:border-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] transition-colors cursor-pointer"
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
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full border border-[#E5D0AE]/28 bg-[#241914] text-[#E5D0AE] hover:border-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] transition-colors cursor-pointer"
            >
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Main Single-Focus Stage (Zero Overlapping Boxes, Swipe-Enabled on Mobile & Desktop) */}
      <div
        style={{ touchAction: 'pan-y' }}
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
        className="overflow-x-clip"
      >
        <AnimatePresence mode="wait" initial={false}>
          {activeProject && (
            <motion.article
              key={activeProject.slug}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * 20 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * -20 }
              }
              transition={{ duration: 0.24, ease: EASE_LUXURY }}
              className="rounded-2xl border border-[#E5D0AE]/24 bg-[#241914] overflow-hidden shadow-[0_18px_40px_-18px_rgba(10,6,4,0.65)] grid grid-cols-1 lg:grid-cols-12 items-stretch"
            >
              {/* Left (7 cols): Full-Clarity Editorial Matte Stage */}
              <div className="lg:col-span-7 bg-[#1B120E] border-b lg:border-b-0 lg:border-r border-[#E5D0AE]/14 flex flex-col">
                <div className="bezel-window-bar">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span aria-hidden="true" className="inline-flex items-center gap-1 shrink-0">
                      <span className="size-1.5 rounded-full bg-[#E5D0AE]/28" />
                      <span className="size-1.5 rounded-full bg-[#E5D0AE]/18" />
                      <span className="size-1.5 rounded-full bg-[#E5D0AE]/12" />
                    </span>
                    <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#E5D0AE] tabular-nums truncate">
                      {activeProject.index} · {activeProject.showcaseGroup}
                    </span>
                  </div>
                  <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#B9A38A] shrink-0">
                    {activeProject.statusBadge}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onInspect(activeProject)}
                  data-cursor-label="closer"
                  aria-label={`Lihat lebih dekat ${activeProject.title}`}
                  className="group relative flex-1 min-h-[240px] aspect-[16/10] w-full p-3.5 sm:p-5 text-left cursor-zoom-in"
                >
                  <ShowcaseMediaPlate project={activeProject} eager />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-6 right-6 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#241914]/92 border border-[#E5D0AE]/34 font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#E5D0AE]"
                  >
                    <Eye className="size-3" />
                    <span>Lihat Lebih Dekat</span>
                  </span>
                </button>
              </div>

              {/* Right (5 cols): Calm Editorial Dossier Details */}
              <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-6 min-w-0">
                <div className="space-y-4 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E5D0AE]/14 font-mono text-[10px] tracking-[0.16em] uppercase">
                    <span className="text-[#C29868] truncate">{activeProject.role}</span>
                    <span className="text-[#B9A38A] shrink-0">{activeProject.year}</span>
                  </div>

                  <div className="space-y-2.5">
                    <h2 className="font-serif text-2xl sm:text-[1.75rem] font-light leading-[1.16] text-[#FAF6F0]">
                      {activeProject.title}
                    </h2>
                    <p className="font-sans text-sm text-[#EFE6D8]/82 leading-[1.68]">
                      {activeProject.summary}
                    </p>
                  </div>

                  <div className="border-l-2 border-[#C29868]/65 pl-3.5 space-y-1">
                    <span className="block font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#C29868]">
                      FOKUS &amp; HASIL UTAMA
                    </span>
                    <p className="font-sans text-xs sm:text-[13px] text-[#EFE6D8]/78 leading-relaxed">
                      {activeProject.notableWork ?? activeProject.outcomes[0]}
                    </p>
                  </div>

                  <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#B9A38A]">
                    {activeProject.stack.join(' · ')}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E5D0AE]/14 flex flex-wrap items-center gap-2.5">
                  <Link
                    to={`/projects/${activeProject.slug}`}
                    data-cursor-label="Buka ↗"
                    onMouseEnter={() => prefetchRoute(`/projects/${activeProject.slug}`)}
                    className="btn-atelier-primary inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-[#E5D0AE] text-[#241914] hover:bg-[#FAF6F0] font-mono text-[10.5px] tracking-[0.14em] uppercase font-medium transition-colors"
                  >
                    <span>Buka Studi Kasus</span>
                    <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => onInspect(activeProject)}
                    data-cursor-label="closer"
                    className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full border border-[#E5D0AE]/32 bg-[#302119] text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
                  >
                    <Eye className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Inspeksi</span>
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
                </div>
              </div>
            </motion.article>
          )}
        </AnimatePresence>
      </div>

      {/* Synchronized Horizontal Thumbnail Strip (Zero Overlap Across 2–5+ Filtered Works) */}
      {count > 1 && (
        <nav
          aria-label="Pilih karya di mode etalase"
          className={`grid gap-2.5 sm:gap-3 ${
            count === 2
              ? 'grid-cols-2'
              : count === 3
                ? 'grid-cols-1 sm:grid-cols-3'
                : count === 4
                  ? 'grid-cols-2 lg:grid-cols-4'
                  : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
          }`}
        >
          {projects.map((project, idx) => {
            const isSelected = idx === safeActiveIdx;
            return (
              <button
                key={project.slug}
                type="button"
                onClick={() => navigateTo(idx)}
                onMouseEnter={() => prefetchRoute(`/projects/${project.slug}`)}
                aria-current={isSelected ? 'true' : undefined}
                className={`group text-left rounded-xl border p-2.5 transition-colors cursor-pointer min-w-0 flex flex-col gap-2 ${
                  isSelected
                    ? 'bg-[#241914] border-[#E5D0AE]/65'
                    : 'bg-[#241914]/65 border-[#E5D0AE]/14 hover:border-[#E5D0AE]/38 hover:bg-[#241914]'
                }`}
              >
                <div className="aspect-[16/10] w-full rounded-lg bg-[#1B120E] p-1.5 overflow-hidden">
                  <ShowcaseMediaPlate project={project} compact />
                </div>
                <div className="px-0.5 space-y-0.5 min-w-0">
                  <div className="flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.14em] uppercase tabular-nums">
                    <span className={isSelected ? 'text-[#E5D0AE] font-medium' : 'text-[#C29868]'}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[#B9A38A]">{project.year}</span>
                  </div>
                  <span
                    className={`block font-serif text-sm leading-snug truncate ${
                      isSelected ? 'text-[#FAF6F0]' : 'text-[#EFE6D8]/75 group-hover:text-[#FAF6F0]'
                    }`}
                  >
                    {project.title}
                  </span>
                </div>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
};
