import React, { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight, ArrowUpRight, FileText } from 'lucide-react';
import { projectsData } from '@/data/projects';
import { openCvModal } from '@/data/cv';
import { EASE_LUXURY } from '@/utils/motion';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { AmdzBrandPhilosophy } from '@/components/home/AmdzBrandPhilosophy';
import { ClosingExpandPortal } from '@/components/home/ClosingExpandPortal';
import { HeroOrbitField } from '@/components/home/HeroOrbitField';
import { HeroPortrait } from '@/components/home/HeroPortrait';
import { InlineMediaManifesto } from '@/components/home/InlineMediaManifesto';
import { KineticDisplayWord } from '@/components/home/KineticDisplayWord';
import { LenisSelectedWorks } from '@/components/home/LenisSelectedWorks';
import { PinnedCapabilitiesTrack } from '@/components/home/PinnedCapabilitiesTrack';
import { VelocityMarqueeBridge } from '@/components/home/VelocityMarqueeBridge';
import { CanvasPaperTexture } from '@/components/motion/CanvasPaperTexture';
import { FlutedGlassBackdrop } from '@/components/motion/FlutedGlassBackdrop';
import { KineticLabel } from '@/components/motion/KineticLabel';
import { KineticWaveField } from '@/components/motion/KineticWaveField';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { HairlineRule } from '@/components/motion/Reveal';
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

