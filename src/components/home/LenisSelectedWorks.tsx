import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { ProjectEntry } from '@/data/projects';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { TypographicDossierPlate } from '@/components/projects/TypographicDossierPlate';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { EASE_LUXURY } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface LenisSelectedWorksProps {
  projects: ProjectEntry[];
}

/**
 * GPU-Isolated Cinema Showcase for Selected Works (`#2A1F1A`):
 * - Eliminates heavy 4-layer stacked `sticky` overdraw and per-card `useScroll` churn.
 * - Uses isolated `contain: layout paint` cards, smooth `Focus-Frame` image settle (`1.04 -> 1.0`),
 *   `SpotlightCard` warm specular hover, and tactile `MagneticButton` CTAs at locked 120 FPS.
 */
export const LenisSelectedWorks: React.FC<LenisSelectedWorksProps> = ({
  projects,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const disableMotion = Boolean(prefersReducedMotion);

  return (
    <div className="max-w-[1060px] mx-auto space-y-7 sm:space-y-10">
      {projects.map((project, idx) => {
        const targetSlug = `/projects/${project.slug}`;
        const isContain = project.previewImageFit === 'contain';
        const indexLabel = String(idx + 1).padStart(2, '0');

        return (
          <motion.article
            key={project.slug}
            initial={disableMotion ? false : { opacity: 0, y: 20, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{
              duration: disableMotion ? 0 : 0.56,
              delay: disableMotion ? 0 : Math.min(idx * 0.05, 0.15),
              ease: EASE_LUXURY,
            }}
            style={{ contain: 'layout paint' }}
            className="group relative rounded-2xl border border-[#453227] hover:border-[#B08960]/70 bg-[#33241C] overflow-hidden shadow-[0_22px_52px_rgba(10,6,4,0.4)] transition-[border-color] duration-300 will-change-[transform,opacity]"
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
              {/* Clean Media Frame with GPU Focus-Frame Settle (`1.04 -> 1.0`) */}
              <div
                className="relative aspect-[16/10] sm:aspect-[16/9] max-h-[54vh] w-full overflow-hidden border-b border-[#453227]"
                style={{ backgroundColor: project.previewBg ?? '#211814' }}
              >
                {project.previewImage ? (
                  <motion.div
                    initial={disableMotion ? false : { scale: 1.04 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: disableMotion ? 0 : 0.72, ease: EASE_LUXURY }}
                    className="w-full h-full will-change-transform"
                  >
                    <SmoothImage
                      src={project.previewImage}
                      alt={project.previewCaption}
                      loading={idx === 0 ? 'eager' : 'lazy'}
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
              </div>

              {/* Warm Walnut Editorial Footer with Spotlight Hover & Magnetic CTA */}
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
          </motion.article>
        );
      })}
    </div>
  );
};
