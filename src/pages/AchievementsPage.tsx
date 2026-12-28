import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Award, ExternalLink, FileText } from 'lucide-react';
import {
  achievementCategories,
  achievementsData,
  type AchievementCategory,
  type AchievementEntry,
} from '@/data/achievements';
import { CertificatePreviewModal } from '@/components/achievements/CertificatePreviewModal';
import { NextChapterStrip } from '@/components/layout/NextChapterStrip';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { SectionSeam } from '@/components/motion/SectionSeam';
import { TextReveal } from '@/components/motion/TextReveal';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useSpecularBorder } from '@/hooks/useSpecularBorder';
import { EASE_LUXURY } from '@/utils/motion';

const COMPACT_ACHIEVEMENT_LABELS: Record<'Semua' | AchievementCategory, string> = {
  Semua: 'Semua',
  Sertifikasi: 'Sertifikasi',
  'Publikasi Ilmiah': 'Publikasi',
  'Pengalaman Profesional': 'Profesional',
  Organisasi: 'Organisasi',
  Akademik: 'Akademik',
};

const ARCHIVAL_SEAL_LABELS: Record<string, { top: string; bottom: string }> = {
  'cisco-ccna-intro-networks': { top: 'CCNA', bottom: 'JUL 2026' },
  'publikasi-pengabdian-garuda': { top: 'JPMBA', bottom: '2026' },
  'puskomedia-internship': { top: 'PUSKO', bottom: '1.950 QA' },
  'hmpsti-kaderisasi': { top: 'HMPSTI', bottom: '2026/27' },
  'gt-computer-pkl': { top: 'PKL SMK', bottom: 'GT COMP' },
  'amikom-ti-study': { top: 'AMIKOM', bottom: 'TI24A' },
};

const ArchivalBrassSeal: React.FC<{ entryId: string }> = ({ entryId }) => {
  const seal = ARCHIVAL_SEAL_LABELS[entryId] ?? { top: 'AMDZ', bottom: 'VERIFIED' };
  return (
    <div
      aria-hidden="true"
      className="surface-inset-well shrink-0 size-12 rounded-full flex items-center justify-center p-1"
    >
      <svg viewBox="0 0 44 44" className="size-10 overflow-visible" fill="none">
        <circle cx="22" cy="22" r="20" stroke="#E5D0AE" strokeOpacity="0.6" strokeWidth="0.9" />
        <circle
          cx="22"
          cy="22"
          r="16.5"
          stroke="#C29868"
          strokeOpacity="0.55"
          strokeWidth="0.75"
          strokeDasharray="2 2"
        />
        <text
          x="22"
          y="19.5"
          textAnchor="middle"
          fill="#E5D0AE"
          fontSize="6.5"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="600"
          letterSpacing="0.08em"
        >
          {seal.top}
        </text>
        <text
          x="22"
          y="27.5"
          textAnchor="middle"
          fill="#C4AB90"
          fontSize="5.2"
          fontFamily="IBM Plex Mono, monospace"
          letterSpacing="0.06em"
        >
          {seal.bottom}
        </text>
      </svg>
    </div>
  );
};

