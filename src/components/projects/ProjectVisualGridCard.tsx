import React from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import type { ProjectEntry } from '@/data/projects';
import { ApertureFrame } from '@/components/motion/ApertureFrame';
import { KineticLabel } from '@/components/motion/KineticLabel';
import { TypographicDossierPlate } from '@/components/projects/TypographicDossierPlate';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { useCanHoverFine } from '@/hooks/useMediaQuery';
import { isScrollActiveNow, useSpecularBorder } from '@/hooks/useSpecularBorder';

interface ProjectVisualGridCardProps {
  project: ProjectEntry;
  isSelected?: boolean;
  featured?: boolean;
  onOpenPreview: (project: ProjectEntry) => void;
}

const PROJECT_CHROME_SLUGS: Record<string, string> = {
  'asis-builder-page-generator': 'NDA · PT Puskomedia',
  'kompresor-media': 'kompresor-media.vercel.app',
  'satu-ruang-creative': 'SatuRuang Creative',
  'somasii-lost-and-found': 'Flutter · Firebase',
  'aflan-digital-identity': 'aflandossier.vercel.app',
};

/**
 * Uncluttered Editorial Visual Grid Card:
 * - Unobstructed project preview/typographic wireframe thumbnail (zero overlapping badges).
 * - Calm single-row metadata + quiet status indicator + subtle non-boxed bookmark toggle.
 * - Balanced 2-line title & summary + single-line middot stack metadata (zero stacked tag boxes).
 * - Clean 1-row footer with `Live App` link or concise non-truncated scope label + `Preview` action.
 */
