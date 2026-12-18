import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { HairlineRule } from '@/components/motion/Reveal';
import { prefetchRoute } from '@/utils/routePrefetch';

/**
 * Calm Mixed-Case Editorial Manifesto on Warm Ivory (`#F6F1E9`):
 * - Uses 2 well-proportioned inline rounded visual frames (`asis-builder.jpg` & `kompresor-media.png`)
 *   woven naturally into editorial serif copy (0 ALL-CAPS shouting, 0 AI slop).
 * - Smooth GPU line-by-line scroll-scrubbed reveal (`opacity: 0.25 -> 1`, `y: 12 -> 0`).
 */
export const InlineMediaManifesto: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const disableMotion = Boolean(prefersReducedMotion);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 86%', 'center 42%'],
  });

  const line1Opacity = useTransform(scrollYProgress, [0, 0.42], disableMotion ? [1, 1] : [0.25, 1]);
  const line1Y = useTransform(scrollYProgress, [0, 0.42], disableMotion ? [0, 0] : [12, 0]);

  const line2Opacity = useTransform(scrollYProgress, [0.24, 0.68], disableMotion ? [1, 1] : [0.25, 1]);
  const line2Y = useTransform(scrollYProgress, [0.24, 0.68], disableMotion ? [0, 0] : [12, 0]);

  const line3Opacity = useTransform(scrollYProgress, [0.46, 0.92], disableMotion ? [1, 1] : [0.25, 1]);
  const line3Y = useTransform(scrollYProgress, [0.46, 0.92], disableMotion ? [0, 0] : [12, 0]);

  const frameClass =
    'group inline-flex align-middle overflow-hidden h-[0.94em] w-[1.68em] rounded-lg mx-1.5 sm:mx-2.5 border border-[#8A6D4B]/30 bg-[#EAE0D0] shadow-[0_6px_16px_rgba(33,24,20,0.12)] -translate-y-[0.06em] select-none';

  return (
    <section
      ref={sectionRef}
      aria-label="Ringkasan cara kerja Aflan"
      className="relative bg-[#F6F1E9] text-[#211814] py-16 sm:py-22 md:py-26 px-5 sm:px-7 md:px-10 lg:px-12 border-t border-[#8A6D4B]/20 overflow-x-clip"
    >
      <div className="max-w-[1260px] mx-auto space-y-8 sm:space-y-11">
        <div className="flex items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#654B39]">
          <span>PROFIL SINGKAT</span>
          <span>PURWOKERTO · TI24A</span>
        </div>

        <HairlineRule tone="espresso" />

        {/* Calm Mixed-Case Serif Editorial Statement with 2 Inline Visual Frames */}
        <h2
          className="font-serif font-light tracking-[-0.01em] leading-[1.32] text-[#211814]"
          style={{ fontSize: 'clamp(1.6rem, 3.2vw, 2.75rem)' }}
        >
          <motion.span
            style={{ opacity: line1Opacity, y: line1Y }}
            className="block will-change-[transform,opacity]"
          >
            Merancang antarmuka web yang tenang dan cepat,
          </motion.span>

          <motion.span
            style={{ opacity: line2Opacity, y: line2Y }}
            className="block will-change-[transform,opacity]"
          >
            <span className={frameClass}>
              <img
                src="/images/asis-builder.jpg"
                alt="Tampilan editor ASIS Builder"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:transform-none"
              />
            </span>
            <span className="italic text-[#654B39]">
              menguji kualitas produk di perangkat nyata,
            </span>
          </motion.span>

          <motion.span
            style={{ opacity: line3Opacity, y: line3Y }}
            className="block will-change-[transform,opacity]"
          >
            <span className={frameClass}>
              <img
                src="/images/kompresor-media.png"
                alt="Antarmuka studio Kompresor Media BY AMDZ"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:transform-none"
              />
            </span>
            dan merapikan setiap detail dari Purwokerto.
          </motion.span>
        </h2>

        {/* Concise Factual Note + Clean Link to /about */}
        <div className="pt-5 border-t border-[#8A6D4B]/20 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <p className="font-sans text-sm sm:text-[15px] text-[#33241C]/86 leading-[1.7] max-w-xl">
            Mahasiswa S1 Teknologi Informasi (TI24A, Semester 5) Universitas Amikom Purwokerto.
            Aktif magang di PT Puskomedia Indonesia Kreatif sambil menjalankan SatuRuang Creative.
          </p>

          <Link
            to="/about"
            data-cursor-label="ABOUT"
            onMouseEnter={() => prefetchRoute('/about')}
            onFocus={() => prefetchRoute('/about')}
            onTouchStart={() => prefetchRoute('/about')}
            className="group self-start sm:self-auto shrink-0 inline-flex items-center gap-2 min-h-[44px] font-mono text-xs tracking-[0.18em] uppercase font-medium text-[#211814] hover:text-[#654B39] transition-colors"
          >
            <span className="border-b border-[#8A6D4B]/65 pb-0.5 group-hover:border-[#211814] transition-colors">
              Kenal lebih dekat
            </span>
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
};
