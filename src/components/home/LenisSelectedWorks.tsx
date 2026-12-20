import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowRight, ExternalLink } from 'lucide-react';
import type { ProjectEntry } from '@/data/projects';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { prefetchRoute } from '@/utils/routePrefetch';

interface LenisSelectedWorksProps {
  projects: ProjectEntry[];
}

interface CardVisualSpec {
  surfaceClass: string;
  facts: readonly string[];
  layout: 'browser-split' | 'studio-top' | 'brand-reverse' | 'mobile-framed';
}

const CARD_SPECS: Record<string, CardVisualSpec> = {
  'asis-builder-page-generator': {
    surfaceClass: 'bg-[#33241C] border-[#B08960]/34',
    facts: ['1.950 Komponen Diaudit', '769 Lolos Standar', 'NDA PT Puskomedia'],
    layout: 'browser-split',
  },
  'kompresor-media': {
    surfaceClass: 'bg-[#2A1F1A] border-[#DFC8A6]/24',
    facts: ['Foto 2K–8K', 'Video 1080p', '100% Lokal Browser'],
    layout: 'studio-top',
  },
  'satu-ruang-creative': {
    surfaceClass: 'bg-[#3A2A21] border-[#C5A27B]/32',
    facts: ['Web Showcase', 'Desain & Pra-Cetak End-to-End', 'Co-Founder Studio'],
    layout: 'brand-reverse',
  },
  'somasii-lost-and-found': {
    surfaceClass: 'bg-[#231A15] border-[#DFC8A6]/22',
    facts: ['Flutter & Dart', 'Cloud Firestore', 'Firebase Storage'],
    layout: 'mobile-framed',
  },
};

function getCardSpec(slug: string): CardVisualSpec {
  return (
    CARD_SPECS[slug] ?? {
      surfaceClass: 'bg-[#33241C] border-[#453227]',
      facts: ['Web Architecture', 'Responsive UI'],
      layout: 'studio-top',
    }
  );
}

interface CardContentProps {
  project: ProjectEntry;
  index: number;
  imgY?: MotionValue<string>;
  isDesktopDeck: boolean;
}

