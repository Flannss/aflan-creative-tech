import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, FileText } from 'lucide-react';
import { openCvModal } from '@/data/cv';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { prefetchRoute } from '@/utils/routePrefetch';

interface SiteGuideItem {
  index: string;
  label: string;
  routeHint: string;
  description: string;
  to: string;
  secondaryTo?: string;
  secondaryLabel?: string;
}

const SITE_GUIDE_ITEMS: readonly SiteGuideItem[] = [
  {
    index: '01',
    label: 'Karya & Studi Kasus',
    routeHint: '/projects',
    description:
      'Proyek web, aplikasi mobile, kolaborasi studio tim, dan catatan jujur soal proses pembuatannya.',
    to: '/projects',
  },
  {
    index: '02',
    label: 'Perjalanan & Tim',
    routeHint: '/journey',
    description:
      'Urutan kuliah di Amikom, magang di PT Puskomedia, kegiatan Kaderisasi HMPSTI, dan tim Satu Ruang Creative.',
    to: '/journey',
  },
  {
    index: '03',
    label: 'Keahlian & Arsip',
    routeHint: '/skills · /achievements',
    description:
      'Alat yang benar-benar dipakai sehari-hari beserta sertifikat CCNA, magang, organisasi, dan publikasi PDF asli.',
    to: '/skills',
    secondaryTo: '/achievements',
    secondaryLabel: 'Buka Arsip PDF',
  },
  {
    index: '04',
    label: 'Creative Lab',
    routeHint: '/lab',
    description:
      'Ruang bedah fitur, sistem warna, tipografi, kursor, dan animasi yang berjalan langsung di website ini.',
    to: '/lab',
  },
  {
    index: '05',
    label: 'Selingan Ringan',
    routeHint: '/games',
    description:
      'Lima mini-game browser buatan sendiri sebagai latihan logika interaksi, refleks, dan kanvas 2D ringan.',
    to: '/games',
  },
] as const;

/**
 * Mid-Home Editorial Orientation Band ("Tentang Web Ini & Apa Saja di Dalamnya"):
 * - Positioned directly after Home Hero & Marquee so visitors immediately understand
 *   why AFLAN DOSSIER exists and what 5 sections live inside—zero heavy cards or metric billboards.
 * - Clean 1px Warm Bronze hairlines on Porcelain Ivory (`#FAF6F0`), 4px/8px grid spacing,
 *   and subtle GPU hover feedback with stationary hitboxes (zero hover jitter).
 */
