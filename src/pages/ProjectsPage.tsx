import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Eye,
  ExternalLink,
  FileText,
  LayoutGrid,
  List,
  Rotate3d,
  RotateCcw,
  RotateCw,
  Search,
  X,
} from 'lucide-react';
import {
  projectsData,
  satuRuangStudioProfile,
  type ProjectEntry,
  type ProjectShowcaseGroup,
} from '@/data/projects';
import type { AchievementEntry } from '@/data/achievements';
import { CertificatePreviewModal } from '@/components/achievements/CertificatePreviewModal';
import { NextChapterStrip } from '@/components/layout/NextChapterStrip';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { KineticLabel } from '@/components/motion/KineticLabel';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { RollingNumber } from '@/components/motion/RollingNumber';
import { ScrollScrubStage } from '@/components/motion/ScrollScrubStage';
import { SectionSeam } from '@/components/motion/SectionSeam';
import { TextReveal } from '@/components/motion/TextReveal';
import { ProjectPreviewModal } from '@/components/projects/ProjectPreviewModal';
import { SpatialProjectsRing } from '@/components/projects/SpatialProjectsRing';
import { TypographicDossierPlate } from '@/components/projects/TypographicDossierPlate';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { useBookmarkedProjects } from '@/hooks/useBookmarkedProjects';
import { useCanHoverFine } from '@/hooks/useMediaQuery';
import { EASE_LUXURY } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

type ShowcaseFilter = 'Semua' | ProjectShowcaseGroup;
type ProjectsViewMode = 'list' | 'gallery' | 'spatial';

const SHOWCASE_TABS: ReadonlyArray<{ id: ShowcaseFilter; label: string }> = [
  { id: 'Semua', label: 'Semua' },
  { id: 'Produk Web', label: 'Produk Web' },
  { id: 'Studio & Brand', label: 'Studio & Brand' },
  { id: 'Sistem & Riset', label: 'Sistem & Riset' },
] as const;

const VIEW_MODE_TABS: ReadonlyArray<{
  id: ProjectsViewMode;
  label: string;
  icon: typeof LayoutGrid;
}> = [
  { id: 'list', label: 'Daftar', icon: List },
  { id: 'gallery', label: 'Galeri', icon: LayoutGrid },
  { id: 'spatial', label: 'Spasial', icon: Rotate3d },
] as const;

const BUBBLE_SPRING = {
  type: 'spring' as const,
  stiffness: 480,
  damping: 38,
  mass: 0.6,
};

const GalleryViewfinderBrackets: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-2.5 z-20 opacity-0 md:group-hover/galstage:opacity-100 transition-opacity duration-300 ease-out"
  >
    <span className="absolute top-0 left-0 size-2.5 border-t border-l border-[#E5D0AE]/70" />
    <span className="absolute top-0 right-0 size-2.5 border-t border-r border-[#E5D0AE]/70" />
    <span className="absolute bottom-0 left-0 size-2.5 border-b border-l border-[#E5D0AE]/70" />
    <span className="absolute bottom-0 right-0 size-2.5 border-b border-r border-[#E5D0AE]/70" />
  </div>
);

const SATU_RUANG_PDF_ENTRY: AchievementEntry = {
  id: 'satu-ruang-company-profile-projects',
  code: 'STUDIO · PDF',
  category: 'Pengalaman Profesional',
  title: 'Company Profile — Satu Ruang Creative',
  issuer: 'Satu Ruang Creative · Purwokerto',
  dateLabel: '2026',
  status: 'Kredensial Terverifikasi',
  summary:
    'Dokumen resmi profil studio kreatif mahasiswa Universitas Amikom Purwokerto mencakup layanan Web & UI/UX Design, Graphic Design & Visual Branding, struktur 5 peran tim, serta sorotan karya.',
  details:
    'Tersedia untuk pratinjau langsung di browser atau diunduh sebagai PDF.',
  certificateUrl: satuRuangStudioProfile.companyProfilePdfUrl,
  certificateFileName: satuRuangStudioProfile.companyProfileFileName,
};

/**
 * Subtle Desktop 3D Perspective Tilt Wrapper for Media Frames (`max 3deg`, zero layout shift).
 */
