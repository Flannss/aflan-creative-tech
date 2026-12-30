import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Compass,
  MousePointerClick,
  Palette,
  RotateCcw,
  Sparkles,
  Waves,
} from 'lucide-react';
import { NextChapterStrip } from '@/components/layout/NextChapterStrip';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { RollingNumber } from '@/components/motion/RollingNumber';
import { SectionSeam } from '@/components/motion/SectionSeam';
import { TextReveal } from '@/components/motion/TextReveal';
import { useSpecularBorder } from '@/hooks/useSpecularBorder';
import { EASE_LUXURY } from '@/utils/motion';

// Independently lazy-loaded interactive "Under-the-Hood" architecture exhibits
const LabNavigationExhibit = lazy(() =>
  import('@/components/lab/LabNavigationExhibit').then((m) => ({
    default: m.LabNavigationExhibit,
  })),
);
const LabCursorSurfaceExhibit = lazy(() =>
  import('@/components/lab/LabCursorSurfaceExhibit').then((m) => ({
    default: m.LabCursorSurfaceExhibit,
  })),
);
const LabDesignSystemExhibit = lazy(() =>
  import('@/components/lab/LabDesignSystemExhibit').then((m) => ({
    default: m.LabDesignSystemExhibit,
  })),
);
const LabMotionScrollExhibit = lazy(() =>
  import('@/components/lab/LabMotionScrollExhibit').then((m) => ({
    default: m.LabMotionScrollExhibit,
  })),
);
const LabBackdropCanvasExhibit = lazy(() =>
  import('@/components/lab/LabBackdropCanvasExhibit').then((m) => ({
    default: m.LabBackdropCanvasExhibit,
  })),
);

type LabExhibitId = 'navigasi' | 'kursor' | 'material' | 'gerak' | 'kanvas';

interface LabExhibitTab {
  id: LabExhibitId;
  code: string;
  label: string;
  shortTitle: string;
  purpose: string;
  hint: string;
  icon: React.FC<{ className?: string }>;
}

const LAB_EXHIBITS: readonly LabExhibitTab[] = [
  {
    id: 'navigasi',
    code: '01',
    label: 'Sinema 5 Transisi Rute & Navbar',
    shortTitle: '5 Transisi & Nav',
    purpose: '4 transisi produksi + Coretan Tinta Champagne',
    hint: 'Putar langsung 4 transisi rute produksi (Sampul Logo, Klip Diagonal, Pengungkapan Klip, Tumpukan & Sapuan) ditambah bonus Coretan Tinta Champagne dengan arah Masuk/Kembali.',
    icon: Compass,
  },
  {
    id: 'kursor',
    code: '02',
    label: 'Reticle, Tarikan Magnetis & Fisika Kartu',
    shortTitle: 'Reticle & Fisika',
    purpose: 'Label dinamis, dx/dy magnetis, riak & anti-getar',
    hint: 'Uji polaritas Gelap ↔ Terang, arahkan kursor ke 4 zona label, pantau koordinat dx/dy tarikan magnetis secara langsung, dan bandingkan kartu anti-getar.',
    icon: MousePointerClick,
  },
  {
    id: 'material',
    code: '03',
    label: 'Palet, Tipografi, Spasi 8px & Material',
    shortTitle: 'Warna & Spasi 8px',
    purpose: 'Salin hex, panduan grid 8px & 4 lapisan CSS',
    hint: 'Salin warna Roasted Chocolate, aktifkan panduan grid spasi 8px pada trio huruf editorial, dan bandingkan 4 kelas permukaan tanpa blur berat.',
    icon: Palette,
  },
  {
    id: 'gerak',
    code: '04',
    label: 'Scrubber Efek Scroll 60–120 FPS & Odometer',
    shortTitle: 'Scroll Scrubber',
    purpose: 'Expanding Clip, 3D Tilt, Spread, Parallax & CSS',
    hint: 'Geser scrubber 0%–100% atau tekan Putar Otomatis untuk melihat 4 efek scroll kontinu frame demi frame, lalu mainkan odometer CSS RollingNumber.',
    icon: Sparkles,
  },
  {
    id: 'kanvas',
    code: '05',
    label: 'Kanvas Generatif Interaktif 120 FPS',
    shortTitle: 'Kanvas 120 FPS',
    purpose: '4 motif HTML5 2D, Hening/Dinamis & riak klik',
    hint: 'Ganti 4 motif arsitektur kanvas, ubah kepadatan Hening vs Dinamis, lalu gerakkan atau klik langsung di panggung untuk memicu tarikan dan riak Champagne.',
    icon: Waves,
  },
] as const;

