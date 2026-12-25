import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import { CheckCircle2, ChevronDown, MapPin } from 'lucide-react';
import {
  journeyMilestones,
  type JourneyMilestone,
} from '@/data/journey';
import { NextChapterStrip } from '@/components/layout/NextChapterStrip';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { RollingNumber } from '@/components/motion/RollingNumber';
import { SectionSeam } from '@/components/motion/SectionSeam';
import { TextReveal } from '@/components/motion/TextReveal';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY } from '@/utils/motion';

type JourneyFilterTab = 'semua' | 'industri' | 'akademik' | 'studio-org';

const JOURNEY_BUBBLE_TABS: ReadonlyArray<{ id: JourneyFilterTab; label: string }> = [
  { id: 'semua', label: 'Semua' },
  { id: 'industri', label: 'Industri' },
  { id: 'akademik', label: 'Akademik' },
  { id: 'studio-org', label: 'Studio & Organisasi' },
] as const;

const JOURNEY_BUBBLE_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 34,
  mass: 0.8,
};

function matchesJourneyTab(item: JourneyMilestone, tab: JourneyFilterTab): boolean {
  if (tab === 'semua') return true;
  if (tab === 'industri') return item.category === 'Pengalaman Profesional';
  if (tab === 'akademik') return item.category === 'Pendidikan';
  return item.category === 'Proyek & Studio' || item.category === 'Organisasi';
}

type CardTone = 'walnut' | 'ivory' | 'almond';

function getMilestoneTone(item: JourneyMilestone): {
  surface: CardTone;
  barClass: string;
  trackLabel: string;
} {
  if (item.id === 'intern-puskomedia') {
    return {
      surface: 'walnut',
      barClass: 'bg-[#DFC8A6]',
      trackLabel: 'Magang Aktif',
    };
  }
  if (item.category === 'Proyek & Studio') {
    return {
      surface: 'ivory',
      barClass: 'bg-[#B08960]',
      trackLabel: 'Studio & Proyek',
    };
  }
  if (item.category === 'Organisasi') {
    return {
      surface: 'ivory',
      barClass: 'bg-[#654B39]',
      trackLabel: 'Organisasi',
    };
  }
  return {
    surface: 'almond',
    barClass: 'bg-[#8A6D4B]',
    trackLabel: item.category === 'Pendidikan' ? 'Pendidikan' : 'PKL & Fondasi',
  };
}

interface JourneyMilestoneCardProps {
  item: JourneyMilestone;
  index: number;
  total: number;
  isNodeActive: boolean;
  prefersReducedMotion: boolean;
  registerRef: (el: HTMLElement | null) => void;
}

/**
 * Per-card GPU-composited scroll presence (`scale` + `opacity`) with 10-tone Warm Brown
 * surface differentiation by track and Accordion Expand on secondary milestones.
 */
