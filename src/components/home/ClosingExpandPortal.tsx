import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, ArrowUpRight, FileText } from 'lucide-react';
import { contactData } from '@/data/contact';
import { openCvModal } from '@/data/cv';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { prefetchRoute } from '@/utils/routePrefetch';

const LIQUID_SPRING = { stiffness: 110, damping: 24, mass: 0.35 } as const;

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
      {/* Subtle Architectural Drafting Lines */}
      <line x1="16" y1="22" x2="344" y2="22" strokeOpacity="0.22" strokeDasharray="3 6" />
      <line x1="16" y1="98" x2="344" y2="98" strokeOpacity="0.22" strokeDasharray="3 6" />
      {/* A */}
      <path d="M40 94 L62 26 L84 94 M48 70 H76" />
      {/* M */}
      <path d="M114 94 V26 L138 66 L162 26 V94" />
      {/* D */}
      <path d="M194 26 V94 H214 C236 94 244 79 244 60 C244 41 236 26 214 26 Z" />
      {/* Z */}
      <path d="M272 26 H316 L272 94 H316" />
    </g>
  </svg>
);

const ClosingActionRow: React.FC = () => (
  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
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

    <button
      type="button"
      onClick={openCvModal}
      data-cursor-label="CV"
      className="inline-flex items-center gap-2 min-h-[46px] px-5 py-3 rounded-full border border-[#DFC8A6]/40 bg-[#211814]/65 text-[#F6F1E9] hover:border-[#DFC8A6] hover:text-[#DFC8A6] active:scale-[0.98] font-mono text-[11px] tracking-[0.15em] uppercase transition-all duration-300 cursor-pointer"
    >
      <FileText className="size-3.5 text-[#DFC8A6]" aria-hidden="true" />
      <span>Lihat &amp; Unduh CV</span>
    </button>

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
  </div>
);

