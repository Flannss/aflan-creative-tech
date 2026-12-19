import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AtelierCard3DExhibit } from '@/components/lab/AtelierCard3DExhibit';
import { MediaCompareSliderExhibit } from '@/components/lab/MediaCompareSliderExhibit';
import { QaLayoutInspectorExhibit } from '@/components/lab/QaLayoutInspectorExhibit';
import { NextChapterStrip } from '@/components/layout/NextChapterStrip';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';
import { EASE_LUXURY } from '@/utils/motion';

type LabModuleId = 'qa-inspector' | 'media-compare' | 'card3d';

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
    id: 'card3d',
    code: '03',
    label: '3D Identity Pass',
    hint: 'Miringkan kartu identitas 3D untuk menguji pantulan cahaya specular, ganti material, lalu balik untuk akses cepat kontak.',
  },
] as const;

/**
 * STUDIO LAB (`/lab`) — Interactive Frontend & QA Proof:
 * Three purposeful, immediately understandable modules proving real QA workflow,
 * media comparison engineering, and 3D UI interaction craft.
 */
export const CreativeLabPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<LabModuleId>('qa-inspector');

  const activeModule =
    LAB_MODULES.find((item) => item.id === activeId) ?? LAB_MODULES[0];

  return (
    <div className="w-full overflow-x-clip">
      {/* Compact Studio Lab Header + Single-Row Tab Bar Slide */}
      <section className="relative bg-[#211814] text-[#F6F1E9] pt-28 sm:pt-32 md:pt-36 pb-8 sm:pb-10 px-5 sm:px-7 md:px-10 lg:px-12 border-b border-[#453227] overflow-hidden">
        <CalmBackdrop variant="drafting-calm" tone="dark" />
        <div className="relative z-10 max-w-[1440px] mx-auto space-y-6">
          <Reveal variant="up">
            <span className="font-mono text-[10px] sm:text-xs tracking-[0.2em] uppercase text-[#DFC8A6]">
              STUDIO LAB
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
                    Studio <span className="italic text-[#DFC8A6]">Lab</span>
                  </>,
                ]}
              />
            </div>
            <Reveal variant="up" delay={0.08} className="lg:col-span-5">
              <p className="font-sans text-sm sm:text-base text-[#EAE0D0]/84 leading-[1.7]">
                Coba langsung cara saya menguji layout, membandingkan kualitas media, dan merancang interaksi antarmuka.
              </p>
            </Reveal>
          </div>

          <nav
            aria-label="Pilih modul Studio Lab"
            className="pt-1 inline-flex max-w-full items-center gap-1 rounded-full bg-[#33241C]/85 border border-[#453227] p-1 overflow-x-auto scrollbar-hide"
          >
            {LAB_MODULES.map((tab) => {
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
                      layoutId="studio-lab-tab"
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

      {/* Main Interactive Stage */}
      <section className="relative bg-[#2A1F1A] text-[#F6F1E9] py-8 sm:py-12 md:py-14 px-5 sm:px-7 md:px-10 lg:px-12 min-h-[64vh] overflow-hidden">
        <CalmBackdrop variant="drafting-calm" tone="dark" className="opacity-55" />
        <div className="relative z-10 max-w-[1280px] mx-auto space-y-5">
          <p className="font-sans text-xs sm:text-sm text-[#EAE0D0]/82 leading-relaxed">
            {activeModule.hint}
          </p>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeId}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_LUXURY }}
              className="rounded-2xl bg-[#33241C] border border-[#453227] p-5 sm:p-7 md:p-8 shadow-[0_24px_60px_rgba(10,6,4,0.36)]"
            >
              {activeId === 'qa-inspector' && <QaLayoutInspectorExhibit />}
              {activeId === 'media-compare' && <MediaCompareSliderExhibit />}
              {activeId === 'card3d' && <AtelierCard3DExhibit />}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <NextChapterStrip
        to="/games"
        chapterCode="07 · GAMES"
        label="Atelier Arcade"
        subtitle="Tiga game interaktif dengan AI, Lokal 2P, dan Online 1v1."
      />
    </div>
  );
};
