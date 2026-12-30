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

const EMBOSSED_LETTERS = [
  { id: 'w-a1', char: 'A', cue: 'Aflan · Purwokerto', to: '/about' },
  { id: 'w-f', char: 'F', cue: 'ASIS Builder · Magang', to: '/projects/asis-builder-page-generator' },
  { id: 'w-l', char: 'L', cue: 'Kompresor Media · Live', to: '/projects/kompresor-media' },
  { id: 'w-a2', char: 'A', cue: 'Satu Ruang Creative', to: '/projects/satu-ruang-creative' },
  { id: 'w-n', char: 'N', cue: 'Perjalanan & HMPSTI', to: '/journey' },
] as const;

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
 * Serene Low-Contrast Atmospheric Parallax Footer (`#1B120E` / `#241914`):
 * - Scroll-linked parallax reveal (`y: -28 -> 0`, `opacity: 0.72 -> 1`) unfolding cleanly
 *   from beneath the page on scroll (disabled under `prefers-reduced-motion`).
 * - Upper 12-col split: warm `#EFE6D8` closing statement + soft-Champagne actions on left,
 *   3 airy borderless hairline index columns on right (`translate-x-1` hover glide).
 * - Lower tone-on-tone embossed stretching `AFLAN` wordmark (`text-[#E5D0AE]/[0.09]`) with
 *   subtle letter-spacing expansion and poetic low-contrast hover micro-cue (zero harsh boxes).
 */
const FooterComponent: React.FC<FooterProps> = ({
  onOpenCommandPalette,
  onOpenCv,
}) => {
  const footerRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const disableMotion = Boolean(prefersReducedMotion);
  const { scrollTo } = useSmoothScroll();
  const { showToast } = useToast();

  const [copied, setCopied] = useState(false);
  const [hoveredCue, setHoveredCue] = useState<string | null>(null);
  const [wibTime, setWibTime] = useState<string>(() => getPurwokertoWibTime());
  const copyTimerRef = useRef<number | null>(null);
  const currentYear = new Date().getFullYear();

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });

  const stageY = useTransform(scrollYProgress, [0, 1], disableMotion ? [0, 0] : [-28, 0]);
  const stageOpacity = useTransform(
    scrollYProgress,
    [0, 0.85],
    disableMotion ? [1, 1] : [0.72, 1],
  );
  const wordmarkSpacing = useTransform(
    scrollYProgress,
    [0.15, 1],
    disableMotion ? ['0.14em', '0.14em'] : ['0.04em', '0.18em'],
  );
  const wordmarkY = useTransform(scrollYProgress, [0.15, 1], disableMotion ? [0, 0] : [18, 0]);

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
        className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 2xl:px-12 pt-14 sm:pt-20 pb-[calc(6.5rem+env(safe-area-inset-bottom))] xl:pb-10 will-change-[transform,opacity]"
      >
        {/* UPPER EDITORIAL BAND: Balanced 12-Col Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 pb-12 sm:pb-16 items-start">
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

        {/* LOWER SIGNATURE BAND: Tone-on-Tone Embossed Stretching `AFLAN` Wordmark (Zero Harsh Boxes) */}
        <div
          onMouseLeave={() => setHoveredCue(null)}
          className="relative border-t border-[#E5D0AE]/10 pt-8 pb-6 sm:pt-10 sm:pb-8 text-center select-none overflow-hidden"
        >
          <div className="h-5 mb-2 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.span
                key={hoveredCue ?? 'default-cue'}
                initial={disableMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={disableMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_LUXURY }}
                className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#B9A38A]/70"
              >
                {hoveredCue ?? 'AFLAN MU\u2019AFA DZULFIQAR · AMDZ'}
              </motion.span>
            </AnimatePresence>
          </div>

          <motion.div
            style={{ letterSpacing: wordmarkSpacing, y: wordmarkY }}
            className="inline-flex items-center justify-center will-change-transform pl-[0.14em]"
          >
            {EMBOSSED_LETTERS.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                aria-label={`${item.char} — ${item.cue}`}
                onMouseEnter={() => {
                  setHoveredCue(item.cue);
                  prefetchRoute(item.to);
                }}
                onFocus={() => {
                  setHoveredCue(item.cue);
                  prefetchRoute(item.to);
                }}
                onBlur={() => setHoveredCue(null)}
                style={{ fontSize: 'clamp(3.6rem, 13.5vw, 11.25rem)' }}
                className="font-masthead font-normal leading-[0.88] text-[#E5D0AE]/[0.09] hover:text-[#E5D0AE]/[0.28] focus-visible:text-[#E5D0AE]/[0.32] transition-colors duration-300 px-0.5 sm:px-1"
              >
                {item.char}
              </Link>
            ))}
          </motion.div>
        </div>

        {/* SINGLE-ROW BOTTOM COLOPHON */}
        <div className="pt-5 border-t border-[#E5D0AE]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-[11px] tracking-[0.14em] uppercase text-[#B9A38A]/85">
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
