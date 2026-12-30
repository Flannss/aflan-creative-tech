import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Copy, Hash, Layers2, Play, Sparkles } from 'lucide-react';
import { RollingNumber } from '@/components/motion/RollingNumber';
import { SectionSeam } from '@/components/motion/SectionSeam';
import { EASE_LUXURY } from '@/utils/motion';

type SeamVariant = 'editorial-notch' | 'atelier-ribbon' | 'horizon-rule';

export const LabMotionScrollExhibit: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [counter, setCounter] = useState<number>(2026);
  const [pressCount, setPressCount] = useState<number>(0);
  const [copiedDemo, setCopiedDemo] = useState<boolean>(false);
  const [popNonce, setPopNonce] = useState<number>(1);
  const [seamVariant, setSeamVariant] = useState<SeamVariant>('editorial-notch');
  const copyTimerRef = useRef<number | null>(null);

  const triggerCopyDemo = () => {
    setCopiedDemo(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedDemo(false), 1600);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 1. Live RollingNumber CSS Odometer Playground */}
        <div className="lg:col-span-5 surface-inset-well rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-5">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE]">
              <Hash className="size-3.5" aria-hidden="true" />
              <span>ODOMETER ROLLINGNUMBER (CSS MURNI)</span>
            </span>
            <p className="font-sans text-xs text-[#EFE6D8]/78 leading-relaxed">
              Setiap digit bergulir lewat transformasi CSS `translate3d` tanpa loop JavaScript tambahan.
            </p>
          </div>

          <div className="rounded-xl bg-[#241914] border border-[#E5D0AE]/20 py-7 px-4 flex flex-col items-center justify-center gap-1.5">
            <span className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#C4AB90]">
              NILAI AKTIF
            </span>
            <div className="font-serif text-5xl sm:text-6xl font-light text-[#E5D0AE] tabular-nums leading-none">
              <RollingNumber value={counter} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: '+1', onClick: () => setCounter((n) => n + 1) },
              { label: '+15', onClick: () => setCounter((n) => n + 15) },
              { label: '2026', onClick: () => setCounter(2026) },
              {
                label: 'Acak',
                onClick: () => setCounter(100 + Math.floor(Math.random() * 8900)),
              },
            ].map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={btn.onClick}
                className="flex-1 min-w-[64px] min-h-[40px] px-3 py-1.5 rounded-xl bg-[#302119] border border-[#E5D0AE]/24 text-[#FAF6F0] hover:border-[#E5D0AE] hover:text-[#E5D0AE] active:scale-[0.97] font-mono text-[10.5px] tracking-[0.12em] uppercase transition-all cursor-pointer"
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Tactile Micro-Interaction Deck & Scale 0.95 vs Scale 0 Pop */}
        <div className="lg:col-span-7 surface-inset-well rounded-2xl p-4 sm:p-5 space-y-4">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE]">
            <Sparkles className="size-3.5" aria-hidden="true" />
            <span>DEK MIKRO-INTERAKSI &amp; SKALA MODAL</span>
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Tactile Press */}
            <div className="rounded-xl bg-[#241914] border border-[#E5D0AE]/16 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#C4AB90]">
                <span>TEKAN TAKTIL</span>
                <span className="text-[#E5D0AE] tabular-nums">{pressCount}×</span>
              </div>
              <button
                type="button"
                onClick={() => setPressCount((c) => c + 1)}
                className="w-full min-h-[44px] px-4 py-2 rounded-full bg-[#E5D0AE] text-[#241914] font-mono text-[10.5px] tracking-[0.14em] uppercase font-medium active:scale-[0.97] transition-transform cursor-pointer"
              >
                Tekan &amp; Rasakan (0.97)
              </button>
            </div>

            {/* Copy -> Copied Morph */}
            <div className="rounded-xl bg-[#241914] border border-[#E5D0AE]/16 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#C4AB90]">
                <span>SALIN → TERSALIN</span>
                <span className="text-[#E5D0AE]">BLUR 2PX + SVG</span>
              </div>
              <button
                type="button"
                onClick={triggerCopyDemo}
                className="w-full min-h-[44px] px-4 py-2 rounded-full border border-[#E5D0AE]/35 bg-[#302119] text-[#E5D0AE] hover:border-[#E5D0AE] font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {copiedDemo ? (
                    <motion.span
                      key="demo-copied"
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(2px)' }}
                      animate={{ opacity: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16, ease: EASE_LUXURY }}
                      className="inline-flex items-center gap-1.5 text-[#FAF6F0]"
                    >
                      <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden="true">
                        <motion.path
                          d="M3 8.4 L6.5 11.7 L13 4.8"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={prefersReducedMotion ? false : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.22 }}
                        />
                      </svg>
                      <span>Tersalin</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="demo-copy"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="inline-flex items-center gap-1.5"
                    >
                      <Copy className="size-3.5" aria-hidden="true" />
                      <span>Coba Animasi Salin</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </div>

          {/* Modal Pop Scale 0.95 vs Scale 0 Comparison */}
          <div className="rounded-xl bg-[#241914] border border-[#E5D0AE]/16 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#C4AB90]">
                PERBANDINGAN POP MODAL: SCALE 0.95 VS SCALE 0
              </span>
              <button
                type="button"
                onClick={() => setPopNonce((n) => n + 1)}
                className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-full bg-[#302119] border border-[#E5D0AE]/30 text-[#E5D0AE] hover:border-[#E5D0AE] font-mono text-[9.5px] tracking-[0.14em] uppercase cursor-pointer"
              >
                <Play className="size-3 fill-current" aria-hidden="true" />
                <span>Putar Keduanya</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-[#1B120E] border border-[#E5D0AE]/18 p-3 min-h-[82px] flex items-center justify-center overflow-hidden">
                <motion.div
                  key={`pop-95-${popNonce}`}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: EASE_LUXURY }}
                  className="w-full rounded-lg bg-[#302119] border border-[#E5D0AE]/35 px-3 py-2 text-center"
                >
                  <p className="font-mono text-[9.5px] text-[#E5D0AE] uppercase">scale: 0.95 → 1</p>
                  <p className="font-sans text-[11px] text-[#EFE6D8]/80 mt-0.5">Halus &amp; terukur</p>
                </motion.div>
              </div>

              <div className="rounded-lg bg-[#1B120E] border border-[#654B39]/40 p-3 min-h-[82px] flex items-center justify-center overflow-hidden">
                <motion.div
                  key={`pop-0-${popNonce}`}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.28, ease: EASE_LUXURY }}
                  className="w-full rounded-lg bg-[#302119] border border-[#8A6D4B]/45 px-3 py-2 text-center"
                >
                  <p className="font-mono text-[9.5px] text-[#C4AB90] uppercase">scale: 0 → 1</p>
                  <p className="font-sans text-[11px] text-[#C4AB90] mt-0.5">Terlalu kaget</p>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Live SectionSeam Architectural Divider Previewer */}
      <div className="surface-inset-well rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE]">
            <Layers2 className="size-3.5" aria-hidden="true" />
            <span>PRATINJAU SAMBUNGAN SEKSI (SECTIONSEAM)</span>
          </span>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'editorial-notch', label: 'Editorial Notch' },
                { id: 'atelier-ribbon', label: 'Atelier Ribbon' },
                { id: 'horizon-rule', label: 'Horizon Rule' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSeamVariant(opt.id)}
                aria-pressed={seamVariant === opt.id}
                className={`min-h-[34px] px-3 py-1 rounded-full font-mono text-[9.5px] tracking-[0.12em] uppercase transition-colors cursor-pointer border ${
                  seamVariant === opt.id
                    ? 'bg-[#E5D0AE] text-[#241914] border-[#E5D0AE] font-medium'
                    : 'bg-[#241914] text-[#C4AB90] border-[#E5D0AE]/20 hover:border-[#E5D0AE]/45'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl overflow-hidden border border-[#E5D0AE]/20">
          <div className="bg-[#241914] px-5 py-4 font-mono text-[10px] tracking-[0.16em] uppercase text-[#E5D0AE]/80">
            SEKSI ATAS · #241914 (ROASTED CHOCOLATE)
          </div>
          <SectionSeam
            variant={seamVariant}
            fromColor="#241914"
            toColor="#FAF6F0"
            tone="light"
            chapterLabel="SAMBUNGAN ARSITEKTURAL"
          />
          <div className="bg-[#FAF6F0] px-5 py-4 font-mono text-[10px] tracking-[0.16em] uppercase text-[#654B39]">
            SEKSI BAWAH · #FAF6F0 (PORCELAIN IVORY)
          </div>
        </div>

        {/* Scroll-Reactive Craft Architecture Notes */}
        <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              title: 'VelocitySkewFrame (±1,35°)',
              detail: 'Kemiringan mikro berbasis kecepatan gulir native yang kembali lembut ke 0° lewat spring GPU.',
            },
            {
              title: 'Cards Fan Out',
              detail: 'Kartu indeks 5 area di Home meluruskan sudut ±2,4° → 0° secara bertahap saat masuk viewport.',
            },
            {
              title: 'Native Compositor Scroll',
              detail: 'Bebas wheel-hijacking & layout thrash agar gulir tetap konsisten di layar 60–144Hz maupun sentuh.',
            },
          ].map((note) => (
            <div
              key={note.title}
              className="border-t border-[#E5D0AE]/18 pt-2.5 space-y-1"
            >
              <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#E5D0AE]">
                {note.title}
              </p>
              <p className="font-sans text-[11px] text-[#EFE6D8]/76 leading-relaxed">
                {note.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
