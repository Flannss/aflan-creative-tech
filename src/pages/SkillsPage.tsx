import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { skillDomains, type SkillItem, type SkillTier } from '@/data/skills';
import { NextChapterStrip } from '@/components/layout/NextChapterStrip';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { SectionSeam } from '@/components/motion/SectionSeam';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { TextReveal } from '@/components/motion/TextReveal';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { SkillDomainRadar } from '@/components/viz/SkillDomainRadar';
import { EASE_LUXURY, SPRING_SILK } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

const SHORT_TIER_LABELS: Record<SkillTier, string> = {
  'Hands-on Experience': 'Praktik Langsung',
  'Working Knowledge': 'Terbiasa',
  'Currently Learning': 'Sedang Dalami',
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
      'Terhubung langsung ke magang PT Puskomedia, studio Satu Ruang Creative, dan sertifikasi CCNA Cisco.',
    ctaLabel: 'Lihat Proyek',
    to: '/projects',
    image: '/images/asis-builder.jpg',
  },
  'web-development': {
    title: 'AFLAN DOSSIER & Satu Ruang Creative',
    summary:
      'React, TypeScript, Tailwind CSS, serta templat Laravel & PHP untuk situs lembaga dan klien.',
    ctaLabel: 'Buka Satu Ruang',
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
      '769 komponen lolos standar (39,4%) dan 1.181 temuan didokumentasikan lengkap dengan bukti visual.',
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
    title: 'CCNA: Introduction to Networks (Cisco · Juli 2026)',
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

interface VerifiedSkillProofLink {
  to: string;
  label: string;
  kind: 'Proyek' | 'Creative Lab' | 'Arsip';
}

const FALLBACK_SKILL_PROOFS: Record<string, readonly VerifiedSkillProofLink[]> = {
  Python: [{ to: '/achievements', label: 'Publikasi JPMBA (Garuda)', kind: 'Arsip' }],
  Java: [{ to: '/journey', label: 'Perkuliahan TI24A Amikom', kind: 'Arsip' }],
  'Next.js': [{ to: '/lab?tool=navigasi', label: 'Eksperimen Creative Lab', kind: 'Creative Lab' }],
  MySQL: [{ to: '/projects/somasii-lost-and-found', label: 'SOMASII · Data & Backend', kind: 'Proyek' }],
  'Jaringan Komputer (CCNA Cisco)': [
    { to: '/achievements', label: 'Sertifikat CCNA Cisco', kind: 'Arsip' },
  ],
  'Cybersecurity & Kriptografi': [
    { to: '/journey', label: 'Kurikulum TI24A · Amikom', kind: 'Arsip' },
  ],
  'AI-Assisted Code & QA Verification': [
    { to: '/lab?tool=kursor', label: 'Kursor & Kartu Anti-Getar', kind: 'Creative Lab' },
  ],
};

function getSkillProofLinks(item: SkillItem): readonly VerifiedSkillProofLink[] {
  if (item.proofProjects && item.proofProjects.length > 0) {
    return item.proofProjects.map((p) => ({
      to: `/projects/${p.slug}`,
      label: p.label,
      kind: 'Proyek' as const,
    }));
  }
  return (
    FALLBACK_SKILL_PROOFS[item.name] ?? [
      { to: '/projects', label: 'Daftar Karya', kind: 'Proyek' as const },
    ]
  );
}

/**
 * Clean Swiss Capability Matrix (`/skills`):
 * - Single-row `Tab Bar Slide` + compact dynamic proof spotlight.
 * - Interactive clickable skill rows revealing verified Bukti Nyata proof links.
 */
export const SkillsPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [activeSkillName, setActiveSkillName] = useState<string | null>(null);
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
      <section
        data-cursor-tone="dark"
        className="relative bg-[#241914] text-[#FAF6F0] pt-24 sm:pt-28 lg:pt-32 pb-10 sm:pb-14 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
      >
        <CalmBackdrop variant="drafting-nodes" tone="dark" />
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto">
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
          <div className="mt-7 -mx-5 px-5 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar">
            <nav
              aria-label="Filter bidang keahlian"
              className="inline-flex items-center gap-1 rounded-full bg-[#33241C]/85 border border-[#453227] p-1"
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
          </div>

          {/* Interactive 6-Domain Polar Coverage Wheel (Synced Live with Filter Tabs) */}
          <div className="mt-6">
            <SkillDomainRadar
              domains={skillDomains}
              selectedDomain={selectedDomain}
              onSelectDomain={setSelectedDomain}
            />
          </div>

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
                    className="btn-atelier-primary group relative z-10 self-start md:self-center shrink-0 inline-flex items-center gap-2 min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-full bg-[#E5D0AE] text-[#241914] hover:bg-[#FAF6F0] font-mono text-[10px] tracking-[0.15em] uppercase font-medium transition-colors"
                  >
                    <span>{activeProof.ctaLabel}</span>
                    <ArrowRight className="size-3.5 transition-transform duration-250 group-hover:translate-x-[3px]" aria-hidden="true" />
                  </Link>
                </SpotlightCard>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      <SectionSeam
        variant="editorial-notch"
        fromColor="#241914"
        toColor="#FAF6F0"
        tone="light"
      />

      {/* Compact 2-Column Swiss Capability Matrix per Domain */}
      <div>
        {visibleDomains.map((domain, idx) => {
          const isLight = idx % 2 === 0;
          return (
            <React.Fragment key={domain.id}>
              {idx > 0 && (
                <SectionSeam
                  variant="horizon-rule"
                  fromColor={isLight ? '#302119' : '#FAF6F0'}
                  toColor={isLight ? '#FAF6F0' : '#302119'}
                  tone={isLight ? 'light' : 'dark'}
                />
              )}
              <section
                data-cursor-tone={isLight ? 'light' : 'dark'}
                className={`relative py-12 sm:py-16 lg:py-20 px-5 sm:px-8 lg:px-10 2xl:px-12 ${
                  isLight
                    ? 'bg-[#FAF6F0] text-[#241914]'
                    : 'bg-[#302119] text-[#FAF6F0]'
                }`}
              >
              <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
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

                <div
                  className={`contain-grid lg:col-span-8 grid grid-cols-1 gap-x-8 gap-y-4 items-stretch ${
                    domain.items.length >= 5 ? 'md:grid-cols-2 2xl:grid-cols-3' : 'md:grid-cols-2'
                  }`}
                >
                  {domain.items.map((item) => {
                    const proofLinks = getSkillProofLinks(item);
                    const isExpanded = activeSkillName === item.name;
                    return (
                      <div
                        key={item.name}
                        className={`flex flex-col py-4 pl-4 pr-3 rounded-r-lg gap-2 transition-colors ${
                          isLight ? 'surface-editorial-ledger-light' : 'surface-editorial-ledger'
                        } ${
                          isExpanded
                            ? isLight
                              ? 'bg-[#EFE6D8]/70'
                              : 'bg-[#3A281F]/80'
                            : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setActiveSkillName((prev) =>
                              prev === item.name ? null : item.name,
                            )
                          }
                          aria-expanded={isExpanded}
                          className="w-full text-left flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 cursor-pointer group"
                        >
                          <h3
                            className={`font-serif text-lg sm:text-xl leading-snug transition-colors ${
                              item.tier === 'Currently Learning'
                                ? isLight
                                  ? 'italic text-[#654B39] group-hover:text-[#241914]'
                                  : 'italic text-[#E5D0AE]/85 group-hover:text-[#FAF6F0]'
                                : isLight
                                  ? 'font-medium text-[#241914] group-hover:text-[#654B39]'
                                  : 'font-medium text-[#FAF6F0] group-hover:text-[#E5D0AE]'
                            }`}
                          >
                            {item.name}
                          </h3>
                          <span className="inline-flex items-center gap-1.5 shrink-0">
                            <span
                              className={`font-mono text-[9.5px] tracking-[0.16em] uppercase ${
                                isLight ? 'text-[#8A6D4B]' : 'text-[#C29868]'
                              }`}
                            >
                              {SHORT_TIER_LABELS[item.tier]}
                            </span>
                            <ChevronDown
                              className={`size-3.5 transition-transform duration-250 ${
                                isLight ? 'text-[#8A6D4B]' : 'text-[#E5D0AE]/75'
                              } ${isExpanded ? 'rotate-180' : ''}`}
                              aria-hidden="true"
                            />
                          </span>
                        </button>

                        <p
                          className={`font-sans text-xs sm:text-[13.5px] leading-[1.68] ${
                            isLight ? 'text-[#33241C]/84' : 'text-[#EFE6D8]/80'
                          }`}
                        >
                          {item.context}
                        </p>

                        <AnimatePresence initial={false}>
                          {isExpanded ? (
                            <motion.div
                              key="proof-bar"
                              initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                              transition={{ duration: 0.22, ease: EASE_LUXURY }}
                              className="overflow-hidden mt-auto pt-1"
                            >
                              <div
                                className={`rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2 border ${
                                  isLight
                                    ? 'bg-[#FAF6F0] border-[#8A6D4B]/26'
                                    : 'bg-[#241914]/85 border-[#E5D0AE]/22'
                                }`}
                              >
                                <span
                                  className={`font-mono text-[9px] tracking-[0.18em] uppercase ${
                                    isLight ? 'text-[#8A6D4B]' : 'text-[#C4AB90]'
                                  }`}
                                >
                                  Bukti Nyata
                                </span>
                                <div className="flex flex-wrap items-center gap-2.5">
                                  {proofLinks.map((proof) => (
                                    <Link
                                      key={`${item.name}-${proof.to}-${proof.label}`}
                                      to={proof.to}
                                      data-cursor="view"
                                      onMouseEnter={() => prefetchRoute(proof.to.split('?')[0])}
                                      className={`inline-flex items-center gap-1 min-h-[32px] font-mono text-[9.5px] tracking-[0.13em] uppercase font-medium border-b transition-colors ${
                                        isLight
                                          ? 'text-[#241914] border-[#8A6D4B]/60 hover:text-[#654B39]'
                                          : 'text-[#E5D0AE] border-[#E5D0AE]/55 hover:text-[#FAF6F0]'
                                      }`}
                                    >
                                      <span>{proof.label}</span>
                                      <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            </motion.div>
                          ) : (
                            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                {proofLinks.slice(0, 2).map((proof) => (
                                  <Link
                                    key={`${item.name}-quick-${proof.to}-${proof.label}`}
                                    to={proof.to}
                                    data-cursor="view"
                                    onMouseEnter={() => prefetchRoute(proof.to.split('?')[0])}
                                    className={`inline-flex items-center gap-1 min-h-[32px] font-mono text-[9.5px] tracking-[0.14em] uppercase border-b transition-colors ${
                                      isLight
                                        ? 'text-[#654B39] border-[#8A6D4B]/40 hover:text-[#241914] hover:border-[#241914]'
                                        : 'text-[#E5D0AE] border-[#E5D0AE]/35 hover:text-[#FAF6F0] hover:border-[#FAF6F0]'
                                    }`}
                                  >
                                    <span>{proof.label}</span>
                                    <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
                                  </Link>
                                ))}
                              </div>
                              <button
                                type="button"
                                onClick={() => setActiveSkillName(item.name)}
                                className={`font-mono text-[9px] tracking-[0.16em] uppercase transition-colors cursor-pointer ${
                                  isLight
                                    ? 'text-[#8A6D4B]/80 hover:text-[#241914]'
                                    : 'text-[#C4AB90]/75 hover:text-[#E5D0AE]'
                                }`}
                              >
                                Cek Bukti
                              </button>
                            </div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
            </React.Fragment>
          );
        })}
      </div>

      <NextChapterStrip
        to="/projects"
        chapterCode="05 · PROJECTS"
        label="Karya Pilihan"
        subtitle="Studi kasus nyata mulai dari ASIS Builder, Satu Ruang Creative, sampai Kompresor Media."
        tone={lastDomainIsLight ? 'light' : 'dark'}
      />
    </div>
  );
};
