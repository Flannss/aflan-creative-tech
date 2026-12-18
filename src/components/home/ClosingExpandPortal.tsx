import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight, ArrowUpRight, FileText } from 'lucide-react';
import { contactData } from '@/data/contact';
import { openCvModal } from '@/data/cv';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { prefetchRoute } from '@/utils/routePrefetch';

const ClosingActionRow: React.FC = () => (
  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
    <Link
      to="/contact"
      data-cursor-label="TALK"
      onMouseEnter={() => prefetchRoute('/contact')}
      onFocus={() => prefetchRoute('/contact')}
      onTouchStart={() => prefetchRoute('/contact')}
      className="group inline-flex items-center gap-2 min-h-[46px] px-6 py-3 rounded-full bg-linear-to-r from-[#DFC8A6] to-[#B08960] text-[#211814] font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:opacity-95 active:scale-[0.98] transition-all duration-300 shadow-[0_12px_30px_rgba(12,8,6,0.34)]"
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
      className="inline-flex items-center gap-2 min-h-[46px] px-5 py-3 rounded-full border border-[#DFC8A6]/40 bg-[#211814]/72 text-[#F6F1E9] hover:border-[#DFC8A6] hover:text-[#DFC8A6] active:scale-[0.98] font-mono text-[11px] tracking-[0.15em] uppercase transition-all duration-300 cursor-pointer"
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

  const frameScale = useTransform(scrollYProgress, [0, 0.72], [0.42, 1]);
  const leftWordX = useTransform(scrollYProgress, [0, 0.56], ['0vw', '-18vw']);
  const rightWordX = useTransform(scrollYProgress, [0, 0.56], ['0vw', '18vw']);
  const wordsOpacity = useTransform(scrollYProgress, [0, 0.34, 0.56], [1, 0.72, 0]);

  // Cross-fade opacity onto a static pre-blurred layer (0 per-frame animated filter blur)
  const softBlurOpacity = useTransform(scrollYProgress, [0.34, 0.76], [0, 1]);
  const veilOpacity = useTransform(scrollYProgress, [0.28, 0.78], [0.28, 0.88]);
  const ctaOpacity = useTransform(scrollYProgress, [0.54, 0.84], [0, 1]);
  const ctaY = useTransform(scrollYProgress, [0.54, 0.84], [24, 0]);

  return (
    <section
      ref={portalRef}
      aria-label="Ajakan kolaborasi dan kontak"
      className="relative h-[175vh] bg-[#EAE0D0] border-t border-[#8A6D4B]/20"
    >
      <div className="sticky top-0 h-[100dvh] flex items-center justify-center overflow-x-clip px-6 lg:px-10">
        {/* Left Flanking Display Word (`MARI`) */}
        <motion.span
          aria-hidden="true"
          style={{ x: leftWordX, opacity: wordsOpacity }}
          className="pointer-events-none select-none absolute right-[calc(50%+min(20.5vw,278px))] z-10 font-serif text-5xl xl:text-7xl font-light tracking-[0.14em] uppercase text-[#211814] will-change-[transform,opacity]"
        >
          MARI
        </motion.span>

        {/* Right Flanking Display Word (`BERKARYA`) */}
        <motion.span
          aria-hidden="true"
          style={{ x: rightWordX, opacity: wordsOpacity }}
          className="pointer-events-none select-none absolute left-[calc(50%+min(20.5vw,278px))] z-10 font-serif text-5xl xl:text-7xl font-light tracking-[0.14em] uppercase text-[#211814] will-change-[transform,opacity]"
        >
          BERKARYA
        </motion.span>

        {/* Central GPU-Expanding Warm Atelier Backdrop Frame */}
        <motion.div
          style={{ scale: frameScale }}
          className="relative w-[min(90vw,1220px)] h-[72vh] max-h-[620px] rounded-2xl overflow-hidden border border-[#8A6D4B]/38 bg-[#211814] shadow-[0_30px_76px_rgba(33,24,20,0.32)] will-change-transform"
        >
          {/* Base Sharp Warm-Graded Portrait Layer */}
          <img
            src="/images/aflan.jpeg"
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-[50%_22%] brightness-[0.76] contrast-[1.06] sepia-[0.14]"
          />

          {/* Static Pre-Blurred Soft-Focus Layer Cross-Faded via GPU Opacity Only */}
          <motion.img
            src="/images/aflan.jpeg"
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            style={{ opacity: softBlurOpacity }}
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-[50%_22%] scale-[1.08] blur-md brightness-[0.42] sepia-[0.2] will-change-[opacity]"
          />

          {/* Warm Espresso Atmospheric Veil */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: veilOpacity }}
            className="pointer-events-none absolute inset-0 bg-linear-to-b from-[#211814]/50 via-[#211814]/64 to-[#1A120E]/88 will-change-[opacity]"
          />
        </motion.div>

        {/* Centered Closing Contact Card */}
        <motion.div
          style={{ opacity: ctaOpacity, y: ctaY }}
          className="absolute inset-0 z-20 flex items-center justify-center px-8 pointer-events-none will-change-[transform,opacity]"
        >
          <div className="pointer-events-auto max-w-2xl mx-auto text-center space-y-5">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.24em] uppercase text-[#DFC8A6]">
              KOLABORASI · PURWOKERTO
            </p>
            <h2 className="font-serif text-4xl xl:text-5xl font-light leading-[1.12] text-[#F6F1E9]">
              Punya proyek web atau peluang magang?
            </h2>
            <p className="font-sans text-sm xl:text-base text-[#EAE0D0]/86 leading-relaxed max-w-lg mx-auto">
              Terbuka untuk diskusi proyek frontend, desain antarmuka, atau kesempatan magang Software QA.
            </p>
            <ClosingActionRow />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

/**
 * Scroll-Expand Closing Frame -> Soft-Focus Contact Portal (120 FPS GPU-Only):
 * - Desktop (`>=1024px`): Sticky stage (`h-[175vh]`) expanding `MARI` [Frame] `BERKARYA`.
 * - Mobile & Tablet (`<1024px`) / reduced motion: Single-viewport compact card with 0 scroll listeners.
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
      className="relative bg-[#EAE0D0] py-14 sm:py-18 px-5 sm:px-7 md:px-10 border-t border-[#8A6D4B]/20 overflow-x-clip"
    >
      <div className="relative max-w-[1220px] mx-auto rounded-2xl overflow-hidden border border-[#8A6D4B]/35 bg-[#211814] shadow-[0_24px_56px_rgba(33,24,20,0.24)] px-6 py-14 sm:px-12 sm:py-18 text-center">
        <img
          src="/images/aflan.jpeg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-[50%_22%] scale-[1.08] blur-md brightness-[0.38] sepia-[0.2]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-b from-[#211814]/55 via-[#211814]/65 to-[#1A120E]/88"
        />

        <div className="relative z-10 max-w-xl mx-auto space-y-5">
          <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.24em] uppercase text-[#DFC8A6]">
            MARI BERKARYA · PURWOKERTO
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-light leading-[1.12] text-[#F6F1E9]">
            Punya proyek web atau peluang magang?
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#EAE0D0]/86 leading-relaxed">
            Terbuka untuk diskusi proyek frontend, desain antarmuka, atau kesempatan magang Software QA.
          </p>
          <ClosingActionRow />
        </div>
      </div>
    </section>
  );
};
