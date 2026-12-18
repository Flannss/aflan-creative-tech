import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { ProjectEntry } from '@/data/projects';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { TypographicDossierPlate } from '@/components/projects/TypographicDossierPlate';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { EASE_LUXURY } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface LenisSelectedWorksProps {
  projects: ProjectEntry[];
}

const LIQUID_SPRING = { stiffness: 110, damping: 24, mass: 0.35 } as const;

interface DesktopDeckCardProps {
  project: ProjectEntry;
  displayIndex: number;
  total: number;
  deckSmooth: MotionValue<number>;
}

/**
 * Desktop Sticky 3D Receding Depth Card (120 FPS Spring-Damped GPU):
 * - Enters with cinema tilt (`rotateX: 10deg -> 0deg`, `scale: 0.91 -> 1.0`), recedes cleanly behind
 *   incoming cards (`scale: 1 -> 0.93`, `opacity: 1 -> 0.58`), internal media parallax, plus
 *   Spotlight Hover on the Warm Walnut footer and Magnetic pull on `Lihat Detail`.
 */
const DesktopDeckCard: React.FC<DesktopDeckCardProps> = ({
  project,
  displayIndex,
  total,
  deckSmooth,
}) => {
  const slotRef = useRef<HTMLDivElement | null>(null);
  const targetSlug = `/projects/${project.slug}`;
  const isContain = project.previewImageFit === 'contain';
  const indexLabel = String(displayIndex + 1).padStart(2, '0');
  const isLast = displayIndex === total - 1;

  const { scrollYProgress: slotProgress } = useScroll({
    target: slotRef,
    offset: ['start 96%', 'end 20%'],
  });
  const slotSmooth = useSpring(slotProgress, LIQUID_SPRING);

  const rotateX = useTransform(slotSmooth, [0, 0.42], [10, 0]);
  const entryScale = useTransform(slotSmooth, [0, 0.42], [0.91, 1]);
  const imgY = useTransform(slotSmooth, [0, 1], ['-5%', '5%']);
  const imgScale = useTransform(slotSmooth, [0, 0.85], [1.07, 1]);

  const step = 1 / Math.max(1, total);
  const recedeStart = Math.min(0.92, (displayIndex + 0.35) * step);
  const recedeEnd = Math.min(1, recedeStart + step * 1.15);

  const recedeScale = useTransform(
    deckSmooth,
    [recedeStart, recedeEnd],
    isLast ? [1, 1] : [1, 0.93],
  );
  const recedeOpacity = useTransform(
    deckSmooth,
    [recedeStart, recedeEnd],
    isLast ? [1, 1] : [1, 0.58],
  );

  return (
    <div
      ref={slotRef}
      style={{
        top: `${92 + displayIndex * 18}px`,
        zIndex: displayIndex + 1,
        perspective: 1400,
      }}
      className="sticky w-full"
    >
      <motion.div
        style={{ scale: recedeScale, opacity: recedeOpacity }}
        className="origin-top will-change-[transform,opacity]"
      >
        <motion.article
          style={{ rotateX, scale: entryScale }}
          className="group relative rounded-2xl border border-[#453227] hover:border-[#B08960]/70 bg-[#33241C] overflow-hidden shadow-[0_28px_68px_rgba(10,6,4,0.46)] transition-[border-color] duration-300 will-change-transform"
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
            {/* Unobstructed Media Frame with Internal GPU Parallax */}
            <div
              className="relative aspect-[16/9] max-h-[54vh] w-full overflow-hidden border-b border-[#453227]"
              style={{ backgroundColor: project.previewBg ?? '#211814' }}
            >
              {project.previewImage ? (
                <motion.div
                  style={{ y: imgY, scale: imgScale }}
                  className="w-full h-full will-change-transform"
                >
                  <SmoothImage
                    src={project.previewImage}
                    alt={project.previewCaption}
                    loading={displayIndex === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    style={{
                      objectPosition: project.previewObjectPosition ?? 'center',
                    }}
                    className={`w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transform-none ${
                      isContain ? 'object-contain p-8 xl:p-12' : 'object-cover'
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
            </div>

            {/* Warm Walnut Editorial Footer with Spotlight Hover & Magnetic Action */}
            <SpotlightCard
              tone="dark"
              className="p-6 md:p-7 flex items-end justify-between gap-6 bg-[#33241C]"
            >
              <div className="relative z-10 space-y-1.5 min-w-0 max-w-2xl">
                <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#DFC8A6]/85 tabular-nums">
                  {indexLabel} · {project.category}
                </p>
                <h3 className="font-serif text-2xl xl:text-[1.8rem] font-light leading-[1.15] text-[#F6F1E9] group-hover:text-[#DFC8A6] transition-colors">
                  {project.title}
                </h3>
                <p className="font-sans text-sm text-[#EAE0D0]/82 leading-relaxed line-clamp-1">
                  {project.summary}
                </p>
              </div>

              <div className="relative z-10 shrink-0">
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
        </motion.article>
      </motion.div>
    </div>
  );
};

const DesktopSelectedWorksDeck: React.FC<LenisSelectedWorksProps> = ({ projects }) => {
  const deckRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: deckRef,
    offset: ['start start', 'end end'],
  });
  const deckSmooth = useSpring(scrollYProgress, LIQUID_SPRING);

  return (
    <div ref={deckRef} className="max-w-[1040px] mx-auto space-y-14 pb-16">
      {projects.map((project, idx) => (
        <DesktopDeckCard
          key={project.slug}
          project={project}
          displayIndex={idx}
          total={projects.length}
          deckSmooth={deckSmooth}
        />
      ))}
    </div>
  );
};

/**
 * 3D Receding Depth Deck for Selected Works on Velvet Mocha (`#2A1F1A`):
 * - Desktop (`>=1024px`): Spring-damped sticky depth deck with internal image parallax,
 *   Spotlight Hover footers, and Magnetic CTA pills.
 * - Mobile & Tablet (`<1024px`) / reduced motion: Non-sticky cards with crisp GPU entrance zoom.
 */
export const LenisSelectedWorks: React.FC<LenisSelectedWorksProps> = ({
  projects,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const disableMotion = Boolean(prefersReducedMotion);

  if (isDesktop && !disableMotion) {
    return <DesktopSelectedWorksDeck projects={projects} />;
  }

  return (
    <div className="max-w-[1040px] mx-auto space-y-6 sm:space-y-8">
      {projects.map((project, idx) => {
        const targetSlug = `/projects/${project.slug}`;
        const isContain = project.previewImageFit === 'contain';
        const indexLabel = String(idx + 1).padStart(2, '0');

        return (
          <motion.article
            key={project.slug}
            initial={disableMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{ duration: disableMotion ? 0 : 0.56, ease: EASE_LUXURY }}
            className="group relative rounded-2xl border border-[#453227] hover:border-[#B08960]/70 bg-[#33241C] overflow-hidden shadow-[0_20px_48px_rgba(10,6,4,0.36)] will-change-[transform,opacity]"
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
              <div
                className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden border-b border-[#453227]"
                style={{ backgroundColor: project.previewBg ?? '#211814' }}
              >
                {project.previewImage ? (
                  <SmoothImage
                    src={project.previewImage}
                    alt={project.previewCaption}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    style={{
                      objectPosition: project.previewObjectPosition ?? 'center',
                    }}
                    className={`w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transform-none ${
                      isContain ? 'object-contain p-7 sm:p-10' : 'object-cover'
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

              <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 bg-[#33241C]">
                <div className="space-y-1.5 min-w-0">
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#DFC8A6]/85 tabular-nums">
                    {indexLabel} · {project.category}
                  </p>
                  <h3 className="font-serif text-xl sm:text-2xl font-light leading-[1.16] text-[#F6F1E9] group-hover:text-[#DFC8A6] transition-colors">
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
        );
      })}
    </div>
  );
};