const DesktopClosingExpandPortal: React.FC = () => {
  const portalRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: portalRef,
    offset: ['start start', 'end end'],
  });
  const smoothProgress = useSpring(scrollYProgress, LIQUID_SPRING);

  // Flanking words part gracefully outward as the Warm Walnut Atelier plate blooms
  const leftWordX = useTransform(smoothProgress, [0, 0.56], ['0vw', '-22vw']);
  const rightWordX = useTransform(smoothProgress, [0, 0.56], ['0vw', '22vw']);
  const wordsOpacity = useTransform(smoothProgress, [0, 0.32, 0.56], [1, 0.72, 0]);

  const frameScale = useTransform(smoothProgress, [0, 0.72], [0.36, 1]);
  const watermarkOpacity = useTransform(smoothProgress, [0, 0.45, 0.78], [0.42, 0.24, 0.08]);

  // Masked headline rise + CTA settle
  const headlineY = useTransform(smoothProgress, [0.48, 0.82], ['100%', '0%']);
  const headlineOpacity = useTransform(smoothProgress, [0.48, 0.76], [0, 1]);
  const contentOpacity = useTransform(smoothProgress, [0.56, 0.86], [0, 1]);
  const contentY = useTransform(smoothProgress, [0.56, 0.86], [18, 0]);

  return (
    <section
      ref={portalRef}
      aria-label="Ajakan kolaborasi dan kontak"
      className="relative h-[145vh] bg-[#211814] border-t border-[#453227]/75"
    >
      <div className="sticky top-0 h-[100dvh] flex items-center justify-center overflow-x-clip px-6 lg:px-10">
        {/* Left Flanking Champagne Word (`MARI`) */}
        <motion.span
          aria-hidden="true"
          style={{ x: leftWordX, opacity: wordsOpacity }}
          className="pointer-events-none select-none absolute right-[calc(50%+min(18.5vw,255px))] z-10 font-serif text-5xl xl:text-7xl font-light tracking-[0.14em] uppercase text-[#DFC8A6] will-change-[transform,opacity]"
        >
          MARI
        </motion.span>

        {/* Right Flanking Champagne Word (`BERKARYA`) */}
        <motion.span
          aria-hidden="true"
          style={{ x: rightWordX, opacity: wordsOpacity }}
          className="pointer-events-none select-none absolute left-[calc(50%+min(18.5vw,255px))] z-10 font-serif text-5xl xl:text-7xl font-light tracking-[0.14em] uppercase text-[#DFC8A6] will-change-[transform,opacity]"
        >
          BERKARYA
        </motion.span>

        {/* Central Expanding Warm Walnut Architectural Atelier Frame (Zero Stretched Photo) */}
        <motion.div
          style={{ scale: frameScale }}
          className="relative w-[min(90vw,1280px)] h-[70vh] max-h-[600px] rounded-[28px] bg-[#33241C] border border-[#B08960]/40 overflow-hidden shadow-[0_32px_80px_rgba(10,6,4,0.48)] flex items-center justify-center will-change-transform"
        >
          {/* Static Warm Bronze Radial Light */}
          <div
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(ellipse 68% 58% at 50% 18%, rgba(223,200,166,0.16) 0%, rgba(176,137,96,0.06) 46%, transparent 78%)',
            }}
            className="pointer-events-none absolute inset-0"
          />

          {/* Fine Inset Champagne Architectural Hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3.5 rounded-[20px] border border-[#DFC8A6]/16"
          />

          {/* Subtle Etched AMDZ Geometric Monogram Watermark */}
          <motion.div
            style={{ opacity: watermarkOpacity }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center px-10 will-change-[opacity]"
          >
            <EtchedAmdzWatermark className="w-[min(74%,560px)] h-auto" />
          </motion.div>
        </motion.div>

        {/* Masked Closing Headline & 3 Balanced Actions */}
        <div className="absolute inset-0 z-20 flex items-center justify-center px-8 pointer-events-none">
          <div className="pointer-events-auto max-w-2xl mx-auto text-center space-y-5">
            <motion.p
              style={{ opacity: contentOpacity, y: contentY }}
              className="font-mono text-[10px] sm:text-[11px] tracking-[0.24em] uppercase text-[#DFC8A6] will-change-[transform,opacity]"
            >
              KOLABORASI · PURWOKERTO
            </motion.p>

            <div className="overflow-hidden">
              <motion.h2
                style={{ y: headlineY, opacity: headlineOpacity }}
                className="font-serif text-4xl xl:text-5xl font-light leading-[1.12] text-[#F6F1E9] will-change-[transform,opacity]"
              >
                Punya proyek web atau peluang magang?
              </motion.h2>
            </div>

            <motion.div
              style={{ opacity: contentOpacity, y: contentY }}
              className="space-y-5 will-change-[transform,opacity]"
            >
              <p className="font-sans text-sm xl:text-base text-[#EAE0D0]/86 leading-relaxed max-w-lg mx-auto">
                Boleh langsung kirim pesan untuk diskusi frontend, desain antarmuka, atau kesempatan magang Software QA.
              </p>
              <ClosingActionRow />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * Expanding Atelier Closing Portal (`#211814` Warm Espresso -> `Footer`):
 * - Desktop (`>=1024px`): Spring-damped `145vh` sticky showcase expanding a Warm Walnut
 *   architectural plate (`scale: 0.36 -> 1.0`, etched AMDZ hairline, zero stretched photo)
 *   flanked by parting Champagne `MARI` & `BERKARYA`.
 * - Mobile & Tablet (`<1024px`) / reduced motion: Single-viewport compact Warm Walnut card.
 */
export const ClosingExpandPortal: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  if (isDesktop && !prefersReducedMotion) {
    return <DesktopClosingExpandPortal />;
  }

  return (
    <section
      aria-label="Ajakan kolaborasi dan kontak"
      className="relative bg-[#211814] text-[#F6F1E9] py-14 sm:py-20 px-5 sm:px-7 md:px-10 border-t border-[#453227]/75 overflow-x-clip"
    >
      <div className="relative max-w-[1200px] mx-auto rounded-2xl bg-[#33241C] border border-[#B08960]/38 px-6 py-12 sm:px-12 sm:py-16 text-center overflow-hidden shadow-[0_24px_60px_rgba(10,6,4,0.42)]">
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 68% 60% at 50% 0%, rgba(223,200,166,0.14) 0%, rgba(176,137,96,0.05) 48%, transparent 78%)',
          }}
          className="pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 sm:inset-3.5 rounded-xl border border-[#DFC8A6]/15"
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-10 px-6">
          <EtchedAmdzWatermark className="w-[min(85%,420px)] h-auto" />
        </div>

        <div className="relative z-10 max-w-xl mx-auto space-y-5">
          <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.24em] uppercase text-[#DFC8A6]">
            MARI BERKARYA · PURWOKERTO
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-light leading-[1.12] text-[#F6F1E9]">
            Punya proyek web atau peluang magang?
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#EAE0D0]/84 leading-relaxed">
            Boleh langsung kirim pesan untuk diskusi frontend, desain antarmuka, atau kesempatan magang Software QA.
          </p>
          <ClosingActionRow />
        </div>
      </div>
    </section>
  );
};
