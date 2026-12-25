import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  Contrast,
  ImageDown,
  RotateCcw,
  ScanEye,
  Type,
} from 'lucide-react';
import { NextChapterStrip } from '@/components/layout/NextChapterStrip';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { SectionSeam } from '@/components/motion/SectionSeam';
import { TextReveal } from '@/components/motion/TextReveal';
import { useSpecularBorder } from '@/hooks/useSpecularBorder';
import { EASE_LUXURY } from '@/utils/motion';

// Lazy-load each of the 5 high-utility Studio Lab tools independently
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
const WcagContrastExhibit = lazy(() =>
  import('@/components/lab/WcagContrastExhibit').then((m) => ({
    default: m.WcagContrastExhibit,
  })),
);
const MotionPhysicsExhibit = lazy(() =>
  import('@/components/lab/MotionPhysicsExhibit').then((m) => ({
    default: m.MotionPhysicsExhibit,
  })),
);
const FluidTypographyExhibit = lazy(() =>
  import('@/components/lab/FluidTypographyExhibit').then((m) => ({
    default: m.FluidTypographyExhibit,
  })),
);

type LabModuleId =
  | 'qa-inspector'
  | 'media-compare'
  | 'wcag-contrast'
  | 'motion-physics'
  | 'fluid-type';

interface LabModuleTab {
  id: LabModuleId;
  code: string;
  label: string;
  purpose: string;
  hint: string;
  icon: React.FC<{ className?: string }>;
}

const LAB_MODULES: readonly LabModuleTab[] = [
  {
    id: 'qa-inspector',
    code: '01',
    label: 'QA X-Ray Inspector',
    purpose: 'Cek overflow, kontras & tap target',
    hint: 'Gerakkan lensa X-Ray di atas kartu lembaga, lalu centang perbaikan 3 temuan layout untuk melihat skor audit QA naik langsung.',
    icon: ScanEye,
  },
  {
    id: 'media-compare',
    code: '02',
    label: 'Kompresor Gambar',
    purpose: 'Optimasi WebP, JPEG, PNG & resize',
    hint: 'Tarik atau unggah gambar, pilih format (WebP/JPEG/PNG) serta batas lebar, bandingkan Before/After, lalu unduh lokal di browser.',
    icon: ImageDown,
  },
  {
    id: 'wcag-contrast',
    code: '03',
    label: 'Audit Kontras WCAG',
    purpose: 'Hitung rasio & Auto-Fix AA / AAA',
    hint: 'Uji kombinasi warna teks dan latar terhadap standar WCAG 2.1, jalankan Auto-Fix 1 klik ke AA/AAA, lalu salin variabel CSS-nya.',
    icon: Contrast,
  },
  {
    id: 'motion-physics',
    code: '04',
    label: 'Studio Kurva & Spring',
    purpose: 'Bandingkan Linear vs Ease vs Spring',
    hint: 'Lihat perbedaan Linear, Ease-Out, dan Custom Spring secara bersamaan pada Pill, Card, dan Modal, lalu salin kode Framer atau CSS.',
    icon: Activity,
  },
  {
    id: 'fluid-type',
    code: '05',
    label: 'Kalkulator Fluid Clamp',
    purpose: 'Hitung skala CSS clamp() & Tailwind',
    hint: 'Atur ukuran huruf minimum–maksimum, geser simulator layar 375px–1440px, lalu salin sintaks CSS clamp() atau kelas Tailwind siap pakai.',
    icon: Type,
  },
] as const;

const BUBBLE_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 34,
  mass: 0.8,
};

function isValidLabModule(value: string | null): value is LabModuleId {
  return LAB_MODULES.some((m) => m.id === value);
}

/**
 * STUDIO LAB (`/lab`) — 5 High-Utility Client-Side Frontend, UI/UX & QA Workbench Tools:
 * Every module is independently lazy-loaded and produces real, copyable or downloadable output.
 */
