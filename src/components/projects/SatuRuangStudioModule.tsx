import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ExternalLink, FileText, Image as ImageIcon, Layers, Maximize2, Users, X } from 'lucide-react';
import { satuRuangStudioProfile, type SatuRuangMember } from '@/data/projects';
import type { AchievementEntry } from '@/data/achievements';
import { CertificatePreviewModal } from '@/components/achievements/CertificatePreviewModal';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY } from '@/utils/motion';

interface SatuRuangStudioModuleProps {
  compact?: boolean;
}

const ROLE_SHORT_CODES: Record<string, string> = {
  'Project Manager': 'PM',
  'Business Analyst': 'BA',
  'Account Manager': 'AM',
  Developer: 'DEV',
};

const COMPANY_PROFILE_MODAL_ENTRY: AchievementEntry = {
  id: 'satu-ruang-company-profile',
  code: 'STUDIO · PDF',
  category: 'Pengalaman Profesional',
  title: 'Company Profile — Satu Ruang Creative',
  issuer: 'Satu Ruang Creative · Purwokerto',
  dateLabel: '2026',
  status: 'Kredensial Terverifikasi',
  summary:
    'Dokumen profil studio kreatif mahasiswa Universitas Amikom Purwokerto mencakup layanan Web & UI/UX Design, Graphic Design & Visual Branding, struktur tim 5 peran, dan contoh karya.',
  details:
    'Tersedia untuk pratinjau langsung di browser atau diunduh sebagai berkas PDF.',
  certificateUrl: satuRuangStudioProfile.companyProfilePdfUrl,
  certificateFileName: satuRuangStudioProfile.companyProfileFileName,
};

