import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Maximize2,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  getProjectBySlug,
  projectsData,
  type ProjectEntry,
} from '@/data/projects';
import { personalData } from '@/data/personal';
import { ArchitectureBlueprint } from '@/components/projects/ArchitectureBlueprint';
import { AsisArchitectureExhibit } from '@/components/projects/AsisArchitectureExhibit';
import { SatuRuangStudioModule } from '@/components/projects/SatuRuangStudioModule';
import { TypographicDossierPlate } from '@/components/projects/TypographicDossierPlate';
import { ApertureFrame } from '@/components/motion/ApertureFrame';
import { KineticLabel } from '@/components/motion/KineticLabel';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { SectionSeam } from '@/components/motion/SectionSeam';
import { TextReveal } from '@/components/motion/TextReveal';
import { ParallaxFrame } from '@/components/motion/ParallaxFrame';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { CopyLinkButton } from '@/components/ui/CopyLinkButton';
import {
  EditorialAccordion,
  type EditorialAccordionItem,
} from '@/components/ui/EditorialAccordion';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { AuditRadialChart } from '@/components/viz/AuditRadialChart';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface ProjectCaseStudyContentProps {
  project: ProjectEntry;
}

const CASE_STUDY_SECTIONS = [
  { id: 'overview', num: '01', label: 'Konteks' },
  { id: 'architecture', num: '02', label: 'Arsitektur & Solusi' },
  { id: 'highlights', num: '03', label: 'Peran Nyata' },
  { id: 'outcomes', num: '04', label: 'Hasil & Bukti' },
] as const;

type CaseStudySectionId = (typeof CASE_STUDY_SECTIONS)[number]['id'];

