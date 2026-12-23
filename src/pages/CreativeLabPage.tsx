import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { NextChapterStrip } from '@/components/layout/NextChapterStrip';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { SectionSeam } from '@/components/motion/SectionSeam';
import { TextReveal } from '@/components/motion/TextReveal';
import { useSpecularBorder } from '@/hooks/useSpecularBorder';
import { EASE_LUXURY } from '@/utils/motion';

// Lazy-load each of the 5 real Lab exhibits so initial /lab bundle stays super lean
const QaLayoutInspectorExhibit = lazy(() =>
  import('@/components/lab/QaLayoutInspectorExhibit').then((m) => ({
    default: m.QaLayoutInspectorExhibit,
  })),
);
const MediaCompareSliderExhibit = lazy(() =>
  import('@/components/lab/MediaCompareSliderExhibit').then((m) => ({
    default: m.MediaCompareSliderExhibit,
  })),
);
const MotionPhysicsExhibit = lazy(() =>
  import('@/components/lab/MotionPhysicsExhibit').then((m) => ({
    default: m.MotionPhysicsExhibit,
  })),
);
const WcagContrastExhibit = lazy(() =>
  import('@/components/lab/WcagContrastExhibit').then((m) => ({
    default: m.WcagContrastExhibit,
  })),
);
const AtelierCard3DExhibit = lazy(() =>
  import('@/components/lab/AtelierCard3DExhibit').then((m) => ({
    default: m.AtelierCard3DExhibit,
  })),
);

type LabModuleId =
  | 'qa-inspector'
  | 'media-compare'
  | 'motion-physics'
  | 'wcag-contrast'
  | 'card3d';

interface LabModuleTab {
  id: LabModuleId;
  code: string;
  label: string;
  hint: string;
}

const LAB_MODULES: readonly LabModuleTab[] = [
  {
    id: 'qa-inspector',
    code: '01',
    label: 'QA X-Ray Loupe',
    hint: 'Arahkan kursor atau sentuh kartu untuk membuka lensa X-Ray QA — bandingkan temuan bug vs perbaikan layout di 3 ukuran layar.',
  },
  {
    id: 'media-compare',
    code: '02',
    label: 'Kompresor WebP Nyata',
    hint: 'Kompresi gambar lokal nyata di browser via Canvas API — unggah foto sendiri, atur kualitas, geser pembanding, lalu unduh hasilnya.',
  },
  {
    id: 'motion-physics',
    code: '03',
    label: 'Studio Kurva & Spring',
    hint: 'Atur stiffness dan damping, lihat kurva respon pegasnya secara matematis, uji langsung di lintasan, lalu salin konfigurasi Framer atau CSS.',
  },
  {
    id: 'wcag-contrast',
    code: '04',
    label: 'Audit Kontras WCAG',
    hint: 'Kalkulator rasio kontras WCAG 2.1 nyata untuk menguji kombinasi warna tombol dan teks terhadap standar AA Normal, AA Besar, dan AAA.',
  },
  {
    id: 'card3d',
    code: '05',
    label: 'Kartu Identitas 3D',
    hint: 'Miringkan kartu identitas 3D untuk menguji pantulan cahaya, ganti bahan kartu, lalu balik untuk akses cepat email, CV, dan LinkedIn.',
  },
] as const;

const BUBBLE_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 30,
  mass: 0.65,
};

function isValidLabModule(value: string | null): value is LabModuleId {
  return LAB_MODULES.some((m) => m.id === value);
}

/**
 * STUDIO LAB (`/lab`) — 5-Tool Real Client-Side Frontend, UI/UX & QA Workbench:
 * - Lazy-loaded per active module for lean initial JS & 60–120 FPS smoothness.
 * - Bubble Tab Bar (hover ghost + active Champagne pill) + Worm Pagination (`01 / 05`).
 */
