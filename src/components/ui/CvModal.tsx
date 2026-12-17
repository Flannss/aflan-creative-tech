import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { cvData } from '@/data/cv';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY } from '@/utils/motion';

interface CvModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Minimalist Swiss-Editorial Curriculum Vitae Modal:
 * - 90% clean warm paper (`#FCFBF9`) + 10% Espresso ink (`#1D1714`) & `#E5DDD2` hairlines.
 * - Zero dark header block, zero pill-badges, zero tag-box clutter.
 * - 1:1 visual parity with the downloadable 1-page A4 vector PDF.
 */
export const CvModal: React.FC<CvModalProps> = ({ open, onClose }) => {
  const prefersReducedMotion = useReducedMotion();
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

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
      window.removeEventListener('keydown', handleKeyDown);
      resumeScroll();
      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [onClose, open, pauseScroll, resumeScroll]);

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
          className="fixed inset-0 z-[90] flex items-center justify-center p-2.5 sm:p-5 md:p-7 bg-[#16100D]/[0.84]"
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
            className="glass-atelier-sheet w-full max-w-[940px] max-h-[92dvh] rounded-2xl text-ivory overflow-hidden flex flex-col"
          >
            {/* Clean Action Bar */}
            <div className="glass-inner-rim border-x-0 border-t-0 px-4 sm:px-6 py-3 border-b border-champagne/18 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="size-4 text-champagne shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-champagne/85">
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
                  data-cursor-label="PDF"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-champagne text-obsidian font-mono text-[10px] tracking-[0.16em] uppercase font-medium hover:bg-ivory active:scale-[0.97] transition-all"
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  <span>Unduh PDF</span>
                </a>
                <a
                  href={cvData.pdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="OPEN"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full border border-champagne/30 bg-espresso/55 text-champagne font-mono text-[10px] tracking-[0.15em] uppercase hover:border-champagne hover:text-ivory active:scale-[0.97] transition-all"
                >
                  <span>Buka Tab Baru</span>
                  <ExternalLink className="size-3" aria-hidden="true" />
                </a>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup pratinjau CV"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full border border-champagne/25 bg-obsidian/70 text-champagne/90 hover:text-ivory hover:border-champagne font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Tutup</span>
                </button>
              </div>
            </div>

            {/* Scrollable Swiss-Editorial Paper Sheet */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5 md:p-7 bg-[#1A1310]"
            >
              <div className="mx-auto w-full max-w-[820px] rounded-lg bg-[#FCFBF9] text-[#1D1714] border border-[#E5DDD2] shadow-[0_22px_60px_rgba(8,5,4,0.55)] p-5 sm:p-8 md:p-10">
                {/* Clean Paper Masthead (No Dark Block, No Pills) */}
                <header className="pb-5 mb-6 border-b border-[#E5DDD2] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-[64px] h-[80px] rounded-[6px] overflow-hidden border border-[#E5DDD2] bg-[#F3EFE8] shrink-0">
                      <img
                        src={cvData.portraitPath}
                        alt={`Potret formal ${cvData.identity.fullName}`}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <h3 className="font-serif text-2xl sm:text-[1.85rem] font-medium tracking-[-0.01em] leading-[1.08] text-[#1D1714]">
                        {cvData.identity.fullName.toUpperCase()}
                      </h3>
                      <p className="font-sans text-xs sm:text-[13px] text-[#6E6359]">
                        {cvData.identity.positioning}
                      </p>
                    </div>
                  </div>

                  <address className="not-italic text-left sm:text-right font-sans text-[11.5px] leading-[1.6] text-[#3A312B] space-y-0.5 shrink-0">
                    <p className="tabular-nums">
                      <a
                        href={`tel:${cvData.identity.phone}`}
                        className="hover:text-[#8A6D4B] transition-colors"
                      >
                        {cvData.identity.phone}
                      </a>
                    </p>
                    <p>
                      <a
                        href={`mailto:${cvData.identity.email}`}
                        className="hover:text-[#8A6D4B] transition-colors break-all"
                      >
                        {cvData.identity.email}
                      </a>
                    </p>
                    <p className="text-[#6E6359]">{cvData.identity.location}</p>
                    <p>
                      <a
                        href={cvData.identity.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#8A6D4B] transition-colors"
                      >
                        {cvData.identity.githubLabel}
                      </a>
                      <span className="mx-1.5 text-[#C9BEB0]">·</span>
                      <a
                        href={cvData.identity.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#8A6D4B] transition-colors"
                      >
                        {cvData.identity.portfolioLabel}
                      </a>
                    </p>
                  </address>
                </header>

                {/* Asymmetric 2-Column Swiss Grid (32% Left | 68% Right, 1px Vertical Divider) */}
                <div className="grid grid-cols-1 md:grid-cols-[minmax(0,32%)_minmax(0,68%)] gap-6 md:gap-0">
                  {/* LEFT COLUMN (32%) */}
                  <aside className="md:pr-5 md:border-r md:border-[#E5DDD2] space-y-6 pb-6 md:pb-0 border-b md:border-b-0 border-[#E5DDD2]">
                    <section className="space-y-2">
                      <h4 className="font-mono text-[10px] font-medium tracking-[0.2em] uppercase text-[#8A6D4B]">
                        Profil
                      </h4>
                      <p className="font-sans text-[12px] leading-[1.6] text-[#3A312B]">
                        {cvData.profileSummary}
                      </p>
                    </section>

                    <section className="space-y-3">
                      <h4 className="font-mono text-[10px] font-medium tracking-[0.2em] uppercase text-[#8A6D4B]">
                        Pendidikan
                      </h4>
                      <div className="space-y-3">
                        {cvData.education.map((edu) => (
                          <div key={edu.id} className="space-y-0.5">
                            <p className="font-serif text-[14.5px] font-medium text-[#1D1714] leading-snug">
                              {edu.institution}
                            </p>
                            <p className="font-sans text-[11.5px] text-[#3A312B] leading-snug">
                              {edu.detail}
                            </p>
                            <p className="font-mono text-[9.5px] tracking-[0.1em] text-[#6E6359]">
                              {edu.period}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="space-y-2.5">
                      <h4 className="font-mono text-[10px] font-medium tracking-[0.2em] uppercase text-[#8A6D4B]">
                        Keterampilan
                      </h4>
                      <div className="space-y-2.5">
                        {cvData.skillLines.map((line) => (
                          <div key={line.id} className="space-y-0.5">
                            <p className="font-sans text-[11px] font-semibold text-[#1D1714]">
                              {line.label}
                            </p>
                            <p className="font-sans text-[11.5px] leading-[1.55] text-[#3A312B]">
                              {line.items}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="space-y-3">
                      <h4 className="font-mono text-[10px] font-medium tracking-[0.2em] uppercase text-[#8A6D4B]">
                        Sertifikasi &amp; Publikasi
                      </h4>
                      <div className="space-y-3">
                        {cvData.credentials.map((cred) => (
                          <div key={cred.id} className="space-y-0.5">
                            <p className="font-serif text-[13.5px] font-medium text-[#1D1714] leading-snug">
                              {cred.title}
                            </p>
                            <p className="font-sans text-[11px] text-[#6E6359] leading-snug">
                              {cred.meta}
                            </p>
                            {cred.detail && (
                              <p className="font-sans text-[10.5px] text-[#6E6359]">
                                {cred.detail}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  </aside>

                  {/* RIGHT COLUMN (68%) */}
                  <div className="md:pl-6 space-y-6">
                    <section className="space-y-4">
                      <h4 className="font-mono text-[10px] font-medium tracking-[0.2em] uppercase text-[#8A6D4B]">
                        Pengalaman
                      </h4>
                      <div className="space-y-4">
                        {cvData.experience.map((exp) => (
                          <article key={exp.id} className="space-y-1.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h5 className="font-serif text-[15.5px] font-medium text-[#1D1714] leading-snug">
                                {exp.role} ·{' '}
                                <span className="text-[#3A312B]">{exp.organization}</span>
                              </h5>
                              <span className="font-mono text-[9.5px] italic text-[#6E6359] shrink-0">
                                {exp.period}
                              </span>
                            </div>
                            <ul className="space-y-1">
                              {exp.highlights.map((bullet) => (
                                <li
                                  key={bullet}
                                  className="flex items-start gap-2 font-sans text-[11.8px] leading-[1.55] text-[#3A312B]"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="mt-[7px] w-1.5 h-px bg-[#8A6D4B] shrink-0"
                                  />
                                  <span>{bullet}</span>
                                </li>
                              ))}
                            </ul>
                          </article>
                        ))}
                      </div>
                    </section>

                    <section className="pt-4 border-t border-[#E5DDD2] space-y-3">
                      <h4 className="font-mono text-[10px] font-medium tracking-[0.2em] uppercase text-[#8A6D4B]">
                        Proyek Pilihan
                      </h4>
                      <div className="space-y-3">
                        {cvData.featuredProjects.map((proj) => (
                          <article key={proj.slug} className="space-y-0.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h5 className="font-serif text-[14.5px] font-medium text-[#1D1714]">
                                {proj.title}
                              </h5>
                              {proj.url ? (
                                <a
                                  href={proj.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-mono text-[9.5px] text-[#8A6D4B] hover:underline"
                                >
                                  {proj.meta}
                                </a>
                              ) : (
                                <span className="font-mono text-[9.5px] italic text-[#6E6359]">
                                  {proj.meta}
                                </span>
                              )}
                            </div>
                            <p className="font-sans text-[11.5px] leading-[1.5] text-[#3A312B]">
                              {proj.summary}
                            </p>
                            <p className="font-mono text-[9.5px] text-[#6E6359]">
                              {proj.stack}
                            </p>
                          </article>
                        ))}
                      </div>
                    </section>

                    <section className="pt-4 border-t border-[#E5DDD2] space-y-3">
                      <h4 className="font-mono text-[10px] font-medium tracking-[0.2em] uppercase text-[#8A6D4B]">
                        Organisasi
                      </h4>
                      <div className="space-y-2.5">
                        {cvData.organizations.map((org) => (
                          <article key={org.id} className="space-y-0.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h5 className="font-serif text-[14.5px] font-medium text-[#1D1714]">
                                {org.organization}
                              </h5>
                              <span className="font-mono text-[9.5px] italic text-[#6E6359]">
                                {org.rolePeriod}
                              </span>
                            </div>
                            <p className="font-sans text-[11.5px] leading-[1.5] text-[#3A312B]">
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
