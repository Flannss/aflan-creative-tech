import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { skillDomains, type SkillTier } from '@/data/skills';
import { NextChapterStrip } from '@/components/layout/NextChapterStrip';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { CanvasPaperTexture } from '@/components/motion/CanvasPaperTexture';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { TextReveal } from '@/components/motion/TextReveal';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { EASE_LUXURY, SPRING_SILK } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

const SHORT_TIER_LABELS: Record<SkillTier, string> = {
  'Hands-on Experience': 'Hands-on',
  'Working Knowledge': 'Working',
  'Currently Learning': 'Learning',
};

const CLEAN_DOMAIN_TABS: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'web-development', label: 'Web' },
  { id: 'mobile-development', label: 'Mobile' },
  { id: 'software-testing-qa', label: 'QA' },
  { id: 'ui-ux-design', label: 'UI/UX' },
  { id: 'network-security-tools', label: 'Jaringan' },
  { id: 'ai-augmented-dev', label: 'AI' },
];

interface DomainProofSpotlight {
  title: string;
  summary: string;
  ctaLabel: string;
  to: string;
  image?: string;
  imageFit?: 'cover' | 'contain';
}

const DOMAIN_PROOF_MAP: Record<string, DomainProofSpotlight> = {
  all: {
    title: 'ASIS Builder (1.950 QA Audit) · Kompresor Media · SOMASII',
    summary:
      'Terhubung langsung ke magang PT Puskomedia, studio SatuRuang Creative, dan sertifikasi CCNA Cisco.',
    ctaLabel: 'Lihat Proyek',
    to: '/projects',
    image: '/images/asis-builder.jpg',
  },
  'web-development': {
    title: 'AFLAN DOSSIER & SatuRuang Creative',
    summary:
      'React, TypeScript, Tailwind CSS, serta templat Laravel & PHP untuk situs lembaga dan klien.',
    ctaLabel: 'Buka SatuRuang',
    to: '/projects/satu-ruang-creative',
    image: '/images/satu-ruang-creative.png',
    imageFit: 'contain',
  },
  'mobile-development': {
    title: 'SOMASII · Lost & Found Kampus (Flutter & Firebase)',
    summary:
      'Aplikasi mobile Flutter dengan CRUD real-time Cloud Firestore, Firebase Storage, dan kontak WhatsApp.',
    ctaLabel: 'Buka SOMASII',
    to: '/projects/somasii-lost-and-found',
    image: '/images/somasii.jpg',
  },
  'software-testing-qa': {
    title: 'ASIS Builder · Audit 1.950 Komponen di PT Puskomedia',
    summary:
      '769 komponen lulus standar (39.4%) dan 1.181 temuan didokumentasikan lengkap dengan bukti visual.',
    ctaLabel: 'Buka ASIS Builder',
    to: '/projects/asis-builder-page-generator',
    image: '/images/asis-builder.jpg',
  },
  'ui-ux-design': {
    title: 'Kompresor Media · BY AMDZ',
    summary:
      'Antarmuka kompresi foto & video lokal di browser dengan komparasi Before/After yang ringkas.',
    ctaLabel: 'Buka Kompresor',
    to: '/projects/kompresor-media',
    image: '/images/kompresor-media.png',
  },
  'network-security-tools': {
    title: 'CCNA: Introduction to Networks (Cisco · Jul 2026)',
    summary:
      'Sertifikasi resmi Cisco Networking Academy untuk dasar jaringan, IP addressing, dan publikasi Python JPMBA.',
    ctaLabel: 'Lihat Sertifikat',
    to: '/achievements',
  },
  'ai-augmented-dev': {
    title: 'AFLAN DOSSIER · Structured Vibe Coding',
    summary:
      'Menyusun spesifikasi arsitektur, tinjauan kode manual, dan cek aksesibilitas lintas 9 halaman.',
    ctaLabel: 'Lihat Dossier',
    to: '/projects/aflan-digital-identity',
    image: '/images/aflan.jpeg',
  },
};

/**
 * Clean Swiss Capability Matrix (`/skills`):
 * - Single-row `Tab Bar Slide` + compact dynamic proof spotlight.
 * - Zero repetitive dark pill boxes: uses a crisp 2-column compact editorial grid per domain
 *   with understated muted inline tier labels, cutting vertical height by ~35%.
 */
