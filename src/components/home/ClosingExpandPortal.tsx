import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, FileText } from 'lucide-react';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { contactData } from '@/data/contact';
import { openCvModal } from '@/data/cv';
import { useSpecularBorder } from '@/hooks/useSpecularBorder';
import { EASE_LUXURY } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

const EtchedAmdzWatermark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 360 120"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <g
      fill="none"
      stroke="#DFC8A6"
      strokeWidth="1.15"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="16" y1="22" x2="344" y2="22" strokeOpacity="0.22" strokeDasharray="3 6" />
      <line x1="16" y1="98" x2="344" y2="98" strokeOpacity="0.22" strokeDasharray="3 6" />
      <path d="M40 94 L62 26 L84 94 M48 70 H76" />
      <path d="M114 94 V26 L138 66 L162 26 V94" />
      <path d="M194 26 V94 H214 C236 94 244 79 244 60 C244 41 236 26 214 26 Z" />
      <path d="M272 26 H316 L272 94 H316" />
    </g>
  </svg>
);

/**
 * Single-Viewport Architectural Closing Stage (`#241914` right beneath `AmdzBrandPhilosophy`):
 * - Uses one-shot GPU `whileInView` reveal (`once: true`) + `.cv-section` offscreen skip
 *   instead of competing `useScroll` parallax near document bottom.
 */
export const ClosingExpandPortal: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const specularProps = useSpecularBorder();
  const disableMotion = Boolean(prefersReducedMotion);

  return (
    <section
      data-cursor-tone="dark"
      aria-label="Ajakan kolaborasi dan kontak"
      className="cv-section relative bg-[#241914] text-[#FAF6F0] py-12 sm:py-16 lg:py-20 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
    >
      <CalmBackdrop variant="silk-caustic" tone="dark" />

      <motion.div
        {...specularProps}
        initial={disableMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.48, ease: EASE_LUXURY }}
        className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto"
      >
        <SpotlightCard
          tone="dark"
          className="surface-atelier-bevel specular-card rounded-2xl p-5 sm:px-10 sm:py-14 lg:py-18 text-center"
        >
          {/* Subtle Static Warm Bronze Radial Glow */}
          <div
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(ellipse 68% 58% at 50% 0%, rgba(223,200,166,0.14) 0%, rgba(176,137,96,0.05) 48%, transparent 78%)',
            }}
            className="pointer-events-none absolute inset-0"
          />

          {/* Subtle Etched AMDZ Geometric Monogram Watermark */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-10 px-6">
            <EtchedAmdzWatermark className="w-[min(82%,460px)] h-auto" />
          </div>

          <div className="relative z-20 max-w-2xl mx-auto space-y-5">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.26em] uppercase text-[#DFC8A6]">
              TERBUKA UNTUK OBROLAN
            </p>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light leading-[1.12] text-[#F6F1E9]">
              Punya ide web atau butuh bantuan QA?
            </h2>

            <p className="font-sans text-sm sm:text-base text-[#EAE0D0]/84 leading-[1.7] max-w-lg mx-auto">
              Kirim pesan singkat saja kalau ingin ngobrol soal bikin website, desain antarmuka, pengujian Software QA, atau peluang magang.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <MagneticButton maxPull={3}>
                <Link
                  to="/contact"
                  data-cursor-label="Buka"
                  onMouseEnter={() => prefetchRoute('/contact')}
                  onFocus={() => prefetchRoute('/contact')}
                  onTouchStart={() => prefetchRoute('/contact')}
                  className="btn-atelier-primary organic-shimmer group inline-flex items-center gap-2 min-h-[46px] px-6 py-3 rounded-full bg-linear-to-r from-[#E5D0AE] to-[#C29868] text-[#241914] font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:opacity-95 transition-all duration-300 shadow-[0_12px_30px_rgba(10,6,4,0.34)]"
                >
                  <span>Mulai Obrolan</span>
                  <ArrowRight
                    className="size-3.5 transition-transform duration-250 group-hover:translate-x-[3px]"
                    aria-hidden="true"
                  />
                </Link>
              </MagneticButton>

              <MagneticButton maxPull={3}>
                <button
                  type="button"
                  onClick={openCvModal}
                  data-cursor-label="Buka"
                  className="btn-atelier-ghost inline-flex items-center gap-2 min-h-[46px] px-5 py-3 rounded-full border border-[#E5D0AE]/40 bg-[#241914]/70 text-[#FAF6F0] hover:border-[#E5D0AE] hover:text-[#E5D0AE] font-mono text-[11px] tracking-[0.15em] uppercase transition-all duration-300 cursor-pointer"
                >
                  <FileText className="size-3.5 text-[#E5D0AE]" aria-hidden="true" />
                  <span>Lihat &amp; Unduh CV</span>
                </button>
              </MagneticButton>

              <MagneticButton maxPull={3}>
                <a
                  href={contactData.linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="Buka"
                  className="btn-atelier-ghost group inline-flex items-center gap-1.5 min-h-[46px] px-5 py-3 rounded-full border border-[#E5D0AE]/30 bg-transparent text-[#EFE6D8] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[11px] tracking-[0.15em] uppercase transition-all duration-300"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight
                    className="size-3.5 text-[#E5D0AE] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </MagneticButton>
            </div>
          </div>
        </SpotlightCard>
      </motion.div>
    </section>
  );
};