const JourneyMilestoneCard: React.FC<JourneyMilestoneCardProps> = ({
  item,
  index,
  total,
  isNodeActive,
  prefersReducedMotion,
  registerRef,
}) => {
  const tone = getMilestoneTone(item);
  const isDark = tone.surface === 'walnut';
  const [expanded, setExpanded] = useState<boolean>(
    item.id === 'intern-puskomedia' || index === 0,
  );

  const surfaceClass = isDark
    ? isNodeActive
      ? 'bg-[#33241C] text-[#F6F1E9] border-[#B08960]/55 shadow-[0_18px_40px_rgba(33,24,20,0.22)]'
      : 'bg-[#33241C] text-[#F6F1E9] border-[#453227] shadow-[0_12px_28px_rgba(33,24,20,0.16)]'
    : tone.surface === 'ivory'
      ? isNodeActive
        ? 'bg-[#F6F1E9] text-[#211814] border-[#8A6D4B]/55 shadow-[0_14px_32px_rgba(33,24,20,0.08)]'
        : 'bg-[#F6F1E9] text-[#211814] border-[#453227]/14 shadow-[0_6px_18px_rgba(33,24,20,0.04)]'
      : isNodeActive
        ? 'bg-[#EAE0D0] text-[#211814] border-[#8A6D4B]/60 shadow-[0_14px_30px_rgba(33,24,20,0.08)]'
        : 'bg-[#EAE0D0] text-[#211814] border-[#654B39]/18 shadow-[0_5px_16px_rgba(33,24,20,0.04)]';

  return (
    <motion.article
      id={`journey-card-${item.id}`}
      ref={registerRef}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.48,
        delay: prefersReducedMotion ? 0 : Math.min(index * 0.04, 0.16),
        ease: EASE_LUXURY,
      }}
      className={`relative rounded-2xl border p-5 sm:p-7 md:p-8 transition-[border-color,box-shadow] duration-300 will-change-[transform,opacity] ${surfaceClass}`}
    >
      {/* Left Track Tonal Bar */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-5 bottom-5 w-[3px] rounded-full transition-opacity duration-300 ${tone.barClass} ${
          isNodeActive ? 'opacity-100' : 'opacity-65'
        }`}
      />

      {/* Crisp Hairline Horizontal Tick Connector into Vertical Timeline Spine */}
      <span
        aria-hidden="true"
        className={`hidden md:block pointer-events-none absolute -left-[22px] top-[40px] w-[22px] h-px transition-colors duration-300 ${
          isNodeActive
            ? 'bg-linear-to-r from-[#C29868] to-[#8A6D4B]'
            : 'bg-[#8A6D4B]/32'
        }`}
      />

      {/* Milestone Phase Dot on Vertical Rail */}
      <span
        aria-hidden="true"
        className={`hidden md:block pointer-events-none absolute -left-[29px] top-9 size-[9px] rounded-full border transition-all duration-300 ${
          isNodeActive
            ? 'scale-125 border-[#8A6D4B] bg-[#DFC8A6] shadow-[0_0_10px_rgba(176,137,96,0.55)]'
            : 'border-[#8A6D4B]/55 bg-[#F6F1E9]'
        }`}
      />

      {/* Header Metadata */}
      <div
        className={`flex flex-wrap items-start justify-between gap-3 pb-4 border-b ${
          isDark ? 'border-[#DFC8A6]/16' : 'border-[#211814]/10'
        }`}
      >
        <div className="flex items-baseline gap-3.5 min-w-0">
          <span
            className={`font-serif italic text-2xl sm:text-3xl leading-none tabular-nums shrink-0 transition-colors duration-300 ${
              isDark
                ? 'text-[#DFC8A6]'
                : isNodeActive
                  ? 'text-[#8A6D4B]'
                  : 'text-[#8A6D4B]/65'
            }`}
          >
            {item.chapter}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] tracking-[0.16em] uppercase">
              <span className={isDark ? 'text-[#DFC8A6] font-medium' : 'text-[#654B39] font-medium'}>
                {tone.trackLabel}
              </span>
              <span aria-hidden="true" className={isDark ? 'text-[#DFC8A6]/30' : 'text-[#211814]/25'}>
                ·
              </span>
              <span className={isDark ? 'text-[#EAE0D0]/80' : 'text-[#654B39]/85'}>
                {item.periodLabel}
              </span>
              {item.isActive && (
                <>
                  <span aria-hidden="true" className={isDark ? 'text-[#DFC8A6]/30' : 'text-[#211814]/25'}>
                    ·
                  </span>
                  <span className={isDark ? 'text-[#B08960] font-medium' : 'text-[#8A6D4B] font-medium'}>
                    Aktif
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] uppercase ${
            isDark ? 'text-[#EAE0D0]/75' : 'text-[#654B39]/85'
          }`}
        >
          <MapPin
            className={`size-3 shrink-0 ${isDark ? 'text-[#DFC8A6]' : 'text-[#8A6D4B]'}`}
            aria-hidden="true"
          />
          <span>{item.location}</span>
        </span>
      </div>

      {/* Title, Concise Summary & Accordion-Expandable Verified Highlights */}
      <div className="pt-5 space-y-3.5">
        <h2
          className={`font-serif text-2xl sm:text-[1.75rem] leading-[1.16] font-normal text-balance ${
            isDark ? 'text-[#F6F1E9]' : 'text-[#211814]'
          }`}
        >
          {item.title}
        </h2>

        <p
          className={`font-sans text-sm sm:text-[15px] prose-editorial ${
            isDark ? 'text-[#EAE0D0]/86' : 'text-[#33241C]/90'
          }`}
        >
          {item.summary}
        </p>

        {item.id === 'intern-puskomedia' && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 py-2.5 px-3.5 rounded-xl bg-[#211814]/70 border border-[#DFC8A6]/16 font-mono text-[10.5px] tracking-[0.14em] uppercase">
            <span className="text-[#EAE0D0]/80">
              <RollingNumber value="1.950" rollOnView className="text-[#DFC8A6] font-medium" /> Komponen Diaudit
            </span>
            <span className="text-[#EAE0D0]/70">
              <RollingNumber value="769" rollOnView className="text-[#F6F1E9] font-medium" /> Lolos Standar
            </span>
          </div>
        )}

        {/* Accordion Trigger + Expandable Verified Notes */}
        <div className="pt-1.5">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className={`inline-flex items-center gap-2 min-h-[38px] font-mono text-[10.5px] tracking-[0.16em] uppercase transition-colors cursor-pointer ${
              isDark
                ? 'text-[#DFC8A6] hover:text-[#F6F1E9]'
                : 'text-[#8A6D4B] hover:text-[#211814]'
            }`}
          >
            <span>
              {expanded
                ? 'Sembunyikan catatan'
                : `Lihat catatan utama (${item.highlights.length} poin)`}
            </span>
            <ChevronDown
              className={`size-3.5 transition-transform duration-300 ${
                expanded ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                key="highlights"
                initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={{ duration: 0.28, ease: EASE_LUXURY }}
                className="overflow-hidden"
              >
                <ul className="pt-3 space-y-2.5">
                  {item.highlights.map((hl) => (
                    <li
                      key={hl}
                      className={`flex items-start gap-2.5 font-sans text-sm leading-[1.68] ${
                        isDark ? 'text-[#F6F1E9]/88' : 'text-[#2A1F1A]'
                      }`}
                    >
                      <CheckCircle2
                        className={`size-4 shrink-0 mt-0.5 ${
                          isDark ? 'text-[#DFC8A6]' : 'text-[#8A6D4B]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Subtle Footer Counter */}
      <div
        className={`mt-5 pt-3.5 border-t flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.16em] uppercase tabular-nums ${
          isDark
            ? 'border-[#DFC8A6]/14 text-[#EAE0D0]/60'
            : 'border-[#211814]/10 text-[#654B39]/75'
        }`}
      >
        <span>
          FASE {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        <span className={isDark ? 'text-[#DFC8A6]' : 'text-[#8A6D4B]'}>
          {item.category}
        </span>
      </div>
    </motion.article>
  );
};

/**
 * Clean Non-Overlapping Editorial Timeline (`JourneyPage`):
 * - Zero `sticky` card stacking -> 0% clipping on every milestone (`01` through `07`).
 * - Generous header clearance (`pt-28 sm:pt-32 md:pt-36`) so floating Navbar never collides.
 * - Calm Warm Almond (`#F5EFE6`) canvas + crisp Warm Ivory (`#FCF9F4`) editorial cards
 *   connected by a 1px Champagne rail with active Burgundy/Champagne edge indicator.
 */
function resolveEraWatermark(item: JourneyMilestone | undefined): string {
  if (!item) return '2026';
  if (item.id === 'intern-puskomedia') return 'AKTIF';
  if (item.periodLabel.includes('2025')) return '2025';
  if (item.periodLabel.includes('2024')) return '2024';
  if (item.id === 'pkl-gt-computer') return 'PKL';
  return '2026';
}

const DesktopRailFill: React.FC<{
  targetRef: React.RefObject<HTMLDivElement | null>;
  axis: 'x' | 'y';
}> = ({ targetRef, axis }) => {
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start 30%', 'end 82%'],
  });

  if (axis === 'x') {
    return (
      <motion.div
        style={{ scaleX: scrollYProgress }}
        className="h-full w-full origin-left bg-linear-to-r from-[#8A6D4B] to-[#B08960] will-change-transform"
      />
    );
  }

  return (
    <motion.div
      style={{ scaleY: scrollYProgress }}
      className="w-full h-full origin-top bg-linear-to-b from-[#8A6D4B] via-[#B08960] to-[#DFC8A6] will-change-transform"
    />
  );
};