export const SkillsPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const activeProof = DOMAIN_PROOF_MAP[selectedDomain] ?? DOMAIN_PROOF_MAP.all;

  const visibleDomains = useMemo(
    () =>
      selectedDomain === 'all'
        ? skillDomains
        : skillDomains.filter((d) => d.id === selectedDomain),
    [selectedDomain],
  );

  const lastDomainIsLight = (visibleDomains.length - 1) % 2 === 0;

  return (
    <div className="w-full overflow-x-clip">
      {/* Uncluttered Header — Max 1 Control Row (Single-Row Tab Bar Slide) */}
      <section className="relative bg-[#211814] text-[#F6F1E9] pt-24 pb-10 sm:pt-32 sm:pb-14 px-4 sm:px-7 md:px-10 lg:px-12 border-b border-[#453227] overflow-hidden">
        <CanvasPaperTexture mode="cardstock-dark" />
        <CalmBackdrop variant="drafting-nodes" tone="dark" />
        <div className="relative z-10 max-w-[1280px] mx-auto">
          <Reveal variant="up">
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.2em] font-medium text-[#DFC8A6]">
              SKILLS
            </span>
          </Reveal>
          <HairlineRule tone="champagne" immediate className="mt-4" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 pt-7 lg:pt-9 items-end">
            <div className="lg:col-span-7">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-light tracking-tight text-[#F6F1E9]"
                lines={[
                  <>Keahlian Teknis,</>,
                  <>
                    <span className="italic text-[#DFC8A6]">Ditulis Apa Adanya</span>
                  </>,
                ]}
              />
            </div>

            <Reveal variant="up" delay={0.1} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-[#EAE0D0]/82 prose-editorial">
                Alat dan bahasa yang benar-benar saya pakai di proyek web, aplikasi mobile, audit QA, dasar jaringan, dan alur kerja AI.
              </p>
            </Reveal>
          </div>

          {/* Single Clean Control Row: Tab Bar Slide */}
          <nav
            aria-label="Filter bidang keahlian"
            className="mt-7 inline-flex max-w-full items-center gap-1 rounded-full bg-[#33241C]/85 border border-[#453227] p-1 overflow-x-auto scrollbar-hide"
          >
            {CLEAN_DOMAIN_TABS.map((tab) => {
              const isActive = selectedDomain === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedDomain(tab.id)}
                  aria-pressed={isActive}
                  className={`relative isolate shrink-0 min-h-[44px] sm:min-h-[40px] px-4 py-1.5 rounded-full font-mono text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#211814] font-medium'
                      : 'text-[#EAE0D0]/78 hover:text-[#DFC8A6]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="skills-single-tab"
                      transition={SPRING_SILK}
                      className="absolute inset-0 z-0 rounded-full bg-[#DFC8A6]"
                    />
                  )}
                  <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Compact Proof Spotlight Strip */}
          <div className="mt-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedDomain}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_LUXURY }}
              >
                <SpotlightCard
                  tone="dark"
                  className="rounded-2xl bg-[#33241C] border border-[#453227] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="relative z-10 flex items-center gap-4 min-w-0 flex-1">
                    {activeProof.image && (
                      <div className="hidden sm:block w-20 h-14 rounded-lg overflow-hidden border border-[#DFC8A6]/20 bg-[#211814] shrink-0">
                        <SmoothImage
                          src={activeProof.image}
                          alt={activeProof.title}
                          loading="lazy"
                          decoding="async"
                          className={`w-full h-full ${
                            activeProof.imageFit === 'contain'
                              ? 'object-contain p-1.5'
                              : 'object-cover object-top'
                          }`}
                        />
                      </div>
                    )}
                    <div className="min-w-0 space-y-0.5">
                      <h2 className="font-serif text-base sm:text-lg font-light text-[#F6F1E9] leading-snug">
                        {activeProof.title}
                      </h2>
                      <p className="font-sans text-xs sm:text-[13px] text-[#EAE0D0]/78 leading-relaxed line-clamp-1">
                        {activeProof.summary}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={activeProof.to}
                    data-cursor="view"
                    onMouseEnter={() => prefetchRoute(activeProof.to)}
                    onFocus={() => prefetchRoute(activeProof.to)}
                    className="relative z-10 self-start md:self-center shrink-0 inline-flex items-center gap-2 min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-full bg-[#DFC8A6] text-[#211814] hover:bg-[#F6F1E9] font-mono text-[10px] tracking-[0.15em] uppercase font-medium transition-colors"
                  >
                    <span>{activeProof.ctaLabel}</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </SpotlightCard>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Compact 2-Column Swiss Capability Matrix per Domain */}
      <div>
        {visibleDomains.map((domain, idx) => {
          const isLight = idx % 2 === 0;
          return (
            <section
              key={domain.id}
              className={`relative py-12 sm:py-16 md:py-20 px-4 sm:px-7 md:px-10 lg:px-12 border-b ${
                isLight
                  ? 'bg-[#F6F1E9] text-[#211814] border-[#8A6D4B]/16'
                  : 'bg-[#2A1F1A] text-[#F6F1E9] border-[#453227]'
              }`}
            >
              <CanvasPaperTexture mode={isLight ? 'cotton-light' : 'cardstock-dark'} />
              <div className="relative z-10 max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                <Reveal variant="up" className="lg:col-span-4 lg:sticky lg:top-28 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`font-mono text-[10px] tracking-[0.2em] uppercase tabular-nums font-medium ${
                        isLight ? 'text-[#654B39]' : 'text-[#DFC8A6]'
                      }`}
                    >
                      {domain.index}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-px w-5 ${isLight ? 'bg-[#8A6D4B]/45' : 'bg-[#DFC8A6]/35'}`}
                    />
                    <span
                      className={`font-mono text-[10px] tracking-[0.16em] uppercase ${
                        isLight ? 'text-[#8A6D4B]' : 'text-[#DFC8A6]/85'
                      }`}
                    >
                      {domain.subtitle}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl leading-[1.12] font-light">
                    {domain.title}
                  </h2>
                  <p
                    className={`font-sans text-sm prose-editorial ${
                      isLight ? 'text-[#33241C]/82' : 'text-[#EAE0D0]/78'
                    }`}
                  >
                    {domain.description}
                  </p>
                  <div
                    aria-hidden="true"
                    className={`pt-2 editorial-rule-ornament ${
                      isLight ? '' : 'editorial-rule-ornament-dark'
                    }`}
                  >
                    <span className="editorial-rule-ornament-diamond" />
                  </div>
                </Reveal>

                <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 items-stretch">
                  {domain.items.map((item) => (
                    <div
                      key={item.name}
                      className={`flex flex-col py-4 pl-4 pr-2.5 rounded-r-lg gap-2 ${
                        isLight ? 'surface-editorial-ledger-light' : 'surface-editorial-ledger'
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                        <h3
                          className={`font-serif text-lg sm:text-xl leading-snug ${
                            item.tier === 'Currently Learning'
                              ? isLight
                                ? 'italic text-[#654B39]'
                                : 'italic text-[#DFC8A6]/85'
                              : isLight
                                ? 'font-medium text-[#211814]'
                                : 'font-medium text-[#F6F1E9]'
                          }`}
                        >
                          {item.name}
                        </h3>
                        <span
                          className={`font-mono text-[9.5px] tracking-[0.16em] uppercase shrink-0 ${
                            isLight ? 'text-[#8A6D4B]' : 'text-[#C5A27B]'
                          }`}
                        >
                          {SHORT_TIER_LABELS[item.tier]}
                        </span>
                      </div>

                      <p
                        className={`font-sans text-xs sm:text-[13.5px] leading-[1.68] ${
                          isLight ? 'text-[#33241C]/82' : 'text-[#EAE0D0]/78'
                        }`}
                      >
                        {item.context}
                      </p>

                      {item.proofProjects && item.proofProjects.length > 0 && (
                        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
                          {item.proofProjects.map((proof) => (
                            <Link
                              key={`${item.name}-${proof.slug}`}
                              to={`/projects/${proof.slug}`}
                              data-cursor="view"
                              onMouseEnter={() => prefetchRoute(`/projects/${proof.slug}`)}
                              className={`inline-flex items-center gap-1 min-h-[32px] font-mono text-[9.5px] tracking-[0.14em] uppercase border-b transition-colors ${
                                isLight
                                  ? 'text-[#654B39] border-[#8A6D4B]/40 hover:text-[#211814] hover:border-[#211814]'
                                  : 'text-[#DFC8A6] border-[#DFC8A6]/35 hover:text-[#F6F1E9] hover:border-[#F6F1E9]'
                              }`}
                            >
                              <span>{proof.label}</span>
                              <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <NextChapterStrip
        to="/projects"
        chapterCode="05 · PROJECTS"
        label="Karya Pilihan"
        subtitle="Studi kasus nyata mulai dari ASIS Builder, SatuRuang Creative, sampai Kompresor Media."
        tone={lastDomainIsLight ? 'light' : 'dark'}
      />
    </div>
  );
};