const ProjectCardInterior: React.FC<CardContentProps> = ({
  project,
  index,
  imgY,
  isDesktopDeck,
}) => {
  const spec = getCardSpec(project.slug);
  const indexLabel = String(index + 1).padStart(2, '0');
  const detailPath = `/projects/${project.slug}`;

  const renderActions = () => (
    <div className="relative z-20 flex flex-wrap items-center gap-2.5 pt-2">
      <MagneticButton maxPull={5}>
        <Link
          to={detailPath}
          data-cursor="view"
          onMouseEnter={() => prefetchRoute(detailPath)}
          onFocus={() => prefetchRoute(detailPath)}
          onTouchStart={() => prefetchRoute(detailPath)}
          className="group/btn inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#DFC8A6] text-[#211814] hover:bg-[#F6F1E9] font-mono text-[11px] tracking-[0.15em] uppercase font-medium transition-colors"
        >
          <span>Lihat Detail</span>
          <ArrowRight
            className="size-3.5 transition-transform duration-300 group-hover/btn:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </MagneticButton>

      {project.liveUrl && (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="open"
          className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-[#DFC8A6]/36 text-[#DFC8A6] hover:border-[#DFC8A6] hover:text-[#F6F1E9] font-mono text-[10.5px] tracking-[0.15em] uppercase transition-colors"
        >
          <span>Live App</span>
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      )}
    </div>
  );

  const renderFactStrip = () => (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[10px] tracking-[0.14em] uppercase text-[#DFC8A6]/90">
      {spec.facts.map((fact, idx) => (
        <React.Fragment key={fact}>
          {idx > 0 && (
            <span aria-hidden="true" className="text-[#B08960]/55">
              ·
            </span>
          )}
          <span>{fact}</span>
        </React.Fragment>
      ))}
    </div>
  );

  // ARCHETYPE 01: Browser-Framed Split Editorial Showcase (ASIS Builder)
  if (spec.layout === 'browser-split') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 h-full">
        <div className="lg:col-span-7 bg-[#1F1612] border-b lg:border-b-0 lg:border-r border-[#DFC8A6]/14 p-4 sm:p-6 flex flex-col justify-center">
          <div className="rounded-xl overflow-hidden border border-[#DFC8A6]/22 bg-[#16100D] shadow-md">
            <div className="px-3.5 py-2 bg-[#2A1F1A] border-b border-[#DFC8A6]/14 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[#B08960]/70" />
                <span className="size-2 rounded-full bg-[#8A6D4B]/70" />
                <span className="size-2 rounded-full bg-[#654B39]/70" />
              </div>
              <span className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#C2AA91]/85 truncate">
                asis-builder · preview lembaga
              </span>
            </div>
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1A120E]">
              <motion.div
                style={imgY ? { y: imgY, scale: 1.05 } : undefined}
                className="w-full h-full will-change-transform"
              >
                <SmoothImage
                  src={project.previewImage ?? '/images/asis-builder.jpg'}
                  alt={project.previewCaption}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="w-full h-full object-cover object-top"
                />
              </motion.div>
            </div>
          </div>
        </div>

        <SpotlightCard
          tone="dark"
          className="lg:col-span-5 p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-5"
        >
          <div className="relative z-10 space-y-3.5">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#DFC8A6] tabular-nums">
              {indexLabel} · {project.category}
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl lg:text-[2rem] font-light leading-[1.14] text-[#F6F1E9]">
              {project.title}
            </h3>
            <p className="font-sans text-sm text-[#EAE0D0]/82 leading-[1.68]">
              {project.summary}
            </p>
          </div>

          <div className="relative z-10 space-y-4 pt-4 border-t border-[#DFC8A6]/16">
            {renderFactStrip()}
            {renderActions()}
          </div>
        </SpotlightCard>
      </div>
    );
  }

  // ARCHETYPE 03: Reversed Brand Identity Split (SatuRuang Creative)
  if (spec.layout === 'brand-reverse') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 h-full">
        <SpotlightCard
          tone="dark"
          className="order-2 lg:order-1 lg:col-span-5 p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-5 border-t lg:border-t-0 lg:border-r border-[#DFC8A6]/14"
        >
          <div className="relative z-10 space-y-3.5">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#DFC8A6] tabular-nums">
              {indexLabel} · {project.category}
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl lg:text-[2rem] font-light leading-[1.14] text-[#F6F1E9]">
              {project.title}
            </h3>
            <p className="font-sans text-sm text-[#EAE0D0]/82 leading-[1.68]">
              {project.summary}
            </p>
          </div>

          <div className="relative z-10 space-y-4 pt-4 border-t border-[#DFC8A6]/16">
            {renderFactStrip()}
            {renderActions()}
          </div>
        </SpotlightCard>

        <div className="order-1 lg:order-2 lg:col-span-7 relative bg-[#211814] p-6 sm:p-8 lg:p-10 flex items-center justify-center overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 sm:inset-6 rounded-xl border border-[#DFC8A6]/14"
          />
          <motion.div
            style={imgY ? { y: imgY, scale: 1.04 } : undefined}
            className="relative z-10 w-full max-w-[440px] aspect-[16/10] flex items-center justify-center will-change-transform"
          >
            <SmoothImage
              src={project.previewImage ?? '/images/satu-ruang-creative.png'}
              alt={project.previewCaption}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain p-3 sm:p-5"
            />
          </motion.div>
        </div>
      </div>
    );
  }

  // ARCHETYPE 04: Harmonious Dark-Framed Mobile Showcase (SOMASII — Zero Jarring Neon Blue Billboard)
  if (spec.layout === 'mobile-framed') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 h-full">
        <div className="lg:col-span-6 bg-[#16100D] border-b lg:border-b-0 lg:border-r border-[#DFC8A6]/14 p-6 sm:p-8 lg:p-9 flex items-center justify-center overflow-hidden">
          <div className="relative w-full max-w-[380px] rounded-2xl bg-[#241A15] border border-[#DFC8A6]/24 p-3 sm:p-3.5 shadow-md">
            <div className="flex items-center justify-between pb-2.5 px-1 font-mono text-[9px] tracking-[0.18em] uppercase text-[#C2AA91]/80">
              <span>FLUTTER MOBILE APP</span>
              <span>SOMASII</span>
            </div>
            <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-[#DFC8A6]/16 bg-[#1A120E]">
              <motion.div
                style={imgY ? { y: imgY, scale: 1.05 } : undefined}
                className="w-full h-full will-change-transform"
              >
                <SmoothImage
                  src={project.previewImage ?? '/images/somasii.jpg'}
                  alt={project.previewCaption}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
              </motion.div>
              {/* Subtle Warm Espresso Matte Rim Tint harmonizing bright app screen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#1A120E]/45 via-transparent to-[#1A120E]/20"
              />
            </div>
          </div>
        </div>

        <SpotlightCard
          tone="dark"
          className="lg:col-span-6 p-5 sm:p-7 lg:p-9 flex flex-col justify-between gap-5"
        >
          <div className="relative z-10 space-y-3.5">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#DFC8A6] tabular-nums">
              {indexLabel} · {project.category}
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl lg:text-[2rem] font-light leading-[1.14] text-[#F6F1E9]">
              {project.title}
            </h3>
            <p className="font-sans text-sm text-[#EAE0D0]/82 leading-[1.68]">
              {project.summary}
            </p>
          </div>

          <div className="relative z-10 space-y-4 pt-4 border-t border-[#DFC8A6]/16">
            {renderFactStrip()}
            {renderActions()}
          </div>
        </SpotlightCard>
      </div>
    );
  }

  // ARCHETYPE 02: Studio Widescreen Top Feature (Kompresor Media · BY AMDZ)
  return (
    <div className="flex flex-col h-full">
      <div
        className={`relative w-full overflow-hidden border-b border-[#DFC8A6]/14 bg-[#19120E] ${
          isDesktopDeck ? 'flex-1 min-h-0' : 'aspect-[16/10]'
        }`}
      >
        <motion.div
          style={imgY ? { y: imgY, scale: 1.05 } : undefined}
          className="w-full h-full will-change-transform"
        >
          <SmoothImage
            src={project.previewImage ?? '/images/kompresor-media.png'}
            alt={project.previewCaption}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-top"
          />
        </motion.div>
      </div>

      <SpotlightCard
        tone="dark"
        className="shrink-0 p-5 sm:p-6 lg:px-8 lg:py-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4 lg:gap-8"
      >
        <div className="relative z-10 space-y-2 min-w-0 max-w-2xl">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#DFC8A6] tabular-nums">
            <span>
              {indexLabel} · {project.category}
            </span>
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl font-light leading-[1.14] text-[#F6F1E9]">
            {project.title}
          </h3>
          <p className="font-sans text-sm text-[#EAE0D0]/82 leading-relaxed line-clamp-2 lg:line-clamp-1">
            {project.summary}
          </p>
          <div className="pt-1">{renderFactStrip()}</div>
        </div>

        <div className="relative z-10 shrink-0">{renderActions()}</div>
      </SpotlightCard>
    </div>
  );
};

interface StickyFoldingSlotProps {
  project: ProjectEntry;
  index: number;
  total: number;
  onBecomeVisible: (index: number) => void;
}

/**
 * Pure 2D GPU Sticky Folding Card Slot (Desktop `>=1024px`):
 * - Zero `rotateX` 3D tilt blur, zero `useSpring` double-smoothing.
 * - Covered cards recede smoothly (`scale: 1 -> 0.935`, `y: 0 -> -12px`) behind a subtle
 *   Warm Espresso veil (`opacity: 0 -> 0.42`) as the next project folds over them.
 */
const StickyFoldingSlot: React.FC<StickyFoldingSlotProps> = ({
  project,
  index,
  total,
  onBecomeVisible,
}) => {
  const slotRef = useRef<HTMLDivElement | null>(null);
  const spec = getCardSpec(project.slug);
  const isLast = index === total - 1;

  useEffect(() => {
    const el = slotRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          onBecomeVisible(index);
        }
      },
      { rootMargin: '-32% 0px -42% 0px', threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [index, onBecomeVisible]);

  const { scrollYProgress } = useScroll({
    target: slotRef,
    offset: ['start 12%', 'end start'],
  });

  const cardScale = useTransform(
    scrollYProgress,
    [0, 1],
    isLast ? [1, 1] : [1, 0.935],
  );
  const cardY = useTransform(
    scrollYProgress,
    [0, 1],
    isLast ? [0, 0] : [0, -12],
  );
  const veilOpacity = useTransform(
    scrollYProgress,
    [0, 0.85],
    isLast ? [0, 0] : [0, 0.42],
  );
  const imgY = useTransform(scrollYProgress, [0, 1], ['-4%', '4%']);

  return (
    <div
      ref={slotRef}
      style={{
        top: `${96 + index * 16}px`,
        zIndex: index + 1,
      }}
      className="sticky w-full"
    >
      <motion.article
        style={{ scale: cardScale, y: cardY }}
        className={`relative rounded-2xl border overflow-hidden min-h-[460px] lg:h-[min(74vh,590px)] shadow-md origin-top will-change-transform ${spec.surfaceClass}`}
      >
        <ProjectCardInterior
          project={project}
          index={index}
          imgY={imgY}
          isDesktopDeck={true}
        />

        {/* Subtle Warm Espresso Folding Veil when covered by incoming card */}
        {!isLast && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: veilOpacity }}
            className="pointer-events-none absolute inset-0 z-30 bg-[#1A120E]"
          />
        )}
      </motion.article>
    </div>
  );
};

