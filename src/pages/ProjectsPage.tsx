import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Bookmark, LayoutGrid, List } from 'lucide-react';
import {
  projectCategories,
  projectsData,
  type ProjectCategory,
  type ProjectEntry,
} from '@/data/projects';
import { NextChapterStrip } from '@/components/layout/NextChapterStrip';
import { ProjectPreviewList } from '@/components/projects/ProjectPreviewList';
import { ProjectPreviewModal } from '@/components/projects/ProjectPreviewModal';
import { ProjectVisualGridCard } from '@/components/projects/ProjectVisualGridCard';
import { CanvasPaperTexture } from '@/components/motion/CanvasPaperTexture';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { Reveal, HairlineRule } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useBookmarkedProjects } from '@/hooks/useBookmarkedProjects';
import { useMediaQuery } from '@/hooks/useMediaQuery';

type FilterValue = 'All' | ProjectCategory | 'Saved';
type ViewMode = 'index' | 'grid';

const COMPACT_CATEGORY_LABELS: Record<ProjectCategory, string> = {
  'Web Development': 'Web',
  'Mobile Application': 'Mobile',
  'QA & Evaluation': 'QA',
};

export const ProjectsPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<FilterValue>('All');
  const [userViewMode, setUserViewMode] = useState<ViewMode | null>(null);
  const [previewProject, setPreviewProject] = useState<ProjectEntry | null>(null);

  const isMobileViewport = useMediaQuery('(max-width: 767px)');
  const viewMode: ViewMode = userViewMode ?? (isMobileViewport ? 'grid' : 'index');

  const { bookmarkedSlugs, count: bookmarkedCount } = useBookmarkedProjects();

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return projectsData;
    if (selectedCategory === 'Saved') {
      return projectsData.filter((p) => bookmarkedSlugs.includes(p.slug));
    }
    return projectsData.filter((p) => p.category === selectedCategory);
  }, [bookmarkedSlugs, selectedCategory]);

  const categoryOptions = useMemo(
    () => [
      { value: 'All' as FilterValue, label: 'Semua' },
      ...projectCategories
        .filter((cat): cat is ProjectCategory => cat !== 'All')
        .map((cat) => ({
          value: cat as FilterValue,
          label: COMPACT_CATEGORY_LABELS[cat],
        })),
      {
        value: 'Saved' as FilterValue,
        label: 'Tersimpan',
        badge: bookmarkedCount > 0 ? bookmarkedCount : undefined,
      },
    ],
    [bookmarkedCount],
  );

  const renderViewSwitcher = () => (
    <div
      role="group"
      aria-label="Mode tampilan arsip proyek"
      className="inline-flex items-center gap-4 shrink-0"
    >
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
        <span>Index</span>
        {viewMode === 'index' && (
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
    </div>
  );

  return (
    <div className="w-full overflow-x-clip">
      <section className="relative bg-obsidian text-ivory pt-24 pb-10 sm:pt-32 sm:pb-14 px-4 sm:px-7 md:px-10 lg:px-12 border-b border-brass/20 overflow-hidden">
        <CanvasPaperTexture mode="cardstock-dark" />
        <CalmBackdrop variant="topo-horizon" tone="dark" />
        <div className="relative z-10 max-w-[1280px] mx-auto">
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
                  <>Karya Pilihan &amp;</>,
                  <>
                    <span className="italic text-champagne/90">Evaluasi Sistem</span>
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
        </div>
      </section>

      <section className="relative bg-smoked-cocoa text-ivory py-12 sm:py-16 md:py-20 px-5 sm:px-7 md:px-10 lg:px-12 min-h-[55vh] overflow-hidden">
        <CanvasPaperTexture mode="cardstock-dark" />
        <div className="relative z-10 max-w-[1280px] mx-auto">
          {filteredProjects.length === 0 ? (
            <div className="surface-atelier-bevel max-w-xl mx-auto my-8 p-8 sm:p-10 rounded-2xl text-center space-y-5">
              <span className="mx-auto size-12 rounded-full border border-champagne/30 bg-espresso/80 flex items-center justify-center text-champagne">
                <Bookmark className="size-5" aria-hidden="true" />
              </span>
              <div className="space-y-2">
                <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-champagne">
                  BELUM ADA SIMPANAN
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-light text-ivory">
                  Belum ada proyek yang ditandai.
                </h2>
                <p className="font-sans text-sm text-ivory/78 leading-[1.7] max-w-[48ch] mx-auto">
                  Ketuk ikon bookmark pada proyek mana saja kalau ingin menandai beberapa karya untuk dibaca lagi nanti.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-champagne text-obsidian font-mono text-[11px] uppercase tracking-[0.16em] font-medium hover:bg-ivory active:scale-[0.97] transition-all cursor-pointer"
              >
                Tampilkan Semua Proyek
              </button>
            </div>
          ) : viewMode === 'index' ? (
            <ProjectPreviewList projects={filteredProjects} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7 items-stretch">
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
        subtitle="Lima alat interaktif browser: QA X-Ray, Kompresor WebP, Studio Spring, Audit WCAG, dan Kartu 3D."
      />
    </div>
  );
};
