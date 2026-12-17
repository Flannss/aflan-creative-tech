import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import {
  ArrowUpRight,
  Compass,
  FileText,
  FolderKanban,
  Gamepad2,
  Github,
  Home,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { BrandSignature, MonogramMark } from '@/components/brand/Monogram';
import { CopyLinkButton } from '@/components/ui/CopyLinkButton';
import { navigationRoutes, personalData } from '@/data/personal';
import { contactData } from '@/data/contact';
import { calculateExactAge } from '@/utils/age';
import { useCanHoverFine } from '@/hooks/useMediaQuery';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY, SPRING_NAV_PILL } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface NavbarProps {
  onOpenCommandPalette?: () => void;
  onOpenCv?: () => void;
}

interface RouteContextSpec {
  tag: string;
  summary: string;
  highlights: readonly string[];
  motif: 'compass' | 'grid' | 'axis' | 'layers';
}

const ROUTE_CONTEXT_MAP: Record<string, RouteContextSpec> = {
  '/': {
    tag: 'EDITORIAL COVER',
    summary:
      'Halaman utama Warm Luxury Espresso: masthead Playfair Display, Dual-Track Marquee, filosofi monogram AMDZ, dan Selected Works.',
    highlights: ['Playfair Masthead', 'AMDZ Philosophy', 'Dual-Track Marquee'],
    motif: 'compass',
  },
  '/about': {
    tag: 'PERSONAL DOSSIER',
    summary:
      'Profil lengkap Aflan Mu\'afa Dzulfiqar, mahasiswa S1 Teknologi Informasi (TI24A) Amikom, alumni SMK Wiworotomo, dan Programmer Intern PT Puskomedia.',
    highlights: ['S1 TI24A Amikom', 'PT Puskomedia QA', 'Purwokerto · ID'],
    motif: 'layers',
  },
  '/journey': {
    tag: 'CHRONICLE & TIMELINE',
    summary:
      'Perjalanan karir dan akademik dari PKL GT Computer Purwokerto hingga peran Programmer Intern QA pada ASIS Builder.',
    highlights: ['GT Computer PKL', 'PT Puskomedia', 'Sticky Chronicle'],
    motif: 'axis',
  },
  '/skills': {
    tag: 'ENGINEERING MATRIX',
    summary:
      'Kapabilitas React/TypeScript, PHP/Laravel, Flutter & MySQL, Software QA berbasis bukti, serta Jaringan Komputer (CCNA) & Cybersecurity.',
    highlights: ['React & Laravel', 'Flutter & MySQL', 'QA & CCNA'],
    motif: 'grid',
  },
  '/projects': {
    tag: 'SELECTED ARCHIVE',
    summary:
      'Arsip karya pilihan termasuk Kompresor Media · BY AMDZ, SatuRuangCreative, aplikasi kampus SOMASII, dan evaluasi fungsional ASIS Builder (NDA).',
    highlights: ['Kompresor Media', 'SatuRuangCreative', 'SOMASII · ASIS'],
    motif: 'layers',
  },
  '/lab': {
    tag: 'MOTION WORKBENCH',
    summary:
      'Laboratorium 9 modul interaktif untuk menguji kurva easing luxury, token tipografi, dan micro-interactions taktil 60fps.',
    highlights: ['Modules 01–09', 'Spring Kinematics', 'Token Specimen'],
    motif: 'compass',
  },
  '/games': {
    tag: 'ATELIER ARCADE',
    summary:
      'Tiga game interaktif non-kartu: Atelier Chess (Staunton wideboard), Atelier Quadra (duel rotasi kuadran 6×6), dan Velvet Rally (3 variasi arena 120fps) dengan AI, Lokal & Online 1v1.',
    highlights: ['Atelier Chess', 'Atelier Quadra', 'Velvet Rally · Online'],
    motif: 'grid',
  },
  '/achievements': {
    tag: 'CREDENTIALS & PRESS',
    summary:
      'Catatan sertifikasi Cisco CCNA (Jul 2026) serta publikasi artikel ilmiah JPMBA "Pelatihan Dasar Pemrograman Bahasa Python untuk Siswa SMP Muhammadiyah 1 Purwokerto" (Vol. 3 No. 11, 2026).',
    highlights: ['Cisco CCNA', 'JPMBA Vol. 3 No. 11', 'Verified Record'],
    motif: 'axis',
  },
  '/contact': {
    tag: 'CORRESPONDENCE',
    summary:
      'Kanal langsung untuk diskusi pengembangan produk web, kolaborasi UI engineering, maupun kebutuhan Software QA.',
    highlights: ['Direct Inbox', 'GitHub · Flannss', 'Quick Copy Email'],
    motif: 'compass',
  },
};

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

