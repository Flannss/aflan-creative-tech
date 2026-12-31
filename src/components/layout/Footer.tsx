import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowUp, ArrowUpRight, Copy, FileText, Search } from 'lucide-react';
import { personalData } from '@/data/personal';
import { contactData } from '@/data/contact';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { useToast } from '@/hooks/useToast';
import { copyTextSafely } from '@/utils/clipboard';
import { EASE_LUXURY } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface FooterProps {
  onOpenCommandPalette?: () => void;
  onOpenCv?: () => void;
  hideTopCta?: boolean;
}

const EXPLORE_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Journey', to: '/journey' },
  { label: 'Projects', to: '/projects' },
] as const;

const DISCOVER_LINKS = [
  { label: 'Skills', to: '/skills' },
  { label: 'Creative Lab', to: '/lab' },
  { label: 'Games', to: '/games' },
  { label: 'Honors', to: '/achievements' },
] as const;

const DEFAULT_WORDMARK_VIEWBOX = '0 0 560 128';

function getPurwokertoWibTime(): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: personalData.timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
      .format(new Date())
      .replace('.', ':');
  } catch {
    return '--:--';
  }
}

/**
 * Serene Low-Contrast Atmospheric Parallax Footer (`#1B120E`):
 * - Upper 12-col split: warm closing statement + actions on left, 3 borderless hairline columns on right.
 * - Precision `getBBox()` SVG `AFLAN` wordmark calibrated after `document.fonts.ready`
 *   (pre-measured default viewBox prevents layout shift), paired with a circular blind-deboss
 *   `AMDZ · 2026` atelier stamp toggling a concise maker's colophon note.
 */
