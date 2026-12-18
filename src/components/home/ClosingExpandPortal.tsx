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
import { prefetchRoute } from '@/utils/routePrefetch';

/**
 * Calm Single-Viewport Architectural Expand Card (`#211814` Warm Espresso -> `Footer`):
 * - Zero sticky scroll trap, zero stretched/blurred portrait, and zero competing Footer CTA duplication.
 * - Smooth GPU scroll entrance (`scale: 0.94 -> 1`, `opacity: 0.75 -> 1`) on a Warm Walnut (`#33241C`)
 *   plate with fine double Champagne/Bronze hairline framing.
 */
export const ClosingExpandPortal: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const disableMotion = Boolean(prefersReducedMotion);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 92%', 'center 58%'],
  });

  const plateScale = useTransform(
    scrollYProgress,
    [0, 1],
    disableMotion ? [1, 1] : [0.94, 1],
  );
  const plateOpacity = useTransform(
    scrollYProgress,
    [0, 1],
    disableMotion ? [1, 1] : [0.75, 1],
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Ajakan kolaborasi dan kontak"
      className="relative bg-[#211814] text-[#F6F1E9] py-16 sm:py-24 px-5 sm:px-7 md:px-10 lg:px-12 border-t border-[#453227]/75 overflow-x-clip"
    >
      <motion.div
        style={{ scale: plateScale, opacity: plateOpacity }}
        className="relative max-w-[1200px] mx-auto rounded-2xl bg-[#33241C] border border-[#B08960]/35 px-6 py-12 sm:px-12 sm:py-16 md:py-20 text-center overflow-hidden shadow-[0_26px_64px_rgba(12,8,6,0.42)] will-change-[transform,opacity]"
      >
        {/* Subtle Static Warm Radial Depth (Zero Animated Blur) */}
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 68% 60% at 50% 0%, rgba(223,200,166,0.12) 0%, rgba(176,137,96,0.05) 48%, transparent 78%)',
          }}
          className="pointer-events-none absolute inset-0"
        />

        {/* Fine Inset Champagne Hairline Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 sm:inset-3.5 rounded-xl border border-[#DFC8A6]/14"
        />

        <div className="relative z-10 max-w-2xl mx-auto space-y-5">
          <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.24em] uppercase text-[#DFC8A6]">
            KOLABORASI · PURWOKERTO
          </p>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light leading-[1.12] text-[#F6F1E9]">
            Ada proyek web atau rencana kolaborasi?
          </h2>

          <p className="font-sans text-sm sm:text-base text-[#EAE0D0]/84 leading-[1.7] max-w-lg mx-auto">
            Boleh langsung kirim pesan untuk diskusi frontend, desain antarmuka, atau kesempatan magang Software QA.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/contact"
              data-cursor-label="TALK"
              onMouseEnter={() => prefetchRoute('/contact')}
              onFocus={() => prefetchRoute('/contact')}
              onTouchStart={() => prefetchRoute('/contact')}
              className="group inline-flex items-center gap-2 min-h-[46px] px-6 py-3 rounded-full bg-linear-to-r from-[#DFC8A6] to-[#B08960] text-[#211814] font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:opacity-95 active:scale-[0.98] transition-all duration-300 shadow-[0_12px_30px_rgba(12,8,6,0.3)]"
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
              className="group inline-flex items-center gap-1.5 min-h-[46px] px-5 py-3 rounded-full border border-[#DFC8A6]/28 bg-transparent text-[#EAE0D0] hover:border-[#DFC8A6] hover:text-[#F6F1E9] active:scale-[0.98] font-mono text-[11px] tracking-[0.15em] uppercase transition-all duration-300"
            >
              <span>LinkedIn</span>
              <ArrowUpRight
                className="size-3.5 text-[#DFC8A6] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
