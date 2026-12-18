import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Layers } from 'lucide-react';
import {
  skillDomains,
  skillTiers,
  type SkillTier,
} from '@/data/skills';
import { HairlineRule, Reveal, StaggerGroup, StaggerItem } from '@/components/motion/Reveal';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { TextReveal } from '@/components/motion/TextReveal';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { EASE_LUXURY } from '@/utils/motion';

function getTierTypographyClasses(tier: SkillTier, isLight: boolean): {
  titleClass: string;
  badgeClass: string;
  dotClass: string;
  rowOpacity: string;
} {
  if (tier === 'Hands-on Experience') {
    return {
      titleClass: isLight
        ? 'font-serif font-semibold text-espresso tracking-[0.01em]'
        : 'font-serif font-semibold text-ivory tracking-[0.01em]',
      badgeClass: isLight
        ? 'bg-espresso text-ivory border-espresso font-medium'
        : 'bg-champagne text-obsidian border-champagne font-medium',
      dotClass: isLight ? 'bg-espresso' : 'bg-champagne',
      rowOpacity: 'opacity-100',
    };
  }

  if (tier === 'Working Knowledge') {
    return {
      titleClass: isLight
        ? 'font-serif font-normal text-espresso/80'
        : 'font-serif font-normal text-ivory/80',
      badgeClass: isLight
        ? 'bg-offwhite text-espresso/85 border-espresso/30'
        : 'bg-espresso/75 text-champagne/90 border-champagne/30',
      dotClass: isLight ? 'bg-mocha/70' : 'bg-taupe',
      rowOpacity: 'opacity-90',
    };
  }

  return {
    titleClass: isLight
      ? 'font-serif italic font-light text-mocha/85 underline decoration-mocha/35 underline-offset-4'
      : 'font-serif italic font-light editorial-outline-strong opacity-80',
    badgeClass: isLight
      ? 'bg-transparent text-mocha border-dashed border-mocha/50 italic'
      : 'bg-transparent text-taupe border-dashed border-champagne/35 italic',
    dotClass: isLight
      ? 'border border-mocha bg-transparent'
      : 'border border-champagne/60 bg-transparent',
    rowOpacity: 'opacity-80',
  };
}

const COMPACT_DOMAIN_LABELS: Record<string, string> = {
  'web-development': '01 Web & Code',
  'mobile-development': '02 Mobile & DB',
  'software-testing-qa': '03 QA Audit',
  'ui-ux-design': '04 UI/UX',
  'network-security-tools': '05 Network & Tools',
  'ai-augmented-dev': '06 AI & Vibe Coding',
};

const COMPACT_TIER_LABELS: Record<'All' | SkillTier, string> = {
  All: 'Semua',
  'Hands-on Experience': 'Hands-On',
  'Working Knowledge': 'Working',
  'Currently Learning': 'Learning',
};

interface DomainProofSpotlight {
  eyebrow: string;
  title: string;
  summary: string;
  ctaLabel: string;
  to: string;
  image?: string;
  imageFit?: 'cover' | 'contain';
}

