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
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useSpecularBorder } from '@/hooks/useSpecularBorder';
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
    proofPill: '60–144 FPS Lab',
    proofRoute: '/lab',
    proofLabel: 'Coba di Creative Lab',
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
    lineOne: 'Pengembangan aplikasi mobile memakai Flutter, Dart, MySQL, dan layanan Firebase.',
    lineTwo: 'Real-time CRUD Cloud Firestore, autentikasi akun, serta penyimpanan foto SOMASII.',
    proofPill: 'Flutter & Firebase',
    proofRoute: '/projects/somasii-lost-and-found',
    proofLabel: 'Lihat Proyek SOMASII',
    accentBar: 'bg-[#654B39]',
  },
  {
    code: '04',
    title: 'Studio & Tim',
    lineOne: 'Developer di Satu Ruang Creative untuk proyek web & visual, serta mengoordinasi Bidang Kaderisasi HMPSTI.',
    lineTwo: 'Terbiasa kolaborasi lintas divisi dari spesifikasi sistem hingga rilis nyata.',
    proofPill: 'Satu Ruang & HMPSTI',
    proofRoute: '/journey',
    proofLabel: 'Lihat Linimasa',
    accentBar: 'bg-[#8A6D4B]',
  },
] as const;

const LEFT_ITEMS = [CAPABILITY_ITEMS[0], CAPABILITY_ITEMS[2]] as const;
const RIGHT_ITEMS = [CAPABILITY_ITEMS[1], CAPABILITY_ITEMS[3]] as const;

const DisciplineMotifSvg: React.FC<{ code: string }> = ({ code }) => {
  if (code === '01') {
    // UI Grid Layout architectural wireframe
    return (
      <svg viewBox="0 0 180 56" className="w-full h-full" fill="none" aria-hidden="true">
        <rect x="10" y="8" width="160" height="40" rx="5" stroke="#8A6D4B" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="10" y1="18" x2="170" y2="18" stroke="#8A6D4B" strokeOpacity="0.32" strokeWidth="0.9" />
        <circle cx="18" cy="13" r="1.5" fill="#B08960" />
        <circle cx="24" cy="13" r="1.5" fill="#8A6D4B" />
        <rect x="18" y="23" width="52" height="19" rx="3" stroke="#654B39" strokeOpacity="0.55" strokeWidth="1" fill="#EFE6D8" fillOpacity="0.7" />
        <rect x="76" y="23" width="42" height="8" rx="2" stroke="#8A6D4B" strokeOpacity="0.48" strokeWidth="0.9" />
        <rect x="122" y="23" width="40" height="8" rx="2" stroke="#8A6D4B" strokeOpacity="0.48" strokeWidth="0.9" />
        <rect x="76" y="34" width="86" height="8" rx="2" stroke="#B08960" strokeOpacity="0.55" strokeWidth="0.9" />
      </svg>
    );
  }
  if (code === '02') {
    // QA Precision Gauge calibrated arc + needle
    return (
      <svg viewBox="0 0 180 56" className="w-full h-full" fill="none" aria-hidden="true">
        <path d="M52 46 A38 38 0 0 1 128 46" stroke="#8A6D4B" strokeOpacity="0.28" strokeWidth="4" strokeLinecap="round" />
        <path d="M52 46 A38 38 0 0 1 106 11.5" stroke="#654B39" strokeWidth="4" strokeLinecap="round" />
        <line x1="90" y1="46" x2="108" y2="18" stroke="#241914" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="90" cy="46" r="3" fill="#8A6D4B" stroke="#FDFBF7" strokeWidth="1" />
        <line x1="22" y1="46" x2="40" y2="46" stroke="#8A6D4B" strokeOpacity="0.35" strokeDasharray="2 3" />
        <line x1="140" y1="46" x2="158" y2="46" stroke="#8A6D4B" strokeOpacity="0.35" strokeDasharray="2 3" />
      </svg>
    );
  }
  if (code === '03') {
    // Mobile App Frame double-column viewport blueprint
    return (
      <svg viewBox="0 0 180 56" className="w-full h-full" fill="none" aria-hidden="true">
        <rect x="38" y="6" width="38" height="44" rx="6" stroke="#654B39" strokeOpacity="0.58" strokeWidth="1.1" fill="#FDFBF7" fillOpacity="0.7" />
        <line x1="51" y1="11" x2="63" y2="11" stroke="#8A6D4B" strokeWidth="1.2" strokeLinecap="round" />
        <rect x="44" y="16" width="26" height="10" rx="2" stroke="#B08960" strokeWidth="0.9" />
        <rect x="44" y="29" width="26" height="14" rx="2" stroke="#8A6D4B" strokeOpacity="0.45" strokeWidth="0.9" />
        <path d="M82 28 H98" stroke="#8A6D4B" strokeOpacity="0.65" strokeWidth="1" strokeDasharray="2 2" />
        <rect x="104" y="10" width="38" height="36" rx="5" stroke="#8A6D4B" strokeOpacity="0.48" strokeWidth="1" />
        <circle cx="123" cy="22" r="5" stroke="#654B39" strokeWidth="1" />
        <line x1="112" y1="34" x2="134" y2="34" stroke="#8A6D4B" strokeOpacity="0.55" strokeWidth="1" />
        <line x1="116" y1="39" x2="130" y2="39" stroke="#8A6D4B" strokeOpacity="0.35" strokeWidth="1" />
      </svg>
    );
  }
  // 04: Studio Compass geometric dial + cardinal nodes
  return (
    <svg viewBox="0 0 180 56" className="w-full h-full" fill="none" aria-hidden="true">
      <circle cx="90" cy="28" r="20" stroke="#8A6D4B" strokeOpacity="0.38" strokeWidth="1" />
      <circle cx="90" cy="28" r="12" stroke="#8A6D4B" strokeOpacity="0.25" strokeWidth="0.85" strokeDasharray="2 3" />
      <polygon points="90,11 94,28 90,45 86,28" fill="#B08960" fillOpacity="0.35" stroke="#654B39" strokeWidth="0.9" />
      <line x1="36" y1="28" x2="64" y2="28" stroke="#8A6D4B" strokeOpacity="0.4" strokeWidth="0.9" />
      <line x1="116" y1="28" x2="144" y2="28" stroke="#8A6D4B" strokeOpacity="0.4" strokeWidth="0.9" />
      <circle cx="90" cy="28" r="2.2" fill="#241914" />
      <circle cx="36" cy="28" r="2" fill="#8A6D4B" />
      <circle cx="144" cy="28" r="2" fill="#8A6D4B" />
    </svg>
  );
};