export const CreativeLabPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const specularProps = useSpecularBorder();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTool = searchParams.get('tool');

  const [activeId, setActiveId] = useState<LabModuleId>(() =>
    isValidLabModule(queryTool) ? queryTool : 'qa-inspector',
  );
  const [resetNonce, setResetNonce] = useState<number>(0);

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

  const activeModule =
    LAB_MODULES.find((item) => item.id === activeId) ?? LAB_MODULES[0];

  return (
    <div className="w-full overflow-x-clip">
      {/* Studio Lab Header + 5 Clear Purpose Selector Cards */}
      <section
        data-cursor-tone="dark"
        className="relative bg-[#241914] text-[#FAF6F0] pt-24 sm:pt-28 lg:pt-30 pb-10 sm:pb-12 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
      >
        <CalmBackdrop variant="drafting-nodes" tone="dark" />
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto space-y-6">
          <div className="flex items-center justify-between gap-4">
            <Reveal variant="up">
              <span className="font-mono text-[10px] sm:text-xs tracking-[0.2em] uppercase text-[#E5D0AE]">
                COBA LANGSUNG · 5 ALAT HARIAN
              </span>
            </Reveal>

            <div className="hidden sm:flex items-center gap-3">
              <span className="font-mono text-[10.5px] tracking-[0.18em] text-[#E5D0AE]/85 tabular-nums">
                {activeModule.code} / 05
              </span>
              <div aria-hidden="true" className="flex items-center gap-1.5">
                {LAB_MODULES.map((mod) => (
                  <motion.span
                    key={`worm-${mod.id}`}
                    layout
                    transition={prefersReducedMotion ? { duration: 0 } : BUBBLE_SPRING}
                    className={`block h-1.5 rounded-full transition-colors ${
                      mod.id === activeId ? 'w-7 bg-[#E5D0AE]' : 'w-1.5 bg-[#E5D0AE]/26'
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
                className="font-serif text-3xl sm:text-4xl md:text-5xl font-light tracking-tight leading-[1.08] text-[#FAF6F0]"
                lines={[
                  <>
                    Studio <span className="italic text-metallic-champagne">Lab</span>
                  </>,
                ]}
              />
            </div>
            <Reveal variant="up" delay={0.08} className="lg:col-span-5">
              <p className="font-sans text-sm sm:text-base text-[#EFE6D8]/84 prose-editorial">
                Lima alat nyata untuk kerja Frontend, UI/UX, dan QA langsung di browser — bisa dipakai harian, diuji, lalu disalin atau diunduh hasilnya.
              </p>
            </Reveal>
          </div>

          {/* Desktop 5-Card Workbench Selector (Icon + Title + Practical 1-Line Purpose) */}
          <nav
            aria-label="Pilih alat Studio Lab"
            className="hidden lg:grid grid-cols-5 gap-2.5 pt-1"
          >
            {LAB_MODULES.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  {...specularProps}
                  onClick={() => handleSelectModule(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative isolate text-left rounded-xl px-3.5 py-3.5 cursor-pointer transition-colors ${
                    isActive
                      ? 'border border-[#E5D0AE] text-[#241914]'
                      : 'surface-dossier-folio specular-card text-[#EFE6D8]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="studio-lab-card-pill"
                      aria-hidden="true"
                      transition={prefersReducedMotion ? { duration: 0 } : BUBBLE_SPRING}
                      className="pointer-events-none absolute inset-0 z-0 rounded-xl bg-[#E5D0AE]"
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between gap-2 mb-2">
                    <Icon
                      className={`size-4 shrink-0 ${
                        isActive ? 'text-[#241914]' : 'text-[#E5D0AE]'
                      }`}
                    />
                    <span
                      className={`font-mono text-[9.5px] tracking-[0.16em] uppercase tabular-nums ${
                        isActive ? 'text-[#241914]/75 font-medium' : 'text-[#C4AB90]'
                      }`}
                    >
                      {tab.code}
                    </span>
                  </div>
                  <span className="relative z-10 block font-serif text-[15.5px] leading-snug font-medium truncate">
                    {tab.label}
                  </span>
                  <span
                    className={`relative z-10 block font-sans text-[11px] leading-snug mt-1 line-clamp-1 ${
                      isActive ? 'text-[#302119]/85' : 'text-[#C4AB90]/85'
                    }`}
                  >
                    {tab.purpose}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Mobile & Tablet Clean Horizontal Chip Scroller */}
          <nav
            aria-label="Pilih alat Studio Lab"
            className="lg:hidden flex items-center gap-2 overflow-x-auto scrollbar-hide pb-0.5 pt-1"
          >
            {LAB_MODULES.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectModule(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`shrink-0 inline-flex items-center gap-2 min-h-[42px] px-3.5 py-1.5 rounded-full border font-mono text-[10.5px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#E5D0AE] text-[#241914] border-[#E5D0AE] font-medium'
                      : 'bg-[#302119]/85 text-[#EFE6D8]/85 border-[#4B3529] hover:border-[#E5D0AE]/45'
                  }`}
                >
                  <Icon className="size-3.5 shrink-0" />
                  <span className="whitespace-nowrap">{tab.label}</span>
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

      {/* Spacious Active Workbench Stage */}
      <section
        data-cursor-tone="dark"
        className="relative bg-[#302119] text-[#FAF6F0] pt-8 sm:pt-12 pb-[calc(6rem+env(safe-area-inset-bottom))] xl:pb-16 px-5 sm:px-8 lg:px-10 2xl:px-12 min-h-[64svh] overflow-hidden"
      >
        <CalmBackdrop variant="drafting-nodes" tone="dark" opacity={0.42} />
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto space-y-5">
          {/* Active Tool Context Bar + Reset Action */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 max-w-3xl">
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE] tabular-nums">
                ALAT {activeModule.code} · {activeModule.label}
              </p>
              <p className="font-sans text-xs sm:text-sm text-[#EFE6D8]/84 leading-relaxed">
                {activeModule.hint}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setResetNonce((n) => n + 1)}
              className="btn-atelier-ghost shrink-0 inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#E5D0AE]/30 bg-[#241914]/80 text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              <span>Reset Alat</span>
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeId}-${resetNonce}`}
              {...specularProps}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_LUXURY }}
              className="surface-atelier-bevel specular-card rounded-2xl p-4 sm:p-6 md:p-8"
            >
              <Suspense
                fallback={
                  <div className="min-h-[380px] flex items-center justify-center font-mono text-[11px] tracking-[0.2em] uppercase text-[#E5D0AE]/75">
                    MEMUAT ALAT {activeModule.code} · STUDIO LAB
                  </div>
                }
              >
                {activeId === 'qa-inspector' && <QaLayoutInspectorExhibit />}
                {activeId === 'media-compare' && <MediaCompareSliderExhibit />}
                {activeId === 'wcag-contrast' && <WcagContrastExhibit />}
                {activeId === 'motion-physics' && <MotionPhysicsExhibit />}
                {activeId === 'fluid-type' && <FluidTypographyExhibit />}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <NextChapterStrip
        to="/games"
        chapterCode="07 · GAMES"
        label="Atelier Game Lounge"
        subtitle="Lima permainan modern di browser: Chess, Chronos Drift, Velvet Rally, Lumina Prism, dan Tempo Pulse."
      />
    </div>
  );
};