const ProjectCaseStudyContent: React.FC<ProjectCaseStudyContentProps> = ({
  project,
}) => {
  const articleRef = useRef<HTMLDivElement | null>(null);
  const closeLightboxRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const [activeSectionId, setActiveSectionId] = useState<CaseStudySectionId>('overview');
  const [visualLightboxOpen, setVisualLightboxOpen] = useState(false);

  const prefersReducedMotion = useReducedMotion();
  const { pauseScroll, resumeScroll, scrollTo } = useSmoothScroll();

  const currentIdx = projectsData.findIndex((p) => p.slug === project.slug);
  const prevProject =
    projectsData[(currentIdx - 1 + projectsData.length) % projectsData.length];
  const nextProject = projectsData[(currentIdx + 1) % projectsData.length];

  const caseStudyUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/projects/${project.slug}`
      : `${personalData.siteUrl}/projects/${project.slug}`;

  const architectureItems = useMemo(
    () =>
      project.architectureFocus ?? [
        {
          label: 'Kontribusi & Pendekatan Implementasi',
          detail: project.contributionScope,
        },
        {
          label: 'Platform & Komponen Teknis',
          detail: `${project.platform} dengan stack utama ${project.stack.join(' · ')}.`,
        },
      ],
    [project],
  );

  const technicalNotesItems: EditorialAccordionItem[] = useMemo(
    () => [
      {
        id: 'scope-attribution',
        eyebrow: '01 · TRANSPARANSI PERAN',
        title: 'Ruang Lingkup & Batas Kontribusi',
        content: (
          <>
            <p>{project.contributionScope}</p>
            {project.verificationNotice && (
              <p className="text-cognac font-medium">{project.verificationNotice}</p>
            )}
          </>
        ),
      },
      {
        id: 'stack-methodology',
        eyebrow: '02 · ALAT & CARA KERJA',
        title: 'Platform, Stack & Sorotan Pengerjaan',
        content: (
          <>
            <p>
              <span className="font-medium text-espresso">Platform:</span>{' '}
              {project.platform} ({project.yearLabel}).
            </p>
            <p>
              <span className="font-medium text-espresso">Stack utama:</span>{' '}
              {project.stack.join(' · ')}.
            </p>
            {project.notableWork && (
              <p>
                <span className="font-medium text-espresso">Sorotan utama:</span>{' '}
                {project.notableWork}
              </p>
            )}
          </>
        ),
      },
      {
        id: 'case-study-discussion',
        eyebrow: '03 · DISKUSI LANJUT',
        title: 'Tanya Detail Proses atau Ajak Diskusi',
        content: (
          <>
            <p>
              Kalau ada bagian dari alur pengerjaan, catatan QA, atau detail teknis di studi kasus ini
              yang ingin ditanyakan lebih jauh, silakan salin tautannya atau kirim pesan langsung.
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 min-h-[44px] font-mono text-[11px] uppercase tracking-[0.16em] text-cognac hover:text-espresso border-b border-bronze pb-0.5 transition-colors"
            >
              <span>Buka Halaman Kontak</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </>
        ),
      },
    ],
    [project],
  );

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const elements = CASE_STUDY_SECTIONS.map((sec) =>
      document.getElementById(sec.id),
    ).filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          const nextId = visible[0].target.id as CaseStudySectionId;
          setActiveSectionId((prev) => (prev === nextId ? prev : nextId));
        }
      },
      {
        rootMargin: '-22% 0px -58% 0px',
        threshold: [0.05, 0.25],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [project.slug]);

  const scrollToSection = useCallback(
    (sectionId: CaseStudySectionId) => {
      setActiveSectionId(sectionId);
      const targetEl = document.getElementById(sectionId);
      if (!targetEl) return;

      const targetTop = targetEl.getBoundingClientRect().top + window.scrollY - 104;
      scrollTo(Math.max(0, targetTop), {
        duration: 0.75,
        immediate: Boolean(prefersReducedMotion),
      });
    },
    [prefersReducedMotion, scrollTo],
  );

  const openLightbox = useCallback(() => {
    setVisualLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setVisualLightboxOpen(false);
  }, []);

  useEffect(() => {
    if (!visualLightboxOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    pauseScroll();

    const rafId = window.requestAnimationFrame(() => {
      closeLightboxRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      resumeScroll();
      window.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current && previousFocusRef.current.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [closeLightbox, pauseScroll, resumeScroll, visualLightboxOpen]);

  return (
    <div ref={articleRef} className="w-full overflow-x-clip">
      <section
        data-cursor-tone="dark"
        className="relative bg-[#241914] text-ivory pt-24 sm:pt-28 lg:pt-32 pb-12 sm:pb-16 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
      >
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/projects"
              state={{ navDirection: -1 }}
              onMouseEnter={() => prefetchRoute('/projects')}
              onFocus={() => prefetchRoute('/projects')}
              onTouchStart={() => prefetchRoute('/projects')}
              className="group inline-flex items-center gap-2 min-h-[44px] text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-champagne hover:text-ivory transition-colors"
            >
              <ArrowLeft
                className="size-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-1 motion-reduce:transform-none"
                aria-hidden="true"
              />
              <KineticLabel>Kembali ke Daftar Karya</KineticLabel>
            </Link>
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-taupe tabular-nums">
              STUDI KASUS · {project.index} · {project.category}
            </span>
          </div>
          <HairlineRule tone="champagne" immediate className="mt-5" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pt-10 lg:pt-12 items-end">
            <div className="lg:col-span-7 space-y-5">
              <span
                className={`inline-block rounded-full text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium px-3.5 py-1 border ${
                  project.verificationState.includes('NDA')
                    ? 'border-[var(--semantic-nda)]/50 text-[var(--semantic-nda)]'
                    : project.verificationState === 'Verified Live Work'
                      ? 'border-[var(--semantic-live)]/45 text-[var(--semantic-live)]'
                      : 'border-champagne/30 text-champagne'
                }`}
              >
                {project.verificationState}
              </span>
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-light tracking-tight text-ivory/95"
                lines={[project.title]}
              />
              <p className="font-sans text-sm md:text-base text-ivory/80 prose-editorial">
                {project.subtitle}
              </p>
            </div>

            <Reveal variant="up" immediate delay={0.08} className="lg:col-span-5 min-w-0 lg:text-right space-y-4">
              <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-taupe">
                STATUS PROYEK
              </p>
              <p className="font-serif text-xl text-champagne/90 tabular-nums">{project.yearLabel}</p>

              <div className="pt-1 flex flex-wrap lg:justify-end items-center gap-2.5 sm:gap-3">
                <BookmarkButton
                  slug={project.slug}
                  projectTitle={project.title}
                  variant="pill"
                  surface="dark"
                />
                <CopyLinkButton
                  url={caseStudyUrl}
                  label="Salin Tautan"
                  copiedLabel="Tersalin"
                  toastTitle="Tautan Studi Kasus Tersalin"
                  surface="dark"
                  size="md"
                />
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="open"
                    className={
                      project.liveRoute
                        ? 'btn-atelier-ghost group inline-flex items-center justify-center gap-2 max-w-full min-w-0 min-h-[44px] overflow-hidden px-4 xl:px-5 py-2.5 rounded-full border border-champagne/35 bg-espresso/60 text-champagne font-mono text-[11px] xl:text-xs tracking-[0.12em] xl:tracking-[0.16em] uppercase hover:border-champagne hover:text-ivory transition-all'
                        : 'btn-atelier-primary organic-shimmer group inline-flex items-center justify-center gap-2 max-w-full min-w-0 min-h-[44px] overflow-hidden px-4 xl:px-5 py-2.5 rounded-full bg-champagne text-obsidian font-mono text-[11px] xl:text-xs tracking-[0.12em] xl:tracking-[0.16em] uppercase font-medium hover:bg-ivory transition-all'
                    }
                  >
                    <KineticLabel className="truncate text-ellipsis">
                      {project.liveUrlLabel ?? 'Live App'}
                    </KineticLabel>
                    <ExternalLink
                      className="size-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                  </a>
                )}
                {project.liveRoute && (
                  <Link
                    to={project.liveRoute}
                    data-cursor="view"
                    className="btn-atelier-primary organic-shimmer group inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-champagne text-obsidian font-mono text-xs tracking-[0.18em] uppercase font-medium hover:bg-ivory transition-all"
                  >
                    <KineticLabel>Buka Creative Lab</KineticLabel>
                    <ArrowUpRight
                      className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                  </Link>
                )}
                {!project.liveUrl && !project.liveRoute && (
                  <span className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full border border-champagne/25 bg-espresso/60 font-mono text-[10px] tracking-[0.16em] uppercase text-champagne/90">
                    <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{project.verificationState.includes('NDA') ? 'Internal NDA' : 'Proyek Akademik'}</span>
                  </span>
                )}
              </div>
            </Reveal>
          </div>

          {project.verificationNotice && (
            <Reveal variant="up" immediate delay={0.12} className="mt-10 lg:mt-12">
              <div className="surface-atelier-bevel flex items-start gap-3 p-5 rounded-2xl text-[15px] sm:text-base lg:text-sm text-champagne">
                <AlertCircle className="size-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-champagne mb-1">
                    CATATAN PERAN &amp; STATUS
                  </p>
                  <p className="font-sans leading-[1.7] text-ivory/85 max-w-[65ch]">
                    {project.verificationNotice}
                  </p>
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      <SectionSeam
        variant="editorial-notch"
        fromColor="#241914"
        toColor="#FAF6F0"
        tone="light"
      />

      <section
        data-cursor-tone="light"
        className="relative bg-[#FAF6F0] text-espresso py-12 sm:py-16 lg:py-20 px-5 sm:px-8 lg:px-10 2xl:px-12"
      >
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto space-y-12 sm:space-y-16">
          <figure className="group rounded-2xl border border-bronze/22 bg-obsidian overflow-hidden shadow-md">
            <button
              type="button"
              onClick={openLightbox}
              data-cursor="ZOOM"
              aria-label={`Perbesar pratinjau visual ${project.title}`}
              className="relative block w-full text-left cursor-zoom-in focus-visible:outline-2 focus-visible:outline-champagne"
            >
              <ApertureFrame>
                {project.previewImage ? (
                  <ParallaxFrame
                    className="aspect-video max-h-[480px] w-full flex items-center justify-center"
                    offset={10}
                  >
                    <div
                      className="w-full h-full flex items-center justify-center"
                      style={{ backgroundColor: project.previewBg ?? '#33241C' }}
                    >
                      <SmoothImage
                        src={project.previewImage}
                        alt={project.previewCaption}
                        decoding="async"
                        style={{ objectPosition: project.previewObjectPosition ?? 'center' }}
                        className={`w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.015] motion-reduce:transform-none ${
                          project.previewImageFit === 'contain'
                            ? 'object-contain p-8 sm:p-16'
                            : 'object-cover'
                        }`}
                      />
                    </div>
                  </ParallaxFrame>
                ) : (
                  <TypographicDossierPlate
                    project={project}
                    className="min-h-[300px] sm:min-h-[440px] border-0"
                  />
                )}
              </ApertureFrame>

              <span
                aria-hidden="true"
                className="pointer-events-none hidden sm:inline-flex items-center gap-1.5 absolute bottom-4 right-4 z-20 px-3 py-1.5 rounded-full bg-obsidian/80 border border-champagne/25 font-mono text-[10px] tracking-[0.16em] uppercase text-champagne opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              >
                <Maximize2 className="size-3" />
                <span>Lihat Ukuran Penuh</span>
              </span>
            </button>
            <figcaption className="px-5 sm:px-6 py-3.5 bg-obsidian text-champagne/85 font-mono text-[11px] tracking-[0.18em] uppercase border-t border-champagne/15 flex flex-wrap items-center justify-between gap-3">
              <span className="min-w-0">{project.previewCaption}</span>
              <button
                type="button"
                onClick={openLightbox}
                className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] text-[10px] tracking-[0.18em] uppercase text-champagne hover:text-ivory transition-colors cursor-pointer shrink-0"
              >
                <Maximize2 className="size-3.5" aria-hidden="true" />
                <span>Perbesar Visual</span>
              </button>
            </figcaption>
          </figure>

          {/* Compact Wrapped Mobile & Tablet Chapter Jump Strip (Zero Crop) */}
          <nav
            aria-label="Lompat bab studi kasus"
            className="lg:hidden flex flex-wrap items-center gap-2 pb-2 border-b border-bronze/20"
          >
            {CASE_STUDY_SECTIONS.map((section) => {
              const isActive = activeSectionId === section.id;
              return (
                <button
                  key={`mobile-${section.id}`}
                  type="button"
                  onClick={() => scrollToSection(section.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full border font-mono text-[10px] tracking-[0.13em] uppercase transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#241914] text-[#E5D0AE] border-[#241914] font-medium'
                      : 'bg-[#FAF6F0] text-[#654B39] border-[#8A6D4B]/28 hover:border-[#241914]/50'
                  }`}
                >
                  <span className="tabular-nums opacity-75">{section.num}</span>
                  <span>{section.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 items-start">
            <aside className="md:col-span-5 lg:col-span-4 lg:sticky lg:top-24 space-y-6">
              {/* Foldwild-Inspired Sticky Vertical Chapter Index Rail (Desktop `lg+`) */}
              <nav
                aria-label="Navigasi bagian studi kasus"
                className="hidden lg:block pb-3 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.22em] uppercase text-mocha">
                  <span>CHAPTER RAIL</span>
                  <span className="tabular-nums text-bronze">01–04</span>
                </div>
                <ul className="border-l border-bronze/28 space-y-1">
                  {CASE_STUDY_SECTIONS.map((section) => {
                    const isActive = activeSectionId === section.id;
                    return (
                      <li key={section.id}>
                        <button
                          type="button"
                          onClick={() => scrollToSection(section.id)}
                          aria-current={isActive ? 'location' : undefined}
                          className={`group w-full text-left pl-4 py-2.5 -ml-px border-l-2 font-mono text-[11px] tracking-[0.15em] uppercase transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                            isActive
                              ? 'border-[#241914] text-[#241914] font-medium'
                              : 'border-transparent text-mocha/75 hover:text-espresso hover:border-bronze/55'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <span className="tabular-nums text-[10px] text-bronze">
                              {section.num}
                            </span>
                            <span>{section.label}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="surface-warm-stationery rounded-2xl p-6 sm:p-7 space-y-6">
                <div className="relative z-10">
                  <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-mocha">
                    PLATFORM
                  </p>
                  <p className="font-sans text-sm font-medium text-espresso mt-1">
                    {project.platform}
                  </p>
                </div>

                <div className="relative z-10 pt-5 border-t border-espresso/15">
                  <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-mocha">
                    PERAN
                  </p>
                  <p className="font-serif text-lg sm:text-xl text-espresso mt-1.5 leading-snug">
                    {project.role}
                  </p>
                </div>

                <div className="relative z-10 pt-5 border-t border-espresso/15">
                  <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-mocha">
                    MASALAH &amp; KONTEKS
                  </p>
                  <p className="font-sans text-sm text-espresso/85 mt-2 leading-[1.7]">
                    {project.problemContext}
                  </p>
                </div>

                <div className="relative z-10 pt-5 border-t border-espresso/15">
                  <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-mocha">
                    YANG DIKERJAKAN
                  </p>
                  <p className="font-sans text-sm text-espresso/82 mt-2 leading-[1.7]">
                    {project.contributionScope}
                  </p>
                </div>

                {project.notableWork && (
                  <div className="relative z-10 pt-5 border-t border-espresso/15">
                    <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-mocha">
                      SOROTAN UTAMA
                    </p>
                    <p className="font-sans text-sm text-espresso font-medium mt-2 leading-[1.7]">
                      {project.notableWork}
                    </p>
                  </div>
                )}

                <div className="relative z-10 pt-5 border-t border-espresso/15">
                  <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-mocha mb-3">
                    STACK &amp; ALAT
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1 rounded-lg bg-ivory border border-bronze/22 text-[10px] md:text-xs font-mono uppercase tracking-[0.14em] font-medium text-espresso"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {project.liveUrl && (
                  <div className="relative z-10 pt-5 border-t border-espresso/15">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="open"
                      className="group inline-flex items-center gap-2 min-h-[44px] font-mono text-[11px] tracking-[0.18em] uppercase text-espresso border-b border-espresso pb-1 hover:text-mocha hover:border-mocha transition-colors"
                    >
                      <KineticLabel>Buka Tautan Live</KineticLabel>
                      <ExternalLink
                        className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                )}
              </div>
            </aside>

            <Reveal variant="up" delay={0.08} className="md:col-span-7 lg:col-span-8 space-y-10 sm:space-y-12">
              <section id="overview" className="scroll-mt-28 space-y-5">
                <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-mocha tabular-nums">
                  01 · CERITA &amp; LATAR BELAKANG
                </p>
                <div className="space-y-4 font-sans text-sm md:text-base text-espresso/85 prose-editorial">
                  {project.overview.map((p, idx) => (
                    <p key={`${project.slug}-overview-${idx}`}>{p}</p>
                  ))}
                </div>
              </section>

              <div aria-hidden="true" className="editorial-rule-ornament">
                <span className="editorial-rule-ornament-diamond" />
              </div>

              <section id="architecture" className="scroll-mt-28 space-y-5">
                <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-mocha tabular-nums">
                  02 · ALUR &amp; PENDEKATAN
                </p>
                {project.slug === 'asis-builder-page-generator' && (
                  <div className="space-y-5">
                    <AuditRadialChart variant="full" />
                    <AsisArchitectureExhibit />
                  </div>
                )}
                {project.slug === 'satu-ruang-creative' && (
                  <SatuRuangStudioModule />
                )}
                {project.blueprintStages && project.blueprintStages.length > 0 && (
                  <ArchitectureBlueprint
                    projectTitle={project.title}
                    stages={project.blueprintStages}
                    stack={project.stack}
                  />
                )}
                <div className="space-y-3.5">
                  {architectureItems.map((arch, idx) => (
                    <div
                      key={`${project.slug}-arch-${arch.label}`}
                      className="surface-warm-stationery rounded-2xl p-5 sm:p-6 space-y-1.5"
                    >
                      <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-cognac tabular-nums">
                        {String(idx + 1).padStart(2, '0')} · {arch.label}
                      </p>
                      <p className="font-sans text-sm md:text-[15px] text-espresso/85 prose-editorial">
                        {arch.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <div aria-hidden="true" className="editorial-rule-ornament">
                <span className="editorial-rule-ornament-diamond" />
              </div>

              <section id="highlights" className="scroll-mt-28 space-y-5">
                <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-mocha tabular-nums">
                  03 · CATATAN TEKNIS &amp; PERAN
                </p>
                <EditorialAccordion
                  items={technicalNotesItems}
                  surface="light"
                  defaultOpenIds={['scope-attribution']}
                />
              </section>

              <div aria-hidden="true" className="editorial-rule-ornament">
                <span className="editorial-rule-ornament-diamond" />
              </div>

              <section id="outcomes" className="scroll-mt-28 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-mocha tabular-nums">
                    04 · HASIL &amp; STATUS
                  </p>
                  <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-cognac tabular-nums">
                    {project.verificationState} · {project.yearLabel}
                  </span>
                </div>
                <ul className="space-y-4">
                  {project.outcomes.map((outcome) => (
                    <li
                      key={outcome}
                      className="flex items-start gap-3 font-sans text-[15px] sm:text-base leading-[1.7] text-espresso max-w-[64ch]"
                    >
                      <CheckCircle2
                        className="size-5 text-mocha shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>
          </div>
        </div>
      </section>

      <SectionSeam
        variant="editorial-notch"
        fromColor="#FAF6F0"
        toColor="#302119"
        tone="dark"
      />

      <nav
        data-cursor-tone="dark"
        aria-label="Navigasi antar studi kasus proyek"
        className="cv-section relative bg-[#302119] text-ivory overflow-hidden"
      >
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 px-5 sm:px-8 lg:px-10 2xl:px-12 py-8 sm:py-10">
          <Link
            to={`/projects/${prevProject.slug}`}
            state={{ navDirection: -1 }}
            onMouseEnter={() => prefetchRoute(`/projects/${prevProject.slug}`)}
            onFocus={() => prefetchRoute(`/projects/${prevProject.slug}`)}
            onTouchStart={() => prefetchRoute(`/projects/${prevProject.slug}`)}
            className="surface-dossier-folio relative group rounded-2xl p-6 sm:p-8 md:p-9 lg:p-11 flex flex-col justify-between gap-5 min-w-0 overflow-hidden"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 z-10 h-[1.5px] bg-champagne origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            />
            <div className="relative z-10 space-y-1.5">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.22em] uppercase text-champagne">
                <ArrowLeft
                  className="size-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-1.5 motion-reduce:transform-none"
                  aria-hidden="true"
                />
                Studi Kasus Sebelumnya
              </span>
              <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] text-taupe tabular-nums">
                {prevProject.index} · {prevProject.category}
              </p>
            </div>
            <span className="relative z-10 font-serif text-2xl sm:text-3xl md:text-4xl font-light text-ivory group-hover:text-champagne transition-colors duration-300 wrap-break-word">
              {prevProject.title}
            </span>
          </Link>

          <Link
            to={`/projects/${nextProject.slug}`}
            state={{ navDirection: 1 }}
            onMouseEnter={() => prefetchRoute(`/projects/${nextProject.slug}`)}
            onFocus={() => prefetchRoute(`/projects/${nextProject.slug}`)}
            onTouchStart={() => prefetchRoute(`/projects/${nextProject.slug}`)}
            className="surface-dossier-folio relative group rounded-2xl p-6 sm:p-8 md:p-9 lg:p-11 flex flex-col justify-between gap-5 md:items-end md:text-right min-w-0 overflow-hidden"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 z-10 h-[1.5px] bg-champagne origin-right scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            />
            <div className="relative z-10 space-y-1.5 md:flex md:flex-col md:items-end">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.22em] uppercase text-champagne">
                Studi Kasus Berikutnya
                <ArrowRight
                  className="size-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </span>
              <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] text-taupe tabular-nums">
                {nextProject.index} · {nextProject.category}
              </p>
            </div>
            <span className="relative z-10 font-serif text-2xl sm:text-3xl md:text-4xl font-light text-ivory group-hover:text-champagne transition-colors duration-300 wrap-break-word">
              {nextProject.title}
            </span>
          </Link>
        </div>
      </nav>

      {/* Interactive Visual Inspection Lightbox Portal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {visualLightboxOpen && (
              <motion.div
                key={`visual-lightbox-${project.slug}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0.14 : 0.24, ease: EASE_LUXURY }}
                onClick={closeLightbox}
                className="fixed inset-0 z-[98] flex items-center justify-center p-3 sm:p-6 md:p-10 bg-[#1B1310]/[0.90] overflow-hidden overscroll-none"
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label={`Inspeksi Visual: ${project.title}`}
                  style={{ transformOrigin: 'center center' }}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 10, scale: 0.95 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 8, scale: 0.96, transition: { duration: 0.16, ease: EASE_LUXURY } }
                  }
                  transition={{ duration: prefersReducedMotion ? 0.12 : 0.22, ease: EASE_LUXURY }}
                  data-cursor-tone="dark"
                  onClick={(e) => e.stopPropagation()}
                  className="glass-atelier-sheet w-full max-w-5xl max-h-[88dvh] rounded-2xl text-ivory overflow-hidden flex flex-col will-change-[transform,opacity]"
                >
                  <div className="glass-inner-rim border-x-0 border-t-0 shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-champagne/18">
                    <div className="relative z-10 min-w-0 flex-1 space-y-0.5">
                      <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-champagne truncate tabular-nums">
                        INSPEKSI VISUAL · ENTRI {project.index}
                      </p>
                      <h2 className="font-serif text-lg sm:text-xl font-light text-ivory truncate">
                        {project.title}
                      </h2>
                    </div>

                    <button
                      ref={closeLightboxRef}
                      type="button"
                      onClick={closeLightbox}
                      aria-label="Tutup inspeksi visual"
                      className="hit-expand-44 relative z-10 shrink-0 size-10 sm:size-11 rounded-full border border-champagne/28 bg-espresso/75 flex items-center justify-center text-champagne hover:bg-champagne hover:text-obsidian transition-colors cursor-pointer"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div
                    data-lenis-prevent
                    className="flex-1 min-h-0 overflow-auto p-4 sm:p-6 flex items-center justify-center bg-[#1B1310]"
                    style={
                      project.previewImage
                        ? { backgroundColor: project.previewBg ?? '#211814' }
                        : undefined
                    }
                  >
                    {project.previewImage ? (
                      <SmoothImage
                        src={project.previewImage}
                        alt={project.previewCaption}
                        decoding="async"
                        className="max-w-full max-h-[68dvh] w-auto h-auto object-contain rounded-lg"
                      />
                    ) : (
                      <div className="w-full max-w-3xl">
                        <TypographicDossierPlate
                          project={project}
                          className="min-h-[300px] sm:min-h-[420px] rounded-xl border border-champagne/20"
                        />
                      </div>
                    )}
                  </div>

                  <div className="shrink-0 px-4 sm:px-6 py-3 border-t border-champagne/15 bg-[#1B120E] flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.15em] uppercase text-taupe">
                    <span className="min-w-0 truncate">
                      {project.role} · {project.stack.slice(0, 3).join(' · ')}
                    </span>
                    <span className="text-champagne/80 shrink-0">ESC TUTUP</span>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
};

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const project = slug ? getProjectBySlug(slug) : undefined;

  if (!project) {
    return (
      <section className="min-h-[80vh] bg-obsidian text-ivory flex flex-col items-center justify-center px-4 sm:px-6 pt-24 pb-16 text-center">
        <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-champagne mb-4">
          ENTRI TIDAK DITEMUKAN
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light tracking-tight mb-6 text-ivory/95">
          Dossier proyek yang dicari tidak tersedia.
        </h1>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 min-h-[44px] px-6 py-3 rounded-full bg-champagne text-obsidian font-mono text-xs tracking-[0.18em] uppercase font-medium hover:bg-ivory transition-colors"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Kembali ke Arsip Proyek
        </Link>
      </section>
    );
  }

  return <ProjectCaseStudyContent key={project.slug} project={project} />;
};