const BUBBLE_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 34,
  mass: 0.8,
};

function isValidLabExhibit(value: string | null): value is LabExhibitId {
  return LAB_EXHIBITS.some((m) => m.id === value);
}

/**
 * CREATIVE LAB (`/lab`) — Interactive "Under-the-Hood" Architecture Showcase:
 * Visitors directly test the live navigation, cursor loupe, material system,
 * micro-animations, and 120 FPS HTML5 backdrop canvas powering AFLAN DOSSIER.
 */
export const CreativeLabPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const specularProps = useSpecularBorder();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTool = searchParams.get('tool');

  const [activeId, setActiveId] = useState<LabExhibitId>(() =>
    isValidLabExhibit(queryTool) ? queryTool : 'navigasi',
  );
  const [resetNonce, setResetNonce] = useState<number>(0);

  useEffect(() => {
    if (isValidLabExhibit(queryTool) && queryTool !== activeId) {
      setActiveId(queryTool);
    }
  }, [activeId, queryTool]);

  const handleSelectExhibit = (nextId: LabExhibitId) => {
    setActiveId(nextId);
    if (searchParams.get('tool')) {
      setSearchParams({ tool: nextId }, { replace: true });
    }
  };

  const activeExhibit =
    LAB_EXHIBITS.find((item) => item.id === activeId) ?? LAB_EXHIBITS[0];

  return (
    <div className="w-full overflow-x-clip">
      {/* Editorial Dark Hero + Visual 5-Exhibit Selector Strip */}
      <section
        data-cursor-tone="dark"
        className="relative bg-[#241914] text-[#FAF6F0] pt-24 sm:pt-28 lg:pt-30 pb-10 sm:pb-12 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
      >
        <CalmBackdrop variant="drafting-nodes" tone="dark" />
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto space-y-6">
          <div className="flex items-center justify-between gap-4">
            <Reveal variant="up" immediate>
              <span className="font-mono text-[10px] sm:text-xs tracking-[0.2em] uppercase text-[#E5D0AE]">
                CREATIVE LAB · DI BALIK LAYAR
              </span>
            </Reveal>

            <div className="hidden sm:flex items-center gap-3">
              <span className="font-mono text-[10.5px] tracking-[0.18em] text-[#E5D0AE]/85 tabular-nums inline-flex items-baseline gap-1">
                <RollingNumber value={activeExhibit.code} />
                <span>/ 05</span>
              </span>
              <div aria-hidden="true" className="flex items-center gap-1.5">
                {LAB_EXHIBITS.map((mod) => (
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
                    Creative <span className="italic text-metallic-champagne">Lab</span>
                  </>,
                ]}
              />
            </div>
            <Reveal variant="up" immediate delay={0.08} className="lg:col-span-5">
              <p className="font-sans text-sm sm:text-base text-[#EFE6D8]/84 prose-editorial">
                Ruang coba langsung untuk navigasi, kursor, sistem warna, mikro-interaksi, dan kanvas 120 FPS yang bekerja di situs ini.
              </p>
            </Reveal>
          </div>

          {/* Desktop 5-Exhibit Selector Strip */}
          <nav
            aria-label="Pilih panggung Creative Lab"
            className="hidden lg:grid grid-cols-5 gap-2.5 pt-1"
          >
            {LAB_EXHIBITS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  {...specularProps}
                  onClick={() => handleSelectExhibit(tab.id)}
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
                    {tab.shortTitle}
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

          {/* Mobile & Tablet Zero-Crop 2-Col Compact Selector Grid (All 5 Exhibits Visible) */}
          <nav
            aria-label="Pilih panggung Creative Lab"
            className="lg:hidden grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1"
          >
            {LAB_EXHIBITS.map((tab, idx) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeId;
              const isLastOdd = idx === LAB_EXHIBITS.length - 1;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectExhibit(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`${isLastOdd ? 'col-span-2 sm:col-span-1' : ''} inline-flex items-center gap-2 min-h-[46px] px-3.5 py-2 rounded-xl border text-left transition-colors cursor-pointer min-w-0 ${
                    isActive
                      ? 'bg-[#E5D0AE] text-[#241914] border-[#E5D0AE] font-medium'
                      : 'bg-[#302119]/85 text-[#EFE6D8]/88 border-[#4B3529] hover:border-[#E5D0AE]/45'
                  }`}
                >
                  <Icon className="size-3.5 shrink-0" />
                  <span className="font-mono text-[10px] tracking-[0.1em] uppercase truncate">
                    {tab.code} · {tab.shortTitle}
                  </span>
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

      {/* Active Visual Exhibit Stage */}
      <section
        data-cursor-tone="dark"
        className="relative bg-[#302119] text-[#FAF6F0] pt-8 sm:pt-12 pb-[calc(6rem+env(safe-area-inset-bottom))] xl:pb-16 px-5 sm:px-8 lg:px-10 2xl:px-12 min-h-[64svh] overflow-hidden"
      >
        <CalmBackdrop variant="drafting-nodes" tone="dark" opacity={0.42} />
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto space-y-5">
          {/* Active Exhibit Architectural Context Header + Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-1 border-b border-[#E5D0AE]/14">
            <div className="space-y-1 max-w-3xl min-w-0">
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] tracking-[0.18em] uppercase">
                <span className="text-[#E5D0AE] tabular-nums font-medium">
                  STUDIO {activeExhibit.code} / 05
                </span>
                <span aria-hidden="true" className="text-[#7A5C3E]">·</span>
                <span className="text-[#C29868]">AKTIF · INTERAKTIF</span>
                <span aria-hidden="true" className="text-[#7A5C3E]">·</span>
                <span className="text-[#EFE6D8]/85">{activeExhibit.label}</span>
              </div>
              <p className="font-sans text-xs sm:text-sm text-[#EFE6D8]/80 leading-relaxed">
                {activeExhibit.hint}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setResetNonce((n) => n + 1)}
              className="btn-atelier-ghost shrink-0 inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full border border-[#E5D0AE]/30 bg-[#241914]/80 text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              <span>Atur Ulang</span>
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeId}-${resetNonce}`}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_LUXURY }}
              className="rounded-2xl border border-[#E5D0AE]/18 bg-[#281C16] p-4 sm:p-6 md:p-7 shadow-[inset_0_1px_0_rgba(229,208,174,0.16),0_14px_32px_-14px_rgba(10,6,4,0.52)]"
            >
              <Suspense
                fallback={
                  <div className="min-h-[360px] flex items-center justify-center font-mono text-[11px] tracking-[0.2em] uppercase text-[#E5D0AE]/75">
                    MEMUAT EXHIBIT {activeExhibit.code} · CREATIVE LAB
                  </div>
                }
              >
                {activeId === 'navigasi' && <LabNavigationExhibit />}
                {activeId === 'kursor' && <LabCursorSurfaceExhibit />}
                {activeId === 'material' && <LabDesignSystemExhibit />}
                {activeId === 'gerak' && <LabMotionScrollExhibit />}
                {activeId === 'kanvas' && <LabBackdropCanvasExhibit />}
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
