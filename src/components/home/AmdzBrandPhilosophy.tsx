import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, RotateCw } from 'lucide-react';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';
import { useCanHoverFine } from '@/hooks/useMediaQuery';
import { EASE_LUXURY } from '@/utils/motion';

type PrincipleKey = 'A' | 'M' | 'D' | 'Z';

interface WorkingPrinciple {
  key: PrincipleKey;
  code: string;
  angle: number;
  title: string;
  tag: string;
  note: string;
}

const WORKING_PRINCIPLES: readonly WorkingPrinciple[] = [
  {
    key: 'A',
    code: '01',
    angle: 0,
    title: 'Rapi Sebelum Ramai',
    tag: 'STRUKTUR',
    note: 'Struktur komponen, jarak spasi, dan keterbacaan teks selalu dibereskan lebih dulu sebelum menambah efek gerak supaya halaman tetap tenang dan mudah dirawat.',
  },
  {
    key: 'M',
    code: '02',
    angle: 90,
    title: 'Diuji di Layar Nyata',
    tag: 'LAYAR NYATA',
    note: 'Selesai menulis kode bukan berarti tuntas—tampilan dicek ulang di desktop, tablet, hingga layar ponsel kecil agar tombol mepet atau teks terpotong cepat ketahuan.',
  },
  {
    key: 'D',
    code: '03',
    angle: 180,
    title: 'Kerja Bareng Tim',
    tag: 'KOLABORASI',
    note: 'Dari magang di PT Puskomedia, studio Satu Ruang Creative, sampai Kaderisasi HMPSTI, catatan yang jelas dan saling menghargai peran membuat proses kerja lebih nyaman.',
  },
  {
    key: 'Z',
    code: '04',
    angle: 270,
    title: 'Terbuka untuk Diperbaiki',
    tag: 'ITERASI',
    note: 'Tidak ada halaman yang langsung sempurna di versi pertama. Masukan dari pengguna, dosen, atau rekan tim selalu jadi bahan untuk merapikan versi berikutnya.',
  },
] as const;

const DIAL_TICKS = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330] as const;
const PRINCIPLE_KEYS: readonly PrincipleKey[] = ['A', 'M', 'D', 'Z'];

/**
 * Ultra-Light Interactive Vector Atelier Astrolabe Medallion (0 WebGL, 0 Three.js, Retina-sharp on all devices):
 * - Replaces the 574 kB WebGL bundle & startup shader bake with crisp layered SVG + GPU 2D rotation
 *   and zero-rerender pointer specular sheen (`--lx`/`--ly`).
 */