export const HomePage: React.FC<HomePageProps> = ({ introReady = true }) => {
  const prefersReducedMotion = useReducedMotion();
  const isTabletOrDesktop = useMediaQuery('(min-width: 768px)');
  const isDesktopLayout = useMediaQuery('(min-width: 1024px)');
  const disableMotion = Boolean(prefersReducedMotion);
  const enableHeroParallax = isTabletOrDesktop && !disableMotion;

  const heroRef = useRef<HTMLElement | null>(null);
  const startedHiddenRef = useRef<boolean>(!introReady);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // GPU-Only Shrinking Hero bound directly to Lenis-synced scrollYProgress (0 double-smoothing, 0 borderRadius anim)
  const enableLassieShrink = isDesktopLayout && !disableMotion;
  const heroFrameScale = useTransform(
    scrollYProgress,
    [0, 1],
    enableLassieShrink ? [1, 0.935] : [1, 1],
  );
  const heroFrameY = useTransform(
    scrollYProgress,
    [0, 1],
    enableLassieShrink ? [0, 22] : [0, 0],
  );
  const heroFrameOpacity = useTransform(
    scrollYProgress,
    [0, 1],
    enableLassieShrink ? [1, 0.78] : [1, 1],
  );
  const heroRimOpacity = useTransform(
    scrollYProgress,
    [0.06, 0.52],
    enableLassieShrink ? [0, 1] : [0, 0],
  );

  const portraitY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, enableHeroParallax ? (isDesktopLayout ? 22 : 12) : 0],
  );
  const portraitScale = useTransform(
    scrollYProgress,
    [0, 1],
    [1, enableHeroParallax ? 1.032 : 1],
  );
  const wordmarkY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, enableHeroParallax ? (isDesktopLayout ? -16 : -8) : 0],
  );
  const leftColumnY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, enableHeroParallax && isDesktopLayout ? -10 : 0],
  );
  const leftColumnX = useTransform(
    scrollYProgress,
    [0, 1],
    [0, enableHeroParallax && isDesktopLayout ? -8 : 0],
  );
  const rightColumnY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, enableHeroParallax && isDesktopLayout ? -14 : 0],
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
      {/* =====================================================================
          SECTION 1 — ARCHED-APERTURE REVEAL & GPU SHRINKING HERO
      ====================================================================== */}
      <section ref={heroRef} className="relative bg-[#1A120E]">
        <motion.div
          initial={
            startedHiddenRef.current && !disableMotion
              ? {
                  clipPath: 'inset(32% 38% 32% 38% round 999px 999px 24px 24px)',
                }
              : false
          }
          animate={
            introReady || disableMotion
              ? { clipPath: 'inset(0% 0% 0% 0% round 0px)' }
              : { clipPath: 'inset(32% 38% 32% 38% round 999px 999px 24px 24px)' }
          }
          transition={{
            duration: disableMotion ? 0 : 0.68,
            ease: EASE_LUXURY,
          }}
          className="will-change-[clip-path]"
        >
        <motion.div
          style={{
            scale: heroFrameScale,
            y: heroFrameY,
            opacity: heroFrameOpacity,
          }}
          className="bg-warm-atelier relative min-h-[100svh] text-ivory flex flex-col justify-between pt-[82px] sm:pt-[90px] lg:pt-[94px] pb-5 sm:pb-6 px-5 sm:px-7 md:px-10 lg:px-12 rounded-b-[28px] overflow-hidden will-change-[transform,opacity] origin-top"
        >
          {/* Fading Architectural Rim Border Appearing During Scroll Shrink (Static Radius, Opacity Only) */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: heroRimOpacity }}
            className="pointer-events-none absolute inset-0 z-30 rounded-b-[28px] border border-[#DFC8A6]/22"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 studio-vignette"
          />
          <CanvasPaperTexture tone="dark" className="z-[1]" />
          <FlutedGlassBackdrop className="z-[1]" />
          <div
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(ellipse 64% 52% at 50% 42%, rgba(223,200,166,0.10) 0%, rgba(185,141,97,0.06) 44%, transparent 74%)',
            }}
            className="pointer-events-none absolute inset-0 z-[1]"
          />
          <KineticWaveField active={introReady} className="z-[2]" />
          <HeroOrbitField scrollProgress={scrollYProgress} active={introReady} />

          {/* Cover Stage: Arched Aperture Settle (`scale: 1.03 -> 1.0`) */}
          <div className="relative z-10 max-w-[1440px] w-full mx-auto my-auto py-2 sm:py-3 lg:py-2">
            <motion.div
              initial={startedHiddenRef.current && !disableMotion ? { opacity: 0.9, scale: 1.03 } : false}
              animate={
                introReady
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0.9, scale: 1.03 }
              }
              transition={{
                duration: disableMotion ? 0 : 0.68,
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

            {/* 3-Column Center-Stage Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(280px,335px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_minmax(330px,380px)_minmax(0,1fr)] gap-6 sm:gap-7 lg:gap-7 xl:gap-10 items-center">
              {/* CENTER ANCHOR: Sculpted Atelier Double-Contour Portrait */}
              <div className="col-span-1 sm:col-span-2 lg:col-span-1 order-1 lg:order-2 flex justify-center">
                <HeroPortrait
                  portraitY={portraitY}
                  portraitScale={portraitScale}
                  introReady={introReady}
                  heroRef={heroRef}
                />
              </div>

              {/* LEFT COLUMN */}
              <motion.div
                style={{ y: leftColumnY, x: leftColumnX }}
                initial={disableMotion ? false : { opacity: 0, y: 12 }}
                animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{
                  duration: disableMotion ? 0 : 0.56,
                  delay: disableMotion ? 0 : 0.14,
                  ease: EASE_LUXURY,
                }}
                className="col-span-1 lg:col-span-1 order-2 lg:order-1 lg:mt-5 flex flex-col items-center sm:items-start text-center sm:text-left gap-4 sm:gap-5 will-change-transform"
              >
                <span className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-champagne">
                  <span aria-hidden="true" className="w-4 h-px bg-brass/70 hidden sm:inline-block" />
                  IT STUDENT · WEB &amp; SOFTWARE QA
                </span>

                <p className="font-serif text-lg sm:text-xl lg:text-[1.35rem] italic text-linen leading-snug max-w-sm">
                  Ngoding antarmuka web yang rapi dan ringan, dari tata letak sampai uji QA di perangkat nyata.
                </p>

                <div className="pt-1">
                  <MagneticButton maxPull={6}>
                    <Link
                      to="/projects"
                      data-cursor-label="VIEW"
                      onMouseEnter={() => prefetchRoute('/projects')}
                      onFocus={() => prefetchRoute('/projects')}
                      onTouchStart={() => prefetchRoute('/projects')}
                      className="group inline-flex items-center gap-2.5 min-h-[48px] px-7 py-3.5 rounded-full bg-linear-to-r from-[#DFC8A6] to-[#B98D61] text-[#211814] font-mono text-xs tracking-[0.16em] uppercase font-medium hover:opacity-95 hover:shadow-[0_16px_36px_rgba(33,24,20,0.44)] active:scale-[0.98] transition-all duration-300 shadow-[0_12px_32px_rgba(33,24,20,0.36)]"
                    >
                      <KineticLabel>Explore Works</KineticLabel>
                      <ArrowUpRight
                        className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </MagneticButton>
                </div>
              </motion.div>

              {/* RIGHT COLUMN */}
              <motion.div
                style={{ y: rightColumnY, x: rightColumnX }}
                initial={disableMotion ? false : { opacity: 0, y: 12 }}
                animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{
                  duration: disableMotion ? 0 : 0.56,
                  delay: disableMotion ? 0 : 0.22,
                  ease: EASE_LUXURY,
                }}
                className="col-span-1 lg:col-span-1 order-3 lg:order-3 lg:-mt-4 flex flex-col items-center sm:items-end text-center sm:text-right gap-5 will-change-transform"
              >
                <dl className="w-full max-w-xs space-y-2.5 border-y border-champagne/20 py-3.5 font-mono text-[10px] xl:text-[11px] tracking-[0.14em] xl:tracking-[0.18em] uppercase">
                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <dt className="text-taupe shrink-0">PRODI</dt>
                    <dd className="text-ivory">TI24A · AMIKOM PURWOKERTO</dd>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <dt className="text-taupe shrink-0">STUDIO</dt>
                    <dd className="text-champagne">SATURUANG CREATIVE</dd>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <dt className="text-taupe shrink-0">ROLE</dt>
                    <dd className="text-ivory">INTERN · PUSKOMEDIA</dd>
                  </div>
                </dl>

                <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2.5">
                  <MagneticButton maxPull={5}>
                    <button
                      type="button"
                      onClick={openCvModal}
                      data-cursor-label="CV"
                      className="inline-flex items-center gap-1.5 min-h-[46px] px-4 py-2.5 rounded-full border border-champagne/30 bg-obsidian/55 text-champagne font-mono text-[11px] tracking-[0.15em] uppercase hover:border-champagne hover:bg-champagne/12 hover:text-ivory active:scale-[0.97] transition-all duration-300 cursor-pointer"
                    >
                      <FileText className="size-3.5" aria-hidden="true" />
                      <span>CV / Resume</span>
                    </button>
                  </MagneticButton>
                  <MagneticButton maxPull={5}>
                    <Link
                      to="/about"
                      data-cursor-label="VIEW"
                      onMouseEnter={() => prefetchRoute('/about')}
                      onFocus={() => prefetchRoute('/about')}
                      onTouchStart={() => prefetchRoute('/about')}
                      className="group inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-full bg-[#33241C]/92 border border-[#DFC8A6]/28 shadow-[inset_0_1px_0_rgba(246,241,233,0.16)] text-ivory font-mono text-xs tracking-[0.16em] uppercase hover:border-[#DFC8A6]/60 hover:text-champagne active:scale-[0.97] transition-all duration-300"
                    >
                      <span className="relative z-10">Read Dossier</span>
                      <ArrowRight
                        className="relative z-10 size-4 text-champagne transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </MagneticButton>
                </div>
              </motion.div>
            </div>
          </motion.div>
          </div>

          {/* Minimal Bottom Anchor & Scroll Cue */}
          <motion.div
            initial={disableMotion ? false : { opacity: 0 }}
            animate={introReady ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: disableMotion ? 0 : 0.48, delay: disableMotion ? 0 : 0.16, ease: EASE_LUXURY }}
            className="relative z-20 max-w-[1440px] w-full mx-auto pt-1 flex items-center justify-between gap-4"
          >
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-taupe/85">
              PURWOKERTO · ID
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
        </motion.div>
        </motion.div>
      </section>

      {/* =====================================================================
          SECTION 2 — SCROLL-VELOCITY DUAL-TRACK MARQUEE BRIDGE (0 EMPTY VOID)
      ====================================================================== */}
      <VelocityMarqueeBridge active={introReady} />

      {/* =====================================================================
          SECTION 3 — 3D RECEDING DEPTH DECK FOR SELECTED WORKS (`#2A1F1A`)
      ====================================================================== */}
      <section className="relative bg-[#2A1F1A] text-[#F6F1E9] pt-14 sm:pt-18 pb-16 sm:pb-22 md:pb-24 px-5 sm:px-7 md:px-10 lg:px-12 overflow-x-clip">
        <CanvasPaperTexture tone="dark" />
        <div className="relative z-10 max-w-[1440px] mx-auto space-y-10 sm:space-y-12">
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#DFC8A6]/85">
                  KARYA PILIHAN
                </p>
                <TextReveal
                  as="h2"
                  className="font-serif text-3xl sm:text-4xl md:text-5xl font-light tracking-tight leading-[1.08] text-[#F6F1E9]"
                  lines={[
                    <>
                      Selected <span className="italic text-[#DFC8A6]">Works</span>
                    </>,
                  ]}
                />
              </div>

              <Link
                to="/projects"
                data-cursor-label="ARCHIVE"
                onMouseEnter={() => prefetchRoute('/projects')}
                onFocus={() => prefetchRoute('/projects')}
                onTouchStart={() => prefetchRoute('/projects')}
                className="group self-start sm:self-auto inline-flex items-center gap-2 min-h-[44px] font-mono text-xs tracking-[0.2em] uppercase font-medium text-[#DFC8A6] hover:text-[#F6F1E9] transition-colors"
              >
                <span className="border-b border-[#B08960]/65 pb-0.5 group-hover:border-[#DFC8A6] transition-colors">
                  View Full Archive
                </span>
                <ArrowRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
            <HairlineRule tone="champagne" />
          </div>

          <LenisSelectedWorks projects={flagshipProjects} />
        </div>
      </section>

      {/* =====================================================================
          SECTION 4 — INLINE MICRO-MEDIA MANIFESTO STATEMENT (`#EAE0D0`)
      ====================================================================== */}
      <InlineMediaManifesto />

      {/* =====================================================================
          SECTION 5 — PINNED GIANT HEADLINE + GLIDING GLASS CAPABILITIES (`#F6F1E9`)
      ====================================================================== */}
      <PinnedCapabilitiesTrack />

      {/* =====================================================================
          SECTION 6 — INTERACTIVE AMDZ MONOGRAM ATELIER (WARM WALNUT WASH)
      ====================================================================== */}
      <AmdzBrandPhilosophy />

      {/* =====================================================================
          SECTION 7 — SCROLL-EXPAND CLOSING FRAME -> SOFT-FOCUS CONTACT PORTAL
      ====================================================================== */}
      <ClosingExpandPortal />
    </div>
  );
};
