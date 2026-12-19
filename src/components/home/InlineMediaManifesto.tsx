import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { CanvasPaperTexture } from '@/components/motion/CanvasPaperTexture';
import { MarkerHighlight } from '@/components/motion/EditorialText';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { HairlineRule } from '@/components/motion/Reveal';
import { EASE_LUXURY } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface InlineThumbProps {
  src: string;
  alt: string;
  delay: number;
  disableMotion: boolean;
}

const InlineThumb: React.FC<InlineThumbProps> = ({ src, alt, delay, disableMotion }) => (
  <motion.span
    initial={disableMotion ? false : { opacity: 0, scale: 0.72, rotate: -3 }}
    whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
    viewport={{ once: true, amount: 0.35 }}
    transition={{ duration: disableMotion ? 0 : 0.52, delay: disableMotion ? 0 : delay, ease: EASE_LUXURY }}
    className="group inline-flex align-middle overflow-hidden h-[0.95em] w-[1.7em] rounded-lg mx-[0.22em] border border-[#8A6D4B]/35 bg-[#EAE0D0] shadow-[0_8px_18px_rgba(33,24,20,0.14)] -translate-y-[0.06em] select-none will-change-[transform,opacity]"
  >
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-108 motion-reduce:transform-none"
    />
  </motion.span>
);

/**
 * Phrase-Level Editorial Manifesto (`#F6F1E9`):
 * - Uses 3 crisp GPU phrase reveals (replacing 21 per-word scroll hooks) for locked 120 FPS
 *   compositor scrolling paired with 2 inline micro-media frames and warm Marker Highlight.
 */
export const InlineMediaManifesto: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const disableMotion = Boolean(prefersReducedMotion);

  const phraseProps = (delay: number) => ({
    initial: disableMotion ? false : { opacity: 0, y: 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.35 },
    transition: {
      duration: disableMotion ? 0 : 0.56,
      delay: disableMotion ? 0 : delay,
      ease: EASE_LUXURY,
    },
  });

  return (
    <section
      aria-label="Ringkasan cara kerja Aflan"
      style={{ contain: 'layout paint' }}
      className="relative bg-[#F6F1E9] text-[#211814] py-20 sm:py-26 px-5 sm:px-7 md:px-10 lg:px-12 border-t border-[#8A6D4B]/20 overflow-x-clip"
    >
      <CanvasPaperTexture tone="light" />

      <div className="relative z-10 max-w-[1260px] mx-auto space-y-8 sm:space-y-10">
        <div className="flex items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#654B39]">
          <span>PROFIL SINGKAT</span>
        </div>

        <HairlineRule tone="espresso" />

        {/* 3 Crisp Phrase Reveals + 2 Inline Visual Frames (0 Scroll Observer Churn) */}
        <h2
          className="font-serif font-light tracking-[-0.01em] leading-[1.36] text-[#211814]"
          style={{ fontSize: 'clamp(1.6rem, 3.25vw, 2.8rem)' }}
        >
          <motion.span {...phraseProps(0)} className="inline will-change-[transform,opacity]">
            Merancang antarmuka web yang tenang dan cepat,
          </motion.span>
          <InlineThumb
            src="/images/asis-builder.jpg"
            alt="Tampilan editor ASIS Builder"
            delay={0.08}
            disableMotion={disableMotion}
          />
          <motion.span
            {...phraseProps(0.1)}
            className="inline italic text-[#654B39] will-change-[transform,opacity]"
          >
            menguji kualitas produk di perangkat nyata,
          </motion.span>
          <InlineThumb
            src="/images/kompresor-media.png"
            alt="Antarmuka studio Kompresor Media BY AMDZ"
            delay={0.16}
            disableMotion={disableMotion}
          />
          <motion.span {...phraseProps(0.18)} className="inline will-change-[transform,opacity]">
            dan merapikan setiap detail dari Purwokerto.
          </motion.span>
        </h2>

        {/* Concise Factual Note with Marker Highlight + Magnetic Link to /about */}
        <div className="pt-5 border-t border-[#8A6D4B]/20 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <p className="font-sans text-sm sm:text-[15px] text-[#33241C]/86 leading-[1.7] max-w-xl">
            Mahasiswa TI24A Semester 5 Universitas Amikom Purwokerto. Aktif magang di{' '}
            <MarkerHighlight tone="light">PT Puskomedia Indonesia Kreatif</MarkerHighlight>{' '}
            sambil membangun SatuRuang Creative.
          </p>

          <MagneticButton maxPull={5}>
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
          </MagneticButton>
        </div>
      </div>
    </section>
  );
};
