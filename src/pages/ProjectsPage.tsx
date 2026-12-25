import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bookmark, Columns3, LayoutGrid, List, Search, X } from 'lucide-react';
import {
  projectCategories,
  projectsData,
  type ProjectCategory,
  type ProjectEntry,
} from '@/data/projects';
import { NextChapterStrip } from '@/components/layout/NextChapterStrip';
import { ProjectAccordionStrip } from '@/components/projects/ProjectAccordionStrip';
import { ProjectPreviewList } from '@/components/projects/ProjectPreviewList';
import { ProjectPreviewModal } from '@/components/projects/ProjectPreviewModal';
import { ProjectVisualGridCard } from '@/components/projects/ProjectVisualGridCard';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { Reveal, HairlineRule } from '@/components/motion/Reveal';
import { RollingNumber } from '@/components/motion/RollingNumber';
import { SectionSeam } from '@/components/motion/SectionSeam';
import { TextReveal } from '@/components/motion/TextReveal';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useBookmarkedProjects } from '@/hooks/useBookmarkedProjects';
import { useMediaQuery } from '@/hooks/useMediaQuery';

type FilterValue = 'All' | ProjectCategory;
type StatusFilter = 'all' | 'live' | 'case-study' | 'saved';
type ViewMode = 'rack' | 'grid' | 'index';

const COMPACT_CATEGORY_LABELS: Record<ProjectCategory, string> = {
  'Web Development': 'Web',
  'Mobile Application': 'Mobile',
  'QA & Evaluation': 'QA',
};

