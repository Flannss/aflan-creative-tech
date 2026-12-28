import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  FileText,
  Loader2,
  Printer,
  X,
} from 'lucide-react';
import { buildCvPlainSummary, cvData } from '@/data/cv';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { useToast } from '@/hooks/useToast';
import { copyTextSafely } from '@/utils/clipboard';
import { EASE_LUXURY } from '@/utils/motion';

interface CvModalProps {
  open: boolean;
  onClose: () => void;
}

type CvViewMode = 'editorial' | 'ats';
type DownloadPhase = 'idle' | 'loading' | 'success';

const EDITORIAL_SERIF: React.CSSProperties = {
  fontFamily: '"Playfair Display", "Cormorant Garamond", Georgia, serif',
};

const KEY_METRIC_REGEX =
  /(1\.950 komponen|769 lolos standar produksi \(39,4%\)|1\.181 catatan perbaikan|tim 5 peran|alur 4 tahap)/g;

function renderHighlightedBullet(text: string): React.ReactNode {
  const parts = text.split(KEY_METRIC_REGEX);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <strong key={`${part}-${idx}`} className="font-semibold text-[#241914]">
        {part}
      </strong>
    ) : (
      <React.Fragment key={`t-${idx}`}>{part}</React.Fragment>
    ),
  );
}

/**
 * Breathable Executive Editorial CV Modal + Clean ATS Switcher:
 * - Mode `Editorial`: Full-width Roasted Chocolate Top Masthead (`#241914`) with portrait + contact
 *   ledger, freeing the entire Porcelain Ivory (`#FAF6F0`) body into a roomy 64/36 split.
 * - Mode `Ringkas ATS`: Single-column high-contrast ivory sheet for effortless scanning & B&W printing.
 */
