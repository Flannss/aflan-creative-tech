import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Code2,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import { cvData } from '@/data/cv';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY } from '@/utils/motion';

interface CvModalProps {
  open: boolean;
  onClose: () => void;
}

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
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.24, ease: EASE_LUXURY }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-5 md:p-8 bg-[#18100D]/[0.84]"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="aflan-cv-modal-title"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.985 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.12 : 0.3,
              ease: EASE_LUXURY,
            }}
            onClick={(e) => e.stopPropagation()}
            className="glass-atelier-sheet w-full max-w-4xl max-h-[90dvh] rounded-2xl text-ivory overflow-hidden flex flex-col"
          >
            {/* Top Sticky Action Header */}
            <div className="glass-inner-rim border-x-0 border-t-0 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-champagne/20 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="size-8 rounded-lg bg-[#7A2029]/45 border border-champagne/35 flex items-center justify-center text-champagne shrink-0">
                  <FileText className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-champagne">
                    CURRICULUM VITAE · {cvData.identity.monogram}
                  </p>
                  <h2
                    id="aflan-cv-modal-title"
                    className="font-serif text-lg sm:text-xl text-ivory truncate"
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
                  <span>Unduh CV (PDF)</span>
                </a>
                <a
                  href={cvData.pdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="OPEN"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full border border-champagne/30 bg-espresso/60 text-champagne font-mono text-[10px] tracking-[0.15em] uppercase hover:border-champagne hover:text-ivory active:scale-[0.97] transition-all"
                >
                  <span>Buka Tab Baru</span>
                  <ExternalLink className="size-3" aria-hidden="true" />
                </a>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup pratinjau CV"
                  className="inline-flex items-center justify-center size-10 rounded-full border border-champagne/25 bg-obsidian/70 text-champagne/85 hover:text-ivory hover:border-champagne transition-colors cursor-pointer"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Scrollable Editorial Resume Sheet */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-7 md:px-9 py-6 sm:py-8 space-y-8"
            >
              {/* Identity Banner */}
              <header className="pb-6 border-b border-champagne/20 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl font-light text-ivory tracking-tight">
                      {cvData.identity.fullName}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] sm:text-xs tracking-[0.15em] uppercase text-champagne">
                      {cvData.identity.positioning}
                    </p>
                  </div>
                  <span className="inline-flex items-center self-start sm:self-auto px-3 py-1 rounded-full border border-champagne/30 bg-[#7A2029]/30 font-mono text-[10px] tracking-[0.18em] uppercase text-champagne">
                    ATS-READY · PDF
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-ivory/80 font-sans">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-champagne shrink-0" aria-hidden="true" />
                    {cvData.identity.location}
                  </span>
                  <a
                    href={`mailto:${cvData.identity.email}`}
                    className="inline-flex items-center gap-1.5 hover:text-champagne transition-colors"
                  >
                    <Mail className="size-3.5 text-champagne shrink-0" aria-hidden="true" />
                    {cvData.identity.email}
                  </a>
                  <a
                    href={`tel:${cvData.identity.phone}`}
                    className="inline-flex items-center gap-1.5 hover:text-champagne transition-colors tabular-nums"
                  >
                    <Phone className="size-3.5 text-champagne shrink-0" aria-hidden="true" />
                    {cvData.identity.phone}
                  </a>
                  <a
                    href={cvData.identity.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-champagne transition-colors"
                  >
                    <span>{cvData.identity.githubLabel}</span>
                    <ArrowUpRight className="size-3 text-champagne" aria-hidden="true" />
                  </a>
                  <a
                    href={cvData.identity.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-champagne transition-colors"
                  >
                    <span>{cvData.identity.portfolioLabel}</span>
                    <ArrowUpRight className="size-3 text-champagne" aria-hidden="true" />
                  </a>
                </div>
              </header>

              {/* Professional Summary */}
              <section className="space-y-2.5">
                <h4 className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-champagne">
                  01 · Ringkasan Profesional
                </h4>
                <p className="font-sans text-sm leading-relaxed text-ivory/85">
                  {cvData.summary}
                </p>
              </section>

              {/* Experience */}
              <section className="space-y-4">
                <h4 className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-champagne">
                  <Briefcase className="size-3.5" aria-hidden="true" />
                  02 · Pengalaman Profesional &amp; Studio
                </h4>
                <div className="space-y-4">
                  {cvData.experience.map((exp) => (
                    <article
                      key={exp.id}
                      className="rounded-xl border border-champagne/16 bg-obsidian/55 p-4 sm:p-5 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <h5 className="font-serif text-lg sm:text-xl text-ivory">
                            {exp.role}
                          </h5>
                          <p className="font-sans text-xs sm:text-sm text-champagne/90">
                            {exp.organization} · {exp.location}
                          </p>
                        </div>
                        <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-taupe">
                          {exp.period}
                        </span>
                      </div>
                      <p className="font-sans text-xs sm:text-sm text-ivory/80 leading-relaxed">
                        {exp.summary}
                      </p>
                      <ul className="space-y-1.5 pt-1">
                        {exp.highlights.map((bullet) => (
                          <li
                            key={bullet}
                            className="flex items-start gap-2 font-sans text-xs text-ivory/75 leading-relaxed"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-1.5 size-1.5 rotate-45 bg-champagne/75 shrink-0"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </section>

              {/* Education */}
              <section className="space-y-4">
                <h4 className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-champagne">
                  <GraduationCap className="size-3.5" aria-hidden="true" />
                  03 · Pendidikan
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {cvData.education.map((edu) => (
                    <article
                      key={edu.id}
                      className="rounded-xl border border-champagne/16 bg-obsidian/55 p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h5 className="font-serif text-lg text-ivory leading-snug">
                          {edu.institution}
                        </h5>
                        <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-taupe shrink-0">
                          {edu.period}
                        </span>
                      </div>
                      <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-champagne">
                        {edu.program}
                      </p>
                      <ul className="space-y-1 pt-1">
                        {edu.notes.map((note) => (
                          <li
                            key={note}
                            className="font-sans text-xs text-ivory/75 leading-relaxed"
                          >
                            {note}
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </section>

              {/* Featured Projects */}
              <section className="space-y-4">
                <h4 className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-champagne">
                  <Code2 className="size-3.5" aria-hidden="true" />
                  04 · Proyek Pilihan Terverifikasi
                </h4>
                <div className="space-y-3">
                  {cvData.featuredProjects.map((proj) => (
                    <article
                      key={proj.slug}
                      className="rounded-xl border border-champagne/14 bg-obsidian/45 p-4 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h5 className="font-serif text-base sm:text-lg text-ivory">
                          {proj.title}
                        </h5>
                        <span className="font-mono text-[9px] tracking-[0.15em] uppercase text-champagne/85">
                          {proj.status}
                        </span>
                      </div>
                      <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-taupe">
                        {proj.role}
                      </p>
                      <p className="font-sans text-xs text-ivory/80 leading-relaxed">
                        {proj.summary}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <p className="font-mono text-[10px] text-champagne/75">
                          {proj.stack.slice(0, 5).join(' · ')}
                        </p>
                        {proj.url && (
                          <a
                            href={proj.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-champagne hover:text-ivory transition-colors"
                          >
                            <span>Kunjungi</span>
                            <ArrowUpRight className="size-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* Certification & Publication */}
              <section className="space-y-4">
                <h4 className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-champagne">
                  <Award className="size-3.5" aria-hidden="true" />
                  05 · Sertifikasi &amp; Publikasi Ilmiah
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {cvData.credentials.map((cred) => (
                    <article
                      key={cred.id}
                      className="rounded-xl border border-champagne/16 bg-obsidian/55 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-champagne">
                          {cred.type}
                        </span>
                        <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-taupe">
                          {cred.dateLabel}
                        </span>
                      </div>
                      <h5 className="font-serif text-base sm:text-lg text-ivory leading-snug">
                        {cred.title}
                      </h5>
                      <p className="font-sans text-xs text-champagne/85">{cred.issuer}</p>
                      <p className="font-sans text-xs text-ivory/75 leading-relaxed">
                        {cred.summary}
                      </p>
                    </article>
                  ))}
                </div>
              </section>

              {/* Core Technical Stack */}
              <section className="space-y-3 pb-2">
                <h4 className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-champagne">
                  06 · Kapabilitas &amp; Stack Teknis
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {cvData.technicalStack.map((group) => (
                    <div
                      key={group.id}
                      className="rounded-xl border border-champagne/14 bg-obsidian/45 p-3.5 space-y-1.5"
                    >
                      <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-champagne">
                        {group.title}
                      </p>
                      <p className="font-sans text-xs text-ivory/80 leading-relaxed">
                        {group.items.join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