const DOMAIN_PROOF_MAP: Record<string, DomainProofSpotlight> = {
  all: {
    eyebrow: 'BUKTI PENERAPAN NYATA · RINGKASAN',
    title: 'ASIS Builder (1.950 QA Audit) · Kompresor Media · SOMASII',
    summary:
      'Setiap daftar keahlian di bawah terhubung langsung ke proyek produksi, magang PT Puskomedia, studio SatuRuang Creative, dan sertifikasi CCNA.',
    ctaLabel: 'Lihat Semua Studi Kasus',
    to: '/projects',
    image: '/images/asis-builder.jpg',
  },
  'web-development': {
    eyebrow: 'BUKTI PENERAPAN NYATA · WEB & CODE',
    title: 'AFLAN DOSSIER & SatuRuang Creative',
    summary:
      'Implementasi React, TypeScript, Tailwind CSS, serta alur templat Laravel & PHP untuk situs sekolah dan studio klien.',
    ctaLabel: 'Buka SatuRuang Creative',
    to: '/projects/satu-ruang-creative',
    image: '/images/satu-ruang-creative.png',
    imageFit: 'contain',
  },
  'mobile-development': {
    eyebrow: 'BUKTI PENERAPAN NYATA · MOBILE & DATABASE',
    title: 'SOMASII · Lost & Found Kampus (Flutter & Firebase)',
    summary:
      'Aplikasi mobile Flutter & Dart dengan real-time CRUD Cloud Firestore, unggah foto Firebase Storage, kontak WhatsApp, dan verifikasi admin.',
    ctaLabel: 'Buka Studi Kasus SOMASII',
    to: '/projects/somasii-lost-and-found',
    image: '/images/somasii.jpg',
  },
  'software-testing-qa': {
    eyebrow: 'BUKTI PENERAPAN NYATA · QA & AUDIT',
    title: 'ASIS Builder · Audit 1.950 Komponen di PT Puskomedia',
    summary:
      'Mengevaluasi 1.950 komponen secara sistematis: 769 lolos standar (39.4%) dan 1.181 didokumentasikan lengkap dengan bukti visual & rekomendasi perbaikan.',
    ctaLabel: 'Buka Dossier ASIS Builder',
    to: '/projects/asis-builder-page-generator',
    image: '/images/asis-builder.jpg',
  },
  'ui-ux-design': {
    eyebrow: 'BUKTI PENERAPAN NYATA · UI/UX SYSTEMS',
    title: 'Kompresor Media · BY AMDZ (Dual-Mode Studio UI)',
    summary:
      'Antarmuka kompresi foto 2K–8K dan video 1080p HD berbasis browser lokal dengan komparasi Before/After yang ringkas dan nyaman di 3 layar.',
    ctaLabel: 'Buka Kompresor Media',
    to: '/projects/kompresor-media',
    image: '/images/kompresor-media.png',
  },
  'network-security-tools': {
    eyebrow: 'BUKTI PENERAPAN NYATA · JARINGAN & ALAT',
    title: 'CCNA: Introduction to Networks (Cisco · Jul 2026)',
    summary:
      'Sertifikasi resmi Cisco Networking Academy yang menguatkan dasar jaringan, pengalamatan IP, serta publikasi pelatihan Python di JPMBA.',
    ctaLabel: 'Lihat Sertifikat CCNA',
    to: '/achievements',
  },
  'ai-augmented-dev': {
    eyebrow: 'BUKTI PENERAPAN NYATA · AI-ASSISTED DEV',
    title: 'AFLAN DOSSIER · Structured Vibe Coding',
    summary:
      'Menggabungkan spesifikasi arsitektur, tinjauan kode manual, audit aksesibilitas, dan iterasi cepat lintas 9 halaman interaktif.',
    ctaLabel: 'Buka Studi Kasus Dossier',
    to: '/projects/aflan-digital-identity',
    image: '/images/aflan.jpeg',
  },
};