export const ProjectsPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<FilterValue>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [userViewMode, setUserViewMode] = useState<ViewMode | null>(null);
  const [previewProject, setPreviewProject] = useState<ProjectEntry | null>(null);

  const isDesktopViewport = useMediaQuery('(min-width: 1024px)');
  const prefersReducedMotion = useReducedMotion();
  const viewMode: ViewMode = userViewMode ?? (isDesktopViewport ? 'rack' : 'grid');

  const { bookmarkedSlugs, count: bookmarkedCount } = useBookmarkedProjects();

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProjects = useMemo(() => {
    return projectsData.filter((project) => {
      if (selectedCategory !== 'All' && project.category !== selectedCategory) {
        return false;
      }
      if (statusFilter === 'live' && !project.liveUrl) {
        return false;
      }
      if (statusFilter === 'case-study' && Boolean(project.liveUrl)) {
        return false;
      }
      if (statusFilter === 'saved' && !bookmarkedSlugs.includes(project.slug)) {
        return false;
      }
      if (normalizedQuery.length > 0) {
        const haystack = [
          project.title,
          project.subtitle,
          project.category,
          project.role,
          project.platform,
          project.summary,
          ...project.stack,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      }
      return true;
    });
  }, [bookmarkedSlugs, normalizedQuery, selectedCategory, statusFilter]);

  const categoryOptions = useMemo(
    () => [
      { value: 'All' as FilterValue, label: 'Semua' },
      ...projectCategories
        .filter((cat): cat is ProjectCategory => cat !== 'All')
        .map((cat) => ({
          value: cat as FilterValue,
          label: COMPACT_CATEGORY_LABELS[cat],
        })),
    ],
    [],
  );

  const statusChips: ReadonlyArray<{ id: StatusFilter; label: string; count?: number }> =
    useMemo(
      () => [
        { id: 'all', label: 'Semua Status' },
        {
          id: 'live',
          label: 'Live',
          count: projectsData.filter((p) => Boolean(p.liveUrl)).length,
        },
        {
          id: 'case-study',
          label: 'Studi Kasus',
          count: projectsData.filter((p) => !p.liveUrl).length,
        },
        {
          id: 'saved',
          label: 'Tersimpan',
          count: bookmarkedCount,
        },
      ],
      [bookmarkedCount],
    );

  const hasActiveFilters =
    selectedCategory !== 'All' || statusFilter !== 'all' || normalizedQuery.length > 0;

  const resetAllFilters = () => {
    setSelectedCategory('All');
    setStatusFilter('all');
    setSearchQuery('');
  };

  const renderViewSwitcher = () => (
    <div
      role="group"
      aria-label="Mode tampilan daftar karya"
      className="inline-flex items-center gap-3 sm:gap-4 shrink-0"
    >
      <button
        type="button"
        onClick={() => setUserViewMode('rack')}
        aria-pressed={viewMode === 'rack'}
        className={`relative isolate inline-flex items-center gap-1.5 min-h-[44px] py-2 font-mono text-[11px] tracking-[0.14em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
          viewMode === 'rack'
            ? 'text-champagne font-medium'
            : 'text-taupe/75 hover:text-ivory'
        }`}
      >
        <Columns3 className="size-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Rak Karya</span>
        <span className="sm:hidden">Rak</span>
        {viewMode === 'rack' && (
          <motion.span
            layoutId="projects-view-tab"
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="absolute inset-x-0 bottom-0 h-[1.5px] bg-champagne"
          />
        )}
      </button>

      <span aria-hidden="true" className="w-px h-3.5 bg-champagne/20" />

      <button
        type="button"
        onClick={() => setUserViewMode('grid')}
        aria-pressed={viewMode === 'grid'}
        className={`relative isolate inline-flex items-center gap-1.5 min-h-[44px] py-2 font-mono text-[11px] tracking-[0.14em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
          viewMode === 'grid'
            ? 'text-champagne font-medium'
            : 'text-taupe/75 hover:text-ivory'
        }`}
      >
        <LayoutGrid className="size-3.5" aria-hidden="true" />
        <span>Grid</span>
        {viewMode === 'grid' && (
          <motion.span
            layoutId="projects-view-tab"
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="absolute inset-x-0 bottom-0 h-[1.5px] bg-champagne"
          />
        )}
      </button>

      <span aria-hidden="true" className="w-px h-3.5 bg-champagne/20" />

      <button
        type="button"
        onClick={() => setUserViewMode('index')}
        aria-pressed={viewMode === 'index'}
        className={`relative isolate inline-flex items-center gap-1.5 min-h-[44px] py-2 font-mono text-[11px] tracking-[0.14em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
          viewMode === 'index'
            ? 'text-champagne font-medium'
            : 'text-taupe/75 hover:text-ivory'
        }`}
      >
        <List className="size-3.5" aria-hidden="true" />
        <span>Indeks</span>
        {viewMode === 'index' && (
          <motion.span
            layoutId="projects-view-tab"
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="absolute inset-x-0 bottom-0 h-[1.5px] bg-champagne"
          />
        )}
      </button>
    </div>
  );

  return (
    <div className="w-full overflow-x-clip">
      <section
        data-cursor-tone="dark"
        className="relative bg-[#241914] text-ivory pt-24 sm:pt-28 lg:pt-32 pb-10 sm:pb-14 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
      >
        <CalmBackdrop variant="topo-horizon" tone="dark" />
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto">
          <Reveal variant="up">
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.18em] whitespace-nowrap font-medium text-champagne">
              PROJECTS
            </span>
          </Reveal>
          <HairlineRule tone="champagne" immediate className="mt-5" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pt-8 lg:pt-10 items-end">
            <div className="lg:col-span-7">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-light tracking-tight text-ivory/95"
                lines={[
                  <>Karya &amp;</>,
                  <>
                    <span className="italic text-champagne/90">Evaluasi Nyata</span>
                  </>,
                ]}
              />
            </div>

            <Reveal variant="up" delay={0.12} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-ivory/80 prose-editorial">
                Kumpulan proyek yang saya kerjakan dan uji—dari ASIS Builder (NDA), Kompresor Media, SatuRuang Creative, SOMASII, hingga situs ini.
              </p>
            </Reveal>
          </div>

          {/* Single Clean Control Row: Filter Tabs + Inline View Switcher */}
          <div className="mt-8 lg:mt-10 flex items-stretch justify-between gap-4 min-w-0">
            <SegmentedControl
              options={categoryOptions}
              value={selectedCategory}
              onChange={setSelectedCategory}
              layoutId="projects-category-pill"
              ariaLabel="Filter proyek berdasarkan kategori"
              surface="dark"
              className="flex-1"
            />

            <div className="flex items-center gap-3 pl-3 sm:pl-4 border-l border-b border-[#DFC8A6]/15 shrink-0">
              {renderViewSwitcher()}
            </div>
          </div>

          {/* Instant Search + Status Filter Strip */}
          <div className="mt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
            <div className="relative w-full lg:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-champagne/65"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Cari proyek berdasarkan nama, peran, atau stack"
                placeholder="Cari proyek atau stack (React, Flutter, QA...)"
                className="w-full min-h-[42px] pl-10 pr-9 py-2 rounded-full bg-[#302119]/88 border border-[#E5D0AE]/20 text-sm text-ivory placeholder:text-taupe/70 focus:border-[#E5D0AE]/65 focus:outline-hidden transition-colors"
              />
              <AnimatePresence>
                {searchQuery.length > 0 && (
                  <motion.button
                    key="clear-search"
                    type="button"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.14, ease: 'easeOut' }}
                    onClick={() => setSearchQuery('')}
                    aria-label="Bersihkan pencarian proyek"
                    className="hit-expand-44 absolute right-2.5 top-1/2 -translate-y-1/2 size-7 rounded-full flex items-center justify-center text-taupe hover:text-ivory cursor-pointer"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
              <div
                role="group"
                aria-label="Filter status proyek"
                className="flex flex-wrap items-center gap-1.5"
              >
                {statusChips.map((chip) => {
                  const active = statusFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setStatusFilter(chip.id)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full border font-mono text-[10px] tracking-[0.13em] uppercase transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E5D0AE] text-[#241914] border-[#E5D0AE] font-medium'
                          : 'bg-[#302119]/70 text-ivory/80 border-[#4B3529] hover:border-[#E5D0AE]/45 hover:text-champagne'
                      }`}
                    >
                      <span>{chip.label}</span>
                      {typeof chip.count === 'number' && (
                        <span
                          className={`tabular-nums text-[9.5px] ${
                            active ? 'text-[#241914]/75' : 'text-taupe'
                          }`}
                        >
                          {chip.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-taupe tabular-nums pl-1 inline-flex items-baseline gap-1">
                <RollingNumber value={filteredProjects.length} />
                <span>/</span>
                <span>{projectsData.length}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <SectionSeam
        variant="horizon-rule"
        fromColor="#241914"
        toColor="#302119"
        tone="dark"
      />

      <section
        data-cursor-tone="dark"
        className="relative bg-[#302119] text-ivory py-12 sm:py-16 lg:py-20 px-5 sm:px-8 lg:px-10 2xl:px-12 min-h-[55svh] overflow-hidden"
      >
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto">
          {filteredProjects.length === 0 ? (
            <div className="surface-atelier-bevel max-w-xl mx-auto my-8 p-8 sm:p-10 rounded-2xl text-center space-y-5">
              <span className="mx-auto size-12 rounded-full border border-champagne/30 bg-espresso/80 flex items-center justify-center text-champagne">
                {statusFilter === 'saved' && !normalizedQuery ? (
                  <Bookmark className="size-5" aria-hidden="true" />
                ) : (
                  <Search className="size-5" aria-hidden="true" />
                )}
              </span>
              <div className="space-y-2">
                <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-champagne">
                  {statusFilter === 'saved' && !normalizedQuery
                    ? 'BELUM ADA SIMPANAN'
                    : 'TIDAK ADA YANG COCOK'}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-light text-ivory">
                  {statusFilter === 'saved' && !normalizedQuery
                    ? 'Belum ada proyek yang ditandai.'
                    : 'Pencarian tidak menemukan proyek.'}
                </h2>
                <p className="font-sans text-sm text-ivory/78 leading-[1.7] max-w-[48ch] mx-auto">
                  {statusFilter === 'saved' && !normalizedQuery
                    ? 'Ketuk ikon bookmark pada proyek mana saja kalau ingin menandai beberapa karya untuk dibaca lagi nanti.'
                    : 'Coba kata kunci lain seperti React, Flutter, QA, Laravel, atau atur ulang filter di atas.'}
                </p>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="btn-atelier-primary inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-champagne text-obsidian font-mono text-[11px] uppercase tracking-[0.16em] font-medium hover:bg-ivory transition-all cursor-pointer"
                >
                  Tampilkan Semua Proyek
                </button>
              )}
            </div>
          ) : viewMode === 'rack' ? (
            <ProjectAccordionStrip
              projects={filteredProjects}
              onOpenPreview={setPreviewProject}
            />
          ) : viewMode === 'index' ? (
            <ProjectPreviewList projects={filteredProjects} />
          ) : (
            <div className="contain-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-7 items-stretch">
              {[...filteredProjects]
                .sort((a, b) =>
                  a.slug === 'asis-builder-page-generator'
                    ? -1
                    : b.slug === 'asis-builder-page-generator'
                      ? 1
                      : 0,
                )
                .map((project, idx) => {
                  const isFeaturedBento =
                    project.slug === 'asis-builder-page-generator' &&
                    filteredProjects.length > 1;
                  return (
                    <div
                      key={`${selectedCategory}-${project.slug}`}
                      className={
                        isFeaturedBento
                          ? 'md:col-span-2 lg:col-span-2'
                          : idx === 1 && filteredProjects.length > 2
                            ? 'lg:mt-4'
                            : ''
                      }
                    >
                      <ProjectVisualGridCard
                        project={project}
                        featured={isFeaturedBento}
                        isSelected={previewProject?.slug === project.slug}
                        onOpenPreview={setPreviewProject}
                      />
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </section>
      <ProjectPreviewModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />

      <NextChapterStrip
        to="/lab"
        chapterCode="06 · STUDIO LAB"
        label="Studio Lab"
        subtitle="Lima alat interaktif browser: QA X-Ray, Kompresor Gambar, Audit WCAG, Studio Spring, dan Fluid Clamp."
      />
    </div>
  );
};
