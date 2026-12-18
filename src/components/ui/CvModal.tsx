import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Award,
  Briefcase,
  Check,
  Code2,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  Loader2,
  Mail,
  User,
  Users,
  X,
} from 'lucide-react';
import { cvData } from '@/data/cv';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { useToast } from '@/hooks/useToast';
import { EASE_LUXURY } from '@/utils/motion';

interface CvModalProps {
  open: boolean;
  onClose: () => void;
}

type DownloadPhase = 'idle' | 'loading' | 'success';

const DISPLAY_SERIF_FONT: React.CSSProperties = {
  fontFamily: '"Cormorant Garamond", Georgia, "Times New Roman", serif',
};

/**
 * Minimalist Architectural Split-Header Formal CV Modal (Synced 1:1 with A4 PDF):
 * - Warm Walnut (`#33241C`) top header band with stacked `AFLAN` / `MU'AFA DZULFIQAR` lockup.
 * - Overlapping circular framed portrait (`106px`, `4px` Warm Ivory ring) bridging header & Almond Cream sidebar.
 * - 33% Almond Cream (`#F2EAE0`) left column | 67% Warm Ivory (`#FCFBF8`) right column, zero monospace clutter.
 */
export const CvModal: React.FC<CvModalProps> = ({ open, onClose }) => {
  const prefersReducedMotion = useReducedMotion();
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const { showToast } = useToast();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const downloadTimersRef = useRef<number[]>([]);
  const [downloadPhase, setDownloadPhase] = useState<DownloadPhase>('idle');

  const clearDownloadTimers = () => {
    downloadTimersRef.current.forEach((id) => window.clearTimeout(id));
    downloadTimersRef.current = [];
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

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      clearDownloadTimers();
      window.removeEventListener('keydown', handleKeyDown);
      resumeScroll();
      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [onClose, open, pauseScroll, resumeScroll]);

  const handleDownloadClick = () => {
    if (downloadPhase === 'loading') return;
    clearDownloadTimers();
    setDownloadPhase('loading');
    const t1 = window.setTimeout(() => {
      setDownloadPhase('success');
      showToast('CV PDF Diunduh', cvData.pdfFilename);
      const t2 = window.setTimeout(() => setDownloadPhase('idle'), 2600);
      downloadTimersRef.current.push(t2);
    }, 360);
    downloadTimersRef.current.push(t1);
  };

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="aflan-cv-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.22, ease: EASE_LUXURY }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-center justify-center p-2.5 sm:p-5 md:p-7 bg-[#211814]/[0.88]"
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
            className="glass-atelier-sheet w-full max-w-[960px] max-h-[92dvh] rounded-2xl text-ivory overflow-hidden flex flex-col"
          >
            {/* Action Bar */}
            <div className="glass-inner-rim border-x-0 border-t-0 px-4 sm:px-6 py-3 border-b border-champagne/18 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="size-4 text-champagne shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-champagne/85">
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

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={cvData.pdfPath}
                  download={cvData.pdfFilename}
                  onClick={handleDownloadClick}
                  data-cursor-label="PDF"
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-full bg-champagne text-[#211814] font-mono text-[10px] tracking-[0.15em] uppercase font-medium hover:bg-ivory active:scale-[0.97] transition-all"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {downloadPhase === 'loading' ? (
                      <motion.span
                        key="cv-dl-loading"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                        <span>Menyiapkan...</span>
                      </motion.span>
                    ) : downloadPhase === 'success' ? (
                      <motion.span
                        key="cv-dl-success"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <Check className="size-3.5 stroke-[2.4]" aria-hidden="true" />
                        <span>Terunduh</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key="cv-dl-idle"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <Download className="size-3.5" aria-hidden="true" />
                        <span>Unduh PDF</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </a>
                <a
                  href={cvData.pdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="OPEN"
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-full border border-champagne/30 bg-[#2A1F1A]/80 text-champagne font-mono text-[10px] tracking-[0.14em] uppercase hover:border-champagne hover:text-ivory active:scale-[0.97] transition-all"
                >
                  <span>Tab Baru</span>
                  <ExternalLink className="size-3" aria-hidden="true" />
                </a>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup pratinjau CV"
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-full border border-champagne/25 bg-[#211814]/80 text-champagne/90 hover:text-ivory hover:border-champagne font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Tutup</span>
                </button>
              </div>
            </div>

            {/* Scrollable Minimalist Architectural CV Sheet */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-6 md:p-8 bg-[#211814]"
            >
              <div className="mx-auto w-full max-w-[840px] rounded-md overflow-hidden bg-[#FCFBF8] text-[#211814] border border-[#DFD5C7] shadow-[0_24px_60px_rgba(8,5,4,0.58)] font-sans relative">
                {/* Warm Walnut Header Band (`#33241C`, 142px height for commanding 136px portrait) */}
                <header className="relative bg-linear-to-r from-[#2A1F1A] via-[#33241C] to-[#3A2A20] text-[#F6F1E9] px-6 sm:px-9 py-6 md:py-0 md:h-[142px] flex flex-col md:flex-row items-center md:items-center gap-4 md:gap-0 border-b border-[#B08960]/30">
                  {/* Mobile Portrait Inside Header */}
                  <div className="md:hidden size-[112px] rounded-full overflow-hidden border-[4px] border-[#FAF7F1] shadow-[0_10px_24px_rgba(12,8,6,0.4)] shrink-0">
                    <img
                      src={cvData.portraitPath}
                      alt={`Potret ${cvData.identity.fullName}`}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>

                  {/* Desktop Left Spacer for Overlapping 136px Circular Portrait */}
                  <div className="hidden md:block w-[33%] shrink-0" />

                  {/* Stacked Crisp Name Lockup */}
                  <div className="flex-1 min-w-0 text-center md:text-left md:pl-8 space-y-1">
                    <h3
                      style={DISPLAY_SERIF_FONT}
                      className="text-3xl sm:text-[2.25rem] font-bold tracking-[0.14em] leading-none text-[#F6F1E9]"
                    >
                      {cvData.identity.firstName}
                    </h3>
                    <p className="text-sm sm:text-[15px] font-semibold tracking-[0.2em] text-[#EAE0D0] leading-snug">
                      {cvData.identity.restName}
                    </p>
                    <p className="text-[12px] text-[#DFC8A6] pt-0.5">
                      {cvData.identity.roleLine}
                    </p>
                  </div>
                </header>

                {/* Desktop Overlapping 136px Circular Portrait bridging Header & Almond Cream Sidebar */}
                <div
                  aria-hidden="true"
                  className="hidden md:block absolute left-[16.5%] top-[142px] -translate-x-1/2 -translate-y-1/2 z-20 size-[136px] rounded-full overflow-hidden border-[4px] border-[#FAF7F1] bg-[#EAE0D0] shadow-[0_12px_30px_rgba(33,24,20,0.26)]"
                >
                  <img
                    src={cvData.portraitPath}
                    alt=""
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                {/* 2-Column Asymmetric Body: 33% Almond Cream | 67% Crisp Warm Ivory */}
                <div className="grid grid-cols-1 md:grid-cols-[minmax(0,33%)_minmax(0,67%)]">
                  {/* LEFT SIDEBAR (`#F2EAE0`, 84px top clearance below 136px portrait) */}
                  <aside className="bg-[#F2EAE0] px-6 sm:px-7 pt-6 md:pt-[84px] pb-8 space-y-5 border-b md:border-b-0 md:border-r border-[#E2D7C7]">
                    <section className="space-y-2">
                      <h4 className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] uppercase text-[#654B39] pb-1.5 border-b border-[#D8CBB8]">
                        <User className="size-3.5 text-[#8A6D4B] shrink-0" strokeWidth={1.6} aria-hidden="true" />
                        <span>Profil</span>
                      </h4>
                      <p className="text-[12px] leading-[1.58] text-[#2F241D]">
                        {cvData.profileSummary}
                      </p>
                    </section>

                    <section className="space-y-2">
                      <h4 className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] uppercase text-[#654B39] pb-1.5 border-b border-[#D8CBB8]">
                        <Mail className="size-3.5 text-[#8A6D4B] shrink-0" strokeWidth={1.6} aria-hidden="true" />
                        <span>Kontak</span>
                      </h4>
                      <address className="not-italic space-y-1.5 text-[11.5px] leading-[1.5] text-[#2F241D]">
                        <p>
                          <a href={`tel:${cvData.identity.phone}`} className="hover:text-[#654B39]">
                            {cvData.identity.phoneDisplay}
                          </a>
                        </p>
                        <p>
                          <a href={`mailto:${cvData.identity.email}`} className="hover:text-[#654B39] break-all">
                            {cvData.identity.email}
                          </a>
                        </p>
                        <p className="text-[#5A493C]">{cvData.identity.location}</p>
                        <p>
                          <a
                            href={cvData.identity.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-[#654B39] break-all"
                          >
                            {cvData.identity.linkedinLabel}
                          </a>
                        </p>
                        <p>
                          <a
                            href={cvData.identity.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-[#654B39]"
                          >
                            {cvData.identity.githubLabel}
                          </a>
                        </p>
                        <p>
                          <a
                            href={cvData.identity.portfolioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-[#654B39]"
                          >
                            {cvData.identity.portfolioLabel}
                          </a>
                        </p>
                      </address>
                    </section>

                    <section className="space-y-2.5">
                      <h4 className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] uppercase text-[#654B39] pb-1.5 border-b border-[#D8CBB8]">
                        <GraduationCap className="size-3.5 text-[#8A6D4B] shrink-0" strokeWidth={1.6} aria-hidden="true" />
                        <span>Pendidikan</span>
                      </h4>
                      <div className="space-y-3">
                        {cvData.education.map((edu) => (
                          <div key={edu.id} className="space-y-0.5">
                            <p className="text-[12.5px] font-semibold text-[#211814] leading-snug">
                              {edu.institution}
                            </p>
                            <p className="text-[11.5px] text-[#3A2E26] leading-[1.48]">
                              {edu.detail}
                            </p>
                            <p className="text-[11px] text-[#6E5C4E]">{edu.period}</p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="space-y-2.5">
                      <h4 className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] uppercase text-[#654B39] pb-1.5 border-b border-[#D8CBB8]">
                        <Code2 className="size-3.5 text-[#8A6D4B] shrink-0" strokeWidth={1.6} aria-hidden="true" />
                        <span>Keterampilan</span>
                      </h4>
                      <div className="space-y-2.5">
                        {cvData.skillLines.map((line) => (
                          <div key={line.id} className="space-y-0.5">
                            <p className="text-[11.5px] font-semibold text-[#211814]">
                              {line.label}
                            </p>
                            <p className="text-[11.5px] leading-[1.5] text-[#3A2E26]">
                              {line.items}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="space-y-2.5">
                      <h4 className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] uppercase text-[#654B39] pb-1.5 border-b border-[#D8CBB8]">
                        <Award className="size-3.5 text-[#8A6D4B] shrink-0" strokeWidth={1.6} aria-hidden="true" />
                        <span>Sertifikasi &amp; Publikasi</span>
                      </h4>
                      <div className="space-y-2.5">
                        {cvData.credentials.map((cred) => (
                          <div key={cred.id} className="space-y-0.5">
                            <p className="text-[12px] font-semibold text-[#211814] leading-snug">
                              {cred.title}
                            </p>
                            <p className="text-[11px] italic text-[#5A493C] leading-[1.42]">
                              {cred.meta}
                            </p>
                            {cred.detail && (
                              <p className="text-[10.5px] text-[#6E5C4E] leading-[1.42]">
                                {cred.detail}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  </aside>

                  {/* RIGHT MAIN COLUMN (`#FCFBF8`) */}
                  <div className="px-6 sm:px-8 py-7 sm:py-8 space-y-6">
                    <section className="space-y-3.5">
                      <h4 className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] uppercase text-[#654B39] pb-1.5 border-b border-[#E6DDD2]">
                        <Briefcase className="size-3.5 text-[#8A6D4B] shrink-0" strokeWidth={1.6} aria-hidden="true" />
                        <span>Pengalaman</span>
                      </h4>
                      <div className="space-y-4">
                        {cvData.experience.map((exp) => (
                          <article key={exp.id} className="space-y-1.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h5 className="text-[13.5px] font-semibold text-[#211814] leading-snug">
                                {exp.role}{' '}
                                <span className="font-normal text-[#5A493C]">
                                  · {exp.organization}
                                </span>
                              </h5>
                              <span className="text-[11px] text-[#736254] shrink-0">
                                {exp.period}
                              </span>
                            </div>
                            <ul className="space-y-1.5 list-disc pl-4 marker:text-[#8A6D4B]">
                              {exp.highlights.map((bullet) => (
                                <li
                                  key={bullet}
                                  className="text-[12.5px] leading-[1.52] text-[#2F241D]"
                                >
                                  {bullet}
                                </li>
                              ))}
                            </ul>
                          </article>
                        ))}
                      </div>
                    </section>

                    <section className="space-y-3">
                      <h4 className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] uppercase text-[#654B39] pb-1.5 border-b border-[#E6DDD2]">
                        <FolderGit2 className="size-3.5 text-[#8A6D4B] shrink-0" strokeWidth={1.6} aria-hidden="true" />
                        <span>Proyek Pilihan</span>
                      </h4>
                      <div className="space-y-3">
                        {cvData.featuredProjects.map((proj) => (
                          <article key={proj.slug} className="space-y-0.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h5 className="text-[13px] font-semibold text-[#211814]">
                                {proj.title}
                              </h5>
                              {proj.url ? (
                                <a
                                  href={proj.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[11px] text-[#654B39] hover:underline"
                                >
                                  {proj.meta}
                                </a>
                              ) : (
                                <span className="text-[11px] text-[#736254]">
                                  {proj.meta}
                                </span>
                              )}
                            </div>
                            <p className="text-[12px] leading-[1.5] text-[#2F241D]">
                              {proj.summary}
                            </p>
                            <p className="text-[11px] text-[#736254]">{proj.stack}</p>
                          </article>
                        ))}
                      </div>
                    </section>

                    <section className="space-y-3">
                      <h4 className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] uppercase text-[#654B39] pb-1.5 border-b border-[#E6DDD2]">
                        <Users className="size-3.5 text-[#8A6D4B] shrink-0" strokeWidth={1.6} aria-hidden="true" />
                        <span>Pengalaman Organisasi</span>
                      </h4>
                      <div className="space-y-2.5">
                        {cvData.organizations.map((org) => (
                          <article key={org.id} className="space-y-0.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h5 className="text-[13px] font-semibold text-[#211814]">
                                {org.organization}
                              </h5>
                              <span className="text-[11px] text-[#736254]">
                                {org.rolePeriod}
                              </span>
                            </div>
                            <p className="text-[12px] leading-[1.5] text-[#2F241D]">
                              {org.summary}
                            </p>
                          </article>
                        ))}
                      </div>
                    </section>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
