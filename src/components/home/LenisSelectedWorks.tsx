import React, { useRef } from 'react';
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
import { useCanHoverFine, useMediaQuery } from '@/hooks/useMediaQuery';
import { useSpecularBorder } from '@/hooks/useSpecularBorder';
import { prefetchRoute } from '@/utils/routePrefetch';

interface LenisSelectedWorksProps {
  projects: ProjectEntry[];
}

interface CardVisualSpec {
  surfaceClass: string;
  facts: readonly string[];
  chromeSlug: string;
  layout: 'browser-split' | 'studio-top' | 'brand-reverse' | 'mobile-framed';
}

const CARD_SPECS: Record<string, CardVisualSpec> = {
  'asis-builder-page-generator': {
    surfaceClass: 'bg-[#2E2018] border-[#E5D0AE]/24 shadow-[inset_0_1px_0_rgba(229,208,174,0.22)]',
    facts: ['Alur Templat Tanpa Kode', 'Isi Otomatis Lembaga', 'NDA · PT Puskomedia'],
    chromeSlug: 'NDA · PT Puskomedia',
    layout: 'browser-split',
  },
  'kompresor-media': {
    surfaceClass: 'bg-[#261A14] border-[#E5D0AE]/20 shadow-[inset_0_1px_0_rgba(229,208,174,0.20)]',
    facts: ['Foto 2K–8K', 'Video 1080p', '100% Lokal Browser'],
    chromeSlug: 'kompresor-media.vercel.app',
    layout: 'studio-top',
  },
  'satu-ruang-creative': {
    surfaceClass: 'bg-[#34241B] border-[#E5D0AE]/26 shadow-[inset_0_1px_0_rgba(229,208,174,0.24)]',
    facts: ['Web Showcase', 'Desain & Pra-Cetak End-to-End', 'Co-Founder Studio'],
    chromeSlug: 'Satu Ruang Creative',
    layout: 'brand-reverse',
  },
  'somasii-lost-and-found': {
    surfaceClass: 'bg-[#211712] border-[#E5D0AE]/20 shadow-[inset_0_1px_0_rgba(229,208,174,0.20)]',
    facts: ['Flutter & Dart', 'Cloud Firestore', 'Firebase Storage'],
    chromeSlug: 'Flutter · Firebase',
    layout: 'mobile-framed',
  },
};

function getCardSpec(slug: string): CardVisualSpec {
  return (
    CARD_SPECS[slug] ?? {
      surfaceClass: 'bg-[#33241C] border-[#453227]',
      facts: ['Web Architecture', 'Responsive UI'],
      chromeSlug: 'AFLAN DOSSIER',
      layout: 'studio-top',
    }
  );
}

const BezelChromeHeader: React.FC<{ slug: string; tag?: string }> = ({ slug, tag }) => (
  <div className="bezel-window-bar shrink-0">
    <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
      <span className="size-2 rounded-full bg-[#E5D0AE]/75" />
      <span className="size-2 rounded-full bg-[#C29868]/65" />
      <span className="size-2 rounded-full bg-[#8A6D4B]/60" />
    </div>
    <span className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#E5D0AE]/85 truncate">
      {slug}
    </span>
    {tag ? (
      <span className="hidden sm:inline font-mono text-[8.5px] tracking-[0.16em] uppercase text-[#C4AB90]/75 shrink-0">
        {tag}
      </span>
    ) : (
      <span aria-hidden="true" className="w-6 shrink-0" />
    )}
  </div>
);

/**
 * Subtle Desktop 3D Perspective Tilt Media Frame (`max 3deg`, stationary outer hitbox, zero layout shift).
 */