export const SkillsPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [selectedTier, setSelectedTier] = useState<'All' | SkillTier>('All');
  const activeProof = DOMAIN_PROOF_MAP[selectedDomain] ?? DOMAIN_PROOF_MAP.all;

  const totalDomainsLabel = String(skillDomains.length).padStart(2, '0');

  const domainOptions = useMemo(
    () => [
      { value: 'all', label: 'Semua' },
      ...skillDomains.map((domain) => ({
        value: domain.id,
        label: COMPACT_DOMAIN_LABELS[domain.id] ?? `${domain.index} ${domain.title}`,
      })),
    ],
    [],
  );

  const visibleDomains = useMemo(() => {
    const base =
      selectedDomain === 'all'
        ? skillDomains
        : skillDomains.filter((d) => d.id === selectedDomain);

    if (selectedTier === 'All') return base;

    return base
      .map((domain) => ({
        ...domain,
        items: domain.items.filter((item) => item.tier === selectedTier),
      }))
      .filter((domain) => domain.items.length > 0);
  }, [selectedDomain, selectedTier]);

  return (
    <div className="w-full overflow-x-clip">
      <section className="relative bg-obsidian text-ivory pt-28 sm:pt-32 md:pt-36 pb-12 sm:pb-14 md:pb-16 px-5 sm:px-7 md:px-10 lg:px-12 border-b border-champagne/16">
        <div className="max-w-[1440px] mx-auto">
          <Reveal variant="up" className="flex flex-wrap items-center justify-between gap-4">
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap font-medium text-champagne">
              SKILLS
            </span>
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap font-medium text-taupe tabular-nums">
              {totalDomainsLabel} DOMAIN
            </span>
          </Reveal>
          <HairlineRule tone="champagne" immediate className="mt-5" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pt-8 lg:pt-10 items-end">
            <div className="lg:col-span-7">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-light tracking-tight text-ivory/95"
                lines={[
                  <>Keahlian Teknis,</>,
                  <>
                    <span className="italic text-champagne/90">Ditulis Apa Adanya</span>
                  </>,
                ]}
              />
            </div>

            <Reveal variant="up" delay={0.14} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-ivory/80 leading-[1.7]">
                Stack yang dipakai sehari-hari di proyek web, aplikasi mobile, uji QA magang, jaringan, dan alur kerja AI.
              </p>
            </Reveal>
          </div>

          {/* Clean 1-Line Compact Level Legend (Replaces 3 heavy legend boxes) */}
          <div className="mt-7 pt-4 border-t border-champagne/14 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ivory/80">
            <span className="inline-flex items-center gap-2">
              <span className="size-2 rounded-full bg-champagne" aria-hidden="true" />
              <span className="font-medium text-ivory">Hands-on</span> — rutin dipakai di proyek &amp; QA
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="size-2 rounded-full bg-taupe" aria-hidden="true" />
              <span className="font-medium text-ivory/90">Working</span> — aktif diterapkan
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="size-2 rounded-full border border-champagne/70" aria-hidden="true" />
              <span className="italic text-champagne/90">Learning</span> — sedang didalami
            </span>
          </div>

          <div className="mt-8 flex flex-col gap-3 min-w-0">
            <SegmentedControl
              options={domainOptions}
              value={selectedDomain}
              onChange={setSelectedDomain}
              layoutId="skills-domain-pill"
              ariaLabel="Filter domain teknis"
              surface="dark"
            />

            <div className="flex items-center gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory pt-1 min-w-0">
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-taupe shrink-0">
                Level:
              </span>
              <div
                role="group"
                aria-label="Filter berdasarkan tingkat pengalaman"
                className="inline-flex flex-nowrap items-center gap-4 sm:gap-5 pr-4 whitespace-nowrap"
              >
                {skillTiers.map((tier) => {
                  const active = selectedTier === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setSelectedTier(tier)}
                      aria-pressed={active}
                      className={`snap-start shrink-0 inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] py-1.5 font-mono text-[10px] sm:text-[11px] tracking-[0.14em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'text-champagne font-medium'
                          : 'text-taupe/75 hover:text-ivory'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`size-1.5 rounded-full transition-colors ${
                          active ? 'bg-champagne' : 'bg-transparent border border-taupe/35'
                        }`}
                      />
                      <span>{COMPACT_TIER_LABELS[tier]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Interactive "Bukti Penerapan Nyata" Proof Spotlight Strip */}
          <div className="mt-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedDomain}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE_LUXURY }}
              >
                <SpotlightCard
                  tone="dark"
                  className="rounded-2xl bg-[#33241C] border border-[#453227] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6"
                >
                  <div className="relative z-10 flex items-center gap-4 min-w-0 flex-1">
                    {activeProof.image && (
                      <div className="hidden sm:block w-24 h-16 rounded-lg overflow-hidden border border-[#DFC8A6]/20 bg-[#211814] shrink-0">
                        <SmoothImage
                          src={activeProof.image}
                          alt={activeProof.title}
                          loading="lazy"
                          decoding="async"
                          className={`w-full h-full ${
                            activeProof.imageFit === 'contain'
                              ? 'object-contain p-2'
                              : 'object-cover object-top'
                          }`}
                        />
                      </div>
                    )}
                    <div className="min-w-0 space-y-1">
                      <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#DFC8A6]">
                        {activeProof.eyebrow}
                      </p>
                      <h2 className="font-serif text-lg sm:text-xl font-light text-[#F6F1E9] leading-snug">
                        {activeProof.title}
                      </h2>
                      <p className="font-sans text-xs sm:text-[13px] text-[#EAE0D0]/80 leading-relaxed line-clamp-2">
                        {activeProof.summary}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={activeProof.to}
                    data-cursor="view"
                    className="relative z-10 self-start md:self-center shrink-0 inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full bg-[#DFC8A6] text-[#211814] hover:bg-[#F6F1E9] font-mono text-[10.5px] tracking-[0.15em] uppercase font-medium transition-colors"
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

      <div>
        {visibleDomains.length === 0 ? (
          <section className="bg-ivory text-espresso py-20 px-5 sm:px-7 md:px-10 text-center">
            <p className="font-serif text-xl md:text-2xl font-light mb-4">
              Tidak ada item keahlian yang cocok dengan kombinasi filter ini.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedDomain('all');
                setSelectedTier('All');
              }}
              className="px-5 py-2.5 rounded-full bg-espresso text-ivory font-mono text-xs tracking-[0.18em] uppercase hover:bg-mocha transition-colors"
            >
              Atur Ulang Filter
            </button>
          </section>
        ) : (
          visibleDomains.map((domain, idx) => {
            const isLight = idx % 2 === 0;
            return (
              <section
                key={domain.id}
                className={`py-12 sm:py-16 md:py-20 px-5 sm:px-7 md:px-10 lg:px-12 border-b ${isLight
                  ? 'bg-offwhite text-espresso border-espresso/12'
                  : 'bg-smoked-cocoa text-ivory border-champagne/15'
                  }`}
              >
                <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
                  <Reveal variant="up" className="lg:col-span-4 lg:sticky lg:top-28 space-y-3.5">
                    <div className="flex items-baseline gap-3">
                      <span
                        className={`font-serif italic text-4xl sm:text-5xl leading-none tabular-nums ${isLight ? 'text-bronze/45' : 'text-champagne/35'
                          }`}
                      >
                        {domain.index}
                      </span>
                      <span
                        className={`font-mono text-[10px] tracking-[0.22em] uppercase tabular-nums ${isLight ? 'text-bronze' : 'text-champagne'
                          }`}
                      >
                        {domain.subtitle}
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl leading-[1.1] font-light">
                      {domain.title}
                    </h2>
                    <p
                      className={`font-sans text-sm leading-[1.7] ${isLight ? 'text-charcoal/85' : 'text-ivory/75'
                        }`}
                    >
                      {domain.description}
                    </p>
                  </Reveal>

                  <div
                    className={`lg:col-span-8 divide-y border-y ${isLight
                      ? 'divide-espresso/15 border-espresso/15'
                      : 'divide-champagne/15 border-champagne/15'
                      }`}
                  >
                    {domain.items.map((item, itemIdx) => {
                      const style = getTierTypographyClasses(item.tier, isLight);
                      return (
                        <Reveal
                          key={item.name}
                          variant="up"
                          delay={itemIdx * 0.04}
                          className={`py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-3.5 md:gap-5 lg:gap-6 items-baseline ${style.rowOpacity}`}
                        >
                          <div className="md:col-span-4 lg:col-span-5 flex items-baseline gap-3">
                            <span
                              className={`shrink-0 font-mono text-[10px] tracking-[0.16em] tabular-nums ${
                                isLight ? 'text-bronze/80' : 'text-champagne/65'
                              }`}
                            >
                              {String(itemIdx + 1).padStart(2, '0')}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`shrink-0 self-center size-2 rounded-full ${style.dotClass}`}
                            />
                            <h3
                              className={`text-xl sm:text-2xl md:text-[1.6rem] lg:text-[1.9rem] leading-tight ${style.titleClass}`}
                            >
                              {item.name}
                            </h3>
                          </div>

                          <div className="md:col-span-3">
                            <span
                              className={`inline-block font-mono text-[10px] tracking-[0.16em] uppercase px-2.5 py-1 rounded-md border ${style.badgeClass}`}
                            >
                              {item.tier}
                            </span>
                          </div>

                          <div className="md:col-span-5 lg:col-span-4 space-y-2.5">
                            <p
                              className={`font-sans text-[15px] sm:text-base lg:text-sm leading-relaxed ${isLight ? 'text-charcoal/80' : 'text-ivory/75'
                                }`}
                            >
                              {item.context}
                            </p>
                            {item.proofProjects && item.proofProjects.length > 0 && (
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5">
                                <span
                                  className={`font-mono text-[9px] tracking-[0.2em] uppercase ${
                                    isLight ? 'text-taupe' : 'text-champagne/60'
                                  }`}
                                >
                                  Terpakai di:
                                </span>
                                {item.proofProjects.map((proof, proofIdx) => (
                                  <React.Fragment key={`${item.name}-${proof.slug}`}>
                                    {proofIdx > 0 && (
                                      <span
                                        aria-hidden="true"
                                        className={isLight ? 'text-bronze/50' : 'text-champagne/30'}
                                      >
                                        ·
                                      </span>
                                    )}
                                    <Link
                                      to={`/projects/${proof.slug}`}
                                      data-cursor="view"
                                      className={`inline-flex items-center gap-1 min-h-[44px] sm:min-h-[24px] font-mono text-[10px] tracking-[0.14em] uppercase border-b transition-colors ${
                                        isLight
                                          ? 'text-cognac border-cognac/35 hover:text-espresso hover:border-espresso'
                                          : 'text-champagne border-champagne/35 hover:text-ivory hover:border-ivory'
                                      }`}
                                    >
                                      <span>{proof.label}</span>
                                      <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
                                    </Link>
                                  </React.Fragment>
                                ))}
                              </div>
                            )}
                          </div>
                        </Reveal>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })
        )}
      </div>

      <section className="bg-chocolate text-ivory py-14 sm:py-16 md:py-20 lg:py-24 px-5 sm:px-7 md:px-10 lg:px-12">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <Reveal variant="up" className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.26em] uppercase text-champagne">
              <Layers className="size-4" aria-hidden="true" />
              ENGINEERING &amp; EVIDENCE-BASED QA
            </span>
            <h2 className="font-serif text-3xl md:text-5xl font-light tracking-tight leading-[1.08] text-ivory">
              Membangun antarmuka dengan{' '}
              <span className="italic text-champagne/90">ketelitian QA engineer</span>.
            </h2>
            <p className="font-sans text-sm md:text-base text-ivory/80 leading-relaxed max-w-xl">
              Praktik evaluasi 1.950 komponen ASIS Builder di PT Puskomedia Indonesia Kreatif
              membentuk standar kerja yang terukur—memadukan implementasi React, Laravel, dan
              Flutter dengan pengujian berbasis bukti serta fondasi jaringan CCNA.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/projects"
                data-cursor="PROYEK"
                className="group inline-flex items-center gap-2 min-h-[44px] px-6 py-3 rounded-full bg-champagne text-obsidian font-mono text-xs tracking-[0.18em] uppercase font-medium hover:bg-ivory active:scale-[0.985] transition-all"
              >
                <span>Lihat Proyek &amp; Evaluasi QA</span>
                <ArrowUpRight
                  className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </Link>
              <Link
                to="/lab"
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-3 rounded-full border border-champagne/35 text-ivory font-mono text-xs tracking-[0.18em] uppercase hover:border-champagne hover:text-champagne active:scale-[0.985] transition-all"
              >
                <span>Buka Creative Lab</span>
              </Link>
            </div>
          </Reveal>

          <div className="lg:col-span-6">
            <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  num: 'I',
                  title: 'Web & UI Craft',
                  body: 'HTML, CSS, JavaScript, TypeScript, React.js, Tailwind CSS, serta PHP & Laravel.',
                },
                {
                  num: 'II',
                  title: 'Mobile & Database',
                  body: 'Flutter, Dart, MySQL, Firebase Auth, Cloud Firestore, serta Java dan Python.',
                },
                {
                  num: 'III',
                  title: 'QA & Network Craft',
                  body: 'Audit 1.950 komponen ASIS Builder, dokumentasi bukti visual, CCNA Cisco, Cybersecurity & Kriptografi.',
                },
              ].map((node, nodeIdx) => (
                <StaggerItem
                  key={node.num}
                  className={`group relative overflow-hidden rounded-2xl p-6 bg-obsidian hover:bg-umber border border-champagne/16 hover:border-champagne/35 flex flex-col justify-between min-h-[195px] lg:min-h-[215px] transition-colors duration-300 ${nodeIdx === 2 ? 'md:col-span-2 lg:col-span-1' : ''
                    }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-champagne origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:hidden"
                  />
                  <span className="font-serif italic text-3xl text-champagne">
                    {node.num}
                  </span>
                  <div className="pt-6">
                    <h3 className="font-serif text-2xl text-ivory mb-2 group-hover:text-champagne transition-colors">
                      {node.title}
                    </h3>
                    <p className="font-sans text-sm lg:text-xs leading-relaxed text-ivory/75">
                      {node.body}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </section>
    </div>
  );
};