/**
 * Varied 2D-GPU Sticky Folding Project Deck with Worm Pagination:
 * - Desktop (`>=1024px`, motion allowed): Sticky folding stack with 4 distinct editorial card
 *   archetypes + IntersectionObserver-synced Worm Pagination (`01 / 04`).
 * - Mobile & Tablet (`<1024px`) / reduced-motion: Clean non-sticky vertical cards.
 */
export const LenisSelectedWorks: React.FC<LenisSelectedWorksProps> = ({
  projects,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const enableStickyFolding = isDesktop && !prefersReducedMotion;
  const [activeIndex, setActiveIndex] = useState(0);

  if (enableStickyFolding) {
    const activeProject = projects[activeIndex] ?? projects[0];
    return (
      <div className="max-w-[1140px] mx-auto space-y-8 pb-16">
        {/* Sleek Sticky Worm Pagination Synced to Active Folding Card */}
        <div className="sticky top-[52px] z-40 flex items-center justify-between gap-4 rounded-full bg-[#211814]/92 border border-[#DFC8A6]/22 px-4 py-2 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-mono text-[10.5px] tracking-[0.2em] uppercase text-[#DFC8A6] tabular-nums shrink-0">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(projects.length).padStart(2, '0')}
            </span>
            <span aria-hidden="true" className="h-3 w-px bg-[#DFC8A6]/22" />
            <span className="font-serif italic text-sm text-[#F6F1E9]/90 truncate">
              {activeProject?.title}
            </span>
          </div>

          <div
            aria-label="Indikator urutan karya aktif"
            className="flex items-center gap-1.5 shrink-0"
          >
            {projects.map((p, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <motion.span
                  key={p.slug}
                  layout
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className={`block h-1.5 rounded-full transition-colors ${
                    isCurrent ? 'w-8 bg-[#DFC8A6]' : 'w-2 bg-[#DFC8A6]/28'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <div className="space-y-12">
          {projects.map((project, idx) => (
            <StickyFoldingSlot
              key={project.slug}
              project={project}
              index={idx}
              total={projects.length}
              onBecomeVisible={setActiveIndex}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1060px] mx-auto space-y-6 sm:space-y-8">
      {projects.map((project, idx) => {
        const spec = getCardSpec(project.slug);
        return (
          <article
            key={project.slug}
            className={`relative rounded-2xl border overflow-hidden shadow-md ${spec.surfaceClass}`}
          >
            <ProjectCardInterior
              project={project}
              index={idx}
              isDesktopDeck={false}
            />
          </article>
        );
      })}
    </div>
  );
};
