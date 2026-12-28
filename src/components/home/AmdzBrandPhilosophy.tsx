import React, { useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import {
  HairlineRule,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/Reveal';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { TextReveal } from '@/components/motion/TextReveal';
import { useCanHoverFine } from '@/hooks/useMediaQuery';
import { EASE_LUXURY } from '@/utils/motion';

type PillarId = 'A' | 'M' | 'D' | 'Z';

interface BrandPillar {
  id: PillarId;
  code: string;
  title: string;
  tag: string;
  coordLabel: string;
  description: string;
}

const BRAND_PILLARS: readonly BrandPillar[] = [
  {
    id: 'A',
    code: '01',
    title: 'A · Precision Architecture',
    tag: 'STRUKTUR',
    coordLabel: 'AXIS 01 · APEX & BASELINE',
    description:
      'Pondasi kode disusun rapi dari awal—komponen React, tipe data TypeScript, sampai tata letak responsif tetap ringan dirawat.',
  },
  {
    id: 'M',
    code: '02',
    title: 'M · Modular Craft',
    tag: 'KOMPONEN',
    coordLabel: 'AXIS 02 · DUAL PEAKS',
    description:
      'Setiap bagian antarmuka dibuat modular supaya bisa dipakai ulang lintas halaman tanpa tumpang-tindih gaya maupun logika.',
  },
  {
    id: 'D',
    code: '03',
    title: 'D · Measured Discipline',
    tag: 'PENGUJIAN QA',
    coordLabel: 'AXIS 03 · CALIBRATED ARC',
    description:
      'Kebiasaan Software QA dipakai di tiap rilis: cek kondisi batas, uji di tiga ukuran layar, dan catat bukti visual saat ada bug.',
  },
  {
    id: 'Z',
    code: '04',
    title: 'Z · Continuity',
    tag: 'BERKELANJUTAN',
    coordLabel: 'AXIS 04 · DIAGONAL LINK',
    description:
      'Belajar terus dari proyek nyata—menghubungkan ilmu kuliah TI, magang industri, studio kecil, dan alur kerja AI secara terukur.',
  },
] as const;

const PILLAR_ORDER: readonly PillarId[] = ['A', 'M', 'D', 'Z'];

/**
 * Interactive Architectural Dissection of the `AMDZ` Identity Mark:
 * - Hovering or clicking any pillar (`A`, `M`, `D`, `Z`) highlights its exact geometric
 *   strokes, vertex nodes, and coordinate callouts on the blueprint SVG emblem.
 */
export const AmdzBrandPhilosophy: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const canHoverFine = useCanHoverFine();
  const enableSpotlight = canHoverFine && !prefersReducedMotion;

  const [activeId, setActiveId] = useState<PillarId>('A');
  const [plateHovered, setPlateHovered] = useState(false);

  const pctX = useMotionValue(50);
  const pctY = useMotionValue(50);
  const smoothX = useSpring(pctX, { stiffness: 150, damping: 24 });
  const smoothY = useSpring(pctY, { stiffness: 150, damping: 24 });
  const stageSpotlight = useMotionTemplate`radial-gradient(280px circle at ${smoothX}% ${smoothY}%, rgba(223,201,168,0.16) 0%, rgba(176,135,94,0.08) 46%, transparent 74%)`;

  const activePillar =
    BRAND_PILLARS.find((p) => p.id === activeId) ?? BRAND_PILLARS[0];

  const handleStageMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!enableSpotlight) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pctX.set(((e.clientX - rect.left) / Math.max(1, rect.width)) * 100);
    pctY.set(((e.clientY - rect.top) / Math.max(1, rect.height)) * 100);
  };

  return (
    <section
      data-cursor-tone="dark"
      aria-label="Filosofi Logo Brand AMDZ"
      className="cv-section relative bg-[#241914] text-ivory py-12 sm:py-16 lg:py-20 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-x-clip"
    >
      <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto space-y-10 lg:space-y-12">
        <HairlineRule tone="champagne" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* LEFT: Bespoke Interactive AMDZ Architectural Blueprint Emblem */}
          <Reveal variant="clip" className="lg:col-span-5">
            <button
              type="button"
              onClick={() => {
                const nextIdx = (PILLAR_ORDER.indexOf(activeId) + 1) % PILLAR_ORDER.length;
                setActiveId(PILLAR_ORDER[nextIdx]);
              }}
              onMouseMove={handleStageMouseMove}
              onMouseEnter={() => setPlateHovered(true)}
              onMouseLeave={() => setPlateHovered(false)}
              aria-label="Ganti sorotan geometri monogram AMDZ"
              className="surface-atelier-bevel group relative w-full text-left text-ivory rounded-2xl p-5 sm:p-6 overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-champagne"
            >
              {enableSpotlight && (
                <motion.div
                  aria-hidden="true"
                  style={{ background: stageSpotlight }}
                  animate={{ opacity: plateHovered ? 1 : 0 }}
                  transition={{ duration: 0.3, ease: EASE_LUXURY }}
                  className="pointer-events-none absolute inset-0 z-10"
                />
              )}

              <div className="relative z-20 flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.2em] uppercase">
                <span className="text-champagne">BLUEPRINT · AMDZ</span>
                <span className="text-brass tabular-nums">
                  {activePillar.code} / 04 · {activePillar.id}
                </span>
              </div>

              {/* Bespoke 4-Letter Geometric Dissection SVG inside Recessed Architectural Well */}
              <div className="surface-inset-well relative z-20 my-4 aspect-[16/10] max-h-[320px] rounded-xl flex items-center justify-center overflow-hidden">
                <svg
                  viewBox="0 0 360 220"
                  className="w-full h-full"
                  aria-hidden="true"
                >
                  {/* Etched Axis Coordinate Labels */}
                  <g fill="#C4AB90" fillOpacity="0.45" fontSize="7" fontFamily="IBM Plex Mono, monospace">
                    <text x="26" y="34">Y+60</text>
                    <text x="26" y="164">Y-00</text>
                    <text x="314" y="34" textAnchor="end">X:360</text>
                  </g>
                  {/* Drafting Grid & Horizontal Guide Hairlines */}
                  <g stroke="#DFC8A6" strokeOpacity="0.11" strokeWidth="0.75">
                    <line x1="20" y1="60" x2="340" y2="60" strokeDasharray="3 5" />
                    <line x1="20" y1="110" x2="340" y2="110" strokeDasharray="2 6" />
                    <line x1="20" y1="160" x2="340" y2="160" strokeDasharray="3 5" />
                    <line x1="100" y1="24" x2="100" y2="196" strokeDasharray="2 6" />
                    <line x1="180" y1="24" x2="180" y2="196" strokeDasharray="2 6" />
                    <line x1="260" y1="24" x2="260" y2="196" strokeDasharray="2 6" />
                  </g>

                  {/* Outer Corner Drafting Ticks */}
                  <g stroke="#B98D61" strokeOpacity="0.45" strokeWidth="1">
                    <path d="M22 36V22H36" fill="none" />
                    <path d="M338 36V22H324" fill="none" />
                    <path d="M22 184V198H36" fill="none" />
                    <path d="M338 184V198H324" fill="none" />
                  </g>

                  {/* LETTER A — Precision Architecture */}
                  <g>
                    <motion.path
                      d="M36 160 L60 60 L84 160 M45 124 H75"
                      fill="none"
                      stroke="#DFC8A6"
                      strokeOpacity={activeId === 'A' ? 0.25 : 0.24}
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={prefersReducedMotion ? false : { pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: 0.72, delay: 0.04, ease: EASE_LUXURY }}
                    />
                    {activeId === 'A' && (
                      <motion.path
                        key="stroke-A"
                        d="M36 160 L60 60 L84 160 M45 124 H75"
                        fill="none"
                        stroke="#FAF3E6"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.55, ease: EASE_LUXURY }}
                      />
                    )}
                    <circle cx="60" cy="60" r={activeId === 'A' ? 3.8 : 2} fill={activeId === 'A' ? '#DFC8A6' : '#8A6D4B'} />
                    <circle cx="36" cy="160" r={activeId === 'A' ? 2.8 : 1.6} fill={activeId === 'A' ? '#DFC8A6' : '#8A6D4B'} />
                    <circle cx="84" cy="160" r={activeId === 'A' ? 2.8 : 1.6} fill={activeId === 'A' ? '#DFC8A6' : '#8A6D4B'} />
                    <text x="60" y="182" textAnchor="middle" fill={activeId === 'A' ? '#DFC8A6' : '#8A6D4B'} fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                      01·A
                    </text>
                  </g>

                  {/* LETTER M — Modular Craft */}
                  <g>
                    <motion.path
                      d="M114 160 V60 L140 118 L166 60 V160"
                      fill="none"
                      stroke="#DFC8A6"
                      strokeOpacity={activeId === 'M' ? 0.25 : 0.24}
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={prefersReducedMotion ? false : { pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: 0.72, delay: 0.12, ease: EASE_LUXURY }}
                    />
                    {activeId === 'M' && (
                      <motion.path
                        key="stroke-M"
                        d="M114 160 V60 L140 118 L166 60 V160"
                        fill="none"
                        stroke="#FAF3E6"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.55, ease: EASE_LUXURY }}
                      />
                    )}
                    <circle cx="114" cy="60" r={activeId === 'M' ? 3.2 : 1.8} fill={activeId === 'M' ? '#DFC8A6' : '#8A6D4B'} />
                    <circle cx="140" cy="118" r={activeId === 'M' ? 3.8 : 2} fill={activeId === 'M' ? '#DFC8A6' : '#8A6D4B'} />
                    <circle cx="166" cy="60" r={activeId === 'M' ? 3.2 : 1.8} fill={activeId === 'M' ? '#DFC8A6' : '#8A6D4B'} />
                    <text x="140" y="182" textAnchor="middle" fill={activeId === 'M' ? '#DFC8A6' : '#8A6D4B'} fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                      02·M
                    </text>
                  </g>

                  {/* LETTER D — Measured Discipline */}
                  <g>
                    <motion.path
                      d="M198 60 V160 H220 C246 160 254 138 254 110 C254 82 246 60 220 60 Z"
                      fill="none"
                      stroke="#DFC8A6"
                      strokeOpacity={activeId === 'D' ? 0.25 : 0.24}
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={prefersReducedMotion ? false : { pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: 0.72, delay: 0.2, ease: EASE_LUXURY }}
                    />
                    {activeId === 'D' && (
                      <motion.path
                        key="stroke-D"
                        d="M198 60 V160 H220 C246 160 254 138 254 110 C254 82 246 60 220 60 Z"
                        fill="none"
                        stroke="#FAF3E6"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.55, ease: EASE_LUXURY }}
                      />
                    )}
                    <circle cx="198" cy="60" r={activeId === 'D' ? 2.8 : 1.6} fill={activeId === 'D' ? '#DFC8A6' : '#8A6D4B'} />
                    <circle cx="254" cy="110" r={activeId === 'D' ? 3.8 : 2} fill={activeId === 'D' ? '#DFC8A6' : '#8A6D4B'} />
                    <circle cx="198" cy="160" r={activeId === 'D' ? 2.8 : 1.6} fill={activeId === 'D' ? '#DFC8A6' : '#8A6D4B'} />
                    <text x="224" y="182" textAnchor="middle" fill={activeId === 'D' ? '#DFC8A6' : '#8A6D4B'} fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                      03·D
                    </text>
                  </g>

                  {/* LETTER Z — Continuity */}
                  <g>
                    <motion.path
                      d="M276 60 H324 L276 160 H324"
                      fill="none"
                      stroke="#DFC8A6"
                      strokeOpacity={activeId === 'Z' ? 0.25 : 0.24}
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={prefersReducedMotion ? false : { pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: 0.72, delay: 0.28, ease: EASE_LUXURY }}
                    />
                    {activeId === 'Z' && (
                      <motion.path
                        key="stroke-Z"
                        d="M276 60 H324 L276 160 H324"
                        fill="none"
                        stroke="#FAF3E6"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.55, ease: EASE_LUXURY }}
                      />
                    )}
                    <circle cx="276" cy="60" r={activeId === 'Z' ? 3 : 1.6} fill={activeId === 'Z' ? '#DFC8A6' : '#8A6D4B'} />
                    <circle cx="300" cy="110" r={activeId === 'Z' ? 3.8 : 2} fill={activeId === 'Z' ? '#DFC8A6' : '#8A6D4B'} />
                    <circle cx="324" cy="160" r={activeId === 'Z' ? 3 : 1.6} fill={activeId === 'Z' ? '#DFC8A6' : '#8A6D4B'} />
                    <text x="300" y="182" textAnchor="middle" fill={activeId === 'Z' ? '#DFC8A6' : '#8A6D4B'} fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                      04·Z
                    </text>
                  </g>
                </svg>
              </div>

              <div className="surface-inset-well relative z-20 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.16em] uppercase">
                <span className="inline-flex items-center gap-2 text-ivory/90 truncate">
                  <span className="inline-flex items-center justify-center size-5 rounded bg-[#302119] border border-[#E5D0AE]/35 text-[9.5px] text-champagne font-medium shrink-0">
                    {activePillar.id}
                  </span>
                  <span className="truncate">{activePillar.coordLabel}</span>
                </span>
                <span className="text-champagne shrink-0">{activePillar.tag}</span>
              </div>
            </button>
          </Reveal>

          {/* RIGHT: Interactive 4-Pillar Dissection Tabs */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3.5">
              <p className="font-mono text-[10px] sm:text-xs tracking-[0.22em] uppercase font-medium text-brass">
                FILOSOFI MONOGRAM · AMDZ
              </p>
              <TextReveal
                as="h2"
                className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight leading-[1.08] text-ivory"
                lines={[
                  <>
                    Empat Huruf, <span className="italic text-metallic-champagne">Satu Cara Kerja</span>
                  </>,
                ]}
              />
              <p className="font-sans text-sm sm:text-base text-ivory/80 leading-[1.72] max-w-2xl">
                Diambil dari inisial{' '}
                <span className="font-medium text-ivory">Aflan Mu&apos;afa Dzulfiqar</span>. Klik tiap huruf di bawah untuk melihat garis struktur dan prinsip kerjanya.
              </p>
            </div>

            <StaggerGroup stagger={0.06} delayChildren={0.04} className="space-y-2.5">
              <div
                role="tablist"
                aria-label="Empat pilar filosofi brand AMDZ"
                className="space-y-2.5"
              >
                {BRAND_PILLARS.map((pillar) => {
                  const active = pillar.id === activeId;
                  return (
                    <StaggerItem key={pillar.id}>
                      <SpotlightCard
                        tone="dark"
                        className={`surface-editorial-ledger rounded-r-xl transition-colors duration-250 ${
                          active
                            ? 'bg-espresso/80 border-r border-champagne/35'
                            : 'bg-umber/35'
                        }`}
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveId(pillar.id)}
                          className="relative z-10 w-full min-h-[54px] py-3.5 px-4 sm:px-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                        >
                          <div className="flex items-baseline gap-3.5 sm:gap-5 min-w-0">
                            <span
                              className={`font-mono text-[11px] tracking-[0.2em] shrink-0 transition-colors tabular-nums ${
                                active ? 'text-champagne font-medium' : 'text-brass'
                              }`}
                            >
                              {pillar.code}
                            </span>
                            <span
                              className={`font-serif text-xl sm:text-2xl font-light leading-snug transition-all duration-300 ${
                                active
                                  ? 'text-champagne italic translate-x-1'
                                  : 'text-ivory/85'
                              }`}
                            >
                              {pillar.title}
                            </span>
                          </div>

                          <span
                            className={`font-mono text-[9px] sm:text-[10px] tracking-[0.18em] uppercase shrink-0 ${
                              active ? 'text-champagne' : 'text-taupe'
                            }`}
                          >
                            {pillar.tag}
                          </span>
                        </button>

                        <AnimatePresence initial={false}>
                          {active && (
                            <motion.div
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
                                duration: prefersReducedMotion ? 0.1 : 0.3,
                                ease: EASE_LUXURY,
                              }}
                              className="relative z-10 overflow-hidden"
                            >
                              <p className="pb-4 pt-0.5 pl-4 sm:pl-12 lg:pl-14 pr-5 font-sans text-sm sm:text-[15px] text-ivory/82 leading-[1.7] max-w-2xl">
                                {pillar.description}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </SpotlightCard>
                    </StaggerItem>
                  );
                })}
              </div>
            </StaggerGroup>
          </div>
        </div>
      </div>
    </section>
  );
};
