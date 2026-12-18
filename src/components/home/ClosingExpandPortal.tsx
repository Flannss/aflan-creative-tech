import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowRight, ArrowUpRight, FileText } from 'lucide-react';
import { CanvasPaperTexture } from '@/components/motion/CanvasPaperTexture';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { contactData } from '@/data/contact';
import { openCvModal } from '@/data/cv';
import { useMediaQuery } from '@/hooks/useMediaQuery';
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
  const disableMotion = Boolean(prefersReducedMotion);
  const enableParallax = isTabletOrDesktop && !disableMotion;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 92%', 'center 58%'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.35,
  });

  const plateScale = useTransform(
    smoothProgress,
    [0, 1],
    disableMotion ? [1, 1] : [0.96, 1],
  );
  const plateOpacity = useTransform(
    smoothProgress,
    [0, 1],
    disableMotion ? [1, 1] : [0.8, 1],
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Ajakan kolaborasi dan kontak"
      className="relative bg-[#211814] text-[#F6F1E9] pt-20 sm:pt-28 pb-16 sm:pb-24 px-5 sm:px-7 md:px-10 lg:px-12 border-t border-[#453227]/75 overflow-x-clip"
    >
      <CanvasPaperTexture tone="dark" />

      {/* Subtle Warm God Rays (GPU-only diagonal shafts) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          style={{
            background:
              'linear-gradient(125deg, rgba(223,200,166,0.07) 0%, rgba(176,137,96,0.03) 38%, transparent 70%)',
          }}
          className="aflan-god-ray-primary absolute -top-1/3 -left-1/4 w-[78%] h-[150%]"
        />
        <div
          style={{
            background:
              'linear-gradient(132deg, rgba(223,200,166,0.05) 0%, rgba(138,109,75,0.02) 40%, transparent 72%)',
          }}
          className="aflan-god-ray-secondary absolute -top-1/4 right-[-15%] w-[60%] h-[140%]"
        />
      </div>

      <motion.div
        style={{ scale: plateScale, opacity: plateOpacity }}
        className="relative z-10 max-w-[1200px] mx-auto will-change-[transform,opacity]"
      >
        <SpotlightCard
          tone="dark"
          className="rounded-2xl bg-[#33241C] border border-[#B08960]/38 px-6 py-12 sm:px-12 sm:py-16 md:py-20 text-center shadow-[0_26px_64px_rgba(10,6,4,0.44)]"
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

          {/* Fine Inset Champagne Architectural Hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 sm:inset-3.5 rounded-xl border border-[#DFC8A6]/15"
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
                    progress={smoothProgress}
                    active={enableParallax}
                  />
                ))}
              </span>
            </p>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light leading-[1.12] text-[#F6F1E9]">
              Punya proyek web atau peluang magang?
            </h2>

            <p className="font-sans text-sm sm:text-base text-[#EAE0D0]/84 leading-[1.7] max-w-lg mx-auto">
              Boleh langsung kirim pesan untuk diskusi frontend, desain antarmuka, atau kesempatan magang Software QA.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <MagneticButton maxPull={7}>
                <Link
                  to="/contact"
                  data-cursor-label="TALK"
                  onMouseEnter={() => prefetchRoute('/contact')}
                  onFocus={() => prefetchRoute('/contact')}
                  onTouchStart={() => prefetchRoute('/contact')}
                  className="group inline-flex items-center gap-2 min-h-[46px] px-6 py-3 rounded-full bg-linear-to-r from-[#DFC8A6] to-[#B08960] text-[#211814] font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:opacity-95 active:scale-[0.98] transition-all duration-300 shadow-[0_12px_30px_rgba(10,6,4,0.34)]"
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
                  className="inline-flex items-center gap-2 min-h-[46px] px-5 py-3 rounded-full border border-[#DFC8A6]/40 bg-[#211814]/65 text-[#F6F1E9] hover:border-[#DFC8A6] hover:text-[#DFC8A6] active:scale-[0.98] font-mono text-[11px] tracking-[0.15em] uppercase transition-all duration-300 cursor-pointer"
                >
                  <FileText className="size-3.5 text-[#DFC8A6]" aria-hidden="true" />
                  <span>Lihat &amp; Unduh CV</span>
                </button>
              </MagneticButton>

              <MagneticButton maxPull={6}>
                <a
                  href={contactData.linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="OPEN"
                  className="group inline-flex items-center gap-1.5 min-h-[46px] px-5 py-3 rounded-full border border-[#DFC8A6]/30 bg-transparent text-[#EAE0D0] hover:border-[#DFC8A6] hover:text-[#F6F1E9] active:scale-[0.98] font-mono text-[11px] tracking-[0.15em] uppercase transition-all duration-300"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight
                    className="size-3.5 text-[#DFC8A6] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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
