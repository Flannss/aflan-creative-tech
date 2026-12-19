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
import { MagneticButton } from '@/components/motion/MagneticButton';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { useCanHoverFine, useMediaQuery } from '@/hooks/useMediaQuery';
import { SPRING_TACTILE } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface CapabilityItem {
  code: string;
  title: string;
  lineOne: string;
  lineTwo: string;
  accentBar: string;
}

const CAPABILITY_ITEMS: readonly CapabilityItem[] = [
  {
    code: '01',
    title: 'Frontend & UI/UX',
    lineOne: 'React, TypeScript, Tailwind CSS, dan tata letak responsif di tiga ukuran layar.',
    lineTwo: 'Fokus pada komponen bersih, kontras nyaman dibaca, serta animasi GPU 120 FPS.',
    accentBar: 'bg-[#8A6D4B]',
  },
  {
    code: '02',
    title: 'Software QA & Audit',
    lineOne: 'Pengujian fungsional berbasis bukti visual untuk menemukan bug antarmuka dan alur.',
    lineTwo: 'Mengaudit 1.950 komponen ASIS Builder di PT Puskomedia Indonesia Kreatif.',
    accentBar: 'bg-[#B08960]',
  },
  {
    code: '03',
    title: 'Mobile & Database',
    lineOne: 'Pengembangan aplikasi mobile memakai Flutter, Dart, MySQL, dan ekosistem Firebase.',
    lineTwo: 'Real-time CRUD Cloud Firestore, autentikasi akun, serta penyimpanan foto SOMASII.',
    accentBar: 'bg-[#654B39]',
  },
  {
    code: '04',
    title: 'AI-Assisted Build',
    lineOne: 'Vibe Coding terstruktur untuk riset spesifikasi sistem, prototipe, dan iterasi cepat.',
    lineTwo: 'Tetap lewat tinjauan kode manual dan cek kualitas sebelum rilis ke produksi.',
    accentBar: 'bg-[#8A6D4B]',
  },
] as const;

const LEFT_ITEMS = [CAPABILITY_ITEMS[0], CAPABILITY_ITEMS[2]] as const;
const RIGHT_ITEMS = [CAPABILITY_ITEMS[1], CAPABILITY_ITEMS[3]] as const;

/**
 * Dual-Column Opposing Parallax Capabilities Grid (`#F6F1E9` -> `#EAE0D0`):
 * - Driven by 1 single section `useScroll` bound directly (0 double-smoothing `useSpring`).
 * - Desktop (`lg:`): left column glides (`y: 22px -> -16px`) while right column opposes
 *   (`y: -14px -> 22px`) over a counter-drifting `FOKUS` backdrop + SpotlightCard sheen & spring lift.
 */