export const CreativeLabPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const specularProps = useSpecularBorder();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTool = searchParams.get('tool');

  const [activeId, setActiveId] = useState<LabModuleId>(() =>
    isValidLabModule(queryTool) ? queryTool : 'qa-inspector',
  );
  const [hoveredId, setHoveredId] = useState<LabModuleId | null>(null);

  useEffect(() => {
    if (isValidLabModule(queryTool) && queryTool !== activeId) {
      setActiveId(queryTool);
    }
  }, [activeId, queryTool]);

  const handleSelectModule = (nextId: LabModuleId) => {
    setActiveId(nextId);
    if (searchParams.get('tool')) {
      setSearchParams({ tool: nextId }, { replace: true });
    }
  };

  const activeIndex = LAB_MODULES.findIndex((item) => item.id === activeId);
  const activeModule = LAB_MODULES[activeIndex] ?? LAB_MODULES[0];

  return (
    <div className="w-full overflow-x-clip">
      {/* Compact Studio Lab Header + Bubble Tab Bar + Worm Pagination */}
      <section className="relative bg-[#241914] text-[#FAF6F0] pt-24 pb-10 sm:pt-32 sm:pb-12 px-4 sm:px-7 md:px-10 lg:px-12 overflow-hidden">
        <CalmBackdrop variant="drafting-nodes" tone="dark" />
        <div className="relative z-10 max-w-[1280px] mx-auto space-y-6">
          <div className="flex items-center justify-between gap-4">
            <Reveal variant="up">
              <span className="font-mono text-[10px] sm:text-xs tracking-[0.2em] uppercase text-[#DFC8A6]">
                STUDIO LAB · 5 ALAT NYATA
              </span>
            </Reveal>

            {/* Compact Worm Pagination (`01 / 05`) */}
            <div className="hidden sm:flex items-center gap-3">
              <span className="font-mono text-[10.5px] tracking-[0.18em] text-[#DFC8A6]/85 tabular-nums">
                {activeModule.code} / 05
              </span>
              <div aria-hidden="true" className="flex items-center gap-1.5">
                {LAB_MODULES.map((mod) => (
                  <motion.span
                    key={`worm-${mod.id}`}
                    layout
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className={`block h-1.5 rounded-full transition-colors ${
                      mod.id === activeId ? 'w-7 bg-[#DFC8A6]' : 'w-1.5 bg-[#DFC8A6]/26'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <HairlineRule tone="champagne" immediate />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end pt-1">
            <div className="lg:col-span-7">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl font-light tracking-tight leading-[1.08] text-[#F6F1E9]"
                lines={[
                  <>
                    Studio <span className="italic text-[#DFC8A6]">Lab</span>
                  </>,
                ]}
              />
            </div>
            <Reveal variant="up" delay={0.08} className="lg:col-span-5">
              <p className="font-sans text-sm sm:text-base text-[#EAE0D0]/84 prose-editorial">
                Lima alat kecil yang langsung bisa dicoba di browser — dari uji layout QA, kompresi WebP, kurva pegas, sampai hitung kontras warna.
              </p>
            </Reveal>
          </div>

          <nav
            aria-label="Pilih alat Studio Lab"
            onMouseLeave={() => setHoveredId(null)}
            className="pt-1 inline-flex max-w-full items-center gap-1 rounded-full bg-[#33241C]/88 border border-[#453227] p-1 overflow-x-auto scrollbar-hide"
          >
            {LAB_MODULES.map((tab) => {
              const isActive = tab.id === activeId;
              const isGhost = !isActive && hoveredId === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectModule(tab.id)}
                  onMouseEnter={() => setHoveredId(tab.id)}
                  onFocus={() => setHoveredId(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative isolate shrink-0 inline-flex items-center gap-2 min-h-[42px] px-4 py-1.5 rounded-full font-mono text-[10.5px] sm:text-[11px] tracking-[0.13em] uppercase transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#211814] font-medium'
                      : 'text-[#EAE0D0]/78 hover:text-[#DFC8A6]'
                  }`}
                >
                  {isGhost && (
                    <motion.span
                      layoutId="studio-lab-hover-bubble"
                      aria-hidden="true"
                      transition={prefersReducedMotion ? { duration: 0 } : BUBBLE_SPRING}
                      className="pointer-events-none absolute inset-0 z-0 rounded-full bg-[#DFC8A6]/12 border border-[#DFC8A6]/18"
                    />
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="studio-lab-tab"
                      aria-hidden="true"
                      transition={prefersReducedMotion ? { duration: 0 } : BUBBLE_SPRING}
                      className="pointer-events-none absolute inset-0 z-0 rounded-full bg-[#DFC8A6]"
                    />
                  )}
                  <span className="relative z-10 tabular-nums opacity-75">{tab.code}</span>
                  <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      <SectionSeam
        variant="horizon-rule"
        fromColor="#241914"
        toColor="#302119"
        tone="dark"
      />

      {/* Main Interactive Stage (Mounts ONLY Active Lazy Module) */}
      <section className="relative bg-[#302119] text-[#FAF6F0] pt-6 sm:pt-10 pb-24 xl:pb-14 px-4 sm:px-7 md:px-10 lg:px-12 min-h-[64vh] overflow-hidden">
        <CalmBackdrop variant="drafting-nodes" tone="dark" opacity={0.45} />
        <div className="relative z-10 max-w-[1280px] mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-sans text-xs sm:text-sm text-[#EAE0D0]/84 leading-relaxed max-w-3xl">
              {activeModule.hint}
            </p>
            <span className="sm:hidden font-mono text-[10px] tracking-[0.18em] text-[#DFC8A6] tabular-nums">
              {activeModule.code} / 05
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeId}
              {...specularProps}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_LUXURY }}
              className="surface-atelier-bevel specular-card rounded-2xl p-4 sm:p-6 md:p-8"
            >
              <Suspense
                fallback={
                  <div className="min-h-[380px] flex items-center justify-center font-mono text-[11px] tracking-[0.2em] uppercase text-[#DFC8A6]/75">
                    MEMUAT ALAT {activeModule.code} · STUDIO LAB
                  </div>
                }
              >
                {activeId === 'qa-inspector' && <QaLayoutInspectorExhibit />}
                {activeId === 'media-compare' && <MediaCompareSliderExhibit />}
                {activeId === 'motion-physics' && <MotionPhysicsExhibit />}
                {activeId === 'wcag-contrast' && <WcagContrastExhibit />}
                {activeId === 'card3d' && <AtelierCard3DExhibit />}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <NextChapterStrip
        to="/games"
        chapterCode="07 · GAMES"
        label="Atelier Game Lounge"
        subtitle="Lima permainan ringan langsung di browser: Chess, Quadra, Rally, 2048, dan Circuit."
      />
    </div>
  );
};
