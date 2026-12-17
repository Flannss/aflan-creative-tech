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

const FORMAL_SERIF_STYLE: React.CSSProperties = {
  fontFamily: '"Times New Roman", Times, Georgia, serif',
};

/**
 * Formal Editorial Curriculum Vitae Modal (Matched 1:1 with Downloaded A4 PDF):
 * - Authoritative classic Times New Roman typography with generous line-height & breathing space.
 * - Delicate double-hairline header rule (`1.5px solid #2A201B` + `0.5px solid #C9B9A4`),
 *   subtle `#F7F3EC` left column tint, short 24px bronze section underlines, and zero pill-badges.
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
            className="glass-atelier-sheet w-full max-w-[960px] max-h-[92dvh] rounded-2xl text-ivory overflow-hidden flex flex-col"
          >
            {/* Clean Action Bar */}
            <div className="glass-inner-rim border-x-0 border-t-0 px-4 sm:px-6 py-3 border-b border-champagne/18 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="size-4 text-champagne shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-champagne/85">
                    CURRICULUM VITAE · FORMAL A4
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

            {/* Scrollable Formal Editorial Paper Preview */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-6 md:p-8 bg-[#1A1310]"
            >
              <div
                style={FORMAL_SERIF_STYLE}
                className="mx-auto w-full max-w-[840px] rounded-md bg-[#FCFBF9] text-[#1D1714] border border-[#DED4C7] shadow-[0_22px_60px_rgba(8,5,4,0.55)] p-6 sm:p-10 md:p-12"
              >
                {/* Formal Header with Delicate Double-Hairline Editorial Rule */}
                <header className="pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-[66px] h-[84px] rounded-[5px] overflow-hidden border border-[#C9B9A4] p-[2px] bg-[#FCFBF9] shrink-0">
                      <img
                        src={cvData.portraitPath}
                        alt={`Potret formal ${cvData.identity.fullName}`}
                        className="w-full h-full object-cover object-top rounded-[3px]"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="font-mono text-[9px] tracking-[0.24em] uppercase text-[#8A6D4B]">
                        CURRICULUM VITAE · {cvData.identity.monogram}
                      </p>
                      <h3 className="text-2xl sm:text-[1.85rem] font-bold tracking-[0.01em] leading-[1.08] text-[#1D1714]">
                        {cvData.identity.fullName.toUpperCase()}
                      </h3>
                      <p className="text-[13.5px] italic text-[#5C4E42]">
                        {cvData.identity.positioning}
                      </p>
                    </div>
                  </div>

                  <address className="not-italic text-left sm:text-right text-[12px] leading-[1.58] text-[#352C26] space-y-0.5 shrink-0">
                    <p>
                      <a
                        href={`tel:${cvData.identity.phone}`}
                        className="hover:text-[#8A6D4B] transition-colors"
                      >
                        {cvData.identity.phone}
                      </a>
                      <span className="mx-1.5 text-[#C9B9A4]">·</span>
                      <a
                        href={`mailto:${cvData.identity.email}`}
                        className="hover:text-[#8A6D4B] transition-colors break-all"
                      >
                        {cvData.identity.email}
                      </a>
                    </p>
                    <p className="text-[#66594E]">{cvData.identity.location}</p>
                    <p>
                      <a
                        href={cvData.identity.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#8A6D4B] transition-colors"
                      >
                        {cvData.identity.linkedinLabel}
                      </a>
                    </p>
                    <p>
                      <a
                        href={cvData.identity.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#8A6D4B] transition-colors"
                      >
                        {cvData.identity.githubLabel}
                      </a>
                      <span className="mx-1.5 text-[#C9B9A4]">·</span>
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

                {/* Double-Hairline Editorial Rule */}
                <div aria-hidden="true" className="mb-7 space-y-[2.5px]">
                  <div className="h-[1.5px] w-full bg-[#2A201B]" />
                  <div className="h-[0.5px] w-full bg-[#C9B9A4]" />
                </div>

                {/* Balanced 2-Column Formal Layout (Left #F7F3EC Tint | Right Crisp Paper) */}
                <div className="grid grid-cols-1 md:grid-cols-[minmax(0,33%)_minmax(0,67%)] gap-7 md:gap-8 items-start">
                  {/* LEFT COLUMN — Subtle Warm Paper Tint (#F7F3EC) */}
                  <aside className="bg-[#F7F3EC] rounded-sm p-5 sm:p-6 space-y-6 border border-[#E7DED1]">
                    <section className="space-y-2.5">
                      <div>
                        <h4 className="font-mono text-[9.5px] font-medium tracking-[0.2em] uppercase text-[#6E563B]">
                          Profil
                        </h4>
                        <span aria-hidden="true" className="block w-6 h-[1.5px] bg-[#8A6D4B] mt-1.5" />
                      </div>
                      <p className="text-[13px] leading-[1.58] text-[#2F2620]">
                        {cvData.profileSummary}
                      </p>
                    </section>

                    <section className="space-y-3">
                      <div>
                        <h4 className="font-mono text-[9.5px] font-medium tracking-[0.2em] uppercase text-[#6E563B]">
                          Pendidikan
                        </h4>
                        <span aria-hidden="true" className="block w-6 h-[1.5px] bg-[#8A6D4B] mt-1.5" />
                      </div>
                      <div className="space-y-3.5">
                        {cvData.education.map((edu) => (
                          <div key={edu.id} className="space-y-0.5">
                            <p className="text-[14px] font-bold text-[#1D1714] leading-snug">
                              {edu.institution}
                            </p>
                            <p className="text-[12.5px] text-[#352C26] leading-[1.48]">
                              {edu.detail}
                            </p>
                            <p className="font-mono text-[9.5px] text-[#6E6359]">
                              {edu.period}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="space-y-3">
                      <div>
                        <h4 className="font-mono text-[9.5px] font-medium tracking-[0.2em] uppercase text-[#6E563B]">
                          Keterampilan
                        </h4>
                        <span aria-hidden="true" className="block w-6 h-[1.5px] bg-[#8A6D4B] mt-1.5" />
                      </div>
                      <div className="space-y-3">
                        {cvData.skillLines.map((line) => (
                          <div key={line.id} className="space-y-0.5">
                            <p className="text-[12.5px] font-bold text-[#1D1714]">
                              {line.label}
                            </p>
                            <p className="text-[12.5px] leading-[1.52] text-[#352C26]">
                              {line.items}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="space-y-3">
                      <div>
                        <h4 className="font-mono text-[9.5px] font-medium tracking-[0.2em] uppercase text-[#6E563B]">
                          Sertifikasi &amp; Publikasi
                        </h4>
                        <span aria-hidden="true" className="block w-6 h-[1.5px] bg-[#8A6D4B] mt-1.5" />
                      </div>
                      <div className="space-y-3.5">
                        {cvData.credentials.map((cred) => (
                          <div key={cred.id} className="space-y-0.5">
                            <p className="text-[13.5px] font-bold text-[#1D1714] leading-snug">
                              {cred.title}
                            </p>
                            <p className="text-[12px] italic text-[#5C4E42] leading-[1.45]">
                              {cred.meta}
                            </p>
                            {cred.detail && (
                              <p className="text-[11.5px] text-[#66594E] leading-[1.45]">
                                {cred.detail}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  </aside>

                  {/* RIGHT COLUMN — Spacious Formal Main Column */}
                  <div className="space-y-7 pt-1">
                    <section className="space-y-4">
                      <div>
                        <h4 className="font-mono text-[9.5px] font-medium tracking-[0.2em] uppercase text-[#6E563B]">
                          Pengalaman Profesional &amp; Studio
                        </h4>
                        <span aria-hidden="true" className="block w-6 h-[1.5px] bg-[#8A6D4B] mt-1.5" />
                      </div>
                      <div className="space-y-5">
                        {cvData.experience.map((exp) => (
                          <article key={exp.id} className="space-y-1.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h5 className="text-[15px] font-bold text-[#1D1714] leading-snug">
                                {exp.role}{' '}
                                <span className="font-normal text-[#4B3F36]">
                                  — {exp.organization}
                                </span>
                              </h5>
                              <span className="font-mono text-[9.5px] italic text-[#6E6359] shrink-0">
                                {exp.period}
                              </span>
                            </div>
                            <ul className="space-y-2 pt-0.5">
                              {exp.highlights.map((bullet) => (
                                <li
                                  key={bullet}
                                  className="flex items-start gap-2.5 text-[13px] leading-[1.56] text-[#2F2620]"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="mt-[9px] w-1.5 h-px bg-[#8A6D4B] shrink-0"
                                  />
                                  <span>{bullet}</span>
                                </li>
                              ))}
                            </ul>
                          </article>
                        ))}
                      </div>
                    </section>

                    <section className="pt-5 border-t border-[#E5DDD2] space-y-4">
                      <div>
                        <h4 className="font-mono text-[9.5px] font-medium tracking-[0.2em] uppercase text-[#6E563B]">
                          Proyek Pilihan
                        </h4>
                        <span aria-hidden="true" className="block w-6 h-[1.5px] bg-[#8A6D4B] mt-1.5" />
                      </div>
                      <div className="space-y-3.5">
                        {cvData.featuredProjects.map((proj) => (
                          <article key={proj.slug} className="space-y-1">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h5 className="text-[14.5px] font-bold text-[#1D1714]">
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
                            <p className="text-[13px] leading-[1.54] text-[#2F2620]">
                              {proj.summary}
                            </p>
                            <p className="font-mono text-[9.5px] text-[#6E6359]">
                              {proj.stack}
                            </p>
                          </article>
                        ))}
                      </div>
                    </section>

                    <section className="pt-5 border-t border-[#E5DDD2] space-y-3.5">
                      <div>
                        <h4 className="font-mono text-[9.5px] font-medium tracking-[0.2em] uppercase text-[#6E563B]">
                          Organisasi
                        </h4>
                        <span aria-hidden="true" className="block w-6 h-[1.5px] bg-[#8A6D4B] mt-1.5" />
                      </div>
                      <div className="space-y-3">
                        {cvData.organizations.map((org) => (
                          <article key={org.id} className="space-y-0.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h5 className="text-[14.5px] font-bold text-[#1D1714]">
                                {org.organization}
                              </h5>
                              <span className="font-mono text-[9.5px] italic text-[#6E6359]">
                                {org.rolePeriod}
                              </span>
                            </div>
                            <p className="text-[13px] leading-[1.54] text-[#2F2620]">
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
