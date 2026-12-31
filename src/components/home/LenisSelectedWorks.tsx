import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, RotateCcw, RotateCw } from 'lucide-react';
import type { ProjectEntry } from '@/data/projects';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { Reveal } from '@/components/motion/Reveal';
import { ScrollScrubStage } from '@/components/motion/ScrollScrubStage';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { EASE_LUXURY } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface LenisSelectedWorksProps {
  projects: ProjectEntry[];
}

interface MediaSpec {
  chromeSlug: string;
  tag: string;
  focusTakeaway: string;
  stageMode: 'screenshot' | 'emblem-plate';
  imageClass: string;
  plateNote?: string;
}

const MEDIA_SPECS: Record<string, MediaSpec> = {
  'asis-builder-page-generator': {
    chromeSlug: 'NDA · PT Puskomedia',
    tag: 'BUILDER · NDA',
    focusTakeaway:
      'Menyusun alur penerapan templat halaman, menghubungkan isi otomatis data akun lembaga, dan menguji kestabilan komponen lintas layar.',
    stageMode: 'screenshot',
    imageClass: 'object-cover object-top',
  },
  'kompresor-media': {
    chromeSlug: 'kompresor-media.vercel.app',
    tag: 'LIVE APP',
    focusTakeaway:
      'Merancang antarmuka dual mode RealPhoto 2K–8K dan Video 1080p HD, slider cek Before/After, serta menjaga stabilitas memori saat olah batch.',
    stageMode: 'screenshot',
    imageClass: 'object-cover object-top',
  },
  'satu-ruang-creative': {
    chromeSlug: 'Satu Ruang Creative',
    tag: 'STUDIO TIM',
    focusTakeaway:
      'Berperan sebagai Developer dalam tim 5 orang—menggarap web showcase studio, prototipe RuangHijau Nusantara (SR-001), dan aset visual TECH4FEST 2026.',
    stageMode: 'emblem-plate',
    imageClass: 'object-contain',
    plateNote: 'PURWOKERTO · 05 PERAN TIM',
  },
  'somasii-lost-and-found': {
    chromeSlug: 'Flutter · Firebase',
    tag: 'MOBILE',
    focusTakeaway:
      'Membangun aplikasi Flutter & Dart lengkap dengan login Firebase, sinkronisasi laporan real-time Cloud Firestore, tautan WhatsApp, dan verifikasi klaim admin.',
    stageMode: 'screenshot',
    imageClass: 'object-cover object-center',
  },
};

function getMediaSpec(project: ProjectEntry): MediaSpec {
  return (
    MEDIA_SPECS[project.slug] ?? {
      chromeSlug: 'AFLAN DOSSIER',
      tag: project.statusBadge,
      focusTakeaway: project.notableWork ?? project.outcomes[0] ?? project.role,
      stageMode: project.previewImageFit === 'contain' ? 'emblem-plate' : 'screenshot',
      imageClass: 'object-cover',
    }
  );
}

const ViewfinderBrackets: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-2.5 z-20 opacity-0 md:group-hover/stage:opacity-100 transition-opacity duration-300 ease-out"
  >
    <span className="absolute top-0 left-0 size-2.5 border-t border-l border-[#E5D0AE]/70" />
    <span className="absolute top-0 right-0 size-2.5 border-t border-r border-[#E5D0AE]/70" />
    <span className="absolute bottom-0 left-0 size-2.5 border-b border-l border-[#E5D0AE]/70" />
    <span className="absolute bottom-0 right-0 size-2.5 border-b border-r border-[#E5D0AE]/70" />
  </div>
);

interface EditorialMediaStageProps {
  project: ProjectEntry;
  spec: MediaSpec;
  indexNum: string;
  detailPath: string;
  eager: boolean;
  showNotes: boolean;
  onToggleNotes: () => void;
  aspectClass?: string;
}

/**
 * Clean Single-Layer Editorial Matte Stage (Zero Stacked Backing Boxes, Zero Fragile CSS 3D Flip):
 * - Smoothly swaps between Visual Preview and Verified `Catatan Dapur` via `AnimatePresence mode="wait"`
 *   inside the exact same frame—preventing back-face bleed-through or overlapping boxes in every browser.
 */
