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
import { MagneticButton } from '@/components/motion/MagneticButton';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { TypographicDossierPlate } from '@/components/projects/TypographicDossierPlate';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { prefetchRoute } from '@/utils/routePrefetch';

interface LenisSelectedWorksProps {
  projects: ProjectEntry[];
}

interface SharpDepthWorkCardProps {
  project: ProjectEntry;
  index: number;
  enable3DMedia: boolean;
}

/**
 * Image-Only 3D Cinema Depth Card (Razor-Sharp Flat 2D Typography):
 * - Applies `perspective: 1200px`, 3D cinema tilt (`rotateX: 5.5 -> 0 -> -2deg`, `scale: 0.94 -> 1`),
 *   and internal media parallax (`y: -7% -> +7%`, `scale: 1.08 -> 1.01`) STRICTLY to the media frame.
 * - Keeps the Warm Walnut typography footer below 100% flat 2D so text stays crisp on Chrome/Edge.
 * - Bound directly to Lenis frame-synced `scrollYProgress` (zero `useSpring` double-smoothing).
 */
const SharpDepthWorkCard: React.FC<SharpDepthWorkCardProps> = ({
  project,
  index,
  enable3DMedia,
}) => {
  const cardRef = useRef<HTMLElement | null>(null);
  const targetSlug = `/projects/${project.slug}`;
  const isContain = project.previewImageFit === 'contain';
  const indexLabel = String(index + 1).padStart(2, '0');

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start 96%', 'end 10%'],
  });

  const mediaRotateX = useTransform(
    scrollYProgress,
    [0, 0.45, 1],
    enable3DMedia ? [5.5, 0, -2] : [0, 0, 0],
  );
  const mediaScale = useTransform(
    scrollYProgress,
    [0, 0.45],
    enable3DMedia ? [0.94, 1] : [1, 1],
  );
  const imgY = useTransform(
    scrollYProgress,
    [0, 1],
    enable3DMedia ? ['-7%', '7%'] : ['0%', '0%'],
  );
  const imgScale = useTransform(
    scrollYProgress,
    [0, 0.85],
    enable3DMedia ? [1.08, 1.01] : [1, 1],
  );

  return (
    <article
      ref={cardRef}
      style={{ contain: 'layout paint' }}
      className="group relative rounded-2xl border border-[#453227] hover:border-[#B08960]/70 bg-[#33241C] overflow-hidden shadow-[0_24px_56px_rgba(10,6,4,0.44)] transition-[border-color] duration-300"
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
        {/* 3D Cinema Media Stage ONLY (Perspective Isolated from Footer Text) */}
        <div
          style={enable3DMedia ? { perspective: 1200 } : undefined}
          className="relative overflow-hidden border-b border-[#453227] bg-[#211814]"
        >
          <motion.div
            style={{
              rotateX: mediaRotateX,
              scale: mediaScale,
              backgroundColor: project.previewBg ?? '#211814',
            }}
            className="relative aspect-[16/10] sm:aspect-[16/9] max-h-[54vh] w-full overflow-hidden origin-center will-change-transform"
          >
            {project.previewImage ? (
              <motion.div
                style={{ y: imgY, scale: imgScale }}
                className="w-full h-full will-change-transform"
              >
                <SmoothImage
                  src={project.previewImage}
                  alt={project.previewCaption}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  style={{
                    objectPosition: project.previewObjectPosition ?? 'center',
                  }}
                  className={`w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] motion-reduce:transform-none ${
                    isContain ? 'object-contain p-7 sm:p-10 xl:p-12' : 'object-cover'
                  }`}
                />
              </motion.div>
            ) : (
              <TypographicDossierPlate
                project={project}
                compact
                className="w-full h-full border-0"
              />
            )}
          </motion.div>
        </div>

        {/* 100% Flat 2D Warm Walnut Typography Footer (Razor-Sharp Subpixel Text) */}
        <SpotlightCard
          tone="dark"
          className="p-5 sm:p-6 md:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6 bg-[#33241C]"
        >
          <div className="relative z-10 space-y-1.5 min-w-0 max-w-2xl">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#DFC8A6]/85 tabular-nums">
              {indexLabel} · {project.category}
            </p>
            <h3 className="font-serif text-xl sm:text-2xl xl:text-[1.75rem] font-light leading-[1.15] text-[#F6F1E9] group-hover:text-[#DFC8A6] transition-colors">
              {project.title}
            </h3>
            <p className="font-sans text-xs sm:text-sm text-[#EAE0D0]/82 leading-relaxed line-clamp-2 sm:line-clamp-1">
              {project.summary}
            </p>
          </div>

          <div className="relative z-10 self-start sm:self-end shrink-0">
            <MagneticButton maxPull={5}>
              <span className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-[#DFC8A6]/38 bg-[#2A1F1A]/85 text-[#F6F1E9] group-hover:border-[#DFC8A6] group-hover:bg-[#DFC8A6] group-hover:text-[#211814] font-mono text-[11px] tracking-[0.16em] uppercase transition-all duration-300">
                <span>Lihat Detail</span>
                <ArrowRight
                  className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </MagneticButton>
          </div>
        </SpotlightCard>
      </Link>
    </article>
  );
};

export const LenisSelectedWorks: React.FC<LenisSelectedWorksProps> = ({
  projects,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isTabletOrDesktop = useMediaQuery('(min-width: 768px)');
  const enable3DMedia = isTabletOrDesktop && !prefersReducedMotion;

  return (
    <div className="max-w-[1060px] mx-auto space-y-8 sm:space-y-12">
      {projects.map((project, idx) => (
        <SharpDepthWorkCard
          key={project.slug}
          project={project}
          index={idx}
          enable3DMedia={enable3DMedia}
        />
      ))}
    </div>
  );
};
