import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Command, Play, Search, Sparkles } from 'lucide-react';
import { EASE_LUXURY } from '@/utils/motion';

const MINI_ROUTES = [
  { id: 'home', code: '01', label: 'Home', title: 'Beranda Editorial', tone: 'dark' as const, mode: 'strips' as const, modeLabel: 'Collapsing Strips' },
  { id: 'about', code: '02', label: 'About', title: 'Profil & Prinsip', tone: 'light' as const, mode: 'veil' as const, modeLabel: 'Editorial Veil' },
  { id: 'projects', code: '05', label: 'Projects', title: 'Karya Pilihan', tone: 'dark' as const, mode: 'strips' as const, modeLabel: 'Collapsing Strips' },
  { id: 'lab', code: '06', label: 'Lab', title: 'Arsitektur Interaktif', tone: 'dark' as const, mode: 'shutter' as const, modeLabel: 'Split Shutter' },
  { id: 'honors', code: '08', label: 'Honors', title: 'Sertifikat & Jurnal', tone: 'light' as const, mode: 'strips' as const, modeLabel: 'Collapsing Strips' },
] as const;

const MINI_STRIP_INDICES = [0, 1, 2, 3, 4] as const;

const BUBBLE_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 34,
  mass: 0.8,
};

export const LabNavigationExhibit: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [scrollPercent, setScrollPercent] = useState<number>(42);
  const [sweepKey, setSweepKey] = useState<number>(0);
  const [sweepDir, setSweepDir] = useState<1 | -1>(1);

  const activeRoute = MINI_ROUTES[activeIdx] ?? MINI_ROUTES[0];

  const triggerRouteSwitch = (nextIdx: number) => {
    setSweepDir(nextIdx >= activeIdx ? 1 : -1);
    setActiveIdx(nextIdx);
    setSweepKey((k) => k + 1);
  };

  const triggerManualSweep = () => {
    const nextIdx = (activeIdx + 1) % MINI_ROUTES.length;
    triggerRouteSwitch(nextIdx);
  };

  const openRealCommandPalette = () => {
    window.dispatchEvent(new CustomEvent('aflan-open-command-palette'));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Interactive Mini Browser Stage: Persistent Bubble Navbar + Live Silk Veil Transition */}
        <div className="lg:col-span-8 rounded-2xl border border-[#E5D0AE]/20 bg-[#1B120E] overflow-hidden flex flex-col">
          <div className="bezel-window-bar">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="size-2 rounded-full bg-[#C29868]/60" />
              <span className="size-2 rounded-full bg-[#E5D0AE]/40" />
              <span className="size-2 rounded-full bg-[#E5D0AE]/25" />
            </div>
            <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#C4AB90] truncate">
              PREVIEW · NAVBAR 72PX ZERO-RERENDER &amp; GARIS PROGRES 1:1
            </span>
            <span className="font-mono text-[9px] tracking-[0.14em] text-[#E5D0AE] tabular-nums">
              {scrollPercent}%
            </span>
          </div>

          {/* Miniature Always-Visible Top Navbar */}
          <div className="relative bg-[#241914] px-3 sm:px-4 py-2.5 border-b border-[#E5D0AE]/16">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-masthead text-sm tracking-[0.08em] text-[#FAF6F0]">
                AFLAN
              </span>

              <div
                role="tablist"
                aria-label="Simulasi tab navbar"
                className="flex items-center gap-0.5 rounded-full bg-[#1B120E] border border-[#E5D0AE]/18 p-1 overflow-x-auto no-scrollbar max-w-full"
              >
                {MINI_ROUTES.map((route, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={route.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => triggerRouteSwitch(idx)}
                      className={`relative isolate shrink-0 px-2.5 sm:px-3 py-1 rounded-full font-mono text-[9.5px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                        isActive ? 'text-[#241914] font-medium' : 'text-[#C4AB90] hover:text-[#FAF6F0]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="lab-mini-bubble"
                          transition={prefersReducedMotion ? { duration: 0 } : BUBBLE_SPRING}
                          className="pointer-events-none absolute inset-0 z-0 rounded-full bg-[#E5D0AE]"
                        />
                      )}
                      <span className="relative z-10">{route.label}</span>
                    </button>
                  );
                })}
              </div>

              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-full border border-[#E5D0AE]/22 font-mono text-[9px] text-[#E5D0AE]">
                <Search className="size-2.5" aria-hidden="true" />
                ⌘K
              </span>
            </div>

            {/* Live Miniature Champagne Scroll-Progress Hairline */}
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

          {/* Framed Mini Viewport where the Silk Veil Sweeps */}
          <div
            className={`relative flex-1 min-h-[210px] sm:min-h-[230px] p-5 sm:p-6 overflow-hidden flex flex-col justify-between transition-colors duration-300 ${
              activeRoute.tone === 'light'
                ? 'bg-[#FAF6F0] text-[#241914]'
                : 'bg-[#302119] text-[#FAF6F0]'
            }`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeRoute.id}-${sweepKey}`}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.26, delay: 0.06, ease: EASE_LUXURY }}
                className="space-y-2.5"
              >
                <span
                  className={`inline-block font-mono text-[10px] tracking-[0.2em] uppercase ${
                    activeRoute.tone === 'light' ? 'text-[#8A6D4B]' : 'text-[#E5D0AE]'
                  }`}
                >
                  {activeRoute.code} · {activeRoute.label}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-light leading-tight">
                  {activeRoute.title}
                </h3>
                <p
                  className={`font-sans text-xs sm:text-sm max-w-[48ch] leading-relaxed ${
                    activeRoute.tone === 'light' ? 'text-[#302119]/80' : 'text-[#EFE6D8]/80'
                  }`}
                >
                  Tinggi Navbar dikunci konstan (72px) dengan native-compositor scroll 60–120 FPS, 0 layout reflow saat gulir, dan tepat 1 garis progres 2px di tepi bawah.
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={triggerManualSweep}
                data-cursor-label="Putar"
                className="btn-atelier-primary inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full bg-[#E5D0AE] text-[#241914] font-mono text-[10.5px] tracking-[0.14em] uppercase font-medium hover:bg-[#FAF6F0] transition-colors cursor-pointer"
              >
                <Play className="size-3.5 fill-current" aria-hidden="true" />
                <span>Putar Transisi Rute</span>
              </button>

              <label className="inline-flex items-center gap-2.5 font-mono text-[10px] tracking-[0.14em] uppercase">
                <span className={activeRoute.tone === 'light' ? 'text-[#654B39]' : 'text-[#C4AB90]'}>
                  Progres Gulir
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={scrollPercent}
                  onChange={(e) => setScrollPercent(Number(e.target.value))}
                  aria-label="Simulasi progres gulir navbar"
                  className="w-24 sm:w-28 accent-[#C29868] cursor-pointer"
                />
              </label>
            </div>

            {/* Simulated Route-Matched Architectural Transitions Inside Mini Viewport */}
            {!prefersReducedMotion && sweepKey > 0 && activeRoute.mode === 'strips' && (
              <div
                key={`mini-strips-${sweepKey}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 grid grid-cols-5 overflow-hidden"
              >
                {MINI_STRIP_INDICES.map((i) => {
                  const order = sweepDir === 1 ? i : MINI_STRIP_INDICES.length - 1 - i;
                  return (
                    <motion.span
                      key={`mini-strip-${sweepKey}-${i}`}
                      initial={{ y: '0%' }}
                      animate={{ y: ['0%', '0%', sweepDir === 1 ? '-105%' : '105%'] }}
                      transition={{
                        duration: 0.34,
                        delay: order * 0.028,
                        times: [0, 0.22, 1],
                        ease: EASE_LUXURY,
                      }}
                      className="block h-full w-full bg-[#241914] border-r border-[#E5D0AE]/18 last:border-r-0"
                    />
                  );
                })}
              </div>
            )}

            {!prefersReducedMotion && sweepKey > 0 && activeRoute.mode === 'shutter' && (
              <div
                key={`mini-shutter-${sweepKey}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
              >
                <motion.div
                  initial={{ y: '0%' }}
                  animate={{ y: ['0%', '0%', '-105%'] }}
                  transition={{ duration: 0.36, times: [0, 0.24, 1], ease: EASE_LUXURY }}
                  className="absolute top-0 inset-x-0 h-1/2 bg-[#241914] border-b border-[#E5D0AE]/55"
                />
                <motion.div
                  initial={{ y: '0%' }}
                  animate={{ y: ['0%', '0%', '105%'] }}
                  transition={{ duration: 0.36, times: [0, 0.24, 1], ease: EASE_LUXURY }}
                  className="absolute bottom-0 inset-x-0 h-1/2 bg-[#241914] border-t border-[#E5D0AE]/55"
                />
              </div>
            )}

            {!prefersReducedMotion && sweepKey > 0 && activeRoute.mode === 'veil' && (
              <motion.div
                key={`mini-veil-${sweepKey}`}
                aria-hidden="true"
                initial={{ y: '0%', opacity: 0.98 }}
                animate={{
                  y: ['0%', '0%', sweepDir === 1 ? '-105%' : '105%'],
                  opacity: [0.98, 0.98, 0.92],
                }}
                transition={{ duration: 0.34, times: [0, 0.24, 1], ease: EASE_LUXURY }}
                className="pointer-events-none absolute inset-0 z-20 bg-[#241914] overflow-hidden flex flex-col items-center justify-center gap-1.5"
              >
                <span className="relative z-10 font-mono text-[10px] tracking-[0.26em] uppercase text-[#E5D0AE]">
                  {sweepDir === 1 ? '' : '← '}
                  {activeRoute.code} · {activeRoute.label}
                </span>
                <span className="relative z-10 w-12 h-px bg-[#C29868]" />
              </motion.div>
            )}
          </div>
        </div>

        {/* Right Column: Command Palette Miniature + Rationale */}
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
                {['03 · Journey & Proker HMPSTI', '05 · Satu Ruang Creative', 'PDF · Buka CV Aflan'].map(
                  (row, i) => (
                    <div
                      key={row}
                      className={`px-2.5 py-1.5 rounded-lg font-mono text-[9.5px] tracking-[0.08em] flex items-center justify-between ${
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
              {['Collapsing Strips', 'Split Shutter', 'Editorial Veil', 'Native 120 FPS'].map(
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
              Setiap rute memakai transisi peka-arah yang serasi—5 strip vertikal bertahap untuk karya/cerita, tirai belah horizontal untuk Lab &amp; Games, serta tirai lembut untuk halaman profil, tetap dengan scroll native 120 FPS.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