export const CvModal: React.FC<CvModalProps> = ({ open, onClose }) => {
  const prefersReducedMotion = useReducedMotion();
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const { showToast } = useToast();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const [viewMode, setViewMode] = useState<CvViewMode>('editorial');
  const [downloadPhase, setDownloadPhase] = useState<DownloadPhase>('idle');
  const [copiedSummary, setCopiedSummary] = useState(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    pauseScroll();

    const rafId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    const handleAfterPrint = () => {
      document.body.removeAttribute('data-printing-cv');
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.cancelAnimationFrame(rafId);
      clearTimers();
      document.body.removeAttribute('data-printing-cv');
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('afterprint', handleAfterPrint);
      resumeScroll();
      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [onClose, open, pauseScroll, resumeScroll]);

  const handleDownloadClick = () => {
    if (downloadPhase === 'loading') return;
    setDownloadPhase('loading');
    const t1 = window.setTimeout(() => {
      setDownloadPhase('success');
      showToast('CV PDF Diunduh', cvData.pdfFilename);
      const t2 = window.setTimeout(() => setDownloadPhase('idle'), 2400);
      timersRef.current.push(t2);
    }, 320);
    timersRef.current.push(t1);
  };

  const handlePrintA4 = () => {
    document.body.setAttribute('data-printing-cv', 'true');
    const clearPrintAttr = () => {
      document.body.removeAttribute('data-printing-cv');
    };
    window.addEventListener('focus', clearPrintAttr, { once: true });
    window.print();
    const cleanupTimer = window.setTimeout(clearPrintAttr, 1500);
    timersRef.current.push(cleanupTimer);
  };

  const handleCopySummary = async () => {
    const ok = await copyTextSafely(buildCvPlainSummary());
    if (ok) {
      setCopiedSummary(true);
      showToast('Ringkasan CV Tersalin', 'Profil & kontak siap ditempel.');
      const t = window.setTimeout(() => setCopiedSummary(false), 2000);
      timersRef.current.push(t);
    } else {
      showToast('Salin Manual', cvData.identity.email);
    }
  };

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="aflan-cv-modal-backdrop"
          data-cv-print-root="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.2, ease: EASE_LUXURY }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-center justify-center p-2 sm:p-5 md:p-7 bg-[#1B120E]/[0.88]"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="aflan-cv-modal-title"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.95 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 6, scale: 0.96 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.12 : 0.22,
              ease: EASE_LUXURY,
            }}
            style={{ transformOrigin: 'center top' }}
            data-cursor-tone="dark"
            onClick={(e) => e.stopPropagation()}
            className="glass-atelier-sheet cv-modal-shell w-full max-w-[960px] max-h-[88dvh] rounded-2xl text-ivory overflow-hidden flex flex-col"
          >
            {/* Sticky Modal Action Bar (Hidden in @media print) */}
            <div className="cv-modal-chrome glass-inner-rim border-x-0 border-t-0 px-3.5 sm:px-6 py-3 border-b border-champagne/18 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="size-4 text-champagne shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-mono text-[9px] tracking-[0.18em] uppercase text-champagne/85">
                      CURRICULUM VITAE · A4
                    </p>
                    <h2
                      id="aflan-cv-modal-title"
                      className="font-serif text-base sm:text-lg text-ivory truncate"
                    >
                      {cvData.identity.fullName}
                    </h2>
                  </div>
                </div>

                {/* 2-Mode Switcher: Editorial vs Ringkas ATS */}
                <div
                  role="group"
                  aria-label="Mode tampilan CV"
                  className="inline-flex items-center gap-0.5 rounded-full bg-[#1B120E]/90 border border-champagne/20 p-0.5 shrink-0"
                >
                  {(
                    [
                      { id: 'editorial', label: 'Editorial' },
                      { id: 'ats', label: 'Ringkas ATS' },
                    ] as const
                  ).map((mode) => {
                    const active = viewMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setViewMode(mode.id)}
                        aria-pressed={active}
                        className={`relative isolate min-h-[34px] px-3 py-1 rounded-full font-mono text-[9.5px] tracking-[0.13em] uppercase transition-colors cursor-pointer ${
                          active
                            ? 'text-[#241914] font-medium'
                            : 'text-champagne/75 hover:text-ivory'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="cv-mode-pill"
                            transition={{ type: 'spring', stiffness: 340, damping: 34, mass: 0.8 }}
                            className="absolute inset-0 z-0 rounded-full bg-champagne"
                          />
                        )}
                        <span className="relative z-10 whitespace-nowrap">{mode.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3 Real Functional Actions + Close */}
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={cvData.pdfPath}
                  download={cvData.pdfFilename}
                  onClick={handleDownloadClick}
                  data-cursor-label="Buka ↗"
                  className="btn-atelier-primary inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-champagne text-[#241914] font-mono text-[10px] tracking-[0.14em] uppercase font-medium hover:bg-ivory transition-colors"
                >
                  {downloadPhase === 'loading' ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                      <span>Menyiapkan...</span>
                    </>
                  ) : downloadPhase === 'success' ? (
                    <>
                      <Check className="size-3.5 stroke-[2.4]" aria-hidden="true" />
                      <span>Terunduh</span>
                    </>
                  ) : (
                    <>
                      <Download className="size-3.5" aria-hidden="true" />
                      <span>Unduh PDF</span>
                    </>
                  )}
                </a>

                <button
                  type="button"
                  onClick={handlePrintA4}
                  data-cursor-label="Cetak"
                  className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full border border-champagne/30 bg-[#302119]/80 text-champagne font-mono text-[10px] tracking-[0.13em] uppercase hover:border-champagne hover:text-ivory transition-colors cursor-pointer"
                >
                  <Printer className="size-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Cetak / Simpan A4</span>
                  <span className="sm:hidden">Cetak</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  data-cursor-label="Salin"
                  className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full border border-champagne/28 bg-[#241914]/85 text-champagne font-mono text-[10px] tracking-[0.13em] uppercase hover:border-champagne hover:text-ivory transition-colors cursor-pointer"
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    {copiedSummary ? (
                      <motion.span
                        key="cv-copied"
                        initial={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, filter: 'blur(2px)', scale: 0.92 }
                        }
                        animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, filter: 'blur(2px)', scale: 0.92 }
                        }
                        transition={{ duration: 0.18, ease: EASE_LUXURY }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <svg
                          viewBox="0 0 16 16"
                          className="size-3.5 shrink-0"
                          fill="none"
                          aria-hidden="true"
                        >
                          <motion.path
                            d="M3.2 8.4 L6.5 11.6 L13 4.8"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={prefersReducedMotion ? false : { pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.22, ease: EASE_LUXURY }}
                          />
                        </svg>
                        <span>Tersalin</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key="cv-copy"
                        initial={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, filter: 'blur(2px)', scale: 0.92 }
                        }
                        animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, filter: 'blur(2px)', scale: 0.92 }
                        }
                        transition={{ duration: 0.18, ease: EASE_LUXURY }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <Copy className="size-3.5 shrink-0" aria-hidden="true" />
                        <span className="hidden md:inline">Salin Ringkasan</span>
                        <span className="md:hidden">Salin</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup pratinjau CV"
                  className="hit-expand-44 inline-flex items-center justify-center min-h-[40px] min-w-[40px] px-2.5 rounded-full border border-champagne/25 bg-[#1B120E]/80 text-champagne/90 hover:text-ivory hover:border-champagne transition-colors cursor-pointer"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Scrollable Live A4 Sheet Viewport */}
            <div
              data-lenis-prevent
              className="cv-print-scroll flex-1 overflow-y-auto overscroll-contain p-3 sm:p-6 md:p-8 bg-[#1E1410]"
            >
              {viewMode === 'editorial' ? (
                /* =============================================================
                   MODE 1: BREATHABLE EXECUTIVE EDITORIAL CV (TOP MASTHEAD + 64/36 SPLIT)
                ============================================================== */
                <article
                  id="cv-printable-sheet"
                  data-cursor-tone="light"
                  className="cv-a4-sheet mx-auto w-full max-w-[860px] rounded-md overflow-hidden bg-[#FAF6F0] text-[#241914] border border-[#DFD2C0] shadow-[0_24px_60px_rgba(12,7,5,0.52)] font-sans"
                >
                  {/* FULL-WIDTH ROASTED CHOCOLATE TOP MASTHEAD BAND */}
                  <header
                    data-cursor-tone="dark"
                    className="bg-[#241914] text-[#FAF6F0] px-6 py-6 sm:px-9 sm:py-7 border-b-2 border-[#C29868]/55"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                      <div className="w-[74px] h-[88px] rounded-xl overflow-hidden border border-[#E5D0AE]/65 bg-[#1B120E] shrink-0 shadow-[0_10px_22px_rgba(10,6,4,0.45)]">
                        <img
                          src={cvData.portraitPath}
                          alt={`Potret ${cvData.identity.fullName}`}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3
                            style={EDITORIAL_SERIF}
                            className="text-2xl sm:text-[2.05rem] font-semibold tracking-[-0.015em] leading-[1.08] text-[#FAF6F0]"
                          >
                            {cvData.identity.fullName}
                          </h3>
                          <span className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#E5D0AE]/80">
                            {cvData.identity.monogram} · CV
                          </span>
                        </div>

                        <p className="font-mono text-[11px] tracking-[0.15em] uppercase text-[#E5D0AE] font-medium">
                          {cvData.identity.roleLine}
                        </p>

                        <address className="not-italic pt-1.5 border-t border-[#E5D0AE]/16 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-[#EFE6D8]/88 leading-[1.5] break-words">
                          <span>{cvData.identity.location}</span>
                          <span aria-hidden="true" className="text-[#C29868]">·</span>
                          <a href={`mailto:${cvData.identity.email}`} className="hover:text-[#E5D0AE] break-all sm:break-normal">
                            {cvData.identity.email}
                          </a>
                          <span aria-hidden="true" className="text-[#C29868]">·</span>
                          <a href={`tel:${cvData.identity.phone}`} className="hover:text-[#E5D0AE] tabular-nums">
                            {cvData.identity.phoneDisplay}
                          </a>
                          <span aria-hidden="true" className="text-[#C29868]">·</span>
                          <a
                            href={cvData.identity.portfolioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-[#E5D0AE]"
                          >
                            {cvData.identity.portfolioLabel}
                          </a>
                          <span aria-hidden="true" className="text-[#C29868]">·</span>
                          <a
                            href={cvData.identity.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-[#E5D0AE]"
                          >
                            {cvData.identity.githubLabel}
                          </a>
                          <span aria-hidden="true" className="text-[#C29868]">·</span>
                          <a
                            href={cvData.identity.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-[#E5D0AE]"
                          >
                            LinkedIn
                          </a>
                        </address>
                      </div>
                    </div>
                  </header>

                  {/* SPACIOUS LOWER 64 / 36 TWO-COLUMN BODY ON PORCELAIN IVORY */}
                  <div className="p-6 sm:p-9 grid grid-cols-1 md:grid-cols-[minmax(0,64%)_minmax(0,36%)] gap-7 md:gap-8">
                    {/* LEFT MAIN COLUMN (~64%): Tentang Singkat, Pengalaman, Proyek Pilihan */}
                    <div className="space-y-6 min-w-0">
                      <section className="space-y-2">
                        <h4 className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#654B39]">
                          <span aria-hidden="true" className="h-[2px] w-3.5 bg-[#C29868]" />
                          <span>Tentang Singkat</span>
                        </h4>
                        <p className="text-[13px] leading-[1.6] text-[#302119]">
                          {cvData.profileSummary}
                        </p>
                      </section>

                      <section className="space-y-4">
                        <h4 className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#654B39] pb-1.5 border-b border-[#8A6D4B]/22">
                          <span aria-hidden="true" className="h-[2px] w-3.5 bg-[#C29868]" />
                          <span>Pengalaman</span>
                        </h4>
                        <div className="space-y-4">
                          {cvData.experience.map((exp) => (
                            <div key={exp.id} className="space-y-1.5">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h5 className="text-[13.5px] font-semibold text-[#241914] leading-snug">
                                  {exp.role}
                                </h5>
                                <span className="font-mono text-[10px] tracking-[0.06em] text-[#8A6D4B] tabular-nums shrink-0">
                                  {exp.period}
                                </span>
                              </div>
                              <p className="text-[12px] font-medium text-[#654B39]">
                                {exp.organization}
                              </p>
                              <ul className="space-y-1.5 list-disc pl-4 marker:text-[#C29868]">
                                {exp.highlights.map((bullet) => (
                                  <li
                                    key={bullet}
                                    className="text-[12.5px] leading-[1.54] text-[#302119]"
                                  >
                                    {renderHighlightedBullet(bullet)}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </section>

                      <section className="space-y-3">
                        <h4 className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#654B39] pb-1.5 border-b border-[#8A6D4B]/22">
                          <span aria-hidden="true" className="h-[2px] w-3.5 bg-[#C29868]" />
                          <span>Proyek Pilihan</span>
                        </h4>
                        <div className="space-y-2.5">
                          {cvData.featuredProjects.map((proj) => (
                            <div
                              key={proj.slug}
                              className="pl-3 border-l-2 border-[#C29868]/55 space-y-0.5"
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h5 className="text-[13px] font-semibold text-[#241914]">
                                  {proj.title}
                                </h5>
                                {proj.url ? (
                                  <a
                                    href={proj.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-mono text-[10px] text-[#654B39] hover:underline"
                                  >
                                    {proj.meta}
                                  </a>
                                ) : (
                                  <span className="font-mono text-[10px] text-[#8A6D4B]">
                                    {proj.meta}
                                  </span>
                                )}
                              </div>
                              <p className="text-[12px] leading-[1.5] text-[#302119]">
                                {proj.summary}
                              </p>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>

                    {/* RIGHT RAIL COLUMN (~36%): Pendidikan, Sertifikasi & Publikasi, Organisasi, Keahlian */}
                    <aside className="space-y-6 min-w-0 pt-5 border-t border-[#8A6D4B]/20 md:pt-0 md:border-t-0 md:border-l md:pl-7">
                      <section className="space-y-2.5">
                        <h4 className="font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#654B39] pb-1.5 border-b border-[#8A6D4B]/22">
                          Pendidikan
                        </h4>
                        <div className="space-y-3">
                          {cvData.education.map((edu) => (
                            <div key={edu.id} className="space-y-0.5">
                              <p className="text-[12.5px] font-semibold text-[#241914] leading-snug">
                                {edu.institution}
                              </p>
                              <p className="text-[11.5px] text-[#302119] leading-[1.48]">
                                {edu.detail}
                              </p>
                              <p className="font-mono text-[10px] text-[#8A6D4B] tabular-nums">
                                {edu.period}
                              </p>
                            </div>
                          ))}
                        </div>
                      </section>

                      <section className="space-y-2.5">
                        <h4 className="font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#654B39] pb-1.5 border-b border-[#8A6D4B]/22">
                          Sertifikasi &amp; Publikasi
                        </h4>
                        <div className="space-y-3">
                          {cvData.credentials.map((cred) => (
                            <div key={cred.id} className="space-y-0.5">
                              <p className="text-[12px] font-semibold text-[#241914] leading-snug">
                                {cred.title}
                              </p>
                              <p className="text-[11px] font-medium text-[#654B39] leading-[1.45]">
                                {cred.meta}
                              </p>
                              {cred.detail && (
                                <p className="text-[10.5px] text-[#654B39]/82 leading-[1.45]">
                                  {cred.detail}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </section>

                      <section className="space-y-2.5">
                        <h4 className="font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#654B39] pb-1.5 border-b border-[#8A6D4B]/22">
                          Organisasi
                        </h4>
                        <div className="space-y-2.5">
                          {cvData.organizations.map((org) => (
                            <div key={org.id} className="space-y-0.5">
                              <p className="text-[12px] font-semibold text-[#241914] leading-snug">
                                {org.organization}
                              </p>
                              <p className="font-mono text-[10px] text-[#8A6D4B] tabular-nums">
                                {org.rolePeriod}
                              </p>
                              <p className="text-[11.5px] text-[#302119] leading-[1.46]">
                                {org.summary}
                              </p>
                            </div>
                          ))}
                        </div>
                      </section>

                      <section className="space-y-2.5">
                        <h4 className="font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#654B39] pb-1.5 border-b border-[#8A6D4B]/22">
                          Keahlian
                        </h4>
                        <div className="space-y-2.5">
                          {cvData.skillGroups.map((group) => (
                            <div key={group.id} className="space-y-1">
                              <p className="text-[11px] font-semibold text-[#241914]">
                                {group.label}
                              </p>
                              <p className="text-[11.5px] leading-[1.52] text-[#4B3529]">
                                {group.tags.join(' · ')}
                              </p>
                            </div>
                          ))}
                        </div>
                      </section>
                    </aside>
                  </div>
                </article>
              ) : (
                /* =============================================================
                   MODE 2: RINGKAS ATS (SINGLE-COLUMN HIGH-CONTRAST IVORY SHEET)
                ============================================================== */
                <article
                  id="cv-printable-sheet"
                  data-cursor-tone="light"
                  className="cv-a4-sheet mx-auto w-full max-w-[820px] rounded-md bg-[#FDFBF8] text-[#1B120E] border border-[#D8CBB8] shadow-[0_24px_60px_rgba(12,7,5,0.46)] px-6 py-7 sm:px-10 sm:py-9 space-y-5 font-sans"
                >
                  <header className="pb-4 border-b-2 border-[#241914] space-y-1.5">
                    <h3
                      style={EDITORIAL_SERIF}
                      className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1B120E]"
                    >
                      {cvData.identity.fullName}
                    </h3>
                    <p className="text-[13px] font-semibold text-[#654B39]">
                      {cvData.identity.roleLine} · {cvData.identity.location}
                    </p>
                    <p className="text-[11.5px] text-[#302119] leading-relaxed break-words">
                      {cvData.identity.email} · {cvData.identity.phoneDisplay} ·{' '}
                      {cvData.identity.portfolioLabel} · {cvData.identity.githubLabel} ·{' '}
                      {cvData.identity.linkedinLabel} · {cvData.identity.instagramHandle}
                    </p>
                  </header>

                  <section className="space-y-1.5">
                    <h4 className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#241914] pb-1 border-b border-[#8A6D4B]/30">
                      Tentang Singkat
                    </h4>
                    <p className="text-[12.5px] leading-[1.6] text-[#241914]">
                      {cvData.profileSummary}
                    </p>
                  </section>

                  <section className="space-y-2.5">
                    <h4 className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#241914] pb-1 border-b border-[#8A6D4B]/30">
                      Pengalaman
                    </h4>
                    {cvData.experience.map((exp) => (
                      <div key={exp.id} className="space-y-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h5 className="text-[13px] font-bold text-[#1B120E]">
                            {exp.role} — {exp.organization}
                          </h5>
                          <span className="text-[11px] text-[#654B39] tabular-nums">
                            {exp.period}
                          </span>
                        </div>
                        <ul className="list-disc pl-4 space-y-1 text-[12px] leading-[1.52] text-[#241914]">
                          {exp.highlights.map((hl) => (
                            <li key={hl}>{hl}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </section>

                  <section className="space-y-2">
                    <h4 className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#241914] pb-1 border-b border-[#8A6D4B]/30">
                      Proyek Pilihan
                    </h4>
                    {cvData.featuredProjects.map((proj) => (
                      <p key={proj.slug} className="text-[12px] leading-[1.54] text-[#241914]">
                        <span className="font-bold">{proj.title}</span> ({proj.meta}):{' '}
                        {proj.summary}
                      </p>
                    ))}
                  </section>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
                    <section className="space-y-1.5">
                      <h4 className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#241914] pb-1 border-b border-[#8A6D4B]/30">
                        Pendidikan
                      </h4>
                      {cvData.education.map((edu) => (
                        <div key={edu.id} className="text-[12px] leading-[1.48]">
                          <p className="font-bold text-[#1B120E]">{edu.institution}</p>
                          <p className="text-[#302119]">{edu.detail}</p>
                          <p className="text-[11px] text-[#654B39]">{edu.period}</p>
                        </div>
                      ))}
                    </section>

                    <section className="space-y-1.5">
                      <h4 className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#241914] pb-1 border-b border-[#8A6D4B]/30">
                        Organisasi, Sertifikasi &amp; Publikasi
                      </h4>
                      {cvData.organizations.map((org) => (
                        <p key={org.id} className="text-[12px] leading-[1.46] text-[#241914]">
                          <span className="font-bold">{org.organization}</span> — {org.rolePeriod}
                        </p>
                      ))}
                      {cvData.credentials.map((cred) => (
                        <p key={cred.id} className="text-[12px] leading-[1.46] text-[#241914]">
                          <span className="font-bold">{cred.title}</span> ({cred.meta})
                        </p>
                      ))}
                    </section>
                  </div>

                  <section className="space-y-1.5">
                    <h4 className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#241914] pb-1 border-b border-[#8A6D4B]/30">
                      Keahlian Teknis
                    </h4>
                    <div className="space-y-1 text-[12px] leading-[1.52] text-[#241914]">
                      {cvData.skillGroups.map((group) => (
                        <p key={group.id}>
                          <span className="font-bold">{group.label}:</span>{' '}
                          {group.tags.join(' · ')}
                        </p>
                      ))}
                    </div>
                  </section>
                </article>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
