import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, ArrowUpRight, Copy, FileText, Search } from 'lucide-react';
import { personalData } from '@/data/personal';
import { contactData } from '@/data/contact';
import { useCanHoverFine } from '@/hooks/useMediaQuery';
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

interface LetterpressArchiveItem {
  id: string;
  char: string;
  label: string;
  shortTag: string;
  image: string;
  imagePosition: string;
  to: string;
  ariaLabel: string;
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

const LETTERPRESS_ARCHIVE: readonly LetterpressArchiveItem[] = [
  {
    id: 'letter-a-aflan',
    char: 'A',
    label: 'Aflan · Purwokerto',
    shortTag: 'About',
    image: '/images/aflan.jpeg',
    imagePosition: '50% 18%',
    to: '/about',
    ariaLabel: 'A — Intip potret Aflan dan buka halaman About',
  },
  {
    id: 'letter-f-asis',
    char: 'F',
    label: 'ASIS Builder · Magang',
    shortTag: 'ASIS',
    image: '/images/asis-builder.jpg',
    imagePosition: '50% 12%',
    to: '/projects/asis-builder-page-generator',
    ariaLabel: 'F — Intip ASIS Builder dan buka studi kasus magang',
  },
  {
    id: 'letter-l-kompresor',
    char: 'L',
    label: 'Kompresor Media · Live',
    shortTag: 'Live App',
    image: '/images/kompresor-media.png',
    imagePosition: '50% 10%',
    to: '/projects/kompresor-media',
    ariaLabel: 'L — Intip Kompresor Media dan buka studi kasus',
  },
  {
    id: 'letter-a-studio',
    char: 'A',
    label: 'Satu Ruang Creative · Tim',
    shortTag: 'Studio',
    image: '/images/studio/satu-ruang-team.jpg',
    imagePosition: '50% 24%',
    to: '/projects/satu-ruang-creative',
    ariaLabel: 'A — Intip foto tim Satu Ruang Creative dan buka profil studio',
  },
  {
    id: 'letter-n-makrab',
    char: 'N',
    label: 'HMPSTI · Makrab TI',
    shortTag: 'Journey',
    image: '/images/journey/makrab-iteration-1.jpg',
    imagePosition: '50% 35%',
    to: '/journey',
    ariaLabel: 'N — Intip dokumentasi Makrab TI HMPSTI dan buka halaman Journey',
  },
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
 * Signature Hover-Image Letterpress + Staircase Footer (`#1B120E`):
 * - Top staircase utility bar (0ms -> 60ms -> 120ms -> 180ms): warm invite, 1-click Copy Email,
 *   magnetic `Mulai Ngobrol ↗`, `CV (PDF)`, and 3 ultra-clean hairline link columns.
 * - Centerpiece monumental `A F L A N` letterpress band where desktop hover (or mobile tap)
 *   morphs the stationary letter tile into one of 5 verified real photos while non-active
 *   letters dim gently (`opacity: 0.4`).
 * - Single-row bottom colophon with live Purwokerto WIB time, `⌘K`, and smooth `Kembali ke Atas ↑`.
 */
const FooterComponent: React.FC<FooterProps> = ({
  onOpenCommandPalette,
  onOpenCv,
}) => {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const canHoverFine = useCanHoverFine();
  const { scrollTo } = useSmoothScroll();
  const { showToast } = useToast();

  const [copied, setCopied] = useState(false);
  const [activeLetterId, setActiveLetterId] = useState<string | null>(null);
  const [wibTime, setWibTime] = useState<string>(() => getPurwokertoWibTime());
  const copyTimerRef = useRef<number | null>(null);
  const currentYear = new Date().getFullYear();

  const activeLetter =
    LETTERPRESS_ARCHIVE.find((item) => item.id === activeLetterId) ?? null;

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
      immediate: Boolean(prefersReducedMotion),
    });
  };

  const handleLetterClick = (item: LetterpressArchiveItem) => {
    prefetchRoute(item.to);
    if (canHoverFine) {
      navigate(item.to);
      return;
    }
    if (activeLetterId === item.id) {
      navigate(item.to);
    } else {
      setActiveLetterId(item.id);
    }
  };

  const staircase = (step: number) => ({
    duration: prefersReducedMotion ? 0 : 0.42,
    delay: prefersReducedMotion ? 0 : step * 0.06,
    ease: EASE_LUXURY,
  });

  return (
    <footer
      data-nav-surface="dark"
      data-cursor-tone="dark"
      className="relative bg-[#1B120E] text-[#FAF6F0] border-t border-[#E5D0AE]/16 overflow-x-clip"
    >
      <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 2xl:px-12 pt-14 sm:pt-18 pb-[calc(6.5rem+env(safe-area-inset-bottom))] xl:pb-10 space-y-12 sm:space-y-14">
        {/* TOP STAIRCASE HEADER & CLEAN 3-COLUMN UTILITY BAR */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-start">
          {/* Left: Warm Invite + 1-Click Copy Email + Mulai Ngobrol + CV */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={staircase(0)}
            className="lg:col-span-6 space-y-5"
          >
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#C29868]">
              {personalData.brandName} DOSSIER · PURWOKERTO
            </p>

            <h2 className="font-serif text-3xl sm:text-[2.25rem] font-light leading-[1.14] tracking-tight text-[#FAF6F0] max-w-[20ch]">
              Punya ide web, proyek tim,{' '}
              <span className="italic text-[#E5D0AE]">atau butuh cek CV?</span>
            </h2>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                to="/contact"
                data-cursor-label="Buka ↗"
                data-magnetic="true"
                onMouseEnter={() => prefetchRoute('/contact')}
                onFocus={() => prefetchRoute('/contact')}
                onTouchStart={() => prefetchRoute('/contact')}
                className="btn-atelier-primary group inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#E5D0AE] text-[#1B120E] font-mono text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-[#FAF6F0] transition-colors shrink-0"
              >
                <span>Mulai Ngobrol</span>
                <ArrowUpRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>

              {onOpenCv && (
                <button
                  type="button"
                  onClick={onOpenCv}
                  data-cursor-label="CV"
                  data-magnetic="true"
                  className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-[#E5D0AE]/32 bg-[#241914] text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[11px] tracking-[0.15em] uppercase transition-colors cursor-pointer shrink-0"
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
                className="group inline-flex items-center gap-2 min-h-[40px] border-b border-[#E5D0AE]/30 pb-1 font-mono text-xs tracking-[0.05em] text-[#EFE6D8]/86 hover:border-[#E5D0AE] hover:text-[#E5D0AE] transition-colors cursor-pointer max-w-full"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {copied ? (
                    <motion.span
                      key="footer-email-copied"
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                      transition={{ duration: 0.16, ease: EASE_LUXURY }}
                      className="inline-flex items-center gap-2 text-[#E5D0AE]"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-3.5 shrink-0"
                        aria-hidden="true"
                      >
                        <motion.path
                          d="M5 13l4 4L19 7"
                          initial={prefersReducedMotion ? false : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.2, ease: 'easeOut' }}
                        />
                      </svg>
                      <span>Tersalin</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="footer-email-value"
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                      transition={{ duration: 0.16, ease: EASE_LUXURY }}
                      className="inline-flex items-center gap-2 min-w-0"
                    >
                      <Copy
                        className="size-3.5 text-[#C29868] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{contactData.email}</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </motion.div>

          {/* Right: 3 Compact Staircase Link Columns (Zero Boxes, Zero Bullets) */}
          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-8 lg:pt-1">
            <motion.nav
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={staircase(1)}
              aria-label="Jelajah halaman utama"
              className="space-y-3.5"
            >
              <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#C29868]">
                JELAJAH
              </p>
              <ul className="space-y-2">
                {EXPLORE_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onMouseEnter={() => prefetchRoute(item.to)}
                      onFocus={() => prefetchRoute(item.to)}
                      onTouchStart={() => prefetchRoute(item.to)}
                      className="group relative inline-flex items-center py-1 font-sans text-[15px] sm:text-sm text-[#EFE6D8]/82 hover:text-[#E5D0AE] transition-colors"
                    >
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 right-0 bottom-0.5 h-px bg-[#E5D0AE] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:hidden"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.nav>

            <motion.nav
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={staircase(2)}
              aria-label="Eksplorasi keahlian dan arsip"
              className="space-y-3.5"
            >
              <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#C29868]">
                EKSPLORASI
              </p>
              <ul className="space-y-2">
                {DISCOVER_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onMouseEnter={() => prefetchRoute(item.to)}
                      onFocus={() => prefetchRoute(item.to)}
                      onTouchStart={() => prefetchRoute(item.to)}
                      className="group relative inline-flex items-center py-1 font-sans text-[15px] sm:text-sm text-[#EFE6D8]/82 hover:text-[#E5D0AE] transition-colors"
                    >
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 right-0 bottom-0.5 h-px bg-[#E5D0AE] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:hidden"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.nav>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={staircase(3)}
              className="col-span-2 sm:col-span-1 space-y-3.5"
            >
              <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#C29868]">
                TERHUBUNG
              </p>
              <ul className="grid grid-cols-2 sm:grid-cols-1 gap-x-6 gap-y-2">
                <li>
                  <Link
                    to="/contact"
                    onMouseEnter={() => prefetchRoute('/contact')}
                    onFocus={() => prefetchRoute('/contact')}
                    onTouchStart={() => prefetchRoute('/contact')}
                    className="group relative inline-flex items-center py-1 font-sans text-[15px] sm:text-sm text-[#EFE6D8]/82 hover:text-[#E5D0AE] transition-colors"
                  >
                    <span>Contact</span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-0 right-0 bottom-0.5 h-px bg-[#E5D0AE] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:hidden"
                    />
                  </Link>
                </li>
                <li>
                  <a
                    href={contactData.githubHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="open"
                    className="group inline-flex items-center gap-1.5 py-1 font-sans text-[15px] sm:text-sm text-[#EFE6D8]/82 hover:text-[#E5D0AE] transition-colors"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight
                      className="size-3.5 text-[#C29868] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </li>
                <li>
                  <a
                    href={contactData.linkedinHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="open"
                    className="group inline-flex items-center gap-1.5 py-1 font-sans text-[15px] sm:text-sm text-[#EFE6D8]/82 hover:text-[#E5D0AE] transition-colors"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight
                      className="size-3.5 text-[#C29868] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </li>
                <li>
                  <a
                    href={contactData.instagramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="open"
                    className="group inline-flex items-center gap-1.5 py-1 font-sans text-[15px] sm:text-sm text-[#EFE6D8]/82 hover:text-[#E5D0AE] transition-colors"
                  >
                    <span>Instagram</span>
                    <ArrowUpRight
                      className="size-3.5 text-[#C29868] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>

        {/* CENTERPIECE: INTERACTIVE HOVER-IMAGE `A F L A N` LETTERPRESS BAND */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.5, ease: EASE_LUXURY }}
          className="space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] sm:text-[10.5px] tracking-[0.16em] uppercase text-[#B9A38A]">
            <span>Arahkan kursor (atau ketuk) tiap huruf untuk mengintip arsip</span>
            <span className="text-[#E5D0AE] tabular-nums min-h-[1.2em]">
              {activeLetter ? activeLetter.label : 'A · F · L · A · N'}
            </span>
          </div>

          <div
            onMouseLeave={() => {
              if (canHoverFine) setActiveLetterId(null);
            }}
            className="grid grid-cols-5 border-y border-[#E5D0AE]/20 divide-x divide-[#E5D0AE]/14 bg-[#241914]/55"
          >
            {LETTERPRESS_ARCHIVE.map((item) => {
              const isRevealed = activeLetterId === item.id;
              const isDimmed = activeLetterId !== null && !isRevealed;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLetterClick(item)}
                  onMouseEnter={() => {
                    if (canHoverFine) setActiveLetterId(item.id);
                    prefetchRoute(item.to);
                  }}
                  onFocus={() => {
                    setActiveLetterId(item.id);
                    prefetchRoute(item.to);
                  }}
                  onBlur={() => {
                    if (canHoverFine) setActiveLetterId(null);
                  }}
                  aria-label={item.ariaLabel}
                  aria-pressed={!canHoverFine ? isRevealed : undefined}
                  data-cursor-label={item.shortTag}
                  className="group relative h-[116px] sm:h-[172px] md:h-[214px] lg:h-[252px] w-full min-w-0 overflow-hidden flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#E5D0AE] select-none"
                >
                  {/* Monumental Playfair Display Letter (Stationary Tile, Zero Layout Jitter) */}
                  <span
                    aria-hidden="true"
                    style={{ fontSize: 'clamp(3.2rem, 12vw, 10.75rem)' }}
                    className={`font-masthead font-normal leading-[0.86] transition-[opacity,transform,color] duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] ${
                      isRevealed
                        ? 'opacity-0 scale-95 text-[#E5D0AE]'
                        : isDimmed
                          ? 'opacity-38 scale-100 text-[#FAF6F0]/80'
                          : 'opacity-100 scale-100 text-[#FAF6F0] group-hover:text-[#E5D0AE]'
                    }`}
                  >
                    {item.char}
                  </span>

                  {/* Revealed Framed Real Photo Overlay */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-1.5 sm:inset-2.5 rounded-lg sm:rounded-xl overflow-hidden border border-[#E5D0AE]/42 bg-[#1B120E] transition-[opacity,transform] duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] ${
                      isRevealed
                        ? 'opacity-100 scale-100'
                        : 'opacity-0 scale-[0.95]'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: item.imagePosition }}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-[#1B120E]/88 via-[#1B120E]/18 to-transparent" />
                    <div className="hidden sm:flex absolute inset-x-0 bottom-0 p-2.5 md:p-3 items-end justify-between gap-2 text-left">
                      <span className="font-mono text-[9.5px] md:text-[10px] tracking-[0.12em] uppercase text-[#FAF6F0] leading-tight line-clamp-2">
                        {item.label}
                      </span>
                      <ArrowUpRight className="size-3.5 text-[#E5D0AE] shrink-0" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Mobile Tap Action Strip (Zero Cramped Text Inside Narrow 1/5 Columns on 360px Screens) */}
          <AnimatePresence initial={false}>
            {!canHoverFine && activeLetter && (
              <motion.div
                key={`mobile-letter-strip-${activeLetter.id}`}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: EASE_LUXURY }}
                className="sm:hidden flex items-center justify-between gap-3 py-2 border-b border-[#E5D0AE]/14"
              >
                <span className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#FAF6F0] truncate">
                  {activeLetter.label}
                </span>
                <Link
                  to={activeLetter.to}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-full bg-[#E5D0AE] text-[#1B120E] font-mono text-[10px] tracking-[0.14em] uppercase font-medium shrink-0"
                >
                  <span>Buka</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* SINGLE-ROW BOTTOM COLOPHON */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-[11px] tracking-[0.14em] uppercase text-[#B9A38A]">
          <p>{`© ${currentYear} ${personalData.fullName} · Purwokerto`}</p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="text-[#E5D0AE]/85 tabular-nums">
              PURWOKERTO · {wibTime} WIB
            </span>

            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Buka pencarian cepat Command Palette"
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[36px] text-[#B9A38A] hover:text-[#E5D0AE] transition-colors cursor-pointer"
              >
                <Search className="size-3" aria-hidden="true" />
                <span>⌘K</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleScrollTop}
              data-cursor="TOP"
              className="group inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[36px] text-[#E5D0AE] hover:text-[#FAF6F0] transition-colors cursor-pointer"
            >
              <span>Kembali ke Atas</span>
              <ArrowUp
                className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export const Footer = React.memo(FooterComponent);
