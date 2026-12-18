import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import type { ProjectEntry } from '@/data/projects';
import { ApertureFrame } from '@/components/motion/ApertureFrame';
import { TypographicDossierPlate } from '@/components/projects/TypographicDossierPlate';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { EASE_LUXURY } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface LenisSelectedWorksProps {
  projects: ProjectEntry[];
}

/**
 * Uncluttered Curated Works 2x2 Grid for HomePage:
 * - Unobstructed 16:10 thumbnails on Soft Warm Ivory (`#F6F1E9`) cards inside Almond Cream bands.
 * - Architectural stagger unveil (`viewport={{ once: true, amount: 0.2 }}`) paired with `.aflan-spotlight-grid`.
 * - Clean single metadata row (index · category + quiet status dot) without overlay badges.
 */
export const LenisSelectedWorks: React.FC<LenisSelectedWorksProps> = ({
  projects,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="aflan-spotlight-grid grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6">
      {projects.map((project, idx) => {
        const targetSlug = `/projects/${project.slug}`;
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
              ? 'Academic'
              : 'Live';
        const staticScopeLabel = isNda ? 'Spesifikasi NDA' : 'Studi Kasus';

        const cardBody = (
          <article className="group relative flex flex-col h-full rounded-2xl border border-[#8A6D4B]/24 hover:border-[#B08960] bg-[#F6F1E9] overflow-hidden hover:-translate-y-1 hover:scale-[1.015] transition-[border-color,transform,box-shadow,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none shadow-[inset_0_1px_0_rgba(246,241,233,0.75),0_12px_32px_rgba(33,24,20,0.08)] hover:shadow-[inset_0_1px_0_rgba(223,200,166,0.65),0_24px_52px_rgba(33,24,20,0.16)] will-change-transform">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 z-30 h-[2px] bg-linear-to-r from-brass via-champagne to-bronze origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:hidden"
            />

            <Link
              to={targetSlug}
              data-cursor="view"
              onMouseEnter={() => prefetchRoute(targetSlug)}
              onFocus={() => prefetchRoute(targetSlug)}
              onTouchStart={() => prefetchRoute(targetSlug)}
              aria-label={`Buka studi kasus ${project.title}`}
              className="flex-1 flex flex-col min-w-0 focus-visible:outline-2 focus-visible:outline-cognac"
            >
              <ApertureFrame className="aspect-[16/10] border-b border-bronze/18 relative">
                {project.previewImage ? (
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
                      className={`w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045] motion-reduce:transform-none ${
                        project.previewImageFit === 'contain'
                          ? 'object-contain p-5'
                          : 'object-cover'
                      }`}
                    />
                    {hasWarmGlaze && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[#33241C]/28 mix-blend-multiply group-hover:opacity-0 transition-opacity duration-500"
                      />
                    )}
                  </div>
                ) : (
                  <TypographicDossierPlate
                    project={project}
                    compact
                    className="w-full h-full border-0"
                  />
                )}
              </ApertureFrame>

              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] uppercase">
                    <span className="text-cognac font-medium truncate tabular-nums">
                      {project.index} · {project.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-bronze shrink-0">
                      <span
                        aria-hidden="true"
                        className={`size-1.5 rounded-full ${
                          project.liveUrl ? 'bg-cognac' : 'bg-bronze/70'
                        }`}
                      />
                      <span>{compactStatus}</span>
                    </span>
                  </div>

                  <h3 className="font-serif text-xl sm:text-[1.45rem] font-light text-obsidian group-hover:text-cognac transition-colors leading-snug line-clamp-2">
                    {project.title}
                  </h3>

                  <p className="font-sans text-xs sm:text-sm text-obsidian/75 line-clamp-2 leading-relaxed">
                    {project.summary}
                  </p>
                </div>

                <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-bronze/90 truncate pt-0.5">
                  {project.stack.slice(0, 3).join(' · ')}
                </p>
              </div>
            </Link>

            <div className="px-5 sm:px-6 pb-4 pt-3.5 border-t border-bronze/15 flex items-center justify-between gap-4">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="open"
                  className="group/live inline-flex items-center gap-1.5 min-h-[44px] py-2 font-mono text-[11px] tracking-[0.14em] uppercase font-medium text-cognac hover:text-obsidian decoration-cognac/55 hover:underline underline-offset-4 transition-colors shrink-0"
                >
                  <span>{project.liveUrlLabel ?? 'Live App'}</span>
                  <ExternalLink
                    className="size-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5 motion-reduce:transform-none"
                    aria-hidden="true"
                  />
                </a>
              ) : (
                <Link
                  to={targetSlug}
                  data-cursor="view"
                  onMouseEnter={() => prefetchRoute(targetSlug)}
                  onFocus={() => prefetchRoute(targetSlug)}
                  onTouchStart={() => prefetchRoute(targetSlug)}
                  className="inline-flex items-center min-h-[44px] py-2 font-mono text-[11px] tracking-[0.14em] uppercase text-bronze hover:text-obsidian transition-colors shrink-0"
                >
                  {staticScopeLabel}
                </Link>
              )}

              <Link
                to={targetSlug}
                data-cursor="view"
                onMouseEnter={() => prefetchRoute(targetSlug)}
                onFocus={() => prefetchRoute(targetSlug)}
                onTouchStart={() => prefetchRoute(targetSlug)}
                className="group/study inline-flex items-center gap-1.5 min-h-[44px] py-2 font-mono text-[11px] tracking-[0.16em] uppercase font-medium text-obsidian group-hover:text-cognac decoration-cognac/55 hover:underline underline-offset-4 transition-colors shrink-0"
              >
                <span>Case Study</span>
                <ArrowUpRight
                  className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover/study:translate-x-1 group-hover/study:-translate-y-1 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </article>
        );

        if (prefersReducedMotion) {
          return (
            <div key={project.slug} className="h-full transition-opacity duration-300">
              {cardBody}
            </div>
          );
        }

        return (
          <motion.div
            key={project.slug}
            initial={{ opacity: 0, y: 20, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            whileTap={{ scale: 0.985 }}
            viewport={{ once: true, amount: 0.08, margin: '0px 0px -24px 0px' }}
            transition={{
              duration: 0.56,
              delay: idx * 0.08,
              ease: EASE_LUXURY,
            }}
            className="h-full transition-opacity duration-300 will-change-[transform,opacity]"
          >
            {cardBody}
          </motion.div>
        );
      })}
    </div>
  );
};