export const JourneyPage: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState<JourneyFilterTab>('semua');
  const [hoveredTab, setHoveredTab] = useState<JourneyFilterTab | null>(null);
  const [activeId, setActiveId] = useState<string>(journeyMilestones[0].id);
  const railRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const isNavigatingRef = useRef<boolean>(false);
  const navTimeoutRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const { scrollTo } = useSmoothScroll();

  const filteredMilestones = useMemo(
    () => journeyMilestones.filter((m) => matchesJourneyTab(m, selectedTab)),
    [selectedTab],
  );

  const activeIndex = useMemo(() => {
    const idx = filteredMilestones.findIndex((m) => m.id === activeId);
    return idx >= 0 ? idx : 0;
  }, [filteredMilestones, activeId]);

  const activeMilestone = filteredMilestones[activeIndex] ?? filteredMilestones[0];

  const tabCounts = useMemo(
    () =>
      Object.fromEntries(
        JOURNEY_BUBBLE_TABS.map((t) => [
          t.id,
          journeyMilestones.filter((m) => matchesJourneyTab(m, t.id)).length,
        ]),
      ) as Record<JourneyFilterTab, number>,
    [],
  );

  const scrollToMilestone = (id: string) => {
    setActiveId(id);
    isNavigatingRef.current = true;
    if (navTimeoutRef.current !== null) {
      window.clearTimeout(navTimeoutRef.current);
    }

    const el = cardRefs.current[id] || document.getElementById(`journey-card-${id}`);
    if (el) {
      const topOffset = isDesktop ? 116 : 96;
      const targetTop = Math.max(0, el.getBoundingClientRect().top + window.scrollY - topOffset);
      scrollTo(targetTop, {
        duration: 0.72,
        immediate: Boolean(prefersReducedMotion),
      });
    }

    const unlock = () => {
      isNavigatingRef.current = false;
      if (navTimeoutRef.current !== null) {
        window.clearTimeout(navTimeoutRef.current);
        navTimeoutRef.current = null;
      }
    };
    navTimeoutRef.current = window.setTimeout(unlock, 760);
  };

  useEffect(() => {
    const handleScroll = () => {
      if (isNavigatingRef.current || filteredMilestones.length === 0) return;

      const threshold = isDesktop ? 190 : 140;
      let nextActive = filteredMilestones[0].id;

      for (const item of filteredMilestones) {
        const el = cardRefs.current[item.id] || document.getElementById(`journey-card-${item.id}`);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          nextActive = item.id;
        } else {
          break;
        }
      }

      setActiveId((prev) => (prev === nextActive ? prev : nextActive));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (navTimeoutRef.current !== null) {
        window.clearTimeout(navTimeoutRef.current);
      }
    };
  }, [filteredMilestones, isDesktop]);

  const handleSelectTab = (tab: JourneyFilterTab) => {
    setSelectedTab(tab);
    const nextList = journeyMilestones.filter((m) => matchesJourneyTab(m, tab));
    if (nextList.length > 0) {
      setActiveId(nextList[0].id);
    }
  };

  return (
    <div className="w-full overflow-x-clip">
      {/* Semi-Dark Roasted Chocolate Header with Interactive Topographic Spotlight */}
      <section
        data-cursor-tone="dark"
        className="relative bg-[#241914] text-ivory pt-24 sm:pt-28 lg:pt-32 pb-10 sm:pb-14 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
      >
        <CalmBackdrop variant="topo-horizon" tone="dark" />
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto">
          <Reveal variant="up">
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.18em] whitespace-nowrap font-medium text-[#DFC8A6]">
              JOURNEY
            </span>
          </Reveal>
          <HairlineRule tone="champagne" immediate className="mt-5" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 pt-8 lg:pt-10 items-end">
            <div className="lg:col-span-7">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-light tracking-tight text-[#F6F1E9]"
                lines={[
                  <>Rekam Jejak Belajar,</>,
                  <>
                    <span className="italic text-[#DFC8A6]">Magang &amp; Karya</span>
                  </>,
                ]}
              />
            </div>
            <Reveal variant="up" delay={0.12} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-[#EAE0D0]/82 prose-editorial">
                Urutan kuliah, magang PT Puskomedia, studio klien SatuRuang Creative, PKL SMK, dan perjalanan di HMPSTI.
              </p>
            </Reveal>
          </div>

          <nav
            aria-label="Filter linimasa berdasarkan kategori"
            onMouseLeave={() => setHoveredTab(null)}
            className="surface-inset-well mt-8 lg:mt-10 inline-flex max-w-full items-center gap-1 rounded-full p-1.5 overflow-x-auto scrollbar-hide"
          >
            {JOURNEY_BUBBLE_TABS.map((tab) => {
              const isActive = selectedTab === tab.id;
              const isGhost = !isActive && hoveredTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTab(tab.id)}
                  onMouseEnter={() => setHoveredTab(tab.id)}
                  onFocus={() => setHoveredTab(tab.id)}
                  aria-pressed={isActive}
                  className={`relative isolate shrink-0 inline-flex items-center gap-2 min-h-[42px] px-4 py-1.5 rounded-full font-mono text-[10.5px] sm:text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#241914] font-medium'
                      : 'text-[#EFE6D8]/80 hover:text-[#E5D0AE]'
                  }`}
                >
                  {isGhost && (
                    <motion.span
                      layoutId="journey-bubble-hover"
                      aria-hidden="true"
                      transition={prefersReducedMotion ? { duration: 0 } : JOURNEY_BUBBLE_SPRING}
                      className="pointer-events-none absolute inset-0 z-0 rounded-full bg-[#E5D0AE]/12 border border-[#E5D0AE]/20"
                    />
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="journey-bubble-tab"
                      aria-hidden="true"
                      transition={prefersReducedMotion ? { duration: 0 } : JOURNEY_BUBBLE_SPRING}
                      className="pointer-events-none absolute inset-0 z-0 rounded-full bg-[#E5D0AE]"
                    />
                  )}
                  <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
                  <span
                    className={`relative z-10 font-mono text-[9.5px] tabular-nums ${
                      isActive ? 'text-[#241914]/75' : 'text-[#C4AB90]/80'
                    }`}
                  >
                    {tabCounts[tab.id]}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      <SectionSeam
        variant="editorial-notch"
        fromColor="#241914"
        toColor="#EFE6D8"
        tone="light"
      />

      {/* Spotless Warm Almond Sand Timeline Body — 0% Clipping */}
      <section
        data-cursor-tone="light"
        className="relative bg-[#EFE6D8] text-[#241914] py-12 sm:py-16 lg:py-20 px-5 sm:px-8 lg:px-10 2xl:px-12"
      >
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] 2xl:grid-cols-[320px_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
          {/* LEFT PINNED CHAPTER COLUMN (Desktop Sticky Only; Live Documentary Era Watermark) */}
          <aside className="hidden lg:block lg:sticky lg:top-28 self-start space-y-6">
            <div className="relative overflow-hidden rounded-2xl bg-[#EAE0D0]/65 border border-[#8A6D4B]/24 p-4 space-y-3">
              {/* Large Documentary Era Backdrop Watermark */}
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute -right-2 -bottom-3 overflow-hidden"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={resolveEraWatermark(activeMilestone)}
                    initial={prefersReducedMotion ? false : { y: 18, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { y: -18, opacity: 0 }}
                    transition={{ duration: 0.28, ease: EASE_LUXURY }}
                    className="block font-serif italic font-light text-[4.5rem] leading-none tracking-tight text-[#33241C]/[0.09] tabular-nums"
                  >
                    {resolveEraWatermark(activeMilestone)}
                  </motion.span>
                </AnimatePresence>
              </div>

              <div className="relative z-10 flex items-center gap-3">
                <div className="size-12 rounded-full overflow-hidden border-2 border-[#8A6D4B]/45 bg-[#EAE0D0] shrink-0 shadow-[0_6px_14px_rgba(33,24,20,0.12)]">
                  <img
                    src="/images/aflan.jpeg"
                    alt="Aflan Mu'afa Dzulfiqar"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#8A6D4B]">
                    FASE AKTIF · ERA {resolveEraWatermark(activeMilestone)}
                  </p>
                  <p className="font-serif text-sm text-[#211814] truncate">
                    Aflan Mu&apos;afa Dzulfiqar
                  </p>
                </div>
              </div>

              {/* Live Large Serif Chapter Numeral */}
              <div className="relative z-10 flex items-end justify-between gap-2">
                <div className="h-14 overflow-hidden flex items-end">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={activeMilestone?.id ?? activeIndex}
                      initial={prefersReducedMotion ? false : { y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { y: -20, opacity: 0 }}
                      transition={{ duration: 0.24, ease: EASE_LUXURY }}
                      className="inline-block font-serif italic text-5xl xl:text-6xl leading-none text-[#8A6D4B] tabular-nums"
                    >
                      {activeMilestone?.chapter ?? String(activeIndex + 1).padStart(2, '0')}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#654B39] tabular-nums pb-1 inline-flex items-baseline gap-1">
                  <RollingNumber value={String(activeIndex + 1).padStart(2, '0')} />
                  <span>/</span>
                  <RollingNumber value={String(filteredMilestones.length).padStart(2, '0')} />
                </span>
              </div>

              {activeMilestone && (
                <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#654B39] truncate">
                  {activeMilestone.periodLabel}
                </p>
              )}

              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-[#654B39]/15 overflow-hidden rounded-full"
              >
                {isDesktop && !prefersReducedMotion ? (
                  <DesktopRailFill targetRef={railRef} axis="x" />
                ) : (
                  <div className="h-full w-full bg-linear-to-r from-[#8A6D4B] to-[#B08960]" />
                )}
              </div>
            </div>

            <nav aria-label="Indeks fase perjalanan" className="space-y-1">
              {filteredMilestones.map((item) => {
                const isSelected = activeMilestone?.id === item.id;
                const [rolePart, orgPart] = item.title.split(' · ');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToMilestone(item.id)}
                    aria-current={isSelected ? 'step' : undefined}
                    className={`surface-editorial-ledger-light w-full text-left pl-4 pr-3 py-2.5 cursor-pointer rounded-r-lg ${
                      isSelected
                        ? 'bg-[#F6F1E9] text-[#211814] shadow-xs'
                        : 'text-[#654B39] hover:text-[#211814]'
                    }`}
                  >
                    <span className="block font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#8A6D4B] tabular-nums">
                      {item.chapter} · {item.periodLabel}
                    </span>
                    <span className="block font-serif text-[15px] leading-snug font-medium mt-0.5">
                      {rolePart}
                    </span>
                    {orgPart && (
                      <span className="block font-sans text-[11px] text-[#654B39]/85 truncate mt-0.5">
                        {orgPart}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* RIGHT NON-OVERLAPPING TIMELINE CARDS */}
          <div ref={railRef} className="relative min-w-0 md:pl-8">
            {/* Vertical 1px Champagne Hairline Rail */}
            <div
              aria-hidden="true"
              className="hidden md:block pointer-events-none absolute left-[7px] top-6 bottom-8 w-px bg-[#654B39]/18"
            >
              {isDesktop && !prefersReducedMotion ? (
                <DesktopRailFill targetRef={railRef} axis="y" />
              ) : (
                <div className="w-full h-full bg-linear-to-b from-[#8A6D4B] via-[#B08960] to-[#DFC8A6]" />
              )}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={selectedTab}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: EASE_LUXURY }}
                className="space-y-6 md:space-y-7"
              >
              {filteredMilestones.map((item, idx) => (
                <React.Fragment key={`${selectedTab}-${item.id}`}>
                  {idx > 0 && idx % 3 === 0 && (
                    <div aria-hidden="true" className="editorial-rule-ornament py-1">
                      <span className="editorial-rule-ornament-diamond" />
                    </div>
                  )}
                  <JourneyMilestoneCard
                    item={item}
                    index={idx}
                    total={filteredMilestones.length}
                    isNodeActive={activeMilestone?.id === item.id}
                    prefersReducedMotion={Boolean(prefersReducedMotion)}
                    registerRef={(el) => {
                      cardRefs.current[item.id] = el;
                    }}
                  />
                </React.Fragment>
              ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      <NextChapterStrip
        to="/skills"
        chapterCode="04 · SKILLS"
        label="Keahlian Teknis"
        subtitle="Stack web, mobile, QA, UI/UX, jaringan, dan alur AI."
        tone="light"
      />
    </div>
  );
};