export const ProjectVisualGridCard: React.FC<ProjectVisualGridCardProps> = ({
  project,
  isSelected = false,
  featured = false,
  onOpenPreview,
}) => {
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const specularProps = useSpecularBorder();
  const rectRef = React.useRef<DOMRect | null>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const spotlightBg = useMotionTemplate`radial-gradient(380px circle at ${mouseX}px ${mouseY}px, rgba(216,195,165,0.08) 0%, rgba(138,109,75,0.03) 45%, transparent 72%)`;

  const hasWarmGlaze =
    project.slug === 'kompresor-media' ||
    project.slug === 'somasii-lost-and-found';
  const isNda = project.verificationState.includes('NDA');
  const isAcademic = project.verificationState.includes('Academic');
  const compactStatus = project.liveUrl
    ? 'Live'
    : isNda
      ? 'NDA'
      : isAcademic
        ? 'Akademik'
        : 'Live';
  const staticScopeLabel = isNda ? 'Spesifikasi NDA' : 'Studi Kasus';

  const handleMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
    if (!canHoverFine || prefersReducedMotion || isScrollActiveNow()) return;
    rectRef.current = e.currentTarget.getBoundingClientRect();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!canHoverFine || prefersReducedMotion || isScrollActiveNow()) return;
    const rect = rectRef.current ?? e.currentTarget.getBoundingClientRect();
    rectRef.current = rect;
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    rectRef.current = null;
  };

  const openModalOnPrimaryClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onOpenPreview(project);
  };

  return (
    <article
      {...specularProps}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`specular-card group relative h-full rounded-2xl bg-linear-to-b from-[#3A281F] to-[#241914] border hover:-translate-y-0.5 transition-[border-color,transform,box-shadow] duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none overflow-hidden shadow-[inset_0_1px_0_rgba(229,208,174,0.20),0_18px_48px_rgba(14,9,6,0.36)] hover:shadow-[inset_0_1px_0_rgba(229,208,174,0.34),0_22px_50px_rgba(14,9,6,0.44)] will-change-transform ${
        featured ? 'grid grid-cols-1 lg:grid-cols-12' : 'flex flex-col'
      } ${
        isSelected
          ? 'border-[#DFC8A6]/75'
          : 'border-[#453227] hover:border-[#B08960]'
      }`}
    >
      {canHoverFine && !prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{ background: spotlightBg }}
        />
      )}

      {/* Unobstructed Project Media Preview Framed Inside Architectural Window Chrome */}
      <Link
        to={`/projects/${project.slug}`}
        data-cursor-label="Lihat ↗"
        aria-label={`Pratinjau ${project.title}`}
        onClick={openModalOnPrimaryClick}
        className={`relative z-10 flex flex-col focus-visible:outline-2 focus-visible:outline-champagne ${
          featured ? 'lg:col-span-7 h-full' : ''
        }`}
      >
        <div className="bezel-window-bar shrink-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="size-2 rounded-full bg-[#E5D0AE]/75" />
            <span className="size-2 rounded-full bg-[#C29868]/65" />
            <span className="size-2 rounded-full bg-[#8A6D4B]/60" />
          </div>
          <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#E5D0AE]/85 truncate">
            {PROJECT_CHROME_SLUGS[project.slug] ?? project.platform}
          </span>
          <span className="font-mono text-[8.5px] tracking-[0.14em] uppercase text-[#C4AB90]/80 shrink-0">
            {compactStatus}
          </span>
        </div>
        <div
          data-project-preview
          className={`relative overflow-hidden ${
            featured
              ? 'aspect-[16/10] lg:aspect-auto lg:flex-1 lg:min-h-[268px] border-b lg:border-b-0 lg:border-r border-champagne/14'
              : 'aspect-[16/10] border-b border-champagne/12'
          }`}
        >
          <ApertureFrame className="w-full h-full">
            {project.previewImage ? (
              project.slug === 'somasii-lost-and-found' ? (
                <div className="relative w-full h-full bg-[#16100D] p-4 sm:p-5 flex items-center justify-center">
                  <div className="relative w-full h-full rounded-xl overflow-hidden border border-[#DFC8A6]/24 bg-[#231A15] shadow-[0_14px_30px_rgba(0,0,0,0.48)]">
                    <SmoothImage
                      src={project.previewImage}
                      alt={project.previewCaption}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain bg-[#16100D] p-1 transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#1A120E]/42 via-transparent to-[#1A120E]/18"
                    />
                  </div>
                </div>
              ) : (
                <div
                  className="relative w-full h-full"
                  style={{ backgroundColor: project.previewBg ?? '#33241C' }}
                >
                  <SmoothImage
                    src={project.previewImage}
                    alt={project.previewCaption}
                    loading="lazy"
                    decoding="async"
                    style={{
                      objectPosition: project.previewObjectPosition ?? 'center',
                    }}
                    className={`w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.045] motion-reduce:transform-none ${
                      project.previewImageFit === 'contain'
                        ? 'object-contain p-6'
                        : 'object-cover'
                    }`}
                  />
                  {hasWarmGlaze && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[#33241C]/26 mix-blend-multiply group-hover:opacity-0 transition-opacity duration-500"
                    />
                  )}
                </div>
              )
            ) : (
              <TypographicDossierPlate
                project={project}
                compact
                className="w-full h-full border-0"
              />
            )}
          </ApertureFrame>
        </div>
      </Link>

      {/* Quiet Editorial Card Body & Footer Wrapper */}
      <div className={`relative z-10 flex-1 flex flex-col ${featured ? 'lg:col-span-5' : ''}`}>
        <div className={`flex-1 px-5 sm:px-6 pt-4 pb-4 flex flex-col gap-3 ${featured ? 'lg:p-7 lg:pb-5' : ''}`}>
          {/* Single Metadata Row + Subtle Bookmark Icon (Sibling outside Link) */}
          <div className="flex items-center justify-between gap-2 min-w-0">
            <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-champagne/90 truncate tabular-nums">
              {project.index} · {project.category}
            </span>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] uppercase text-taupe">
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-full ${
                    project.liveUrl ? 'bg-champagne' : 'bg-taupe/70'
                  }`}
                />
                <span>{compactStatus}</span>
              </span>

              <BookmarkButton
                slug={project.slug}
                projectTitle={project.title}
                variant="icon"
                surface="dark"
                subtle
                className="-mr-2"
              />
            </div>
          </div>

          <Link
            to={`/projects/${project.slug}`}
            onClick={openModalOnPrimaryClick}
            className="space-y-2.5 focus-visible:outline-2 focus-visible:outline-champagne rounded-sm"
          >
            <h3
              className={`font-serif font-light text-ivory leading-snug group-hover:text-champagne transition-colors duration-300 ${
                featured ? 'text-2xl sm:text-3xl' : 'text-[1.45rem] sm:text-2xl line-clamp-2'
              }`}
            >
              {project.title}
            </h3>

            <p
              className={`font-sans text-sm text-ivory/78 leading-relaxed ${
                featured ? 'line-clamp-4' : 'line-clamp-2'
              }`}
            >
              {project.summary}
            </p>
          </Link>

          {featured && project.notableWork && (
            <p className="font-mono text-[10.5px] tracking-[0.12em] text-[#DFC8A6]/90 border-l-2 border-[#B08960] pl-3 py-0.5 leading-relaxed">
              {project.notableWork}
            </p>
          )}

          {/* Clean Wrapping Stack Metadata (Zero Ellipsis Truncation) */}
          <p className="mt-auto pt-1 font-mono text-[10px] tracking-[0.13em] uppercase text-taupe/90 leading-relaxed">
            {project.stack.slice(0, 3).join(' · ')}
          </p>
        </div>

        {/* Balanced 1-Row Footer (Never Truncates Role Titles) */}
        <div
          className={`mt-auto mb-4 pt-3.5 border-t border-champagne/14 flex items-center justify-between gap-4 ${
            featured ? 'mx-5 sm:mx-6 lg:mx-7 lg:mb-6' : 'mx-5 sm:mx-6'
          }`}
        >
        {project.liveUrl ? (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="open"
            className="group/live inline-flex items-center gap-1.5 min-h-[44px] py-2 font-mono text-[11px] tracking-[0.15em] uppercase text-champagne hover:text-ivory decoration-champagne/55 hover:underline underline-offset-4 transition-colors shrink-0"
          >
            <span>{project.liveUrlLabel ?? 'Live App'}</span>
            <ExternalLink
              className="size-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5 motion-reduce:transform-none"
              aria-hidden="true"
            />
          </a>
        ) : (
          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center min-h-[44px] py-2 font-mono text-[11px] tracking-[0.15em] uppercase text-taupe hover:text-champagne transition-colors shrink-0"
          >
            {staticScopeLabel}
          </Link>
        )}

        <button
          type="button"
          onClick={() => onOpenPreview(project)}
          className="group/preview inline-flex items-center gap-1.5 min-h-[44px] py-2 font-mono text-[11px] tracking-[0.15em] uppercase text-champagne hover:text-ivory decoration-champagne/55 hover:underline underline-offset-4 transition-colors cursor-pointer shrink-0"
        >
          <KineticLabel>Intip Cepat</KineticLabel>
          <ArrowUpRight
            className="size-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover/preview:translate-x-1 group-hover/preview:-translate-y-1 motion-reduce:transform-none"
            aria-hidden="true"
          />
        </button>
      </div>
      </div>
    </article>
  );
};
