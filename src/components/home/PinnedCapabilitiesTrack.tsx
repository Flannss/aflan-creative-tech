import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { useCanHoverFine, useMediaQuery } from '@/hooks/useMediaQuery';
import { useSpecularBorder } from '@/hooks/useSpecularBorder';
import { SPRING_TACTILE } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface CapabilityItem {
  code: string;
  title: string;
  lineOne: string;
  lineTwo: string;
  proofPill: string;
  proofRoute: string;
  proofLabel: string;
  accentBar: string;
}

const CAPABILITY_ITEMS: readonly CapabilityItem[] = [
  {
    code: '01',
    title: 'Frontend & UI/UX',
    lineOne: 'React, TypeScript, Tailwind CSS, dan tata letak responsif di tiga ukuran layar.',
    lineTwo: 'Fokus pada komponen bersih, kontras nyaman dibaca, serta animasi GPU 60–120 FPS.',
    proofPill: '60–120 FPS Lab',
    proofRoute: '/lab',
    proofLabel: 'Coba di Studio Lab',
    accentBar: 'bg-[#8A6D4B]',
  },
  {
    code: '02',
    title: 'Software QA & Audit',
    lineOne: 'Pengujian fungsional berbasis bukti visual untuk menemukan bug antarmuka dan alur.',
    lineTwo: 'Mengaudit 1.950 komponen ASIS Builder di PT Puskomedia Indonesia Kreatif.',
    proofPill: '1.950 Komponen ASIS',
    proofRoute: '/projects/asis-builder-page-generator',
    proofLabel: 'Lihat Studi Kasus ASIS',
    accentBar: 'bg-[#B08960]',
  },
  {
    code: '03',
    title: 'Mobile & Web App',
    lineOne: 'Pengembangan aplikasi mobile memakai Flutter, Dart, MySQL, dan ekosistem Firebase.',
    lineTwo: 'Real-time CRUD Cloud Firestore, autentikasi akun, serta penyimpanan foto SOMASII.',
    proofPill: 'Flutter & Firebase',
    proofRoute: '/projects/somasii-lost-and-found',
    proofLabel: 'Lihat Proyek SOMASII',
    accentBar: 'bg-[#654B39]',
  },
  {
    code: '04',
    title: 'Studio & Tim',
    lineOne: 'Ikut mendirikan SatuRuang Creative untuk proyek web & visual, serta memimpin Kaderisasi HMPSTI.',
    lineTwo: 'Terbiasa kolaborasi lintas divisi dari spesifikasi sistem hingga rilis nyata.',
    proofPill: 'SatuRuang & HMPSTI',
    proofRoute: '/journey',
    proofLabel: 'Lihat Linimasa',
    accentBar: 'bg-[#8A6D4B]',
  },
] as const;

const LEFT_ITEMS = [CAPABILITY_ITEMS[0], CAPABILITY_ITEMS[2]] as const;
const RIGHT_ITEMS = [CAPABILITY_ITEMS[1], CAPABILITY_ITEMS[3]] as const;

/**
 * Interactive Dual-Column Opposing Parallax `Fokus` Matrix (`#F6F1E9` -> `#EAE0D0`):
 * - Hovering or tapping any card highlights its factual proof pill & direct route link.
 * - Single section `useScroll` bound cleanly with opposing GPU `y` motion on Desktop.
 */
