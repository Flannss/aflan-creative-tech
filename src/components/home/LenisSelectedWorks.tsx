import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { ProjectEntry } from '@/data/projects';
import { TypographicDossierPlate } from '@/components/projects/TypographicDossierPlate';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { prefetchRoute } from '@/utils/routePrefetch';

interface LenisSelectedWorksProps {
  projects: ProjectEntry[];
}

interface CinemaWorkCardProps {
  project: ProjectEntry;
  displayIndex: number;
  disableMotion: boolean;
  isDesktopOrTablet: boolean;
}

/**
 * Individual 3D-Perspective Cinema Frame (100% GPU `rotateX` / `scale` / `opacity` — zero WebGL):
 * - Smoothly pitches from `+8deg -> 0deg -> -8deg` (`±4deg` on narrow phones) as it glides through center.
 * - Clean unobstructed media surface with zero corner pill clutter; single calm bottom lockup over gradient scrim.
 */
const CinemaWorkCard: React.FC<CinemaWorkCardProps> = ({
  project,
  displayIndex,
  disableMotion,
  isDesktopOrTablet,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const targetSlug = `/projects/${project.slug}`;
  const isContain = project.previewImageFit === 'contain';
  const indexLabel = String(displayIndex + 1).padStart(2, '0');

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'center center', 'end start'],
  });

  const maxTilt = isDesktopOrTablet ? 8 : 3.5;
  const rotateX = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    disableMotion ? [0, 0, 0] : [maxTilt, 0, -maxTilt],
  );
  const scale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    disableMotion ? [1, 1, 1] : [0.93, 1, 0.94],
  );
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.24, 0.5, 0.76, 1],
    disableMotion ? [1, 1, 1, 1, 1] : [0.65, 0.95, 1, 0.95, 0.65],
  );
  const y = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    disableMotion ? [0, 0, 0] : [18, 0, -14],
  );

  return (
    <div
      ref={cardRef}
      style={{ perspective: 1200 }}
      className="w-full"
    >
      <motion.article
        style={{
          rotateX,
          scale,
          opacity,
          y,
        }}
        className="group relative rounded-2xl border border-[#453227] hover:border-[#B08960]/70 bg-[#2A1F1A] overflow-hidden shadow-[0_26px_64px_rgba(12,8,6,0.45)] transition-[border-color] duration-400 will-change-[transform,opacity]"
      >
        <Link
          to={targetSlug}
          data-cursor="view"
          onMouseEnter={() => prefetchRoute(targetSlug)}
          onFocus={() => prefetchRoute(targetSlug)}
          onTouchStart={() => prefetchRoute(targetSlug)}
          aria-label={`Lihat detail studi kasus ${project.title}`}
          className="block relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[16/9] w-full focus-visible:outline-2 focus-visible:outline-[#DFC8A6]"
        >
          {/* Full-Bleed Media Canvas (Zero Floating Corner Badges) */}
          <div
            className="absolute inset-0 w-full h-full"
            style={{ backgroundColor: project.previewBg ?? '#2A1F1A' }}
          >
            {project.previewImage ? (
              <SmoothImage
                src={project.previewImage}
                alt={project.previewCaption}
                loading={displayIndex === 0 ? 'eager' : 'lazy'}
                decoding="async"
                style={{
                  objectPosition: project.previewObjectPosition ?? 'center',
                }}
                className={`w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035] motion-reduce:transform-none ${
                  isContain ? 'object-contain p-8 sm:p-14 pb-28 sm:pb-32' : 'object-cover'
                }`}
              />
            ) : (
              <TypographicDossierPlate
                project={project}
                compact
                className="w-full h-full border-0"
              />
            )}
          </div>

          {/* Calm Bottom Editorial Gradient Scrim for Effortless Legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#1A120E]/95 via-[#211814]/62 via-40% to-transparent"
          />

          {/* Single Bottom Editorial Lockup */}
          <div className="relative z-10 h-full flex flex-col justify-end p-5 sm:p-8 md:p-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-8">
              <div className="space-y-1.5 sm:space-y-2 max-w-2xl min-w-0">
                <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#DFC8A6]/85 tabular-nums">
                  {indexLabel} · {project.category}
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl md:text-[2.15rem] font-light leading-[1.12] text-[#F6F1E9] group-hover:text-[#DFC8A6] transition-colors">
                  {project.title}
                </h3>
                <p className="font-sans text-xs sm:text-sm md:text-[15px] text-[#EAE0D0]/86 leading-relaxed line-clamp-2">
                  {project.summary}
                </p>
              </div>

              <span className="inline-flex items-center gap-2 self-start md:self-end shrink-0 min-h-[44px] px-5 py-2.5 rounded-full border border-[#DFC8A6]/35 bg-[#211814]/75 text-[#F6F1E9] group-hover:border-[#DFC8A6] group-hover:bg-[#DFC8A6] group-hover:text-[#211814] font-mono text-[11px] tracking-[0.16em] uppercase transition-all duration-300">
                <span>Lihat Detail</span>
                <ArrowRight
                  className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </div>
          </div>
        </Link>
      </motion.article>
    </div>
  );
};

/**
 * 3D-Perspective Depth Stage for Selected Works on Warm Espresso (`#211814`):
 * - Showcases 4 verified projects in a curved scroll-depth reel at 120 FPS (pure GPU transforms).
 */
export const LenisSelectedWorks: React.FC<LenisSelectedWorksProps> = ({
  projects,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isDesktopOrTablet = useMediaQuery('(min-width: 768px)');
  const disableMotion = Boolean(prefersReducedMotion);

  return (
    <div className="max-w-[1140px] mx-auto space-y-7 sm:space-y-10 md:space-y-12">
      {projects.map((project, idx) => (
        <CinemaWorkCard
          key={project.slug}
          project={project}
          displayIndex={idx}
          disableMotion={disableMotion}
          isDesktopOrTablet={isDesktopOrTablet}
        />
      ))}
    </div>
  );
};