export const AchievementsPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const specularProps = useSpecularBorder();
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | AchievementCategory>(
    'Semua',
  );
  const [activeId, setActiveId] = useState<string>(achievementsData[0]?.id ?? '');
  const [selectedDocByEntry, setSelectedDocByEntry] = useState<Record<string, string>>({});
  const [previewCertEntry, setPreviewCertEntry] = useState<AchievementEntry | null>(null);

  const resolveActiveDocument = (entry: AchievementEntry) => {
    const docs = entry.documents;
    if (!docs || docs.length === 0) {
      return {
        selectedDoc: null,
        url: entry.certificateUrl,
        fileName: entry.certificateFileName,
        plateTitle: entry.title,
        plateDate: entry.dateLabel,
      };
    }
    const chosenId = selectedDocByEntry[entry.id] ?? docs[0].id;
    const activeDoc = docs.find((d) => d.id === chosenId) ?? docs[0];
    return {
      selectedDoc: activeDoc,
      url: activeDoc.url,
      fileName: activeDoc.fileName,
      plateTitle: activeDoc.label,
      plateDate: activeDoc.dateLabel,
    };
  };

  const openEntryPreview = (entry: AchievementEntry) => {
    const resolved = resolveActiveDocument(entry);
    if (!resolved.url) return;
    setPreviewCertEntry(
      resolved.selectedDoc
        ? {
            ...entry,
            title: `${entry.title} — ${resolved.selectedDoc.label}`,
            dateLabel: resolved.selectedDoc.dateLabel,
            certificateUrl: resolved.url,
            certificateFileName: resolved.fileName,
          }
        : entry,
    );
  };

  const categoryOptions = useMemo(
    () =>
      achievementCategories.map((cat) => ({
        value: cat,
        label: COMPACT_ACHIEVEMENT_LABELS[cat],
        badge:
          cat === 'Semua'
            ? achievementsData.length
            : achievementsData.filter((a) => a.category === cat).length,
      })),
    [],
  );

  const filteredEntries = useMemo(() => {
    if (selectedCategory === 'Semua') return achievementsData;
    return achievementsData.filter((a) => a.category === selectedCategory);
  }, [selectedCategory]);

  const activeEntry: AchievementEntry | null =
    filteredEntries.find((entry) => entry.id === activeId) ?? filteredEntries[0] ?? null;

  const handleCategoryChange = (cat: 'Semua' | AchievementCategory) => {
    setSelectedCategory(cat);
    const next =
      cat === 'Semua'
        ? achievementsData
        : achievementsData.filter((a) => a.category === cat);
    if (next.length > 0) {
      setActiveId(next[0].id);
    }
  };

  return (
    <div className="w-full overflow-x-clip">
      <section
        data-cursor-tone="dark"
        className="relative bg-[#241914] text-ivory pt-24 sm:pt-28 lg:pt-32 pb-10 sm:pb-14 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
      >
        <CalmBackdrop variant="topo-horizon" tone="dark" />
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto">
          <Reveal variant="up" immediate>
            <span className="inline-flex items-center gap-2 text-[10px] md:text-xs font-mono uppercase tracking-[0.18em] whitespace-nowrap font-medium text-champagne">
              <Award className="size-4" aria-hidden="true" />
              HONORS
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
                  <>Sertifikasi, Publikasi &amp;</>,
                  <>
                    <span className="italic text-champagne/90">Rekam Jejak Resmi</span>
                  </>,
                ]}
              />
            </div>

            <Reveal variant="up" immediate delay={0.08} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-ivory/80 prose-editorial">
                Arsip sertifikat CCNA Cisco, magang PT Puskomedia, kegiatan HMPSTI, dan publikasi jurnal JPMBA (Garuda). Pilih satu entri untuk membuka PDF aslinya.
              </p>
            </Reveal>
          </div>

          <div className="mt-10 lg:mt-12">
            <SegmentedControl
              options={categoryOptions}
              value={selectedCategory}
              onChange={handleCategoryChange}
              layoutId="achievements-category-pill"
              ariaLabel="Filter catatan pencapaian"
              surface="dark"
            />
          </div>
        </div>
      </section>

      <SectionSeam
        variant="editorial-notch"
        fromColor="#241914"
        toColor="#EFE6D8"
        tone="light"
      />

      <section
        data-cursor-tone="light"
        aria-labelledby="achievements-list-heading"
        className="relative bg-[#EFE6D8] text-espresso py-12 sm:py-16 lg:py-20 px-5 sm:px-8 lg:px-10 2xl:px-12"
      >
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 lg:flex lg:flex-col gap-3.5 md:gap-4 items-stretch">
            <h2 id="achievements-list-heading" className="sr-only">
              Daftar Kredensial, Publikasi &amp; Pengalaman Terverifikasi
            </h2>
            {filteredEntries.map((entry, idx) => {
              const isSelected = activeEntry?.id === entry.id;
              const isHighlightGlass =
                entry.id === 'cisco-ccna-intro-networks' ||
                entry.id === 'publikasi-pengabdian-garuda';
              const isOrphanOnTablet =
                filteredEntries.length % 2 === 1 && idx === filteredEntries.length - 1;
              return (
                <Reveal
                  key={entry.id}
                  variant="scale-settle"
                  delay={Math.min(idx * 0.04, 0.2)}
                  className={isOrphanOnTablet ? 'md:col-span-2' : ''}
                >
                <div
                  className={`rounded-2xl overflow-hidden h-full ${
                    isSelected
                      ? 'surface-dossier-folio text-ivory'
                      : isHighlightGlass
                        ? 'surface-warm-stationery text-espresso'
                        : 'surface-warm-stationery text-espresso'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveId(entry.id)}
                    aria-expanded={isSelected}
                    className="relative z-10 w-full min-h-[44px] text-left cursor-pointer"
                  >
                    <div
                      className={`px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 ${
                        isSelected
                          ? 'surface-dossier-folio-head'
                          : 'bg-[#EFE7DA]/65 border-b border-[#8A6D4B]/16'
                      }`}
                    >
                      <span
                        className={`text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap font-medium ${
                          isSelected ? 'text-champagne' : 'text-cognac'
                        }`}
                      >
                        {entry.code} · {entry.category}
                      </span>
                      <span
                        className={`font-mono text-[10px] tracking-[0.15em] uppercase whitespace-nowrap tabular-nums ${
                          isSelected ? 'text-champagne/80' : 'text-espresso/65'
                        }`}
                      >
                        {entry.dateLabel}
                      </span>
                    </div>

                    <div className="px-4 sm:px-6 py-5">
                      <span className="block font-serif text-xl sm:text-2xl font-light leading-snug">
                        {entry.title}
                      </span>

                      <div
                        className={`mt-2 flex flex-wrap items-center justify-between gap-2 text-xs ${
                          isSelected ? 'text-ivory/75' : 'text-espresso/70'
                        }`}
                      >
                        <span>{entry.issuer}</span>
                      </div>
                    </div>
                  </button>

                  {isSelected && (() => {
                    const resolvedMobile = resolveActiveDocument(entry);
                    return (
                    <div className="relative z-10 md:hidden px-4 sm:px-6 pb-6 pt-4 border-t border-champagne/20 space-y-3 text-sm text-ivory/85 leading-relaxed">
                      <span className="inline-block rounded-full text-[10px] font-mono uppercase tracking-[0.15em] whitespace-nowrap px-3 py-0.5 border border-champagne/35 text-champagne">
                        {entry.status}
                      </span>
                      <p>{entry.summary}</p>
                      <p className="text-champagne/90">{entry.details}</p>
                      {entry.documents && entry.documents.length > 1 && (
                        <div className="pt-2 space-y-2">
                          <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-champagne/80">
                            PILIH SERTIFIKAT ARSIP ({entry.documents.length})
                          </p>
                          <div className="surface-inset-well rounded-xl p-1.5 space-y-1.5">
                            {entry.documents.map((doc) => {
                              const isDocSelected = resolvedMobile.selectedDoc?.id === doc.id;
                              return (
                                <button
                                  key={doc.id}
                                  type="button"
                                  onClick={() =>
                                    setSelectedDocByEntry((prev) => ({ ...prev, [entry.id]: doc.id }))
                                  }
                                  aria-pressed={isDocSelected}
                                  className={`w-full text-left min-h-[44px] px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                                    isDocSelected
                                      ? 'bg-[#E5D0AE] text-[#241914]'
                                      : 'text-[#EFE6D8]/85 hover:bg-[#3A281F]/70'
                                  }`}
                                >
                                  <span className="block font-mono text-[10px] tracking-[0.12em] uppercase font-medium">
                                    {doc.label}
                                  </span>
                                  <span
                                    className={`block font-sans text-[11px] mt-0.5 ${
                                      isDocSelected ? 'text-[#302119]/85' : 'text-[#C4AB90]/85'
                                    }`}
                                  >
                                    {doc.subtitle}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {entry.metadataNotes && entry.metadataNotes.length > 0 && (
                        <dl className="pt-2 border-t border-champagne/15 space-y-2 text-xs">
                          {entry.metadataNotes.map((meta) => (
                            <div key={meta.label} className="space-y-0.5">
                              <dt className="font-mono text-[9px] tracking-[0.18em] uppercase text-taupe">
                                {meta.label}
                              </dt>
                              <dd className="text-ivory/85 leading-relaxed">
                                {meta.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      )}
                      {(resolvedMobile.url || entry.externalUrl) && (
                        <div className="pt-2 flex flex-wrap items-center gap-3">
                          {resolvedMobile.url && (
                            <button
                              type="button"
                              data-cursor="zoom"
                              onClick={() => openEntryPreview(entry)}
                              className="btn-atelier-primary inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-champagne text-obsidian font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-ivory transition-all cursor-pointer"
                            >
                              <FileText className="size-3.5 shrink-0" aria-hidden="true" />
                              <span>Buka Dokumen Penuh</span>
                            </button>
                          )}
                          {entry.externalUrl ? (
                            <a
                              href={entry.externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-cursor="open"
                              className="group inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full border border-champagne/35 text-champagne hover:border-champagne hover:text-ivory active:scale-[0.985] font-mono text-[11px] tracking-[0.16em] uppercase transition-all"
                            >
                              <span>{entry.externalLabel ?? 'Baca di Jurnal'}</span>
                              <ExternalLink
                                className="size-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                                aria-hidden="true"
                              />
                            </a>
                          ) : (
                            resolvedMobile.url && (
                              <a
                                href={resolvedMobile.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-cursor="open"
                                className="group inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full border border-champagne/35 text-champagne hover:border-champagne hover:text-ivory active:scale-[0.985] font-mono text-[11px] tracking-[0.16em] uppercase transition-all"
                              >
                                <span>Unduh / Buka PDF</span>
                                <ExternalLink
                                  className="size-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                                  aria-hidden="true"
                                />
                              </a>
                            )
                          )}
                        </div>
                      )}
                    </div>
                    );
                  })()}
                </div>
                </Reveal>
              );
            })}
          </div>

          {activeEntry && (
            /* Active Document Preview Desk — Tactile Card Stack Hover Peek (Outer Stationary Wrapper + Moving Backing Sheet) */
            <div className="card-stack-peek relative hidden md:block lg:col-span-5 lg:sticky lg:top-24">
              <div
                aria-hidden="true"
                className="card-stack-peek-sheet pointer-events-none absolute inset-0 rounded-2xl border border-[#8A6D4B]/42 bg-[#E3D5C0] translate-x-[3px] translate-y-[3px] opacity-85"
              />
              <aside
                {...specularProps}
                data-cursor-tone="dark"
                className="surface-dossier-folio specular-card relative z-10 rounded-2xl text-ivory p-7 sm:p-9"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeEntry.id}
                    initial={
                      prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.12 : 0.22,
                      ease: EASE_LUXURY,
                    }}
                    className="space-y-6"
                  >
                    <div className="flex items-center justify-between gap-3 pb-5 border-b border-champagne/15 tabular-nums">
                      <div className="min-w-0 space-y-1">
                        <span className="block text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap text-champagne">
                          CATATAN · {activeEntry.code}
                        </span>
                        <span className="block text-[10px] font-mono uppercase tracking-[0.15em] whitespace-nowrap text-taupe">
                          {activeEntry.dateLabel}
                        </span>
                      </div>
                      <ArchivalBrassSeal entryId={activeEntry.id} />
                    </div>

                    <div className="space-y-3">
                      <span className="inline-block rounded-full text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap px-3.5 py-1 border border-champagne/30 text-champagne">
                        {activeEntry.status}
                      </span>
                      <h3 className="font-serif text-2xl sm:text-3xl font-light tracking-tight leading-tight text-ivory/95">
                        {activeEntry.title}
                      </h3>
                      <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] text-taupe">
                        {activeEntry.issuer}
                      </p>
                    </div>

                    {/* Selectable Archival Sub-Documents (e.g. HMPSTI B&U + Makrab Certificates) */}
                    {activeEntry.documents && activeEntry.documents.length > 1 && (
                      <div className="space-y-2">
                        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-champagne/85">
                          DOKUMEN ARSIP TERLAMPIR ({activeEntry.documents.length})
                        </p>
                        <div className="surface-inset-well rounded-xl p-1.5 grid grid-cols-1 gap-1.5">
                          {activeEntry.documents.map((doc) => {
                            const resolved = resolveActiveDocument(activeEntry);
                            const isDocSelected = resolved.selectedDoc?.id === doc.id;
                            return (
                              <button
                                key={doc.id}
                                type="button"
                                onClick={() =>
                                  setSelectedDocByEntry((prev) => ({
                                    ...prev,
                                    [activeEntry.id]: doc.id,
                                  }))
                                }
                                aria-pressed={isDocSelected}
                                className={`w-full text-left min-h-[44px] px-3.5 py-2.5 rounded-lg flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                                  isDocSelected
                                    ? 'bg-[#E5D0AE] text-[#241914]'
                                    : 'text-[#EFE6D8]/85 hover:bg-[#3A281F]/70'
                                }`}
                              >
                                <span className="min-w-0">
                                  <span className="block font-mono text-[10px] tracking-[0.12em] uppercase font-medium truncate">
                                    {doc.label}
                                  </span>
                                  <span
                                    className={`block font-sans text-[11px] truncate mt-0.5 ${
                                      isDocSelected ? 'text-[#302119]/85' : 'text-[#C4AB90]/85'
                                    }`}
                                  >
                                    {doc.subtitle}
                                  </span>
                                </span>
                                <span
                                  className={`shrink-0 font-mono text-[9.5px] tracking-[0.14em] uppercase tabular-nums ${
                                    isDocSelected ? 'text-[#241914]' : 'text-[#E5D0AE]/80'
                                  }`}
                                >
                                  PDF
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Archival Paper Folio Miniature Document Preview Plate */}
                    {(() => {
                      const resolvedActive = resolveActiveDocument(activeEntry);
                      if (!resolvedActive.url && !activeEntry.externalUrl) return null;
                      return (
                      <button
                        type="button"
                        data-cursor-label="Buka ↗"
                        onClick={() => {
                          if (resolvedActive.url) {
                            openEntryPreview(activeEntry);
                          } else if (activeEntry.externalUrl) {
                            window.open(activeEntry.externalUrl, '_blank', 'noopener,noreferrer');
                          }
                        }}
                        className="surface-warm-stationery group relative w-full text-left rounded-xl text-[#211814] border border-[#DFC8A6]/50 p-5 sm:p-6 overflow-hidden cursor-pointer"
                      >
                        {/* Clean Double Archival Paper Margin Framing */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-2.5 rounded-lg border border-[#8A6D4B]/32"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-[13px] rounded-md border border-[#8A6D4B]/14"
                        />
                        <div className="relative z-10 p-1 space-y-3">
                          <div className="flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.2em] uppercase text-[#654B39]">
                            <span className="truncate">{activeEntry.issuer}</span>
                            <span className="shrink-0 tabular-nums">{resolvedActive.plateDate}</span>
                          </div>
                          <p className="font-serif text-lg sm:text-xl leading-snug font-medium text-[#211814] line-clamp-2">
                            {resolvedActive.plateTitle}
                          </p>
                          {/* Crisp Monospace Verification Date Stamp Line */}
                          <div className="pt-2.5 border-t border-dashed border-[#8A6D4B]/35 flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.16em] uppercase text-[#654B39] tabular-nums">
                            <span className="truncate">
                              BUKTI RESMI · {activeEntry.code} · {resolvedActive.plateDate}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#211814] font-medium shrink-0">
                              <FileText className="size-3" aria-hidden="true" />
                              <span>Buka PDF</span>
                            </span>
                          </div>
                        </div>

                        {/* Hover Zoom Overlay */}
                        <div className="pointer-events-none absolute inset-0 z-20 bg-[#211814]/84 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E5D0AE] text-[#241914] font-mono text-[10px] tracking-[0.18em] uppercase font-medium">
                            <FileText className="size-3.5" aria-hidden="true" />
                            <span>
                              {resolvedActive.url
                                ? 'Buka Dokumen Penuh'
                                : 'Buka Tautan Resmi'}
                            </span>
                          </span>
                        </div>
                      </button>
                      );
                    })()}

                    <div className="space-y-4 pt-3 border-t border-champagne/15 text-sm md:text-base text-ivory/82 prose-editorial">
                      <p>{activeEntry.summary}</p>
                      <p>{activeEntry.details}</p>
                    </div>

                    {activeEntry.metadataNotes && activeEntry.metadataNotes.length > 0 && (
                      <dl className="pt-4 border-t border-champagne/15 grid grid-cols-1 gap-3 text-xs sm:text-sm">
                        {activeEntry.metadataNotes.map((meta) => (
                          <div key={meta.label} className="space-y-0.5">
                            <dt className="font-mono text-[10px] tracking-[0.18em] uppercase text-champagne/80">
                              {meta.label}
                            </dt>
                            <dd className="text-ivory/85 leading-relaxed">{meta.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    {(() => {
                      const resolvedAction = resolveActiveDocument(activeEntry);
                      if (!resolvedAction.url && !activeEntry.externalUrl) return null;
                      return (
                      <div className="pt-4 border-t border-champagne/15 flex flex-wrap items-center gap-3">
                        {resolvedAction.url && (
                          <button
                            type="button"
                            data-cursor-label="Buka ↗"
                            onClick={() => openEntryPreview(activeEntry)}
                            className="btn-atelier-primary organic-shimmer inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-champagne text-obsidian font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-ivory transition-all cursor-pointer"
                          >
                            <FileText className="size-3.5 shrink-0" aria-hidden="true" />
                            <span>Buka Dokumen Penuh</span>
                          </button>
                        )}
                        {activeEntry.externalUrl ? (
                          <a
                            href={activeEntry.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-cursor="open"
                            className="btn-atelier-ghost group inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-champagne/35 text-champagne hover:border-champagne hover:text-ivory font-mono text-[11px] tracking-[0.16em] uppercase transition-all"
                          >
                            <span>{activeEntry.externalLabel ?? 'Baca di Jurnal'}</span>
                            <ExternalLink
                              className="size-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                              aria-hidden="true"
                            />
                          </a>
                        ) : (
                          resolvedAction.url && (
                            <a
                              href={resolvedAction.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-cursor="open"
                              className="btn-atelier-ghost group inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-champagne/35 text-champagne hover:border-champagne hover:text-ivory font-mono text-[11px] tracking-[0.16em] uppercase transition-all"
                            >
                              <span>Unduh / Buka PDF</span>
                              <ExternalLink
                                className="size-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                                aria-hidden="true"
                              />
                            </a>
                          )
                        )}
                      </div>
                      );
                    })()}
                  </motion.div>
                </AnimatePresence>
              </aside>
            </div>
          )}
        </div>
      </section>

      <CertificatePreviewModal
        entry={previewCertEntry}
        onClose={() => setPreviewCertEntry(null)}
      />

      <NextChapterStrip
        to="/contact"
        chapterCode="09 · CONTACT"
        label="Hubungi Aflan"
        subtitle="Kirim pesan langsung atau salin email untuk diskusi proyek."
        tone="light"
      />
    </div>
  );
};
