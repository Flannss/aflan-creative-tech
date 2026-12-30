import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, FileText } from 'lucide-react';
import { openCvModal } from '@/data/cv';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { ScrollScrubStage } from '@/components/motion/ScrollScrubStage';
import { EASE_LUXURY } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface PrimaryDoorway {
  index: string;
  label: string;
  routeNote: string;
  description: string;
  proofHighlight: string;
  to: string;
}

interface SecondaryLedgerItem {
  index: string;
  label: string;
  routeNote: string;
  description: string;
  to: string;
}

const PRIMARY_DOORWAYS: readonly PrimaryDoorway[] = [
  {
    index: '01',
    label: 'Karya & Studi Kasus',
    routeNote: '/projects',
    description:
      'Pilihan produk web, aplikasi mobile, studio tim, dan catatan jujur proses pembuatannya.',
    proofHighlight: 'ASIS Builder · Kompresor Media · Satu Ruang · SOMASII',
    to: '/projects',
  },
  {
    index: '02',
    label: 'Perjalanan & Tim',
    routeNote: '/journey',
    description:
      'Urutan kuliah Amikom TI24A, magang PT Puskomedia, Kaderisasi HMPSTI, hingga tim studio.',
    proofHighlight: 'PT Puskomedia · 3 Proker HMPSTI · 5 Peran Satu Ruang',
    to: '/journey',
  },
] as const;

const SECONDARY_LEDGERS: readonly SecondaryLedgerItem[] = [
  {
    index: '03',
    label: 'Keahlian & Arsip',
    routeNote: '/skills · /honors',
    description:
      'Alat harian yang dipakai langsung beserta sertifikat CCNA, magang, dan PDF jurnal JPMBA.',
    to: '/skills',
  },
  {
    index: '04',
    label: 'Creative Lab',
    routeNote: '/lab',
    description:
      'Ruang uji langsung transisi rute, kursor reticle, sistem warna, efek scroll, dan kanvas 120 FPS.',
    to: '/lab',
  },
  {
    index: '05',
    label: 'Selingan Games',
    routeNote: '/games',
    description:
      'Lima mini-game browser ringan sebagai latihan logika interaksi dan kanvas 2D.',
    to: '/games',
  },
] as const;

/**
 * Mid-Home Asymmetric 2-Tier Editorial Bento ("Tentang Web Ini & Apa Saja di Dalamnya"):
 * - Breaks uniform 5-box monotony into 2 spacious primary recruiter doorways above a sleek
 *   3-column hairline ledger strip, preserving the hand-drawn SVG ink underline on the heading.
 */
