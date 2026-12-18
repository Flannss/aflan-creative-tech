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
 * Oversized Editorial Statement with 3 Inline Micro-Media Pills:
 * - Woven directly inside natural Indonesian student-engineer copy (0 AI slop).
 * - Line-by-line GPU scroll-scrubbed clarity (`opacity: 0.22 -> 1`, `y: 10px -> 0`).
 * - Degrades cleanly to crisp static typography under `prefers-reduced-motion`.
 */
export const InlineMediaManifesto: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const disableMotion = Boolean(prefersReducedMotion);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 86%', 'center 42%'],
  });

  const line1Opacity = useTransform(scrollYProgress, [0, 0.42], disableMotion ? [1, 1] : [0.22, 1]);
  const line1Y = useTransform(scrollYProgress, [0, 0.42], disableMotion ? [0, 0] : [10, 0]);

  const line2Opacity = useTransform(scrollYProgress, [0.22, 0.68], disableMotion ? [1, 1] : [0.22, 1]);
  const line2Y = useTransform(scrollYProgress, [0.22, 0.68], disableMotion ? [0, 0] : [10, 0]);

  const line3Opacity = useTransform(scrollYProgress, [0.46, 0.94], disableMotion ? [1, 1] : [0.22, 1]);
  const line3Y = useTransform(scrollYProgress, [0.46, 0.94], disableMotion ? [0, 0] : [10, 0]);

  const pillClass =
    'inline-block align-middle h-[0.92em] w-[1.64em] rounded-md object-cover mx-1.5 sm:mx-2.5 border border-[#8A6D4B]/35 shadow-[0_6px_16px_rgba(33,24,20,0.14)] -translate-y-[0.06em] select-none';

  return (
    <section
      ref={sectionRef}
      aria-label="Pernyataan singkat cara kerja Aflan"
      className="relative bg-[#EAE0D0] text-[#211814] py-16 sm:py-22 md:py-28 lg:py-32 px-5 sm:px-7 md:px-10 lg:px-12 border-t border-[#8A6D4B]/25 overflow-x-clip"
    >
      <div className="max-w-[1320px] mx-auto space-y-10 sm:space-y-14">
        <div className="flex items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#654B39]">
          <span>PROFIL SINGKAT</span>
          <span>PURWOKERTO · TI24A</span>
        </div>

        <HairlineRule tone="espresso" />

        {/* Oversized Editorial Statement with 3 Real Inline Visual Pills */}
        <h2
          className="font-serif font-light tracking-[-0.015em] leading-[1.24] text-[#211814] uppercase"
          style={{ fontSize: 'clamp(1.65rem, 3.8vw, 3.35rem)' }}
        >
          <motion.span
            style={{ opacity: line1Opacity, y: line1Y }}
            className="block will-change-[transform,opacity]"
          >
            Saya merancang
            <img
              src="/images/aflan.jpeg"
              alt="Potret Aflan Mu'afa Dzulfiqar"
              loading="lazy"
              decoding="async"
              className={`${pillClass} object-[50%_18%]`}
            />
            antarmuka web yang rapi,
          </motion.span>

          <motion.span
            style={{ opacity: line2Opacity, y: line2Y }}
            className="block will-change-[transform,opacity]"
          >
            menguji
            <img
              src="/images/asis-builder.jpg"
              alt="Tampilan editor ASIS Builder"
              loading="lazy"
              decoding="async"
              className={`${pillClass} object-top`}
            />
            <span className="italic text-[#654B39]">kualitas produk nyata,</span>
          </motion.span>

          <motion.span
            style={{ opacity: line3Opacity, y: line3Y }}
            className="block will-change-[transform,opacity]"
          >
            dan membangun
            <img
              src="/images/kompresor-media.png"
              alt="Antarmuka studio Kompresor Media BY AMDZ"
              loading="lazy"
              decoding="async"
              className={`${pillClass} object-top`}
            />
            karya digital dari Purwokerto.
          </motion.span>
        </h2>

        {/* Concise 2-Line Factual Note + Clean Link to /about */}
        <div className="pt-4 border-t border-[#654B39]/20 grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <p className="md:col-span-8 font-sans text-sm sm:text-base text-[#33241C]/88 leading-[1.72] max-w-2xl">
            Mahasiswa S1 Teknologi Informasi (TI24A, Semester 5) Universitas Amikom Purwokerto.
            Aktif magang di PT Puskomedia Indonesia Kreatif sambil menjalankan studio SatuRuang Creative.
          </p>

          <div className="md:col-span-4 flex md:justify-end">
            <Link
              to="/about"
              data-cursor-label="ABOUT"
              onMouseEnter={() => prefetchRoute('/about')}
              onFocus={() => prefetchRoute('/about')}
              onTouchStart={() => prefetchRoute('/about')}
              className="group inline-flex items-center gap-2 min-h-[44px] font-mono text-xs tracking-[0.18em] uppercase font-medium text-[#211814] hover:text-[#654B39] transition-colors"
            >
              <span className="border-b border-[#8A6D4B]/65 pb-0.5 group-hover:border-[#211814] transition-colors">
                Kenali Lebih Dekat
              </span>
              <ArrowRight
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
