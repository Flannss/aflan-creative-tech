import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight, ArrowUpRight, FileText } from 'lucide-react';
import { projectsData } from '@/data/projects';
import { personalData } from '@/data/personal';
import { openCvModal } from '@/data/cv';
import { EASE_LUXURY } from '@/utils/motion';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { AmdzBrandPhilosophy } from '@/components/home/AmdzBrandPhilosophy';
import { HeroOrbitField } from '@/components/home/HeroOrbitField';
import { HeroPortrait } from '@/components/home/HeroPortrait';
import { HomeSectionRail } from '@/components/home/HomeSectionRail';
import { InlineMediaManifesto } from '@/components/home/InlineMediaManifesto';
import { KineticDisplayWord } from '@/components/home/KineticDisplayWord';
import { LenisSelectedWorks } from '@/components/home/LenisSelectedWorks';
import { PinnedCapabilitiesTrack } from '@/components/home/PinnedCapabilitiesTrack';
import { VelocityMarqueeBridge } from '@/components/home/VelocityMarqueeBridge';
import { SunlitAtelierBackdrop } from '@/components/motion/SunlitAtelierBackdrop';
import { KineticLabel } from '@/components/motion/KineticLabel';
import { KineticWaveField } from '@/components/motion/KineticWaveField';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { RollingNumber } from '@/components/motion/RollingNumber';
import { SectionSeam } from '@/components/motion/SectionSeam';
import { TextReveal } from '@/components/motion/TextReveal';
import { prefetchRoute } from '@/utils/routePrefetch';

interface HomePageProps {
  introReady?: boolean;
}

const FLAGSHIP_SLUGS = [
  'asis-builder-page-generator',
  'kompresor-media',
  'satu-ruang-creative',
  'somasii-lost-and-found',
] as const;

const HERO_CRAFT_ROLES = [
  'Web Developer · UI & Software Quality',
  'ASIS Builder · PT Puskomedia',
  'Satu Ruang Creative · Purwokerto',
] as const;

const HERO_QUICK_LINKS = [
  { index: '01', label: 'PRODI', value: 'TI24A · Amikom Purwokerto', to: '/about' },
  { index: '02', label: 'MAGANG', value: 'PT Puskomedia', to: '/projects/asis-builder-page-generator' },
  { index: '03', label: 'STUDIO', value: 'Satu Ruang Creative', to: '/journey' },
] as const;

function getPurwokertoWibClock(): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: personalData.timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
      .format(new Date())
      .replace('.', ':');
  } catch {
    return '--:--';
  }
}

