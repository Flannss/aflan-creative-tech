import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  FileText,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Phone,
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

/**
 * Canva-Grade 2-Column Editorial CV Modal + Clean ATS Switcher:
 * - Mode `Editorial`: 32% Roasted Chocolate (`#241914`) sidebar + 68% Porcelain Ivory (`#FAF6F0`) main sheet.
 * - Mode `Ringkas ATS`: Single-column high-contrast ivory sheet for quick scanning & crisp B&W printing.
 * - Functional actions: Real PDF Download, Clean `@media print` A4 print, and Plain-Text Summary Copy.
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
      const t = window.setTimeout(() => setCopiedSummary(false), 1800);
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
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.22, ease: EASE_LUXURY }}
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
                : { opacity: 0, y: 14, scale: 0.985 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.99 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.12 : 0.28,
              ease: EASE_LUXURY,
            }}
            onClick={(e) => e.stopPropagation()}
            className="glass-atelier-sheet cv-modal-shell w-full max-w-[1000px] max-h-[92dvh] rounded-2xl text-ivory overflow-hidden flex flex-col"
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
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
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
                  data-cursor-label="PDF"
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
                  data-cursor-label="PRINT"
                  className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full border border-champagne/30 bg-[#302119]/80 text-champagne font-mono text-[10px] tracking-[0.13em] uppercase hover:border-champagne hover:text-ivory transition-colors cursor-pointer"
                >
                  <Printer className="size-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Cetak / Simpan A4</span>
                  <span className="sm:hidden">Cetak</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  data-cursor="copy"
                  className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full border border-champagne/28 bg-[#241914]/85 text-champagne font-mono text-[10px] tracking-[0.13em] uppercase hover:border-champagne hover:text-ivory transition-colors cursor-pointer"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="size-3.5 stroke-[2.4]" aria-hidden="true" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" aria-hidden="true" />
                      <span className="hidden md:inline">Salin Ringkasan</span>
                      <span className="md:hidden">Salin</span>
                    </>
                  )}
                </button>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup pratinjau CV"
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] px-2.5 rounded-full border border-champagne/25 bg-[#1B120E]/80 text-champagne/90 hover:text-ivory hover:border-champagne transition-colors cursor-pointer"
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
                   MODE 1: CANVA-GRADE 2-COLUMN EDITORIAL CV (32% / 68% SPLIT)
                ============================================================== */
                <article
                  id="cv-printable-sheet"
                  className="cv-a4-sheet mx-auto w-full max-w-[850px] rounded-md overflow-hidden bg-[#FAF6F0] text-[#241914] border border-[#DFD2C0] shadow-[0_24px_60px_rgba(12,7,5,0.52)] font-sans"
                >
                  <div className="grid grid-cols-1 md:grid-cols-[minmax(0,32%)_minmax(0,68%)]">
                    {/* LEFT STRUCTURAL SIDEBAR — ROASTED CHOCOLATE (`#241914`) */}
                    <aside className="bg-[#241914] text-[#FAF6F0] px-6 py-7 sm:px-7 sm:py-8 flex flex-col gap-6 border-b md:border-b-0 md:border-r border-[#C29868]/30">
                      {/* Crisp Editorial Portrait Frame */}
                      <div className="flex flex-col items-center md:items-start gap-3">
                        <div className="relative w-[124px] h-[146px] rounded-t-[62px] rounded-b-xl overflow-hidden border-2 border-[#E5D0AE]/65 bg-[#1B120E] shadow-[0_10px_24px_rgba(10,6,4,0.45)] shrink-0">
                          <img
                            src={cvData.portraitPath}
                            alt={`Potret ${cvData.identity.fullName}`}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div className="text-center md:text-left md:hidden">
                          <h3
                            style={EDITORIAL_SERIF}
                            className="text-2xl font-semibold tracking-tight text-[#FAF6F0]"
                          >
                            {cvData.identity.fullName}
                          </h3>
                          <p className="text-[11px] font-mono tracking-[0.14em] uppercase text-[#E5D0AE] mt-1">
                            {cvData.identity.roleLine}
                          </p>
                        </div>
                      </div>

                      {/* Kontak */}
                      <section className="space-y-2.5">
                        <h4 className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#E5D0AE] pb-1.5 border-b border-[#C29868]/35">
                          Kontak
                        </h4>
                        <address className="not-italic space-y-2 text-[11.5px] leading-[1.45] text-[#EFE6D8]/92">
                          <p className="flex items-start gap-2">
                            <Mail className="size-3.5 text-[#C29868] shrink-0 mt-0.5" aria-hidden="true" />
                            <a href={`mailto:${cvData.identity.email}`} className="hover:text-[#E5D0AE] break-all">
                              {cvData.identity.email}
                            </a>
                          </p>
                          <p className="flex items-start gap-2">
                            <Phone className="size-3.5 text-[#C29868] shrink-0 mt-0.5" aria-hidden="true" />
                            <a href={`tel:${cvData.identity.phone}`} className="hover:text-[#E5D0AE] tabular-nums">
                              {cvData.identity.phoneDisplay}
                            </a>
                          </p>
                          <p className="flex items-start gap-2">
                            <MapPin className="size-3.5 text-[#C29868] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{cvData.identity.location}</span>
                          </p>
                          <p className="flex items-start gap-2">
                            <Globe className="size-3.5 text-[#C29868] shrink-0 mt-0.5" aria-hidden="true" />
                            <a
                              href={cvData.identity.portfolioUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-[#E5D0AE] break-all"
                            >
                              {cvData.identity.portfolioLabel}
                            </a>
                          </p>
                          <p className="flex items-start gap-2">
                            <Github className="size-3.5 text-[#C29868] shrink-0 mt-0.5" aria-hidden="true" />
                            <a
                              href={cvData.identity.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-[#E5D0AE]"
                            >
                              {cvData.identity.githubLabel}
                            </a>
                          </p>
                          <p className="flex items-start gap-2">
                            <Linkedin className="size-3.5 text-[#C29868] shrink-0 mt-0.5" aria-hidden="true" />
                            <a
                              href={cvData.identity.linkedinUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-[#E5D0AE] break-all"
                            >
                              {cvData.identity.linkedinLabel}
                            </a>
                          </p>
                          <p className="flex items-start gap-2">
                            <Instagram className="size-3.5 text-[#C29868] shrink-0 mt-0.5" aria-hidden="true" />
                            <a
                              href={cvData.identity.instagramUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-[#E5D0AE]"
                            >
                              {cvData.identity.instagramHandle}
                            </a>
                          </p>
                        </address>
                      </section>

                      {/* Pendidikan */}
                      <section className="space-y-2.5">
                        <h4 className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#E5D0AE] pb-1.5 border-b border-[#C29868]/35">
                          Pendidikan
                        </h4>
                        <div className="space-y-3">
                          {cvData.education.map((edu) => (
                            <div key={edu.id} className="space-y-0.5">
                              <p className="text-[12.5px] font-semibold text-[#FAF6F0] leading-snug">
                                {edu.institution}
                              </p>
                              <p className="text-[11px] text-[#EFE6D8]/84 leading-[1.45]">
                                {edu.detail}
                              </p>
                              <p className="font-mono text-[10px] text-[#C29868] tabular-nums">
                                {edu.period}
                              </p>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* Keahlian Terkelompok — Clean Scannable Tags (ZERO % bars) */}
                      <section className="space-y-2.5">
                        <h4 className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#E5D0AE] pb-1.5 border-b border-[#C29868]/35">
                          Keahlian
                        </h4>
                        <div className="space-y-3">
                          {cvData.skillGroups.map((group) => (
                            <div key={group.id} className="space-y-1.5">
                              <p className="text-[11px] font-semibold text-[#E5D0AE]">
                                {group.label}
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {group.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="px-2 py-0.5 rounded-md bg-[#302119] border border-[#E5D0AE]/22 text-[10.5px] text-[#FAF6F0]/92 leading-snug"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* Sertifikasi & Publikasi */}
                      <section className="space-y-2.5">
                        <h4 className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#E5D0AE] pb-1.5 border-b border-[#C29868]/35">
                          Sertifikasi &amp; Publikasi
                        </h4>
                        <div className="space-y-3">
                          {cvData.credentials.map((cred) => (
                            <div key={cred.id} className="space-y-0.5">
                              <p className="text-[11.5px] font-semibold text-[#FAF6F0] leading-snug">
                                {cred.title}
                              </p>
                              <p className="text-[10.5px] text-[#E5D0AE]/88 leading-[1.4]">
                                {cred.meta}
                              </p>
                              {cred.detail && (
                                <p className="text-[10px] text-[#C4AB90]/82 leading-[1.4]">
                                  {cred.detail}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </section>
                    </aside>

                    {/* RIGHT MAIN COLUMN — SPOTLESS PORCELAIN IVORY (`#FAF6F0`) */}
                    <div className="bg-[#FAF6F0] px-6 py-7 sm:px-8 sm:py-8 space-y-6">
                      {/* Editorial Masthead (Desktop) */}
                      <header className="hidden md:block pb-5 border-b border-[#8A6D4B]/28 space-y-1.5">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-[#8A6D4B]">
                            CURRICULUM VITAE · {cvData.identity.monogram}
                          </span>
                          <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#654B39]">
                            {cvData.identity.location}
                          </span>
                        </div>
                        <h3
                          style={EDITORIAL_SERIF}
                          className="text-[2.15rem] font-semibold tracking-[-0.015em] leading-[1.08] text-[#241914]"
                        >
                          {cvData.identity.fullName}
                        </h3>
                        <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#8A6D4B] font-medium pt-0.5">
                          {cvData.identity.roleLine}
                        </p>
                      </header>

                      {/* Ringkasan Profil */}
                      <section className="space-y-2">
                        <h4 className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#654B39]">
                          <span aria-hidden="true" className="h-[2px] w-4 bg-[#C29868]" />
                          <span>Ringkasan Profil</span>
                        </h4>
                        <p className="text-[12.5px] leading-[1.64] text-[#302119]">
                          {cvData.profileSummary}
                        </p>
                      </section>

                      {/* Pengalaman Nyata */}
                      <section className="space-y-3.5">
                        <h4 className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#654B39] pb-1.5 border-b border-[#8A6D4B]/20">
                          <span aria-hidden="true" className="h-[2px] w-4 bg-[#C29868]" />
                          <span>Pengalaman Nyata</span>
                        </h4>
                        <div className="space-y-4">
                          {cvData.experience.map((exp) => (
                            <div
                              key={exp.id}
                              className="pl-3.5 border-l-2 border-[#C29868]/55 space-y-1.5"
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h5 className="text-[13.5px] font-semibold text-[#241914] leading-snug">
                                  {exp.organization}
                                </h5>
                                <span className="font-mono text-[10px] tracking-[0.06em] text-[#8A6D4B] tabular-nums shrink-0">
                                  {exp.period}
                                </span>
                              </div>
                              <p className="text-[11.5px] font-medium text-[#654B39]">
                                {exp.role}
                              </p>
                              <ul className="space-y-1.5 list-disc pl-4 marker:text-[#C29868]">
                                {exp.highlights.map((bullet) => (
                                  <li
                                    key={bullet}
                                    className="text-[12px] leading-[1.55] text-[#302119]"
                                  >
                                    {bullet}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* Proyek Pilihan */}
                      <section className="space-y-3">
                        <h4 className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#654B39] pb-1.5 border-b border-[#8A6D4B]/20">
                          <span aria-hidden="true" className="h-[2px] w-4 bg-[#C29868]" />
                          <span>Proyek Pilihan</span>
                        </h4>
                        <div className="space-y-2.5">
                          {cvData.featuredProjects.map((proj) => (
                            <div
                              key={proj.slug}
                              className="rounded-lg bg-[#F4EDE2]/75 border border-[#8A6D4B]/16 px-3.5 py-2.5 space-y-0.5"
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h5 className="text-[12.5px] font-semibold text-[#241914]">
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
                              <p className="text-[11.5px] leading-[1.52] text-[#302119]">
                                {proj.summary}
                              </p>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* Organisasi & Kepanitiaan */}
                      <section className="space-y-2.5">
                        <h4 className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#654B39] pb-1.5 border-b border-[#8A6D4B]/20">
                          <span aria-hidden="true" className="h-[2px] w-4 bg-[#C29868]" />
                          <span>Organisasi &amp; Kepanitiaan</span>
                        </h4>
                        <div className="space-y-2.5">
                          {cvData.organizations.map((org) => (
                            <div key={org.id} className="space-y-0.5">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h5 className="text-[12.5px] font-semibold text-[#241914]">
                                  {org.organization}
                                </h5>
                                <span className="font-mono text-[10px] text-[#8A6D4B] tabular-nums">
                                  {org.rolePeriod}
                                </span>
                              </div>
                              <p className="text-[11.5px] leading-[1.5] text-[#302119]">
                                {org.summary}
                              </p>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>
                  </div>
                </article>
              ) : (
                /* =============================================================
                   MODE 2: RINGKAS ATS (SINGLE-COLUMN HIGH-CONTRAST IVORY SHEET)
                ============================================================== */
                <article
                  id="cv-printable-sheet"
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
                    <p className="text-[11.5px] text-[#302119] leading-relaxed">
                      {cvData.identity.email} · {cvData.identity.phoneDisplay} ·{' '}
                      {cvData.identity.portfolioLabel} · {cvData.identity.githubLabel} ·{' '}
                      {cvData.identity.linkedinLabel} · {cvData.identity.instagramHandle}
                    </p>
                  </header>

                  <section className="space-y-1.5">
                    <h4 className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#241914] pb-1 border-b border-[#8A6D4B]/30">
                      Ringkasan Profil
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
                            {exp.organization} — {exp.role}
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
                          {group.tags.join(', ')}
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