const FooterComponent: React.FC<FooterProps> = ({
  onOpenCommandPalette,
  onOpenCv,
}) => {
  const footerRef = useRef<HTMLElement | null>(null);
  const wordmarkTextRef = useRef<SVGTextElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const disableMotion = Boolean(prefersReducedMotion);
  const { scrollTo } = useSmoothScroll();
  const { showToast } = useToast();

  const [copied, setCopied] = useState(false);
  const [stampOpen, setStampOpen] = useState(false);
  const [wordmarkHovered, setWordmarkHovered] = useState(false);
  const [wordmarkViewBox, setWordmarkViewBox] = useState<string>(DEFAULT_WORDMARK_VIEWBOX);
  const [wibTime, setWibTime] = useState<string>(() => getPurwokertoWibTime());
  const copyTimerRef = useRef<number | null>(null);
  const currentYear = new Date().getFullYear();

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });

  const stageY = useTransform(scrollYProgress, [0, 1], disableMotion ? [0, 0] : [-22, 0]);
  const stageOpacity = useTransform(
    scrollYProgress,
    [0, 0.85],
    disableMotion ? [1, 1] : [0.76, 1],
  );
  const wordmarkY = useTransform(scrollYProgress, [0.15, 1], disableMotion ? [0, 0] : [12, 0]);

  useEffect(() => {
    const clockInterval = window.setInterval(() => {
      setWibTime(getPurwokertoWibTime());
    }, 30_000);

    return () => {
      window.clearInterval(clockInterval);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Precision edge-to-edge SVG measurement via `getBBox()` after fonts settle
  useEffect(() => {
    let cancelled = false;

    const measureWordmark = () => {
      if (cancelled || !wordmarkTextRef.current) return;
      try {
        const bbox = wordmarkTextRef.current.getBBox();
        if (bbox.width > 10 && bbox.height > 10) {
          const padX = 4;
          const padY = 4;
          setWordmarkViewBox(
            `${(bbox.x - padX).toFixed(1)} ${(bbox.y - padY).toFixed(1)} ${(bbox.width + padX * 2).toFixed(1)} ${(bbox.height + padY * 2).toFixed(1)}`,
          );
        }
      } catch {
        // Keep safe pre-measured viewBox fallback
      }
    };

    const fontReady = document.fonts?.ready;
    if (fontReady) {
      void fontReady.then(() => {
        window.requestAnimationFrame(measureWordmark);
      });
    } else {
      window.requestAnimationFrame(measureWordmark);
    }

    return () => {
      cancelled = true;
    };
  }, []);

  const handleCopyEmail = async () => {
    const copiedOk = await copyTextSafely(contactData.email);
    if (copiedOk) {
      setCopied(true);
      showToast('Email Tersalin', contactData.email);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } else {
      window.location.href = `mailto:${contactData.email}`;
    }
  };

  const handleScrollTop = () => {
    scrollTo(0, {
      duration: 0.65,
      immediate: disableMotion,
    });
  };

  return (
    <footer
      ref={footerRef}
      data-nav-surface="dark"
      data-cursor-tone="dark"
      className="relative bg-[#1B120E] text-[#EFE6D8] border-t border-[#E5D0AE]/12 overflow-x-clip overflow-y-clip"
    >
      <motion.div
        style={{ y: stageY, opacity: stageOpacity }}
        className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 2xl:px-12 pt-12 sm:pt-14 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-9 will-change-[transform,opacity]"
      >
        {/* UPPER EDITORIAL BAND: Balanced 12-Col Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pb-8 sm:pb-10 items-start">
          {/* Left (5 cols): Serene Closing Heading + Soft Actions */}
          <div className="lg:col-span-5 space-y-5">
            <p className="font-mono text-[10.5px] tracking-[0.22em] uppercase text-[#7A5C3E]">
              {personalData.brandName} DOSSIER · PURWOKERTO
            </p>

            <h2 className="font-serif text-3xl sm:text-[2.15rem] font-light leading-[1.16] tracking-tight text-[#EFE6D8]">
              Dibangun pelan,{' '}
              <span className="italic text-[#E5D0AE]/90">dirapikan terus.</span>
            </h2>

            <p className="font-sans text-sm text-[#B9A38A] leading-[1.7] max-w-[40ch]">
              Terbuka untuk diskusi proyek web, pengembangan bersama studio tim,
              maupun peluang magang dan evaluasi antarmuka.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                to="/contact"
                data-cursor-label="Buka ↗"
                data-magnetic="true"
                onMouseEnter={() => prefetchRoute('/contact')}
                onFocus={() => prefetchRoute('/contact')}
                onTouchStart={() => prefetchRoute('/contact')}
                className="btn-atelier-primary group inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#E5D0AE]/90 text-[#1B120E] font-mono text-[11px] tracking-[0.15em] uppercase font-medium hover:bg-[#EFE6D8] transition-colors shrink-0"
              >
                <span>Mulai Ngobrol</span>
                <ArrowUpRight
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>

              {onOpenCv && (
                <button
                  type="button"
                  onClick={onOpenCv}
                  data-cursor-label="CV"
                  data-magnetic="true"
                  className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-[#E5D0AE]/22 bg-transparent text-[#E5D0AE]/88 hover:border-[#E5D0AE]/55 hover:text-[#EFE6D8] font-mono text-[11px] tracking-[0.15em] uppercase transition-colors cursor-pointer shrink-0"
                >
                  <FileText className="size-3.5" aria-hidden="true" />
                  <span>CV (PDF)</span>
                </button>
              )}
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={handleCopyEmail}
                data-cursor="copy"
                aria-label={`Salin alamat email ${contactData.email}`}
                className="group inline-flex items-center gap-2 min-h-[40px] border-b border-[#E5D0AE]/20 pb-1 font-mono text-xs tracking-[0.04em] text-[#B9A38A] hover:border-[#E5D0AE]/60 hover:text-[#E5D0AE] transition-colors cursor-pointer max-w-full"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {copied ? (
                    <motion.span
                      key="footer-email-copied"
                      initial={disableMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={disableMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                      transition={{ duration: 0.16, ease: EASE_LUXURY }}
                      className="inline-flex items-center gap-2 text-[#E5D0AE]"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-3.5 shrink-0"
                        aria-hidden="true"
                      >
                        <motion.path
                          d="M5 13l4 4L19 7"
                          initial={disableMotion ? false : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.2, ease: 'easeOut' }}
                        />
                      </svg>
                      <span>Tersalin</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="footer-email-value"
                      initial={disableMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={disableMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                      transition={{ duration: 0.16, ease: EASE_LUXURY }}
                      className="inline-flex items-center gap-2 min-w-0"
                    >
                      <Copy
                        className="size-3.5 text-[#7A5C3E] group-hover:text-[#C29868] shrink-0 transition-colors"
                        aria-hidden="true"
                      />
                      <span className="truncate">{contactData.email}</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </div>

          {/* Right (7 cols): 3 Airy Borderless Index Columns with 1px Top Hairline Headers */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-8">
            <nav aria-label="Jelajah halaman utama" className="space-y-4">
              <p className="border-t border-[#E5D0AE]/14 pt-3 font-mono text-[10.5px] tracking-[0.2em] uppercase text-[#B9A38A]">
                Jelajah
              </p>
              <ul className="space-y-2">
                {EXPLORE_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onMouseEnter={() => prefetchRoute(item.to)}
                      onFocus={() => prefetchRoute(item.to)}
                      onTouchStart={() => prefetchRoute(item.to)}
                      className="inline-block py-1 font-sans text-[15px] sm:text-sm text-[#EFE6D8]/72 hover:text-[#E5D0AE] hover:translate-x-1 transition-[color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Eksplorasi keahlian dan arsip" className="space-y-4">
              <p className="border-t border-[#E5D0AE]/14 pt-3 font-mono text-[10.5px] tracking-[0.2em] uppercase text-[#B9A38A]">
                Eksplorasi
              </p>
              <ul className="space-y-2">
                {DISCOVER_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onMouseEnter={() => prefetchRoute(item.to)}
                      onFocus={() => prefetchRoute(item.to)}
                      onTouchStart={() => prefetchRoute(item.to)}
                      className="inline-block py-1 font-sans text-[15px] sm:text-sm text-[#EFE6D8]/72 hover:text-[#E5D0AE] hover:translate-x-1 transition-[color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="col-span-2 sm:col-span-1 space-y-4">
              <p className="border-t border-[#E5D0AE]/14 pt-3 font-mono text-[10.5px] tracking-[0.2em] uppercase text-[#B9A38A]">
                Terhubung
              </p>
              <ul className="grid grid-cols-2 sm:grid-cols-1 gap-x-6 gap-y-2">
                <li>
                  <Link
                    to="/contact"
                    onMouseEnter={() => prefetchRoute('/contact')}
                    onFocus={() => prefetchRoute('/contact')}
                    onTouchStart={() => prefetchRoute('/contact')}
                    className="inline-block py-1 font-sans text-[15px] sm:text-sm text-[#EFE6D8]/72 hover:text-[#E5D0AE] hover:translate-x-1 transition-[color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none"
                  >
                    Contact
                  </Link>
                </li>
                <li>
                  <a
                    href={contactData.githubHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="open"
                    className="group inline-flex items-center gap-1.5 py-1 font-sans text-[15px] sm:text-sm text-[#EFE6D8]/72 hover:text-[#E5D0AE] hover:translate-x-1 transition-[color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="size-3.5 text-[#7A5C3E] group-hover:text-[#E5D0AE]" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href={contactData.linkedinHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="open"
                    className="group inline-flex items-center gap-1.5 py-1 font-sans text-[15px] sm:text-sm text-[#EFE6D8]/72 hover:text-[#E5D0AE] hover:translate-x-1 transition-[color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="size-3.5 text-[#7A5C3E] group-hover:text-[#E5D0AE]" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href={contactData.instagramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="open"
                    className="group inline-flex items-center gap-1.5 py-1 font-sans text-[15px] sm:text-sm text-[#EFE6D8]/72 hover:text-[#E5D0AE] hover:translate-x-1 transition-[color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none"
                  >
                    <span>Instagram</span>
                    <ArrowUpRight className="size-3.5 text-[#7A5C3E] group-hover:text-[#E5D0AE]" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* LOWER SIGNATURE BAND: Precision `getBBox()` SVG Wordmark + Blind-Deboss `AMDZ · 2026` Stamp */}
        <div className="relative border-t border-[#E5D0AE]/10 pt-6 pb-5 sm:pt-7 sm:pb-6 select-none overflow-hidden">
          <div className="flex items-center justify-between gap-4 mb-3">
            <div className="min-w-0 flex-1">
              <AnimatePresence mode="wait" initial={false}>
                {stampOpen ? (
                  <motion.p
                    key="stamp-maker-note"
                    initial={disableMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={disableMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: EASE_LUXURY }}
                    className="font-sans text-xs sm:text-[13px] text-[#E5D0AE]/88 leading-relaxed"
                  >
                    Dirancang &amp; dirakit pelan dari Purwokerto — React, TypeScript, Tailwind CSS &amp; Framer Motion.
                  </motion.p>
                ) : (
                  <motion.span
                    key="stamp-default-label"
                    initial={disableMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={disableMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: EASE_LUXURY }}
                    className="block font-mono text-[10px] tracking-[0.22em] uppercase text-[#B9A38A]/70 truncate"
                  >
                    AFLAN MU&apos;AFA DZULFIQAR · AMDZ
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            {/* Circular Blind-Deboss Atelier Stamp (`AMDZ · 2026`, -8deg cant) */}
            <button
              type="button"
              onClick={() => setStampOpen((prev) => !prev)}
              aria-expanded={stampOpen}
              aria-label="Buka atau tutup catatan pembuat AMDZ"
              data-cursor-label="Catatan"
              className={`shrink-0 size-14 sm:size-16 rounded-full border -rotate-8 flex flex-col items-center justify-center gap-0.5 transition-[border-color,color,transform] duration-250 cursor-pointer bg-[#1F1510] shadow-[inset_0_2px_4px_rgba(0,0,0,0.55),inset_0_-1px_0_rgba(229,208,174,0.14)] ${
                stampOpen
                  ? 'border-[#E5D0AE]/55 text-[#E5D0AE] scale-105'
                  : 'border-[#E5D0AE]/20 text-[#B9A38A]/78 hover:border-[#E5D0AE]/45 hover:text-[#E5D0AE]'
              }`}
            >
              <span className="font-serif italic text-xs sm:text-[13px] tracking-[0.16em] leading-none">
                AMDZ
              </span>
              <span className="w-6 h-px bg-[#E5D0AE]/25" aria-hidden="true" />
              <span className="font-mono text-[8.5px] tracking-[0.18em] tabular-nums leading-none opacity-85">
                2026
              </span>
            </button>
          </div>

          <motion.div
            style={{ y: wordmarkY }}
            onMouseEnter={() => setWordmarkHovered(true)}
            onMouseLeave={() => setWordmarkHovered(false)}
            className="w-full will-change-transform"
          >
            <svg
              viewBox={wordmarkViewBox}
              preserveAspectRatio="xMidYMid meet"
              role="img"
              aria-label="AFLAN"
              className="w-full h-auto max-h-[150px] sm:max-h-[188px] block overflow-visible"
            >
              <text
                ref={wordmarkTextRef}
                x="0"
                y="108"
                fontSize="126"
                letterSpacing="16"
                fill={wordmarkHovered ? 'rgba(229,208,174,0.20)' : 'rgba(229,208,174,0.10)'}
                stroke={wordmarkHovered ? 'rgba(229,208,174,0.32)' : 'rgba(229,208,174,0.18)'}
                strokeWidth="0.6"
                className="font-masthead font-normal transition-[fill,stroke] duration-300"
              >
                AFLAN
              </text>
            </svg>
          </motion.div>
        </div>

        {/* SINGLE-ROW BOTTOM COLOPHON */}
        <div className="pt-4 border-t border-[#E5D0AE]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-[11px] tracking-[0.14em] uppercase text-[#B9A38A]/85">
          <p>{`© ${currentYear} ${personalData.fullName} · Purwokerto`}</p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="text-[#E5D0AE]/78 tabular-nums">
              PURWOKERTO · {wibTime} WIB
            </span>

            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Buka pencarian cepat Command Palette"
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[36px] text-[#B9A38A]/80 hover:text-[#E5D0AE] transition-colors cursor-pointer"
              >
                <Search className="size-3" aria-hidden="true" />
                <span>⌘K</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleScrollTop}
              data-cursor="TOP"
              className="group inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[36px] text-[#E5D0AE]/85 hover:text-[#EFE6D8] transition-colors cursor-pointer"
            >
              <span>Kembali ke Atas</span>
              <ArrowUp
                className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </motion.div>
    </footer>
  );
};

export const Footer = React.memo(FooterComponent);
