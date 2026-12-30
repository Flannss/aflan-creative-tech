import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, ArrowUpRight, Copy, Search } from 'lucide-react';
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
 * 2026 Asymmetric Editorial Footer (Rollwake-Inspired, Quiet-Luxury Roasted Chocolate):
 * - Left zone: 3 ultra-clean compact index columns (JELAJAH, EKSPLORASI, HUBUNGI), zero boxes.
 * - Right zone: Expressive Playfair Display closing statement + 1-click copy email & magnetic CTA.
 * - Bottom colophon: Tight single-row metadata strip with live WIB time & smooth Back-to-Top trigger.
 */
const FooterComponent: React.FC<FooterProps> = ({
  onOpenCommandPalette,
  onOpenCv,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const { showToast } = useToast();

  const [copied, setCopied] = useState(false);
  const [wibTime, setWibTime] = useState<string>(() => getPurwokertoWibTime());
  const copyTimerRef = useRef<number | null>(null);
  const currentYear = new Date().getFullYear();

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

  return (
    <footer
      data-nav-surface="dark"
      data-cursor-tone="dark"
      className="relative bg-[#1B120E] text-[#FAF6F0] border-t border-[#E5D0AE]/15 overflow-x-clip"
    >
      <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 2xl:px-12 pt-14 sm:pt-20 pb-[calc(6.5rem+env(safe-area-inset-bottom))] xl:pb-12">
        {/* Main 2-Zone Asymmetric Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 pb-14 sm:pb-16 items-start">
          {/* LEFT ZONE: 3 Ultra-Clean Compact Index Columns (Zero Boxes, Zero Bullets) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.42, ease: EASE_LUXURY }}
            className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-10"
          >
            {/* Column 1: JELAJAH */}
            <nav aria-label="Jelajah halaman utama" className="space-y-4">
              <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#C29868]">
                JELAJAH
              </p>
              <ul className="space-y-2.5">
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
            </nav>

            {/* Column 2: EKSPLORASI */}
            <nav aria-label="Eksplorasi keahlian dan arsip" className="space-y-4">
              <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#C29868]">
                EKSPLORASI
              </p>
              <ul className="space-y-2.5">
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
            </nav>

            {/* Column 3: HUBUNGI */}
            <div className="col-span-2 sm:col-span-1 space-y-4">
              <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#C29868]">
                HUBUNGI
              </p>
              <ul className="grid grid-cols-2 sm:grid-cols-1 gap-x-6 gap-y-2.5">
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
                {onOpenCv && (
                  <li>
                    <button
                      type="button"
                      onClick={onOpenCv}
                      data-cursor-label="CV"
                      className="group relative inline-flex items-center py-1 font-sans text-[15px] sm:text-sm text-[#E5D0AE] hover:text-[#FAF6F0] transition-colors cursor-pointer"
                    >
                      <span>Pratinjau CV (PDF)</span>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 right-0 bottom-0.5 h-px bg-[#E5D0AE] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:hidden"
                      />
                    </button>
                  </li>
                )}
              </ul>
            </div>
          </motion.div>

          {/* RIGHT ZONE: Expressive Editorial Closing Statement + Minimalist Action Row */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.46,
              delay: prefersReducedMotion ? 0 : 0.06,
              ease: EASE_LUXURY,
            }}
            className="lg:col-span-6 flex flex-col items-start lg:items-end lg:text-right space-y-6"
          >
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#C29868]">
              {personalData.brandName} DOSSIER · {personalData.monogram}
            </p>

            <h2
              style={{ fontSize: 'clamp(2rem, 4.2vw, 3.35rem)' }}
              className="font-masthead font-normal leading-[1.08] tracking-tight text-[#FAF6F0]"
            >
              Dibangun pelan,
              <br />
              <span className="italic text-[#E5D0AE]">dirapikan terus.</span>
            </h2>

            <p className="font-sans text-sm sm:text-[15px] text-[#EFE6D8]/76 leading-[1.68] max-w-[44ch]">
              Punya ide web, kebutuhan pengujian tampilan, atau ingin berkolaborasi?
              Pintu diskusi selalu terbuka kapan saja.
            </p>

            <div className="pt-1 flex flex-wrap items-center lg:justify-end gap-4 sm:gap-5 w-full">
              <button
                type="button"
                onClick={handleCopyEmail}
                data-cursor="copy"
                aria-label={`Salin alamat email ${contactData.email}`}
                className="group inline-flex items-center gap-2 min-h-[44px] border-b border-[#E5D0AE]/35 pb-1 font-mono text-xs tracking-[0.06em] text-[#EFE6D8]/90 hover:border-[#E5D0AE] hover:text-[#E5D0AE] transition-colors cursor-pointer max-w-full"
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
                      <span>Email Tersalin</span>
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

              <Link
                to="/contact"
                data-cursor-label="Buka ↗"
                data-magnetic="true"
                onMouseEnter={() => prefetchRoute('/contact')}
                onFocus={() => prefetchRoute('/contact')}
                onTouchStart={() => prefetchRoute('/contact')}
                className="btn-atelier-primary group inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#E5D0AE] text-[#1B120E] font-mono text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#FAF6F0] transition-colors shrink-0"
              >
                <span>Mulai Ngobrol</span>
                <ArrowUpRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Tight Single-Row Bottom Colophon Strip */}
        <div className="pt-6 border-t border-[#E5D0AE]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-[11px] tracking-[0.14em] uppercase text-[#B9A38A]">
          <p>
            {`© ${currentYear} ${personalData.fullName} · Purwokerto`}
          </p>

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
