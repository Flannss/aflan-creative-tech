import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Copy,
  FileText,
  Github,
  Linkedin,
  Search,
} from 'lucide-react';
import { BrandSignature } from '@/components/brand/Monogram';
import { KineticLabel } from '@/components/motion/KineticLabel';
import { navigationRoutes, personalData } from '@/data/personal';
import { contactData } from '@/data/contact';
import { useCanHoverFine, useMediaQuery } from '@/hooks/useMediaQuery';
import { useToast } from '@/hooks/useToast';
import { copyTextSafely } from '@/utils/clipboard';
import { EASE_LUXURY } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface FooterProps {
  onOpenCommandPalette?: () => void;
  onOpenCv?: () => void;
  hideTopCta?: boolean;
}

interface WordmarkLetterItem {
  id: string;
  char: string;
  to: string;
  image: string;
  imageClass: string;
  bgColor: string;
  caption: string;
  ariaLabel: string;
}

const WORDMARK_LETTERS: readonly WordmarkLetterItem[] = [
  {
    id: 'letter-a1',
    char: 'A',
    to: '/about',
    image: '/images/aflan.jpeg',
    imageClass: 'object-cover object-top',
    bgColor: '#241914',
    caption: 'Purwokerto · TI24A',
    ariaLabel: 'A — Buka halaman Tentang Aflan',
  },
  {
    id: 'letter-f',
    char: 'F',
    to: '/projects/asis-builder-page-generator',
    image: '/images/asis-builder.jpg',
    imageClass: 'object-cover object-top',
    bgColor: '#1B120E',
    caption: '1.950 Audit QA',
    ariaLabel: 'F — Buka studi kasus ASIS Builder',
  },
  {
    id: 'letter-l',
    char: 'L',
    to: '/projects/kompresor-media',
    image: '/images/kompresor-media.png',
    imageClass: 'object-cover object-top',
    bgColor: '#241914',
    caption: 'Web App Lokal',
    ariaLabel: 'L — Buka studi kasus Kompresor Media',
  },
  {
    id: 'letter-a2',
    char: 'A',
    to: '/projects/satu-ruang-creative',
    image: '/images/satu-ruang-creative.png',
    imageClass: 'object-contain p-3',
    bgColor: '#302119',
    caption: 'Studio & Desain',
    ariaLabel: 'A — Buka studi kasus Satu Ruang Creative',
  },
  {
    id: 'letter-n',
    char: 'N',
    to: '/projects/somasii-lost-and-found',
    image: '/images/somasii.jpg',
    imageClass: 'object-contain p-2',
    bgColor: '#1B120E',
    caption: 'Flutter · Firebase',
    ariaLabel: 'N — Buka studi kasus SOMASII',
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

const FooterComponent: React.FC<FooterProps> = ({
  onOpenCommandPalette,
  onOpenCv,
  hideTopCta,
}) => {
  const location = useLocation();
  const shouldHideTopCta = hideTopCta ?? location.pathname === '/';
  const prefersReducedMotion = useReducedMotion();
  const canHoverFine = useCanHoverFine();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const enableInteractiveWordmark = canHoverFine && isDesktop && !prefersReducedMotion;

  const [copied, setCopied] = useState(false);
  const [hoveredLetterId, setHoveredLetterId] = useState<string | null>(null);
  const [wibTime, setWibTime] = useState<string>(() => getPurwokertoWibTime());
  const copyTimerRef = useRef<number | null>(null);
  const { showToast } = useToast();
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const clockInterval = window.setInterval(() => {
      setWibTime(getPurwokertoWibTime());
    }, 15000);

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

  const staircaseTransition = (stepIndex: number) => ({
    duration: prefersReducedMotion ? 0 : 0.46,
    delay: prefersReducedMotion ? 0 : stepIndex * 0.07,
    ease: EASE_LUXURY,
  });

  return (
    <footer
      data-nav-surface="dark"
      data-cursor-tone="dark"
      className="relative bg-[#241914] text-ivory overflow-x-clip"
    >
      {/* Crisp 1px Brushed Champagne Top Hairline Rim + Guilloché Trim */}
      <div
        aria-hidden="true"
        className="w-full h-px bg-linear-to-r from-transparent via-[#E5D0AE]/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="w-full h-3 micro-guilloche-dark border-b border-[#E5D0AE]/10"
      />

      <div
        className={`relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 2xl:px-12 pb-[calc(6rem+env(safe-area-inset-bottom))] xl:pb-14 ${
          shouldHideTopCta ? 'pt-6 sm:pt-8' : 'pt-10 sm:pt-14 lg:pt-16'
        }`}
      >
        {!shouldHideTopCta && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={staircaseTransition(0)}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-9 sm:pb-11 border-b border-champagne/15 items-end"
          >
            <div className="lg:col-span-7">
              <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.18em] font-medium text-champagne mb-2.5">
                PUNYA IDE ATAU BUTUH BANTUAN?
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl leading-[1.1] font-light tracking-tight text-ivory/95">
                Ada ide web atau kebutuhan{' '}
                <span className="italic text-metallic-champagne">pengujian QA?</span>
              </h2>
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <Link
                to="/contact"
                data-cursor="CONTACT"
                data-magnetic="true"
                onMouseEnter={() => prefetchRoute('/contact')}
                onFocus={() => prefetchRoute('/contact')}
                onTouchStart={() => prefetchRoute('/contact')}
                className="btn-atelier-primary organic-shimmer group inline-flex items-center gap-2.5 min-h-[44px] px-6 py-3.5 rounded-full bg-champagne text-obsidian font-mono text-xs tracking-[0.18em] uppercase font-medium hover:bg-ivory transition-all"
              >
                <KineticLabel>Kirim Pesan</KineticLabel>
                <ArrowUpRight
                  className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </Link>
              <button
                type="button"
                onClick={handleCopyEmail}
                data-cursor="copy"
                data-magnetic="true"
                className="btn-atelier-ghost inline-flex items-center gap-2 min-h-[44px] px-5 py-3.5 rounded-full border border-champagne/35 bg-[#302119]/75 text-ivory font-mono text-xs tracking-[0.16em] uppercase hover:border-champagne hover:bg-[#3A281F] transition-all cursor-pointer"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {copied ? (
                    <motion.span
                      key="footer-copied"
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, filter: 'blur(2px)', y: 3 }
                      }
                      animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, filter: 'blur(2px)', y: -3 }
                      }
                      transition={{ duration: 0.18, ease: EASE_LUXURY }}
                      className="inline-flex items-center gap-2"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-3.5 text-champagne shrink-0"
                        aria-hidden="true"
                      >
                        <motion.path
                          d="M5 13l4 4L19 7"
                          initial={prefersReducedMotion ? false : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.22, ease: 'easeOut' }}
                        />
                      </svg>
                      <span>Tersalin</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="footer-copy"
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, filter: 'blur(2px)', y: 3 }
                      }
                      animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, filter: 'blur(2px)', y: -3 }
                      }
                      transition={{ duration: 0.18, ease: EASE_LUXURY }}
                      className="inline-flex items-center gap-2"
                    >
                      <Copy className="size-3.5 text-champagne shrink-0" aria-hidden="true" />
                      <span>Salin Email</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </motion.div>
        )}

        {/* Staircase Staggered 3-Column Architectural Grid (`0ms -> 70ms -> 140ms -> 210ms`) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-9 py-8 sm:py-10 border-b border-champagne/15">
          {/* Column 1: Identity & Quick Actions */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={staircaseTransition(shouldHideTopCta ? 0 : 1)}
            className="md:col-span-2 lg:col-span-4 space-y-5"
          >
            <BrandSignature tone="light" />
            <p className="font-sans text-sm md:text-base leading-relaxed text-ivory/82 max-w-prose">
              <span className="text-ivory font-medium">{personalData.fullName}</span>{' '}
              {`· ${personalData.positioning}. Mahasiswa ${personalData.studyProgram} di ${personalData.university}.`}
            </p>
            <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] text-taupe">
              {personalData.currentLocation}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={contactData.linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="open"
                aria-label="LinkedIn Aflan Mu'afa Dzulfiqar"
                className="btn-atelier-ghost group inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-full border border-champagne/22 bg-[#302119]/75 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap text-ivory/90 hover:border-champagne hover:text-champagne transition-all"
              >
                <Linkedin className="size-3.5" aria-hidden="true" />
                <span>LinkedIn</span>
                <ArrowUpRight
                  className="size-3 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </a>
              <a
                href={contactData.githubHref}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="open"
                aria-label={`GitHub ${contactData.githubHandle}`}
                className="btn-atelier-ghost group inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-full border border-champagne/22 bg-[#302119]/75 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap text-ivory/90 hover:border-champagne hover:text-champagne transition-all"
              >
                <Github className="size-3.5" aria-hidden="true" />
                <span>GitHub · {contactData.githubHandle}</span>
                <ArrowUpRight
                  className="size-3 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </a>
              {onOpenCv && (
                <button
                  type="button"
                  onClick={onOpenCv}
                  data-cursor-label="CV"
                  aria-label="Lihat dan unduh CV Aflan Mu'afa Dzulfiqar"
                  className="btn-atelier-ghost inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-full border border-champagne/32 bg-[#302119]/85 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap text-champagne hover:border-champagne hover:bg-champagne/14 hover:text-ivory transition-all cursor-pointer"
                >
                  <FileText className="size-3.5" aria-hidden="true" />
                  <span>CV / Resume</span>
                </button>
              )}
              {onOpenCommandPalette && (
                <button
                  type="button"
                  onClick={onOpenCommandPalette}
                  aria-label="Buka indeks cepat Command Palette"
                  className="btn-atelier-ghost inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-full border border-champagne/22 bg-[#302119]/70 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap text-champagne/90 hover:border-champagne hover:text-ivory transition-all cursor-pointer"
                >
                  <Search className="size-3.5" aria-hidden="true" />
                  <span>⌘K · Cari Cepat</span>
                </button>
              )}
            </div>
          </motion.div>

          {/* Column 2: Quick Navigation */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={staircaseTransition(shouldHideTopCta ? 1 : 2)}
            className="md:col-span-1 lg:col-span-4"
          >
            <p className="font-mono text-[11px] tracking-[0.26em] uppercase text-champagne mb-5">
              NAVIGASI
            </p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 md:gap-y-2.5">
              {navigationRoutes.map((route) => (
                <li key={route.path}>
                  <Link
                    to={route.path}
                    onMouseEnter={() => prefetchRoute(route.path)}
                    onFocus={() => prefetchRoute(route.path)}
                    onTouchStart={() => prefetchRoute(route.path)}
                    className="group inline-flex items-baseline gap-2.5 py-0.5 text-[15px] md:text-sm text-ivory/78 hover:text-champagne hover:tracking-[0.03em] transition-[color,letter-spacing] duration-300"
                  >
                    <span className="font-mono text-[10px] text-taupe tabular-nums group-hover:text-champagne transition-colors">
                      {route.index}
                    </span>{' '}
                    <span className="relative">
                      {route.label}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 right-0 -bottom-0.5 h-px bg-champagne origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:hidden"
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Column 3: Official Channels */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={staircaseTransition(shouldHideTopCta ? 2 : 3)}
            className="md:col-span-1 lg:col-span-4"
          >
            <p className="font-mono text-[11px] tracking-[0.26em] uppercase text-champagne mb-5">
              KANAL RESMI
            </p>
            <ul className="space-y-3.5">
              {contactData.channels.map((ch) => (
                <li key={ch.id}>
                  <a
                    href={ch.href}
                    target={ch.external ? '_blank' : undefined}
                    rel={ch.external ? 'noopener noreferrer' : undefined}
                    data-cursor={ch.external ? 'open' : undefined}
                    className="group flex items-center justify-between gap-3 py-2 md:py-1.5 border-b border-champagne/10 hover:border-champagne/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-taupe">
                        {ch.label}
                      </span>{' '}
                      <span className="block text-[15px] md:text-sm text-ivory group-hover:text-champagne transition-colors wrap-break-word">
                        {ch.value}
                      </span>
                    </div>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-taupe group-hover:text-champagne group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Signature Spreading Display Wordmark: A F L A N (`scale: 0.94 -> 1` + Letter-Spread + Champagne Hover Shimmer) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.94 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.62, delay: prefersReducedMotion ? 0 : 0.14, ease: EASE_LUXURY }}
          className="relative pt-10 pb-6 sm:pt-12 sm:pb-7 lg:pt-14 lg:pb-8 select-none overflow-visible will-change-[transform,opacity]"
        >
          {enableInteractiveWordmark ? (
            <div className="flex flex-col items-center gap-2.5">
              <motion.div
                initial={prefersReducedMotion ? false : { columnGap: '0.5rem' }}
                whileInView={{ columnGap: '1.65rem' }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.72, delay: prefersReducedMotion ? 0 : 0.16, ease: EASE_LUXURY }}
                className="relative flex items-center justify-center"
                onMouseLeave={() => setHoveredLetterId(null)}
              >
                {WORDMARK_LETTERS.map((item, idx) => {
                  const isHovered = hoveredLetterId === item.id;
                  const isDimmed = hoveredLetterId !== null && !isHovered;
                  const previewAlignClass =
                    idx === 0
                      ? 'left-0'
                      : idx === WORDMARK_LETTERS.length - 1
                        ? 'right-0'
                        : 'left-1/2 -translate-x-1/2';
                  return (
                    <div key={item.id} className="relative flex items-center justify-center">
                      <AnimatePresence>
                        {isHovered && (
                          <motion.div
                            key={`preview-${item.id}`}
                            aria-hidden="true"
                            style={{ transformOrigin: 'center bottom' }}
                            initial={{ opacity: 0, y: 8, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 6, scale: 0.96 }}
                            transition={{ duration: 0.2, ease: EASE_LUXURY }}
                            className={`pointer-events-none absolute -top-[122px] ${previewAlignClass} z-30 w-[148px] rounded-xl overflow-hidden border border-[#E5D0AE]/48 bg-[#1B120E] shadow-[0_18px_36px_rgba(10,6,4,0.62)] will-change-[transform,opacity]`}
                          >
                            <div
                              style={{ backgroundColor: item.bgColor }}
                              className="w-[148px] h-[84px] overflow-hidden flex items-center justify-center"
                            >
                              <img
                                src={item.image}
                                alt=""
                                loading="lazy"
                                decoding="async"
                                className={`w-full h-full ${item.imageClass}`}
                              />
                            </div>
                            <div className="px-2.5 py-1.5 bg-[#241914] border-t border-[#E5D0AE]/20 flex items-center justify-between gap-1">
                              <span className="font-mono text-[8.5px] tracking-[0.14em] uppercase text-[#E5D0AE] truncate">
                                {item.caption}
                              </span>
                              <ArrowUpRight className="size-2.5 text-[#E5D0AE] shrink-0" />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <Link
                        to={item.to}
                        aria-label={item.ariaLabel}
                        data-cursor-label="Buka"
                        onMouseEnter={() => {
                          setHoveredLetterId(item.id);
                          prefetchRoute(item.to);
                        }}
                        onFocus={() => {
                          setHoveredLetterId(item.id);
                          prefetchRoute(item.to);
                        }}
                        onBlur={() => setHoveredLetterId(null)}
                        style={{
                          fontSize: 'clamp(2.9rem, 7.5vw, 6.4rem)',
                        }}
                        className="pointer-events-auto inline-block py-0.5 font-masthead font-normal leading-[0.92] tracking-[0.04em]"
                      >
                        <span
                          className={`inline-block transition-[transform,color,opacity] duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                            isHovered
                              ? '-translate-y-1 text-metallic-champagne opacity-100 drop-shadow-[0_0_18px_rgba(229,208,174,0.28)]'
                              : isDimmed
                                ? 'translate-y-0 text-[#FAF6F0]/35 opacity-55'
                                : 'translate-y-0 text-[#FAF6F0]/92 opacity-100'
                          }`}
                        >
                          {item.char}
                        </span>
                      </Link>
                    </div>
                  );
                })}
              </motion.div>
              <p className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-taupe/70">
                ARAHKAN KURSOR KE HURUF · KLIK UNTUK MEMBUKA KARYA
              </p>
            </div>
          ) : (
            <Link
              to="/contact"
              onMouseEnter={() => prefetchRoute('/contact')}
              onFocus={() => prefetchRoute('/contact')}
              className="group block text-center"
              aria-label="AFLAN · Hubungi Aflan"
            >
              <motion.span
                initial={prefersReducedMotion ? false : { letterSpacing: '0.04em' }}
                whileInView={{ letterSpacing: '0.2em' }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.72, ease: EASE_LUXURY }}
                style={{ fontSize: 'clamp(2.6rem, 12vw, 4.6rem)' }}
                className="block font-masthead font-normal leading-[0.95] text-[#FAF6F0]/92 pl-[0.2em] group-hover:text-[#E5D0AE] transition-colors duration-300"
              >
                AFLAN
              </motion.span>
            </Link>
          )}
        </motion.div>

        <div className="pt-6 border-t border-champagne/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px] tracking-[0.16em] uppercase text-taupe">
          <p>
            {`© ${currentYear} ${personalData.fullName} (${personalData.monogram}). Dibangun dan terus disempurnakan dari Purwokerto.`}
          </p>
          <p className="inline-flex items-center gap-2 text-champagne/85 tabular-nums">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-champagne animate-pulse motion-reduce:animate-none"
            />
            <span>PURWOKERTO, ID · {wibTime} WIB</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export const Footer = React.memo(FooterComponent);