export const PinnedCapabilitiesTrack: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const canHoverFine = useCanHoverFine();
  const specularProps = useSpecularBorder();
  const disableMotion = Boolean(prefersReducedMotion);
  const enableOpposingParallax = isDesktop && !disableMotion;
  const [activeCode, setActiveCode] = useState<string>('01');

  const renderCard = (item: CapabilityItem) => {
    const isActive = activeCode === item.code;

    return (
      <motion.div
        key={item.code}
        whileHover={canHoverFine && !disableMotion ? { y: -4, transition: SPRING_TACTILE } : undefined}
        onMouseEnter={() => {
          setActiveCode(item.code);
          prefetchRoute(item.proofRoute);
        }}
        onClick={() => setActiveCode(item.code)}
        {...specularProps}
      >
        <SpotlightCard
          as="article"
          tone="light"
          className={`surface-warm-stationery specular-card-light group flex flex-col justify-between gap-6 rounded-2xl p-6 sm:p-7 min-h-[258px] cursor-pointer ${
            isActive ? 'border-[#654B39]/65' : ''
          }`}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 inset-x-0 h-[2px] ${item.accentBar} transition-opacity duration-300 ${
              isActive ? 'opacity-100' : 'opacity-55'
            }`}
          />

          <div className="relative z-10 space-y-3.5">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#8A6D4B]/16">
              <span
                className={`font-mono text-[11px] tracking-[0.22em] uppercase font-medium tabular-nums transition-colors duration-250 ${
                  isActive ? 'text-[#6E5032]' : 'text-[#8A6D4B]/80'
                }`}
              >
                {item.code}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[9.5px] tracking-[0.14em] uppercase transition-all duration-300 ${
                  isActive
                    ? 'border-[#8A6D4B]/55 bg-[#EFE8DC] text-[#15100D] opacity-100 translate-y-0'
                    : 'border-[#8A6D4B]/20 bg-[#FAF7F2] text-[#654B39] opacity-85'
                }`}
              >
                <span aria-hidden="true" className="size-1.5 rounded-full bg-[#B08960]" />
                {item.proofPill}
              </span>
            </div>

            <h3 className="font-serif text-2xl sm:text-[1.7rem] font-normal leading-snug text-[#211814]">
              {item.title}
            </h3>

            <div className="space-y-2 font-sans text-xs sm:text-sm text-[#33241C]/86 leading-[1.68]">
              <p>{item.lineOne}</p>
              <p className="text-[#654B39]">{item.lineTwo}</p>
            </div>
          </div>

          <div className="relative z-10 pt-2.5 border-t border-[#8A6D4B]/15 flex items-center justify-between gap-3">
            <Link
              to={item.proofRoute}
              data-cursor-label="OPEN"
              onMouseEnter={() => prefetchRoute(item.proofRoute)}
              onFocus={() => prefetchRoute(item.proofRoute)}
              onTouchStart={() => prefetchRoute(item.proofRoute)}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-2 min-h-[44px] font-mono text-[10.5px] tracking-[0.16em] uppercase font-medium text-[#211814] hover:text-[#8A6D4B] transition-colors"
            >
              <span>{item.proofLabel}</span>
              <ArrowUpRight
                className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>

            <span
              className={`font-mono text-[9.5px] tracking-[0.16em] uppercase transition-opacity duration-250 ${
                isActive ? 'text-[#8A6D4B] opacity-100' : 'text-[#8A6D4B]/50 opacity-70'
              }`}
            >
              Terverifikasi
            </span>
          </div>
        </SpotlightCard>
      </motion.div>
    );
  };

  const renderDesktopParallaxGrid = () => (
    <DesktopCapabilitiesParallax
      sectionRef={sectionRef}
      renderCard={renderCard}
    />
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Empat fokus keahlian utama"
      style={{ contain: 'layout paint' }}
      className="relative bg-[#EFE6D8] text-[#241914] py-16 sm:py-24 px-5 sm:px-7 md:px-10 lg:px-12 border-t border-[#8A6D4B]/18 overflow-x-clip"
    >
      {enableOpposingParallax ? (
        renderDesktopParallaxGrid()
      ) : (
        <div className="relative z-10 max-w-[1260px] mx-auto space-y-8 sm:space-y-12">
          <CapabilitiesHeader />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-start">
            <div className="space-y-4 sm:space-y-5">{LEFT_ITEMS.map(renderCard)}</div>
            <div className="space-y-4 sm:space-y-5 md:mt-6">{RIGHT_ITEMS.map(renderCard)}</div>
          </div>
        </div>
      )}
    </section>
  );
};

const CapabilitiesHeader: React.FC = () => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
    <div className="space-y-1.5">
      <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#654B39]">
        KEAHLIAN UTAMA
      </p>
      <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-light text-[#15100D] leading-tight">
        Fokus <span className="italic text-metallic-bronze">Keahlian Utama</span>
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
          Lihat Semua Keahlian
        </span>
        <ArrowRight
          className="size-4 transition-transform duration-300 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </Link>
    </MagneticButton>
  </div>
);

const DesktopCapabilitiesParallax: React.FC<{
  sectionRef: React.RefObject<HTMLElement | null>;
  renderCard: (item: CapabilityItem) => React.ReactNode;
}> = ({ sectionRef, renderCard }) => {
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const leftColY = useTransform(scrollYProgress, [0, 1], [20, -14]);
  const rightColY = useTransform(scrollYProgress, [0, 1], [-14, 20]);
  const backdropX = useTransform(scrollYProgress, [0, 1], ['-3%', '3%']);

  return (
    <>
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
        <CapabilitiesHeader />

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
    </>
  );
};
