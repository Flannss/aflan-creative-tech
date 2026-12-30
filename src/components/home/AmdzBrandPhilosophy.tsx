import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';
import { EASE_LUXURY } from '@/utils/motion';

type PrincipleKey = 'A' | 'M' | 'D' | 'Z';

interface WorkingPrinciple {
  key: PrincipleKey;
  code: string;
  title: string;
  tag: string;
  note: string;
}

const WORKING_PRINCIPLES: readonly WorkingPrinciple[] = [
  {
    key: 'A',
    code: '01',
    title: 'Rapi Sebelum Ramai',
    tag: 'STRUKTUR',
    note: 'Struktur komponen, jarak spasi, dan keterbacaan teks selalu dibereskan lebih dulu sebelum menambah efek gerak supaya halaman tetap tenang dan mudah dirawat.',
  },
  {
    key: 'M',
    code: '02',
    title: 'Diuji di Layar Nyata',
    tag: 'LAYAR NYATA',
    note: 'Selesai menulis kode bukan berarti tuntas—tampilan dicek ulang di desktop, tablet, hingga layar ponsel kecil agar tombol mepet atau teks terpotong cepat ketahuan.',
  },
  {
    key: 'D',
    code: '03',
    title: 'Kerja Bareng Tim',
    tag: 'KOLABORASI',
    note: 'Dari magang di PT Puskomedia, studio Satu Ruang Creative, sampai Kaderisasi HMPSTI, catatan yang jelas dan saling menghargai peran membuat proses kerja lebih nyaman.',
  },
  {
    key: 'Z',
    code: '04',
    title: 'Terbuka untuk Diperbaiki',
    tag: 'ITERASI',
    note: 'Tidak ada halaman yang langsung sempurna di versi pertama. Masukan dari pengguna, dosen, atau rekan tim selalu jadi bahan untuk merapikan versi berikutnya.',
  },
] as const;

/**
 * Warm Human-Craft "Maker's Note / Cara Kerja" Section on Deep Roasted Chocolate:
 * - Replaces the mechanical schematic box with a calm editorial crest (`A · M · D · Z`),
 *   delicate hand-drawn SVG ink accent, and 4 borderless hairline-separated working principles.
 */
