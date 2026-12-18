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
 * Calibrated 3D-Perspective Work Frame (120 FPS GPU `transform`/`opacity` only):
 * - Restrained cinema depth (`rotateX: ±3.5deg` desktop/tablet, `±1.5deg` mobile; `scale: 0.965 -> 1 -> 0.97`).
 * - Clean unobstructed media frame paired with a structured Warm Walnut (`#33241C`) editorial footer below
 *   so project screenshots stay crisp and legible without overlaid text clutter.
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

  const maxTilt = isDesktopOrTablet ? 3.5 : 1.5;
  const rotateX = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    disableMotion ? [0, 0, 0] : [maxTilt, 0, -maxTilt],
  );
  const scale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    disableMotion ? [1, 1, 1] : [0.965, 1, 0.97],
  );
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.22, 0.5, 0.78, 1],
    disableMotion ? [1, 1, 1, 1, 1] : [0.84, 0.97, 1, 0.97, 0.84],
  );

  return (
    <div ref={cardRef} style={{ perspective: 1200 }} className="w-full">
      <motion.article
        style={{
          rotateX,
          scale,
          opacity,
        }}
        className="group relative rounded-2xl border border-[#453227] hover:border-[#B08960]/70 bg-[#33241C] overflow-hidden shadow-[0_22px_52px_rgba(12,8,6,0.36)] transition-[border-color] duration-300 will-change-[transform,opacity]"
      >
        <Link
          to={targetSlug}
          data-cursor="view"
          onMouseEnter={() => prefetchRoute(targetSlug)}
          onFocus={() => prefetchRoute(targetSlug)}
          onTouchStart={() => prefetchRoute(targetSlug)}
          aria-label={`Lihat detail studi kasus ${project.title}`}
          className="block focus-visible:outline-2 focus-visible:outline-[#DFC8A6]"
        >
          {/* Part 1: Clean Unobstructed Project Media (Zero Overlaid Badges or Text) */}
          <div
            className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden border-b border-[#453227]"
            style={{ backgroundColor: project.previewBg ?? '#211814' }}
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
                className={`w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transform-none ${
                  isContain ? 'object-contain p-8 sm:p-12' : 'object-cover'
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

          {/* Part 2: Structured Warm Walnut Editorial Footer */}
          <div className="p-5 sm:p-6 md:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6 bg-[#33241C]">
            <div className="space-y-1.5 min-w-0 max-w-2xl">
              <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#DFC8A6]/85 tabular-nums">
                {indexLabel} · {project.category}
              </p>
              <h3 className="font-serif text-xl sm:text-2xl md:text-[1.75rem] font-light leading-[1.16] text-[#F6F1E9] group-hover:text-[#DFC8A6] transition-colors">
                {project.title}
              </h3>
              <p className="font-sans text-xs sm:text-sm text-[#EAE0D0]/82 leading-relaxed line-clamp-2">
                {project.summary}
              </p>
            </div>

            <span className="inline-flex items-center gap-2 self-start sm:self-end shrink-0 min-h-[44px] px-5 py-2.5 rounded-full border border-[#DFC8A6]/38 bg-[#2A1F1A]/85 text-[#F6F1E9] group-hover:border-[#DFC8A6] group-hover:bg-[#DFC8A6] group-hover:text-[#211814] font-mono text-[11px] tracking-[0.16em] uppercase transition-all duration-300">
              <span>Lihat Detail</span>
              <ArrowRight
                className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </span>
          </div>
        </Link>
      </motion.article>
    </div>
  );
};

/**
 * Selected Works Stage on Velvet Mocha / Warm Espresso:
 * - Compact vertical cadence (`max-w-[1040px]`) showcasing 4 real verified works at 120 FPS.
 */
export const LenisSelectedWorks: React.FC<LenisSelectedWorksProps> = ({
  projects,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isDesktopOrTablet = useMediaQuery('(min-width: 768px)');
  const disableMotion = Boolean(prefersReducedMotion);

  return (
    <div className="max-w-[1040px] mx-auto space-y-6 sm:space-y-8 md:space-y-10">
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
