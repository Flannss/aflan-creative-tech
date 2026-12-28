import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ExternalLink, FileText, Layers, Maximize2, Users, X } from 'lucide-react';
import { satuRuangStudioProfile, type SatuRuangMember } from '@/data/projects';
import type { AchievementEntry } from '@/data/achievements';
import { CertificatePreviewModal } from '@/components/achievements/CertificatePreviewModal';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY } from '@/utils/motion';

interface SatuRuangStudioModuleProps {
  compact?: boolean;
}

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

const MemberPortraitAvatar: React.FC<{ member: SatuRuangMember }> = ({ member }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed || !member.photo) {
    return (
      <span
        aria-hidden="true"
        className={`size-12 sm:size-13 rounded-xl shrink-0 flex items-center justify-center font-serif italic text-base border ${
          member.isAflan
            ? 'bg-[#302119] border-[#E5D0AE]/45 text-[#E5D0AE]'
            : 'bg-[#241914] border-[#8A6D4B]/35 text-[#E5D0AE]'
        }`}
      >
        {member.initials}
      </span>
    );
  }

  return (
    <span
      className={`size-12 sm:size-13 rounded-xl overflow-hidden shrink-0 border bg-[#241914] block ${
        member.isAflan ? 'border-[#E5D0AE]/60' : 'border-[#8A6D4B]/30'
      }`}
    >
      <img
        src={member.photo}
        alt={`Potret ${member.name} — ${member.role}`}
        loading="lazy"
        decoding="async"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover object-top"
      />
    </span>
  );
};

/**
 * Shared Quiet-Luxury Studio Breakdown for Satu Ruang Creative.
 * Includes in-app Company Profile PDF modal, team banner with zoom lightbox,
 * 5-member portrait grid (with automatic warm-espresso monogram fallback),
 * 4-step workflow strip, and 3 verified highlight cards.
 */
