import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import type { ProjectCategory, ProjectEntry } from '@/data/projects';
import { TypographicDossierPlate } from '@/components/projects/TypographicDossierPlate';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { useCanHoverFine, useMediaQuery } from '@/hooks/useMediaQuery';
import { useSpecularBorder } from '@/hooks/useSpecularBorder';
import { EASE_LUXURY } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface ProjectAccordionStripProps {
  projects: ProjectEntry[];
  onOpenPreview?: (project: ProjectEntry) => void;
}

const SHORT_SLEEVE_TITLES: Record<string, string> = {
  'asis-builder-page-generator': 'ASIS Builder',
  'kompresor-media': 'Kompresor Media',
  'satu-ruang-creative': 'SatuRuang Creative',
  'somasii-lost-and-found': 'SOMASII Mobile',
  'aflan-digital-identity': 'AFLAN DOSSIER',
};

const COMPACT_CATEGORY: Record<ProjectCategory, string> = {
  'Web Development': 'Web',
  'Mobile Application': 'Mobile',
  'QA & Evaluation': 'QA',
};

const CHROME_SLUGS: Record<string, string> = {
  'asis-builder-page-generator': 'NDA · PT Puskomedia',
  'kompresor-media': 'kompresor-media.vercel.app',
  'satu-ruang-creative': 'SatuRuang Creative',
  'somasii-lost-and-found': 'Flutter · Firebase',
  'aflan-digital-identity': 'aflandossier.vercel.app',
};

/**
 * Curated concise tag chips (max 3 short items) so sleeves never clip or ellipsis-truncate (`...`).
 */
const CLEAN_SLEEVE_TAGS: Record<string, readonly string[]> = {
  'kompresor-media': ['Local Media', '2K–8K', 'Vercel'],
  'satu-ruang-creative': ['UI/UX', 'Web', 'CMYK'],
  'somasii-lost-and-found': ['Flutter', 'Firestore', 'Firebase'],
  'asis-builder-page-generator': ['Laravel', 'Tailwind', 'QA 1.950'],
  'aflan-digital-identity': ['React', 'TypeScript', 'Motion'],
};

const HOVER_INTENT_MS = 110;

/**
 * Interactive Archival Sleeve Accordion ("Rak Karya") for `/projects`:
 * - Desktop (`lg+`): Proportionate `380px–400px` Roasted Chocolate sleeves expanding smoothly
 *   (`flex-grow: 1 -> 4.2`) on click or `110ms` hover-intent debounce (zero jitter).
 * - Stabilized expanded inner grid (`min-w-[520px] xl:min-w-[580px]`) + `180ms` opacity crossfade
 *   eliminates mid-expand word-wrap reflow while guaranteeing 100% unclipped CTA & tags.
 * - Mobile / Tablet (`<1024px`): Roomy stacked visual cards.
 */
