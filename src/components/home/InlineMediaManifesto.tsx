import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { CanvasPaperTexture } from '@/components/motion/CanvasPaperTexture';
import { MarkerHighlight } from '@/components/motion/EditorialText';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { personalData } from '@/data/personal';
import { prefetchRoute } from '@/utils/routePrefetch';

/**
 * Scroll-Scrubbed Phrase-Level Editorial Manifesto (`#F6F1E9`):
 * - Driven by 1 single section `useScroll` bound directly (0 double-smoothing `useSpring`).
 * - Progressive phrase illumination (`opacity: 0.16 -> 1`, `y: 10px -> 0`) finishing cleanly
 *   before viewport center, paired with 2 springing inline visual frames & MarkerHighlight.
 */
export const InlineMediaManifesto: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const disableMotion = Boolean(prefersReducedMotion);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 92%', 'center 52%'],
  });

  // Phrase 1 (0.00 -> 0.36)
  const p1Opacity = useTransform(scrollYProgress, [0, 0.36], disableMotion ? [1, 1] : [0.16, 1]);
  const p1Y = useTransform(scrollYProgress, [0, 0.36], disableMotion ? [0, 0] : [10, 0]);

  // Inline Media 1 (0.20 -> 0.50)
  const m1Scale = useTransform(scrollYProgress, [0.2, 0.5], disableMotion ? [1, 1] : [0.68, 1]);
  const m1Rotate = useTransform(scrollYProgress, [0.2, 0.5], disableMotion ? [0, 0] : [-3, 0]);
  const m1Opacity = useTransform(scrollYProgress, [0.2, 0.45], disableMotion ? [1, 1] : [0, 1]);

  // Phrase 2 (0.28 -> 0.64)
  const p2Opacity = useTransform(scrollYProgress, [0.28, 0.64], disableMotion ? [1, 1] : [0.16, 1]);
  const p2Y = useTransform(scrollYProgress, [0.28, 0.64], disableMotion ? [0, 0] : [10, 0]);

  // Inline Media 2 (0.46 -> 0.76)
  const m2Scale = useTransform(scrollYProgress, [0.46, 0.76], disableMotion ? [1, 1] : [0.68, 1]);
  const m2Rotate = useTransform(scrollYProgress, [0.46, 0.76], disableMotion ? [0, 0] : [-3, 0]);
  const m2Opacity = useTransform(scrollYProgress, [0.46, 0.7], disableMotion ? [1, 1] : [0, 1]);

  // Phrase 3 (0.54 -> 0.86 — reaches 100% cleanly before center)
  const p3Opacity = useTransform(scrollYProgress, [0.54, 0.86], disableMotion ? [1, 1] : [0.16, 1]);
  const p3Y = useTransform(scrollYProgress, [0.54, 0.86], disableMotion ? [0, 0] : [10, 0]);

  return (
    <section
      ref={sectionRef}
      aria-label="Ringkasan cara kerja Aflan"
      style={{ contain: 'layout paint' }}
      className="bg-gallery-ivory-wash relative text-[#211814] py-20 sm:py-26 px-5 sm:px-7 md:px-10 lg:px-12 border-t border-[#8A6D4B]/20 overflow-x-clip"
    >
      <CanvasPaperTexture mode="cotton-light" />

      <div className="relative z-10 max-w-[1260px] mx-auto space-y-8 sm:space-y-10">
        <div className="flex items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#654B39]">
          <span>PROFIL SINGKAT</span>
        </div>

        <div aria-hidden="true" className="editorial-rule-ornament">
          <span className="editorial-rule-ornament-diamond" />
        </div>

        {/* Single-Scroll Progressive Phrase Illumination + 2 Pop-Open Inline Media Frames */}
        <h2
          className="font-serif font-light tracking-[-0.01em] leading-[1.36] text-[#211814]"
          style={{ fontSize: 'clamp(1.6rem, 3.25vw, 2.8rem)' }}
        >
          <motion.span
            style={{ opacity: p1Opacity, y: p1Y }}
            className="inline-block will-change-[transform,opacity]"
          >
            Merancang antarmuka web yang tenang dan cepat,
          </motion.span>
          <motion.span
            style={{ scale: m1Scale, rotate: m1Rotate, opacity: m1Opacity }}
            className="group inline-flex align-middle overflow-hidden h-[0.95em] w-[1.7em] rounded-lg mx-[0.22em] border border-[#8A6D4B]/35 bg-[#EAE0D0] shadow-[0_8px_18px_rgba(33,24,20,0.14)] -translate-y-[0.06em] select-none will-change-[transform,opacity]"
          >
            <img
              src="/images/asis-builder.jpg"
              alt="Tampilan editor ASIS Builder"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-108 motion-reduce:transform-none"
            />
          </motion.span>
          <motion.span
            style={{ opacity: p2Opacity, y: p2Y }}
            className="inline-block italic text-[#654B39] will-change-[transform,opacity]"
          >
            menguji kualitas produk di perangkat nyata,
          </motion.span>
          <motion.span
            style={{ scale: m2Scale, rotate: m2Rotate, opacity: m2Opacity }}
            className="group inline-flex align-middle overflow-hidden h-[0.95em] w-[1.7em] rounded-lg mx-[0.22em] border border-[#8A6D4B]/35 bg-[#EAE0D0] shadow-[0_8px_18px_rgba(33,24,20,0.14)] -translate-y-[0.06em] select-none will-change-[transform,opacity]"
          >
            <img
              src="/images/kompresor-media.png"
              alt="Antarmuka studio Kompresor Media BY AMDZ"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-108 motion-reduce:transform-none"
            />
          </motion.span>
          <motion.span
            style={{ opacity: p3Opacity, y: p3Y }}
            className="inline-block will-change-[transform,opacity]"
          >
            dan merapikan setiap detail dari Purwokerto.
          </motion.span>
        </h2>

        {/* Verbatim Personal Philosophy Archival Note Card (Focal Block 1/4: surface-paper-stack) */}
        <div className="surface-warm-stationery surface-paper-stack rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-[62ch]">
            <div className="flex items-center gap-3 font-mono text-[9.5px] tracking-[0.22em] uppercase text-[#8A6D4B]">
              <span aria-hidden="true" className="font-serif text-2xl leading-none text-[#B08960] -mb-1">
                &ldquo;
              </span>
              <span>CATATAN PRINSIP BELAJAR</span>
            </div>
            <p className="font-serif italic text-xl sm:text-[1.4rem] text-[#211814] leading-[1.48] text-pretty">
              &ldquo;{personalData.personalPhilosophy}&rdquo;
            </p>
            <p className="font-sans text-xs sm:text-sm text-[#33241C]/84 prose-editorial">
              Mahasiswa TI24A Semester 5 Universitas Amikom Purwokerto · Magang di{' '}
              <MarkerHighlight tone="light">PT Puskomedia Indonesia Kreatif</MarkerHighlight>{' '}
              &amp; membangun SatuRuang Creative bersama tim.
            </p>
          </div>

          <MagneticButton maxPull={5}>
            <Link
              to="/about"
              data-cursor-label="ABOUT"
              onMouseEnter={() => prefetchRoute('/about')}
              onFocus={() => prefetchRoute('/about')}
              onTouchStart={() => prefetchRoute('/about')}
              className="group self-start lg:self-auto shrink-0 inline-flex items-center gap-2 min-h-[44px] font-mono text-xs tracking-[0.18em] uppercase font-medium text-[#211814] hover:text-[#654B39] transition-colors"
            >
              <span className="border-b border-[#8A6D4B]/65 pb-0.5 group-hover:border-[#211814] transition-colors">
                Kenal lebih dekat
              </span>
              <ArrowRight
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </MagneticButton>
        </div>
      </div>
    </section>
  );
};
