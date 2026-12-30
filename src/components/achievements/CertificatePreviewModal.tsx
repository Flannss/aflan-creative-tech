import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Download, ExternalLink, FileText, Globe, Loader2, X } from 'lucide-react';
import type { AchievementEntry } from '@/data/achievements';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY } from '@/utils/motion';

interface CertificatePreviewModalProps {
  entry: AchievementEntry | null;
  onClose: () => void;
}

/**
 * Responsive Warm-Glass PDF Document Preview Modal (Certificates & Scientific Publications).
 * Features `.glass-atelier-sheet`, zero-blur header rim, atomic Lenis scroll pause,
 * Escape/backdrop dismissal, external journal/download actions, and clean mobile PDF fallback.
 */
export const CertificatePreviewModal: React.FC<CertificatePreviewModalProps> = ({
  entry,
  onClose,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [slowLoadUrl, setSlowLoadUrl] = useState<string | null>(null);
  const isPdfReady = Boolean(entry?.certificateUrl && loadedUrl === entry.certificateUrl);
  const isSlowLoad = Boolean(
    entry?.certificateUrl && !isPdfReady && slowLoadUrl === entry.certificateUrl,
  );

  useEffect(() => {
    if (!entry?.certificateUrl) return;
    const url = entry.certificateUrl;
    const slowTimer = window.setTimeout(() => {
      setSlowLoadUrl(url);
    }, 2200);
    return () => window.clearTimeout(slowTimer);
  }, [entry?.certificateUrl]);

  useEffect(() => {
    if (!entry?.certificateUrl) return;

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
      resumeScroll();
      window.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current && previousFocusRef.current.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [entry, onClose, pauseScroll, resumeScroll]);

  if (typeof document === 'undefined') {
    return null;
  }

  const isPublication = entry?.category === 'Publikasi Ilmiah';
  const documentTypeLabel = isPublication
    ? 'Pratinjau Publikasi Ilmiah'
    : 'Pratinjau Sertifikat';

  return createPortal(
    <AnimatePresence>
      {entry?.certificateUrl && (
        <motion.div
          key="aflan-certificate-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.14 : 0.25, ease: EASE_LUXURY }}
          onClick={onClose}
          className="fixed inset-0 z-[98] flex items-center justify-center p-3 sm:p-6 md:p-8 bg-[#1B1310]/[0.88] overflow-hidden overscroll-none"
        >
          <motion.div
            key={entry.id}
            role="dialog"
            aria-modal="true"
            aria-label={`${documentTypeLabel}: ${entry.title}`}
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
                : {
                    opacity: 0,
                    y: 8,
                    scale: 0.96,
                    transition: { duration: 0.16, ease: EASE_LUXURY },
                  }
            }
            transition={{
              duration: prefersReducedMotion ? 0.12 : 0.22,
              ease: EASE_LUXURY,
            }}
            data-cursor-tone="dark"
            onClick={(e) => e.stopPropagation()}
            className="glass-atelier-sheet relative w-full max-w-4xl max-h-[88dvh] flex flex-col overflow-hidden rounded-2xl text-ivory will-change-[transform,opacity]"
          >
            {/* Pinned Zero-Blur Specular Header */}
            <div className="glass-inner-rim border-x-0 border-t-0 shrink-0 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-champagne/20">
              <div className="relative z-10 min-w-0 flex-1 space-y-0.5">
                <p className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.16em] text-champagne truncate tabular-nums">
                  {entry.code} · {entry.issuer} · {entry.dateLabel}
                </p>
                <h2 className="font-serif text-base sm:text-xl font-light text-ivory leading-snug line-clamp-2 sm:truncate">
                  {entry.title}
                </h2>
              </div>

              <div className="relative z-10 flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={entry.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="open"
                  className="btn-atelier-primary inline-flex items-center gap-1.5 min-h-[44px] px-3.5 sm:px-4 py-2 rounded-full bg-champagne text-obsidian font-mono text-[10px] sm:text-[11px] tracking-[0.15em] uppercase font-medium hover:bg-ivory transition-colors"
                >
                  <span>Unduh / Buka PDF</span>
                  <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                </a>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup pratinjau dokumen PDF"
                  className="hit-expand-44 size-10 sm:size-11 rounded-full border border-champagne/28 bg-espresso/75 flex items-center justify-center text-champagne hover:bg-champagne hover:text-obsidian transition-colors cursor-pointer"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Archival Document Metadata Ribbon */}
            <div className="shrink-0 px-4 sm:px-6 py-2.5 border-b border-champagne/14 bg-[#241914] flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-champagne/90">
                {entry.status} · {entry.category}
              </span>
              {entry.metadataNotes && entry.metadataNotes.length > 0 ? (
                <span className="font-sans text-xs text-ivory/75 truncate max-w-full sm:max-w-[65%]">
                  {entry.metadataNotes[0].label}: {entry.metadataNotes[0].value}
                </span>
              ) : (
                <span className="font-sans text-xs text-ivory/75 truncate max-w-full sm:max-w-[65%]">
                  {entry.summary}
                </span>
              )}
            </div>

            {/* Responsive Inline PDF Viewer with Smooth Warm-Espresso Loading State */}
            <div data-lenis-prevent className="relative flex-1 min-h-0 bg-[#1B120E]">
              {!isPdfReady && (
                <div
                  aria-live="polite"
                  className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3.5 bg-[#1B120E] px-6 text-center"
                >
                  <Loader2
                    className="size-5 text-[#E5D0AE] animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#E5D0AE]/85">
                    Memuat dokumen PDF...
                  </span>
                  {isSlowLoad && (
                    <div className="space-y-2.5 pt-1 max-w-xs">
                      <p className="font-sans text-xs text-[#B9A38A] leading-relaxed">
                        Pratinjau dokumen butuh waktu lebih lama di browser ini.
                      </p>
                      <a
                        href={entry.certificateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-full border border-[#E5D0AE]/40 bg-[#241914] text-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#1B120E] font-mono text-[10px] tracking-[0.14em] uppercase transition-colors"
                      >
                        <span>Buka Langsung di Tab Baru</span>
                        <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </div>
              )}
              <iframe
                key={entry.certificateUrl}
                src={`${entry.certificateUrl}#view=FitH`}
                title={`Dokumen PDF ${entry.title}`}
                onLoad={() => setLoadedUrl(entry.certificateUrl ?? null)}
                className={`w-full h-[48dvh] sm:h-[60dvh] border-0 bg-[#1B120E] transition-opacity duration-300 ${
                  isPdfReady ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>

            {/* Mobile Fallback Notice & Direct Action Footer */}
            <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-t border-champagne/18 bg-obsidian/70">
              <div className="min-w-0 space-y-0.5">
                <div className="inline-flex items-center gap-2 max-w-full">
                  <FileText className="size-4 text-champagne shrink-0" aria-hidden="true" />
                  <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.12em] text-ivory/85 truncate">
                    {entry.certificateFileName ?? 'dokumen-aflan.pdf'}
                  </span>
                </div>
                <p className="font-sans text-[11px] text-taupe sm:hidden">
                  Jika browser ponsel belum bisa memuat pratinjau langsung, pakai tombol Unduh atau Buka PDF.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {entry.externalUrl && (
                  <a
                    href={entry.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="open"
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full border border-champagne/30 text-ivory hover:border-champagne hover:text-champagne font-mono text-[10px] tracking-[0.14em] uppercase transition-colors shrink-0"
                  >
                    <Globe className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{entry.externalLabel ?? 'Tautan Resmi'}</span>
                    <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                  </a>
                )}
                <a
                  href={entry.certificateUrl}
                  download={entry.certificateFileName}
                  className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full border border-champagne/30 text-champagne hover:border-champagne hover:text-ivory font-mono text-[10px] tracking-[0.14em] uppercase transition-colors shrink-0"
                >
                  <Download className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Unduh PDF</span>
                </a>
                <a
                  href={entry.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="open"
                  className="btn-atelier-ghost hidden sm:inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full border border-champagne/30 text-champagne hover:border-champagne hover:text-ivory font-mono text-[10px] tracking-[0.14em] uppercase transition-colors shrink-0"
                >
                  <span>Buka di Tab Baru</span>
                  <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
