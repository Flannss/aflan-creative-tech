import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Eye,
  ExternalLink,
  FileText,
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
import { SectionSeam } from '@/components/motion/SectionSeam';
import { TextReveal } from '@/components/motion/TextReveal';
import { ProjectPreviewModal } from '@/components/projects/ProjectPreviewModal';
import { TypographicDossierPlate } from '@/components/projects/TypographicDossierPlate';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { useBookmarkedProjects } from '@/hooks/useBookmarkedProjects';
import { EASE_LUXURY } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

type ShowcaseFilter = 'Semua' | ProjectShowcaseGroup;

const SHOWCASE_TABS: ReadonlyArray<{ id: ShowcaseFilter; label: string }> = [
  { id: 'Semua', label: 'Semua' },
  { id: 'Produk Web', label: 'Produk Web' },
  { id: 'Studio & Brand', label: 'Studio & Brand' },
  { id: 'Sistem & Riset', label: 'Sistem & Riset' },
] as const;

const BUBBLE_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 34,
  mass: 0.8,
};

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

export const ProjectsPage: React.FC = () => {
  const [selectedGroup, setSelectedGroup] = useState<ShowcaseFilter>('Semua');
  const [hoveredGroup, setHoveredGroup] = useState<ShowcaseFilter | null>(null);
  const [onlySaved, setOnlySaved] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [previewProject, setPreviewProject] = useState<ProjectEntry | null>(null);
  const [satuRuangPdfOpen, setSatuRuangPdfOpen] = useState<boolean>(false);

  const prefersReducedMotion = useReducedMotion();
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

    // Prioritize ASIS Builder as spotlight when viewing all projects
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

  const hasActiveFilters =
    selectedGroup !== 'Semua' || onlySaved || normalizedQuery.length > 0;

  const resetAllFilters = () => {
    setSelectedGroup('Semua');
    setOnlySaved(false);
    setSearchQuery('');
  };

  return (
    <div className="w-full overflow-x-clip">
      {/* Dark Editorial Header + Bubble Tab Filter + Search */}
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

          {/* Filter Strip: Zero-Crop 2-Col Grid on Mobile + Inline Bubble Pill on Desktop, Full-Width Search */}
          <div className="mt-8 lg:mt-10 space-y-3.5 lg:space-y-0 lg:flex lg:items-center lg:justify-between lg:gap-4">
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

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full lg:w-auto">
              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#E5D0AE]/65"
                  aria-hidden="true"
                />
                <input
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

      {/* Modern Quiet-Luxury Editorial Showcase Body (Zero Book Style) */}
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
              <motion.div
                key={`${selectedGroup}-${onlySaved}-${normalizedQuery}`}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: EASE_LUXURY }}
                className="space-y-8 lg:space-y-10"
              >
                {/* 1. FEATURED SPOTLIGHT CARD — Wide Editorial 2-Column Split */}
                {spotlightProject && (
                  <article className="group rounded-2xl border border-[#E5D0AE]/24 bg-[#241914] overflow-hidden shadow-[0_18px_42px_-16px_rgba(10,6,4,0.6)]">
                    <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                      {/* Left Media Stage */}
                      <div className="lg:col-span-6 relative bg-[#1B120E] border-b lg:border-b-0 lg:border-r border-[#E5D0AE]/14 flex flex-col">
                        <div className="bezel-window-bar">
                          <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#E5D0AE] tabular-nums">
                            SOROTAN UTAMA · {spotlightProject.index}
                          </span>
                          <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#C4AB90]">
                            {spotlightProject.statusBadge}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setPreviewProject(spotlightProject)}
                          data-cursor="ZOOM"
                          aria-label={`Pratinjau cepat ${spotlightProject.title}`}
                          className="relative flex-1 min-h-[230px] aspect-[16/10] w-full overflow-hidden text-left cursor-zoom-in"
                          style={{ backgroundColor: spotlightProject.previewBg ?? '#241914' }}
                        >
                          {spotlightProject.previewImage ? (
                            <SmoothImage
                              src={spotlightProject.previewImage}
                              alt={spotlightProject.previewCaption}
                              decoding="async"
                              style={{
                                objectPosition: spotlightProject.previewObjectPosition ?? 'center',
                              }}
                              className={`w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02] motion-reduce:transform-none ${
                                spotlightProject.previewImageFit === 'contain'
                                  ? 'object-contain p-8 sm:p-12'
                                  : 'object-cover'
                              }`}
                            />
                          ) : (
                            <TypographicDossierPlate
                              project={spotlightProject}
                              compact
                              className="w-full h-full border-0"
                            />
                          )}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#241914]/88 border border-[#E5D0AE]/32 font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#E5D0AE]"
                          >
                            <Eye className="size-3" />
                            <span>Pratinjau</span>
                          </span>
                        </button>
                      </div>

                      {/* Right Structured Dossier */}
                      <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6 min-w-0">
                        <div className="space-y-4 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-block px-3 py-1 rounded-full bg-[#302119] border border-[#E5D0AE]/30 font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#E5D0AE]">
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

                          {/* Problem Context + Primary Outcome Strip */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            <div className="surface-inset-well rounded-xl p-3.5 space-y-1">
                              <span className="block font-mono text-[9px] tracking-[0.16em] uppercase text-[#C29868]">
                                KONTEKS &amp; MASALAH
                              </span>
                              <p className="font-sans text-xs text-[#EFE6D8]/82 leading-relaxed">
                                {spotlightProject.problemContext}
                              </p>
                            </div>
                            <div className="surface-inset-well rounded-xl p-3.5 space-y-1">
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
                            onMouseEnter={() => prefetchRoute(`/projects/${spotlightProject.slug}`)}
                            className="btn-atelier-primary inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#E5D0AE] text-[#241914] hover:bg-[#FAF6F0] font-mono text-[10.5px] tracking-[0.15em] uppercase font-medium transition-colors"
                          >
                            <KineticLabel>Buka Studi Kasus</KineticLabel>
                            <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
                          </Link>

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
                )}

                {/* 2. ASYMMETRIC EDITORIAL GRID FOR REMAINING PROJECTS */}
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

                      return (
                        <article
                          key={project.slug}
                          className={`${colSpanClass} group rounded-2xl border border-[#E5D0AE]/18 bg-[#241914] hover:border-[#E5D0AE]/42 transition-colors overflow-hidden flex flex-col min-w-0`}
                        >
                          {/* Crisp 16:10 Media Frame */}
                          <button
                            type="button"
                            onClick={() => setPreviewProject(project)}
                            data-cursor="ZOOM"
                            aria-label={`Pratinjau cepat ${project.title}`}
                            className="relative block w-full aspect-[16/10] overflow-hidden border-b border-[#E5D0AE]/14 cursor-zoom-in"
                            style={{ backgroundColor: project.previewBg ?? '#1B120E' }}
                          >
                            {project.previewImage ? (
                              <SmoothImage
                                src={project.previewImage}
                                alt={project.previewCaption}
                                loading="lazy"
                                decoding="async"
                                style={{
                                  objectPosition: project.previewObjectPosition ?? 'center',
                                }}
                                className={`w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025] motion-reduce:transform-none ${
                                  project.previewImageFit === 'contain'
                                    ? 'object-contain p-7 sm:p-10'
                                    : 'object-cover'
                                }`}
                              />
                            ) : (
                              <TypographicDossierPlate
                                project={project}
                                compact
                                className="w-full h-full border-0"
                              />
                            )}

                            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#241914]/90 border border-[#E5D0AE]/28 font-mono text-[9px] tracking-[0.14em] uppercase text-[#E5D0AE]">
                              {project.statusBadge}
                            </span>

                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#241914]/86 border border-[#E5D0AE]/24 font-mono text-[9px] tracking-[0.16em] uppercase text-[#C4AB90] tabular-nums"
                            >
                              {project.index}
                            </span>
                          </button>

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

                              {/* Verified Key Outcome Bullet */}
                              <div className="rounded-xl bg-[#1B120E]/85 border border-[#E5D0AE]/12 px-3.5 py-2.5 flex items-start gap-2">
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
                      );
                    })}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>

      <ProjectPreviewModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />
      <CertificatePreviewModal
        entry={satuRuangPdfOpen ? SATU_RUANG_PDF_ENTRY : null}
        onClose={() => setSatuRuangPdfOpen(false)}
      />

      <NextChapterStrip
        to="/lab"
        chapterCode="06 · CREATIVE LAB"
        label="Creative Lab"
        subtitle="Coba langsung 5 exhibit arsitektur: Navigasi & Transisi, Kursor Loupe, Warna & Material, Odometer, dan Kanvas 120 FPS."
      />
    </div>
  );
};
