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
import { MagneticButton } from '@/components/motion/MagneticButton';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { EASE_LUXURY } from '@/utils/motion';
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

const BACKDROP_LETTERS = ['F', 'O', 'K', 'U', 'S'] as const;
const BACKDROP_DEPTHS = [-14, 18, -8, 22, -16] as const;

const ParallaxBackdropLetter: React.FC<{
  char: string;
  depth: number;
  progress: MotionValue<number>;
  enableParallax: boolean;
}> = ({ char, depth, progress, enableParallax }) => {
  const y = useTransform(progress, [0, 1], enableParallax ? [-depth, depth] : [0, 0]);
  return (
    <motion.span style={{ y }} className="inline-block will-change-transform">
      {char}
    </motion.span>
  );
};

/**
 * 2x2 Asymmetric Editorial Capabilities Grid (`#F6F1E9` -> `#EAE0D0`):
 * - Eliminates the forced sticky horizontal scroll trap completely (0 scroll stall, 0 dead void).
 * - Pairs oversized Letter-Parallax `FOKUS` backdrop with Spotlight Hover Smoked Champagne Glass cards.
 */
export const PinnedCapabilitiesTrack: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isTabletOrDesktop = useMediaQuery('(min-width: 768px)');
  const disableMotion = Boolean(prefersReducedMotion);
  const enableParallax = isTabletOrDesktop && !disableMotion;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.35,
  });

  return (
    <section
      ref={sectionRef}
      aria-label="Empat fokus keahlian utama"
      className="relative bg-linear-to-b from-[#F6F1E9] via-[#EFE7DA] to-[#EAE0D0] text-[#211814] py-20 sm:py-28 px-5 sm:px-7 md:px-10 lg:px-12 border-t border-[#8A6D4B]/18 overflow-x-clip"
    >
      <CanvasPaperTexture tone="light" />

      {/* Subtle Letter-Parallax Oversized Backdrop Word (`FOKUS`) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center select-none overflow-hidden"
      >
        <span
          className="inline-flex font-serif italic font-light uppercase tracking-[0.08em] leading-none text-[#33241C]/[0.06]"
          style={{ fontSize: 'clamp(5.5rem, 18vw, 15rem)' }}
        >
          {BACKDROP_LETTERS.map((char, idx) => (
            <ParallaxBackdropLetter
              key={`${char}-${idx}`}
              char={char}
              depth={BACKDROP_DEPTHS[idx]}
              progress={smoothProgress}
              enableParallax={enableParallax}
            />
          ))}
        </span>
      </div>

      <div className="relative z-10 max-w-[1260px] mx-auto space-y-10 sm:space-y-12">
        {/* Clean Editorial Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#654B39]">
              BIDANG KEAHLIAN · 01 — 04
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

        {/* 2x2 Asymmetric Editorial Capabilities Grid with Spotlight Hover */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 items-start">
          {CAPABILITY_ITEMS.map((item, idx) => {
            const isRightCol = idx % 2 === 1;
            return (
              <motion.div
                key={item.code}
                initial={disableMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: disableMotion ? 0 : 0.54,
                  delay: disableMotion ? 0 : idx * 0.07,
                  ease: EASE_LUXURY,
                }}
                className={`will-change-[transform,opacity] ${isRightCol ? 'md:mt-6' : ''}`}
              >
                <SpotlightCard
                  as="article"
                  tone="light"
                  className="group flex flex-col justify-between gap-6 rounded-2xl bg-[#FCF9F4]/86 backdrop-blur-md border border-[#8A6D4B]/24 hover:border-[#654B39]/55 p-6 sm:p-7 shadow-[inset_0_1px_0_rgba(255,252,246,0.92),0_18px_40px_-14px_rgba(33,24,20,0.12)] transition-colors duration-300 min-h-[268px]"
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
          })}
        </div>
      </div>
    </section>
  );
};
