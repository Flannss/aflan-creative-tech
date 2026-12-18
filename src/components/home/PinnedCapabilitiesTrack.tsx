import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { prefetchRoute } from '@/utils/routePrefetch';

interface CapabilityItem {
  code: string;
  title: string;
  lineOne: string;
  lineTwo: string;
}

const CAPABILITY_ITEMS: readonly CapabilityItem[] = [
  {
    code: '01',
    title: 'Frontend & UI/UX',
    lineOne: 'React, TypeScript, Tailwind CSS, dan tata letak responsif di tiga ukuran layar.',
    lineTwo: 'Fokus pada komponen bersih, kontras nyaman dibaca, serta animasi GPU 120 FPS.',
  },
  {
    code: '02',
    title: 'Software QA & Audit',
    lineOne: 'Pengujian fungsional berbasis bukti visual untuk menemukan bug antarmuka dan alur.',
    lineTwo: 'Mengaudit 1.950 komponen ASIS Builder di PT Puskomedia Indonesia Kreatif.',
  },
  {
    code: '03',
    title: 'Mobile & Database',
    lineOne: 'Pengembangan aplikasi mobile memakai Flutter, Dart, MySQL, dan ekosistem Firebase.',
    lineTwo: 'Real-time CRUD Cloud Firestore, autentikasi akun, serta penyimpanan foto SOMASII.',
  },
  {
    code: '04',
    title: 'AI-Assisted Build',
    lineOne: 'Vibe Coding terstruktur untuk riset spesifikasi sistem, prototipe, dan iterasi cepat.',
    lineTwo: 'Tetap lewat tinjauan kode manual dan cek kualitas sebelum rilis ke produksi.',
  },
] as const;

const CapabilityCard: React.FC<{ item: CapabilityItem; className?: string }> = ({
  item,
  className = '',
}) => (
  <article
    className={`group flex flex-col justify-between gap-6 rounded-2xl bg-[#FBF8F3]/78 backdrop-blur-md border border-[#8A6D4B]/25 hover:border-[#654B39]/55 p-6 sm:p-7 shadow-[inset_0_1px_0_rgba(255,252,246,0.92),0_18px_40px_-14px_rgba(33,24,20,0.14)] transition-colors duration-300 ${className}`}
  >
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#8A6D4B]/20">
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

    <div className="pt-2 border-t border-[#8A6D4B]/15">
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
  </article>
);

const DesktopPinnedCapabilities: React.FC = () => {
  const trackRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  // Pure GPU horizontal glide across the giant pinned `FOKUS` word
  const trackX = useTransform(scrollYProgress, [0, 1], ['16%', '-36%']);
  const headlineY = useTransform(scrollYProgress, [0, 1], [14, -14]);

  return (
    <section
      ref={trackRef}
      aria-label="Empat fokus keahlian utama"
      className="relative h-[210vh] bg-[#F6F1E9] text-[#211814] border-t border-[#8A6D4B]/20"
    >
      <div className="sticky top-0 h-[100dvh] flex flex-col justify-center overflow-x-clip px-8 lg:px-12">
        {/* Top Quiet Index & GPU Scroll Progress Hairline */}
        <div className="absolute top-24 inset-x-8 lg:inset-x-12 max-w-[1440px] mx-auto flex items-center justify-between gap-6">
          <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#654B39]">
            BIDANG KEAHLIAN · 01 — 04
          </span>
          <div className="flex items-center gap-4">
            <div
              aria-hidden="true"
              className="w-28 h-[2px] bg-[#8A6D4B]/20 rounded-full overflow-hidden"
            >
              <motion.div
                style={{ scaleX: scrollYProgress }}
                className="h-full w-full origin-left bg-[#8A6D4B] will-change-transform"
              />
            </div>
            <Link
              to="/skills"
              data-cursor-label="SKILLS"
              onMouseEnter={() => prefetchRoute('/skills')}
              onFocus={() => prefetchRoute('/skills')}
              className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] uppercase text-[#211814] hover:text-[#8A6D4B] transition-colors"
            >
              <span>Semua Stack</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Background Giant Pinned Display Word (`FOKUS`) */}
        <motion.div
          aria-hidden="true"
          style={{ y: headlineY }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center select-none will-change-transform"
        >
          <span
            className="font-serif italic font-light uppercase tracking-[0.06em] leading-none text-[#33241C]/[0.11]"
            style={{ fontSize: 'clamp(6rem, 17vw, 14rem)' }}
          >
            FOKUS
          </span>
        </motion.div>

        {/* Foreground Gliding Smoked-Glass Capability Cards (Single-Layer Blur) */}
        <div className="relative z-10 w-full">
          <motion.div
            style={{ x: trackX }}
            className="flex w-max items-stretch gap-6 will-change-transform"
          >
            {CAPABILITY_ITEMS.map((item) => (
              <CapabilityCard
                key={item.code}
                item={item}
                className="w-[320px] xl:w-[370px] min-h-[296px] shrink-0"
              />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

/**
 * Pinned Giant Headline + Gliding Smoked Champagne Glass Capability Track:
 * - Desktop (`>=1024px`): Sticky horizontal track (`h-[210vh]`, `overflow-x-clip`).
 * - Mobile & Tablet (`<1024px`): Horizontal swipeable snap carousel with zero scroll listeners.
 * - Reduced motion: Calm static 2x2 grid.
 */
export const PinnedCapabilitiesTrack: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  if (isDesktop && !prefersReducedMotion) {
    return <DesktopPinnedCapabilities />;
  }

  return (
    <section
      aria-label="Empat fokus keahlian utama"
      className="relative bg-[#F6F1E9] text-[#211814] py-16 sm:py-20 px-5 sm:px-7 md:px-10 border-t border-[#8A6D4B]/20 overflow-x-clip"
    >
      <div className="max-w-[1440px] mx-auto space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#8A6D4B]">
              BIDANG KEAHLIAN · 01 — 04
            </p>
            <h2
              className="font-serif italic font-light uppercase tracking-[0.04em] leading-none text-[#33241C]"
              style={{ fontSize: 'clamp(3.1rem, 11vw, 5.5rem)' }}
            >
              FOKUS
            </h2>
          </div>

          {!isDesktop && (
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] uppercase text-[#654B39]">
              <span>Geser ke samping</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </span>
          )}
        </div>

        {prefersReducedMotion && isDesktop ? (
          <div className="grid grid-cols-2 gap-5">
            {CAPABILITY_ITEMS.map((item) => (
              <CapabilityCard key={item.code} item={item} />
            ))}
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3 -mx-5 px-5 sm:-mx-7 sm:px-7">
            {CAPABILITY_ITEMS.map((item) => (
              <CapabilityCard
                key={item.code}
                item={item}
                className="w-[82vw] max-w-[340px] shrink-0 snap-center"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