const MemberArchedPortrait: React.FC<{ member: SatuRuangMember }> = ({ member }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed || !member.photo) {
    return (
      <div
        aria-hidden="true"
        className={`aspect-[3/4] w-full rounded-t-[110px] rounded-b-xl border flex items-center justify-center font-serif italic text-3xl ${
          member.isAflan
            ? 'bg-[#241914] border-[#C29868]/65 text-[#E5D0AE]'
            : 'bg-[#302119] border-[#8A6D4B]/30 text-[#E5D0AE]/85'
        }`}
      >
        {member.initials}
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[3/4] w-full rounded-t-[110px] rounded-b-xl overflow-hidden border bg-[#241914] transition-colors duration-300 ${
        member.isAflan
          ? 'border-[#C29868]/75 group-hover/member:border-[#241914]'
          : 'border-[#8A6D4B]/28 group-hover/member:border-[#8A6D4B]/70'
      }`}
    >
      <img
        src={member.photo}
        alt={`Potret ${member.name} — ${member.role}`}
        loading="lazy"
        decoding="async"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover/member:scale-[1.04] motion-reduce:transform-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-[#1B120E]/45 to-transparent"
      />
    </div>
  );
};

/**
 * Velune-Inspired 5-Panel Portrait Strip (`01–05`) & Editorial Studio Dossier
 * for Satu Ruang Creative (used in `/journey` and `/projects/satu-ruang-creative`).
 * Trims nested card-in-card borders in favor of crisp 1px hairline divisions.
 */
export const SatuRuangStudioModule: React.FC<SatuRuangStudioModuleProps> = ({
  compact = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const [pdfOpen, setPdfOpen] = useState(false);
  const [bannerOpen, setBannerOpen] = useState(!compact);
  const [bannerZoomOpen, setBannerZoomOpen] = useState(false);
  const [bannerFailed, setBannerFailed] = useState(false);
  const closeZoomRef = useRef<HTMLButtonElement | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!bannerZoomOpen) return;

    prevFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    pauseScroll();

    const rafId = window.requestAnimationFrame(() => {
      closeZoomRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setBannerZoomOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      resumeScroll();
      window.removeEventListener('keydown', onKeyDown);
      if (prevFocusRef.current?.isConnected) {
        prevFocusRef.current.focus();
      }
    };
  }, [bannerZoomOpen, pauseScroll, resumeScroll]);

  return (
    <div className="border-t border-[#8A6D4B]/22 pt-5 space-y-6">
      {/* Studio Identity Header + Prominent Company Profile PDF Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#8A6D4B]/18">
        <div className="space-y-1.5 min-w-0">
          <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8A6D4B] font-medium">
            PROFIL STUDIO · {satuRuangStudioProfile.instagramHandle}
          </p>
          <p className="font-serif italic text-xl sm:text-2xl text-[#241914] leading-snug">
            &ldquo;{satuRuangStudioProfile.tagline}&rdquo;
          </p>
          <p className="font-sans text-xs text-[#654B39]">
            {satuRuangStudioProfile.location}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#302119]">
            {satuRuangStudioProfile.services.map((service) => (
              <span key={service} className="inline-flex items-center gap-1.5">
                <Layers className="size-3 text-[#8A6D4B] shrink-0" aria-hidden="true" />
                <span>{service}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-col items-stretch sm:items-end gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setPdfOpen(true)}
            data-cursor-label="Buka PDF"
            data-magnetic="true"
            className="btn-atelier-primary inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-[#241914] text-[#E5D0AE] hover:bg-[#302119] hover:text-[#FAF6F0] font-mono text-[10px] tracking-[0.14em] uppercase font-medium transition-colors cursor-pointer"
          >
            <FileText className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Lihat Company Profile (PDF)</span>
          </button>

          <div className="flex items-center gap-2">
            {!bannerFailed && (
              <button
                type="button"
                onClick={() => setBannerOpen((prev) => !prev)}
                aria-expanded={bannerOpen}
                className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full border border-[#8A6D4B]/30 bg-[#FAF6F0] font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#654B39] hover:text-[#241914] hover:border-[#241914]/45 transition-colors cursor-pointer"
              >
                <ImageIcon className="size-3 shrink-0" aria-hidden="true" />
                <span>{bannerOpen ? 'Sembunyikan Foto Tim' : 'Foto Tim Bersama'}</span>
              </button>
            )}
            <a
              href={satuRuangStudioProfile.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="open"
              className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full border border-[#8A6D4B]/30 bg-[#FAF6F0] font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#654B39] hover:text-[#241914] hover:border-[#241914]/45 transition-colors"
            >
              <span>IG</span>
              <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Velune-Inspired 5-Panel Arched Portrait Strip (`01–05`, Sibling Focus Hover on Desktop) */}
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#654B39] font-medium">
            <Users className="size-3.5 text-[#8A6D4B]" aria-hidden="true" />
            <span>TIM INTI · 5 PERAN NYATA (01–05)</span>
          </p>
          <span className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#8A6D4B]">
            KOLABORASI PURWOKERTO
          </span>
        </div>

        <div className="group/strip grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 items-start">
          {satuRuangStudioProfile.team.map((member, idx) => {
            const roleShort = ROLE_SHORT_CODES[member.role] ?? 'TIM';
            const isLastOddMobile = idx === satuRuangStudioProfile.team.length - 1;
            return (
              <article
                key={member.name}
                className={`group/member flex flex-col gap-2.5 min-w-0 transition-opacity duration-300 md:group-hover/strip:opacity-75 md:hover:!opacity-100 ${
                  isLastOddMobile ? 'col-span-2 max-w-[200px] mx-auto sm:col-span-1 sm:max-w-none sm:mx-0' : ''
                }`}
              >
                {/* Crisp Top Hairline Index Bar (`01` · `PM`) */}
                <div
                  className={`flex items-center justify-between gap-2 pb-1.5 border-b font-mono text-[9.5px] tracking-[0.15em] uppercase tabular-nums ${
                    member.isAflan
                      ? 'border-[#241914]/55 text-[#241914] font-medium'
                      : 'border-[#8A6D4B]/22 text-[#8A6D4B]'
                  }`}
                >
                  <span>{String(idx + 1).padStart(2, '0')}</span>
                  <span>{member.isAflan ? `${roleShort} · SAYA` : roleShort}</span>
                </div>

                {/* Tall 3:4 Arched Portrait Frame */}
                <MemberArchedPortrait member={member} />

                {/* Calm Editorial Name & Role Typography */}
                <div className="space-y-0.5 min-w-0 pt-0.5">
                  <h4
                    className={`font-serif text-[15px] sm:text-base leading-snug break-words ${
                      member.isAflan ? 'font-semibold text-[#241914]' : 'font-medium text-[#241914]'
                    }`}
                  >
                    {member.name}
                  </h4>
                  <p className="font-mono text-[9px] tracking-[0.13em] uppercase text-[#654B39]">
                    {member.role}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Toggleable Team Group Banner Photo with Lightbox */}
      <AnimatePresence initial={false}>
        {bannerOpen && !bannerFailed && (
          <motion.figure
            key="satu-ruang-group-banner"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: EASE_LUXURY }}
            className="overflow-hidden rounded-xl border border-[#8A6D4B]/24 bg-[#241914]"
          >
            <button
              type="button"
              onClick={() => setBannerZoomOpen(true)}
              data-cursor="ZOOM"
              aria-label="Perbesar foto tim Satu Ruang Creative"
              className="group relative block w-full text-left cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#654B39]"
            >
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#241914]">
                <SmoothImage
                  src={satuRuangStudioProfile.teamBannerImage}
                  alt={satuRuangStudioProfile.teamBannerCaption}
                  loading="lazy"
                  decoding="async"
                  onError={() => setBannerFailed(true)}
                  className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02] motion-reduce:transform-none"
                />
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#241914]/86 border border-[#E5D0AE]/32 font-mono text-[9px] tracking-[0.14em] uppercase text-[#E5D0AE]"
              >
                <Maximize2 className="size-3" />
                <span>Perbesar</span>
              </span>
            </button>
            <figcaption className="px-3.5 py-2.5 bg-[#1B120E] text-[#EFE6D8]/85 font-mono text-[9.5px] tracking-[0.13em] uppercase border-t border-[#E5D0AE]/14 flex flex-wrap items-center justify-between gap-2">
              <span className="truncate">{satuRuangStudioProfile.teamBannerCaption}</span>
              <span className="text-[#E5D0AE] shrink-0">5 PERAN INTI</span>
            </figcaption>
          </motion.figure>
        )}
      </AnimatePresence>

      {/* Makna 3 Elemen Logo + 4-Step Workflow (Hairline Structured, Zero Card Soup) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 border-t border-[#8A6D4B]/18">
        <div className="lg:col-span-5 space-y-2.5">
          <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#654B39] font-medium">
            MAKNA 3 ELEMEN IDENTITAS LOGO
          </p>
          <div className="divide-y divide-[#8A6D4B]/16 border-y border-[#8A6D4B]/16">
            {satuRuangStudioProfile.logoElements.map((item, idx) => (
              <div key={item.name} className="py-2.5 flex items-baseline gap-3">
                <span className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#8A6D4B] tabular-nums shrink-0">
                  0{idx + 1} · {item.name}
                </span>
                <p className="font-sans text-xs text-[#302119]/88 leading-relaxed">
                  {item.meaning}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-2.5">
          <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#654B39] font-medium">
            ALUR KERJA 4 TAHAP
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            {satuRuangStudioProfile.workflow.map((step, idx) => (
              <div
                key={step.code}
                className="border-t border-[#8A6D4B]/28 pt-2.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-1 font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#8A6D4B] tabular-nums">
                  <span>
                    {step.code} · {step.shortLabel}
                  </span>
                  {idx < satuRuangStudioProfile.workflow.length - 1 && (
                    <ArrowRight
                      className="hidden sm:block size-3 text-[#C29868]"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <p className="font-sans text-xs font-medium text-[#241914] leading-snug">
                  {step.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Verified Work Highlights (Hairline Columns) */}
      <div className="space-y-3 pt-4 border-t border-[#8A6D4B]/18">
        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#654B39] font-medium">
          SOROTAN KARYA TERVERIFIKASI
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:divide-x md:divide-[#8A6D4B]/18">
          {satuRuangStudioProfile.highlights.map((work, wIdx) => (
            <div
              key={work.id}
              className={`${wIdx > 0 ? 'md:pl-5' : ''} flex flex-col justify-between gap-2.5 min-w-0`}
            >
              <div className="space-y-1.5 min-w-0">
                <span
                  className={`font-mono text-[10px] tracking-[0.14em] uppercase ${
                    work.disclaimer ? 'text-[var(--semantic-wip-ink)] font-medium' : 'text-[#8A6D4B]'
                  }`}
                >
                  {work.badge}
                </span>
                <h4 className="font-serif text-base sm:text-lg font-medium text-[#241914] leading-snug">
                  {work.title}
                </h4>
                <p className="font-sans text-xs leading-relaxed text-[#302119]/85">
                  {work.description}
                </p>
                {work.disclaimer && (
                  <p className="font-mono text-[10px] tracking-[0.06em] text-[var(--semantic-wip-ink)] pt-0.5">
                    Catatan: {work.disclaimer}
                  </p>
                )}
              </div>

              {work.externalUrl && (
                <a
                  href={work.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="open"
                  className="inline-flex items-center gap-1.5 min-h-[36px] font-mono text-[10px] tracking-[0.12em] uppercase text-[#654B39] hover:text-[#241914] transition-colors min-w-0"
                >
                  <span className="truncate break-words border-b border-[#8A6D4B]/40 pb-0.5">
                    {work.externalLabel ?? 'Buka Prototipe'}
                  </span>
                  <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Company Profile PDF Preview Modal */}
      <CertificatePreviewModal
        entry={pdfOpen ? COMPANY_PROFILE_MODAL_ENTRY : null}
        onClose={() => setPdfOpen(false)}
      />

      {/* Team Banner Arden-Style Corner-Metadata Lightbox (`scale: 0.95`, Esc close, resumeScroll) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {bannerZoomOpen && (
              <motion.div
                key="satu-ruang-banner-lightbox"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0.12 : 0.2, ease: EASE_LUXURY }}
                onClick={() => setBannerZoomOpen(false)}
                className="fixed inset-0 z-[98] flex items-center justify-center p-3 sm:p-6 md:p-10 bg-[#1B1310]/[0.92] overflow-hidden overscroll-none"
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label={satuRuangStudioProfile.teamBannerCaption}
                  style={{ transformOrigin: 'center center' }}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 10, scale: 0.95 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 6, scale: 0.95 }
                  }
                  transition={{ duration: prefersReducedMotion ? 0.12 : 0.2, ease: EASE_LUXURY }}
                  data-cursor-tone="dark"
                  onClick={(e) => e.stopPropagation()}
                  className="glass-atelier-sheet w-full max-w-5xl max-h-[88dvh] rounded-2xl text-[#FAF6F0] overflow-hidden flex flex-col"
                >
                  <div className="bg-[#1B120E] shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-[#E5D0AE]/18">
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE] truncate">
                        SATU RUANG CREATIVE · 5 PERAN INTI
                      </p>
                      <h3 className="font-serif text-base sm:text-xl font-light text-[#FAF6F0] truncate">
                        {satuRuangStudioProfile.teamBannerCaption}
                      </h3>
                    </div>

                    <button
                      ref={closeZoomRef}
                      type="button"
                      onClick={() => setBannerZoomOpen(false)}
                      aria-label="Tutup pratinjau foto tim"
                      className="hit-expand-44 shrink-0 min-h-[36px] px-3 rounded-full border border-[#E5D0AE]/30 bg-[#302119]/80 inline-flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] transition-colors cursor-pointer"
                    >
                      <span className="hidden sm:inline">Tutup</span>
                      <X className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div
                    data-lenis-prevent
                    className="flex-1 min-h-0 overflow-auto p-4 sm:p-6 flex items-center justify-center bg-[#1B120E]"
                  >
                    <SmoothImage
                      src={satuRuangStudioProfile.teamBannerImage}
                      alt={satuRuangStudioProfile.teamBannerCaption}
                      decoding="async"
                      className="max-w-full max-h-[66dvh] w-auto h-auto object-contain rounded-lg"
                    />
                  </div>

                  <div className="bg-[#1B120E] shrink-0 px-4 sm:px-6 py-3 border-t border-[#E5D0AE]/16 flex flex-wrap items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.15em] uppercase text-[#C4AB90]">
                    <span className="truncate">{satuRuangStudioProfile.location}</span>
                    <span className="text-[#E5D0AE]">ESC TUTUP</span>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
};
