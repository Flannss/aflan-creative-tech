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
import { FlutedGlassBackdrop } from '@/components/motion/FlutedGlassBackdrop';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { EASE_LUXURY } from '@/utils/motion';

const COMPACT_ACHIEVEMENT_LABELS: Record<'Semua' | AchievementCategory, string> = {
  Semua: 'Semua',
  Sertifikasi: 'Sertifikasi',
  'Publikasi Ilmiah': 'Publikasi',
  'Pengalaman Profesional': 'Profesional',
  Organisasi: 'Organisasi',
  Akademik: 'Akademik',
};

export const AchievementsPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | AchievementCategory>(
    'Semua',
  );
  const [activeId, setActiveId] = useState<string>(achievementsData[0]?.id ?? '');
  const [previewCertEntry, setPreviewCertEntry] = useState<AchievementEntry | null>(null);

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
      <section className="relative bg-obsidian text-ivory pt-28 sm:pt-32 md:pt-36 pb-12 sm:pb-14 md:pb-16 px-5 sm:px-7 md:px-10 lg:px-12 border-b border-champagne/16 overflow-hidden">
        <FlutedGlassBackdrop withLightRays={false} />
        <div className="relative z-10 max-w-[1440px] mx-auto">
          <Reveal variant="up">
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

            <Reveal variant="up" delay={0.14} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-ivory/80 leading-[1.7]">
                Cisco CCNA, artikel jurnal JPMBA (Garuda), serta riwayat magang dan kuliah. Klik salah satu kartu untuk buka PDF aslinya.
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

      <section
        aria-labelledby="achievements-list-heading"
        className="bg-offwhite text-espresso py-12 sm:py-16 md:py-20 px-5 sm:px-7 md:px-10 lg:px-12"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 lg:flex lg:flex-col gap-3.5 md:gap-4">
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
                <div
                  key={entry.id}
                  className={`rounded-2xl transition-colors duration-300 ${
                    isOrphanOnTablet ? 'md:col-span-2' : ''
                  } ${
                    isHighlightGlass
                      ? isSelected
                        ? 'bg-[#2A1F1A] border border-[#DFC8A6]/32 text-ivory shadow-[0_14px_30px_rgba(12,8,6,0.22)]'
                        : 'bg-[#FAF7F1] border border-[#8A6D4B]/26 text-espresso shadow-[0_6px_18px_rgba(33,24,20,0.06)]'
                      : `border ${
                          isSelected
                            ? 'bg-obsidian text-ivory border-brass/35'
                            : 'bg-offwhite/70 hover:bg-offwhite text-espresso border-espresso/12'
                        }`
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveId(entry.id)}
                    aria-expanded={isSelected}
                    className="relative z-10 w-full min-h-[44px] text-left py-6 px-4 sm:px-6 active:scale-[0.99] transition-transform duration-300 cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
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
                  </button>

                  {isSelected && (
                    <div className="relative z-10 md:hidden px-4 sm:px-6 pb-6 pt-4 border-t border-champagne/20 space-y-3 text-sm text-ivory/85 leading-relaxed">
                      <span className="inline-block rounded-full text-[10px] font-mono uppercase tracking-[0.15em] whitespace-nowrap px-3 py-0.5 border border-champagne/35 text-champagne">
                        {entry.status}
                      </span>
                      <p>{entry.summary}</p>
                      <p className="text-champagne/90">{entry.details}</p>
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
                      {(entry.certificateUrl || entry.externalUrl) && (
                        <div className="pt-2 flex flex-wrap items-center gap-3">
                          {entry.certificateUrl && (
                            <button
                              type="button"
                              data-cursor="zoom"
                              onClick={() => setPreviewCertEntry(entry)}
                              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-champagne text-obsidian font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-ivory active:scale-[0.97] transition-all cursor-pointer"
                            >
                              <FileText className="size-3.5 shrink-0" aria-hidden="true" />
                              <span>
                                {entry.category === 'Publikasi Ilmiah'
                                  ? 'Pratinjau PDF'
                                  : 'Lihat Sertifikat'}
                              </span>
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
                            entry.certificateUrl && (
                              <a
                                href={entry.certificateUrl}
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
                  )}
                </div>
              );
            })}
          </div>

          {activeEntry && (
            <aside className="hidden md:block lg:col-span-5 lg:sticky lg:top-24 bg-[#2A1F1A] border border-[#DFC8A6]/22 shadow-[0_22px_54px_rgba(12,8,6,0.3)] rounded-2xl text-ivory p-7 sm:p-9">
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
                  <div className="flex items-center justify-between pb-5 border-b border-champagne/15">
                    <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap text-champagne">
                      DOSSIER CATATAN · {activeEntry.code}
                    </span>
                    <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap text-taupe">
                      {activeEntry.dateLabel}
                    </span>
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

                  {/* Styled Visual Document Miniature Preview Plate */}
                  {(activeEntry.certificateUrl || activeEntry.externalUrl) && (
                    <button
                      type="button"
                      data-cursor={activeEntry.certificateUrl ? 'zoom' : 'open'}
                      onClick={() => {
                        if (activeEntry.certificateUrl) {
                          setPreviewCertEntry(activeEntry);
                        } else if (activeEntry.externalUrl) {
                          window.open(activeEntry.externalUrl, '_blank', 'noopener,noreferrer');
                        }
                      }}
                      className="group relative w-full text-left rounded-xl bg-linear-to-br from-[#F6F1E9] to-[#EAE0D0] text-[#211814] border border-[#DFC8A6]/45 p-5 overflow-hidden shadow-[0_14px_34px_rgba(8,5,3,0.34)] cursor-pointer transition-transform duration-300 hover:scale-[1.01]"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-2 rounded-lg border border-[#8A6D4B]/30"
                      />
                      <div className="relative z-10 space-y-2.5">
                        <div className="flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.2em] uppercase text-[#654B39]">
                          <span className="truncate">{activeEntry.issuer}</span>
                          <span className="shrink-0 tabular-nums">{activeEntry.dateLabel}</span>
                        </div>
                        <p className="font-serif text-lg leading-snug font-medium text-[#211814] line-clamp-2">
                          {activeEntry.title}
                        </p>
                        <div className="pt-2 border-t border-[#8A6D4B]/25 flex items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#8A6D4B]">
                          <span className="truncate">
                            {activeEntry.metadataNotes?.[0]?.value ?? activeEntry.category}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#211814] font-medium shrink-0">
                            <FileText className="size-3" aria-hidden="true" />
                            <span>Buka PDF</span>
                          </span>
                        </div>
                      </div>

                      {/* Hover Zoom Overlay */}
                      <div className="pointer-events-none absolute inset-0 z-20 bg-[#211814]/82 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#DFC8A6] text-[#211814] font-mono text-[10px] tracking-[0.18em] uppercase font-medium">
                          <FileText className="size-3.5" aria-hidden="true" />
                          <span>
                            {activeEntry.certificateUrl
                              ? 'Buka Dokumen PDF'
                              : 'Buka Tautan Resmi'}
                          </span>
                        </span>
                      </div>
                    </button>
                  )}

                  <div className="space-y-4 pt-3 border-t border-champagne/15 text-sm md:text-base leading-relaxed text-ivory/80 max-w-prose">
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

                  {(activeEntry.certificateUrl || activeEntry.externalUrl) && (
                    <div className="pt-4 border-t border-champagne/15 flex flex-wrap items-center gap-3">
                      {activeEntry.certificateUrl && (
                        <button
                          type="button"
                          data-cursor="zoom"
                          onClick={() => setPreviewCertEntry(activeEntry)}
                          className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-champagne text-obsidian font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-ivory active:scale-[0.985] transition-all cursor-pointer"
                        >
                          <FileText className="size-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {activeEntry.category === 'Publikasi Ilmiah'
                              ? 'Pratinjau PDF'
                              : 'Lihat Sertifikat'}
                          </span>
                        </button>
                      )}
                      {activeEntry.externalUrl ? (
                        <a
                          href={activeEntry.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="open"
                          className="group inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-champagne/35 text-champagne hover:border-champagne hover:text-ivory active:scale-[0.985] font-mono text-[11px] tracking-[0.16em] uppercase transition-all"
                        >
                          <span>{activeEntry.externalLabel ?? 'Baca di Jurnal'}</span>
                          <ExternalLink
                            className="size-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                            aria-hidden="true"
                          />
                        </a>
                      ) : (
                        activeEntry.certificateUrl && (
                          <a
                            href={activeEntry.certificateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-cursor="open"
                            className="group inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-champagne/35 text-champagne hover:border-champagne hover:text-ivory active:scale-[0.985] font-mono text-[11px] tracking-[0.16em] uppercase transition-all"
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
                </motion.div>
              </AnimatePresence>
            </aside>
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