export const SatuRuangStudioModule: React.FC<SatuRuangStudioModuleProps> = ({
  compact = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const [pdfOpen, setPdfOpen] = useState(false);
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
    <div className="surface-inset-well-light rounded-2xl p-4 sm:p-5 space-y-5">
      {/* Studio Identity Strip + Prominent Company Profile PDF Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#8A6D4B]/18">
        <div className="space-y-1.5 min-w-0">
          <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8A6D4B] font-medium">
            PROFIL STUDIO · {satuRuangStudioProfile.instagramHandle}
          </p>
          <p className="font-serif italic text-lg sm:text-xl text-[#241914] leading-snug">
            &ldquo;{satuRuangStudioProfile.tagline}&rdquo;
          </p>
          <p className="font-sans text-xs text-[#654B39]">
            {satuRuangStudioProfile.location}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {satuRuangStudioProfile.services.map((service) => (
              <span
                key={service}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF6F0] border border-[#8A6D4B]/24 font-mono text-[9.5px] tracking-[0.11em] uppercase text-[#302119]"
              >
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
            className="btn-atelier-primary inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-[#241914] text-[#E5D0AE] hover:bg-[#302119] hover:text-[#FAF6F0] font-mono text-[10px] tracking-[0.14em] uppercase font-medium transition-colors cursor-pointer"
          >
            <FileText className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Lihat Company Profile (PDF)</span>
          </button>

          <a
            href={satuRuangStudioProfile.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="open"
            className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full border border-[#8A6D4B]/30 bg-[#FAF6F0] font-mono text-[9.5px] tracking-[0.13em] uppercase text-[#654B39] hover:text-[#241914] hover:border-[#241914]/45 transition-colors"
          >
            <span>{satuRuangStudioProfile.instagramHandle}</span>
            <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Team Group Banner Photo with Click-to-Zoom Lightbox */}
      {!bannerFailed && (
        <figure className="rounded-xl overflow-hidden border border-[#8A6D4B]/24 bg-[#241914]">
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
          <figcaption className="px-3.5 py-2.5 bg-[#241914] text-[#EFE6D8]/85 font-mono text-[9.5px] tracking-[0.13em] uppercase border-t border-[#E5D0AE]/14 flex flex-wrap items-center justify-between gap-2">
            <span className="truncate">{satuRuangStudioProfile.teamBannerCaption}</span>
            <span className="text-[#E5D0AE] shrink-0">5 PERAN INTI</span>
          </figcaption>
        </figure>
      )}

      {/* 5-Member Team Portrait Grid (Aflan Highlighted as Developer) */}
      <div className="space-y-2.5">
        <p className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#654B39] font-medium">
          <Users className="size-3.5 text-[#8A6D4B]" aria-hidden="true" />
          <span>TIM INTI · 5 PERAN NYATA</span>
        </p>

        <div
          className={`grid grid-cols-1 ${
            compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'
          } gap-2.5`}
        >
          {satuRuangStudioProfile.team.map((member) => (
            <div
              key={member.name}
              className={`rounded-xl px-3 py-2.5 border flex items-center gap-3 min-w-0 ${
                member.isAflan
                  ? 'bg-[#241914] text-[#FAF6F0] border-[#C29868]/50'
                  : 'bg-[#FAF6F0] text-[#241914] border-[#8A6D4B]/22'
              }`}
            >
              <MemberPortraitAvatar member={member} />
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`font-mono text-[9px] tracking-[0.13em] uppercase ${
                      member.isAflan ? 'text-[#E5D0AE] font-medium' : 'text-[#8A6D4B]'
                    }`}
                  >
                    {member.role}
                  </span>
                  {member.isAflan && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#C29868]/22 border border-[#E5D0AE]/35 font-mono text-[8px] tracking-[0.12em] uppercase text-[#E5D0AE]">
                      Saya
                    </span>
                  )}
                </div>
                <p
                  className={`font-sans text-xs sm:text-[13px] font-medium leading-snug break-words ${
                    member.isAflan ? 'text-[#FAF6F0]' : 'text-[#241914]'
                  }`}
                >
                  {member.name}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Makna 3 Elemen Identitas Logo Micro-Strip */}
      <div className="space-y-2">
        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#654B39] font-medium">
          MAKNA 3 ELEMEN IDENTITAS LOGO
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {satuRuangStudioProfile.logoElements.map((item, idx) => (
            <div
              key={item.name}
              className="rounded-xl bg-[#FAF6F0] border border-[#8A6D4B]/20 px-3.5 py-2.5 space-y-0.5"
            >
              <span className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#8A6D4B] tabular-nums">
                0{idx + 1} · {item.name}
              </span>
              <p className="font-sans text-xs text-[#302119]/88 leading-relaxed">
                {item.meaning}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 4-Step Workflow Strip */}
      <div className="space-y-2.5">
        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#654B39] font-medium">
          ALUR KERJA 4 TAHAP
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {satuRuangStudioProfile.workflow.map((step, idx) => (
            <div
              key={step.code}
              className="relative rounded-xl bg-[#FAF6F0] border border-[#8A6D4B]/20 px-3 py-2.5"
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
              <p className="font-sans text-xs font-medium text-[#241914] mt-1 leading-snug">
                {step.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Work Highlights */}
      <div className="space-y-2.5">
        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#654B39] font-medium">
          SOROTAN KARYA TERVERIFIKASI
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {satuRuangStudioProfile.highlights.map((work) => (
            <div
              key={work.id}
              className="rounded-xl bg-[#FAF6F0] border border-[#8A6D4B]/22 p-3.5 flex flex-col justify-between gap-3 min-w-0"
            >
              <div className="space-y-1.5 min-w-0">
                <span className="inline-block font-mono text-[9px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-full bg-[#EFE6D8] border border-[#8A6D4B]/24 text-[#654B39]">
                  {work.badge}
                </span>
                <h4 className="font-serif text-base font-medium text-[#241914] leading-snug">
                  {work.title}
                </h4>
                <p className="font-sans text-xs leading-relaxed text-[#302119]/85">
                  {work.description}
                </p>
                {work.disclaimer && (
                  <p className="font-mono text-[9.5px] tracking-[0.06em] text-[#654B39] pt-0.5">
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
                  className="inline-flex items-center gap-1.5 min-h-[38px] font-mono text-[10px] tracking-[0.12em] uppercase text-[#654B39] hover:text-[#241914] border-t border-[#8A6D4B]/16 pt-2 transition-colors min-w-0"
                >
                  <span className="truncate break-words">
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

      {/* Team Banner Lightbox Modal (`scale: 0.95`, Esc close, resumeScroll) */}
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
                className="fixed inset-0 z-[98] flex items-center justify-center p-3 sm:p-6 md:p-10 bg-[#1B1310]/[0.90] overflow-hidden overscroll-none"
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
                  <div className="glass-inner-rim border-x-0 border-t-0 shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-[#E5D0AE]/18">
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE] truncate">
                        SATU RUANG CREATIVE · TIM INTI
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
                      className="hit-expand-44 shrink-0 size-10 sm:size-11 rounded-full border border-[#E5D0AE]/28 bg-[#302119]/80 flex items-center justify-center text-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] transition-colors cursor-pointer"
                    >
                      <X className="size-4" aria-hidden="true" />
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
                      className="max-w-full max-h-[68dvh] w-auto h-auto object-contain rounded-lg"
                    />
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
