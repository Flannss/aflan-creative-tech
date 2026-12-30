import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import type { ProjectEntry } from '@/data/projects';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { Reveal } from '@/components/motion/Reveal';
import { ScrollScrubStage } from '@/components/motion/ScrollScrubStage';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { useCanHoverFine } from '@/hooks/useMediaQuery';
import { prefetchRoute } from '@/utils/routePrefetch';

interface LenisSelectedWorksProps {
  projects: ProjectEntry[];
}

interface MediaSpec {
  chromeSlug: string;
  tag: string;
  focusTakeaway: string;
  imageClass: string;
  frameBg: string;
  useParallaxMedia: boolean;
}

const MEDIA_SPECS: Record<string, MediaSpec> = {
  'asis-builder-page-generator': {
    chromeSlug: 'NDA · PT Puskomedia',
    tag: 'BUILDER · NDA',
    focusTakeaway:
      'Alur penerapan templat tanpa kode, isi otomatis data lembaga, dan uji kestabilan UI lintas perangkat.',
    imageClass: 'object-cover object-top',
    frameBg: '#1B120E',
    useParallaxMedia: true,
  },
  'kompresor-media': {
    chromeSlug: 'kompresor-media.vercel.app',
    tag: 'LIVE APP',
    focusTakeaway:
      'Kompresi foto 2K–8K & video 1080p HD 100% lokal di browser tanpa unggah server dan bebas watermark.',
    imageClass: 'object-cover object-top',
    frameBg: '#1B120E',
    useParallaxMedia: true,
  },
  'satu-ruang-creative': {
    chromeSlug: 'Satu Ruang Creative',
    tag: 'STUDIO TIM',
    focusTakeaway:
      'Developer dalam tim 5 peran untuk web showcase, prototipe RuangHijau (SR-001), dan visual TECH4FEST 2026.',
    imageClass: 'object-contain p-6 sm:p-8',
    frameBg: '#2A1D16',
    useParallaxMedia: false,
  },
  'somasii-lost-and-found': {
    chromeSlug: 'Flutter · Firebase',
    tag: 'MOBILE',
    focusTakeaway:
      'Aplikasi mobile kampus dengan laporan real-time Cloud Firestore, kontak WhatsApp, dan cek klaim admin.',
    imageClass: 'object-contain p-2',
    frameBg: '#1B120E',
    useParallaxMedia: false,
  },
};

function getMediaSpec(project: ProjectEntry): MediaSpec {
  return (
    MEDIA_SPECS[project.slug] ?? {
      chromeSlug: 'AFLAN DOSSIER',
      tag: project.statusBadge,
      focusTakeaway: project.notableWork ?? project.outcomes[0] ?? project.role,
      imageClass: 'object-cover',
      frameBg: '#1B120E',
      useParallaxMedia: true,
    }
  );
}

/**
 * Subtle Desktop 3D Perspective Tilt Media Frame (`max 3deg`, stationary outer hitbox, zero hover jitter).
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

/**
 * Tight Alternating 2-Column Editorial Selected Works Showcase:
 * - Zero dead vertical dark void: `items-center` 7/5 split with compact structured copy,
 *   Peran & Fokus margin-note takeaway, plain-mono stack separated by `·`, and direct actions.
 * - Each media frame uses continuous GPU `ScrollScrubStage` (`expand-clip` + inner `parallax-media`)
 *   paired with subtle desktop `TiltMediaFrame`.
 */