export const PinnedCapabilitiesTrack: React.FC = () => {
  const topRow = SITE_GUIDE_ITEMS.slice(0, 2);
  const bottomRow = SITE_GUIDE_ITEMS.slice(2);

  return (
    <section
      id="home-orientation"
      data-cursor-tone="light"
      aria-label="Pengantar isi website AFLAN DOSSIER"
      className="relative bg-[#FAF6F0] text-[#241914] py-16 sm:py-20 lg:py-24 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-x-clip"
    >
      <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto space-y-10 sm:space-y-12">
        {/* Top Asymmetric Rollwake-Inspired Split Introduction */}
        <div className="space-y-6">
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
            <Reveal variant="clip-up" className="lg:col-span-6">
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-light leading-[1.12] tracking-tight text-[#241914]">
                Ruang catatan untuk karya,{' '}
                <span className="italic text-metallic-bronze">
                  proses belajar, dan eksperimen web.
                </span>
              </h2>
            </Reveal>

            <Reveal variant="up" delay={0.08} className="lg:col-span-6 space-y-5">
              <p className="font-sans text-[15px] sm:text-base text-[#302119]/86 leading-[1.72] max-w-[60ch]">
                Situs ini saya susun bukan hanya untuk memajang hasil akhir, tapi sebagai
                tempat yang rapi untuk merangkum proyek nyata, cerita magang, kerja bareng
                tim, sampai eksperimen kecil di browser. Jadi siapa pun yang mampir—baik
                perekrut, calon klien, maupun teman satu bidang—bisa langsung melihat apa
                yang sedang saya kerjakan tanpa perlu menebak-nebak.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to="/about"
                  data-cursor-label="Lihat"
                  onMouseEnter={() => prefetchRoute('/about')}
                  onFocus={() => prefetchRoute('/about')}
                  onTouchStart={() => prefetchRoute('/about')}
                  className="group inline-flex items-center gap-2 min-h-[44px] font-mono text-xs tracking-[0.16em] uppercase font-medium text-[#241914] hover:text-[#7A5C3E] transition-colors"
                >
                  <span className="border-b border-[#7A5C3E]/55 pb-0.5 group-hover:border-[#241914] transition-colors">
                    Kenal Lebih Dekat
                  </span>
                  <ArrowRight
                    className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>

                <span aria-hidden="true" className="h-4 w-px bg-[#7A5C3E]/28" />

                <button
                  type="button"
                  onClick={openCvModal}
                  data-cursor-label="CV"
                  className="inline-flex items-center gap-1.5 min-h-[44px] font-mono text-xs tracking-[0.16em] uppercase text-[#7A5C3E] hover:text-[#241914] transition-colors cursor-pointer"
                >
                  <FileText className="size-3.5" aria-hidden="true" />
                  <span>Lihat CV (PDF)</span>
                </button>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Structured Interactive Site Map Strip ("Apa Saja yang Ada di Sini?") */}
        <Reveal variant="scale-settle" className="space-y-4">
          <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#7A5C3E]">
            APA SAJA YANG ADA DI SINI?
          </p>

          <div className="border-y border-[#7A5C3E]/24 divide-y divide-[#7A5C3E]/18">
            {/* Top Row: 2 Primary Destinations */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#7A5C3E]/18">
              {topRow.map((item) => (
                <Link
                  key={item.index}
                  to={item.to}
                  data-cursor-label="Buka ↗"
                  onMouseEnter={() => prefetchRoute(item.to)}
                  onFocus={() => prefetchRoute(item.to)}
                  onTouchStart={() => prefetchRoute(item.to)}
                  className="group relative flex flex-col justify-between gap-5 p-6 sm:p-8 hover:bg-[#EFE6D8]/65 transition-colors duration-200 min-w-0"
                >
                  <div className="flex items-center justify-between gap-3 font-mono text-[11px] tracking-[0.16em] uppercase">
                    <span className="text-[#7A5C3E] tabular-nums">
                      {item.index} · {item.routeHint}
                    </span>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-[#7A5C3E] group-hover:text-[#241914] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="space-y-2 min-w-0">
                    <h3 className="font-serif text-2xl sm:text-[1.65rem] font-normal text-[#241914] group-hover:text-[#302119] leading-snug">
                      {item.label}
                    </h3>
                    <p className="font-sans text-sm sm:text-[15px] text-[#302119]/80 leading-[1.65] max-w-[48ch]">
                      {item.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Bottom Row: 3 Exploration Destinations */}
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#7A5C3E]/18">
              {bottomRow.map((item) => (
                <div
                  key={item.index}
                  className="group relative flex flex-col justify-between gap-4 p-6 sm:p-7 hover:bg-[#EFE6D8]/65 transition-colors duration-200 min-w-0"
                >
                  <Link
                    to={item.to}
                    data-cursor-label="Buka ↗"
                    onMouseEnter={() => prefetchRoute(item.to)}
                    onFocus={() => prefetchRoute(item.to)}
                    onTouchStart={() => prefetchRoute(item.to)}
                    className="flex-1 flex flex-col justify-between gap-4 min-w-0"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] tracking-[0.15em] uppercase">
                      <span className="text-[#7A5C3E] tabular-nums truncate">
                        {item.index} · {item.routeHint}
                      </span>
                      <ArrowUpRight
                        className="size-4 shrink-0 text-[#7A5C3E] group-hover:text-[#241914] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="space-y-2 min-w-0">
                      <h3 className="font-serif text-xl sm:text-2xl font-normal text-[#241914] leading-snug">
                        {item.label}
                      </h3>
                      <p className="font-sans text-sm text-[#302119]/80 leading-[1.65]">
                        {item.description}
                      </p>
                    </div>
                  </Link>

                  {item.secondaryTo && item.secondaryLabel && (
                    <div className="pt-3 border-t border-[#7A5C3E]/16">
                      <Link
                        to={item.secondaryTo}
                        data-cursor-label="Arsip"
                        onMouseEnter={() => prefetchRoute(item.secondaryTo!)}
                        onFocus={() => prefetchRoute(item.secondaryTo!)}
                        onTouchStart={() => prefetchRoute(item.secondaryTo!)}
                        className="inline-flex items-center gap-1.5 min-h-[36px] font-mono text-[11px] tracking-[0.14em] uppercase text-[#7A5C3E] hover:text-[#241914] transition-colors"
                      >
                        <span className="border-b border-[#7A5C3E]/45 pb-0.5">
                          {item.secondaryLabel}
                        </span>
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