/**
 * Interactive Dual-Column Opposing Parallax `Fokus` Matrix (`#EFE6D8`):
 * - Hovering or tapping any card highlights its factual proof pill & direct route link.
 * - Single section `useScroll` bound cleanly with opposing GPU `y` motion on Desktop.
 */
export const PinnedCapabilitiesTrack: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const isWideDesktop = useMediaQuery('(min-width: 1536px)');
  const specularProps = useSpecularBorder();
  const disableMotion = Boolean(prefersReducedMotion);
  const enableOpposingParallax = isDesktop && !isWideDesktop && !disableMotion;
  const [activeCode, setActiveCode] = useState<string>('01');

  const renderCard = (item: CapabilityItem) => {
    const isActive = activeCode === item.code;

    return (
      <div
        key={item.code}
        onMouseEnter={() => prefetchRoute(item.proofRoute)}
        onClick={() => setActiveCode(item.code)}
        {...specularProps}
      >
        <SpotlightCard
          as="article"
          tone="light"
          className={`surface-warm-stationery specular-card-light group h-full flex flex-col justify-between gap-4 rounded-2xl p-5 lg:p-6 min-h-[230px] cursor-pointer ${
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

            {/* Fixed-Height Recessed Architectural Motif Stage (h-14/h-16 — Zero Layout Shift) */}
            <div className="surface-inset-well-light h-14 sm:h-16 w-full rounded-xl px-3 py-1.5 flex items-center justify-center overflow-hidden">
              <DisciplineMotifSvg code={item.code} />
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
              data-cursor-label="Buka"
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
      </div>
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
      data-cursor-tone="light"
      aria-label="Empat fokus keahlian utama"
      style={{ contain: 'layout paint' }}
      className="relative bg-[#EFE6D8] text-[#241914] py-12 sm:py-16 lg:py-20 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-x-clip"
    >
      {enableOpposingParallax ? (
        renderDesktopParallaxGrid()
      ) : (
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto space-y-8 sm:space-y-10">
          <CapabilitiesHeader />
          <div className="contain-grid grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-4 sm:gap-5 items-stretch">
            {CAPABILITY_ITEMS.map(renderCard)}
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

    <MagneticButton maxPull={3}>
      <Link
        to="/skills"
        data-cursor-label="Lihat"
        onMouseEnter={() => prefetchRoute('/skills')}
        onFocus={() => prefetchRoute('/skills')}
        onTouchStart={() => prefetchRoute('/skills')}
        className="group self-start sm:self-auto inline-flex items-center gap-2 min-h-[44px] font-mono text-xs tracking-[0.18em] uppercase font-medium text-[#211814] hover:text-[#8A6D4B] transition-colors"
      >
        <span className="border-b border-[#8A6D4B]/65 pb-0.5 group-hover:border-[#211814] transition-colors">
          Lihat Semua Keahlian
        </span>
        <ArrowRight
          className="size-4 transition-transform duration-250 group-hover:translate-x-[3px]"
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

      <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto space-y-10 sm:space-y-12">
        <CapabilitiesHeader />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-7 items-start">
          <motion.div
            style={{ y: leftColY }}
            className="space-y-5 lg:space-y-6 will-change-transform"
          >
            {LEFT_ITEMS.map(renderCard)}
          </motion.div>

          <motion.div
            style={{ y: rightColY }}
            className="space-y-5 lg:space-y-6 md:mt-6 will-change-transform"
          >
            {RIGHT_ITEMS.map(renderCard)}
          </motion.div>
        </div>
      </div>
    </>
  );
};
