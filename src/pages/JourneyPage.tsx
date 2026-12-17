import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, CheckCircle2, MapPin } from 'lucide-react';
import {
  journeyCategories,
  journeyMilestones,
  type JourneyCategory,
  type JourneyMilestone,
} from '@/data/journey';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY } from '@/utils/motion';

const COMPACT_JOURNEY_LABELS: Record<'Semua' | JourneyCategory, string> = {
  Semua: 'Semua',
  'Pengalaman Profesional': 'Profesional',
  Organisasi: 'Organisasi',
  'Proyek & Studio': 'Proyek & Studio',
  Pendidikan: 'Pendidikan',
};

interface JourneyMilestoneCardProps {
  item: JourneyMilestone;
  index: number;
  total: number;
  isNodeActive: boolean;
  prefersReducedMotion: boolean;
  registerRef: (el: HTMLElement | null) => void;
}

/**
 * Per-card GPU-composited scroll presence (`scale` + `opacity` + subtle chapter numeral drift).
 * Runs purely on transform/opacity at 120fps without clipping or sticky overlap.
 */
const JourneyMilestoneCard: React.FC<JourneyMilestoneCardProps> = ({
  item,
  index,
  total,
  isNodeActive,
  prefersReducedMotion,
  registerRef,
}) => {
  const localRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: localRef,
    offset: ['start 92%', 'center center', 'end 8%'],
  });

  const cardScale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    prefersReducedMotion ? [1, 1, 1] : [0.985, 1, 0.992],
  );
  const cardOpacity = useTransform(
    scrollYProgress,
    [0, 0.25, 0.78, 1],
    prefersReducedMotion ? [1, 1, 1, 1] : [0.76, 1, 1, 0.88],
  );
  const chapterY = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    prefersReducedMotion ? [0, 0, 0] : [8, 0, -6],
  );

  return (
    <motion.article
      id={`journey-card-${item.id}`}
      ref={(el) => {
        localRef.current = el;
        registerRef(el);
      }}
      style={{ scale: cardScale, opacity: cardOpacity }}
      className={`relative rounded-2xl bg-[#FCF9F4] border p-5 sm:p-7 md:p-8 transition-[border-color,box-shadow] duration-300 will-change-[transform,opacity] ${
        isNodeActive
          ? 'border-[#8A6D4B]/60 shadow-[0_14px_34px_rgba(33,24,20,0.09)]'
          : 'border-[#211814]/12 shadow-[0_6px_20px_rgba(33,24,20,0.04)]'
      }`}
    >
      {/* Active Left Hairline Accent */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-5 bottom-5 w-[2px] rounded-full transition-colors duration-300 ${
          isNodeActive ? 'bg-[#8A6D4B]' : 'bg-[#DFC8A6]/65'
        }`}
      />

      {/* Milestone Phase Dot on Vertical Rail */}
      <span
        aria-hidden="true"
        className={`hidden md:block pointer-events-none absolute -left-[29px] top-9 size-[9px] rounded-full border transition-all duration-300 ${
          isNodeActive
            ? 'scale-125 border-[#8A6D4B] bg-[#DFC8A6] shadow-[0_0_10px_rgba(185,141,97,0.55)]'
            : 'border-[#8A6D4B]/50 bg-[#F5EFE6]'
        }`}
      />

      {/* Header Metadata */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#211814]/10">
        <div className="flex items-baseline gap-3.5 min-w-0">
          <motion.span
            style={{ y: chapterY }}
            className={`font-serif italic text-2xl sm:text-3xl leading-none tabular-nums shrink-0 transition-colors duration-300 ${
              isNodeActive ? 'text-[#8A6D4B]' : 'text-[#8A6D4B]/60'
            }`}
          >
            {item.chapter}
          </motion.span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] tracking-[0.16em] uppercase">
              <span className="text-[#6E4F3A] font-medium">{item.category}</span>
              <span aria-hidden="true" className="text-[#211814]/25">
                ·
              </span>
              <span className="text-[#5F4E41]">{item.periodLabel}</span>
              {item.isActive && (
                <>
                  <span aria-hidden="true" className="text-[#211814]/25">
                    ·
                  </span>
                  <span className="text-[#8A6D4B] font-medium">Aktif</span>
                </>
              )}
            </div>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] uppercase text-[#5F4E41]">
          <MapPin className="size-3 text-[#8A6D4B] shrink-0" aria-hidden="true" />
          <span>{item.location}</span>
        </span>
      </div>

      {/* Title, Narrative & Full Uncropped Verified Highlights */}
      <div className="pt-5 space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl leading-[1.15] font-normal text-[#1E1714]">
          {item.title}
        </h2>

        <p className="font-sans text-sm sm:text-[15px] leading-[1.72] text-[#3A312B]">
          {item.summary}
        </p>

        <div className="pt-2 space-y-2.5">
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#8A6D4B] font-medium">
            CATATAN UTAMA
          </p>
          <ul className="space-y-3">
            {item.highlights.map((hl) => (
              <li
                key={hl}
                className="flex items-start gap-2.5 font-sans text-sm text-[#2E231D] leading-[1.7]"
              >
                <CheckCircle2
                  className="size-4 text-[#8A6D4B] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{hl}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Subtle Footer Counter */}
      <div className="mt-5 pt-3.5 border-t border-[#211814]/10 flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.16em] uppercase text-[#6E6359] tabular-nums">
        <span>
          FASE {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        <span className="text-[#8A6D4B]">AMDZ · RECORD</span>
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
export const JourneyPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | JourneyCategory>('Semua');
  const [activeId, setActiveId] = useState<string>(journeyMilestones[0].id);
  const railRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const isNavigatingRef = useRef<boolean>(false);
  const navTimeoutRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const { scrollTo } = useSmoothScroll();

  const { scrollYProgress: railProgress } = useScroll({
    target: railRef,
    offset: ['start 30%', 'end 82%'],
  });
  const smoothRailProgress = useSpring(railProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const filteredMilestones = useMemo(() => {
    if (selectedCategory === 'Semua') return journeyMilestones;
    return journeyMilestones.filter((m) => m.category === selectedCategory);
  }, [selectedCategory]);

  const activeIndex = useMemo(() => {
    const idx = filteredMilestones.findIndex((m) => m.id === activeId);
    return idx >= 0 ? idx : 0;
  }, [filteredMilestones, activeId]);

  const activeMilestone = filteredMilestones[activeIndex] ?? filteredMilestones[0];

  const categoryOptions = useMemo(
    () =>
      journeyCategories.map((cat) => ({
        value: cat,
        label: COMPACT_JOURNEY_LABELS[cat],
        badge:
          cat === 'Semua'
            ? journeyMilestones.length
            : journeyMilestones.filter((m) => m.category === cat).length,
      })),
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

  const handleSelectCategory = (cat: 'Semua' | JourneyCategory) => {
    setSelectedCategory(cat);
    const nextList =
      cat === 'Semua'
        ? journeyMilestones
        : journeyMilestones.filter((m) => m.category === cat);
    if (nextList.length > 0) {
      setActiveId(nextList[0].id);
    }
  };

  return (
    <div className="w-full overflow-x-clip">
      {/* Calm Muted Espresso Header with Safe Navbar Clearance */}
      <section className="relative bg-[#221915] text-ivory pt-28 sm:pt-32 md:pt-36 pb-12 sm:pb-14 md:pb-16 px-5 sm:px-7 md:px-10 lg:px-12 border-b border-[#DFC8A6]/15">
        <div className="relative z-10 max-w-[1440px] mx-auto">
          <Reveal
            variant="up"
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.18em] whitespace-nowrap font-medium text-champagne">
              CAREER TIMELINE
            </span>
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.16em] whitespace-nowrap font-medium text-taupe tabular-nums">
              {String(filteredMilestones.length).padStart(2, '0')} FASE TERVERIFIKASI
            </span>
          </Reveal>
          <HairlineRule tone="champagne" immediate className="mt-5" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 pt-8 lg:pt-10 items-end">
            <div className="lg:col-span-7">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-light tracking-tight text-ivory/95"
                lines={[
                  <>Rekam Jejak Belajar,</>,
                  <>
                    <span className="italic text-champagne/90">Magang &amp; Karya</span>
                  </>,
                ]}
              />
            </div>
            <Reveal variant="up" delay={0.12} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-ivory/80 leading-relaxed">
                Kronologi pendidikan, magang industri PT Puskomedia, studio klien SatuRuang Creative, dan kepemimpinan kaderisasi HMPSTI.
              </p>
            </Reveal>
          </div>

          <div className="mt-8 lg:mt-10">
            <SegmentedControl
              options={categoryOptions}
              value={selectedCategory}
              onChange={handleSelectCategory}
              layoutId="journey-category-pill"
              ariaLabel="Filter linimasa berdasarkan kategori"
              surface="dark"
            />
          </div>
        </div>
      </section>

      {/* Calm Warm Almond Editorial Timeline Body — 0% Card Stacking / 0% Clipping */}
      <section className="relative bg-[#F5EFE6] text-[#1E1714] py-12 sm:py-16 md:py-20 lg:py-24 px-5 sm:px-7 md:px-10 lg:px-12">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
          {/* LEFT INDEX RAIL (Desktop Sticky Only; Hidden Duplication on Mobile) */}
          <aside className="hidden lg:block lg:sticky lg:top-28 self-start space-y-6">
            <div className="space-y-2.5 pb-4 border-b border-[#211814]/10">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#8A6D4B] tabular-nums">
                  INDEKS FASE
                </p>
                <div className="flex items-baseline gap-1 font-serif italic text-xl text-[#1E1714] tabular-nums overflow-hidden h-7">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={activeIndex}
                      initial={prefersReducedMotion ? false : { y: 12, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { y: -12, opacity: 0 }}
                      transition={{ duration: 0.22, ease: EASE_LUXURY }}
                      className="inline-block text-[#8A6D4B]"
                    >
                      {String(activeIndex + 1).padStart(2, '0')}
                    </motion.span>
                  </AnimatePresence>
                  <span className="font-mono text-[10px] not-italic text-[#6E6359]">
                    / {String(filteredMilestones.length).padStart(2, '0')}
                  </span>
                </div>
              </div>
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-[#211814]/10 overflow-hidden rounded-full"
              >
                <motion.div
                  style={{ scaleX: prefersReducedMotion ? 1 : smoothRailProgress }}
                  className="h-full w-full origin-left bg-linear-to-r from-[#8A6D4B] to-[#B98D61] will-change-transform"
                />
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
                    className={`w-full text-left pl-3.5 pr-3 py-2.5 border-l-2 transition-colors duration-200 cursor-pointer rounded-r-lg ${
                      isSelected
                        ? 'border-[#8A6D4B] bg-[#FCF9F4] text-[#1E1714]'
                        : 'border-transparent text-[#5F4E41] hover:text-[#1E1714] hover:border-[#8A6D4B]/50'
                    }`}
                  >
                    <span className="block font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#8A6D4B] tabular-nums">
                      {item.chapter} · {item.periodLabel}
                    </span>
                    <span className="block font-serif text-[15px] leading-snug font-medium mt-0.5">
                      {rolePart}
                    </span>
                    {orgPart && (
                      <span className="block font-sans text-[11px] text-[#5F4E41] truncate mt-0.5">
                        {orgPart}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-[#211814]/10">
              <Link
                to="/skills"
                data-cursor-label="VIEW"
                className="inline-flex items-center gap-1.5 min-h-[44px] font-mono text-[10.5px] tracking-[0.18em] uppercase text-[#1E1714] hover:text-[#8A6D4B] transition-colors"
              >
                <span>Explore Skills</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </aside>

          {/* RIGHT NON-OVERLAPPING TIMELINE CARDS */}
          <div ref={railRef} className="relative min-w-0 md:pl-8">
            {/* Vertical 1px Champagne Hairline Rail */}
            <div
              aria-hidden="true"
              className="hidden md:block pointer-events-none absolute left-[7px] top-6 bottom-8 w-px bg-[#211814]/12"
            >
              <motion.div
                style={{ scaleY: prefersReducedMotion ? 1 : smoothRailProgress }}
                className="w-full h-full origin-top bg-linear-to-b from-[#8A6D4B] via-[#B98D61] to-[#DFC8A6] will-change-transform"
              />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={selectedCategory}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: EASE_LUXURY }}
                className="space-y-6 md:space-y-7"
              >
              {filteredMilestones.map((item, idx) => (
                <JourneyMilestoneCard
                  key={`${selectedCategory}-${item.id}`}
                  item={item}
                  index={idx}
                  total={filteredMilestones.length}
                  isNodeActive={activeMilestone?.id === item.id}
                  prefersReducedMotion={Boolean(prefersReducedMotion)}
                  registerRef={(el) => {
                    cardRefs.current[item.id] = el;
                  }}
                />
              ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </div>
  );
};
