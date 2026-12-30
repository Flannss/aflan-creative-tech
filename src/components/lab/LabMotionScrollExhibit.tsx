import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Hash, Layers2, Pause, Play, SlidersHorizontal } from 'lucide-react';
import { RollingNumber } from '@/components/motion/RollingNumber';
import { SectionSeam } from '@/components/motion/SectionSeam';

type SeamVariant = 'editorial-notch' | 'atelier-ribbon' | 'horizon-rule';

export const LabMotionScrollExhibit: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [scrubPct, setScrubPct] = useState<number>(62);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [counter, setCounter] = useState<number>(2026);
  const [seamVariant, setSeamVariant] = useState<SeamVariant>('editorial-notch');
  const directionRef = useRef<1 | -1>(1);

  useEffect(() => {
    if (!autoPlay || prefersReducedMotion) return;
    let rafId: number | null = null;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dt = Math.min(48, now - lastTs);
      lastTs = now;
      setScrubPct((prev) => {
        const next = prev + directionRef.current * dt * 0.042;
        if (next >= 100) {
          directionRef.current = -1;
          return 100;
        }
        if (next <= 0) {
          directionRef.current = 1;
          return 0;
        }
        return next;
      });
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [autoPlay, prefersReducedMotion]);

  const t = Math.max(0, Math.min(1, scrubPct / 100));
  const displayPct = Math.round(scrubPct);

  // Derived frame-by-frame GPU values for the 4 real scroll effects
  const clipInsetY = ((1 - t) * 14).toFixed(1);
  const clipInsetX = ((1 - t) * 12).toFixed(1);
  const clipScale = (0.9 + t * 0.1).toFixed(3);
  const tiltRotX = ((1 - t) * 18).toFixed(1);
  const tiltY = ((1 - t) * 16).toFixed(1);
  const spreadScale = (0.9 + t * 0.1).toFixed(3);
  const spreadEm = ((1 - t) * 0.14).toFixed(3);
  const parallaxBgY = ((t - 0.5) * -32).toFixed(1);
  const parallaxFgY = ((t - 0.5) * 26).toFixed(1);

  return (
    <div className="space-y-6">
      {/* 1. Interactive 4-Effect Scroll-Scrubber Sandbox (`0% -> 100%`) */}
      <div className="surface-inset-well rounded-2xl p-4 sm:p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E5D0AE]/14">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE]">
              <SlidersHorizontal className="size-3.5" aria-hidden="true" />
              <span>SCRUBBER 4 EFEK SCROLL KONTINU (0% → 100%)</span>
            </span>
            <p className="font-sans text-xs text-[#EFE6D8]/76">
              Geser slider atau tekan Putar Otomatis untuk menginspeksi koreografi GPU `ScrollScrubStage` frame demi frame.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setAutoPlay((p) => !p)}
              disabled={Boolean(prefersReducedMotion)}
              className="btn-atelier-primary inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-full bg-[#E5D0AE] text-[#241914] font-mono text-[10px] tracking-[0.14em] uppercase font-medium hover:bg-[#FAF6F0] transition-colors cursor-pointer disabled:opacity-50"
            >
              {autoPlay ? (
                <>
                  <Pause className="size-3.5" aria-hidden="true" />
                  <span>Jeda</span>
                </>
              ) : (
                <>
                  <Play className="size-3.5 fill-current" aria-hidden="true" />
                  <span>Putar Otomatis</span>
                </>
              )}
            </button>

            <span className="font-mono text-xs tracking-[0.14em] text-[#E5D0AE] tabular-nums min-w-[44px] text-right">
              {displayPct}%
            </span>
          </div>
        </div>

        {/* Continuous Scrubber Slider */}
        <label htmlFor="lab-scroll-scrubber" className="block space-y-1.5">
          <span className="sr-only">Posisi scrubber efek scroll dari 0 sampai 100 persen</span>
          <input
            id="lab-scroll-scrubber"
            name="scrollScrubber"
            type="range"
            min={0}
            max={100}
            step={0.5}
            value={scrubPct}
            onChange={(e) => {
              setAutoPlay(false);
              setScrubPct(Number(e.target.value));
            }}
            className="w-full accent-[#E5D0AE] cursor-pointer"
          />
          <div className="flex justify-between font-mono text-[9px] tracking-[0.16em] uppercase text-[#B9A38A] tabular-nums">
            <span>0% · MASUK VIEWPORT</span>
            <span>50% · TRANSISI</span>
            <span>100% · MAPAN PENUH</span>
          </div>
        </label>

        {/* 4 Live Scroll-Scrubbed Visual Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Card 1: Expanding Clip */}
          <div className="rounded-xl bg-[#241914] border border-[#E5D0AE]/18 p-3.5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.14em] uppercase">
              <span className="text-[#E5D0AE]">01 · EXPANDING CLIP</span>
              <span className="text-[#B9A38A] tabular-nums">{clipScale}×</span>
            </div>
            <div className="h-28 rounded-lg bg-[#1B120E] border border-[#E5D0AE]/12 p-2 flex items-center justify-center overflow-hidden">
              <div
                style={{
                  clipPath: `inset(${clipInsetY}% ${clipInsetX}% ${clipInsetY}% ${clipInsetX}% round 12px)`,
                  transform: `scale(${clipScale})`,
                }}
                className="w-full h-full rounded-lg bg-linear-to-br from-[#3A281F] via-[#654B39] to-[#C29868]/65 border border-[#E5D0AE]/35 flex items-end p-2.5 will-change-[transform,clip-path]"
              >
                <span className="font-mono text-[8.5px] tracking-[0.14em] uppercase text-[#FAF6F0]">
                  inset({clipInsetY}% {clipInsetX}%)
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: 3D Tilt Flatten */}
          <div className="rounded-xl bg-[#241914] border border-[#E5D0AE]/18 p-3.5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.14em] uppercase">
              <span className="text-[#E5D0AE]">02 · 3D TILT FLATTEN</span>
              <span className="text-[#B9A38A] tabular-nums">{tiltRotX}°</span>
            </div>
            <div className="h-28 rounded-lg bg-[#1B120E] border border-[#E5D0AE]/12 p-3 flex items-center justify-center overflow-hidden">
              <div
                style={{
                  transform: `perspective(560px) rotateX(${tiltRotX}deg) translateY(${tiltY}px)`,
                  transformOrigin: 'center bottom',
                }}
                className="w-full h-full rounded-lg bg-[#302119] border border-[#E5D0AE]/35 flex flex-col items-center justify-center gap-1 will-change-transform"
              >
                <span className="font-serif text-base text-[#FAF6F0]">Dossier Card</span>
                <span className="font-mono text-[8.5px] text-[#E5D0AE] tabular-nums">
                  rotateX({tiltRotX}deg)
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Scale-Up & Letter Spread */}
          <div className="rounded-xl bg-[#241914] border border-[#E5D0AE]/18 p-3.5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.14em] uppercase">
              <span className="text-[#E5D0AE]">03 · LETTER SPREAD</span>
              <span className="text-[#B9A38A] tabular-nums">{spreadEm}em</span>
            </div>
            <div className="h-28 rounded-lg bg-[#1B120E] border border-[#E5D0AE]/12 p-3 flex flex-col items-center justify-center overflow-hidden text-center">
              <p
                style={{
                  transform: `scale(${spreadScale})`,
                  letterSpacing: `${spreadEm}em`,
                  opacity: 0.55 + t * 0.45,
                }}
                className="font-masthead text-2xl text-[#E5D0AE] leading-none will-change-[transform,opacity]"
              >
                AFLAN
              </p>
              <span className="mt-2 font-mono text-[8.5px] text-[#B9A38A] uppercase">
                skala {spreadScale}× · tracking halus
              </span>
            </div>
          </div>

          {/* Card 4: Parallax Depth */}
          <div className="rounded-xl bg-[#241914] border border-[#E5D0AE]/18 p-3.5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.14em] uppercase">
              <span className="text-[#E5D0AE]">04 · PARALLAX DEPTH</span>
              <span className="text-[#B9A38A] tabular-nums">{parallaxFgY}px</span>
            </div>
            <div className="relative h-28 rounded-lg bg-[#1B120E] border border-[#E5D0AE]/12 overflow-hidden flex items-center justify-center">
              {/* Background Meridian Layer */}
              <div
                style={{ transform: `translateY(${parallaxBgY}px)` }}
                className="pointer-events-none absolute inset-x-3 h-24 rounded-md border border-dashed border-[#C29868]/35 bg-[#302119]/45 will-change-transform"
              />
              {/* Foreground Plate Layer */}
              <div
                style={{ transform: `translateY(${parallaxFgY}px)` }}
                className="relative z-10 px-3 py-1.5 rounded-full bg-[#E5D0AE] text-[#1B120E] font-mono text-[9px] tracking-[0.14em] uppercase font-medium will-change-transform"
              >
                Lapisan Depan
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Pure-CSS RollingNumber Odometer + Live SectionSeam Divider */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 surface-inset-well rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE]">
              <Hash className="size-3.5" aria-hidden="true" />
              <span>ODOMETER ROLLINGNUMBER (CSS MURNI)</span>
            </span>
            <p className="font-sans text-xs text-[#EFE6D8]/76">
              Digit bergulir lewat CSS `translate3d` tanpa loop JavaScript tambahan.
            </p>
          </div>

          <div className="rounded-xl bg-[#241914] border border-[#E5D0AE]/20 py-5 px-4 flex flex-col items-center justify-center gap-1">
            <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-[#C4AB90]">
              NILAI AKTIF
            </span>
            <div className="font-serif text-5xl font-light text-[#E5D0AE] tabular-nums leading-none">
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
                className="flex-1 min-w-[60px] min-h-[40px] px-3 py-1.5 rounded-xl bg-[#302119] border border-[#E5D0AE]/24 text-[#FAF6F0] hover:border-[#E5D0AE] hover:text-[#E5D0AE] active:scale-[0.97] font-mono text-[10px] tracking-[0.12em] uppercase transition-all cursor-pointer"
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 surface-inset-well rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE]">
              <Layers2 className="size-3.5" aria-hidden="true" />
              <span>SAMBUNGAN SEKSI (SECTIONSEAM)</span>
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

          <p className="font-sans text-xs text-[#EFE6D8]/76 leading-relaxed">
            Seluruh efek di atas berjalan di atas native browser scroll compositor tanpa wheel-hijacking sehingga tetap halus 60–120 FPS di semua perangkat.
          </p>
        </div>
      </div>
    </div>
  );
};