export const HomePage: React.FC<HomePageProps> = ({ introReady = true }) => {
  const prefersReducedMotion = useReducedMotion();
  const isTabletOrDesktop = useMediaQuery('(min-width: 768px)');
  const isDesktopLayout = useMediaQuery('(min-width: 1280px)');
  const disableMotion = Boolean(prefersReducedMotion);
  const enableHeroParallax = isTabletOrDesktop && !disableMotion;
  const [wibClock, setWibClock] = useState<string>(getPurwokertoWibClock);
  const [craftIdx, setCraftIdx] = useState<number>(0);
  const [craftPaused, setCraftPaused] = useState<boolean>(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setWibClock(getPurwokertoWibClock());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (disableMotion || craftPaused) return;
    const id = window.setInterval(() => {
      if (!document.hidden) {
        setCraftIdx((prev) => (prev + 1) % HERO_CRAFT_ROLES.length);
      }
    }, 4500);
    return () => window.clearInterval(id);
  }, [craftPaused, disableMotion]);

  const heroRef = useRef<HTMLElement | null>(null);
  const startedHiddenRef = useRef<boolean>(!introReady);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Pure Internal GPU Parallax on Flat Anchored Hero (Zero whole-viewport scale hitch, zero clip-path slicing)
  const portraitY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, enableHeroParallax ? (isDesktopLayout ? 24 : 12) : 0],
  );
  const portraitScale = useTransform(
    scrollYProgress,
    [0, 1],
    [1, enableHeroParallax ? 1.03 : 1],
  );
  const wordmarkY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, enableHeroParallax ? (isDesktopLayout ? -28 : -12) : 0],
  );
  const leftColumnY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, enableHeroParallax && isDesktopLayout ? -14 : 0],
  );
  const leftColumnX = useTransform(
    scrollYProgress,
    [0, 1],
    [0, enableHeroParallax && isDesktopLayout ? -8 : 0],
  );
  const rightColumnY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, enableHeroParallax && isDesktopLayout ? -16 : 0],
  );
  const rightColumnX = useTransform(
    scrollYProgress,
    [0, 1],
    [0, enableHeroParallax && isDesktopLayout ? 8 : 0],
  );

  const flagshipProjects = useMemo(
    () =>
      FLAGSHIP_SLUGS.map((slug) =>
        projectsData.find((p) => p.slug === slug),
      ).filter((p): p is (typeof projectsData)[number] => Boolean(p)),
    [],
  );

  return (
    <div className="w-full overflow-x-clip">
      <HomeSectionRail />
      {/* =====================================================================
          SECTION 1 — UNCROPPED FLAT-ANCHORED HERO WITH LAYERED GPU PARALLAX
      ====================================================================== */}
      <section
        id="home-hero"
        ref={heroRef}
        data-cursor-tone="dark"
        className="bg-warm-atelier relative min-h-[100svh] text-ivory flex flex-col justify-between pt-[72px] sm:pt-[80px] lg:pt-[84px] pb-5 sm:pb-6 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 studio-vignette"
        />
        <SunlitAtelierBackdrop heroRef={heroRef} className="z-[1]" />
        <KineticWaveField active={introReady} className="z-[2]" />
        <HeroOrbitField scrollProgress={scrollYProgress} active={introReady} />

        {/* Silky Bottom Melt Seam into VelocityMarqueeBridge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-b from-transparent via-[#241914]/60 to-[#241914] z-[4]"
        />

        {/* Cover Stage: Gentle Vertical Settle Beneath Lifting Curtain (`y: 14px -> 0`) */}
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] w-full mx-auto my-auto py-3 sm:py-4 lg:py-2">
          <motion.div
            initial={startedHiddenRef.current && !disableMotion ? { opacity: 0.92, y: 14 } : false}
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0.92, y: 14 }}
            transition={{
              duration: disableMotion ? 0 : 0.58,
              ease: EASE_LUXURY,
            }}
            className="w-full will-change-[transform,opacity]"
          >
            {/* Commanding Centered Playfair Display Masthead with Shared Hero Scroll Letter Parallax */}
            <motion.div
              style={{ y: wordmarkY }}
              className="w-full text-center mb-3 sm:mb-4 lg:mb-4 will-change-transform"
            >
              <KineticDisplayWord
                word="AFLAN"
                ariaLabel="AFLAN"
                introReady={introReady}
                scrollProgress={scrollYProgress}
              />
            </motion.div>

            {/* Mobile 1-Col -> Tablet (768–1279px) 2-Row Composition -> Desktop (1280px+) 3-Col Stage */}
            <div className="grid grid-cols-1 md:grid-cols-12 xl:grid-cols-[minmax(0,1fr)_minmax(310px,350px)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,1fr)_minmax(330px,380px)_minmax(0,1fr)] gap-6 md:gap-7 xl:gap-7 2xl:gap-10 items-center">
              {/* CENTER ANCHOR: Sculpted Atelier Double-Contour Portrait */}
              <div className="col-span-1 md:col-span-5 xl:col-span-1 order-1 xl:order-2 flex justify-center">
                <HeroPortrait
                  portraitY={portraitY}
                  portraitScale={portraitScale}
                  introReady={introReady}
                  heroRef={heroRef}
                />
              </div>

              {/* LEFT COLUMN (Paired with Portrait on Tablet Row 1) */}
              <motion.div
                style={{ y: leftColumnY, x: leftColumnX }}
                initial={disableMotion ? false : { opacity: 0, y: 12 }}
                animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{
                  duration: disableMotion ? 0 : 0.56,
                  delay: disableMotion ? 0 : 0.14,
                  ease: EASE_LUXURY,
                }}
                className="col-span-1 md:col-span-7 xl:col-span-1 order-2 xl:order-1 xl:mt-5 flex flex-col items-center md:items-start text-center md:text-left gap-4 sm:gap-5 min-w-0 will-change-transform"
              >
                {/* Interactive Live Rotating Craft Tag (4.5s GPU y-mask crossfade, pausable on hover) */}
                <div
                  onMouseEnter={() => setCraftPaused(true)}
                  onMouseLeave={() => setCraftPaused(false)}
                  className="inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.18em] uppercase text-champagne max-w-full"
                >
                  <span aria-hidden="true" className="w-4 h-px bg-[#C29868]/75 shrink-0" />
                  <span className="relative inline-flex h-[1.4em] overflow-hidden items-center min-w-[215px] justify-center md:justify-start">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={HERO_CRAFT_ROLES[craftIdx]}
                        initial={disableMotion ? { opacity: 1 } : { y: 12, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={disableMotion ? { opacity: 0 } : { y: -12, opacity: 0 }}
                        transition={{ duration: 0.34, ease: EASE_LUXURY }}
                        className="inline-block whitespace-nowrap"
                      >
                        {HERO_CRAFT_ROLES[craftIdx]}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </div>

                <p className="font-serif text-lg sm:text-xl xl:text-[1.35rem] italic text-linen leading-snug max-w-md xl:max-w-sm">
                  Membangun website yang rapi dari ide hingga siap dipakai, lalu mengujinya langsung di perangkat nyata.
                </p>

                <div className="pt-1">
                  <MagneticButton maxPull={3}>
                    <Link
                      to="/projects"
                      data-cursor-label="Lihat"
                      onMouseEnter={() => prefetchRoute('/projects')}
                      onFocus={() => prefetchRoute('/projects')}
                      onTouchStart={() => prefetchRoute('/projects')}
                      className="btn-atelier-primary organic-shimmer group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3.5 rounded-full bg-linear-to-r from-[#E5D0AE] to-[#C29868] text-[#241914] font-mono text-xs leading-none tracking-[0.16em] uppercase font-medium hover:opacity-95 transition-opacity duration-250 shadow-md"
                    >
                      <KineticLabel>Lihat Karya</KineticLabel>
                      <ArrowUpRight
                        className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </MagneticButton>
                </div>
              </motion.div>

              {/* RIGHT COLUMN (Full-Width Balanced 2nd Row on Tablet 768–1279px -> Zero Clipped Buttons) */}
              <motion.div
                style={{ y: rightColumnY, x: rightColumnX }}
                initial={disableMotion ? false : { opacity: 0, y: 12 }}
                animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{
                  duration: disableMotion ? 0 : 0.56,
                  delay: disableMotion ? 0 : 0.22,
                  ease: EASE_LUXURY,
                }}
                className="col-span-1 md:col-span-12 xl:col-span-1 order-3 xl:order-3 xl:-mt-4 flex flex-col md:flex-row xl:flex-col items-center md:items-end xl:items-end md:justify-between xl:justify-start text-center md:text-left xl:text-right gap-5 md:gap-8 xl:gap-5 pt-1 md:pt-4 md:border-t md:border-[#E5D0AE]/14 xl:pt-0 xl:border-t-0 min-w-0 will-change-transform"
              >
                {/* Minimalist Architectural Ledger (1px Hairlines, Bare Tabular Numerals, Unified Warm Palette) */}
                <div className="w-full max-w-[360px] md:max-w-[440px] md:flex-1 xl:flex-none xl:max-w-[344px] 2xl:max-w-[380px] text-left min-w-0">
                  <div className="pb-2.5 flex items-center justify-between gap-3 font-mono text-[11px] tracking-[0.16em] uppercase">
                    <span className="text-[#E5D0AE]">
                      Aktif · Purwokerto
                    </span>
                    <span className="text-taupe/80 tabular-nums">01–03</span>
                  </div>
                  <div className="border-y border-[#E5D0AE]/22 divide-y divide-[#E5D0AE]/12">
                    {HERO_QUICK_LINKS.map((item) => (
                      <Link
                        key={item.label}
                        to={item.to}
                        data-cursor-label="Buka ↗"
                        onMouseEnter={() => prefetchRoute(item.to)}
                        onFocus={() => prefetchRoute(item.to)}
                        onTouchStart={() => prefetchRoute(item.to)}
                        className="group/row flex items-center justify-between gap-4 py-3 min-h-[52px] transition-colors"
                      >
                        <div className="min-w-0 flex items-baseline gap-3.5">
                          <span className="font-mono text-[11px] tracking-[0.14em] text-[#C29868] tabular-nums shrink-0">
                            {item.index}
                          </span>
                          <div className="min-w-0 space-y-0.5">
                            <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-taupe/85 leading-none">
                              {item.label}
                            </span>
                            <span className="block font-sans text-sm font-medium text-ivory group-hover/row:text-champagne truncate transition-colors leading-snug">
                              {item.value}
                            </span>
                          </div>
                        </div>
                        <ArrowUpRight
                          className="size-4 shrink-0 text-champagne/55 group-hover/row:text-champagne group-hover/row:translate-x-0.5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                          aria-hidden="true"
                        />
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center md:justify-end gap-2.5 min-w-0 shrink-0">
                  <MagneticButton maxPull={3}>
                    <button
                      type="button"
                      onClick={openCvModal}
                      data-cursor-label="Buka"
                      className="btn-atelier-ghost inline-flex items-center justify-center gap-2 min-h-[44px] px-4 sm:px-5 py-3 rounded-full border border-champagne/32 bg-obsidian/60 text-champagne font-mono text-[11px] leading-none tracking-[0.14em] uppercase whitespace-nowrap hover:border-champagne hover:bg-champagne/12 hover:text-ivory transition-all duration-300 cursor-pointer"
                    >
                      <FileText className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>CV / Resume</span>
                    </button>
                  </MagneticButton>
                  <MagneticButton maxPull={3}>
                    <Link
                      to="/about"
                      data-cursor-label="Lihat"
                      onMouseEnter={() => prefetchRoute('/about')}
                      onFocus={() => prefetchRoute('/about')}
                      onTouchStart={() => prefetchRoute('/about')}
                      className="btn-atelier-ghost group inline-flex items-center justify-center gap-2 min-h-[44px] px-4 sm:px-5 py-3 rounded-full bg-[#33241C]/92 border border-[#E5D0AE]/30 text-ivory font-mono text-[11px] leading-none tracking-[0.14em] uppercase whitespace-nowrap hover:border-[#E5D0AE]/65 hover:text-champagne transition-all duration-300"
                    >
                      <span>Kenal Lebih Dekat</span>
                      <ArrowRight
                        className="size-3.5 shrink-0 text-champagne transition-transform duration-250 group-hover:translate-x-[3px]"
                        aria-hidden="true"
                      />
                    </Link>
                  </MagneticButton>
                </div>
              </motion.div>
            </div>
          </motion.div>
          </div>

          {/* Minimal Bottom Anchor, Live Purwokerto Clock & Scroll Cue */}
          <motion.div
            initial={disableMotion ? false : { opacity: 0 }}
            animate={introReady ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: disableMotion ? 0 : 0.48, delay: disableMotion ? 0 : 0.16, ease: EASE_LUXURY }}
            className="relative z-20 max-w-[1280px] 2xl:max-w-[1400px] w-full mx-auto pt-2 flex items-center justify-between gap-4"
          >
            <span className="inline-flex items-baseline gap-1.5 font-mono text-[11px] tracking-[0.18em] uppercase text-taupe/90 tabular-nums">
              <span>PURWOKERTO ·</span>
              <RollingNumber value={wibClock} />
              <span>WIB</span>
            </span>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-champagne/90">
                Gulir
              </span>
              <span
                className="relative block w-px h-6 bg-champagne/25 overflow-hidden"
                aria-hidden="true"
              >
                <span className="aflan-scroll-line absolute inset-0 bg-champagne" />
              </span>
            </div>
          </motion.div>
        </section>

      {/* =====================================================================
          HERO-TO-CONTENT ARCHED PORTAL SEAM -> SCROLL-VELOCITY MARQUEE BRIDGE
      ====================================================================== */}
      <SectionSeam
        variant="arched-portal"
        fromColor="#241914"
        toColor="#2A1D16"
        tone="dark"
      />
      <VelocityMarqueeBridge active={introReady} />

      <SectionSeam
        variant="editorial-notch"
        fromColor="#2A1D16"
        toColor="#FAF6F0"
        tone="light"
      />

      {/* =====================================================================
          SECTION 2 — MID-HOME ORIENTATION & SITE GUIDE (`#FAF6F0`)
      ====================================================================== */}
      <div id="home-fokus">
        <PinnedCapabilitiesTrack />
      </div>

      <SectionSeam
        variant="editorial-notch"
        fromColor="#FAF6F0"
        toColor="#241914"
        tone="dark"
      />

      {/* =====================================================================
          SECTION 3 — ALTERNATING EDITORIAL SELECTED WORKS (`#241914`)
      ====================================================================== */}
      <section
        id="home-works"
        data-cursor-tone="dark"
        className="relative bg-[#241914] text-[#FAF6F0] py-16 sm:py-20 lg:py-24 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-x-clip"
      >
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto space-y-10 sm:space-y-12">
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <Reveal variant="clip-up" className="space-y-2">
                <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#DFC8A6]/85">
                  KARYA PILIHAN · 04 SOROTAN
                </p>
                <motion.div
                  initial={disableMotion ? false : { letterSpacing: '0.07em' }}
                  whileInView={{ letterSpacing: '-0.015em' }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.62, ease: EASE_LUXURY }}
                >
                  <TextReveal
                    as="h2"
                    className="font-serif text-3xl sm:text-4xl md:text-5xl font-light leading-[1.08] text-[#F6F1E9]"
                    lines={[
                      <>
                        Karya <span className="italic text-metallic-champagne">Pilihan</span>
                      </>,
                    ]}
                  />
                </motion.div>
              </Reveal>

              <Link
                to="/projects"
                data-cursor-label="Lihat"
                onMouseEnter={() => prefetchRoute('/projects')}
                onFocus={() => prefetchRoute('/projects')}
                onTouchStart={() => prefetchRoute('/projects')}
                className="group self-start sm:self-auto inline-flex items-center gap-2 min-h-[44px] font-mono text-xs tracking-[0.2em] uppercase font-medium text-[#DFC8A6] hover:text-[#F6F1E9] transition-colors"
              >
                <span className="border-b border-[#B08960]/65 pb-0.5 group-hover:border-[#DFC8A6] transition-colors">
                  Lihat Semua Karya
                </span>
                <ArrowRight
                  className="size-4 transition-transform duration-250 group-hover:translate-x-[3px]"
                  aria-hidden="true"
                />
              </Link>
            </div>
            <HairlineRule tone="champagne" />
          </div>

          <LenisSelectedWorks projects={flagshipProjects} />
        </div>
      </section>

      <SectionSeam
        variant="editorial-notch"
        fromColor="#241914"
        toColor="#FAF6F0"
        tone="light"
      />

      {/* =====================================================================
          SECTION 4 — INLINE MICRO-MEDIA MANIFESTO STATEMENT (`#FAF6F0`)
      ====================================================================== */}
      <div id="home-manifesto">
        <InlineMediaManifesto />
      </div>

      <SectionSeam
        variant="editorial-notch"
        fromColor="#FAF6F0"
        toColor="#241914"
        tone="dark"
      />

      {/* =====================================================================
          SECTION 5 — INTERACTIVE AMDZ MONOGRAM ATELIER (`#241914`) -> FOOTER
      ====================================================================== */}
      <div id="home-amdz">
        <AmdzBrandPhilosophy />
      </div>
    </div>
  );
};