export const AmdzBrandPhilosophy: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [activeKey, setActiveKey] = useState<PrincipleKey>('A');

  return (
    <section
      data-cursor-tone="dark"
      aria-label="Catatan Pembuat dan Cara Kerja AMDZ"
      className="cv-section relative bg-[#241914] text-[#FAF6F0] py-14 sm:py-18 lg:py-22 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-x-clip"
    >
      <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto space-y-10 lg:space-y-12">
        <HairlineRule tone="champagne" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* LEFT: Editorial Typographic Crest + Hand-Drawn Ink Accent + Honest Maker's Note */}
          <Reveal variant="up" className="lg:col-span-5 space-y-6 lg:pr-4">
            <p className="font-mono text-[10.5px] tracking-[0.22em] uppercase text-[#C29868]">
              CATATAN PEMBUAT · CARA KERJA
            </p>

            {/* Clean Typographic Display Crest (`A · M · D · Z`) with Organic Ink Underline */}
            <div className="space-y-2.5">
              <div
                aria-label="Monogram A M D Z"
                className="flex items-baseline gap-2.5 sm:gap-3.5 font-serif text-4xl sm:text-5xl lg:text-[3.35rem] font-light leading-none tracking-[0.12em] select-none"
              >
                {WORKING_PRINCIPLES.map((item, idx) => {
                  const isActive = item.key === activeKey;
                  return (
                    <React.Fragment key={item.key}>
                      <button
                        type="button"
                        onClick={() => setActiveKey(item.key)}
                        aria-label={`Pilih prinsip ${item.code}: ${item.title}`}
                        className={`cursor-pointer transition-colors duration-250 focus-visible:outline-2 focus-visible:outline-[#E5D0AE] rounded-xs ${
                          isActive
                            ? 'italic text-[#E5D0AE]'
                            : 'text-[#FAF6F0]/45 hover:text-[#FAF6F0]/85'
                        }`}
                      >
                        {item.key}
                      </button>
                      {idx < WORKING_PRINCIPLES.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="text-xl sm:text-2xl text-[#C29868]/50 font-sans"
                        >
                          ·
                        </span>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Hand-Drawn SVG Ink Pen Swoosh Accent */}
              <svg
                viewBox="0 0 240 16"
                fill="none"
                aria-hidden="true"
                className="w-44 sm:w-52 h-4 overflow-visible"
              >
                <motion.path
                  d="M2 11.5 C 48 4.5, 118 2.8, 174 8.2 C 202 10.6, 224 9.5, 238 5.2"
                  stroke="#C29868"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.35 }}
                  whileInView={{ pathLength: 1, opacity: 0.9 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.85, ease: EASE_LUXURY }}
                />
                <motion.path
                  d="M26 14.2 C 74 10.5, 134 10.4, 186 12.6"
                  stroke="#E5D0AE"
                  strokeOpacity="0.45"
                  strokeWidth="0.9"
                  strokeLinecap="round"
                  initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                  whileInView={{ pathLength: 1, opacity: 0.55 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.72, delay: 0.22, ease: EASE_LUXURY }}
                />
              </svg>
            </div>

            <TextReveal
              as="h2"
              className="font-serif text-2xl sm:text-3xl lg:text-[2.15rem] font-light tracking-tight leading-[1.16] text-[#FAF6F0]"
              lines={[
                <>
                  Kebiasaan kecil di balik{' '}
                  <span className="italic text-[#E5D0AE]">setiap halaman.</span>
                </>,
              ]}
            />

            <p className="font-sans text-sm sm:text-[15px] text-[#EFE6D8]/80 leading-[1.72] max-w-[44ch]">
              Bukan rumus baku—hanya empat hal sederhana yang saya pegang saat menyusun
              antarmuka web dan mengeceknya ulang langsung di perangkat nyata.
            </p>

            <div className="pt-4 border-t border-[#E5D0AE]/14 flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.18em] uppercase text-[#B9A38A]">
              <span>Aflan Mu&apos;afa Dzulfiqar</span>
              <span className="text-[#C29868]">Purwokerto · Web &amp; QA</span>
            </div>
          </Reveal>

          {/* RIGHT: 4 Borderless Hairline-Separated Working Principles (Zero Box Clutter) */}
          <div className="lg:col-span-7">
            <div
              role="tablist"
              aria-label="Empat kebiasaan cara kerja Aflan"
              className="border-y border-[#E5D0AE]/18 divide-y divide-[#E5D0AE]/14"
            >
              {WORKING_PRINCIPLES.map((item) => {
                const isActive = item.key === activeKey;
                return (
                  <div key={item.key} className="group">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveKey(item.key)}
                      className="w-full min-h-[64px] py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E5D0AE]"
                    >
                      <div className="flex items-baseline gap-4 sm:gap-5 min-w-0">
                        <span
                          className={`font-mono text-[11px] tracking-[0.2em] tabular-nums shrink-0 transition-colors ${
                            isActive ? 'text-[#E5D0AE] font-medium' : 'text-[#C29868]/80'
                          }`}
                        >
                          {item.code}
                        </span>
                        <span
                          className={`font-serif text-xl sm:text-2xl lg:text-[1.65rem] font-light leading-snug transition-[color,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none ${
                            isActive
                              ? 'text-[#E5D0AE] italic translate-x-1'
                              : 'text-[#FAF6F0]/86 group-hover:text-[#FAF6F0] group-hover:translate-x-0.5'
                          }`}
                        >
                          {item.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className={`hidden sm:inline font-mono text-[9.5px] tracking-[0.18em] uppercase transition-colors ${
                            isActive ? 'text-[#E5D0AE]' : 'text-[#B9A38A]/70'
                          }`}
                        >
                          {item.tag}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`inline-flex items-center justify-center size-7 rounded-full border font-mono text-xs transition-colors ${
                            isActive
                              ? 'border-[#E5D0AE]/55 text-[#E5D0AE]'
                              : 'border-[#E5D0AE]/18 text-[#B9A38A] group-hover:border-[#E5D0AE]/40 group-hover:text-[#FAF6F0]'
                          }`}
                        >
                          {isActive ? '−' : '+'}
                        </span>
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          key={`note-${item.key}`}
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { height: 0, opacity: 0 }
                          }
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { height: 0, opacity: 0 }
                          }
                          transition={{
                            duration: prefersReducedMotion ? 0.1 : 0.28,
                            ease: EASE_LUXURY,
                          }}
                          className="overflow-hidden"
                        >
                          <div className="pb-5 pt-0.5 pl-8 sm:pl-10 pr-2 sm:pr-8 space-y-1.5">
                            <p className="font-sans text-sm sm:text-[15px] text-[#EFE6D8]/82 leading-[1.72] max-w-[58ch]">
                              {item.note}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
