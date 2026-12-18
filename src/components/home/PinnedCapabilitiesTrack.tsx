import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { prefetchRoute } from '@/utils/routePrefetch';

const LIQUID_SPRING = { stiffness: 110, damping: 24, mass: 0.35 } as const;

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

const CapabilityCard: React.FC<{ item: CapabilityItem; className?: string }> = ({
  item,
  className = '',
}) => (
  <article
    className={`group relative overflow-hidden flex flex-col justify-between gap-5 rounded-2xl bg-[#FCF9F4]/86 backdrop-blur-md border border-[#8A6D4B]/24 hover:border-[#654B39]/55 p-6 shadow-[inset_0_1px_0_rgba(255,252,246,0.92),0_18px_40px_-14px_rgba(33,24,20,0.14)] transition-colors duration-300 ${className}`}
  >
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 inset-x-0 h-[2px] ${item.accentBar} opacity-75`}
    />

    <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#8A6D4B]/18">
        <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#8A6D4B] font-medium tabular-nums">
          {item.code}
        </span>
        <span className="size-1.5 rounded-full bg-[#B08960]" aria-hidden="true" />
      </div>

      <h3 className="font-serif text-2xl font-normal leading-snug text-[#211814]">
        {item.title}
      </h3>

      <div className="space-y-2 font-sans text-xs sm:text-sm text-[#33241C]/86 leading-[1.66]">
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

const ArcCapabilityCard: React.FC<{
  item: CapabilityItem;
  index: number;
  total: number;
  smoothProgress: MotionValue<number>;
}> = ({ item, index, total, smoothProgress }) => {
  const center = index / Math.max(1, total - 1);
  const spread = 0.55;

  // Organic arc choreography: subtle tilt & vertical curve settling flat at center focal zone
  const rotate = useTransform(
    smoothProgress,
    [center - spread, center, center + spread],
    [2.5, 0, -2.5],
  );
  const y = useTransform(
    smoothProgress,
    [center - spread, center, center + spread],
    [16, 0, 16],
  );
  const scale = useTransform(
    smoothProgress,
    [center - spread, center, center + spread],
    [0.975, 1.01, 0.975],
  );

  return (
    <motion.div
      style={{ rotate, y, scale }}
      className="w-[300px] xl:w-[340px] shrink-0 will-change-transform"
    >
      <CapabilityCard item={item} className="min-h-[288px] h-full" />
    </motion.div>
  );
};

const DesktopPinnedCapabilities: React.FC = () => {
  const trackRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const rowRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(1);
  const [glideRange, setGlideRange] = useState<{ start: number; end: number }>({
    start: 28,
    end: -220,
  });

  useEffect(() => {
    const updateRange = () => {
      const containerW = viewportRef.current?.clientWidth ?? 1180;
      const rowW = rowRef.current?.scrollWidth ?? 1420;

      if (rowW > containerW) {
        const start = Math.min(48, Math.round(containerW * 0.035));
        const end = -(rowW - containerW);
        setGlideRange({ start, end });
      } else {
        const centered = Math.round((containerW - rowW) / 2);
        setGlideRange({ start: centered + 28, end: centered - 16 });
      }
    };

    updateRange();
    const ro = new ResizeObserver(updateRange);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (rowRef.current) ro.observe(rowRef.current);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });
  const smoothProgress = useSpring(scrollYProgress, LIQUID_SPRING);

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    const clamped = Math.max(0, Math.min(1, latest));
    const nextIdx = Math.min(
      CAPABILITY_ITEMS.length,
      Math.max(1, Math.round(clamped * (CAPABILITY_ITEMS.length - 1)) + 1),
    );
    setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  // Measured GPU horizontal glide + counter-parallax giant `FOKUS` backdrop
  const trackX = useTransform(smoothProgress, [0, 1], [glideRange.start, glideRange.end]);
  const backdropScale = useTransform(smoothProgress, [0, 1], [0.94, 1.07]);
  const backdropX = useTransform(smoothProgress, [0, 1], ['3%', '-3%']);

  return (
    <section
      ref={trackRef}
      aria-label="Empat fokus keahlian utama"
      className="relative h-[180vh] bg-linear-to-b from-[#F6F1E9] via-[#EFE7DA] to-[#EAE0D0] text-[#211814] border-t border-[#8A6D4B]/18"
    >
      <div className="sticky top-0 h-[100dvh] flex flex-col justify-center overflow-x-clip px-8 lg:px-12">
        {/* Top Quiet Section Header & Live Kinetic Progress HUD */}
        <div className="w-full max-w-[1440px] mx-auto mb-8 xl:mb-10 flex items-end justify-between gap-6 relative z-10">
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#654B39]">
              BIDANG KEAHLIAN · 01 — 04
            </p>
            <h2 className="font-serif text-3xl xl:text-4xl font-light text-[#211814] leading-tight">
              Fokus <span className="italic text-[#654B39]">Keahlian Utama</span>
            </h2>
          </div>

          <div className="flex items-center gap-4 pb-1">
            <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#654B39] tabular-nums">
              {String(activeIndex).padStart(2, '0')} / {String(CAPABILITY_ITEMS.length).padStart(2, '0')}
            </span>
            <div
              aria-hidden="true"
              className="w-28 h-[2px] bg-[#8A6D4B]/22 rounded-full overflow-hidden"
            >
              <motion.div
                style={{ scaleX: smoothProgress }}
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

        {/* Counter-Parallax Giant Pinned Display Word (`FOKUS`) */}
        <motion.div
          aria-hidden="true"
          style={{ scale: backdropScale, x: backdropX }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center select-none will-change-transform"
        >
          <span
            className="font-serif italic font-light uppercase tracking-[0.06em] leading-none text-[#33241C]/[0.075]"
            style={{ fontSize: 'clamp(6rem, 16vw, 13.5rem)' }}
          >
            FOKUS
          </span>
        </motion.div>

        {/* Foreground Arc-Wave Gliding Smoked-Glass Capability Cards (Single-Layer Blur) */}
        <div ref={viewportRef} className="relative z-10 w-full max-w-[1440px] mx-auto py-5">
          <motion.div
            ref={rowRef}
            style={{ x: trackX }}
            className="flex w-max items-stretch gap-5 will-change-transform"
          >
            {CAPABILITY_ITEMS.map((item, idx) => (
              <ArcCapabilityCard
                key={item.code}
                item={item}
                index={idx}
                total={CAPABILITY_ITEMS.length}
                smoothProgress={smoothProgress}
              />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

/**
 * Pinned Giant `FOKUS` + Arc-Gliding Frosted Glass Track:
 * - Desktop (`>=1024px`): Spring-damped `180vh` sticky track with counter-parallax backdrop,
 *   organic per-card arc choreography, ResizeObserver bounds, and live `01 / 04` HUD.
 * - Mobile & Tablet (`<1024px`): Horizontal swipeable snap carousel with pagination dots.
 */
export const PinnedCapabilitiesTrack: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  if (isDesktop && !prefersReducedMotion) {
    return <DesktopPinnedCapabilities />;
  }

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    const ratio = el.scrollLeft / maxScroll;
    const nextIdx = Math.round(ratio * (CAPABILITY_ITEMS.length - 1));
    setActiveSlide(Math.max(0, Math.min(CAPABILITY_ITEMS.length - 1, nextIdx)));
  };

  return (
    <section
      aria-label="Empat fokus keahlian utama"
      className="relative bg-linear-to-b from-[#F6F1E9] to-[#EAE0D0] text-[#211814] py-14 sm:py-18 px-5 sm:px-7 md:px-10 border-t border-[#8A6D4B]/18 overflow-x-clip"
    >
      <div className="max-w-[1440px] mx-auto space-y-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#8A6D4B]">
              BIDANG KEAHLIAN · 01 — 04
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-[#211814] leading-tight">
              Fokus <span className="italic text-[#654B39]">Keahlian Utama</span>
            </h2>
          </div>

          {!isDesktop && (
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] uppercase text-[#654B39]">
              <span>Geser</span>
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
          <>
            <div
              ref={carouselRef}
              onScroll={handleCarouselScroll}
              className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3 -mx-5 px-5 sm:-mx-7 sm:px-7"
            >
              {CAPABILITY_ITEMS.map((item) => (
                <CapabilityCard
                  key={item.code}
                  item={item}
                  className="w-[82vw] max-w-[332px] shrink-0 snap-center"
                />
              ))}
            </div>

            <div className="flex items-center justify-center gap-2 pt-1" aria-hidden="true">
              {CAPABILITY_ITEMS.map((item, idx) => (
                <span
                  key={item.code}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeSlide
                      ? 'w-6 bg-[#8A6D4B]'
                      : 'w-1.5 bg-[#8A6D4B]/30'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};