const TiltMediaFrame: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const canHoverFine = useCanHoverFine();
  const prefersReducedMotion = useReducedMotion();
  const enabled = canHoverFine && !prefersReducedMotion;
  const innerRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled) return;
    rectRef.current = e.currentTarget.getBoundingClientRect();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled || !innerRef.current) return;
    const rect = rectRef.current ?? e.currentTarget.getBoundingClientRect();
    rectRef.current = rect;
    const rx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ry = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    const rotY = Math.max(-3, Math.min(3, rx * 3));
    const rotX = Math.max(-3, Math.min(3, -ry * 3));
    innerRef.current.style.transform = `perspective(960px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
  };

  const handleMouseLeave = () => {
    rectRef.current = null;
    if (!innerRef.current) return;
    innerRef.current.style.transform = 'perspective(960px) rotateX(0deg) rotateY(0deg)';
  };

  return (
    <div
      onMouseEnter={enabled ? handleMouseEnter : undefined}
      onMouseMove={enabled ? handleMouseMove : undefined}
      onMouseLeave={enabled ? handleMouseLeave : undefined}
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

interface CardContentProps {
  project: ProjectEntry;
  index: number;
  total: number;
  imgY?: MotionValue<string>;
  isDesktopDeck: boolean;
}

const ProjectCardInterior: React.FC<CardContentProps> = ({
  project,
  index,
  total,
  imgY,
  isDesktopDeck,
}) => {
  const spec = getCardSpec(project.slug);
  const indexLabel = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  const detailPath = `/projects/${project.slug}`;

  const renderActions = () => (
    <div className="relative z-20 flex flex-wrap items-center gap-2.5 pt-2">
      <MagneticButton maxPull={3}>
        <Link
          to={detailPath}
          data-cursor-label="Lihat ↗"
          onMouseEnter={() => prefetchRoute(detailPath)}
          onFocus={() => prefetchRoute(detailPath)}
          onTouchStart={() => prefetchRoute(detailPath)}
          className="btn-atelier-primary group/btn inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#DFC8A6] text-[#211814] hover:bg-[#F6F1E9] font-mono text-[11px] tracking-[0.15em] uppercase font-medium transition-colors"
        >
          <span>Lihat Detail</span>
          <ArrowRight
            className="size-3.5 transition-transform duration-250 group-hover/btn:translate-x-[3px]"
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
          className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-[#DFC8A6]/36 text-[#DFC8A6] hover:border-[#DFC8A6] hover:text-[#F6F1E9] font-mono text-[10.5px] tracking-[0.15em] uppercase transition-colors"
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
        <div className="lg:col-span-7 bg-[#1F1612] border-b lg:border-b-0 lg:border-r border-[#DFC8A6]/14 p-4 sm:p-5 flex flex-col justify-center">
          <TiltMediaFrame className="w-full">
            <div className="rounded-xl overflow-hidden border border-[#E5D0AE]/22 bg-[#16100D] shadow-md max-h-[340px] flex flex-col">
              <BezelChromeHeader slug={spec.chromeSlug} tag="BUILDER · NDA" />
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
          </TiltMediaFrame>
        </div>

        <SpotlightCard
          tone="dark"
          className="lg:col-span-5 p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-4"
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

  // ARCHETYPE 03: Reversed Brand Identity Split (Satu Ruang Creative)
  if (spec.layout === 'brand-reverse') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 h-full">
        <SpotlightCard
          tone="dark"
          className="order-2 lg:order-1 lg:col-span-5 p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-r border-[#DFC8A6]/14"
        >
          <div className="relative z-10 space-y-3">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#DFC8A6] tabular-nums">
              {indexLabel} · {project.category}
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl font-light leading-[1.14] text-[#F6F1E9]">
              {project.title}
            </h3>
            <p className="font-sans text-sm text-[#EAE0D0]/82 leading-[1.66]">
              {project.summary}
            </p>
          </div>

          <div className="relative z-10 space-y-3.5 pt-3.5 border-t border-[#DFC8A6]/16">
            {renderFactStrip()}
            {renderActions()}
          </div>
        </SpotlightCard>

        <div className="order-1 lg:order-2 lg:col-span-7 relative bg-[#1B120E] p-4 sm:p-6 flex items-center justify-center overflow-hidden">
          <TiltMediaFrame className="relative z-10 w-full max-w-[420px]">
            <div className="w-full rounded-xl overflow-hidden border border-[#E5D0AE]/20 bg-[#241914] shadow-md">
              <BezelChromeHeader slug={spec.chromeSlug} tag="STUDIO" />
              <motion.div
                style={imgY ? { y: imgY, scale: 1.04 } : undefined}
                className="w-full aspect-[16/10] flex items-center justify-center will-change-transform"
              >
                <SmoothImage
                  src={project.previewImage ?? '/images/satu-ruang-creative.png'}
                  alt={project.previewCaption}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain p-5 sm:p-6"
                />
              </motion.div>
            </div>
          </TiltMediaFrame>
        </div>
      </div>
    );
  }

  // ARCHETYPE 04: Harmonious Dark-Framed Mobile Showcase (SOMASII — Zero Jarring Neon Blue Billboard)
  if (spec.layout === 'mobile-framed') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 h-full">
        <div className="lg:col-span-6 bg-[#16100D] border-b lg:border-b-0 lg:border-r border-[#DFC8A6]/14 p-5 sm:p-6 flex items-center justify-center overflow-hidden">
          <TiltMediaFrame className="relative w-full max-w-[360px]">
            <div className="w-full rounded-xl overflow-hidden bg-[#241A15] border border-[#E5D0AE]/24 shadow-md">
              <BezelChromeHeader slug={spec.chromeSlug} tag="MOBILE" />
              <div className="relative aspect-[16/10] overflow-hidden bg-[#1A120E]">
                <motion.div
                  style={imgY ? { y: imgY, scale: 1.04 } : undefined}
                  className="w-full h-full will-change-transform"
                >
                  <SmoothImage
                    src={project.previewImage ?? '/images/somasii.jpg'}
                    alt={project.previewCaption}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain bg-[#16100D] p-1"
                  />
                </motion.div>
                {/* Subtle Warm Espresso Matte Rim Tint harmonizing bright app screen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#1A120E]/36 via-transparent to-[#1A120E]/16"
                />
              </div>
            </div>
          </TiltMediaFrame>
        </div>

        <SpotlightCard
          tone="dark"
          className="lg:col-span-6 p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-4"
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
      <BezelChromeHeader slug={spec.chromeSlug} tag="LIVE APP" />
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
}) => {
  const slotRef = useRef<HTMLDivElement | null>(null);
  const specularProps = useSpecularBorder();
  const spec = getCardSpec(project.slug);
  const isLast = index === total - 1;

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
        top: `${84 + index * 16}px`,
        zIndex: index + 1,
      }}
      className="sticky w-full"
    >
      <motion.article
        {...specularProps}
        style={{ scale: cardScale, y: cardY }}
        className={`specular-card relative rounded-2xl border overflow-hidden min-h-[400px] lg:h-[min(64vh,490px)] shadow-md origin-top will-change-transform ${spec.surfaceClass}`}
      >
        <ProjectCardInterior
          project={project}
          index={index}
          total={total}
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
 * Varied 2D-GPU Sticky Folding Project Deck:
 * - Desktop (`>=1024px`, motion allowed): Sticky folding stack with 4 distinct editorial card
 *   archetypes and pure 2D GPU scale/translate/veil choreography (zero floating overlap bar).
 * - Mobile & Tablet (`<1024px`) / reduced-motion: Clean non-sticky vertical cards (0 useScroll listeners).
 */
export const LenisSelectedWorks: React.FC<LenisSelectedWorksProps> = ({
  projects,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const enableStickyFolding = isDesktop && !prefersReducedMotion;

  if (enableStickyFolding) {
    return (
      <div className="max-w-[1240px] 2xl:max-w-[1360px] mx-auto space-y-10 pb-12">
        {projects.map((project, idx) => (
          <StickyFoldingSlot
            key={project.slug}
            project={project}
            index={idx}
            total={projects.length}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-[1060px] mx-auto space-y-5 sm:space-y-7">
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
              total={projects.length}
              isDesktopDeck={false}
            />
          </article>
        );
      })}
    </div>
  );
};
