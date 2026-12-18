import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Download, ExternalLink, FileText, Loader2, X } from 'lucide-react';
import { cvData } from '@/data/cv';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { useToast } from '@/hooks/useToast';
import { EASE_LUXURY } from '@/utils/motion';

interface CvModalProps {
  open: boolean;
  onClose: () => void;
}

type DownloadPhase = 'idle' | 'loading' | 'success';

const EDITORIAL_HEADING_FONT: React.CSSProperties = {
  fontFamily: 'Georgia, "Times New Roman", Times, serif',
};

/**
 * Clean Publication-Grade Formal CV Modal (Synced 1:1 with A4 PDF):
 * - Zero boxed sidebar border, zero tiny disconnected dashes, zero monospace tag clutter.
 * - Georgia serif headings + crisp Plus Jakarta Sans body separated by whitespace & a 1px hairline.
 * - Includes Loading-to-Success download micro-interaction + Toast Drop confirmation.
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
          className="fixed inset-0 z-[90] flex items-center justify-center p-2.5 sm:p-5 md:p-7 bg-[#1A120E]/[0.86]"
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
            {/* Clean Action Bar */}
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
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-full bg-champagne text-[#1A120E] font-mono text-[10px] tracking-[0.15em] uppercase font-medium hover:bg-ivory active:scale-[0.97] transition-all"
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
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-full border border-champagne/30 bg-[#231A15]/70 text-champagne font-mono text-[10px] tracking-[0.14em] uppercase hover:border-champagne hover:text-ivory active:scale-[0.97] transition-all"
                >
                  <span>Tab Baru</span>
                  <ExternalLink className="size-3" aria-hidden="true" />
                </a>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup pratinjau CV"
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-full border border-champagne/25 bg-[#1A120E]/80 text-champagne/90 hover:text-ivory hover:border-champagne font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Tutup</span>
                </button>
              </div>
            </div>

            {/* Scrollable Publication-Grade Open A4 Paper Preview */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-6 md:p-8 bg-[#1A120E]"
            >
              <div className="mx-auto w-full max-w-[840px] rounded-md bg-[#FDFBF8] text-[#1F1916] border border-[#E5DDD2] shadow-[0_24px_60px_rgba(8,5,4,0.55)] p-6 sm:p-10 md:p-12 font-sans">
                {/* Clean Open Header */}
                <header className="pb-6 mb-7 border-b border-[#2A201B] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-[62px] h-[78px] rounded-[4px] overflow-hidden border border-[#D8CCBC] shrink-0">
                      <img
                        src={cvData.portraitPath}
                        alt={`Potret formal ${cvData.identity.fullName}`}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <h3
                        style={EDITORIAL_HEADING_FONT}
                        className="text-2xl sm:text-[1.85rem] font-bold tracking-[0.01em] leading-[1.1] text-[#1B1512]"
                      >
                        {cvData.identity.fullName}
                      </h3>
                      <p className="text-[13px] font-medium text-[#6B533E]">
                        {cvData.identity.positioning}
                      </p>
                      <p className="text-[12px] text-[#66594E]">
                        {cvData.identity.location}
                      </p>
                    </div>
                  </div>

                  <address className="not-italic text-left sm:text-right text-[12px] leading-[1.65] text-[#352C26] space-y-0.5 shrink-0">
                    <p>
                      <a href={`tel:${cvData.identity.phone}`} className="hover:text-[#6F4F37]">
                        {cvData.identity.phone}
                      </a>
                    </p>
                    <p>
                      <a
                        href={`mailto:${cvData.identity.email}`}
                        className="hover:text-[#6F4F37] break-all"
                      >
                        {cvData.identity.email}
                      </a>
                    </p>
                    <p>
                      <a
                        href={cvData.identity.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#6F4F37]"
                      >
                        {cvData.identity.linkedinLabel}
                      </a>
                    </p>
                    <p>
                      <a
                        href={cvData.identity.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#6F4F37]"
                      >
                        {cvData.identity.githubLabel}
                      </a>
                      <span className="mx-1.5 text-[#C9B9A4]">·</span>
                      <a
                        href={cvData.identity.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#6F4F37]"
                      >
                        {cvData.identity.portfolioLabel}
                      </a>
                    </p>
                  </address>
                </header>

                {/* Open 2-Column Layout Separated Only by Whitespace & 1px Hairline (Zero Boxed Sidebar) */}
                <div className="grid grid-cols-1 md:grid-cols-[minmax(0,32%)_minmax(0,68%)] gap-8 md:gap-0 items-start">
                  {/* LEFT COLUMN — Open, Unboxed */}
                  <aside className="md:pr-7 md:border-r md:border-[#E6DDD2] space-y-6">
                    <section className="space-y-2">
                      <h4
                        style={EDITORIAL_HEADING_FONT}
                        className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#6F4F37]"
                      >
                        Profil
                      </h4>
                      <p className="text-[12.5px] leading-[1.62] text-[#2F2620]">
                        {cvData.profileSummary}
                      </p>
                    </section>

                    <section className="space-y-3 pt-4 border-t border-[#ECE4D9]">
                      <h4
                        style={EDITORIAL_HEADING_FONT}
                        className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#6F4F37]"
                      >
                        Pendidikan
                      </h4>
                      <div className="space-y-3">
                        {cvData.education.map((edu) => (
                          <div key={edu.id} className="space-y-0.5">
                            <p className="text-[13px] font-semibold text-[#1B1512] leading-snug">
                              {edu.institution}
                            </p>
                            <p className="text-[12px] text-[#3A302A] leading-[1.5]">
                              {edu.detail}
                            </p>
                            <p className="text-[11.5px] text-[#736457]">
                              {edu.period}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="space-y-3 pt-4 border-t border-[#ECE4D9]">
                      <h4
                        style={EDITORIAL_HEADING_FONT}
                        className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#6F4F37]"
                      >
                        Keterampilan
                      </h4>
                      <div className="space-y-2.5">
                        {cvData.skillLines.map((line) => (
                          <div key={line.id} className="space-y-0.5">
                            <p className="text-[12px] font-semibold text-[#1B1512]">
                              {line.label}
                            </p>
                            <p className="text-[12px] leading-[1.52] text-[#3A302A]">
                              {line.items}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="space-y-3 pt-4 border-t border-[#ECE4D9]">
                      <h4
                        style={EDITORIAL_HEADING_FONT}
                        className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#6F4F37]"
                      >
                        Sertifikasi &amp; Publikasi
                      </h4>
                      <div className="space-y-3">
                        {cvData.credentials.map((cred) => (
                          <div key={cred.id} className="space-y-0.5">
                            <p className="text-[12.5px] font-semibold text-[#1B1512] leading-snug">
                              {cred.title}
                            </p>
                            <p className="text-[11.5px] italic text-[#5C4E42] leading-[1.45]">
                              {cred.meta}
                            </p>
                            {cred.detail && (
                              <p className="text-[11px] text-[#6E6053] leading-[1.45]">
                                {cred.detail}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  </aside>

                  {/* RIGHT COLUMN — Spacious Main Column */}
                  <div className="md:pl-7 space-y-6">
                    <section className="space-y-4">
                      <h4
                        style={EDITORIAL_HEADING_FONT}
                        className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#6F4F37]"
                      >
                        Pengalaman
                      </h4>
                      <div className="space-y-4.5">
                        {cvData.experience.map((exp) => (
                          <article key={exp.id} className="space-y-1.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h5 className="text-[13.5px] font-semibold text-[#1B1512] leading-snug">
                                {exp.role}{' '}
                                <span className="font-normal text-[#56483E]">
                                  — {exp.organization}
                                </span>
                              </h5>
                              <span className="text-[11.5px] text-[#736457] shrink-0">
                                {exp.period}
                              </span>
                            </div>
                            <ul className="space-y-1.5 pt-0.5 list-disc pl-4 marker:text-[#8A6D4B]">
                              {exp.highlights.map((bullet) => (
                                <li
                                  key={bullet}
                                  className="text-[12.5px] leading-[1.58] text-[#2F2620]"
                                >
                                  {bullet}
                                </li>
                              ))}
                            </ul>
                          </article>
                        ))}
                      </div>
                    </section>

                    <section className="pt-5 border-t border-[#ECE4D9] space-y-3.5">
                      <h4
                        style={EDITORIAL_HEADING_FONT}
                        className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#6F4F37]"
                      >
                        Proyek Pilihan
                      </h4>
                      <div className="space-y-3.5">
                        {cvData.featuredProjects.map((proj) => (
                          <article key={proj.slug} className="space-y-1">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h5 className="text-[13.5px] font-semibold text-[#1B1512]">
                                {proj.title}
                              </h5>
                              {proj.url ? (
                                <a
                                  href={proj.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[11.5px] text-[#6F4F37] hover:underline"
                                >
                                  {proj.meta}
                                </a>
                              ) : (
                                <span className="text-[11.5px] text-[#736457]">
                                  {proj.meta}
                                </span>
                              )}
                            </div>
                            <p className="text-[12.5px] leading-[1.56] text-[#2F2620]">
                              {proj.summary}
                            </p>
                            <p className="text-[11.5px] text-[#736457]">
                              {proj.stack}
                            </p>
                          </article>
                        ))}
                      </div>
                    </section>

                    <section className="pt-5 border-t border-[#ECE4D9] space-y-3">
                      <h4
                        style={EDITORIAL_HEADING_FONT}
                        className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#6F4F37]"
                      >
                        Organisasi
                      </h4>
                      <div className="space-y-3">
                        {cvData.organizations.map((org) => (
                          <article key={org.id} className="space-y-0.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h5 className="text-[13.5px] font-semibold text-[#1B1512]">
                                {org.organization}
                              </h5>
                              <span className="text-[11.5px] text-[#736457]">
                                {org.rolePeriod}
                              </span>
                            </div>
                            <p className="text-[12.5px] leading-[1.56] text-[#2F2620]">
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
