import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeftRight, Command, Play, Search, Sparkles } from 'lucide-react';
import { EASE_LUXURY } from '@/utils/motion';

type DemoTransitionMode =
  | 'logo-cover'
  | 'diagonal-clip'
  | 'box-clip'
  | 'stack-sweep'
  | 'champagne-ink';

interface TransitionPreset {
  id: DemoTransitionMode;
  code: string;
  label: string;
  routes: string;
  tone: 'dark' | 'light';
  title: string;
  desc: string;
}

const TRANSITION_PRESETS: readonly TransitionPreset[] = [
  {
    id: 'logo-cover',
    code: '01',
    label: 'Sampul Logo',
    routes: '/ · /about',
    tone: 'dark',
    title: 'Sampul Monogram A',
    desc: 'Tirai Espresso menampilkan monogram A geometris + cincin Champagne sebelum tersingkap bersih.',
  },
  {
    id: 'diagonal-clip',
    code: '02',
    label: 'Klip Diagonal',
    routes: '/projects · /projects/:slug',
    tone: 'dark',
    title: 'Sapuan Poligon Diagonal',
    desc: 'Wipe clip-path polygon miring peka-arah yang menyingkap arsip karya dengan tepi cahaya Champagne.',
  },
  {
    id: 'box-clip',
    code: '03',
    label: 'Pengungkapan Klip',
    routes: '/lab · /games',
    tone: 'dark',
    title: 'Ekspansi Bingkai Pusat',
    desc: 'Bingkai arsitektural di tengah melebar mulus via clip-path inset untuk memasuki ruang interaktif.',
  },
  {
    id: 'stack-sweep',
    code: '04',
    label: 'Tumpukan & Sapuan',
    routes: '/journey · /skills · /honors · /contact',
    tone: 'light',
    title: 'Lembar Folio Bertumpuk',
    desc: 'Sapuan gradasi Espresso-Bronze halus sambil halaman baru naik tenang seperti membalik lembar arsip.',
  },
  {
    id: 'champagne-ink',
    code: '05',
    label: 'Coretan Tinta',
    routes: 'Bonus Eksperimen Lab',
    tone: 'light',
    title: 'Sapuan Tinta Champagne',
    desc: 'Bonus pratinjau khusus Lab: goresan kurva SVG Champagne organik menyapu panggung tanpa warna biru mencolok.',
  },
] as const;

const BUBBLE_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 34,
  mass: 0.8,
};