const ContextMotifSvg: React.FC<{ motif: RouteContextSpec['motif'] }> = ({
  motif,
}) => {
  if (motif === 'grid') {
    return (
      <svg viewBox="0 0 120 72" className="w-24 h-14 text-champagne/35" aria-hidden="true">
        <rect x="2" y="2" width="116" height="68" fill="none" stroke="currentColor" strokeWidth="1" />
        <line x1="40" y1="2" x2="40" y2="70" stroke="currentColor" strokeWidth="0.75" />
        <line x1="80" y1="2" x2="80" y2="70" stroke="currentColor" strokeWidth="0.75" />
        <line x1="2" y1="36" x2="118" y2="36" stroke="currentColor" strokeWidth="0.75" />
        <circle cx="40" cy="36" r="2.5" fill="currentColor" />
      </svg>
    );
  }
  if (motif === 'axis') {
    return (
      <svg viewBox="0 0 120 72" className="w-24 h-14 text-champagne/35" aria-hidden="true">
        <line x1="8" y1="58" x2="112" y2="14" stroke="currentColor" strokeWidth="1" />
        <circle cx="24" cy="51" r="3" fill="currentColor" />
        <circle cx="60" cy="36" r="3" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="96" cy="21" r="3" fill="currentColor" />
        <line x1="8" y1="64" x2="112" y2="64" stroke="currentColor" strokeDasharray="3 4" strokeWidth="0.75" />
      </svg>
    );
  }
  if (motif === 'layers') {
    return (
      <svg viewBox="0 0 120 72" className="w-24 h-14 text-champagne/35" aria-hidden="true">
        <rect x="10" y="10" width="76" height="44" fill="none" stroke="currentColor" strokeWidth="1" />
        <rect x="22" y="18" width="76" height="44" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
        <rect x="34" y="26" width="76" height="38" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 72" className="w-24 h-14 text-champagne/35" aria-hidden="true">
      <circle cx="60" cy="36" r="28" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="60" cy="36" r="16" fill="none" stroke="currentColor" strokeDasharray="3 4" strokeWidth="0.9" />
      <line x1="20" y1="36" x2="100" y2="36" stroke="currentColor" strokeWidth="0.75" />
      <line x1="60" y1="4" x2="60" y2="68" stroke="currentColor" strokeWidth="0.75" />
    </svg>
  );
};

function isRoutePathActive(routePath: string, currentPath: string): boolean {
  if (routePath === '/') {
    return currentPath === '/';
  }
  if (routePath === '/projects') {
    return currentPath === '/projects' || currentPath.startsWith('/projects/');
  }
  if (routePath === '/achievements') {
    return currentPath === '/achievements' || currentPath === '/honors';
  }
  if (routePath === '/lab') {
    return currentPath === '/lab' || currentPath === '/creative-lab';
  }
  return currentPath === routePath;
}

const NavbarComponent: React.FC<NavbarProps> = ({ onOpenCommandPalette, onOpenCv }) => {
  const location = useLocation();
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [overDarkSurface, setOverDarkSurface] = useState(false);
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);
  const [navHoverPath, setNavHoverPath] = useState<string | null>(null);
  const [wibTime, setWibTime] = useState<string>(getPurwokertoWibTime);
  const prefersReducedMotion = useReducedMotion();
  const canHoverFine = useCanHoverFine();
  const enableSheenFx = canHoverFine && !prefersReducedMotion;
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const navX = useMotionValue(0);
  const navY = useMotionValue(0);
  const navDarkSheen = useMotionTemplate`radial-gradient(170px circle at ${navX}px ${navY}px, rgba(223,200,166,0.20) 0%, rgba(185,141,97,0.08) 44%, transparent 72%)`;
  const navLightSheen = useMotionTemplate`radial-gradient(170px circle at ${navX}px ${navY}px, rgba(185,141,97,0.18) 0%, rgba(138,109,75,0.07) 44%, transparent 72%)`;

  const menuOpen = menuOpenPath === location.pathname;
  const openMenu = () => {
    setHoveredPath(null);
    setWibTime(getPurwokertoWibTime());
    setMenuOpenPath(location.pathname);
  };
  const closeMenu = () => {
    setHoveredPath(null);
    setMenuOpenPath(null);
  };

  const ageDetails = useMemo(
    () => calculateExactAge(personalData.birthDateISO),
    [],
  );

  useEffect(() => {
    const syncHeaderSurface = () => {
      setScrolled(window.scrollY > 24);

      const forcedTheme = document.documentElement.dataset.headerTheme;
      if (forcedTheme === 'dark') {
        setOverDarkSurface(true);
        return;
      }
      if (forcedTheme === 'light') {
        setOverDarkSurface(false);
        return;
      }

      const darkSections = document.querySelectorAll<HTMLElement>(
        '[data-nav-surface="dark"]',
      );
      const probeY = 56;
      let intersectsDark = false;
      darkSections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          intersectsDark = true;
        }
      });
      setOverDarkSurface(intersectsDark);
    };

    syncHeaderSurface();
    const rafId = window.requestAnimationFrame(syncHeaderSurface);
    window.addEventListener('scroll', syncHeaderSurface, { passive: true });
    window.addEventListener('resize', syncHeaderSurface, { passive: true });
    window.addEventListener('aflan-nav-theme-sync', syncHeaderSurface);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', syncHeaderSurface);
      window.removeEventListener('resize', syncHeaderSurface);
      window.removeEventListener('aflan-nav-theme-sync', syncHeaderSurface);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    pauseScroll();

    const timeInterval = window.setInterval(() => {
      setWibTime(getPurwokertoWibTime());
    }, 30_000);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setHoveredPath(null);
        setMenuOpenPath(null);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      resumeScroll();
      window.clearInterval(timeInterval);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen, pauseScroll, resumeScroll]);

  const activePreviewRoute =
    navigationRoutes.find((r) => r.path === hoveredPath) ??
    navigationRoutes.find((r) => isRoutePathActive(r.path, location.pathname)) ??
    navigationRoutes[0];

  const activeRouteContext =
    ROUTE_CONTEXT_MAP[activePreviewRoute.path] ?? ROUTE_CONTEXT_MAP['/'];

  const isLightHeaderRoute =
    (location.pathname === '/about' ||
      location.pathname === '/contact') &&
    !overDarkSurface;

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-400 ${
          isLightHeaderRoute
            ? scrolled
              ? 'bg-[#F5EFE6]/[0.90] border-b border-espresso/12 py-2 shadow-[0_8px_24px_rgba(33,24,20,0.06)]'
              : 'bg-[#F5EFE6]/[0.78] border-b border-espresso/8 py-3.5'
            : scrolled
              ? 'bg-[#221915]/[0.88] border-b border-[#DFC8A6]/14 py-2 shadow-[0_10px_28px_rgba(10,7,5,0.28)]'
              : 'bg-[#221915]/[0.68] border-b border-[#DFC8A6]/10 py-3.5'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-7 md:px-10 lg:px-12 flex items-center justify-between gap-3 sm:gap-4">
          <Link
            to="/"
            aria-label="AFLAN Home"
            data-cursor="HOME"
            onMouseEnter={() => prefetchRoute('/')}
            className="shrink-0 focus-visible:outline-2 focus-visible:outline-champagne rounded-sm"
          >
            <BrandSignature
              compact={scrolled}
              tone={isLightHeaderRoute ? 'dark' : 'light'}
            />
          </Link>

          <nav
            aria-label="Primary navigation"
            onMouseMove={(e) => {
              if (!enableSheenFx) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const y = e.clientY - rect.top;
              navX.set(x);
              navY.set(y);
              e.currentTarget.style.setProperty('--gx', `${x}px`);
              e.currentTarget.style.setProperty('--gy', `${y}px`);
            }}
            onMouseLeave={() => setNavHoverPath(null)}
            className={`group/pill relative isolate overflow-hidden hidden xl:flex items-center gap-0.5 2xl:gap-1 px-2 2xl:px-2.5 py-1.5 rounded-full ${
              isLightHeaderRoute ? 'glass-liquid-lens-light' : 'glass-liquid-lens'
            }`}
          >
            {enableSheenFx && (
              <motion.span
                aria-hidden="true"
                style={{ background: isLightHeaderRoute ? navLightSheen : navDarkSheen }}
                className="pointer-events-none absolute inset-0 z-0 rounded-full opacity-0 group-hover/pill:opacity-100 transition-opacity duration-300"
              />
            )}
            {navigationRoutes.map((route) => {
              const isMatchedPath = isRoutePathActive(
                route.path,
                location.pathname,
              );
              const isGhostHovered = navHoverPath === route.path;

              return (
                <NavLink
                  key={route.path}
                  to={route.path}
                  end={route.path === '/'}
                  onMouseEnter={() => {
                    setNavHoverPath(route.path);
                    prefetchRoute(route.path);
                  }}
                  onFocus={() => {
                    setNavHoverPath(route.path);
                    prefetchRoute(route.path);
                  }}
                  onTouchStart={() => prefetchRoute(route.path)}
                  className={({ isActive }) => {
                    const active = isActive || isMatchedPath;
                    if (isLightHeaderRoute) {
                      return `group/nav relative z-10 isolate px-2.5 2xl:px-3.5 py-1.5 rounded-full font-mono text-[10px] 2xl:text-[11px] tracking-[0.14em] uppercase whitespace-nowrap transition-colors duration-300 ${
                        active
                          ? 'text-[#F6F1E9] font-medium'
                          : 'text-[#4A3728] hover:text-[#211814]'
                      }`;
                    }
                    return `group/nav relative z-10 isolate px-2.5 2xl:px-3.5 py-1.5 rounded-full font-mono text-[10px] 2xl:text-[11px] tracking-[0.14em] uppercase whitespace-nowrap transition-colors duration-300 ${
                      active
                        ? 'text-[#211814] font-medium'
                        : 'text-[#C2AA91] hover:text-[#F6F1E9]'
                    }`;
                  }}
                >
                  {({ isActive }) => {
                    const active = isActive || isMatchedPath;
                    return (
                      <>
                        {!active && isGhostHovered && (
                          <motion.span
                            layoutId="nav-hover"
                            aria-hidden="true"
                            transition={
                              prefersReducedMotion ? { duration: 0 } : SPRING_NAV_PILL
                            }
                            className={`pointer-events-none absolute inset-0 z-0 rounded-full ${
                              isLightHeaderRoute ? 'bg-[#211814]/8' : 'bg-[#DFC8A6]/12'
                            }`}
                          />
                        )}
                        {active && (
                          <motion.span
                            layoutId="aflan-nav-pill"
                            aria-hidden="true"
                            transition={
                              prefersReducedMotion ? { duration: 0 } : SPRING_NAV_PILL
                            }
                            className={`pointer-events-none absolute inset-0 z-0 rounded-full ${
                              isLightHeaderRoute
                                ? 'bg-[#211814] shadow-[inset_0_1px_0_rgba(223,200,166,0.22),0_4px_12px_rgba(33,24,20,0.18)]'
                                : 'bg-[#DFC8A6] shadow-[inset_0_1px_0_rgba(246,241,233,0.30),0_4px_12px_rgba(10,7,5,0.24)]'
                            }`}
                          >
                            <span
                              className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-3 h-[1.5px] rounded-full ${
                                isLightHeaderRoute ? 'bg-[#DFC8A6]' : 'bg-[#211814]/70'
                              }`}
                            />
                          </motion.span>
                        )}
                        <span className="relative z-10 inline-flex overflow-hidden align-middle leading-[1.35] py-0.5 px-0.5 -my-0.5">
                          <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/nav:-translate-y-[125%] motion-reduce:transform-none">
                            {route.shortLabel}
                          </span>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0.5 inline-block italic translate-y-[125%] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/nav:translate-y-0 motion-reduce:hidden"
                          >
                            {route.shortLabel}
                          </span>
                        </span>
                      </>
                    );
                  }}
                </NavLink>
              );
            })}
          </nav>

          {/* Cohesive Right Dock: Subtle ⌘K Quick Index (all sizes; full Menu lives in Floating Pill Bottom Bar on <1280px) */}
          <div className="flex items-center gap-2">
            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Buka indeks cepat Command Palette"
                data-cursor-label="INDEX"
                className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full border font-mono text-[10px] tracking-[0.16em] uppercase transition-colors cursor-pointer shrink-0 ${
                  isLightHeaderRoute
                    ? 'border-[#211814]/18 bg-[#FCF9F4]/85 text-[#3A312B] hover:border-[#8A6D4B] hover:text-[#211814]'
                    : 'border-[#DFC8A6]/18 bg-[#241B16]/72 text-champagne/90 hover:border-champagne/50 hover:text-ivory'
                }`}
              >
                <Search className="size-3.5" aria-hidden="true" />
                <span>⌘K</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile & Tablet (<1280px) Floating Pill Bottom Tab Bar (Thumb-Friendly 5-Item Dock) */}
      <nav
        aria-label="Navigasi cepat bawah"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        className="xl:hidden fixed bottom-3.5 left-1/2 -translate-x-1/2 z-50 w-[min(94vw,430px)] pointer-events-none"
      >
        <div
          className={`pointer-events-auto relative isolate flex items-center justify-between gap-1 px-2 py-1.5 rounded-full ${
            isLightHeaderRoute ? 'glass-liquid-lens-light' : 'glass-liquid-lens'
          }`}
        >
          {(
            [
              { path: '/', label: 'Home', icon: Home },
              { path: '/projects', label: 'Works', icon: FolderKanban },
              { path: '/journey', label: 'Journey', icon: Compass },
              { path: '/games', label: 'Games', icon: Gamepad2 },
            ] as const
          ).map(({ path, label, icon: Icon }) => {
            const active = !menuOpen && isRoutePathActive(path, location.pathname);
            return (
              <Link
                key={path}
                to={path}
                onTouchStart={() => prefetchRoute(path)}
                onMouseEnter={() => prefetchRoute(path)}
                aria-current={active ? 'page' : undefined}
                className={`relative isolate flex-1 min-h-[46px] px-1.5 py-1.5 rounded-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? isLightHeaderRoute
                      ? 'text-[#F6F1E9]'
                      : 'text-[#211814]'
                    : isLightHeaderRoute
                      ? 'text-[#4A3728] hover:text-[#211814]'
                      : 'text-[#C2AA91] hover:text-[#F6F1E9]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-tab-pill"
                    aria-hidden="true"
                    transition={prefersReducedMotion ? { duration: 0 } : SPRING_NAV_PILL}
                    className={`pointer-events-none absolute inset-0 z-0 rounded-full ${
                      isLightHeaderRoute ? 'bg-[#211814]' : 'bg-[#DFC8A6]'
                    }`}
                  />
                )}
                <Icon className="relative z-10 size-4 shrink-0" aria-hidden="true" />
                <span className="relative z-10 font-mono text-[9px] tracking-[0.12em] uppercase leading-none font-medium">
                  {label}
                </span>
              </Link>
            );
          })}

          <button
            ref={triggerRef}
            type="button"
            onClick={() => (menuOpen ? closeMenu() : openMenu())}
            aria-expanded={menuOpen}
            aria-controls="aflan-editorial-menu"
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu lengkap'}
            className={`relative isolate flex-1 min-h-[46px] px-1.5 py-1.5 rounded-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              menuOpen
                ? isLightHeaderRoute
                  ? 'text-[#F6F1E9]'
                  : 'text-[#211814]'
                : isLightHeaderRoute
                  ? 'text-[#4A3728] hover:text-[#211814]'
                  : 'text-[#C2AA91] hover:text-[#F6F1E9]'
            }`}
          >
            {menuOpen && (
              <motion.span
                layoutId="mobile-tab-pill"
                aria-hidden="true"
                transition={prefersReducedMotion ? { duration: 0 } : SPRING_NAV_PILL}
                className={`pointer-events-none absolute inset-0 z-0 rounded-full ${
                  isLightHeaderRoute ? 'bg-[#211814]' : 'bg-[#DFC8A6]'
                }`}
              />
            )}
            {menuOpen ? (
              <X className="relative z-10 size-4 shrink-0" aria-hidden="true" />
            ) : (
              <Menu className="relative z-10 size-4 shrink-0" aria-hidden="true" />
            )}
            <span className="relative z-10 font-mono text-[9px] tracking-[0.12em] uppercase leading-none font-medium">
              {menuOpen ? 'Close' : 'Menu'}
            </span>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="aflan-editorial-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Full site navigation"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -12 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: -10,
                    transition: { duration: 0.3, ease: EASE_LUXURY },
                  }
            }
            transition={{ duration: prefersReducedMotion ? 0.16 : 0.42, ease: EASE_LUXURY }}
            data-lenis-prevent
            className="fixed inset-0 z-65 bg-obsidian text-ivory overflow-y-auto overscroll-contain will-change-[transform,opacity]"
          >
            <div className="studio-vignette min-h-dvh flex flex-col justify-between px-5 sm:px-7 md:px-10 lg:px-12 py-6 sm:py-7">
              {/* Top Overlay Header */}
              <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between gap-2.5 sm:gap-3 pb-4 sm:pb-5 border-b border-champagne/15">
                <Link to="/" onClick={closeMenu} aria-label="AFLAN Home" className="shrink-0">
                  <BrandSignature tone="light" />
                </Link>
                <div className="flex items-center gap-2 shrink-0">
                  {onOpenCv && (
                    <button
                      type="button"
                      onClick={() => {
                        closeMenu();
                        onOpenCv();
                      }}
                      data-cursor-label="CV"
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full border border-champagne/40 bg-champagne/12 font-mono text-[10px] tracking-[0.16em] uppercase text-champagne hover:border-champagne hover:bg-champagne/20 hover:text-ivory transition-colors cursor-pointer"
                    >
                      <FileText className="size-3.5" aria-hidden="true" />
                      <span>Lihat &amp; Unduh CV</span>
                    </button>
                  )}

                  {onOpenCommandPalette && (
                    <button
                      type="button"
                      onClick={() => {
                        closeMenu();
                        onOpenCommandPalette();
                      }}
                      aria-label="Open Quick Index Command Palette"
                      className="glass-liquid-badge inline-flex items-center gap-1.5 min-h-[44px] px-3 sm:px-3.5 py-2 rounded-full text-champagne hover:border-champagne hover:text-ivory transition-colors shrink-0 cursor-pointer font-mono text-[10px] sm:text-[11px] tracking-[0.15em] uppercase"
                    >
                      <Search className="relative z-10 size-3.5" aria-hidden="true" />
                      <span className="relative z-10 sm:hidden">⌘K</span>
                      <span className="relative z-10 hidden sm:inline">⌘K · Quick Index</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      triggerRef.current?.focus();
                    }}
                    aria-label="Close navigation menu"
                    className="glass-liquid-badge inline-flex items-center gap-2 min-h-[44px] px-3.5 sm:px-4 py-2 rounded-full text-champagne hover:border-champagne hover:text-ivory transition-colors shrink-0 cursor-pointer"
                  >
                    <span className="relative z-10 font-mono text-[11px] tracking-[0.2em] uppercase">
                      Close
                    </span>
                    <X className="relative z-10 size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Editorial Directory + Right Live Context Panel */}
              <div className="max-w-[1440px] w-full mx-auto py-5 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center my-auto">
                <nav
                  aria-label="Portfolio page directory"
                  onMouseLeave={() => setHoveredPath(null)}
                  className="md:col-span-7 min-w-0 divide-y divide-champagne/12 border-y border-champagne/12"
                >
                  {navigationRoutes.map((route, i) => {
                    const isCurrent = isRoutePathActive(
                      route.path,
                      location.pathname,
                    );
                    const isHighlighted =
                      hoveredPath !== null ? hoveredPath === route.path : isCurrent;
                    const isDimmed = hoveredPath !== null && !isHighlighted;

                    return (
                      <motion.div
                        key={route.path}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                        className={`relative transition-opacity duration-300 ${
                          isDimmed ? 'md:opacity-45' : 'opacity-100'
                        }`}
                      >
                        <Link
                          to={route.path}
                          onMouseEnter={() => {
                            setHoveredPath(route.path);
                            prefetchRoute(route.path);
                          }}
                          onFocus={() => {
                            setHoveredPath(route.path);
                            prefetchRoute(route.path);
                          }}
                          onTouchStart={() => prefetchRoute(route.path)}
                          onClick={closeMenu}
                          className="relative isolate group grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(195px,max-content)_minmax(0,1fr)_auto] md:grid-cols-[minmax(160px,max-content)_minmax(0,1fr)_auto] xl:grid-cols-[minmax(230px,max-content)_minmax(0,1fr)_auto] items-center gap-x-4 xl:gap-x-6 py-3.5 sm:py-4 px-3.5 sm:px-4 min-h-[56px] transition-colors"
                        >
                          {isHighlighted && (
                            <motion.span
                              layoutId="menu-row-highlight"
                              aria-hidden="true"
                              transition={prefersReducedMotion ? { duration: 0 } : SPRING_NAV_PILL}
                              className="pointer-events-none absolute inset-0 z-0 bg-espresso/75 border-l-2 border-champagne"
                            />
                          )}

                          <div className="relative z-10 min-w-0 flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-4">
                            <div className="flex items-baseline gap-3 sm:gap-4 min-w-0">
                              <span className="font-mono text-[11px] tracking-[0.22em] text-champagne/80 tabular-nums shrink-0">
                                {route.index}
                              </span>
                              <motion.span
                                initial={
                                  prefersReducedMotion
                                    ? false
                                    : { opacity: 0, y: 12 }
                                }
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  delay: prefersReducedMotion ? 0 : 0.04 + i * 0.03,
                                  duration: 0.36,
                                  ease: EASE_LUXURY,
                                }}
                                className="inline-block"
                              >
                                <span
                                  className={`inline-block font-serif text-[1.6rem] sm:text-3xl md:text-[1.75rem] xl:text-[2.45rem] leading-[1.32] py-1 pr-3 -my-1 whitespace-nowrap transition-[transform,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                    isHighlighted
                                      ? 'text-champagne italic translate-x-2'
                                      : 'text-ivory group-hover:text-champagne group-hover:italic group-hover:translate-x-2'
                                  }`}
                                >
                                  {route.label}
                                </span>
                              </motion.span>
                              {isCurrent && (
                                <span className="sm:hidden inline-flex items-center px-2 py-0.5 rounded-full border border-champagne/40 bg-champagne/10 font-mono text-[9px] tracking-[0.16em] uppercase text-champagne shrink-0">
                                  Active
                                </span>
                              )}
                            </div>

                            <span className="sm:hidden font-sans text-[11px] text-taupe truncate pl-7">
                              {route.subtitle}
                            </span>
                          </div>

                          <span className="relative z-10 hidden sm:block min-w-0 text-right font-sans text-xs leading-snug text-taupe group-hover:text-ivory/90 transition-colors">
                            {route.subtitle}
                          </span>

                          <ArrowUpRight
                            className={`relative z-10 size-4 shrink-0 transition-all duration-300 ${
                              isHighlighted
                                ? 'text-champagne translate-x-0.5 -translate-y-0.5'
                                : 'text-champagne/55 group-hover:text-champagne group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                            }`}
                            aria-hidden="true"
                          />
                        </Link>
                      </motion.div>
                    );
                  })}
                </nav>

                {/* Live Editorial Context Panel (Tablet & Desktop >= 768px) */}
                <aside className="hidden md:flex md:col-span-5 min-w-0 flex-col pl-4 lg:pl-8 border-l border-champagne/18">
                  <div className="relative overflow-hidden rounded-2xl border border-champagne/18 bg-umber p-6 lg:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                    <motion.div
                      key={activePreviewRoute.path}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0.78, y: 4 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18, ease: EASE_LUXURY }}
                      className="space-y-5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-brass">
                          PAGE {activePreviewRoute.index} · {activeRouteContext.tag}
                        </span>
                        <MonogramMark size={24} className="text-brass/85 shrink-0" />
                      </div>

                      <div className="relative flex items-center justify-between gap-4 py-4 px-5 rounded-xl bg-obsidian/90 border border-champagne/15">
                        <div className="min-w-0">
                          <p className="font-serif text-3xl lg:text-4xl font-light text-ivory leading-[1.22] pb-0.5">
                            {activePreviewRoute.label}
                          </p>
                          <p className="font-sans text-xs text-champagne/90 mt-1.5">
                            {activePreviewRoute.subtitle}
                          </p>
                        </div>
                        <div className="relative flex items-center justify-end shrink-0">
                          <ContextMotifSvg motif={activeRouteContext.motif} />
                          <span className="pointer-events-none absolute right-0 font-serif italic text-5xl text-champagne/15 leading-none select-none">
                            {activePreviewRoute.index}
                          </span>
                        </div>
                      </div>

                      <p className="font-sans text-xs lg:text-sm text-ivory/85 leading-relaxed">
                        {activeRouteContext.summary}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {activeRouteContext.highlights.map((chip) => (
                          <span
                            key={chip}
                            className="px-3 py-1 rounded-full border border-champagne/22 bg-obsidian/70 font-mono text-[9px] tracking-[0.16em] uppercase text-champagne"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-champagne/15 text-xs">
                        <div>
                          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-taupe">
                            Identitas
                          </p>
                          <p className="text-ivory mt-1 truncate">{personalData.fullName}</p>
                        </div>
                        <div>
                          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-taupe">
                            Usia &amp; Basis
                          </p>
                          <p className="text-ivory mt-1">
                            {ageDetails.age} Tahun · Purwokerto
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </aside>
              </div>

              {/* Quick Utility Dock (Desktop, Tablet & Mobile) */}
              <div className="max-w-[1440px] w-full mx-auto pt-5 border-t border-champagne/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-taupe">
                  <span className="inline-flex items-center gap-2 text-champagne tabular-nums">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-champagne"
                    />
                    PURWOKERTO · {wibTime} WIB
                  </span>
                  <span aria-hidden="true" className="hidden sm:inline text-champagne/25">
                    ·
                  </span>
                  <span className="hidden sm:inline">
                    {personalData.university}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                  {onOpenCv && (
                    <button
                      type="button"
                      onClick={() => {
                        closeMenu();
                        onOpenCv();
                      }}
                      data-cursor-label="CV"
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full border border-champagne/40 bg-champagne/12 font-mono text-[10px] tracking-[0.16em] uppercase text-champagne hover:border-champagne hover:bg-champagne/20 hover:text-ivory transition-colors cursor-pointer"
                    >
                      <FileText className="size-3.5" aria-hidden="true" />
                      <span>Lihat &amp; Unduh CV</span>
                    </button>
                  )}

                  {onOpenCommandPalette && (
                    <button
                      type="button"
                      onClick={() => {
                        closeMenu();
                        onOpenCommandPalette();
                      }}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full border border-champagne/25 bg-espresso/60 font-mono text-[10px] tracking-[0.16em] uppercase text-champagne hover:border-champagne hover:bg-espresso transition-colors cursor-pointer"
                    >
                      <Search className="size-3" aria-hidden="true" />
                      <span>⌘K Quick Index</span>
                    </button>
                  )}

                  <CopyLinkButton
                    url={contactData.email}
                    label="Copy Email"
                    copiedLabel="Email Copied"
                    toastTitle="Email Tersalin"
                    surface="dark"
                    size="sm"
                    className="min-h-[44px]"
                  />

                  <a
                    href={contactData.githubHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Profil GitHub ${contactData.githubHandle}`}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full border border-champagne/25 bg-espresso/50 font-mono text-[10px] tracking-[0.16em] uppercase text-ivory hover:border-champagne hover:text-champagne transition-colors"
                  >
                    <Github className="size-3.5" aria-hidden="true" />
                    <span>{contactData.githubHandle}</span>
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export const Navbar = React.memo(NavbarComponent);
