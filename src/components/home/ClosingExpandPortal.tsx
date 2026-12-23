import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowRight, ArrowUpRight, FileText } from 'lucide-react';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { contactData } from '@/data/contact';
import { openCvModal } from '@/data/cv';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useSpecularBorder } from '@/hooks/useSpecularBorder';
import { prefetchRoute } from '@/utils/routePrefetch';

const EYEBROW_CHARS = Array.from('MARI BERKARYA');
const EYEBROW_DEPTHS = [-5, 4, -3, 6, 0, -4, 5, -6, 3, -4, 6, -3, 5] as const;

const ParallaxEyebrowChar: React.FC<{
  char: string;
  depth: number;
  progress: MotionValue<number>;
  active: boolean;
}> = ({ char, depth, progress, active }) => {
  const y = useTransform(progress, [0, 1], active ? [depth, -depth * 0.6] : [0, 0]);
  if (char === ' ') {
    return <span className="inline-block w-[0.55em]" aria-hidden="true" />;
  }
  return (
    <motion.span style={{ y }} className="inline-block will-change-transform">
      {char}
    </motion.span>
  );
};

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
 * Single-Viewport Architectural Closing Stage (`#211814` right beneath `AmdzBrandPhilosophy`):
 * - Eliminates the empty `145vh` sticky void completely.
 * - Combines Warm God Rays, Letter Parallax on `MARI BERKARYA`, Spotlight Hover on the Warm Walnut
 *   atelier plate (`scale: 0.96 -> 1`), etched AMDZ hairline, and MagneticButton CTAs.
 */
export const ClosingExpandPortal: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isTabletOrDesktop = useMediaQuery('(min-width: 768px)');
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const specularProps = useSpecularBorder();
  const disableMotion = Boolean(prefersReducedMotion);
  const enableParallax = isTabletOrDesktop && !disableMotion;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 92%', 'end start'],
  });

  const plateScale = useTransform(
    scrollYProgress,
    [0, 0.36, 0.72, 1],
    disableMotion ? [1, 1, 1, 1] : isDesktop ? [0.95, 1, 1, 0.985] : [0.96, 1, 1, 1],
  );
  const plateY = useTransform(
    scrollYProgress,
    [0, 0.36, 0.72, 1],
    disableMotion ? [0, 0, 0, 0] : isDesktop ? [18, 0, 0, 10] : [14, 0, 0, 0],
  );
  const plateOpacity = useTransform(
    scrollYProgress,
    [0, 0.32, 0.85, 1],
    disableMotion ? [1, 1, 1, 1] : [0.82, 1, 1, 0.94],
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Ajakan kolaborasi dan kontak"
      className="relative bg-[#241914] text-[#FAF6F0] pt-14 sm:pt-22 pb-16 sm:pb-24 px-5 sm:px-7 md:px-10 lg:px-12 overflow-hidden"
    >
      <CalmBackdrop variant="silk-caustic" tone="dark" />

      <motion.div
        {...specularProps}
        style={{ scale: plateScale, y: plateY, opacity: plateOpacity }}
        className="relative z-10 max-w-[1200px] mx-auto will-change-[transform,opacity]"
      >
        <SpotlightCard
          tone="dark"
          className="surface-atelier-bevel specular-card rounded-2xl px-6 py-12 sm:px-12 sm:py-16 md:py-20 text-center"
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
            {/* Letter Parallax Eyebrow */}
            <p
              aria-label="Mari Berkarya"
              className="font-mono text-[10px] sm:text-[11px] tracking-[0.26em] uppercase text-[#DFC8A6]"
            >
              <span aria-hidden="true" className="inline-flex items-center justify-center">
                {EYEBROW_CHARS.map((char, idx) => (
                  <ParallaxEyebrowChar
                    key={`${char}-${idx}`}
                    char={char}
                    depth={EYEBROW_DEPTHS[idx % EYEBROW_DEPTHS.length]}
                    progress={scrollYProgress}
                    active={enableParallax}
                  />
                ))}
              </span>
            </p>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light leading-[1.12] text-[#F6F1E9]">
              Punya proyek web atau peluang magang?
            </h2>

            <p className="font-sans text-sm sm:text-base text-[#EAE0D0]/84 leading-[1.7] max-w-lg mx-auto">
              Silakan kirim pesan jika ingin berdiskusi soal pengembangan website, desain antarmuka, pengujian Software QA, atau peluang magang.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <MagneticButton maxPull={7}>
                <Link
                  to="/contact"
                  data-cursor-label="TALK"
                  onMouseEnter={() => prefetchRoute('/contact')}
                  onFocus={() => prefetchRoute('/contact')}
                  onTouchStart={() => prefetchRoute('/contact')}
                  className="btn-atelier-primary group inline-flex items-center gap-2 min-h-[46px] px-6 py-3 rounded-full bg-linear-to-r from-[#E5D0AE] to-[#C29868] text-[#241914] font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:opacity-95 transition-all duration-300 shadow-[0_12px_30px_rgba(10,6,4,0.34)]"
                >
                  <span>Mulai Obrolan</span>
                  <ArrowRight
                    className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </MagneticButton>

              <MagneticButton maxPull={6}>
                <button
                  type="button"
                  onClick={openCvModal}
                  data-cursor-label="CV"
                  className="btn-atelier-ghost inline-flex items-center gap-2 min-h-[46px] px-5 py-3 rounded-full border border-[#E5D0AE]/40 bg-[#241914]/70 text-[#FAF6F0] hover:border-[#E5D0AE] hover:text-[#E5D0AE] font-mono text-[11px] tracking-[0.15em] uppercase transition-all duration-300 cursor-pointer"
                >
                  <FileText className="size-3.5 text-[#E5D0AE]" aria-hidden="true" />
                  <span>Lihat &amp; Unduh CV</span>
                </button>
              </MagneticButton>

              <MagneticButton maxPull={6}>
                <a
                  href={contactData.linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="OPEN"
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