export const LabNavigationExhibit: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [scrollPercent, setScrollPercent] = useState<number>(48);
  const [sweepKey, setSweepKey] = useState<number>(0);
  const [sweepDir, setSweepDir] = useState<1 | -1>(1);

  const activePreset = TRANSITION_PRESETS[activeIdx] ?? TRANSITION_PRESETS[0];
  const isForward = sweepDir === 1;

  const triggerPreset = (nextIdx: number) => {
    setActiveIdx(nextIdx);
    setSweepKey((k) => k + 1);
  };

  const replayCurrent = () => {
    setSweepKey((k) => k + 1);
  };

  const openRealCommandPalette = () => {
    window.dispatchEvent(new CustomEvent('aflan-open-command-palette'));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* 5-Mode Live Page Transition Cinema + Miniature Constant 72px Navbar */}
        <div className="lg:col-span-8 rounded-2xl border border-[#E5D0AE]/20 bg-[#1B120E] overflow-hidden flex flex-col">
          <div className="bezel-window-bar">
            <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#E5D0AE] truncate">
              SINEMA 5 TRANSISI RUTE · {activePreset.label}
            </span>
            <span className="font-mono text-[9px] tracking-[0.14em] text-[#B9A38A] tabular-nums shrink-0">
              {isForward ? 'ARAH: MASUK →' : 'ARAH: ← KEMBALI'} · {scrollPercent}%
            </span>
          </div>

          {/* Miniature Always-Visible Constant Navbar + 1:1 Progress Hairline */}
          <div className="relative bg-[#241914] px-3 sm:px-4 py-2.5 border-b border-[#E5D0AE]/16">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-masthead text-sm tracking-[0.08em] text-[#FAF6F0]">
                AFLAN
              </span>

              <div
                role="tablist"
                aria-label="Pilih mode transisi rute"
                className="flex flex-wrap items-center gap-0.5 rounded-2xl sm:rounded-full bg-[#1B120E] border border-[#E5D0AE]/18 p-1"
              >
                {TRANSITION_PRESETS.map((preset, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => triggerPreset(idx)}
                      className={`relative isolate shrink-0 px-2.5 py-1 rounded-full font-mono text-[9px] sm:text-[9.5px] tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                        isActive ? 'text-[#241914] font-medium' : 'text-[#C4AB90] hover:text-[#FAF6F0]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="lab-cinema-bubble"
                          transition={prefersReducedMotion ? { duration: 0 } : BUBBLE_SPRING}
                          className="pointer-events-none absolute inset-0 z-0 rounded-full bg-[#E5D0AE]"
                        />
                      )}
                      <span className="relative z-10">{preset.label}</span>
                    </button>
                  );
                })}
              </div>

              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-full border border-[#E5D0AE]/22 font-mono text-[9px] text-[#E5D0AE]">
                <Search className="size-2.5" aria-hidden="true" />
                ⌘K
              </span>
            </div>

            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#E5D0AE]/10 overflow-hidden"
            >
              <span
                style={{ transform: `scaleX(${scrollPercent / 100})` }}
                className="block h-full w-full origin-left bg-linear-to-r from-[#8A6D4B] via-[#C29868] to-[#E5D0AE] transition-transform duration-150 will-change-transform"
              />
            </span>
          </div>

          {/* Framed Mini Cinema Stage */}
          <div
            className={`relative flex-1 min-h-[236px] sm:min-h-[256px] p-5 sm:p-6 overflow-hidden flex flex-col justify-between transition-colors duration-300 ${
              activePreset.tone === 'light'
                ? 'bg-[#FAF6F0] text-[#241914]'
                : 'bg-[#302119] text-[#FAF6F0]'
            }`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activePreset.id}-${sweepKey}`}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: isForward ? 14 : -12 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, delay: 0.08, ease: EASE_LUXURY }}
                className="space-y-2.5"
              >
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase">
                  <span className={activePreset.tone === 'light' ? 'text-[#7A5C3E] font-medium' : 'text-[#E5D0AE]'}>
                    {activePreset.code} · {activePreset.label}
                  </span>
                  <span className="opacity-50">·</span>
                  <span className={activePreset.tone === 'light' ? 'text-[#8A6D4B]' : 'text-[#B9A38A]'}>
                    {activePreset.routes}
                  </span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-light leading-tight">
                  {activePreset.title}
                </h3>
                <p
                  className={`font-sans text-xs sm:text-sm max-w-[50ch] leading-relaxed ${
                    activePreset.tone === 'light' ? 'text-[#302119]/82' : 'text-[#EFE6D8]/82'
                  }`}
                >
                  {activePreset.desc}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={replayCurrent}
                  data-cursor-label="Putar"
                  className="btn-atelier-primary inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full bg-[#E5D0AE] text-[#241914] font-mono text-[10px] tracking-[0.14em] uppercase font-medium hover:bg-[#FAF6F0] transition-colors cursor-pointer"
                >
                  <Play className="size-3.5 fill-current" aria-hidden="true" />
                  <span>Putar Ulang</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSweepDir((d) => (d === 1 ? -1 : 1));
                    setSweepKey((k) => k + 1);
                  }}
                  className={`inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-full border font-mono text-[10px] tracking-[0.13em] uppercase transition-colors cursor-pointer ${
                    activePreset.tone === 'light'
                      ? 'border-[#7A5C3E]/35 bg-[#EFE6D8] text-[#241914] hover:border-[#241914]'
                      : 'border-[#E5D0AE]/30 bg-[#241914]/80 text-[#E5D0AE] hover:border-[#E5D0AE]'
                  }`}
                >
                  <ArrowLeftRight className="size-3.5" aria-hidden="true" />
                  <span>{isForward ? 'Masuk →' : '← Kembali'}</span>
                </button>
              </div>

              <label
                htmlFor="lab-navbar-scroll-progress"
                className="inline-flex items-center gap-2.5 font-mono text-[10px] tracking-[0.14em] uppercase"
              >
                <span className={activePreset.tone === 'light' ? 'text-[#7A5C3E]' : 'text-[#C4AB90]'}>
                  Progres
                </span>
                <input
                  id="lab-navbar-scroll-progress"
                  name="navbarScrollProgress"
                  type="range"
                  min={0}
                  max={100}
                  value={scrollPercent}
                  onChange={(e) => setScrollPercent(Number(e.target.value))}
                  aria-label="Simulasi progres gulir navbar"
                  className="w-20 sm:w-24 accent-[#C29868] cursor-pointer"
                />
              </label>
            </div>

            {/* 1. LOGO COVER OVERLAY */}
            {!prefersReducedMotion && sweepKey > 0 && activePreset.id === 'logo-cover' && (
              <motion.div
                key={`mini-logo-${sweepKey}`}
                aria-hidden="true"
                initial={{ y: '0%' }}
                animate={{ y: ['0%', '0%', isForward ? '-104%' : '104%'] }}
                transition={{ duration: 0.44, times: [0, 0.36, 1], ease: EASE_LUXURY }}
                className="pointer-events-none absolute inset-0 z-20 bg-[#1B120E] flex flex-col items-center justify-center gap-2"
              >
                <svg viewBox="0 0 80 80" className="size-14 overflow-visible" fill="none">
                  <motion.circle
                    cx="40"
                    cy="40"
                    r="34"
                    stroke="#E5D0AE"
                    strokeOpacity="0.55"
                    strokeWidth="1.2"
                    initial={{ pathLength: 0.1 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.32, ease: EASE_LUXURY }}
                  />
                  <motion.path
                    d="M25 56 L40 22 L55 56 M31 44 H49"
                    stroke="#FAF6F0"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.28, ease: EASE_LUXURY }}
                  />
                </svg>
                <span className="font-mono text-[9.5px] tracking-[0.24em] uppercase text-[#E5D0AE]">
                  {isForward ? '' : '← '}SAMPUL LOGO
                </span>
              </motion.div>
            )}

            {/* 2. DIAGONAL CLIP OVERLAY */}
            {!prefersReducedMotion && sweepKey > 0 && activePreset.id === 'diagonal-clip' && (
              <motion.div
                key={`mini-diag-${sweepKey}`}
                aria-hidden="true"
                initial={{ clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' }}
                animate={{
                  clipPath: isForward
                    ? [
                        'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                        'polygon(54% 0%, 100% 0%, 100% 100%, 26% 100%)',
                        'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)',
                      ]
                    : [
                        'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                        'polygon(0% 0%, 74% 0%, 46% 100%, 0% 100%)',
                        'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)',
                      ],
                }}
                transition={{ duration: 0.46, times: [0, 0.42, 1], ease: EASE_LUXURY }}
                className="pointer-events-none absolute inset-0 z-20 bg-[#241914] flex items-center justify-center"
              >
                <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#E5D0AE]">
                  {isForward ? '' : '← '}KLIP DIAGONAL
                </span>
              </motion.div>
            )}

            {/* 3. BOX CLIP REVEAL OVERLAY */}
            {!prefersReducedMotion && sweepKey > 0 && activePreset.id === 'box-clip' && (
              <motion.div
                key={`mini-box-${sweepKey}`}
                aria-hidden="true"
                initial={{ clipPath: 'inset(18% 20% 18% 20% round 14px)', opacity: 0.96 }}
                animate={{ clipPath: 'inset(0% 0% 0% 0% round 0px)', opacity: [0.96, 0.7, 0] }}
                transition={{ duration: 0.46, times: [0, 0.55, 1], ease: EASE_LUXURY }}
                className="pointer-events-none absolute inset-0 z-20 border-2 border-[#E5D0AE]/70 bg-[#1B120E]/65 flex items-center justify-center"
              >
                <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#E5D0AE]">
                  PENGUNGKAPAN KLIP
                </span>
              </motion.div>
            )}

            {/* 4. STACKED FOLIO & SOFT SWEEP OVERLAY */}
            {!prefersReducedMotion && sweepKey > 0 && activePreset.id === 'stack-sweep' && (
              <motion.div
                key={`mini-stack-${sweepKey}`}
                aria-hidden="true"
                initial={{ y: '0%', opacity: 0.96 }}
                animate={{ y: ['0%', '0%', isForward ? '-104%' : '104%'], opacity: [0.96, 0.92, 0] }}
                transition={{ duration: 0.44, times: [0, 0.25, 1], ease: EASE_LUXURY }}
                style={{
                  background: 'linear-gradient(180deg, #1B120E 0%, #241914 55%, #3A281F 100%)',
                }}
                className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
              >
                <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#E5D0AE]">
                  {isForward ? '' : '← '}TUMPUKAN &amp; SAPUAN
                </span>
              </motion.div>
            )}

            {/* 5. BONUS: CHAMPAGNE INK STROKE SWEEP (Ref #2 — Harmonized Warm Champagne/Bronze) */}
            {!prefersReducedMotion && sweepKey > 0 && activePreset.id === 'champagne-ink' && (
              <motion.div
                key={`mini-ink-${sweepKey}`}
                aria-hidden="true"
                initial={{ opacity: 1 }}
                animate={{ opacity: [1, 1, 0] }}
                transition={{ duration: 0.56, times: [0, 0.68, 1], ease: EASE_LUXURY }}
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
              >
                <svg
                  viewBox="0 0 600 280"
                  preserveAspectRatio="none"
                  className="w-full h-full"
                  fill="none"
                >
                  <motion.path
                    d={
                      isForward
                        ? 'M -60 40 C 140 10, 460 65, 660 30 C 440 120, 120 110, -40 175 C 180 185, 420 175, 660 230'
                        : 'M 660 40 C 460 10, 140 65, -60 30 C 160 120, 480 110, 640 175 C 420 185, 180 175, -60 230'
                    }
                    stroke="#241914"
                    strokeWidth="92"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.42, ease: EASE_LUXURY }}
                  />
                  <motion.path
                    d={
                      isForward
                        ? 'M -60 40 C 140 10, 460 65, 660 30 C 440 120, 120 110, -40 175 C 180 185, 420 175, 660 230'
                        : 'M 660 40 C 460 10, 140 65, -60 30 C 160 120, 480 110, 640 175 C 420 185, 180 175, -60 230'
                    }
                    stroke="#E5D0AE"
                    strokeOpacity="0.65"
                    strokeWidth="3"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.46, delay: 0.04, ease: EASE_LUXURY }}
                  />
                </svg>
              </motion.div>
            )}
          </div>
        </div>

        {/* Right Column: Command Palette Miniature + Technical Summary */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-4">
          <div className="surface-inset-well rounded-2xl p-4 sm:p-5 space-y-3.5 flex-1">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E5D0AE]/14">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE]">
                <Command className="size-3.5" aria-hidden="true" />
                <span>INDEKS CEPAT ⌘K</span>
              </span>
              <span className="font-mono text-[9px] text-[#C4AB90]">CTRL + K</span>
            </div>

            <div className="rounded-xl bg-[#241914] border border-[#E5D0AE]/18 p-3 space-y-2">
              <div className="flex items-center gap-2 pb-2 border-b border-[#E5D0AE]/12 font-mono text-[10px] text-[#C4AB90]">
                <Search className="size-3 text-[#E5D0AE]" aria-hidden="true" />
                <span>Cari rute, karya, atau CV...</span>
              </div>
              <div className="space-y-1">
                {['01 · Sampul Logo (/ & /about)', '05 · Klip Diagonal (/projects)', '06 · Pengungkapan Klip (/lab)'].map(
                  (row, i) => (
                    <div
                      key={row}
                      className={`px-2.5 py-1.5 rounded-lg font-mono text-[9.5px] tracking-[0.06em] flex items-center justify-between ${
                        i === 0
                          ? 'bg-[#302119] text-[#E5D0AE] border-l-2 border-[#E5D0AE]'
                          : 'text-[#EFE6D8]/70'
                      }`}
                    >
                      <span className="truncate">{row}</span>
                      <span className="text-[8.5px] text-[#C4AB90]">↵</span>
                    </div>
                  ),
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={openRealCommandPalette}
              data-cursor-label="INDEX"
              className="btn-atelier-ghost w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-[#E5D0AE]/32 text-[#E5D0AE] hover:border-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] font-mono text-[10px] tracking-[0.15em] uppercase transition-colors cursor-pointer"
            >
              <Sparkles className="size-3.5" aria-hidden="true" />
              <span>Coba ⌘K Asli Sekarang</span>
            </button>
          </div>

          <div className="rounded-2xl border border-[#E5D0AE]/16 bg-[#241914]/90 p-4 space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {['4 Mode Produksi', 'Bonus Coretan Tinta', 'transform: none', 'Native 120 FPS'].map(
                (chip) => (
                  <span
                    key={chip}
                    className="px-2.5 py-0.5 rounded-full bg-[#302119] border border-[#E5D0AE]/22 font-mono text-[9px] tracking-[0.12em] uppercase text-[#E5D0AE]"
                  >
                    {chip}
                  </span>
                ),
              )}
            </div>
            <p className="font-sans text-xs text-[#EFE6D8]/80 leading-relaxed">
              Setiap rute memicu koreografi berbeda yang peka-arah, overlay selalu pointer-events-none, dan wrapper otomatis kembali ke transform: none agar elemen sticky tetap aman.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
