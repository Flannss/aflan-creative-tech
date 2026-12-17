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
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Users,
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
          className="fixed inset-0 z-[90] flex items-center justify-center p-2.5 sm:p-5 md:p-7 bg-[#150E0B]/[0.86]"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="aflan-cv-modal-title"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.985 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.99 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.12 : 0.3,
              ease: EASE_LUXURY,
            }}
            onClick={(e) => e.stopPropagation()}
            className="glass-atelier-sheet w-full max-w-[960px] max-h-[92dvh] rounded-2xl text-ivory overflow-hidden flex flex-col"
          >
            {/* Compact Top Action Bar */}
            <div className="glass-inner-rim border-x-0 border-t-0 px-4 sm:px-6 py-3 border-b border-champagne/20 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="size-8 rounded-lg bg-[#7A2029]/45 border border-champagne/35 flex items-center justify-center text-champagne shrink-0">
                  <FileText className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-champagne">
                    EDITORIAL CURRICULUM VITAE · {cvData.identity.monogram}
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
                  <span>Unduh CV (PDF)</span>
                </a>
                <a
                  href={cvData.pdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="OPEN"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full border border-champagne/30 bg-espresso/60 text-champagne font-mono text-[10px] tracking-[0.15em] uppercase hover:border-champagne hover:text-ivory active:scale-[0.97] transition-all"
                >
                  <span>Buka PDF</span>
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

            {/* Scrollable Paper Sheet Preview (Matched 1:1 with Vector A4 PDF) */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5 md:p-6 bg-[#1A1310]"
            >
              <div className="mx-auto w-full max-w-[840px] rounded-xl overflow-hidden border border-champagne/28 shadow-[0_24px_64px_rgba(8,5,4,0.65)] bg-[#FCF9F4] text-[#211814]">
                {/* Architectural Espresso Header Band with Framed Portrait */}
                <header className="relative bg-[#211814] text-[#F6F1E9] px-5 sm:px-8 py-6 sm:py-7 border-b-[3px] border-[#7A2029]">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-6">
                    <div className="relative size-22 sm:size-26 rounded-xl overflow-hidden border-2 border-[#DFC8A6]/75 bg-[#2B1D17] shadow-[0_12px_28px_rgba(8,5,4,0.45)] shrink-0">
                      <img
                        src={cvData.portraitPath}
                        alt={`Potret ${cvData.identity.fullName}`}
                        className="w-full h-full object-cover object-[50%_16%]"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.22em] uppercase text-[#DFC8A6]">
                          CURRICULUM VITAE · {cvData.identity.monogram}
                        </span>
                        <span className="font-mono text-[9px] tracking-[0.18em] uppercase text-[#B98D61]">
                          PURWOKERTO · INDONESIA
                        </span>
                      </div>
                      <h3 className="font-serif text-2xl sm:text-3xl md:text-[2.15rem] font-semibold tracking-tight leading-[1.06] text-[#F6F1E9]">
                        {cvData.identity.fullName}
                      </h3>
                      <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.14em] uppercase text-[#DFC8A6]/95">
                        {cvData.identity.positioning}
                      </p>
                    </div>
                  </div>
                </header>

                {/* True 2-Column Editorial Sheet (~33% Warm Sand | ~67% Crisp Ivory) */}
                <div className="grid grid-cols-1 md:grid-cols-[minmax(0,33%)_minmax(0,67%)]">
                  {/* LEFT SIDEBAR — Warm Sand (#F3ECE1) */}
                  <aside className="bg-[#F3ECE1] text-[#211814] p-5 sm:p-6 space-y-6 border-b md:border-b-0 md:border-r border-[#D6C4AC]">
                    {/* Tentang Saya */}
                    <section className="space-y-2">
                      <h4 className="font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#7A2029] pb-1.5 border-b border-[#D6C4AC]">
                        Tentang Saya
                      </h4>
                      <p className="font-sans text-[12px] leading-[1.6] text-[#2E231D]">
                        {cvData.aboutSummary}
                      </p>
                    </section>

                    {/* Kontak */}
                    <section className="space-y-2.5">
                      <h4 className="font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#7A2029] pb-1.5 border-b border-[#D6C4AC]">
                        Kontak
                      </h4>
                      <ul className="space-y-2 font-sans text-[11.5px] text-[#2E231D]">
                        <li className="flex items-start gap-2">
                          <Phone className="size-3.5 text-[#8A6D4B] mt-0.5 shrink-0" aria-hidden="true" />
                          <a
                            href={`tel:${cvData.identity.phone}`}
                            className="hover:text-[#7A2029] transition-colors tabular-nums"
                          >
                            {cvData.identity.phone}
                          </a>
                        </li>
                        <li className="flex items-start gap-2">
                          <Mail className="size-3.5 text-[#8A6D4B] mt-0.5 shrink-0" aria-hidden="true" />
                          <a
                            href={`mailto:${cvData.identity.email}`}
                            className="hover:text-[#7A2029] transition-colors break-all"
                          >
                            {cvData.identity.email}
                          </a>
                        </li>
                        <li className="flex items-start gap-2">
                          <MapPin className="size-3.5 text-[#8A6D4B] mt-0.5 shrink-0" aria-hidden="true" />
                          <span>{cvData.identity.location}</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Code2 className="size-3.5 text-[#8A6D4B] mt-0.5 shrink-0" aria-hidden="true" />
                          <a
                            href={cvData.identity.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-[#7A2029] transition-colors"
                          >
                            {cvData.identity.githubLabel}
                          </a>
                        </li>
                        <li className="flex items-start gap-2">
                          <Globe className="size-3.5 text-[#8A6D4B] mt-0.5 shrink-0" aria-hidden="true" />
                          <a
                            href={cvData.identity.portfolioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-[#7A2029] transition-colors"
                          >
                            {cvData.identity.portfolioLabel}
                          </a>
                        </li>
                      </ul>
                    </section>

                    {/* Pendidikan */}
                    <section className="space-y-3">
                      <h4 className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#7A2029] pb-1.5 border-b border-[#D6C4AC] w-full">
                        <GraduationCap className="size-3.5" aria-hidden="true" />
                        <span>Pendidikan</span>
                      </h4>
                      <div className="space-y-3.5">
                        {cvData.education.map((edu) => (
                          <div key={edu.id} className="space-y-0.5">
                            <p className="font-serif text-[14.5px] font-semibold text-[#211814] leading-snug">
                              {edu.institution}
                            </p>
                            <p className="font-sans text-[11.5px] font-medium text-[#7A2029]">
                              {edu.program}
                            </p>
                            {edu.faculty && (
                              <p className="font-sans text-[11px] text-[#5F4E41]">
                                {edu.faculty}
                              </p>
                            )}
                            <p className="font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#8A6D4B]">
                              {edu.period}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Keterampilan Terkelompok */}
                    <section className="space-y-3">
                      <h4 className="font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#7A2029] pb-1.5 border-b border-[#D6C4AC]">
                        Keterampilan
                      </h4>
                      <div className="space-y-2.5">
                        {cvData.skillGroups.map((group) => (
                          <div key={group.id} className="space-y-1">
                            <p className="font-mono text-[9.5px] font-semibold tracking-[0.14em] uppercase text-[#6E4F3A]">
                              {group.title}
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {group.items.map((item) => (
                                <span
                                  key={item}
                                  className="px-2 py-0.5 rounded bg-[#FCF9F4] border border-[#D6C4AC] font-sans text-[10.5px] text-[#2B1D17]"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Sertifikasi & Publikasi */}
                    <section className="space-y-3">
                      <h4 className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[#7A2029] pb-1.5 border-b border-[#D6C4AC] w-full">
                        <Award className="size-3.5" aria-hidden="true" />
                        <span>Sertifikasi &amp; Publikasi</span>
                      </h4>
                      <div className="space-y-3">
                        {cvData.credentials.map((cred) => (
                          <div key={cred.id} className="space-y-0.5">
                            <p className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#8A6D4B]">
                              {cred.type} · {cred.dateLabel}
                            </p>
                            <p className="font-serif text-[13.5px] font-semibold text-[#211814] leading-snug">
                              {cred.title}
                            </p>
                            <p className="font-sans text-[11px] text-[#5F4E41] leading-snug">
                              {cred.issuer}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>
                  </aside>

                  {/* RIGHT MAIN COLUMN — Crisp Ivory (#FCF9F4) */}
                  <div className="bg-[#FCF9F4] text-[#211814] p-5 sm:p-7 space-y-6">
                    {/* Pengalaman Profesional & Magang */}
                    <section className="space-y-4">
                      <h4 className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold tracking-[0.2em] uppercase text-[#7A2029] pb-1.5 border-b border-[#D6C4AC] w-full">
                        <Briefcase className="size-3.5" aria-hidden="true" />
                        <span>Pengalaman Profesional &amp; Magang</span>
                      </h4>

                      <div className="space-y-4">
                        {cvData.experience.map((exp) => (
                          <article key={exp.id} className="space-y-1.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h5 className="font-serif text-[16px] font-semibold text-[#211814] leading-snug">
                                {exp.role}
                              </h5>
                              <span className="font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#8A6D4B]">
                                {exp.period}
                              </span>
                            </div>
                            <p className="font-sans text-[12px] font-medium text-[#7A2029]">
                              {exp.organization} · {exp.location}
                            </p>
                            <ul className="space-y-1 pt-0.5">
                              {exp.highlights.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2 font-sans text-[12px] text-[#2E231D] leading-[1.55]"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="mt-[6px] size-1.5 rotate-45 bg-[#8A6D4B] shrink-0"
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </article>
                        ))}
                      </div>
                    </section>

                    {/* Proyek Terverifikasi */}
                    <section className="space-y-3.5">
                      <h4 className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold tracking-[0.2em] uppercase text-[#7A2029] pb-1.5 border-b border-[#D6C4AC] w-full">
                        <Code2 className="size-3.5" aria-hidden="true" />
                        <span>Proyek Terverifikasi</span>
                      </h4>

                      <div className="space-y-3">
                        {cvData.featuredProjects.map((proj) => (
                          <article
                            key={proj.slug}
                            className="rounded-lg border border-[#E5D8C5] bg-[#FAF5EC]/70 px-3.5 py-2.5 space-y-1"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h5 className="font-serif text-[15px] font-semibold text-[#211814]">
                                {proj.title}
                              </h5>
                              <span className="font-mono text-[9px] tracking-[0.13em] uppercase text-[#8A6D4B]">
                                {proj.status}
                              </span>
                            </div>
                            <p className="font-sans text-[11.5px] text-[#2E231D] leading-[1.5]">
                              {proj.summary}
                            </p>
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                              <span className="font-mono text-[9.5px] text-[#6E4F3A]">
                                {proj.stack.slice(0, 4).join(' · ')}
                              </span>
                              {proj.url && (
                                <a
                                  href={proj.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#7A2029] hover:underline"
                                >
                                  <span>Live</span>
                                  <ArrowUpRight className="size-3" aria-hidden="true" />
                                </a>
                              )}
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>

                    {/* Pengalaman Organisasi */}
                    <section className="space-y-3.5">
                      <h4 className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold tracking-[0.2em] uppercase text-[#7A2029] pb-1.5 border-b border-[#D6C4AC] w-full">
                        <Users className="size-3.5" aria-hidden="true" />
                        <span>Pengalaman Organisasi &amp; Kepanitiaan</span>
                      </h4>

                      <div className="space-y-3">
                        {cvData.organizations.map((org) => (
                          <article key={org.id} className="space-y-1">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h5 className="font-serif text-[15px] font-semibold text-[#211814]">
                                {org.role} · {org.organization}
                              </h5>
                              <span className="font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#8A6D4B]">
                                {org.period}
                              </span>
                            </div>
                            <ul className="space-y-1">
                              {org.highlights.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2 font-sans text-[11.5px] text-[#2E231D] leading-[1.5]"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="mt-[6px] size-1.5 rotate-45 bg-[#8A6D4B] shrink-0"
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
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
