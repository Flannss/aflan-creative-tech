import React from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion, type MotionValue } from 'framer-motion';
import type { ProjectEntry } from '@/data/projects';
import { TypographicDossierPlate } from '@/components/projects/TypographicDossierPlate';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { EASE_LUXURY } from '@/utils/motion';

interface FloatingProjectPreviewProps {
  project: ProjectEntry | null;
  x: MotionValue<number>;
  y: MotionValue<number>;
}

/**
 * Viewport-anchored floating preview portal for desktop project rows.
 * Rendered directly into document.body so ancestor CSS transforms (e.g., PageTransition)
 * never hijack `position: fixed` coordinates during scroll.
 */
function getShortPreviewBadge(project: ProjectEntry): string {
  if (project.slug === 'asis-builder-page-generator') return 'QA AUDIT';
  if (project.slug === 'kompresor-media') return 'WEB APP';
  if (project.slug === 'satu-ruang-creative') return 'STUDIO WEB';
  if (project.slug === 'somasii-lost-and-found') return 'MOBILE APP';
  if (project.category === 'Mobile Application') return 'MOBILE APP';
  if (project.category === 'QA & Evaluation') return 'QA AUDIT';
  return 'WEB DOSSIER';
}

export const FloatingProjectPreview: React.FC<FloatingProjectPreviewProps> = ({
  project,
  x,
  y,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          key="floating-project-preview"
          aria-hidden="true"
          style={{ x, y }}
          className="hidden lg:block fixed top-0 left-0 z-[60] w-[280px] pointer-events-none select-none will-change-transform"
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.14 }
                : { duration: 0.24, ease: EASE_LUXURY }
            }
            className="bg-[#211814] border border-[#DFC8A6]/28 shadow-[0_24px_60px_rgba(8,5,3,0.68)] overflow-hidden rounded-xl"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={project.slug}
                initial={prefersReducedMotion ? false : { opacity: 0.35 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0.35 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: EASE_LUXURY }}
              >
                {project.previewImage ? (
                  project.slug === 'somasii-lost-and-found' ? (
                    <div className="relative h-[185px] w-full bg-[#16100D] p-3 flex items-center justify-center overflow-hidden">
                      <div className="relative w-full h-full rounded-lg overflow-hidden border border-[#DFC8A6]/22 bg-[#231A15]">
                        <SmoothImage
                          src={project.previewImage}
                          alt=""
                          decoding="async"
                          className="w-full h-full object-cover object-center"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#1A120E]/42 via-transparent to-[#1A120E]/16"
                        />
                      </div>
                    </div>
                  ) : (
                    <div
                      className="relative h-[185px] w-full overflow-hidden"
                      style={{ backgroundColor: project.previewBg ?? '#33241C' }}
                    >
                      <SmoothImage
                        src={project.previewImage}
                        alt=""
                        decoding="async"
                        style={{ objectPosition: project.previewObjectPosition ?? 'center' }}
                        className={`w-full h-full ${
                          project.previewImageFit === 'contain'
                            ? 'object-contain p-5'
                            : 'object-cover'
                        }`}
                      />
                    </div>
                  )
                ) : (
                  <TypographicDossierPlate
                    project={project}
                    compact
                    className="aspect-video border-0"
                  />
                )}
              </motion.div>
            </AnimatePresence>
            <div className="px-4 py-3 bg-obsidian border-t border-champagne/15 flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-champagne whitespace-nowrap">
                {getShortPreviewBadge(project)}
              </span>
              <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-taupe shrink-0">
                Preview →
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
