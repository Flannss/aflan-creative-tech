import React, { useEffect, useRef, useState } from 'react';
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
  Linkedin,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { BrandSignature } from '@/components/brand/Monogram';
import { CopyLinkButton } from '@/components/ui/CopyLinkButton';
import { navigationRoutes, personalData } from '@/data/personal';
import { contactData } from '@/data/contact';
import { useCanHoverFine } from '@/hooks/useMediaQuery';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY, SPRING_NAV_PILL } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface NavbarProps {
  onOpenCommandPalette?: () => void;
  onOpenCv?: () => void;
}

const ROUTE_BRIEF_MAP: Record<string, string> = {
  '/': 'Halaman depan: perkenalan singkat, filosofi monogram AMDZ, dan empat karya utama.',
  '/about': 'Cerita kuliah TI24A Amikom, magang PT Puskomedia, dan organisasi HMPSTI.',
  '/journey': 'Linimasa kronologis dari PKL SMK di GT Computer sampai magang dan proyek terbaru.',
  '/skills': 'Daftar stack web, mobile Flutter, uji Software QA, jaringan CCNA, dan AI-assisted coding.',
  '/projects': 'Studi kasus nyata: Kompresor Media, SatuRuang Creative, SOMASII, dan ASIS Builder.',
  '/lab': 'Ruang eksperimen langsung buat coba sistem motion, warna, dan mikro-interaksi.',
  '/games': 'Main Atelier Chess, Atelier Quadra 6×6, atau Velvet Rally — lawan AI, lokal, atau online 1v1.',
  '/achievements': 'Sertifikat resmi Cisco CCNA dan publikasi jurnal JPMBA (pratinjau & unduh PDF).',
  '/contact': 'Kirim pesan langsung ke email Aflan atau hubungi lewat LinkedIn, WhatsApp, dan GitHub.',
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

function isRoutePathActive(routePath: string, currentPath: string): boolean {
  if (routePath === '/') return currentPath === '/';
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

  const activeRouteBrief =
    ROUTE_BRIEF_MAP[activePreviewRoute.path] ?? activePreviewRoute.subtitle;

  const isLightHeaderRoute =
    (location.pathname === '/about' || location.pathname === '/contact') &&
    !overDarkSurface;

  return (
    <>
      <header
        data-global-chrome="true"
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-400 ${
          isLightHeaderRoute
            ? scrolled
              ? 'bg-[#FAF7F1]/[0.90] border-b border-espresso/12 py-2 shadow-[0_8px_24px_rgba(33,24,20,0.06)]'
              : 'bg-[#FAF7F1]/[0.78] border-b border-espresso/8 py-3.5'
            : scrolled
              ? 'bg-[#231A15]/[0.88] border-b border-[#DFC8A6]/14 py-2 shadow-[0_10px_28px_rgba(10,7,5,0.28)]'
              : 'bg-[#231A15]/[0.68] border-b border-[#DFC8A6]/10 py-3.5'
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
              const isMatchedPath = isRoutePathActive(route.path, location.pathname);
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
                          ? 'text-[#FAF7F1] font-medium'
                          : 'text-[#4A3728] hover:text-[#231A15]'
                      }`;
                    }
                    return `group/nav relative z-10 isolate px-2.5 2xl:px-3.5 py-1.5 rounded-full font-mono text-[10px] 2xl:text-[11px] tracking-[0.14em] uppercase whitespace-nowrap transition-colors duration-300 ${
                      active
                        ? 'text-[#231A15] font-medium'
                        : 'text-[#C2AA91] hover:text-[#FAF7F1]'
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
                              isLightHeaderRoute ? 'bg-[#231A15]/8' : 'bg-[#DFC8A6]/12'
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
                                ? 'bg-[#231A15] shadow-[inset_0_1px_0_rgba(223,200,166,0.22),0_4px_12px_rgba(33,24,20,0.18)]'
                                : 'bg-[#DFC8A6] shadow-[inset_0_1px_0_rgba(246,241,233,0.30),0_4px_12px_rgba(10,7,5,0.24)]'
                            }`}
                          >
                            <span
                              className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-3 h-[1.5px] rounded-full ${
                                isLightHeaderRoute ? 'bg-[#DFC8A6]' : 'bg-[#231A15]/70'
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

          <div className="flex items-center gap-2">
            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Buka indeks cepat Command Palette"
                data-cursor-label="INDEX"
                className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full border font-mono text-[10px] tracking-[0.16em] uppercase transition-colors cursor-pointer shrink-0 ${
                  isLightHeaderRoute
                    ? 'border-[#231A15]/18 bg-[#FAF7F1]/85 text-[#3A2A20] hover:border-[#8A6D4B] hover:text-[#231A15]'
                    : 'border-[#DFC8A6]/18 bg-[#2E221B]/72 text-champagne/90 hover:border-champagne/50 hover:text-ivory'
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
        data-global-chrome="true"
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
                      ? 'text-[#FAF7F1]'
                      : 'text-[#231A15]'
                    : isLightHeaderRoute
                      ? 'text-[#4A3728] hover:text-[#231A15]'
                      : 'text-[#C2AA91] hover:text-[#FAF7F1]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-tab-pill"
                    aria-hidden="true"
                    transition={prefersReducedMotion ? { duration: 0 } : SPRING_NAV_PILL}
                    className={`pointer-events-none absolute inset-0 z-0 rounded-full ${
                      isLightHeaderRoute ? 'bg-[#231A15]' : 'bg-[#DFC8A6]'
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
                  ? 'text-[#FAF7F1]'
                  : 'text-[#231A15]'
                : isLightHeaderRoute
                  ? 'text-[#4A3728] hover:text-[#231A15]'
                  : 'text-[#C2AA91] hover:text-[#FAF7F1]'
            }`}
          >
            {menuOpen && (
              <motion.span
                layoutId="mobile-tab-pill"
                aria-hidden="true"
                transition={prefersReducedMotion ? { duration: 0 } : SPRING_NAV_PILL}
                className={`pointer-events-none absolute inset-0 z-0 rounded-full ${
                  isLightHeaderRoute ? 'bg-[#231A15]' : 'bg-[#DFC8A6]'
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

      {/* Modern Asymmetric Editorial Main Menu Overlay (Zero Button Duplication) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="aflan-editorial-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Navigasi lengkap situs"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -10, transition: { duration: 0.28, ease: EASE_LUXURY } }
            }
            transition={{ duration: prefersReducedMotion ? 0.16 : 0.38, ease: EASE_LUXURY }}
            data-lenis-prevent
            className="fixed inset-0 z-65 bg-[#1A120E] text-ivory overflow-y-auto overscroll-contain will-change-[transform,opacity]"
          >
            <div className="min-h-dvh flex flex-col justify-between px-5 sm:px-8 md:px-10 lg:px-12 py-5 sm:py-7">
              {/* Minimal Top Bar: Monogram Left | Single Close Button Right */}
              <div className="max-w-[1360px] w-full mx-auto flex items-center justify-between gap-4 pb-4 border-b border-champagne/14">
                <Link to="/" onClick={closeMenu} aria-label="AFLAN Home" className="shrink-0">
                  <BrandSignature tone="light" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    triggerRef.current?.focus();
                  }}
                  aria-label="Tutup menu navigasi"
                  className="glass-liquid-badge inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full text-champagne hover:border-champagne hover:text-ivory transition-colors shrink-0 cursor-pointer"
                >
                  <span className="relative z-10 font-mono text-[10.5px] tracking-[0.18em] uppercase">
                    Tutup · Esc
                  </span>
                  <X className="relative z-10 size-4" aria-hidden="true" />
                </button>
              </div>

              {/* Asymmetric Studio Grid (~58% Airy Serif List | ~42% Smoked Cocoa Bento Card) */}
              <div className="max-w-[1360px] w-full mx-auto py-6 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center my-auto">
                <nav
                  aria-label="Daftar halaman portofolio"
                  onMouseLeave={() => setHoveredPath(null)}
                  className="md:col-span-7 min-w-0 divide-y divide-champagne/10 border-y border-champagne/10"
                >
                  {navigationRoutes.map((route, i) => {
                    const isCurrent = isRoutePathActive(route.path, location.pathname);
                    const isHighlighted =
                      hoveredPath !== null ? hoveredPath === route.path : isCurrent;
                    const isDimmed = hoveredPath !== null && !isHighlighted;

                    return (
                      <motion.div
                        key={route.path}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                        className={`relative transition-opacity duration-300 ${
                          isDimmed ? 'md:opacity-40' : 'opacity-100'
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
                          className="relative isolate group flex items-center justify-between gap-4 py-3 sm:py-3.5 px-3 sm:px-4 min-h-[52px] transition-colors"
                        >
                          {isHighlighted && (
                            <motion.span
                              layoutId="menu-row-highlight"
                              aria-hidden="true"
                              transition={prefersReducedMotion ? { duration: 0 } : SPRING_NAV_PILL}
                              className="pointer-events-none absolute inset-0 z-0 bg-[#2E221B]/85 border-l-2 border-champagne"
                            />
                          )}

                          <div className="relative z-10 flex items-baseline gap-4 min-w-0">
                            <span className="font-mono text-[10.5px] tracking-[0.2em] text-champagne/70 tabular-nums shrink-0">
                              {route.index}
                            </span>
                            <motion.span
                              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                delay: prefersReducedMotion ? 0 : 0.03 + i * 0.025,
                                duration: 0.32,
                                ease: EASE_LUXURY,
                              }}
                              className={`inline-block font-serif text-2xl sm:text-3xl lg:text-[2.25rem] leading-[1.2] font-light transition-[transform,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                isHighlighted
                                  ? 'text-champagne italic translate-x-2'
                                  : 'text-ivory group-hover:text-champagne group-hover:italic group-hover:translate-x-2'
                              }`}
                            >
                              {route.label}
                            </motion.span>
                            {isCurrent && (
                              <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-champagne/80">
                                · Aktif
                              </span>
                            )}
                          </div>

                          <ArrowUpRight
                            className={`relative z-10 size-4 shrink-0 transition-all duration-300 ${
                              isHighlighted
                                ? 'text-champagne translate-x-0.5 -translate-y-0.5'
                                : 'text-champagne/45 group-hover:text-champagne group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                            }`}
                            aria-hidden="true"
                          />
                        </Link>
                      </motion.div>
                    );
                  })}
                </nav>

                {/* Right Column (~42%): Smoked Cocoa Bento Preview + Unified Quick Actions */}
                <aside className="md:col-span-5 min-w-0 flex flex-col gap-5">
                  <div className="rounded-2xl border border-champagne/16 bg-[#2E221B] p-6 sm:p-7 space-y-6 shadow-[0_20px_50px_rgba(10,6,4,0.45)]">
                    <motion.div
                      key={activePreviewRoute.path}
                      initial={prefersReducedMotion ? false : { opacity: 0.72, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, ease: EASE_LUXURY }}
                      className="space-y-2.5"
                    >
                      <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-champagne/80 tabular-nums">
                        HALAMAN {activePreviewRoute.index}
                      </span>
                      <p className="font-serif text-3xl sm:text-4xl font-light text-ivory leading-tight">
                        {activePreviewRoute.label}
                      </p>
                      <p className="font-sans text-sm text-ivory/80 leading-[1.68]">
                        {activeRouteBrief}
                      </p>
                    </motion.div>

                    <div className="pt-5 border-t border-champagne/14 space-y-3">
                      <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-taupe">
                        AKSI CEPAT
                      </p>
                      <div className="flex flex-wrap items-center gap-2.5">
                        {onOpenCv && (
                          <button
                            type="button"
                            onClick={() => {
                              closeMenu();
                              onOpenCv();
                            }}
                            data-cursor-label="CV"
                            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-full bg-champagne text-[#1A120E] font-mono text-[10px] tracking-[0.15em] uppercase font-medium hover:bg-ivory transition-colors cursor-pointer"
                          >
                            <FileText className="size-3.5" aria-hidden="true" />
                            <span>CV PDF</span>
                          </button>
                        )}

                        <a
                          href={contactData.linkedinHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="open"
                          className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-full border border-champagne/25 bg-[#231A15] font-mono text-[10px] tracking-[0.14em] uppercase text-ivory hover:border-champagne hover:text-champagne transition-colors"
                        >
                          <Linkedin className="size-3.5" aria-hidden="true" />
                          <span>LinkedIn</span>
                        </a>

                        <a
                          href={contactData.githubHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="open"
                          className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-full border border-champagne/25 bg-[#231A15] font-mono text-[10px] tracking-[0.14em] uppercase text-ivory hover:border-champagne hover:text-champagne transition-colors"
                        >
                          <Github className="size-3.5" aria-hidden="true" />
                          <span>GitHub</span>
                        </a>

                        <CopyLinkButton
                          url={contactData.email}
                          label="Salin Email"
                          copiedLabel="Tersalin"
                          toastTitle="Email Tersalin"
                          surface="dark"
                          size="sm"
                          className="min-h-[42px]"
                        />
                      </div>
                    </div>
                  </div>
                </aside>
              </div>

              {/* Minimal Single-Line Footer */}
              <div className="max-w-[1360px] w-full mx-auto pt-4 border-t border-champagne/14 flex flex-wrap items-center justify-between gap-3 font-mono text-[10.5px] tracking-[0.16em] uppercase text-taupe">
                <span className="inline-flex items-center gap-2 text-champagne/85 tabular-nums">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-champagne" />
                  Purwokerto · {wibTime} WIB
                </span>
                {onOpenCommandPalette && (
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      onOpenCommandPalette();
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[38px] text-champagne/85 hover:text-ivory transition-colors cursor-pointer"
                  >
                    <Search className="size-3.5" aria-hidden="true" />
                    <span>⌘K Cari Cepat</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export const Navbar = React.memo(NavbarComponent);
