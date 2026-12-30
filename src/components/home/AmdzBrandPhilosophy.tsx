import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { EASE_LUXURY } from '@/utils/motion';

// Isolated lazy WebGL chunk — 0 kB on initial paint and 0 kB on mobile (<768px)
const AmdzArtifact3D = lazy(() => import('../three/AmdzArtifact3D'));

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

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const testCanvas = document.createElement('canvas');
    const gl =
      testCanvas.getContext('webgl2') ||
      testCanvas.getContext('webgl');
    if (!gl) return false;
    const loseCtx = gl.getExtension('WEBGL_lose_context');
    loseCtx?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * Crisp CSS 3D / SVG Architectural `A` Crest Fallback for `<768px`, Reduced Motion, Suspense, & WebGL Recovery.
 * Occupies the exact identical `aspect-square` slot so zero layout shift ever occurs.
 */
const ArchitecturalCrestFallback: React.FC<{ activeKey: PrincipleKey }> = ({
  activeKey,
}) => (
  <div
    style={{ perspective: '900px' }}
    className="w-full h-full flex items-center justify-center p-4 select-none"
  >
    <div
      style={{
        transform: 'rotateX(8deg) rotateY(-12deg)',
        transformStyle: 'preserve-3d',
      }}
      className="relative size-[76%] rounded-2xl border border-[#E5D0AE]/30 bg-linear-to-br from-[#302119] via-[#241914] to-[#1B120E] shadow-[0_20px_38px_-18px_rgba(8,4,2,0.85),inset_0_1px_0_rgba(229,208,174,0.28)] flex items-center justify-center"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-full border border-[#C29868]/35 rotate-12"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#C29868]/24"
      />
      <svg
        viewBox="0 0 120 120"
        className="relative z-10 w-[56%] h-[56%]"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M28 94 L60 22 L92 94 M39 71 H81"
          stroke="#E5D0AE"
          strokeWidth="5.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <polygon points="60,79 66,85 60,91 54,85" fill="#C29868" />
      </svg>
      <span className="pointer-events-none absolute bottom-2.5 right-3 font-mono text-[9px] tracking-[0.2em] uppercase text-[#C29868]/80">
        {activeKey}
      </span>
    </div>
  </div>
);

/**
 * Warm Human-Craft "Maker's Note / Cara Kerja" Section on Deep Roasted Chocolate:
 * - Left: Lazy-loaded Procedural WebGL 3D `AMDZ` Architectural Artifact (on `>= 768px` WebGL devices
 *   when near viewport, zero initial-paint overhead) paired with crest tabs (`A · M · D · Z`) & ink swoosh.
 * - Right: 4 borderless hairline-separated working principles (`01`–`04`, zero card-in-card clutter).
 */
export const AmdzBrandPhilosophy: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isTabletOrDesktop = useMediaQuery('(min-width: 768px)');

  const [activeKey, setActiveKey] = useState<PrincipleKey>('A');
  const [autoSpin, setAutoSpin] = useState<boolean>(true);
  const [resetNonce, setResetNonce] = useState<number>(0);
  const [nearViewport, setNearViewport] = useState<boolean>(false);
  const [webglReady] = useState<boolean>(() => detectWebGLSupport());
  const [contextLost, setContextLost] = useState<boolean>(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '240px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const shouldRenderWebGL =
    nearViewport &&
    isTabletOrDesktop &&
    webglReady &&
    !prefersReducedMotion &&
    !contextLost;

  return (
    <section
      ref={sectionRef}
      data-cursor-tone="dark"
      aria-label="Catatan Pembuat dan Cara Kerja AMDZ"
      className="cv-section relative bg-[#241914] text-[#FAF6F0] py-14 sm:py-18 lg:py-22 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-x-clip"
    >
      <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto space-y-10 lg:space-y-12">
        <HairlineRule tone="champagne" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* LEFT: Sculpted Procedural 3D Artifact Slot + Crest Selector + Honest Maker's Note */}
          <Reveal variant="up" className="lg:col-span-5 space-y-6 lg:pr-4">
            <div className="flex items-center justify-between gap-3 font-mono text-[10.5px] tracking-[0.22em] uppercase">
              <span className="text-[#C29868]">CATATAN PEMBUAT · CARA KERJA</span>
              <span className="text-[#B9A38A]/75 tabular-nums">AMDZ</span>
            </div>

            {/* Identical Zero-CLS Aspect-Square Stage for Lazy WebGL 3D Astrolabe Crest OR CSS 3D/SVG Fallback */}
            <div className="flex flex-col items-center sm:items-start gap-2.5">
              <div className="relative aspect-square w-full max-w-[280px] sm:max-w-[310px] rounded-2xl border border-[#E5D0AE]/16 bg-linear-to-b from-[#1C120E] via-[#241914] to-[#1B120E] overflow-hidden shadow-[inset_0_1px_0_rgba(229,208,174,0.12)]">
                {shouldRenderWebGL ? (
                  <Suspense
                    fallback={<ArchitecturalCrestFallback activeKey={activeKey} />}
                  >
                    <AmdzArtifact3D
                      activePrinciple={activeKey}
                      autoSpin={autoSpin}
                      resetNonce={resetNonce}
                      onContextLost={() => setContextLost(true)}
                    />
                  </Suspense>
                ) : (
                  <ArchitecturalCrestFallback activeKey={activeKey} />
                )}
              </div>

              {shouldRenderWebGL ? (
                <div className="w-full max-w-[280px] sm:max-w-[310px] flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[9.5px] tracking-[0.15em] uppercase text-[#B9A38A]/85">
                    Geser 360° · Prosedural 3D
                  </span>
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setResetNonce((n) => n + 1)}
                      aria-label="Atur ulang sudut patung 3D"
                      className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-full border border-[#E5D0AE]/22 bg-[#1B120E] text-[#E5D0AE]/88 hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[9px] tracking-[0.12em] uppercase transition-colors cursor-pointer"
                    >
                      <RotateCcw className="size-2.5" aria-hidden="true" />
                      <span>Reset Sudut</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoSpin((prev) => !prev)}
                      aria-pressed={!autoSpin}
                      aria-label={autoSpin ? 'Hentikan putaran otomatis' : 'Putar otomatis'}
                      className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-full border border-[#E5D0AE]/22 bg-[#1B120E] text-[#E5D0AE]/88 hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[9px] tracking-[0.12em] uppercase transition-colors cursor-pointer"
                    >
                      {autoSpin ? (
                        <>
                          <Pause className="size-2.5" aria-hidden="true" />
                          <span>Berhenti</span>
                        </>
                      ) : (
                        <>
                          <Play className="size-2.5" aria-hidden="true" />
                          <span>Putar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#B9A38A]/82">
                  Monogram Arsitektural · AMDZ
                </p>
              )}
            </div>

            {/* Clean Typographic Display Crest (`A · M · D · Z`) with Organic Ink Underline */}
            <div className="space-y-2">
              <div
                aria-label="Monogram A M D Z"
                className="flex items-baseline gap-2.5 sm:gap-3.5 font-serif text-3xl sm:text-4xl font-light leading-none tracking-[0.12em] select-none"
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
                          className="text-lg sm:text-xl text-[#C29868]/50 font-sans"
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
                className="w-40 sm:w-48 h-3.5 overflow-visible"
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
              </svg>
            </div>

            <TextReveal
              as="h2"
              className="font-serif text-2xl sm:text-3xl font-light tracking-tight leading-[1.16] text-[#FAF6F0]"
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
          </Reveal>

          {/* RIGHT: 4 Borderless Hairline-Separated Working Principles (Zero Box Clutter) */}
          <div className="lg:col-span-7 lg:pt-8">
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

            <div className="mt-6 flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.18em] uppercase text-[#B9A38A]/85">
              <span>Aflan Mu&apos;afa Dzulfiqar</span>
              <span className="text-[#C29868]">Purwokerto · Web &amp; QA</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