const AtelierAstrolabeCrest: React.FC<{
  activePrinciple: WorkingPrinciple;
  rotationOffset: number;
  onStepPrinciple: () => void;
}> = ({ activePrinciple, rotationOffset, onStepPrinciple }) => {
  const prefersReducedMotion = useReducedMotion();
  const canHoverFine = useCanHoverFine();
  const plateRef = useRef<HTMLButtonElement | null>(null);
  const sheenRef = useRef<HTMLSpanElement | null>(null);

  const totalAngle = activePrinciple.angle + rotationOffset;

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!canHoverFine || prefersReducedMotion || !plateRef.current || !sheenRef.current) return;
    const rect = plateRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    sheenRef.current.style.setProperty('--lx', `${px.toFixed(1)}%`);
    sheenRef.current.style.setProperty('--ly', `${py.toFixed(1)}%`);
  };

  const handlePointerLeave = () => {
    if (!sheenRef.current) return;
    sheenRef.current.style.setProperty('--lx', '32%');
    sheenRef.current.style.setProperty('--ly', '26%');
  };

  return (
    <button
      ref={plateRef}
      type="button"
      onClick={onStepPrinciple}
      onPointerMove={canHoverFine ? handlePointerMove : undefined}
      onPointerLeave={canHoverFine ? handlePointerLeave : undefined}
      data-cursor-label="Putar"
      aria-label={`Putar medali AMDZ — prinsip aktif ${activePrinciple.code}: ${activePrinciple.title}`}
      className="group relative aspect-square w-full max-w-[270px] sm:max-w-[300px] rounded-2xl border border-[#E5D0AE]/20 bg-linear-to-b from-[#1E1410] via-[#241914] to-[#1B120E] overflow-hidden shadow-[inset_0_1px_0_rgba(229,208,174,0.16),0_18px_36px_-20px_rgba(8,4,2,0.8)] flex items-center justify-center p-5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E5D0AE] select-none"
    >
      {/* Pointer-Tracked Warm Champagne Studio Sheen (CSS Vars Only, 0 React Re-Renders) */}
      <span
        ref={sheenRef}
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(240px circle at var(--lx, 32%) var(--ly, 26%), rgba(229,208,174,0.22) 0%, rgba(194,152,104,0.08) 42%, transparent 72%)',
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 opacity-75 group-hover:opacity-100"
      />

      {/* Crisp Corner Registration Metadata */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3.5 left-4 font-mono text-[9px] tracking-[0.18em] uppercase text-[#C29868]/85 tabular-nums"
      >
        {activePrinciple.code} · {activePrinciple.key}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3.5 right-4 font-mono text-[9px] tracking-[0.18em] uppercase text-[#B9A38A]/75 tabular-nums"
      >
        {String(((totalAngle % 360) + 360) % 360).padStart(3, '0')}°
      </span>

      {/* Layered Architectural Astrolabe SVG */}
      <svg
        viewBox="0 0 240 240"
        className="relative z-10 w-full h-full max-w-[228px] max-h-[228px] overflow-visible"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="amdz-champagne-metal" x1="20%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#FAF6F0" />
            <stop offset="48%" stopColor="#E5D0AE" />
            <stop offset="100%" stopColor="#C29868" />
          </linearGradient>
          <linearGradient id="amdz-walnut-plinth" x1="15%" y1="15%" x2="85%" y2="85%">
            <stop offset="0%" stopColor="#302119" />
            <stop offset="55%" stopColor="#241914" />
            <stop offset="100%" stopColor="#1B120E" />
          </linearGradient>
        </defs>

        {/* Outer Rotating Degree Dial (`rotate` GPU transform synced to A/M/D/Z principle) */}
        <motion.g
          animate={{ rotate: prefersReducedMotion ? 0 : totalAngle }}
          transition={{ duration: 0.65, ease: EASE_LUXURY }}
          style={{ originX: '120px', originY: '120px' }}
        >
          <circle
            cx="120"
            cy="120"
            r="104"
            stroke="#C29868"
            strokeOpacity="0.45"
            strokeWidth="1.15"
          />
          <circle
            cx="120"
            cy="120"
            r="96"
            stroke="#E5D0AE"
            strokeOpacity="0.22"
            strokeWidth="0.75"
            strokeDasharray="16 14"
          />
          {DIAL_TICKS.map((deg, idx) => (
            <line
              key={deg}
              x1="120"
              y1={idx % 3 === 0 ? '11' : '15'}
              x2="120"
              y2="22"
              stroke={idx % 3 === 0 ? '#E5D0AE' : '#C29868'}
              strokeOpacity={idx % 3 === 0 ? '0.88' : '0.45'}
              strokeWidth={idx % 3 === 0 ? '1.6' : '1'}
              strokeLinecap="round"
              transform={`rotate(${deg} 120 120)`}
            />
          ))}
          {/* Active Cardinal Marker Diamond */}
          <polygon points="120,6 124,11 120,16 116,11" fill="#E5D0AE" />
        </motion.g>

        {/* Counter-Rotating Inner Champagne Meridian Ring */}
        <motion.g
          animate={{ rotate: prefersReducedMotion ? 0 : -totalAngle * 0.65 }}
          transition={{ duration: 0.72, ease: EASE_LUXURY }}
          style={{ originX: '120px', originY: '120px' }}
        >
          <circle
            cx="120"
            cy="120"
            r="80"
            stroke="#E5D0AE"
            strokeOpacity="0.34"
            strokeWidth="0.95"
            strokeDasharray="96 28 42 28"
          />
        </motion.g>

        {/* Chamfered Octagonal Dark-Walnut Plinth */}
        <polygon
          points="84,60 156,60 180,84 180,156 156,180 84,180 60,156 60,84"
          fill="url(#amdz-walnut-plinth)"
          stroke="#E5D0AE"
          strokeOpacity="0.36"
          strokeWidth="1.25"
        />
        <polygon
          points="88,68 152,68 172,88 172,152 152,172 88,172 68,152 68,88"
          stroke="#C29868"
          strokeOpacity="0.28"
          strokeWidth="0.85"
        />

        {/* Sculpted Brushed-Champagne Geometric `A` Monogram */}
        <path
          d="M84 156 L120 80 L156 156 M97 132 H143"
          stroke="url(#amdz-champagne-metal)"
          strokeWidth="5.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <polygon points="120,141 126,147 120,153 114,147" fill="#E5D0AE" />
        <circle cx="120" cy="80" r="2.2" fill="#FAF6F0" />
      </svg>
    </button>
  );
};

/**
 * Warm Human-Craft "Maker's Note / Cara Kerja" Section on Deep Roasted Chocolate:
 * - Zero-WebGL Interactive Vector Astrolabe Medallion (`0 kB` Three.js, instant render, Retina-sharp)
 *   synchronized with the `A · M · D · Z` principles and 4 borderless hairline working principles.
 */
export const AmdzBrandPhilosophy: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [activeKey, setActiveKey] = useState<PrincipleKey>('A');
  const [rotationOffset, setRotationOffset] = useState<number>(0);

  const activePrinciple =
    WORKING_PRINCIPLES.find((item) => item.key === activeKey) ?? WORKING_PRINCIPLES[0];

  const handleStepPrinciple = () => {
    const nextIdx = (PRINCIPLE_KEYS.indexOf(activeKey) + 1) % PRINCIPLE_KEYS.length;
    setActiveKey(PRINCIPLE_KEYS[nextIdx]);
  };

  return (
    <section
      data-cursor-tone="dark"
      aria-label="Catatan Pembuat dan Cara Kerja AMDZ"
      className="cv-section relative bg-[#241914] text-[#FAF6F0] py-14 sm:py-18 lg:py-22 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-x-clip"
    >
      <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto space-y-10 lg:space-y-12">
        <HairlineRule tone="champagne" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* LEFT: Interactive Vector Astrolabe Medallion + Crest Tabs + Honest Maker's Note */}
          <Reveal variant="up" className="lg:col-span-5 space-y-6 lg:pr-4">
            <div className="flex items-center justify-between gap-3 font-mono text-[10.5px] tracking-[0.22em] uppercase">
              <span className="text-[#C29868]">CATATAN PEMBUAT · CARA KERJA</span>
              <span className="text-[#B9A38A]/75 tabular-nums">AMDZ</span>
            </div>

            <div className="flex flex-col items-center sm:items-start gap-2.5">
              <AtelierAstrolabeCrest
                activePrinciple={activePrinciple}
                rotationOffset={rotationOffset}
                onStepPrinciple={handleStepPrinciple}
              />

              <div className="w-full max-w-[270px] sm:max-w-[300px] flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[9.5px] tracking-[0.15em] uppercase text-[#B9A38A]/85">
                  Klik medali · Vektor interaktif
                </span>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRotationOffset((deg) => deg + 90)}
                    aria-label="Putar dial medali 90 derajat"
                    className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-full border border-[#E5D0AE]/22 bg-[#1B120E] text-[#E5D0AE]/88 hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[9px] tracking-[0.12em] uppercase transition-colors cursor-pointer"
                  >
                    <RotateCw className="size-2.5" aria-hidden="true" />
                    <span>Putar</span>
                  </button>
                  {rotationOffset !== 0 && (
                    <button
                      type="button"
                      onClick={() => setRotationOffset(0)}
                      aria-label="Atur ulang posisi dial medali"
                      className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-full border border-[#E5D0AE]/22 bg-[#1B120E] text-[#E5D0AE]/88 hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[9px] tracking-[0.12em] uppercase transition-colors cursor-pointer"
                    >
                      <RotateCcw className="size-2.5" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>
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