const EditorialMediaStage: React.FC<EditorialMediaStageProps> = ({
  project,
  spec,
  indexNum,
  detailPath,
  eager,
  showNotes,
  onToggleNotes,
  aspectClass = 'aspect-[16/10]',
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="group/stage rounded-2xl overflow-hidden border border-[#E5D0AE]/20 bg-[#1B120E] hover:border-[#E5D0AE]/42 transition-colors duration-250 shadow-[0_18px_40px_-20px_rgba(10,6,4,0.65)]">
      {/* Crisp Minimal Studio Window Bar */}
      <div className="bezel-window-bar">
        <div className="flex items-center gap-2.5 min-w-0">
          <span aria-hidden="true" className="inline-flex items-center gap-1 shrink-0">
            <span className="size-1.5 rounded-full bg-[#E5D0AE]/28" />
            <span className="size-1.5 rounded-full bg-[#E5D0AE]/18" />
            <span className="size-1.5 rounded-full bg-[#E5D0AE]/12" />
          </span>
          <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#E5D0AE]/85 truncate">
            {showNotes ? `CATATAN DAPUR · ${indexNum}` : spec.chromeSlug}
          </span>
        </div>
        <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#B9A38A] shrink-0">
          {showNotes ? project.year : spec.tag}
        </span>
      </div>

      <div className={`relative w-full bg-[#1B120E] ${aspectClass}`}>
        <AnimatePresence mode="wait" initial={false}>
          {showNotes ? (
            <motion.div
              key="notes-view"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_LUXURY }}
              className="w-full h-full bg-[#1E1410] text-[#FAF6F0] p-5 sm:p-6 flex flex-col justify-between gap-4 overflow-y-auto"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E5D0AE]/16">
                  <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#C29868]">
                    PERAN NYATA
                  </span>
                  <button
                    type="button"
                    onClick={onToggleNotes}
                    data-cursor-label="Visual"
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full border border-[#E5D0AE]/32 bg-[#241914] text-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#1B120E] font-mono text-[9.5px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
                  >
                    <RotateCcw className="size-3" aria-hidden="true" />
                    <span>Lihat Visual</span>
                  </button>
                </div>

                <p className="font-serif text-lg sm:text-xl font-light text-[#FAF6F0] leading-snug">
                  {project.role}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[#E5D0AE]/12">
                  <div className="space-y-1">
                    <span className="block font-mono text-[9px] tracking-[0.16em] uppercase text-[#B9A38A]">
                      TANTANGAN
                    </span>
                    <p className="font-sans text-xs text-[#EFE6D8]/82 leading-relaxed">
                      {project.problemContext}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="block font-mono text-[9px] tracking-[0.16em] uppercase text-[#E5D0AE]">
                      FOKUS UTAMA
                    </span>
                    <p className="font-sans text-xs text-[#EFE6D8]/84 leading-relaxed">
                      {project.notableWork ?? project.outcomes[0]}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E5D0AE]/14 flex flex-wrap items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#B9A38A]">
                <span className="truncate">{project.stack.join(' · ')}</span>
                <Link
                  to={detailPath}
                  className="inline-flex items-center gap-1 text-[#E5D0AE] hover:text-[#FAF6F0] shrink-0"
                >
                  <span>Studi Kasus</span>
                  <ArrowUpRight className="size-3" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="visual-view"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_LUXURY }}
              className="w-full h-full p-3 sm:p-4"
            >
              <Link
                to={detailPath}
                data-cursor-label="Lihat ↗"
                aria-label={`Buka studi kasus ${project.title}`}
                onMouseEnter={() => prefetchRoute(detailPath)}
                onFocus={() => prefetchRoute(detailPath)}
                onTouchStart={() => prefetchRoute(detailPath)}
                className="group block w-full h-full"
              >
                {spec.stageMode === 'emblem-plate' ? (
                  <div className="relative w-full h-full rounded-xl overflow-hidden border border-[#E5D0AE]/35 bg-linear-to-br from-[#FAF6F0] via-[#EFE6D8] to-[#E5D0AE]/70 flex flex-col justify-between p-4 sm:p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                    <div className="flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.18em] uppercase text-[#7A5C3E]">
                      <span>STUDIO EMBLEM · {indexNum}</span>
                      <span>{project.year}</span>
                    </div>

                    <div className="flex-1 min-h-0 flex items-center justify-center py-2">
                      {project.previewImage && (
                        <SmoothImage
                          src={project.previewImage}
                          alt={project.previewCaption}
                          loading={eager ? 'eager' : 'lazy'}
                          decoding="async"
                          className="max-h-[126px] sm:max-h-[168px] w-auto object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] motion-reduce:transform-none"
                        />
                      )}
                    </div>

                    <div className="pt-2 border-t border-[#302119]/12 flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.16em] uppercase text-[#302119]/75">
                      <span className="truncate">Satu Ruang, Banyak Ide, Satu Cerita</span>
                      <span className="shrink-0 text-[#7A5C3E]">
                        {spec.plateNote ?? 'STUDIO TIM'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="relative w-full h-full rounded-xl overflow-hidden border border-[#E5D0AE]/16 bg-[#241914] shadow-[0_10px_24px_-12px_rgba(10,6,4,0.75)]">
                    {project.previewImage && (
                      <SmoothImage
                        src={project.previewImage}
                        alt={project.previewCaption}
                        loading={eager ? 'eager' : 'lazy'}
                        decoding="async"
                        className={`w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025] motion-reduce:transform-none ${spec.imageClass}`}
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_0_1px_rgba(229,208,174,0.14)] bg-linear-to-t from-[#1B120E]/42 via-transparent to-[#1B120E]/12"
                    />
                    <ViewfinderBrackets />
                  </div>
                )}
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

interface ActionRowProps {
  project: ProjectEntry;
  detailPath: string;
  showNotes: boolean;
  onToggleNotes: () => void;
}

const ProjectActionRow: React.FC<ActionRowProps> = ({
  project,
  detailPath,
  showNotes,
  onToggleNotes,
}) => (
  <div className="pt-1 flex flex-wrap items-center gap-2.5">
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

    <button
      type="button"
      onClick={onToggleNotes}
      aria-pressed={showNotes}
      data-cursor-label={showNotes ? 'Visual' : 'Catatan'}
      className={`btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
        showNotes
          ? 'border-[#E5D0AE] bg-[#E5D0AE]/14 text-[#FAF6F0]'
          : 'border-[#E5D0AE]/28 text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0]'
      }`}
    >
      {showNotes ? (
        <>
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span>Visual</span>
        </>
      ) : (
        <>
          <span>Catatan Dapur</span>
          <RotateCw className="size-3.5" aria-hidden="true" />
        </>
      )}
    </button>

    {project.liveUrl && (
      <a
        href={project.liveUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="open"
        className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-[#E5D0AE]/26 text-[#EFE6D8]/85 hover:border-[#E5D0AE] hover:text-[#E5D0AE] font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors"
      >
        <span>{project.liveUrlLabel ?? 'Live App'}</span>
        <ExternalLink className="size-3.5" aria-hidden="true" />
      </a>
    )}
  </div>
);

/**
 * Magazine-Cadence Editorial Selected Works (3 Varied Compositions Across 4 Projects):
 * - Work 01 (`ASIS Builder`): Wide Full-Width Editorial Stage + Asymmetric 2-Column Brief below.
 * - Work 02 & 03 (`Kompresor Media`, `Satu Ruang Creative`): Paired Alternating `7/5` & `5/7` Splits.
 * - Work 04 (`SOMASII`): Compact Archival Feature Plate bridging into the Manifesto below.
 */
export const LenisSelectedWorks: React.FC<LenisSelectedWorksProps> = ({
  projects,
}) => {
  const [notesSlugs, setNotesSlugs] = useState<Record<string, boolean>>({});

  const toggleNotes = (slug: string) => {
    setNotesSlugs((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  return (
    <div className="space-y-12 sm:space-y-14">
      {projects.map((project, idx) => {
        const spec = getMediaSpec(project);
        const indexNum = String(idx + 1).padStart(2, '0');
        const detailPath = `/projects/${project.slug}`;
        const showNotes = Boolean(notesSlugs[project.slug]);

        if (idx === 0) {
          return (
            <article
              key={project.slug}
              className="pb-12 sm:pb-14 border-b border-[#E5D0AE]/14 space-y-7 sm:space-y-8"
            >
              <ScrollScrubStage mode="expand-clip">
                <EditorialMediaStage
                  project={project}
                  spec={spec}
                  indexNum={indexNum}
                  detailPath={detailPath}
                  eager
                  showNotes={showNotes}
                  onToggleNotes={() => toggleNotes(project.slug)}
                  aspectClass="aspect-[16/10] lg:aspect-[16/8.6] max-h-[500px]"
                />
              </ScrollScrubStage>

              <Reveal
                variant="up"
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start"
              >
                <div className="lg:col-span-5 space-y-4 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E5D0AE]/16 font-mono text-[10.5px] tracking-[0.18em] uppercase text-[#E5D0AE] tabular-nums">
                    <span>
                      {indexNum} · SOROTAN UTAMA · {project.showcaseGroup}
                    </span>
                    <span className="text-[#B9A38A]">{project.year}</span>
                  </div>

                  <h3 className="font-serif text-2xl sm:text-3xl lg:text-[2.25rem] font-light leading-[1.12] text-[#FAF6F0]">
                    {project.title}
                  </h3>

                  <ProjectActionRow
                    project={project}
                    detailPath={detailPath}
                    showNotes={showNotes}
                    onToggleNotes={() => toggleNotes(project.slug)}
                  />
                </div>

                <div className="lg:col-span-7 space-y-4 min-w-0 lg:pt-1">
                  <p className="font-sans text-sm sm:text-[15.5px] text-[#EFE6D8]/84 leading-[1.7] max-w-[62ch]">
                    {project.summary}
                  </p>

                  <div className="border-l-2 border-[#C29868]/65 pl-3.5 space-y-1">
                    <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#C29868]">
                      PERAN &amp; FOKUS · {project.role}
                    </p>
                    <p className="font-sans text-xs sm:text-[13.5px] text-[#EFE6D8]/78 leading-relaxed max-w-[60ch]">
                      {spec.focusTakeaway}
                    </p>
                  </div>

                  <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#B9A38A]">
                    {project.stack.join(' · ')}
                  </p>
                </div>
              </Reveal>
            </article>
          );
        }

        if (idx === projects.length - 1 && idx >= 3) {
          return (
            <article
              key={project.slug}
              className="rounded-2xl border border-[#E5D0AE]/18 bg-[#1F1510]/75 p-5 sm:p-7 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center"
            >
              <div className="lg:col-span-5 min-w-0">
                <ScrollScrubStage mode="expand-clip">
                  <EditorialMediaStage
                    project={project}
                    spec={spec}
                    indexNum={indexNum}
                    detailPath={detailPath}
                    eager={false}
                    showNotes={showNotes}
                    onToggleNotes={() => toggleNotes(project.slug)}
                  />
                </ScrollScrubStage>
              </div>

              <Reveal variant="up" className="lg:col-span-7 min-w-0 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E5D0AE]/16 font-mono text-[10.5px] tracking-[0.18em] uppercase text-[#E5D0AE] tabular-nums">
                  <span>
                    {indexNum} · ARSIP MOBILE · {project.showcaseGroup}
                  </span>
                  <span className="text-[#B9A38A]">{project.year}</span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-light leading-[1.15] text-[#FAF6F0]">
                  {project.title}
                </h3>

                <p className="font-sans text-sm sm:text-[15px] text-[#EFE6D8]/82 leading-[1.68] max-w-[58ch]">
                  {project.summary}
                </p>

                <div className="border-l-2 border-[#C29868]/65 pl-3.5 space-y-1">
                  <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#C29868]">
                    PERAN &amp; FOKUS · {project.role}
                  </p>
                  <p className="font-sans text-xs sm:text-[13.5px] text-[#EFE6D8]/76 leading-relaxed">
                    {spec.focusTakeaway}
                  </p>
                </div>

                <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#B9A38A]">
                  {project.stack.join(' · ')}
                </p>

                <ProjectActionRow
                  project={project}
                  detailPath={detailPath}
                  showNotes={showNotes}
                  onToggleNotes={() => toggleNotes(project.slug)}
                />
              </Reveal>
            </article>
          );
        }

        const isReversed = idx % 2 === 0;
        return (
          <article
            key={project.slug}
            className="pb-12 sm:pb-14 border-b border-[#E5D0AE]/14 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-center"
          >
            <div
              className={`lg:col-span-7 min-w-0 ${
                isReversed ? 'lg:order-2' : 'lg:order-1'
              }`}
            >
              <ScrollScrubStage mode="expand-clip">
                <EditorialMediaStage
                  project={project}
                  spec={spec}
                  indexNum={indexNum}
                  detailPath={detailPath}
                  eager={false}
                  showNotes={showNotes}
                  onToggleNotes={() => toggleNotes(project.slug)}
                />
              </ScrollScrubStage>
            </div>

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

              <div className="border-l-2 border-[#C29868]/65 pl-3.5 space-y-1">
                <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#C29868]">
                  PERAN &amp; FOKUS · {project.role}
                </p>
                <p className="font-sans text-xs sm:text-[13.5px] text-[#EFE6D8]/76 leading-relaxed">
                  {spec.focusTakeaway}
                </p>
              </div>

              <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#B9A38A] leading-relaxed">
                {project.stack.join(' · ')}
              </p>

              <ProjectActionRow
                project={project}
                detailPath={detailPath}
                showNotes={showNotes}
                onToggleNotes={() => toggleNotes(project.slug)}
              />
            </Reveal>
          </article>
        );
      })}
    </div>
  );
};
