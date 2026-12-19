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
import { ArrowRight } from 'lucide-react';
import { CanvasPaperTexture } from '@/components/motion/CanvasPaperTexture';
import { MarkerHighlight } from '@/components/motion/EditorialText';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { HairlineRule } from '@/components/motion/Reveal';
import { prefetchRoute } from '@/utils/routePrefetch';

const LIQUID_SPRING = { stiffness: 125, damping: 24, mass: 0.32 } as const;

type ManifestoToken =
  | { kind: 'word'; text: string; italic?: boolean }
  | { kind: 'media'; src: string; alt: string };

const MANIFESTO_TOKENS: readonly ManifestoToken[] = [
  { kind: 'word', text: 'Merancang' },
  { kind: 'word', text: 'antarmuka' },
  { kind: 'word', text: 'web' },
  { kind: 'word', text: 'yang' },
  { kind: 'word', text: 'tenang' },
  { kind: 'word', text: 'dan' },
  { kind: 'word', text: 'cepat,' },
  {
    kind: 'media',
    src: '/images/asis-builder.jpg',
    alt: 'Tampilan editor ASIS Builder',
  },
  { kind: 'word', text: 'menguji', italic: true },
  { kind: 'word', text: 'kualitas', italic: true },
  { kind: 'word', text: 'produk', italic: true },
  { kind: 'word', text: 'di', italic: true },
  { kind: 'word', text: 'perangkat', italic: true },
  { kind: 'word', text: 'nyata,', italic: true },
  {
    kind: 'media',
    src: '/images/kompresor-media.png',
    alt: 'Antarmuka studio Kompresor Media BY AMDZ',
  },
  { kind: 'word', text: 'dan' },
  { kind: 'word', text: 'merapikan' },
  { kind: 'word', text: 'setiap' },
  { kind: 'word', text: 'detail' },
  { kind: 'word', text: 'dari' },
  { kind: 'word', text: 'Purwokerto.' },
] as const;

const ScrubbedWord: React.FC<{
  text: string;
  italic?: boolean;
  progress: MotionValue<number>;
  start: number;
  end: number;
  disableMotion: boolean;
}> = ({ text, italic, progress, start, end, disableMotion }) => {
  const opacity = useTransform(
    progress,
    [start, end],
    disableMotion ? [1, 1] : [0.2, 1],
  );
  const y = useTransform(
    progress,
    [start, end],
    disableMotion ? [0, 0] : [6, 0],
  );

  return (
    <motion.span
      style={{ opacity, y }}
      className={`inline-block mr-[0.26em] will-change-[transform,opacity] ${
        italic ? 'italic text-[#654B39]' : 'text-[#211814]'
      }`}
    >
      {text}
    </motion.span>
  );
};

const PopOpenInlineMedia: React.FC<{
  src: string;
  alt: string;
  progress: MotionValue<number>;
  start: number;
  end: number;
  disableMotion: boolean;
}> = ({ src, alt, progress, start, end, disableMotion }) => {
  const scale = useTransform(
    progress,
    [start, end],
    disableMotion ? [1, 1] : [0.42, 1],
  );
  const rotate = useTransform(
    progress,
    [start, end],
    disableMotion ? [0, 0] : [-5, 0],
  );
  const opacity = useTransform(
    progress,
    [start, end],
    disableMotion ? [1, 1] : [0, 1],
  );

  return (
    <motion.span
      style={{ scale, rotate, opacity }}
      className="group inline-flex align-middle overflow-hidden h-[0.95em] w-[1.7em] rounded-lg mr-[0.28em] border border-[#8A6D4B]/35 bg-[#EAE0D0] shadow-[0_8px_18px_rgba(33,24,20,0.14)] -translate-y-[0.06em] select-none will-change-[transform,opacity]"
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-108 motion-reduce:transform-none"
      />
    </motion.span>
  );
};

/**
 * Scrubbed Word-by-Word Editorial Manifesto (`#F6F1E9`):
 * - Calibrated scroll window (`['start 0.94', 'center 0.52']`) guarantees 100% of every word
 *   including the closing phrase hits `opacity: 1` cleanly before reaching viewport center.
 */
export const InlineMediaManifesto: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const disableMotion = Boolean(prefersReducedMotion);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.94', 'center 0.52'],
  });
  const smoothProgress = useSpring(scrollYProgress, LIQUID_SPRING);

  const total = MANIFESTO_TOKENS.length;

  return (
    <section
      ref={sectionRef}
      aria-label="Ringkasan cara kerja Aflan"
      className="relative bg-[#F6F1E9] text-[#211814] py-20 sm:py-26 px-5 sm:px-7 md:px-10 lg:px-12 border-t border-[#8A6D4B]/20 overflow-x-clip"
    >
      <CanvasPaperTexture tone="light" />

      <div className="relative z-10 max-w-[1260px] mx-auto space-y-8 sm:space-y-10">
        <div className="flex items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#654B39]">
          <span>PROFIL SINGKAT</span>
        </div>

        <HairlineRule tone="espresso" />

        {/* Word-by-Word Scrubbed Mixed-Case Serif + 2 Pop-Open Inline Visual Frames */}
        <h2
          className="font-serif font-light tracking-[-0.01em] leading-[1.34] text-[#211814]"
          style={{ fontSize: 'clamp(1.6rem, 3.25vw, 2.8rem)' }}
        >
          {MANIFESTO_TOKENS.map((token, idx) => {
            // Tightened range ensures final tokens finish lighting cleanly by progress 0.88
            const start = (idx / Math.max(1, total - 1)) * 0.64;
            const end = Math.min(0.88, start + 0.22);

            if (token.kind === 'media') {
              return (
                <PopOpenInlineMedia
                  key={token.src}
                  src={token.src}
                  alt={token.alt}
                  progress={smoothProgress}
                  start={start}
                  end={Math.min(0.9, start + 0.24)}
                  disableMotion={disableMotion}
                />
              );
            }

            return (
              <ScrubbedWord
                key={`${idx}-${token.text}`}
                text={token.text}
                italic={token.italic}
                progress={smoothProgress}
                start={start}
                end={end}
                disableMotion={disableMotion}
              />
            );
          })}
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