export const PinnedCapabilitiesTrack: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const canHoverFine = useCanHoverFine();
  const disableMotion = Boolean(prefersReducedMotion);
  const enableOpposingParallax = isDesktop && !disableMotion;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const leftColY = useTransform(
    scrollYProgress,
    [0, 1],
    enableOpposingParallax ? [22, -16] : [0, 0],
  );
  const rightColY = useTransform(
    scrollYProgress,
    [0, 1],
    enableOpposingParallax ? [-14, 22] : [0, 0],
  );
  const backdropX = useTransform(
    scrollYProgress,
    [0, 1],
    enableOpposingParallax ? ['-3%', '3%'] : ['0%', '0%'],
  );

  const renderCard = (item: CapabilityItem) => (
    <motion.div
      key={item.code}
      whileHover={canHoverFine && !disableMotion ? { y: -4, transition: SPRING_TACTILE } : undefined}
      className="will-change-transform"
    >
      <SpotlightCard
        as="article"
        tone="light"
        className="group flex flex-col justify-between gap-6 rounded-2xl bg-[#FAF7F1] border border-[#8A6D4B]/24 hover:border-[#654B39]/55 p-6 sm:p-7 shadow-[inset_0_1px_0_rgba(255,252,246,0.95),0_14px_30px_-14px_rgba(33,24,20,0.1)] transition-colors duration-300 min-h-[248px]"
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 inset-x-0 h-[2px] ${item.accentBar} opacity-75`}
        />

        <div className="relative z-10 space-y-3.5">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#8A6D4B]/18">
            <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#8A6D4B] font-medium tabular-nums">
              {item.code}
            </span>
            <span className="size-1.5 rounded-full bg-[#B08960]" aria-hidden="true" />
          </div>

          <h3 className="font-serif text-2xl sm:text-[1.7rem] font-normal leading-snug text-[#211814]">
            {item.title}
          </h3>

          <div className="space-y-2 font-sans text-xs sm:text-sm text-[#33241C]/86 leading-[1.68]">
            <p>{item.lineOne}</p>
            <p className="text-[#654B39]">{item.lineTwo}</p>
          </div>
        </div>

        <div className="relative z-10 pt-2 border-t border-[#8A6D4B]/15">
          <Link
            to="/skills"
            data-cursor-label="SKILLS"
            onMouseEnter={() => prefetchRoute('/skills')}
            onFocus={() => prefetchRoute('/skills')}
            onTouchStart={() => prefetchRoute('/skills')}
            className="inline-flex items-center gap-2 min-h-[44px] font-mono text-[11px] tracking-[0.18em] uppercase font-medium text-[#211814] hover:text-[#8A6D4B] transition-colors"
          >
            <span>Lihat Detail Stack</span>
            <ArrowRight
              className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </SpotlightCard>
    </motion.div>
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Empat fokus keahlian utama"
      style={{ contain: 'layout paint' }}
      className="relative bg-linear-to-b from-[#F6F1E9] via-[#EFE7DA] to-[#EAE0D0] text-[#211814] py-20 sm:py-28 px-5 sm:px-7 md:px-10 lg:px-12 border-t border-[#8A6D4B]/18 overflow-x-clip"
    >
      <CanvasPaperTexture tone="light" />

      {/* Counter-Drifting Oversized `FOKUS` Backdrop Word */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center select-none overflow-hidden"
      >
        <motion.span
          style={{ x: backdropX, fontSize: 'clamp(5.5rem, 18vw, 15rem)' }}
          className="inline-block font-serif italic font-light uppercase tracking-[0.08em] leading-none text-[#33241C]/[0.06] will-change-transform"
        >
          FOKUS
        </motion.span>
      </div>

      <div className="relative z-10 max-w-[1260px] mx-auto space-y-10 sm:space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#654B39]">
              KEAHLIAN UTAMA
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-light text-[#211814] leading-tight">
              Fokus <span className="italic text-[#654B39]">Keahlian Utama</span>
            </h2>
          </div>

          <MagneticButton maxPull={5}>
            <Link
              to="/skills"
              data-cursor-label="SKILLS"
              onMouseEnter={() => prefetchRoute('/skills')}
              onFocus={() => prefetchRoute('/skills')}
              onTouchStart={() => prefetchRoute('/skills')}
              className="group self-start sm:self-auto inline-flex items-center gap-2 min-h-[44px] font-mono text-xs tracking-[0.18em] uppercase font-medium text-[#211814] hover:text-[#8A6D4B] transition-colors"
            >
              <span className="border-b border-[#8A6D4B]/65 pb-0.5 group-hover:border-[#211814] transition-colors">
                Semua Stack
              </span>
              <ArrowRight
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </MagneticButton>
        </div>

        {/* Opposing Dual-Column Parallax 2x2 Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-7 items-start">
          <motion.div
            style={{ y: leftColY }}
            className="space-y-5 lg:space-y-7 will-change-transform"
          >
            {LEFT_ITEMS.map(renderCard)}
          </motion.div>

          <motion.div
            style={{ y: rightColY }}
            className="space-y-5 lg:space-y-7 md:mt-8 will-change-transform"
          >
            {RIGHT_ITEMS.map(renderCard)}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
