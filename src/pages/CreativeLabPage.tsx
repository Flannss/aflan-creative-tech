import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { AmbientBeatPadExhibit } from '@/components/lab/AmbientBeatPadExhibit';
import { AtelierCard3DExhibit } from '@/components/lab/AtelierCard3DExhibit';
import { KineticTypeExhibit } from '@/components/lab/KineticTypeExhibit';
import { SilkFlowFieldExhibit } from '@/components/lab/SilkFlowFieldExhibit';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';
import { EASE_LUXURY } from '@/utils/motion';

type ExhibitId = 'silk' | 'card3d' | 'type' | 'beatpad';

interface PlaygroundTab {
  id: ExhibitId;
  code: string;
  label: string;
  hint: string;
}

const PLAYGROUND_TABS: readonly PlaygroundTab[] = [
  {
    id: 'silk',
    code: '01',
    label: 'Silk Flow Field',
    hint: 'Kanvas 120 FPS interaktif: arahkan kursor atau sentuh untuk mengarahkan aliran emas, lalu simpan hasilnya sebagai PNG.',
  },
  {
    id: 'card3d',
    code: '02',
    label: '3D Identity Card',
    hint: 'Kartu identitas fisik ber-specular light: miringkan dengan kursor/sentuhan, ganti 3 material, dan klik untuk membalik.',
  },
  {
    id: 'type',
    code: '03',
    label: 'Kinetic Type',
    hint: 'Ketik kata pilihan Anda lalu uji 3 fisika huruf spring 120 FPS (Magnetik, Gelombang, dan Gravitasi Klik).',
  },
  {
    id: 'beatpad',
    code: '04',
    label: 'Ambient Beat Pad',
    hint: 'Sequencer pentatonik 4×4 berbasis Web Audio API (tanpa file audio eksternal) dengan loop 8-step dan kontrol BPM.',
  },
] as const;

/**
 * Interactive Creative Playground (`/lab`):
 * - Four tactile, memorable Creative-Technologist exhibits styled in the 10-tone Warm Brown system.
 * - Clean `Tab Bar Slide` (`layoutId`) switcher + concise 1-line interaction hint.
 */
export const CreativeLabPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<ExhibitId>('silk');

  const activeTab =
    PLAYGROUND_TABS.find((t) => t.id === activeId) ?? PLAYGROUND_TABS[0];

  return (
    <div className="w-full overflow-x-clip">
      {/* Compact Playground Header + Tab Bar Slide */}
      <section className="relative bg-[#211814] text-[#F6F1E9] pt-28 sm:pt-32 md:pt-36 pb-8 sm:pb-10 px-5 sm:px-7 md:px-10 lg:px-12 border-b border-[#453227]">
        <div className="max-w-[1440px] mx-auto space-y-6">
          <Reveal variant="up" className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-xs tracking-[0.2em] uppercase text-[#DFC8A6]">
              <Sparkles className="size-3.5" aria-hidden="true" />
              CREATIVE PLAYGROUND · 04 INTERACTIVE EXHIBITS
            </span>
            <span className="font-mono text-[10px] sm:text-xs tracking-[0.18em] uppercase text-[#C2AA91]">
              CANVAS · 3D RIG · TYPE PHYSICS · WEB AUDIO
            </span>
          </Reveal>

          <HairlineRule tone="champagne" immediate />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end pt-1">
            <div className="lg:col-span-7">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl font-light tracking-tight leading-[1.08] text-[#F6F1E9]"
                lines={[
                  <>
                    Interactive <span className="italic text-[#DFC8A6]">Creative Lab</span>
                  </>,
                ]}
              />
            </div>
            <Reveal variant="up" delay={0.1} className="lg:col-span-5">
              <p className="font-sans text-sm sm:text-base text-[#EAE0D0]/82 leading-[1.7]">
                Empat ruang eksperimen ringan 120 FPS untuk langsung dicoba—dari kanvas partikel emas, kartu 3D, fisika huruf, sampai synth pentatonik.
              </p>
            </Reveal>
          </div>

          <nav
            aria-label="Pilih eksperimen Creative Lab"
            className="pt-1 inline-flex max-w-full items-center gap-1 rounded-full bg-[#33241C]/80 border border-[#453227] p-1 overflow-x-auto scrollbar-hide"
          >
            {PLAYGROUND_TABS.map((tab) => {
              const isActive = tab.id === activeId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveId(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative isolate shrink-0 inline-flex items-center gap-2 min-h-[42px] px-4 py-1.5 rounded-full font-mono text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#211814] font-medium'
                      : 'text-[#EAE0D0]/78 hover:text-[#DFC8A6]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="lab-playground-tab"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-0 z-0 rounded-full bg-[#DFC8A6]"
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

      {/* Main Interactive Playground Stage */}
      <section className="relative bg-[#2A1F1A] text-[#F6F1E9] py-8 sm:py-12 md:py-14 px-5 sm:px-7 md:px-10 lg:px-12 min-h-[68vh]">
        <div className="max-w-[1280px] mx-auto space-y-6">
          <div className="rounded-xl border border-[#453227] bg-[#211814]/80 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <p className="font-sans text-xs sm:text-sm text-[#EAE0D0]/86 leading-relaxed">
              {activeTab.hint}
            </p>
            <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#DFC8A6] shrink-0 tabular-nums">
              EXHIBIT {activeTab.code} / 04
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeId}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE_LUXURY }}
              className="rounded-2xl bg-[#33241C] border border-[#453227] p-5 sm:p-7 md:p-8 shadow-[0_24px_60px_rgba(10,6,4,0.36)]"
            >
              {activeId === 'silk' && <SilkFlowFieldExhibit />}
              {activeId === 'card3d' && <AtelierCard3DExhibit />}
              {activeId === 'type' && <KineticTypeExhibit />}
              {activeId === 'beatpad' && <AmbientBeatPadExhibit />}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
};