const ProjectTiltFrame: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const active = canHoverFine && !prefersReducedMotion;
  const innerRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const handleEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!active) return;
    rectRef.current = e.currentTarget.getBoundingClientRect();
  };

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!active || !innerRef.current) return;
    const rect = rectRef.current ?? e.currentTarget.getBoundingClientRect();
    rectRef.current = rect;
    const rx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ry = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    const rotY = Math.max(-3, Math.min(3, rx * 3));
    const rotX = Math.max(-3, Math.min(3, -ry * 3));
    innerRef.current.style.transform = `perspective(960px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
  };

  const handleLeave = () => {
    rectRef.current = null;
    if (!innerRef.current) return;
    innerRef.current.style.transform = 'perspective(960px) rotateX(0deg) rotateY(0deg)';
  };

  return (
    <div
      onMouseEnter={active ? handleEnter : undefined}
      onMouseMove={active ? handleMove : undefined}
      onMouseLeave={active ? handleLeave : undefined}
      className={className}
    >
      <div
        ref={innerRef}
        className="w-full h-full transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transform-none"
      >
        {children}
      </div>
    </div>
  );
};

export const ProjectsPage: React.FC = () => {
  const [selectedGroup, setSelectedGroup] = useState<ShowcaseFilter>('Semua');
  const [hoveredGroup, setHoveredGroup] = useState<ShowcaseFilter | null>(null);
  const [viewMode, setViewMode] = useState<ProjectsViewMode>('gallery');
  const [onlySaved, setOnlySaved] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [previewProject, setPreviewProject] = useState<ProjectEntry | null>(null);
  const [hoveredListProject, setHoveredListProject] = useState<ProjectEntry | null>(null);
  const [flippedGallerySlugs, setFlippedGallerySlugs] = useState<Record<string, boolean>>({});
  const [satuRuangPdfOpen, setSatuRuangPdfOpen] = useState<boolean>(false);

  const toggleGalleryFlip = (slug: string) => {
    setFlippedGallerySlugs((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  const prefersReducedMotion = useReducedMotion();
  const canHoverFine = useCanHoverFine();
  const { bookmarkedSlugs, count: bookmarkedCount } = useBookmarkedProjects();

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProjects = useMemo(() => {
    const matched = projectsData.filter((project) => {
      if (selectedGroup !== 'Semua' && project.showcaseGroup !== selectedGroup) {
        return false;
      }
      if (onlySaved && !bookmarkedSlugs.includes(project.slug)) {
        return false;
      }
      if (normalizedQuery.length > 0) {
        const haystack = [
          project.title,
          project.subtitle,
          project.category,
          project.showcaseGroup,
          project.statusBadge,
          project.role,
          project.platform,
          project.summary,
          project.problemContext,
          ...project.stack,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      }
      return true;
    });

    if (selectedGroup === 'Semua' && !onlySaved && normalizedQuery.length === 0) {
      return [...matched].sort((a, b) =>
        a.slug === 'asis-builder-page-generator'
          ? -1
          : b.slug === 'asis-builder-page-generator'
            ? 1
            : 0,
      );
    }
    return matched;
  }, [bookmarkedSlugs, normalizedQuery, onlySaved, selectedGroup]);

  const groupCounts = useMemo(
    () =>
      Object.fromEntries(
        SHOWCASE_TABS.map((t) => [
          t.id,
          t.id === 'Semua'
            ? projectsData.length
            : projectsData.filter((p) => p.showcaseGroup === t.id).length,
        ]),
      ) as Record<ShowcaseFilter, number>,
    [],
  );

  const spotlightProject = filteredProjects[0] ?? null;
  const remainingProjects = filteredProjects.slice(1);
  const activePreviewIndex = useMemo(
    () =>
      previewProject
        ? filteredProjects.findIndex((p) => p.slug === previewProject.slug)
        : -1,
    [filteredProjects, previewProject],
  );

  const handlePreviewPrev = useCallback(() => {
    if (filteredProjects.length <= 1 || activePreviewIndex < 0) return;
    const prevIdx = (activePreviewIndex - 1 + filteredProjects.length) % filteredProjects.length;
    setPreviewProject(filteredProjects[prevIdx]);
  }, [activePreviewIndex, filteredProjects]);

  const handlePreviewNext = useCallback(() => {
    if (filteredProjects.length <= 1 || activePreviewIndex < 0) return;
    const nextIdx = (activePreviewIndex + 1) % filteredProjects.length;
    setPreviewProject(filteredProjects[nextIdx]);
  }, [activePreviewIndex, filteredProjects]);

  const hasActiveFilters =
    selectedGroup !== 'Semua' || onlySaved || normalizedQuery.length > 0;

  const resetAllFilters = () => {
    setSelectedGroup('Semua');
    setOnlySaved(false);
    setSearchQuery('');
  };

  return (
    <div className="w-full overflow-x-clip">
      {/* Dark Editorial Header + Category Filter + GALERI/DAFTAR Switcher + Search */}
      <section
        data-cursor-tone="dark"
        className="relative bg-[#241914] text-[#FAF6F0] pt-24 sm:pt-28 lg:pt-32 pb-10 sm:pb-14 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
      >
        <CalmBackdrop variant="topo-horizon" tone="dark" />
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto">
          <Reveal variant="up" immediate>
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.18em] whitespace-nowrap font-medium text-[#E5D0AE]">
              PROJECTS
            </span>
          </Reveal>
          <HairlineRule tone="champagne" immediate className="mt-5" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pt-8 lg:pt-10 items-end">
            <div className="lg:col-span-7">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-light tracking-tight text-[#FAF6F0]"
                lines={[
                  <>Karya &amp;</>,
                  <>
                    <span className="italic text-[#E5D0AE]">Evaluasi Nyata</span>
                  </>,
                ]}
              />
            </div>

            <Reveal variant="up" immediate delay={0.08} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-[#EFE6D8]/82 prose-editorial">
                Pilihan karya web, studio Satu Ruang Creative, audit QA ASIS Builder (NDA), dan aplikasi mobile kampus—lengkap dengan peran dan hasil nyatanya.
              </p>
            </Reveal>
          </div>

          {/* Filter Strip + GALERI / DAFTAR Bubble Switcher + Search */}
          <div className="mt-8 lg:mt-10 space-y-3.5">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
              <nav
                aria-label="Filter proyek berdasarkan kategori"
                onMouseLeave={() => setHoveredGroup(null)}
                className="surface-inset-well grid grid-cols-2 sm:inline-flex sm:flex-wrap items-center gap-1.5 sm:gap-1 rounded-2xl sm:rounded-full p-1.5 w-full sm:w-auto"
              >
                {SHOWCASE_TABS.map((tab) => {
                  const isActive = selectedGroup === tab.id;
                  const isGhost = !isActive && hoveredGroup === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedGroup(tab.id)}
                      onMouseEnter={() => setHoveredGroup(tab.id)}
                      onFocus={() => setHoveredGroup(tab.id)}
                      aria-pressed={isActive}
                      className={`relative isolate inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 sm:px-4 py-1.5 rounded-xl sm:rounded-full font-mono text-[10.5px] sm:text-[11px] tracking-[0.11em] sm:tracking-[0.13em] uppercase transition-colors cursor-pointer ${
                        isActive
                          ? 'text-[#241914] font-medium'
                          : 'text-[#EFE6D8]/82 hover:text-[#E5D0AE]'
                      }`}
                    >
                      {isGhost && (
                        <motion.span
                          layoutId="projects-bubble-hover"
                          aria-hidden="true"
                          transition={prefersReducedMotion ? { duration: 0 } : BUBBLE_SPRING}
                          className="pointer-events-none absolute inset-0 z-0 rounded-xl sm:rounded-full bg-[#E5D0AE]/12 border border-[#E5D0AE]/20"
                        />
                      )}
                      {isActive && (
                        <motion.span
                          layoutId="projects-editorial-tab"
                          aria-hidden="true"
                          transition={prefersReducedMotion ? { duration: 0 } : BUBBLE_SPRING}
                          className="pointer-events-none absolute inset-0 z-0 rounded-xl sm:rounded-full bg-[#E5D0AE]"
                        />
                      )}
                      <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
                      <span
                        className={`relative z-10 font-mono text-[9.5px] tabular-nums ${
                          isActive ? 'text-[#241914]/75' : 'text-[#C4AB90]/80'
                        }`}
                      >
                        {groupCounts[tab.id]}
                      </span>
                    </button>
                  );
                })}
              </nav>

              {/* DAFTAR / GALERI / SPASIAL 3-Mode View Switcher (Shared Stacking Context: z-0 Pill, z-10 Contrast Labels) */}
              <div
                role="group"
                aria-label="Mode tampilan daftar karya"
                className="relative isolate surface-inset-well grid grid-cols-3 sm:inline-flex items-center gap-1 rounded-2xl sm:rounded-full p-1.5 w-full sm:w-auto shrink-0"
              >
                {VIEW_MODE_TABS.map(({ id, label, icon: Icon }) => {
                  const isActive = viewMode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setViewMode(id);
                        setHoveredListProject(null);
                      }}
                      aria-pressed={isActive}
                      className={`relative inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 sm:px-4 py-1.5 rounded-xl sm:rounded-full font-mono text-[10px] sm:text-[10.5px] tracking-[0.11em] sm:tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                        isActive
                          ? 'text-[#241914] font-semibold'
                          : 'text-[#E5D0AE]/82 hover:text-[#FAF6F0]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="projects-view-mode-pill"
                          aria-hidden="true"
                          transition={prefersReducedMotion ? { duration: 0 } : BUBBLE_SPRING}
                          className="pointer-events-none absolute inset-0 z-0 rounded-xl sm:rounded-full bg-[#E5D0AE]"
                        />
                      )}
                      <Icon className="relative z-10 size-3.5 shrink-0" aria-hidden="true" />
                      <span className="relative z-10 whitespace-nowrap">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="relative w-full sm:w-72">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#E5D0AE]/65"
                  aria-hidden="true"
                />
                <input
                  id="projects-search-input"
                  name="projectSearch"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Cari proyek berdasarkan nama, peran, atau stack"
                  placeholder="Cari karya atau stack..."
                  className="w-full min-h-[44px] pl-10 pr-9 py-2 rounded-full bg-[#302119]/90 border border-[#E5D0AE]/20 text-sm text-[#FAF6F0] placeholder:text-[#C4AB90]/70 focus:border-[#E5D0AE]/65 focus:outline-hidden transition-colors"
                />
                {searchQuery.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Bersihkan pencarian proyek"
                    className="hit-expand-44 absolute right-2.5 top-1/2 -translate-y-1/2 size-7 rounded-full flex items-center justify-center text-[#C4AB90] hover:text-[#FAF6F0] cursor-pointer"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setOnlySaved((prev) => !prev)}
                  aria-pressed={onlySaved}
                  className={`inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-full border font-mono text-[10px] tracking-[0.13em] uppercase transition-colors cursor-pointer shrink-0 ${
                    onlySaved
                      ? 'bg-[#E5D0AE] text-[#241914] border-[#E5D0AE] font-medium'
                      : 'bg-[#302119]/75 text-[#EFE6D8]/82 border-[#4B3529] hover:border-[#E5D0AE]/45 hover:text-[#E5D0AE]'
                  }`}
                >
                  <Bookmark className="size-3.5" aria-hidden="true" />
                  <span>Tersimpan</span>
                  <span className="tabular-nums opacity-80">{bookmarkedCount}</span>
                </button>

                <span className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#C4AB90] tabular-nums inline-flex items-baseline gap-1 shrink-0">
                  <RollingNumber
                    value={String(filteredProjects.length).padStart(2, '0')}
                    className="text-[#E5D0AE] font-medium"
                  />
                  <span>/</span>
                  <span>{String(projectsData.length).padStart(2, '0')}</span>
                </span>
              </div>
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

      {/* Modern Quiet-Luxury Editorial Showcase Body (GALERI & DAFTAR Modes) */}
      <section
        data-cursor-tone="dark"
        className="relative bg-[#302119] text-[#FAF6F0] py-12 sm:py-16 lg:py-20 px-5 sm:px-8 lg:px-10 2xl:px-12 min-h-[55svh] overflow-hidden"
      >
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto">
          {filteredProjects.length === 0 ? (
            <div className="surface-atelier-bevel max-w-xl mx-auto my-8 p-8 sm:p-10 rounded-2xl text-center space-y-5">
              <span className="mx-auto size-12 rounded-full border border-[#E5D0AE]/30 bg-[#241914] flex items-center justify-center text-[#E5D0AE]">
                {onlySaved && !normalizedQuery ? (
                  <Bookmark className="size-5" aria-hidden="true" />
                ) : (
                  <Search className="size-5" aria-hidden="true" />
                )}
              </span>
              <div className="space-y-2">
                <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#E5D0AE]">
                  {onlySaved && !normalizedQuery ? 'BELUM ADA SIMPANAN' : 'TIDAK ADA YANG COCOK'}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-light text-[#FAF6F0]">
                  {onlySaved && !normalizedQuery
                    ? 'Belum ada proyek yang ditandai.'
                    : 'Pencarian tidak menemukan proyek.'}
                </h2>
                <p className="font-sans text-sm text-[#EFE6D8]/78 leading-[1.7] max-w-[48ch] mx-auto">
                  {onlySaved && !normalizedQuery
                    ? 'Ketuk ikon bookmark pada proyek mana saja kalau ingin menyimpannya untuk dibaca lagi nanti.'
                    : 'Coba kata kunci lain seperti React, Flutter, QA, Laravel, atau atur ulang filter di atas.'}
                </p>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="btn-atelier-primary inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-[#E5D0AE] text-[#241914] font-mono text-[11px] uppercase tracking-[0.16em] font-medium hover:bg-[#FAF6F0] transition-all cursor-pointer"
                >
                  Tampilkan Semua Karya
                </button>
              )}
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {viewMode === 'gallery' ? (
                <motion.div
                  key={`gallery-${selectedGroup}-${onlySaved}-${normalizedQuery}`}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: EASE_LUXURY }}
                  className="space-y-8 lg:space-y-10"
                >
                  {/* 1. FEATURED SPOTLIGHT CARD — Wide Editorial 2-Column Split + Tactile Flip & Viewfinder */}
                  {spotlightProject && (() => {
                    const isSpotlightFlipped = Boolean(flippedGallerySlugs[spotlightProject.slug]);
                    return (
                    <ScrollScrubStage mode="expand-clip">
                      <div className="group/galstage relative pt-2">
                        {/* Subtle Elo Fanned Dossier Backing Sheets */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-4 top-0 bottom-3 rounded-2xl border border-[#E5D0AE]/14 bg-[#2A1E17] transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none md:group-hover/galstage:-rotate-[0.9deg] md:group-hover/galstage:-translate-y-0.5"
                        />
                        <article className="relative z-10 group rounded-2xl border border-[#E5D0AE]/24 bg-[#241914] overflow-hidden shadow-[0_18px_42px_-16px_rgba(10,6,4,0.6)]">
                          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                            {/* Left Media Stage with 3D Flip Catatan Dapur + Viewfinder Brackets */}
                            <div className="lg:col-span-6 relative bg-[#1B120E] border-b lg:border-b-0 lg:border-r border-[#E5D0AE]/14 flex flex-col">
                              <div className="bezel-window-bar">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span aria-hidden="true" className="inline-flex items-center gap-1 shrink-0">
                                    <span className="size-1.5 rounded-full bg-[#E5D0AE]/28" />
                                    <span className="size-1.5 rounded-full bg-[#E5D0AE]/18" />
                                    <span className="size-1.5 rounded-full bg-[#E5D0AE]/12" />
                                  </span>
                                  <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#E5D0AE] tabular-nums truncate">
                                    SOROTAN UTAMA · {spotlightProject.index}
                                  </span>
                                </div>
                                <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#C4AB90] shrink-0">
                                  {spotlightProject.statusBadge}
                                </span>
                              </div>

                              <div
                                style={{ perspective: '1200px' }}
                                className="relative flex-1 min-h-[250px] flex"
                              >
                                <div
                                  style={
                                    prefersReducedMotion
                                      ? undefined
                                      : {
                                          transformStyle: 'preserve-3d',
                                          transform: isSpotlightFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                                          transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
                                        }
                                  }
                                  className="relative flex-1 w-full will-change-transform"
                                >
                                  {/* Front Visual */}
                                  <div
                                    style={
                                      prefersReducedMotion
                                        ? { display: isSpotlightFlipped ? 'none' : 'flex' }
                                        : { backfaceVisibility: 'hidden' }
                                    }
                                    className={`w-full h-full flex ${isSpotlightFlipped ? 'pointer-events-none' : ''}`}
                                  >
                                    <ProjectTiltFrame className="flex-1 flex">
                                      <button
                                        type="button"
                                        onClick={() => setPreviewProject(spotlightProject)}
                                        data-cursor-label="closer"
                                        aria-label={`Lihat lebih dekat ${spotlightProject.title}`}
                                        className="relative flex-1 min-h-[240px] aspect-[16/10] w-full bg-[#1B120E] p-3 sm:p-4 text-left cursor-zoom-in"
                                      >
                                        {spotlightProject.previewImage ? (
                                          spotlightProject.previewImageFit === 'contain' ? (
                                            <div className="relative w-full h-full rounded-xl overflow-hidden border border-[#E5D0AE]/35 bg-linear-to-br from-[#FAF6F0] via-[#EFE6D8] to-[#E5D0AE]/70 flex items-center justify-center p-6 sm:p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                                              <SmoothImage
                                                src={spotlightProject.previewImage}
                                                alt={spotlightProject.previewCaption}
                                                decoding="async"
                                                style={{
                                                  objectPosition: spotlightProject.previewObjectPosition ?? 'center',
                                                }}
                                                className="max-h-[140px] sm:max-h-[172px] w-auto object-contain transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transform-none"
                                              />
                                            </div>
                                          ) : (
                                            <div className="relative w-full h-full rounded-xl overflow-hidden border border-[#E5D0AE]/16 bg-[#241914] shadow-[0_10px_24px_-12px_rgba(10,6,4,0.75)]">
                                              <ScrollScrubStage mode="parallax-media" className="w-full h-full">
                                                <SmoothImage
                                                  src={spotlightProject.previewImage}
                                                  alt={spotlightProject.previewCaption}
                                                  decoding="async"
                                                  style={{
                                                    objectPosition: spotlightProject.previewObjectPosition ?? 'center',
                                                  }}
                                                  className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02] motion-reduce:transform-none"
                                                />
                                              </ScrollScrubStage>
                                              <span
                                                aria-hidden="true"
                                                className="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_0_1px_rgba(229,208,174,0.14)] bg-linear-to-t from-[#1B120E]/42 via-transparent to-[#1B120E]/12"
                                              />
                                              <GalleryViewfinderBrackets />
                                            </div>
                                          )
                                        ) : (
                                          <TypographicDossierPlate
                                            project={spotlightProject}
                                            compact
                                            className="w-full h-full border-0 rounded-xl overflow-hidden"
                                          />
                                        )}
                                        <span
                                          aria-hidden="true"
                                          className="pointer-events-none absolute bottom-5 right-5 sm:bottom-6 sm:right-6 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#241914]/92 border border-[#E5D0AE]/34 font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#E5D0AE]"
                                        >
                                          <Eye className="size-3" />
                                          <span>Lihat Lebih Dekat</span>
                                        </span>
                                      </button>
                                    </ProjectTiltFrame>
                                  </div>

                                  {/* Back Face: Catatan Dapur */}
                                  <div
                                    aria-hidden={!isSpotlightFlipped}
                                    style={
                                      prefersReducedMotion
                                        ? { display: isSpotlightFlipped ? 'flex' : 'none' }
                                        : {
                                            backfaceVisibility: 'hidden',
                                            transform: 'rotateY(180deg)',
                                          }
                                    }
                                    className={`${
                                      prefersReducedMotion ? 'relative min-h-[250px]' : 'absolute inset-0'
                                    } bg-[#1E1410] p-5 sm:p-6 flex flex-col justify-between gap-4 overflow-y-auto ${
                                      isSpotlightFlipped ? 'pointer-events-auto' : 'pointer-events-none'
                                    }`}
                                  >
                                    <div className="space-y-3.5">
                                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E5D0AE]/14 font-mono text-[9.5px] tracking-[0.18em] uppercase text-[#E5D0AE]">
                                        <span>CATATAN DAPUR · {spotlightProject.index}</span>
                                        <button
                                          type="button"
                                          onClick={() => toggleGalleryFlip(spotlightProject.slug)}
                                          data-cursor-label="Balik"
                                          className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 rounded-full border border-[#E5D0AE]/30 bg-[#241914] text-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#1B120E] transition-colors cursor-pointer"
                                        >
                                          <RotateCcw className="size-3" aria-hidden="true" />
                                          <span>Visual</span>
                                        </button>
                                      </div>
                                      <div className="space-y-1">
                                        <span className="block font-mono text-[9px] tracking-[0.16em] uppercase text-[#C29868]">
                                          PERAN NYATA
                                        </span>
                                        <p className="font-serif text-lg font-light text-[#FAF6F0]">
                                          {spotlightProject.role}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <span className="block font-mono text-[9px] tracking-[0.16em] uppercase text-[#B9A38A]">
                                          FOKUS &amp; KONTRIBUSI
                                        </span>
                                        <p className="font-sans text-xs text-[#EFE6D8]/84 leading-relaxed">
                                          {spotlightProject.contributionScope}
                                        </p>
                                      </div>
                                    </div>
                                    <p className="pt-2.5 border-t border-[#E5D0AE]/12 font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#B9A38A]">
                                      {spotlightProject.stack.join(' · ')}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Right Structured Dossier */}
                            <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6 min-w-0">
                              <div className="space-y-4 min-w-0">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="inline-block px-3 py-1 rounded-full bg-[#302119] border border-[#E5D0AE]/25 font-mono text-[10px] tracking-[0.14em] uppercase text-[#E5D0AE]">
                                    {spotlightProject.statusBadge}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#C4AB90]">
                                      {spotlightProject.yearLabel}
                                    </span>
                                    <BookmarkButton
                                      slug={spotlightProject.slug}
                                      projectTitle={spotlightProject.title}
                                      variant="icon"
                                      surface="dark"
                                      noBlur
                                    />
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <p className="font-mono text-[10px] tracking-[0.15em] uppercase text-[#C29868]">
                                    {spotlightProject.role}
                                  </p>
                                  <h2 className="font-serif text-2xl sm:text-3xl font-light leading-tight text-[#FAF6F0]">
                                    {spotlightProject.title}
                                  </h2>
                                  <p className="font-sans text-sm text-[#EFE6D8]/84 leading-relaxed line-clamp-2">
                                    {spotlightProject.summary}
                                  </p>
                                </div>

                                {/* Problem Context + Primary Outcome Hairline Split (Zero Card-in-Card) */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-0 sm:divide-x sm:divide-[#E5D0AE]/14 pt-3 border-t border-[#E5D0AE]/14">
                                  <div className="sm:pr-4 space-y-1">
                                    <span className="block font-mono text-[9px] tracking-[0.16em] uppercase text-[#C29868]">
                                      KONTEKS &amp; MASALAH
                                    </span>
                                    <p className="font-sans text-xs text-[#EFE6D8]/82 leading-relaxed">
                                      {spotlightProject.problemContext}
                                    </p>
                                  </div>
                                  <div className="sm:pl-4 space-y-1">
                                    <span className="block font-mono text-[9px] tracking-[0.16em] uppercase text-[#E5D0AE]">
                                      HASIL NYATA
                                    </span>
                                    <p className="font-sans text-xs text-[#FAF6F0]/88 leading-relaxed">
                                      {spotlightProject.notableWork ?? spotlightProject.outcomes[0]}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {spotlightProject.stack.map((tech) => (
                                    <span
                                      key={tech}
                                      className="px-2.5 py-1 rounded-full bg-[#302119] border border-[#E5D0AE]/20 font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#EFE6D8]/90"
                                    >
                                      {tech}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              <div className="pt-4 border-t border-[#E5D0AE]/14 flex flex-wrap items-center gap-2.5">
                                <Link
                                  to={`/projects/${spotlightProject.slug}`}
                                  data-cursor-label="Buka ↗"
                                  data-magnetic="true"
                                  onMouseEnter={() => prefetchRoute(`/projects/${spotlightProject.slug}`)}
                                  className="btn-atelier-primary inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#E5D0AE] text-[#241914] hover:bg-[#FAF6F0] font-mono text-[10.5px] tracking-[0.15em] uppercase font-medium transition-colors"
                                >
                                  <KineticLabel>Buka Studi Kasus</KineticLabel>
                                  <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
                                </Link>

                                <button
                                  type="button"
                                  onClick={() => toggleGalleryFlip(spotlightProject.slug)}
                                  aria-pressed={isSpotlightFlipped}
                                  data-cursor-label="Balik"
                                  className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-[#E5D0AE]/30 text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[10px] tracking-[0.13em] uppercase transition-colors cursor-pointer"
                                >
                                  {isSpotlightFlipped ? (
                                    <>
                                      <RotateCcw className="size-3.5 shrink-0" aria-hidden="true" />
                                      <span>Visual</span>
                                    </>
                                  ) : (
                                    <>
                                      <span>Catatan Dapur</span>
                                      <RotateCw className="size-3.5 shrink-0" aria-hidden="true" />
                                    </>
                                  )}
                                </button>

                                {spotlightProject.slug === 'satu-ruang-creative' && (
                                  <button
                                    type="button"
                                    onClick={() => setSatuRuangPdfOpen(true)}
                                    data-cursor-label="Buka PDF"
                                    className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-[#E5D0AE]/35 text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
                                  >
                                    <FileText className="size-3.5 shrink-0" aria-hidden="true" />
                                    <span>Company Profile (PDF)</span>
                                  </button>
                                )}

                                {spotlightProject.liveUrl && (
                                  <a
                                    href={spotlightProject.liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    data-cursor="open"
                                    className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-[#E5D0AE]/28 text-[#EFE6D8] hover:border-[#E5D0AE] hover:text-[#E5D0AE] font-mono text-[10px] tracking-[0.14em] uppercase transition-colors"
                                  >
                                    <span>{spotlightProject.liveUrlLabel ?? 'Live App'}</span>
                                    <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </article>
                      </div>
                    </ScrollScrubStage>
                    );
                  })()}

                  {/* 2. ASYMMETRIC EDITORIAL GRID FOR REMAINING PROJECTS (+ Fanned Sheets, Viewfinder & 3D Flip) */}
                  {remainingProjects.length > 0 && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
                      {remainingProjects.map((project, idx) => {
                        const isWideSlot = idx % 4 === 0 || idx % 4 === 3;
                        const colSpanClass =
                          remainingProjects.length === 1
                            ? 'lg:col-span-12'
                            : isWideSlot
                              ? 'lg:col-span-7'
                              : 'lg:col-span-5';
                        const isSatuRuang = project.slug === 'satu-ruang-creative';
                        const isCardFlipped = Boolean(flippedGallerySlugs[project.slug]);

                        return (
                          <ScrollScrubStage
                            key={project.slug}
                            mode="expand-clip"
                            className={`${colSpanClass} min-w-0`}
                          >
                            <div className="group/galstage relative h-full pt-2">
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-3 top-0.5 bottom-3 rounded-2xl border border-[#E5D0AE]/14 bg-[#2A1E17] transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none md:group-hover/galstage:-rotate-[1.5deg] md:group-hover/galstage:-translate-x-1 md:group-hover/galstage:-translate-y-0.5"
                              />
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-2 top-1 bottom-2 rounded-2xl border border-[#E5D0AE]/12 bg-[#261B15] transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none md:group-hover/galstage:rotate-[1.5deg] md:group-hover/galstage:translate-x-1 md:group-hover/galstage:-translate-y-0.5"
                              />

                              <article className="relative z-10 h-full group rounded-2xl border border-[#E5D0AE]/18 bg-[#241914] hover:border-[#E5D0AE]/42 transition-colors overflow-hidden flex flex-col min-w-0">
                                {/* Crisp 16:10 Media Stage with 3D Flip Catatan Dapur + Viewfinder Brackets */}
                                <div style={{ perspective: '1200px' }} className="relative w-full border-b border-[#E5D0AE]/14">
                                  <div
                                    style={
                                      prefersReducedMotion
                                        ? undefined
                                        : {
                                            transformStyle: 'preserve-3d',
                                            transform: isCardFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                                            transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
                                          }
                                    }
                                    className="relative w-full will-change-transform"
                                  >
                                    <div
                                      style={
                                        prefersReducedMotion
                                          ? { display: isCardFlipped ? 'none' : 'block' }
                                          : { backfaceVisibility: 'hidden' }
                                      }
                                      className={isCardFlipped ? 'pointer-events-none' : ''}
                                    >
                                      <ProjectTiltFrame className="w-full">
                                        <button
                                          type="button"
                                          onClick={() => setPreviewProject(project)}
                                          data-cursor-label="closer"
                                          aria-label={`Lihat lebih dekat ${project.title}`}
                                          className="relative block w-full aspect-[16/10] bg-[#1B120E] p-3 cursor-zoom-in"
                                        >
                                          {project.previewImage ? (
                                            project.previewImageFit === 'contain' ? (
                                              <div className="relative w-full h-full rounded-xl overflow-hidden border border-[#E5D0AE]/35 bg-linear-to-br from-[#FAF6F0] via-[#EFE6D8] to-[#E5D0AE]/70 flex items-center justify-center p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                                                <SmoothImage
                                                  src={project.previewImage}
                                                  alt={project.previewCaption}
                                                  loading="lazy"
                                                  decoding="async"
                                                  style={{
                                                    objectPosition: project.previewObjectPosition ?? 'center',
                                                  }}
                                                  className="max-h-[120px] sm:max-h-[144px] w-auto object-contain transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transform-none"
                                                />
                                              </div>
                                            ) : (
                                              <div className="relative w-full h-full rounded-xl overflow-hidden border border-[#E5D0AE]/16 bg-[#241914] shadow-[0_8px_20px_-10px_rgba(10,6,4,0.75)]">
                                                <SmoothImage
                                                  src={project.previewImage}
                                                  alt={project.previewCaption}
                                                  loading="lazy"
                                                  decoding="async"
                                                  style={{
                                                    objectPosition: project.previewObjectPosition ?? 'center',
                                                  }}
                                                  className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025] motion-reduce:transform-none"
                                                />
                                                <span
                                                  aria-hidden="true"
                                                  className="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_0_1px_rgba(229,208,174,0.14)] bg-linear-to-t from-[#1B120E]/42 via-transparent to-[#1B120E]/12"
                                                />
                                                <GalleryViewfinderBrackets />
                                              </div>
                                            )
                                          ) : (
                                            <TypographicDossierPlate
                                              project={project}
                                              compact
                                              className="w-full h-full border-0 rounded-xl overflow-hidden"
                                            />
                                          )}

                                          <span className="absolute top-5 left-5 px-2.5 py-1 rounded-full bg-[#241914]/92 border border-[#E5D0AE]/28 font-mono text-[9px] tracking-[0.14em] uppercase text-[#E5D0AE]">
                                            {project.statusBadge}
                                          </span>

                                          <span
                                            aria-hidden="true"
                                            className="pointer-events-none absolute top-5 right-5 px-2.5 py-1 rounded-full bg-[#241914]/90 border border-[#E5D0AE]/24 font-mono text-[9px] tracking-[0.16em] uppercase text-[#C4AB90] tabular-nums"
                                          >
                                            {project.index}
                                          </span>
                                        </button>
                                      </ProjectTiltFrame>
                                    </div>

                                    {/* Back Face: Catatan Dapur */}
                                    <div
                                      aria-hidden={!isCardFlipped}
                                      style={
                                        prefersReducedMotion
                                          ? { display: isCardFlipped ? 'flex' : 'none' }
                                          : {
                                              backfaceVisibility: 'hidden',
                                              transform: 'rotateY(180deg)',
                                            }
                                      }
                                      className={`${
                                        prefersReducedMotion ? 'relative aspect-[16/10]' : 'absolute inset-0'
                                      } bg-[#1E1410] p-4 sm:p-5 flex flex-col justify-between gap-3 overflow-y-auto ${
                                        isCardFlipped ? 'pointer-events-auto' : 'pointer-events-none'
                                      }`}
                                    >
                                      <div className="space-y-2.5">
                                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5D0AE]/14 font-mono text-[9px] tracking-[0.16em] uppercase text-[#E5D0AE]">
                                          <span>CATATAN DAPUR · {project.index}</span>
                                          <button
                                            type="button"
                                            onClick={() => toggleGalleryFlip(project.slug)}
                                            data-cursor-label="Balik"
                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#E5D0AE]/30 bg-[#241914] text-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#1B120E] transition-colors cursor-pointer"
                                          >
                                            <RotateCcw className="size-3" aria-hidden="true" />
                                            <span>Visual</span>
                                          </button>
                                        </div>
                                        <p className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#C29868]">
                                          {project.role}
                                        </p>
                                        <p className="font-sans text-xs text-[#EFE6D8]/84 leading-relaxed">
                                          {project.problemContext}
                                        </p>
                                      </div>
                                      <p className="pt-2 border-t border-[#E5D0AE]/12 font-mono text-[9px] tracking-[0.13em] uppercase text-[#B9A38A] truncate">
                                        {project.stack.join(' · ')}
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                {/* Card Body */}
                                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5 min-w-0">
                                  <div className="space-y-3 min-w-0">
                                    <div className="flex items-start justify-between gap-2">
                                      <div className="min-w-0 space-y-1">
                                        <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#C29868] truncate">
                                          {project.role}
                                        </p>
                                        <h3 className="font-serif text-xl sm:text-2xl font-light leading-snug text-[#FAF6F0]">
                                          {project.title}
                                        </h3>
                                      </div>
                                      <BookmarkButton
                                        slug={project.slug}
                                        projectTitle={project.title}
                                        variant="icon"
                                        surface="dark"
                                        noBlur
                                      />
                                    </div>

                                    <p className="font-sans text-xs sm:text-sm text-[#EFE6D8]/82 leading-relaxed line-clamp-2">
                                      {project.summary}
                                    </p>

                                    {/* Verified Key Outcome Hairline Row (Zero Card-in-Card) */}
                                    <div className="border-t border-[#E5D0AE]/14 pt-3 flex items-start gap-2.5">
                                      <CheckCircle2
                                        className="size-3.5 text-[#E5D0AE] shrink-0 mt-0.5"
                                        aria-hidden="true"
                                      />
                                      <p className="font-sans text-xs text-[#EFE6D8]/84 leading-relaxed line-clamp-2">
                                        {project.outcomes[0]}
                                      </p>
                                    </div>

                                    <div className="flex flex-wrap gap-1.5">
                                      {project.stack.map((tech) => (
                                        <span
                                          key={tech}
                                          className="px-2.5 py-0.5 rounded-full bg-[#302119] border border-[#E5D0AE]/18 font-mono text-[9px] tracking-[0.12em] uppercase text-[#C4AB90]"
                                        >
                                          {tech}
                                        </span>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Direct Action Row */}
                                  <div className="pt-3.5 border-t border-[#E5D0AE]/12 flex flex-wrap items-center justify-between gap-2.5">
                                    <Link
                                      to={`/projects/${project.slug}`}
                                      data-cursor-label="Buka ↗"
                                      onMouseEnter={() => prefetchRoute(`/projects/${project.slug}`)}
                                      className="inline-flex items-center gap-1.5 min-h-[40px] font-mono text-[10.5px] tracking-[0.15em] uppercase text-[#E5D0AE] hover:text-[#FAF6F0] transition-colors"
                                    >
                                      <span className="border-b border-[#E5D0AE]/45 pb-0.5">
                                        Studi Kasus
                                      </span>
                                      <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
                                    </Link>

                                    <div className="flex flex-wrap items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => toggleGalleryFlip(project.slug)}
                                        aria-pressed={isCardFlipped}
                                        data-cursor-label="Balik"
                                        className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1 rounded-full border border-[#E5D0AE]/26 text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[9.5px] tracking-[0.11em] uppercase transition-colors cursor-pointer"
                                      >
                                        {isCardFlipped ? (
                                          <>
                                            <RotateCcw className="size-3 shrink-0" aria-hidden="true" />
                                            <span>Visual</span>
                                          </>
                                        ) : (
                                          <>
                                            <span>Catatan</span>
                                            <RotateCw className="size-3 shrink-0" aria-hidden="true" />
                                          </>
                                        )}
                                      </button>

                                      {isSatuRuang && (
                                        <button
                                          type="button"
                                          onClick={() => setSatuRuangPdfOpen(true)}
                                          data-cursor-label="Buka PDF"
                                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1 rounded-full border border-[#E5D0AE]/32 bg-[#302119] text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[9.5px] tracking-[0.12em] uppercase transition-colors cursor-pointer"
                                        >
                                          <FileText className="size-3 shrink-0" aria-hidden="true" />
                                          <span>PDF Compro</span>
                                        </button>
                                      )}

                                      {project.liveUrl && (
                                        <a
                                          href={project.liveUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          data-cursor="open"
                                          className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1 rounded-full border border-[#E5D0AE]/22 text-[#EFE6D8]/85 hover:border-[#E5D0AE] hover:text-[#E5D0AE] font-mono text-[9.5px] tracking-[0.12em] uppercase transition-colors"
                                        >
                                          <span>{project.liveUrlLabel ?? 'Live'}</span>
                                          <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </article>
                            </div>
                          </ScrollScrubStage>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              ) : viewMode === 'spatial' ? (
                /* 3. SPASIAL MODE — Pure CSS 3D Curved Exhibition Ring (Zero WebGL) */
                <motion.div
                  key={`spatial-${selectedGroup}-${onlySaved}-${normalizedQuery}`}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: EASE_LUXURY }}
                >
                  <SpatialProjectsRing
                    projects={filteredProjects}
                    onInspect={setPreviewProject}
                    onOpenSatuRuangPdf={() => setSatuRuangPdfOpen(true)}
                    onResetFilters={hasActiveFilters ? resetAllFilters : undefined}
                  />
                </motion.div>
              ) : (
                /* 3. DAFTAR MODE — Editorial Index Table + Desktop Hover Thumbnail Preview + Look Closer */
                <motion.div
                  key={`list-${selectedGroup}-${onlySaved}-${normalizedQuery}`}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: EASE_LUXURY }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
                >
                  <div
                    onMouseLeave={() => setHoveredListProject(null)}
                    className="lg:col-span-8 rounded-2xl border border-[#E5D0AE]/20 bg-[#241914] overflow-hidden"
                  >
                    {/* Editorial Index Column Header */}
                    <div className="hidden sm:grid sm:grid-cols-12 gap-3 px-5 py-3 bg-[#1B120E] border-b border-[#E5D0AE]/14 font-mono text-[9.5px] tracking-[0.18em] uppercase text-[#C4AB90]">
                      <span className="col-span-1">No.</span>
                      <span className="col-span-5">Nama Proyek</span>
                      <span className="col-span-3">Kategori</span>
                      <span className="col-span-1">Tahun</span>
                      <span className="col-span-2 text-right">Aksi</span>
                    </div>

                    <div className="divide-y divide-[#E5D0AE]/12">
                      {filteredProjects.map((project, idx) => {
                        const isHovered = hoveredListProject?.slug === project.slug;
                        const isSatuRuang = project.slug === 'satu-ruang-creative';
                        return (
                          <div
                            key={project.slug}
                            onMouseEnter={() => {
                              if (canHoverFine) setHoveredListProject(project);
                              prefetchRoute(`/projects/${project.slug}`);
                            }}
                            className={`group px-4 sm:px-5 py-4 transition-colors ${
                              isHovered ? 'bg-[#302119]/90' : 'hover:bg-[#302119]/65'
                            }`}
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-3 items-center">
                              <span className="hidden sm:block sm:col-span-1 font-mono text-xs text-[#C29868] tabular-nums">
                                {String(idx + 1).padStart(2, '0')}
                              </span>

                              <button
                                type="button"
                                onClick={() => setPreviewProject(project)}
                                data-cursor-label="closer"
                                className="sm:col-span-5 text-left min-w-0 cursor-pointer space-y-0.5"
                              >
                                <span className="sm:hidden inline-block mr-2 font-mono text-[10px] text-[#C29868] tabular-nums">
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <span className="font-serif text-lg sm:text-xl font-light text-[#FAF6F0] group-hover:text-[#E5D0AE] transition-colors">
                                  {project.title}
                                </span>
                                <span className="block font-mono text-[9.5px] tracking-[0.13em] uppercase text-[#C4AB90] truncate">
                                  {project.role}
                                </span>
                              </button>

                              <div className="sm:col-span-3 flex flex-wrap items-center gap-1.5">
                                <span className="px-2.5 py-0.5 rounded-full bg-[#302119] border border-[#E5D0AE]/20 font-mono text-[9px] tracking-[0.12em] uppercase text-[#E5D0AE]">
                                  {project.showcaseGroup}
                                </span>
                                <span className="sm:hidden font-mono text-[10px] text-[#C4AB90] tabular-nums">
                                  · {project.year}
                                </span>
                              </div>

                              <span className="hidden sm:block sm:col-span-1 font-mono text-[11px] text-[#C4AB90] tabular-nums">
                                {project.year}
                              </span>

                              <div className="sm:col-span-2 flex items-center sm:justify-end gap-2 pt-1 sm:pt-0">
                                <button
                                  type="button"
                                  onClick={() => setPreviewProject(project)}
                                  data-cursor-label="closer"
                                  aria-label={`Lihat lebih dekat ${project.title}`}
                                  className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-full border border-[#E5D0AE]/28 bg-[#1B120E]/80 text-[#E5D0AE] hover:border-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] font-mono text-[9px] tracking-[0.12em] uppercase transition-colors cursor-pointer"
                                >
                                  <Eye className="size-3 shrink-0" aria-hidden="true" />
                                  <span className="sm:hidden lg:inline">Inspeksi</span>
                                </button>
                                {isSatuRuang && (
                                  <button
                                    type="button"
                                    onClick={() => setSatuRuangPdfOpen(true)}
                                    data-cursor-label="Buka PDF"
                                    aria-label="Buka Company Profile PDF Satu Ruang Creative"
                                    className="inline-flex items-center justify-center size-9 rounded-full border border-[#E5D0AE]/28 text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] transition-colors cursor-pointer"
                                  >
                                    <FileText className="size-3.5" aria-hidden="true" />
                                  </button>
                                )}
                                <Link
                                  to={`/projects/${project.slug}`}
                                  data-cursor-label="Buka ↗"
                                  aria-label={`Buka studi kasus ${project.title}`}
                                  className="inline-flex items-center justify-center size-9 rounded-full border border-[#E5D0AE]/28 text-[#FAF6F0] hover:border-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] transition-colors"
                                >
                                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                                </Link>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Desktop Floating Sticky Framed Thumbnail Preview Stage */}
                  <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24">
                    {(() => {
                      const activeItem = hoveredListProject ?? filteredProjects[0];
                      if (!activeItem) return null;
                      return (
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={activeItem.slug}
                            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97, y: 6 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: -4 }}
                            transition={{ duration: 0.18, ease: EASE_LUXURY }}
                            className="surface-dossier-folio rounded-2xl overflow-hidden"
                          >
                            <div className="bezel-window-bar">
                              <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-[#E5D0AE] truncate">
                                PRATINJAU · {activeItem.index}
                              </span>
                              <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#C4AB90]">
                                {activeItem.statusBadge}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => setPreviewProject(activeItem)}
                              data-cursor-label="closer"
                              className="relative block w-full aspect-[16/10] bg-[#1B120E] p-3 border-b border-[#E5D0AE]/14 cursor-zoom-in"
                            >
                              {activeItem.previewImage ? (
                                activeItem.previewImageFit === 'contain' ? (
                                  <div className="relative w-full h-full rounded-lg overflow-hidden border border-[#E5D0AE]/35 bg-linear-to-br from-[#FAF6F0] via-[#EFE6D8] to-[#E5D0AE]/70 flex items-center justify-center p-5">
                                    <SmoothImage
                                      src={activeItem.previewImage}
                                      alt={activeItem.previewCaption}
                                      decoding="async"
                                      style={{
                                        objectPosition: activeItem.previewObjectPosition ?? 'center',
                                      }}
                                      className="max-h-[112px] w-auto object-contain"
                                    />
                                  </div>
                                ) : (
                                  <div className="relative w-full h-full rounded-lg overflow-hidden border border-[#E5D0AE]/16 bg-[#241914]">
                                    <SmoothImage
                                      src={activeItem.previewImage}
                                      alt={activeItem.previewCaption}
                                      decoding="async"
                                      style={{
                                        objectPosition: activeItem.previewObjectPosition ?? 'center',
                                      }}
                                      className="w-full h-full object-cover"
                                    />
                                    <span
                                      aria-hidden="true"
                                      className="pointer-events-none absolute inset-0 rounded-lg shadow-[inset_0_0_0_1px_rgba(229,208,174,0.14)] bg-linear-to-t from-[#1B120E]/40 via-transparent to-[#1B120E]/12"
                                    />
                                  </div>
                                )
                              ) : (
                                <TypographicDossierPlate
                                  project={activeItem}
                                  compact
                                  className="w-full h-full border-0 rounded-lg overflow-hidden"
                                />
                              )}
                            </button>

                            <div className="p-5 space-y-3">
                              <p className="font-serif text-xl font-light text-[#FAF6F0] leading-snug">
                                {activeItem.title}
                              </p>
                              <p className="font-sans text-xs text-[#EFE6D8]/80 leading-relaxed line-clamp-3">
                                {activeItem.summary}
                              </p>
                              <div className="pt-2 flex items-center justify-between gap-2 border-t border-[#E5D0AE]/14">
                                <button
                                  type="button"
                                  onClick={() => setPreviewProject(activeItem)}
                                  className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.15em] uppercase text-[#E5D0AE] hover:text-[#FAF6F0] transition-colors cursor-pointer"
                                >
                                  <Eye className="size-3.5" aria-hidden="true" />
                                  <span>Lihat Lebih Dekat</span>
                                </button>
                                <Link
                                  to={`/projects/${activeItem.slug}`}
                                  className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.15em] uppercase text-[#C4AB90] hover:text-[#E5D0AE] transition-colors"
                                >
                                  <span>Studi Kasus</span>
                                  <ArrowUpRight className="size-3" aria-hidden="true" />
                                </Link>
                              </div>
                            </div>
                          </motion.div>
                        </AnimatePresence>
                      );
                    })()}
                  </aside>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </section>

      <ProjectPreviewModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
        onPrev={filteredProjects.length > 1 ? handlePreviewPrev : undefined}
        onNext={filteredProjects.length > 1 ? handlePreviewNext : undefined}
        positionLabel={
          activePreviewIndex >= 0
            ? `${String(activePreviewIndex + 1).padStart(2, '0')} / ${String(filteredProjects.length).padStart(2, '0')}`
            : undefined
        }
      />
      <CertificatePreviewModal
        entry={satuRuangPdfOpen ? SATU_RUANG_PDF_ENTRY : null}
        onClose={() => setSatuRuangPdfOpen(false)}
      />

      <NextChapterStrip
        to="/lab"
        chapterCode="06 · CREATIVE LAB"
        label="Creative Lab"
        subtitle="Coba langsung 5 exhibit arsitektur: Navigasi & Transisi, Kursor Reticle, Warna & Material, Odometer, dan Kanvas 120 FPS."
      />
    </div>
  );
};
