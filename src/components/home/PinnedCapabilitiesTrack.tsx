import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/motion/Reveal';
import { RollingNumber } from '@/components/motion/RollingNumber';
import { prefetchRoute } from '@/utils/routePrefetch';

/**
 * Sonu-Inspired Architectural Mixed-Contrast Bento Summary (`#EFE6D8`):
 * - Zero card-in-card nesting: 1px bronze hairline divisions framing contrasting Porcelain Ivory,
 *   Deep Roasted Chocolate, and Warm Almond surfaces.
 * - Presents 100% verified proof (ASIS Builder 1.950 QA / 769 lolos, current technical focus with
 *   blinking mono caret, Satu Ruang Creative 5-role studio, HMPSTI Kaderisasi behind-the-scenes,
 *   and CCNA Cisco + JPMBA 2026 credentials).
 * - Smooth GPU-only reveals active across Mobile, Tablet & Desktop with zero scroll-fighting parallax.
 */
export const PinnedCapabilitiesTrack: React.FC = () => {
  return (
    <section
      data-cursor-tone="light"
      aria-label="Ringkasan keahlian dan bukti kerja utama"
      className="relative bg-[#EFE6D8] text-[#241914] py-12 sm:py-16 lg:py-20 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-x-clip"
    >
      <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto space-y-8 sm:space-y-10">
        {/* Clean Editorial Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <Reveal variant="clip-up" className="space-y-1.5">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#654B39]">
              FOKUS &amp; BUKTI NYATA · RINGKASAN
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-light text-[#241914] leading-tight">
              Fokus <span className="italic text-metallic-bronze">Keahlian Utama</span>
            </h2>
          </Reveal>

          <Link
            to="/skills"
            data-cursor-label="Lihat"
            data-magnetic="true"
            onMouseEnter={() => prefetchRoute('/skills')}
            onFocus={() => prefetchRoute('/skills')}
            onTouchStart={() => prefetchRoute('/skills')}
            className="group self-start sm:self-auto inline-flex items-center gap-2 min-h-[44px] font-mono text-xs tracking-[0.18em] uppercase font-medium text-[#241914] hover:text-[#8A6D4B] transition-colors"
          >
            <span className="border-b border-[#8A6D4B]/65 pb-0.5 group-hover:border-[#241914] transition-colors">
              Lihat Semua Keahlian
            </span>
            <ArrowRight
              className="size-4 transition-transform duration-250 group-hover:translate-x-[3px]"
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* 1px Hairline Architectural Mixed-Contrast Bento Grid (Zero Card-in-Card Soup) */}
        <Reveal variant="scale-settle">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-px bg-[#8A6D4B]/24 border border-[#8A6D4B]/26 rounded-2xl overflow-hidden shadow-[0_14px_34px_-16px_rgba(36,25,20,0.14)]">
            {/* Tile 1 (7 cols, Porcelain Ivory): ASIS Builder QA Audit Ratio */}
            <article className="lg:col-span-7 bg-[#FAF6F0] text-[#241914] p-6 sm:p-8 flex flex-col justify-between gap-6 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-[#8A6D4B]">
                <span>01 · PT PUSKOMEDIA · ASIS BUILDER (NDA)</span>
                <span>MAGANG KAMPUS BERDAMPAK</span>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] leading-none font-light text-[#241914] tabular-nums">
                    <RollingNumber value="1.950" rollOnView />
                  </span>
                  <span className="font-serif italic text-xl sm:text-2xl text-[#654B39]">
                    komponen Builder diaudit
                  </span>
                </div>

                {/* Dual-Segment Calibrated QA Proportion Bar */}
                <div className="space-y-2 pt-1">
                  <div
                    role="img"
                    aria-label="Proporsi hasil audit QA: 769 lolos standar (39,4%) dan 1.181 catatan perbaikan"
                    className="h-2 w-full bg-[#EFE6D8] overflow-hidden flex rounded-full"
                  >
                    <span className="h-full w-[39.4%] bg-[#241914]" />
                    <span className="h-full w-[60.6%] bg-[#C29868]" />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.13em] uppercase tabular-nums">
                    <span className="inline-flex items-center gap-1.5 text-[#241914] font-medium">
                      <span aria-hidden="true" className="size-2 rounded-full bg-[#241914]" />
                      769 Lolos Standar (39,4%)
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#654B39]">
                      <span aria-hidden="true" className="size-2 rounded-full bg-[#C29868]" />
                      1.181 Catatan Bergambar
                    </span>
                  </div>
                </div>

                <p className="font-sans text-sm text-[#302119]/84 leading-[1.68] max-w-[58ch]">
                  Ikut menyusun alur penerapan templat tanpa ngoding, pengisian otomatis data akun lembaga, serta dokumentasi temuan visual untuk tim pengembang.
                </p>
              </div>

              <div className="pt-3 border-t border-[#8A6D4B]/16 flex flex-wrap items-center justify-between gap-3">
                <Link
                  to="/projects/asis-builder-page-generator"
                  data-cursor-label="Lihat ↗"
                  onMouseEnter={() => prefetchRoute('/projects/asis-builder-page-generator')}
                  className="group inline-flex items-center gap-1.5 min-h-[40px] font-mono text-[10.5px] tracking-[0.15em] uppercase font-medium text-[#241914] hover:text-[#654B39] transition-colors"
                >
                  <span className="border-b border-[#8A6D4B]/50 pb-0.5">
                    Buka Studi Kasus ASIS
                  </span>
                  <ArrowUpRight
                    className="size-3.5 transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
                <span className="font-mono text-[9.5px] tracking-[0.15em] uppercase text-[#8A6D4B]">
                  LARAVEL · TAILWIND · ALPINE.JS
                </span>
              </div>
            </article>

            {/* Tile 2 (5 cols, Deep Roasted Chocolate High Contrast): Fokus Saat Ini + Caret */}
            <article
              data-cursor-tone="dark"
              className="lg:col-span-5 bg-[#241914] text-[#FAF6F0] p-6 sm:p-8 flex flex-col justify-between gap-6 min-w-0"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE]">
                  02 · FOKUS SAAT INI
                </span>
                <Link
                  to="/projects"
                  data-cursor-label="Karya"
                  data-magnetic="true"
                  aria-label="Buka halaman daftar karya"
                  onMouseEnter={() => prefetchRoute('/projects')}
                  className="size-10 rounded-full border border-[#E5D0AE]/35 bg-[#302119]/80 text-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] flex items-center justify-center transition-colors shrink-0"
                >
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="space-y-3">
                <p className="font-serif text-2xl sm:text-[1.85rem] font-light leading-[1.24] text-[#FAF6F0]">
                  Merapikan antarmuka web, aplikasi Flutter, dan kualitas produk berbasis bukti
                  <span
                    aria-hidden="true"
                    className="aflan-mono-caret inline-block w-[7px] h-[0.92em] bg-[#E5D0AE] align-[-2px] ml-1.5"
                  />
                </p>
                <p className="font-sans text-xs sm:text-sm text-[#EFE6D8]/76 leading-relaxed">
                  Dari sistem web lokal (Kompresor Media), mobile kampus real-time (SOMASII), sampai eksperimen 60–120 FPS di Creative Lab.
                </p>
              </div>

              <div className="pt-3 border-t border-[#E5D0AE]/14 flex flex-wrap items-center justify-between gap-3 font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#C4AB90]">
                <span>REACT · TS · FLUTTER · QA</span>
                <Link
                  to="/lab"
                  data-cursor-label="Lab"
                  onMouseEnter={() => prefetchRoute('/lab')}
                  className="text-[#E5D0AE] hover:text-[#FAF6F0] transition-colors"
                >
                  Coba Creative Lab →
                </Link>
              </div>
            </article>

            {/* Tile 3 (5 cols, Warm Almond): Satu Ruang Creative */}
            <article className="lg:col-span-5 bg-[#EFE6D8] text-[#241914] p-6 sm:p-8 flex flex-col justify-between gap-5 min-w-0">
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-[#654B39]">
                <span>03 · STUDIO TIM</span>
                <span>5 PERAN NYATA</span>
              </div>

              <div className="space-y-2">
                <h3 className="font-serif text-2xl font-normal text-[#241914] leading-snug">
                  Satu Ruang Creative
                </h3>
                <p className="font-sans text-xs sm:text-sm text-[#302119]/84 leading-[1.68]">
                  Berperan sebagai <strong>Developer</strong> bersama PM, Business Analyst, Account Manager, dan Developer lain di Purwokerto—menggarap RuangHijau Nusantara (SR-001 · prototipe konsep) serta visual TECH4FEST 2026.
                </p>
              </div>

              <div className="pt-3 border-t border-[#8A6D4B]/18 flex flex-wrap items-center justify-between gap-3">
                <Link
                  to="/projects/satu-ruang-creative"
                  data-cursor-label="Buka ↗"
                  onMouseEnter={() => prefetchRoute('/projects/satu-ruang-creative')}
                  className="group inline-flex items-center gap-1.5 min-h-[40px] font-mono text-[10.5px] tracking-[0.15em] uppercase font-medium text-[#241914] hover:text-[#654B39] transition-colors"
                >
                  <span className="border-b border-[#8A6D4B]/50 pb-0.5">
                    Profil Studio &amp; Tim
                  </span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
                <span className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#8A6D4B]">
                  @SATURUANG.CREATIVE
                </span>
              </div>
            </article>

            {/* Tile 4 (7 cols, Porcelain Ivory): HMPSTI Behind-the-Scenes + CCNA & JPMBA */}
            <article className="lg:col-span-7 bg-[#FAF6F0] text-[#241914] p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-0 sm:divide-x sm:divide-[#8A6D4B]/18 min-w-0">
              <div className="sm:pr-6 flex flex-col justify-between gap-4 min-w-0">
                <div className="space-y-2">
                  <span className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#8A6D4B]">
                    04 · ORGANISASI · DI BALIK LAYAR
                  </span>
                  <h3 className="font-serif text-xl sm:text-2xl font-normal text-[#241914] leading-snug">
                    Kaderisasi HMPSTI
                  </h3>
                  <p className="font-sans text-xs sm:text-[13.5px] text-[#302119]/82 leading-[1.68]">
                    Mengoordinasi 8 anggota aktif dari balik layar (struktur tim, konsep dasar, tata tertib forum) untuk 3 proker resmi periode 2026/2027.
                  </p>
                </div>
                <Link
                  to="/journey"
                  data-cursor-label="Jejak"
                  onMouseEnter={() => prefetchRoute('/journey')}
                  className="inline-flex items-center gap-1.5 min-h-[38px] font-mono text-[10px] tracking-[0.15em] uppercase font-medium text-[#241914] hover:text-[#654B39] transition-colors"
                >
                  <span className="border-b border-[#8A6D4B]/45 pb-0.5">
                    Lihat 3 Proker &amp; Arsip
                  </span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="pt-5 border-t border-[#8A6D4B]/16 sm:pt-0 sm:border-t-0 sm:pl-6 flex flex-col justify-between gap-4 min-w-0">
                <div className="space-y-2">
                  <span className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#8A6D4B]">
                    05 · KREDENSIAL &amp; PUBLIKASI
                  </span>
                  <h3 className="font-serif text-xl sm:text-2xl font-normal text-[#241914] leading-snug">
                    CCNA &amp; Jurnal JPMBA
                  </h3>
                  <p className="font-sans text-xs sm:text-[13.5px] text-[#302119]/82 leading-[1.68]">
                    Lulus CCNA: Introduction to Networks (Cisco, Juli 2026) serta publikasi artikel pelatihan Python di Jurnal JPMBA Vol. 3 No. 11 (Garuda, 2026).
                  </p>
                </div>
                <Link
                  to="/achievements"
                  data-cursor-label="Arsip"
                  onMouseEnter={() => prefetchRoute('/achievements')}
                  className="inline-flex items-center gap-1.5 min-h-[38px] font-mono text-[10px] tracking-[0.15em] uppercase font-medium text-[#241914] hover:text-[#654B39] transition-colors"
                >
                  <span className="border-b border-[#8A6D4B]/45 pb-0.5">
                    Buka Sertifikat PDF
                  </span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
