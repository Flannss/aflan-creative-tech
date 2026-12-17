import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Check, Copy, FileText, Github, Linkedin, Search } from 'lucide-react';
import { BrandSignature } from '@/components/brand/Monogram';
import { KineticLabel } from '@/components/motion/KineticLabel';
import { navigationRoutes, personalData } from '@/data/personal';
import { contactData } from '@/data/contact';
import { useToast } from '@/hooks/useToast';
import { copyTextSafely } from '@/utils/clipboard';
import { prefetchRoute } from '@/utils/routePrefetch';

interface FooterProps {
  onOpenCommandPalette?: () => void;
  onOpenCv?: () => void;
}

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

const FooterComponent: React.FC<FooterProps> = ({ onOpenCommandPalette, onOpenCv }) => {
  const location = useLocation();
  const isHomeRoute = location.pathname === '/';
  const [copied, setCopied] = useState(false);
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
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 3000);
    } else {
      window.location.href = `mailto:${contactData.email}`;
    }
  };

  return (
    <footer
      data-nav-surface="dark"
      className="relative bg-obsidian text-ivory border-t border-champagne/20 overflow-hidden"
    >
      <div
        className={`relative z-10 max-w-[1440px] mx-auto px-5 sm:px-7 md:px-10 lg:px-12 pb-24 sm:pb-24 lg:pb-16 ${
          isHomeRoute ? 'pt-8 sm:pt-10' : 'pt-14 sm:pt-20 lg:pt-24'
        }`}
      >
        {isHomeRoute ? (
          <div className="pb-6 border-b border-champagne/15 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.18em] font-medium text-champagne">
              AVAILABLE FOR FRONTEND, UI/UX &amp; CREATIVE TECH COLLABORATION
            </span>
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-taupe tabular-nums">
              EDITORIAL ARCHIVE · {currentYear}
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 sm:pb-14 border-b border-champagne/15 items-end">
            <div className="lg:col-span-7">
              <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-champagne mb-3">
                AVAILABLE FOR FRONTEND, UI/UX &amp; CREATIVE TECH COLLABORATION
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-light tracking-tight text-ivory/95">
                Mari Bangun Karya{' '}
                <span className="italic text-champagne/90">yang Terukur.</span>
              </h2>
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <Link
                to="/contact"
                data-cursor="CONTACT"
                onMouseEnter={() => prefetchRoute('/contact')}
                onFocus={() => prefetchRoute('/contact')}
                onTouchStart={() => prefetchRoute('/contact')}
                className="group inline-flex items-center gap-2.5 min-h-[44px] px-6 py-3.5 rounded-full bg-champagne text-obsidian font-mono text-xs tracking-[0.18em] uppercase font-medium hover:bg-ivory active:scale-[0.97] transition-all"
              >
                <KineticLabel>Mulai Percakapan</KineticLabel>
                <ArrowUpRight
                  className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </Link>
              <button
                type="button"
                onClick={handleCopyEmail}
                data-cursor="copy"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-3.5 rounded-full border border-champagne/35 bg-espresso/60 text-ivory font-mono text-xs tracking-[0.16em] uppercase hover:border-champagne hover:bg-espresso active:scale-[0.97] transition-all cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="size-3.5 text-champagne" aria-hidden="true" />
                    Email Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5 text-champagne" aria-hidden="true" />
                    Salin Email
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 py-14 sm:py-16 border-b border-champagne/15">
          <div className="md:col-span-2 lg:col-span-4 space-y-5">
            <BrandSignature tone="light" />
            <p className="font-sans text-sm md:text-base leading-relaxed text-ivory/80 max-w-prose">
              <span className="text-ivory font-medium">{personalData.fullName}</span>{' '}
              {`· ${personalData.positioning}. Mahasiswa ${personalData.studyProgram} di ${personalData.university}.`}
            </p>
            <p className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] text-taupe">
              {`${personalData.currentLocation} · ${personalData.coordinates}`}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={contactData.linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="open"
                aria-label="LinkedIn Aflan Mu'afa Dzulfiqar"
                className="group inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-full border border-champagne/20 bg-espresso/50 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap text-ivory/90 hover:border-champagne hover:text-champagne active:scale-[0.985] transition-all"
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
                className="group inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-full border border-champagne/20 bg-espresso/50 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap text-ivory/90 hover:border-champagne hover:text-champagne active:scale-[0.985] transition-all"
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
                  className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-full border border-champagne/30 bg-espresso/60 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap text-champagne hover:border-champagne hover:bg-champagne/15 hover:text-ivory active:scale-[0.97] transition-all cursor-pointer"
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
                  className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-full border border-champagne/20 bg-espresso/50 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] whitespace-nowrap text-champagne/90 hover:border-champagne hover:text-ivory active:scale-[0.97] transition-all cursor-pointer"
                >
                  <Search className="size-3.5" aria-hidden="true" />
                  <span>⌘K · Quick Index</span>
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-1 lg:col-span-4">
            <p className="font-mono text-[11px] tracking-[0.26em] uppercase text-champagne mb-5">
              NAVIGATION
            </p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 md:gap-y-2.5">
              {navigationRoutes.map((route) => (
                <li key={route.path}>
                  <Link
                    to={route.path}
                    onMouseEnter={() => prefetchRoute(route.path)}
                    onFocus={() => prefetchRoute(route.path)}
                    onTouchStart={() => prefetchRoute(route.path)}
                    className="group inline-flex items-baseline gap-2.5 py-0.5 text-[15px] md:text-sm text-ivory/75 hover:text-champagne transition-colors"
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
          </div>

          <div className="md:col-span-1 lg:col-span-4">
            <p className="font-mono text-[11px] tracking-[0.26em] uppercase text-champagne mb-5">
              OFFICIAL CHANNELS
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
          </div>
        </div>

        <div className="py-10 sm:py-12 select-none overflow-hidden">
          <Link
            to="/contact"
            data-cursor="CONTACT"
            onMouseEnter={() => prefetchRoute('/contact')}
            onFocus={() => prefetchRoute('/contact')}
            className="group block text-center"
            aria-label="AFLAN CONNECT · Hubungi Aflan"
          >
            <div
              aria-hidden="true"
              className="flex flex-wrap items-baseline justify-center gap-x-3 sm:gap-x-5 leading-none"
            >
              <span className="font-serif font-light tracking-tight text-4xl sm:text-5xl md:text-6xl text-ivory group-hover:text-champagne transition-colors duration-500">
                AFLAN
              </span>{' '}
              <span className="font-serif italic font-light tracking-tight text-4xl sm:text-5xl md:text-6xl editorial-outline group-hover:text-champagne/25 transition-all duration-500">
                CONNECT
              </span>
            </div>
          </Link>
        </div>

        <div className="pt-6 border-t border-champagne/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px] tracking-[0.16em] uppercase text-taupe">
          <p>
            {`© ${currentYear} ${personalData.fullName} (${personalData.monogram}). Dirancang dengan presisi.`}
          </p>
          <p className="inline-flex items-center gap-2 text-champagne/80 tabular-nums">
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