export const PinnedCapabilitiesTrack: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="home-orientation"
      data-cursor-tone="light"
      aria-label="Pengantar isi website AFLAN DOSSIER"
      className="relative bg-[#FAF6F0] text-[#241914] py-16 sm:py-20 lg:py-24 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-x-clip"
    >
      <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto space-y-10 sm:space-y-12">
        {/* Tight Editorial Header */}
        <div className="space-y-5">
          <Reveal variant="up" className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#7A5C3E] font-medium">
              TENTANG WEB INI · PENGANTAR SINGKAT
            </span>
            <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#8A6D4B] tabular-nums">
              05 AREA UTAMA
            </span>
          </Reveal>
          <HairlineRule tone="espresso" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 pt-2 items-end">
            <ScrollScrubStage mode="headline-spread" className="lg:col-span-6">
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-light leading-[1.14] tracking-tight text-[#241914]">
                Ruang catatan untuk karya, proses belajar, dan{' '}
                <span className="relative inline-block italic text-metallic-bronze pb-1">
                  <span>eksperimen web.</span>
                  {/* Delicate Hand-Drawn SVG Ink-Pen Underline (`pathLength: 0 -> 1`) */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 240 14"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute left-0 right-0 -bottom-0.5 w-full h-3 overflow-visible"
                  >
                    <motion.path
                      d="M 2 9.5 Q 68 3.2, 134 7.8 T 238 5.2"
                      stroke="#C29868"
                      strokeWidth="1.65"
                      strokeLinecap="round"
                      initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                      whileInView={{ pathLength: 1, opacity: 0.9 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: 0.72, delay: 0.14, ease: EASE_LUXURY }}
                    />
                  </svg>
                </span>
              </h2>
            </ScrollScrubStage>

            <Reveal variant="up" delay={0.08} className="lg:col-span-6 space-y-4">
              <p className="font-sans text-[15px] sm:text-base text-[#302119]/86 leading-[1.7] max-w-[58ch]">
                Website ini dibuat untuk merangkum proyek nyata, pengalaman magang, kerja
                tim, sampai eksperimen kecil antarmuka di satu tempat yang terbuka dan mudah
                dibaca. Siapa pun yang berkunjung bisa langsung melihat proses dan hasilnya
                tanpa perlu menebak-nebak.
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
                <Link
                  to="/about"
                  data-cursor-label="Lihat"
                  onMouseEnter={() => prefetchRoute('/about')}
                  onFocus={() => prefetchRoute('/about')}
                  onTouchStart={() => prefetchRoute('/about')}
                  className="group inline-flex items-center gap-1.5 min-h-[44px] font-mono text-[11px] tracking-[0.16em] uppercase font-medium text-[#241914] hover:text-[#7A5C3E] transition-colors"
                >
                  <span className="border-b border-[#7A5C3E]/55 pb-0.5 group-hover:border-[#241914] transition-colors">
                    Kenal Lebih Dekat
                  </span>
                  <ArrowRight
                    className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>

                <button
                  type="button"
                  onClick={openCvModal}
                  data-cursor-label="CV"
                  className="inline-flex items-center gap-1.5 min-h-[44px] font-mono text-[11px] tracking-[0.16em] uppercase text-[#7A5C3E] hover:text-[#241914] transition-colors cursor-pointer"
                >
                  <FileText className="size-3.5" aria-hidden="true" />
                  <span>Lihat CV PDF</span>
                </button>

                <Link
                  to="/achievements"
                  data-cursor-label="Arsip"
                  onMouseEnter={() => prefetchRoute('/achievements')}
                  onFocus={() => prefetchRoute('/achievements')}
                  onTouchStart={() => prefetchRoute('/achievements')}
                  className="inline-flex items-center gap-1 min-h-[44px] font-mono text-[11px] tracking-[0.16em] uppercase text-[#7A5C3E] hover:text-[#241914] transition-colors"
                >
                  <span>Arsip Sertifikat</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Varied 2-Tier Asymmetric Editorial Bento ("Apa Saja yang Ada di Sini?") */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#7A5C3E]">
              APA SAJA YANG ADA DI SINI?
            </p>
            <span className="hidden sm:inline font-mono text-[10px] tracking-[0.14em] uppercase text-[#8A6D4B]">
              2 PINTU UTAMA · 3 RUANG EKSPLORASI
            </span>
          </div>

          <ScrollScrubStage mode="tilt-flatten">
            <div className="space-y-5">
              {/* TOP TIER: 2 Spacious Primary Recruiter Doorways (`01` & `02`) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                {PRIMARY_DOORWAYS.map((item, idx) => (
                  <Reveal key={item.index} variant="up" delay={idx * 0.06} className="flex">
                    <Link
                      to={item.to}
                      data-cursor-label="Buka ↗"
                      onMouseEnter={() => prefetchRoute(item.to)}
                      onFocus={() => prefetchRoute(item.to)}
                      onTouchStart={() => prefetchRoute(item.to)}
                      className="group flex-1 rounded-2xl border border-[#7A5C3E]/24 bg-[#EFE6D8]/55 hover:bg-[#EFE6D8] hover:border-[#7A5C3E]/50 p-6 sm:p-8 flex flex-col justify-between gap-6 transition-[background-color,border-color] duration-250 min-w-0"
                    >
                      <div className="space-y-3.5 min-w-0 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:-translate-y-0.5 motion-reduce:transform-none">
                        <div className="flex items-center justify-between gap-3 font-mono text-[10.5px] tracking-[0.18em] uppercase text-[#7A5C3E] tabular-nums">
                          <span>{item.index} · PINTU UTAMA</span>
                          <span className="text-[#8A6D4B]">{item.routeNote}</span>
                        </div>

                        <h3 className="font-serif text-2xl sm:text-[1.85rem] font-light text-[#241914] leading-[1.15]">
                          {item.label}
                        </h3>

                        <p className="font-sans text-sm sm:text-[15px] text-[#302119]/82 leading-[1.68] max-w-[48ch]">
                          {item.description}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[#7A5C3E]/18 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <span className="font-mono text-[10px] tracking-[0.13em] uppercase text-[#7A5C3E] truncate">
                          {item.proofHighlight}
                        </span>
                        <span className="shrink-0 inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.16em] uppercase font-medium text-[#241914]">
                          <span>Jelajahi</span>
                          <ArrowUpRight
                            className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>

              {/* BOTTOM TIER: 3 Sleek Hairline Ledger Strips (`03`, `04`, `05`) */}
              <div className="grid grid-cols-1 md:grid-cols-3 border-y border-[#7A5C3E]/24 divide-y md:divide-y-0 md:divide-x divide-[#7A5C3E]/18">
                {SECONDARY_LEDGERS.map((item) => (
                  <Link
                    key={item.index}
                    to={item.to}
                    data-cursor-label="Buka ↗"
                    onMouseEnter={() => prefetchRoute(item.to)}
                    onFocus={() => prefetchRoute(item.to)}
                    onTouchStart={() => prefetchRoute(item.to)}
                    className="group flex flex-col justify-between gap-4 py-5 md:py-6 md:px-6 first:md:pl-1 last:md:pr-1 hover:bg-[#EFE6D8]/50 transition-colors duration-200 min-w-0"
                  >
                    <div className="space-y-2.5 min-w-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:translate-x-0.5 motion-reduce:transform-none">
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-[#7A5C3E] tabular-nums">
                        <span>{item.index}</span>
                        <span className="text-[#8A6D4B] truncate">{item.routeNote}</span>
                      </div>

                      <h3 className="font-serif text-xl sm:text-[1.35rem] font-normal text-[#241914] leading-snug">
                        {item.label}
                      </h3>

                      <p className="font-sans text-[13.5px] text-[#302119]/80 leading-[1.6]">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 font-mono text-[10px] tracking-[0.16em] uppercase text-[#7A5C3E] group-hover:text-[#241914] transition-colors">
                      <span>Buka Halaman</span>
                      <ArrowRight
                        className="size-3.5 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </ScrollScrubStage>
        </div>
      </div>
    </section>
  );
};