export const ProjectAccordionStrip: React.FC<ProjectAccordionStripProps> = ({
  projects,
  onOpenPreview,
}) => {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const specularProps = useSpecularBorder();

  const [selectedSlug, setSelectedSlug] = useState<string>(
    projects[0]?.slug ?? '',
  );
  const hoverTimerRef = useRef<number | null>(null);

  const activeSlug = projects.some((p) => p.slug === selectedSlug)
    ? selectedSlug
    : (projects[0]?.slug ?? '');

  const clearHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  useEffect(() => clearHoverTimer, []);

  const handleIntentEnter = (slug: string) => {
    prefetchRoute(`/projects/${slug}`);
    if (!canHoverFine || slug === activeSlug) return;
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      setSelectedSlug(slug);
      hoverTimerRef.current = null;
    }, HOVER_INTENT_MS);
  };

  const getCleanTags = (project: ProjectEntry): readonly string[] =>
    CLEAN_SLEEVE_TAGS[project.slug] ?? project.stack.slice(0, 3);

  const renderFramedPreview = (project: ProjectEntry, compactHeight = false) => {
    const isSomasii = project.slug === 'somasii-lost-and-found';
    const isContainArtwork = project.previewImageFit === 'contain';
    const statusLabel = project.liveUrl
      ? 'Live'
      : project.verificationState.includes('NDA')
        ? 'NDA'
        : 'Akademik';

    return (
      <div className="surface-inset-well flex flex-col h-full w-full overflow-hidden rounded-xl border border-[#E5D0AE]/22">
        <div className="bezel-window-bar shrink-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="size-2 rounded-full bg-[#E5D0AE]/75" />
            <span className="size-2 rounded-full bg-[#C29868]/65" />
            <span className="size-2 rounded-full bg-[#8A6D4B]/60" />
          </div>
          <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#E5D0AE]/85 truncate">
            {CHROME_SLUGS[project.slug] ?? project.platform}
          </span>
          <span className="font-mono text-[8.5px] tracking-[0.14em] uppercase text-[#C4AB90]/80 shrink-0">
            {statusLabel}
          </span>
        </div>

        <div
          className={`relative flex-1 min-h-0 w-full overflow-hidden flex items-center justify-center ${
            compactHeight ? 'aspect-[16/10]' : ''
          }`}
          style={{ backgroundColor: project.previewBg ?? '#1B120E' }}
        >
          {project.previewImage ? (
            isSomasii ? (
              <div className="w-full h-full bg-[#16100D] p-4 flex items-center justify-center">
                <div className="relative w-full h-full max-w-[360px] rounded-lg overflow-hidden border border-[#E5D0AE]/22 bg-[#231A15]">
                  <SmoothImage
                    src={project.previewImage}
                    alt={project.previewCaption}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain bg-[#16100D] p-1"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#1A120E]/32 via-transparent to-[#1A120E]/12"
                  />
                </div>
              </div>
            ) : (
              <SmoothImage
                src={project.previewImage}
                alt={project.previewCaption}
                loading="lazy"
                decoding="async"
                style={{
                  objectPosition: isContainArtwork
                    ? 'center'
                    : (project.previewObjectPosition ?? 'top center'),
                }}
                className={`w-full h-full ${
                  isContainArtwork ? 'object-contain p-5' : 'object-cover object-top'
                }`}
              />
            )
          ) : (
            <TypographicDossierPlate
              project={project}
              compact
              className="w-full h-full border-0"
            />
          )}
        </div>
      </div>
    );
  };

  /* Mobile / Tablet (<1024px): Roomy Stacked Cards */
  if (!isDesktop) {
    return (
      <div className="space-y-5">
        {projects.map((project) => (
          <article
            key={project.slug}
            className="surface-dossier-folio rounded-2xl overflow-hidden p-4 sm:p-5 space-y-4"
          >
            {renderFramedPreview(project, true)}

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#E5D0AE] tabular-nums">
                  {project.index} · {COMPACT_CATEGORY[project.category]}
                </span>
                <BookmarkButton
                  slug={project.slug}
                  projectTitle={project.title}
                  variant="icon"
                  surface="dark"
                  subtle
                />
              </div>

              <h3 className="font-serif text-2xl font-light text-[#FAF6F0] leading-snug">
                {project.title}
              </h3>

              <p className="font-sans text-sm text-[#EFE6D8]/82 leading-[1.66]">
                {project.summary}
              </p>

              <div className="flex flex-wrap items-center gap-1.5">
                {getCleanTags(project).map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-full border border-[#E5D0AE]/20 bg-[#1B120E]/75 font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#E5D0AE]/90"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="pt-3 border-t border-[#E5D0AE]/14 flex flex-wrap items-center justify-between gap-3">
                <Link
                  to={`/projects/${project.slug}`}
                  onMouseEnter={() => prefetchRoute(`/projects/${project.slug}`)}
                  className="btn-atelier-primary inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#E5D0AE] text-[#241914] font-mono text-[10.5px] tracking-[0.15em] uppercase font-medium hover:bg-[#FAF6F0] transition-colors"
                >
                  <span>Lihat Studi Kasus</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>

                {onOpenPreview && (
                  <button
                    type="button"
                    onClick={() => onOpenPreview(project)}
                    className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full border border-[#E5D0AE]/28 text-[#E5D0AE] font-mono text-[10px] tracking-[0.14em] uppercase hover:border-[#E5D0AE] hover:text-[#FAF6F0] transition-colors cursor-pointer"
                  >
                    <span>Intip Cepat</span>
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    );
  }

  /* Desktop (lg+): Proportionate Archival Record-Wall Accordion (`380px / 400px`) */
  return (
    <div className="space-y-3.5">
      <div
        role="region"
        aria-label="Rak Karya interaktif — klik atau arahkan kursor untuk membuka sampul proyek"
        onMouseLeave={clearHoverTimer}
        className="flex items-stretch gap-3 h-[380px] xl:h-[400px] w-full"
      >
        {projects.map((project) => {
          const isActive = project.slug === activeSlug;
          const sleeveTitle = SHORT_SLEEVE_TITLES[project.slug] ?? project.title;

          return (
            <div
              key={project.slug}
              onMouseEnter={() => handleIntentEnter(project.slug)}
              onMouseLeave={clearHoverTimer}
              style={{
                flexGrow: isActive ? 4.2 : 1,
                flexShrink: 1,
                flexBasis: 0,
                transition: prefersReducedMotion
                  ? 'border-color 180ms ease, background-color 180ms ease'
                  : 'flex-grow 300ms cubic-bezier(0.645, 0.045, 0.355, 1), border-color 220ms ease, background-color 220ms ease',
              }}
              className={`relative min-w-0 h-full rounded-2xl border overflow-hidden ${
                isActive
                  ? 'bg-linear-to-b from-[#36251C] to-[#241914] border-[#E5D0AE]/48 shadow-[inset_0_1px_0_rgba(229,208,174,0.24),0_18px_38px_rgba(10,6,4,0.42)]'
                  : 'bg-[#241914] border-[#E5D0AE]/18 hover:border-[#E5D0AE]/42'
              }`}
            >
              {isActive ? (
                <motion.article
                  key={`expanded-${project.slug}`}
                  {...specularProps}
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.18, ease: EASE_LUXURY }}
                  className="specular-card h-full w-full min-w-[520px] xl:min-w-[580px] p-5 grid grid-cols-[1.08fr_1fr] gap-5 items-stretch"
                >
                  {/* Left Framed Preview */}
                  <div className="min-w-0 h-full flex">
                    <Link
                      to={`/projects/${project.slug}`}
                      data-cursor-label="Lihat ↗"
                      onMouseEnter={() => prefetchRoute(`/projects/${project.slug}`)}
                      aria-label={`Buka studi kasus ${project.title}`}
                      className="w-full h-full flex focus-visible:outline-2 focus-visible:outline-[#E5D0AE] rounded-xl"
                    >
                      {renderFramedPreview(project)}
                    </Link>
                  </div>

                  {/* Right Info Sheet — Strict Unclipped Flex Column (`mt-auto pt-3 shrink-0` CTA) */}
                  <div className="min-w-0 h-full flex flex-col justify-between">
                    <div className="space-y-2.5 min-w-0">
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5D0AE]/14">
                        <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE] tabular-nums">
                          {project.index} · {COMPACT_CATEGORY[project.category]}
                        </span>
                        <BookmarkButton
                          slug={project.slug}
                          projectTitle={project.title}
                          variant="icon"
                          surface="dark"
                          subtle
                          className="-my-1.5 -mr-1.5"
                        />
                      </div>

                      <h3 className="font-serif text-[1.4rem] xl:text-[1.6rem] font-light leading-[1.16] text-[#FAF6F0] line-clamp-2">
                        {project.title}
                      </h3>

                      <p className="font-sans text-[12.5px] xl:text-[13px] text-[#EFE6D8]/82 leading-[1.62] line-clamp-3">
                        {project.summary}
                      </p>

                      {/* Clean Short Tag Pills — Zero `...` Ellipsis Truncation */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {getCleanTags(project).map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-0.5 rounded-full border border-[#E5D0AE]/20 bg-[#1B120E]/75 font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#E5D0AE]/90 whitespace-nowrap"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Pinned Bottom Action Row — Guaranteed >=16px Breathing Clearance */}
                    <div className="mt-auto pt-3 shrink-0 border-t border-[#E5D0AE]/14 flex items-center justify-between gap-2">
                      <Link
                        to={`/projects/${project.slug}`}
                        data-cursor-label="Lihat ↗"
                        onMouseEnter={() => prefetchRoute(`/projects/${project.slug}`)}
                        onFocus={() => prefetchRoute(`/projects/${project.slug}`)}
                        className="btn-atelier-primary organic-shimmer group inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-[#E5D0AE] text-[#241914] font-mono text-[10px] tracking-[0.14em] uppercase font-medium whitespace-nowrap hover:bg-[#FAF6F0] transition-colors shrink-0"
                      >
                        <span>Lihat Studi Kasus</span>
                        <ArrowUpRight
                          className="size-3.5 shrink-0 transition-transform duration-250 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
                          aria-hidden="true"
                        />
                      </Link>

                      {project.liveUrl ? (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="open"
                          className="btn-atelier-ghost inline-flex items-center gap-1 min-h-[40px] px-3 py-2 rounded-full border border-[#E5D0AE]/28 text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[9.5px] tracking-[0.13em] uppercase whitespace-nowrap transition-colors shrink-0"
                        >
                          <span>Live</span>
                          <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        onOpenPreview && (
                          <button
                            type="button"
                            onClick={() => onOpenPreview(project)}
                            className="btn-atelier-ghost inline-flex items-center gap-1 min-h-[40px] px-3 py-2 rounded-full border border-[#E5D0AE]/28 text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[9.5px] tracking-[0.13em] uppercase whitespace-nowrap transition-colors cursor-pointer shrink-0"
                          >
                            <span>Intip</span>
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </motion.article>
              ) : (
                /* Collapsed Vertical Archival Record Spine */
                <button
                  type="button"
                  onClick={() => {
                    clearHoverTimer();
                    setSelectedSlug(project.slug);
                  }}
                  onFocus={() => {
                    clearHoverTimer();
                    setSelectedSlug(project.slug);
                  }}
                  aria-expanded={false}
                  aria-label={`Buka sampul proyek ${project.index} ${project.title}`}
                  data-cursor-label="Buka"
                  className="group relative h-full w-full py-5 px-2.5 flex flex-col items-center justify-between gap-3 text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E5D0AE]"
                >
                  <span
                    aria-hidden="true"
                    className="w-5 h-[1.5px] rounded-full bg-[#C29868]/50 group-hover:bg-[#E5D0AE] transition-colors"
                  />

                  <span className="font-mono text-[10.5px] tracking-[0.2em] text-[#E5D0AE]/80 group-hover:text-[#E5D0AE] tabular-nums">
                    {project.index}
                  </span>

                  <span
                    style={{ writingMode: 'vertical-rl' }}
                    className="flex-1 flex items-center justify-center rotate-180 font-serif text-lg xl:text-xl font-light tracking-[0.03em] text-[#FAF6F0]/80 group-hover:text-[#E5D0AE] transition-colors whitespace-nowrap overflow-hidden text-ellipsis max-h-[225px]"
                  >
                    {sleeveTitle}
                  </span>

                  <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-[#C4AB90]/75 group-hover:text-[#E5D0AE] transition-colors">
                    {COMPACT_CATEGORY[project.category]}
                  </span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#C4AB90]/75 text-right">
        ARAHKAN ATAU KLIK SAMPUL UNTUK MEMBUKA PRATINJAU · {projects.length} KARYA
      </p>
    </div>
  );
};