export const LenisSelectedWorks: React.FC<LenisSelectedWorksProps> = ({
  projects,
}) => {
  return (
    <div className="divide-y divide-[#E5D0AE]/14">
      {projects.map((project, idx) => {
        const spec = getMediaSpec(project);
        const isReversed = idx % 2 === 1;
        const indexNum = String(idx + 1).padStart(2, '0');
        const detailPath = `/projects/${project.slug}`;

        return (
          <article
            key={project.slug}
            className="py-10 sm:py-12 first:pt-2 last:pb-2 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-center"
          >
            {/* Media Column (7 cols): Continuous Scroll-Scrubbed Expanding Clip + Inner Parallax Depth */}
            <div
              className={`lg:col-span-7 min-w-0 ${
                isReversed ? 'lg:order-2' : 'lg:order-1'
              }`}
            >
              <ScrollScrubStage mode="expand-clip">
                <TiltMediaFrame className="w-full">
                  <Link
                    to={detailPath}
                    data-cursor-label="Lihat ↗"
                    aria-label={`Buka studi kasus ${project.title}`}
                    onMouseEnter={() => prefetchRoute(detailPath)}
                    onFocus={() => prefetchRoute(detailPath)}
                    onTouchStart={() => prefetchRoute(detailPath)}
                    className="group block rounded-2xl overflow-hidden border border-[#E5D0AE]/20 bg-[#1B120E] hover:border-[#E5D0AE]/45 transition-colors duration-250 shadow-[0_18px_40px_-20px_rgba(10,6,4,0.65)]"
                  >
                    <div className="bezel-window-bar">
                      <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#E5D0AE]/85 truncate">
                        {spec.chromeSlug}
                      </span>
                      <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#B9A38A] shrink-0">
                        {spec.tag}
                      </span>
                    </div>

                    <div
                      style={{ backgroundColor: spec.frameBg }}
                      className="relative aspect-[16/10] w-full overflow-hidden"
                    >
                      {project.previewImage &&
                        (spec.useParallaxMedia ? (
                          <ScrollScrubStage mode="parallax-media" className="w-full h-full">
                            <SmoothImage
                              src={project.previewImage}
                              alt={project.previewCaption}
                              loading={idx === 0 ? 'eager' : 'lazy'}
                              decoding="async"
                              className={`w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transform-none ${spec.imageClass}`}
                            />
                          </ScrollScrubStage>
                        ) : (
                          <SmoothImage
                            src={project.previewImage}
                            alt={project.previewCaption}
                            loading={idx === 0 ? 'eager' : 'lazy'}
                            decoding="async"
                            className={`w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transform-none ${spec.imageClass}`}
                          />
                        ))}
                    </div>
                  </Link>
                </TiltMediaFrame>
              </ScrollScrubStage>
            </div>

            {/* Tightly Composed Copy Column (5 cols, subtle directional slide entrance) */}
            <Reveal
              variant={isReversed ? 'slide-left' : 'slide-right'}
              delay={0.05}
              className={`lg:col-span-5 min-w-0 space-y-4 ${
                isReversed ? 'lg:order-1' : 'lg:order-2'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E5D0AE]/16 font-mono text-[10.5px] tracking-[0.18em] uppercase text-[#E5D0AE] tabular-nums">
                <span>
                  {indexNum} · {project.showcaseGroup}
                </span>
                <span className="text-[#B9A38A]">{project.year}</span>
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl lg:text-[2.05rem] font-light leading-[1.14] text-[#FAF6F0]">
                {project.title}
              </h3>

              <p className="font-sans text-sm sm:text-[15px] text-[#EFE6D8]/82 leading-[1.68]">
                {project.summary}
              </p>

              {/* Structured 1-Line Peran & Fokus Margin Note */}
              <div className="border-l-2 border-[#C29868]/65 pl-3.5 space-y-1">
                <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#C29868]">
                  PERAN &amp; FOKUS · {project.role}
                </p>
                <p className="font-sans text-xs sm:text-[13.5px] text-[#EFE6D8]/76 leading-relaxed">
                  {spec.focusTakeaway}
                </p>
              </div>

              {/* Compact Plain-Mono Tech Stack (Zero Pill Overload) */}
              <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#B9A38A] leading-relaxed">
                {project.stack.join(' · ')}
              </p>

              {/* Anchored Direct Actions */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <MagneticButton maxPull={3}>
                  <Link
                    to={detailPath}
                    data-cursor-label="Buka ↗"
                    onMouseEnter={() => prefetchRoute(detailPath)}
                    onFocus={() => prefetchRoute(detailPath)}
                    onTouchStart={() => prefetchRoute(detailPath)}
                    className="btn-atelier-primary group/btn inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#E5D0AE] text-[#1B120E] hover:bg-[#FAF6F0] font-mono text-[11px] tracking-[0.15em] uppercase font-medium transition-colors"
                  >
                    <span>Buka Studi Kasus</span>
                    <ArrowUpRight
                      className="size-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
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
                    className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-[#E5D0AE]/30 text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[10.5px] tracking-[0.15em] uppercase transition-colors"
                  >
                    <span>{project.liveUrlLabel ?? 'Live App'}</span>
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </Reveal>
          </article>
        );
      })}
    </div>
  );
};
