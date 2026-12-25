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
  FileText,
  FlaskConical,
  FolderKanban,
  Gamepad2,
  Github,
  Home,
  Linkedin,
  Search,
} from 'lucide-react';
import { BrandSignature } from '@/components/brand/Monogram';
import { CopyLinkButton } from '@/components/ui/CopyLinkButton';
import { navigationRoutes, personalData } from '@/data/personal';
import { contactData } from '@/data/contact';
import { useCanHoverFine } from '@/hooks/useMediaQuery';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY } from '@/utils/motion';
import { prefetchRoute } from '@/utils/routePrefetch';

interface NavbarProps {
  onOpenCommandPalette?: () => void;
  onOpenCv?: () => void;
}

const BUBBLE_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 34,
  mass: 0.8,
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

/**
 * Animated SVG Hamburger-to-X morph icon (pure GPU transform/opacity).
 */
const HamburgerToXIcon: React.FC<{ open: boolean }> = ({ open }) => (
  <svg
    viewBox="0 0 20 20"
    width="17"
    height="17"
    fill="none"
    aria-hidden="true"
    className="relative z-10 shrink-0"
  >
    <motion.line
      x1="3"
      x2="17"
      y1="6"
      y2="6"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      animate={open ? { y: 4, rotate: 45 } : { y: 0, rotate: 0 }}
      style={{ originX: '10px', originY: '6px' }}
      transition={{ duration: 0.24, ease: EASE_LUXURY }}
    />
    <motion.line
      x1="3"
      x2="17"
      y1="10"
      y2="10"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      animate={open ? { opacity: 0, scaleX: 0.2 } : { opacity: 1, scaleX: 1 }}
      transition={{ duration: 0.16, ease: EASE_LUXURY }}
    />
    <motion.line
      x1="3"
      x2="17"
      y1="14"
      y2="14"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      animate={open ? { y: -4, rotate: -45 } : { y: 0, rotate: 0 }}
      style={{ originX: '10px', originY: '14px' }}
      transition={{ duration: 0.24, ease: EASE_LUXURY }}
    />
  </svg>
);

const MOBILE_DOCK_TABS = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/projects', label: 'Projects', icon: FolderKanban },
  { path: '/lab', label: 'Lab', icon: FlaskConical },
  { path: '/games', label: 'Games', icon: Gamepad2 },
] as const;

const NavbarComponent: React.FC<NavbarProps> = ({ onOpenCommandPalette, onOpenCv }) => {
  const location = useLocation();
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [overDarkSurface, setOverDarkSurface] = useState(false);
  const [navHoverPath, setNavHoverPath] = useState<string | null>(null);
  const [wibTime, setWibTime] = useState<string>(getPurwokertoWibTime);
  const prefersReducedMotion = useReducedMotion();
  const canHoverFine = useCanHoverFine();
  const enableSheenFx = canHoverFine && !prefersReducedMotion;
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const navPillRectRef = useRef<DOMRect | null>(null);
  const navProgressRef = useRef<HTMLSpanElement | null>(null);

  const navX = useMotionValue(0);
  const navY = useMotionValue(0);
  const navDarkSheen = useMotionTemplate`radial-gradient(170px circle at ${navX}px ${navY}px, rgba(223,200,166,0.20) 0%, rgba(185,141,97,0.08) 44%, transparent 72%)`;
  const navLightSheen = useMotionTemplate`radial-gradient(170px circle at ${navX}px ${navY}px, rgba(185,141,97,0.18) 0%, rgba(138,109,75,0.07) 44%, transparent 72%)`;

  const menuOpen = menuOpenPath === location.pathname;
  const openMenu = () => {
    setWibTime(getPurwokertoWibTime());
    setHeaderHidden(false);
    setMenuOpenPath(location.pathname);
  };
  const closeMenu = () => {
    setMenuOpenPath(null);
  };

  // rAF-throttled scroll direction (Hide-on-Scroll with >=40px hysteresis + 240ms cooldown)
  useEffect(() => {
    let lastScrollY = window.scrollY;
    let accumulatedDelta = 0;
    let lastToggleTs = 0;
    let rafId: number | null = null;
    let prevScrolled = window.scrollY > 24;
    let prevHidden = false;
    let prevDark = false;

    const evaluate = () => {
      rafId = null;
      const now = performance.now();
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;

      // Accumulate continuous scroll delta in one direction; reset on reversal
      if ((delta > 0 && accumulatedDelta < 0) || (delta < 0 && accumulatedDelta > 0)) {
        accumulatedDelta = delta;
      } else {
        accumulatedDelta += delta;
      }

      const nextScrolled = currentY > 24;
      if (nextScrolled !== prevScrolled) {
        prevScrolled = nextScrolled;
        setScrolled(nextScrolled);
      }

      const docHeight = document.documentElement.scrollHeight;
      const scrollable = Math.max(1, docHeight - window.innerHeight);
      const scrollRatio = Math.min(1, Math.max(0, currentY / scrollable));
      if (navProgressRef.current) {
        navProgressRef.current.style.transform = `scaleX(${scrollRatio.toFixed(4)})`;
      }

      const distFromBottom = docHeight - (currentY + window.innerHeight);
      const nearEdges = currentY <= 180 || distFromBottom <= 160;
      const cooldownElapsed = now - lastToggleTs >= 240;

      let nextHidden = prevHidden;
      if (nearEdges) {
        nextHidden = false;
        accumulatedDelta = 0;
      } else if (cooldownElapsed) {
        if (!prevHidden && accumulatedDelta >= 40) {
          nextHidden = true;
          accumulatedDelta = 0;
          lastToggleTs = now;
        } else if (prevHidden && accumulatedDelta <= -40) {
          nextHidden = false;
          accumulatedDelta = 0;
          lastToggleTs = now;
        }
      }

      if (nextHidden !== prevHidden) {
        prevHidden = nextHidden;
        setHeaderHidden(nextHidden);
      }

      const forcedTheme = document.documentElement.dataset.headerTheme;
      let nextDark = false;
      if (forcedTheme === 'dark') {
        nextDark = true;
      } else if (forcedTheme === 'light') {
        nextDark = false;
      } else {
        const darkSections = document.querySelectorAll<HTMLElement>(
          '[data-nav-surface="dark"]',
        );
        const probeY = 56;
        darkSections.forEach((section) => {
          const rect = section.getBoundingClientRect();
          if (rect.top <= probeY && rect.bottom > probeY) {
            nextDark = true;
          }
        });
      }
      if (nextDark !== prevDark) {
        prevDark = nextDark;
        setOverDarkSurface(nextDark);
      }
    };

    const scheduleEvaluate = () => {
      navPillRectRef.current = null;
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(evaluate);
    };

    const onPointerTopReveal = (e: MouseEvent) => {
      if (e.clientY <= 64 && prevHidden) {
        prevHidden = false;
        setHeaderHidden(false);
      }
    };

    setHeaderHidden(false);
    evaluate();
    window.addEventListener('scroll', scheduleEvaluate, { passive: true });
    window.addEventListener('resize', scheduleEvaluate, { passive: true });
    window.addEventListener('aflan-nav-theme-sync', scheduleEvaluate);
    if (canHoverFine) {
      window.addEventListener('mousemove', onPointerTopReveal, { passive: true });
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleEvaluate);
      window.removeEventListener('resize', scheduleEvaluate);
      window.removeEventListener('aflan-nav-theme-sync', scheduleEvaluate);
      if (canHoverFine) {
        window.removeEventListener('mousemove', onPointerTopReveal);
      }
    };
  }, [canHoverFine, location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    pauseScroll();

    const timeInterval = window.setInterval(() => {
      setWibTime(getPurwokertoWibTime());
    }, 30_000);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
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

  const isLightHeaderRoute =
    (location.pathname === '/about' || location.pathname === '/contact') &&
    !overDarkSurface;

  const hideTopChrome = headerHidden && !menuOpen;

  return (
    <>
      <header
        data-global-chrome="true"
        data-cursor-tone={isLightHeaderRoute ? 'light' : 'dark'}
        style={
          hideTopChrome
            ? { transform: 'translate3d(0, calc(-100% - 24px), 0)' }
            : { transform: 'translate3d(0, 0, 0)' }
        }
        className={`fixed top-0 inset-x-0 z-50 transition-[transform,opacity,background-color,padding,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          hideTopChrome
            ? 'opacity-0 pointer-events-none'
            : 'opacity-100 pointer-events-auto'
        } ${
          isLightHeaderRoute
            ? scrolled
              ? 'bg-[#FAF6F0]/96 border-b border-[#3A281F]/14 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_18px_-10px_rgba(36,25,20,0.12)]'
              : 'bg-[#FAF6F0]/92 border-b border-[#3A281F]/8 py-3'
            : scrolled
              ? 'bg-[#241914]/96 border-b border-[#E5D0AE]/16 py-2 shadow-[inset_0_1px_0_rgba(229,208,174,0.10),0_8px_22px_-10px_rgba(10,6,4,0.52)]'
              : 'bg-[#241914]/90 border-b border-[#E5D0AE]/10 py-3'
        }`}
      >
        <div className="max-w-[1280px] 2xl:max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 2xl:px-12 flex items-center justify-between gap-3 sm:gap-4">
          <Link
            to="/"
            aria-label="AFLAN Home"
            data-cursor-label="Beranda"
            onMouseEnter={() => prefetchRoute('/')}
            className={`shrink-0 px-2 py-1 -ml-2 rounded-lg border border-transparent transition-colors duration-250 focus-visible:outline-2 focus-visible:outline-champagne ${
              isLightHeaderRoute
                ? 'hover:border-[#8A6D4B]/30 hover:bg-[#EFE6D8]/45'
                : 'hover:border-[#E5D0AE]/28 hover:bg-[#302119]/65'
            }`}
          >
            <BrandSignature
              compact={scrolled}
              tone={isLightHeaderRoute ? 'dark' : 'light'}
            />
          </Link>

          {/* Desktop Bubble Tab Bar with Gliding Hover Ghost + Active Champagne Bubble */}
          <nav
            aria-label="Primary navigation"
            onMouseEnter={(e) => {
              if (!enableSheenFx) return;
              navPillRectRef.current = e.currentTarget.getBoundingClientRect();
            }}
            onMouseMove={(e) => {
              if (!enableSheenFx) return;
              const rect =
                navPillRectRef.current ?? e.currentTarget.getBoundingClientRect();
              navPillRectRef.current = rect;
              const x = e.clientX - rect.left;
              const y = e.clientY - rect.top;
              navX.set(x);
              navY.set(y);
              e.currentTarget.style.setProperty('--gx', `${x.toFixed(1)}px`);
              e.currentTarget.style.setProperty('--gy', `${y.toFixed(1)}px`);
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
                      return `group/nav relative z-10 isolate px-2.5 2xl:px-3.5 py-1.5 rounded-full font-mono text-[10px] 2xl:text-[11px] tracking-[0.14em] uppercase whitespace-nowrap transition-colors duration-250 ${
                        active
                          ? 'text-[#FAF7F1] font-medium'
                          : 'text-[#4A3728] hover:text-[#231A15]'
                      }`;
                    }
                    return `group/nav relative z-10 isolate px-2.5 2xl:px-3.5 py-1.5 rounded-full font-mono text-[10px] 2xl:text-[11px] tracking-[0.14em] uppercase whitespace-nowrap transition-colors duration-250 ${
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
                            layoutId="nav-hover-bubble"
                            aria-hidden="true"
                            transition={
                              prefersReducedMotion ? { duration: 0 } : BUBBLE_SPRING
                            }
                            className={`pointer-events-none absolute inset-0 z-0 rounded-full ${
                              isLightHeaderRoute
                                ? 'bg-[#231A15]/8 border border-[#231A15]/14'
                                : 'bg-[#DFC8A6]/12 border border-[#DFC8A6]/18'
                            }`}
                          />
                        )}
                        {active && (
                          <motion.span
                            layoutId="nav-active-bubble"
                            aria-hidden="true"
                            transition={
                              prefersReducedMotion ? { duration: 0 } : BUBBLE_SPRING
                            }
                            className={`pointer-events-none absolute inset-0 z-0 rounded-full ${
                              isLightHeaderRoute
                                ? 'bg-[#231A15] shadow-[inset_0_1px_0_rgba(223,200,166,0.22)]'
                                : 'bg-[#DFC8A6] shadow-[inset_0_1px_0_rgba(246,241,233,0.30)]'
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
            {/* Razor-Thin 1.5px Integrated Scroll-Progress Filament (Direct DOM-ref scaleX, 0 setState) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 bottom-0 z-20 h-[1.5px] overflow-hidden rounded-full bg-transparent"
            >
              <span
                ref={navProgressRef}
                style={{ transform: 'scaleX(0)' }}
                className={`block h-full w-full origin-left will-change-transform ${
                  isLightHeaderRoute
                    ? 'bg-linear-to-r from-[#8A6D4B] via-[#654B39] to-[#241914]'
                    : 'bg-linear-to-r from-[#C29868] via-[#E5D0AE] to-[#FAF6F0]'
                }`}
              />
            </span>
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
                    ? 'border-[#231A15]/18 bg-[#FAF7F1]/88 text-[#3A2A20] hover:border-[#8A6D4B] hover:text-[#231A15]'
                    : 'border-[#DFC8A6]/18 bg-[#2E221B]/78 text-champagne/90 hover:border-champagne/50 hover:text-ivory'
                }`}
              >
                <Search className="size-3.5" aria-hidden="true" />
                <span>⌘K</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile & Tablet (<1280px) Sleek Safe-Area Floating Pill Dock (44px Tap Targets) */}
      <nav
        data-global-chrome="true"
        aria-label="Navigasi cepat bawah"
        className="xl:hidden fixed inset-x-4 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-70 max-w-[420px] mx-auto flex justify-center pointer-events-none"
      >
        <div
          className={`pointer-events-auto relative isolate flex items-center justify-center gap-1 px-1.5 py-1 rounded-full ${
            isLightHeaderRoute && !menuOpen
              ? 'glass-liquid-lens-light'
              : 'glass-liquid-lens'
          }`}
        >
          {MOBILE_DOCK_TABS.map(({ path, label, icon: Icon }) => {
            const active = !menuOpen && isRoutePathActive(path, location.pathname);
            return (
              <Link
                key={path}
                to={path}
                onClick={closeMenu}
                onTouchStart={() => prefetchRoute(path)}
                onMouseEnter={() => prefetchRoute(path)}
                aria-current={active ? 'page' : undefined}
                aria-label={label}
                className={`relative isolate min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-colors ${
                  active ? 'px-3.5 gap-1.5' : 'px-0'
                } ${
                  active
                    ? isLightHeaderRoute && !menuOpen
                      ? 'text-[#FAF7F1]'
                      : 'text-[#231A15]'
                    : isLightHeaderRoute && !menuOpen
                      ? 'text-[#4A3728] hover:text-[#231A15]'
                      : 'text-[#C2AA91] hover:text-[#FAF7F1]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-tab-pill"
                    aria-hidden="true"
                    transition={prefersReducedMotion ? { duration: 0 } : BUBBLE_SPRING}
                    className={`pointer-events-none absolute inset-0 z-0 rounded-full ${
                      isLightHeaderRoute && !menuOpen ? 'bg-[#231A15]' : 'bg-[#DFC8A6]'
                    }`}
                  />
                )}
                <Icon className="relative z-10 size-[17px] shrink-0" aria-hidden="true" />
                {active && (
                  <motion.span
                    initial={prefersReducedMotion ? false : { opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    transition={{ duration: 0.22, ease: EASE_LUXURY }}
                    className="relative z-10 overflow-hidden whitespace-nowrap font-mono text-[10px] tracking-[0.14em] uppercase leading-none font-medium"
                  >
                    {label}
                  </motion.span>
                )}
              </Link>
            );
          })}

          <button
            ref={triggerRef}
            type="button"
            onClick={() => (menuOpen ? closeMenu() : openMenu())}
            aria-expanded={menuOpen}
            aria-controls="aflan-bottom-sheet-menu"
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu lengkap'}
            className={`relative isolate min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              menuOpen ? 'px-3.5 gap-1.5' : 'px-0'
            } ${
              menuOpen
                ? 'text-[#231A15]'
                : isLightHeaderRoute
                  ? 'text-[#4A3728] hover:text-[#231A15]'
                  : 'text-[#C2AA91] hover:text-[#FAF7F1]'
            }`}
          >
            {menuOpen && (
              <motion.span
                layoutId="mobile-tab-pill"
                aria-hidden="true"
                transition={prefersReducedMotion ? { duration: 0 } : BUBBLE_SPRING}
                className="pointer-events-none absolute inset-0 z-0 rounded-full bg-[#DFC8A6]"
              />
            )}
            <HamburgerToXIcon open={menuOpen} />
            {menuOpen && (
              <motion.span
                initial={prefersReducedMotion ? false : { opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                transition={{ duration: 0.22, ease: EASE_LUXURY }}
                className="relative z-10 overflow-hidden whitespace-nowrap font-mono text-[10px] tracking-[0.14em] uppercase leading-none font-medium"
              >
                Tutup
              </motion.span>
            )}
          </button>
        </div>
      </nav>

      {/* Tactile Bottom Sheet Menu (Warm Espresso rounded-t-3xl Drawer for Mobile & Tablet) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="aflan-bottom-sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.24, ease: EASE_LUXURY }}
            onClick={closeMenu}
            className="xl:hidden fixed inset-0 z-65 bg-[#16100D]/86 flex items-end justify-center"
          >
            <motion.div
              id="aflan-bottom-sheet-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Navigasi lengkap situs"
              initial={prefersReducedMotion ? { opacity: 0 } : { y: '100%' }}
              animate={{ y: 0, opacity: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { y: '100%', transition: { duration: 0.26, ease: EASE_LUXURY } }
              }
              transition={{ duration: prefersReducedMotion ? 0.14 : 0.36, ease: EASE_LUXURY }}
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
              className="w-full max-w-2xl max-h-[90dvh] rounded-t-3xl bg-[#241914] text-ivory border-t border-x border-[#E5D0AE]/22 overflow-y-auto overscroll-contain pb-[calc(6rem+env(safe-area-inset-bottom))] shadow-lg"
            >
              {/* Tactile Drag Handle */}
              <div className="sticky top-0 z-10 bg-[#211814]/96 pt-3 pb-3.5 px-6 border-b border-champagne/12">
                <div
                  aria-hidden="true"
                  className="mx-auto mb-3.5 h-1 w-11 rounded-full bg-[#DFC8A6]/28"
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-champagne">
                    MENU NAVIGASI · 09 HALAMAN
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-taupe tabular-nums">
                    Purwokerto · {wibTime} WIB
                  </span>
                </div>
              </div>

              {/* Staggered 9-Route Editorial List */}
              <nav aria-label="Daftar halaman portofolio" className="px-4 sm:px-6 py-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {navigationRoutes.map((route, i) => {
                    const isCurrent = isRoutePathActive(route.path, location.pathname);
                    return (
                      <motion.div
                        key={route.path}
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: prefersReducedMotion ? 0 : 0.02 + i * 0.022,
                          duration: 0.26,
                          ease: EASE_LUXURY,
                        }}
                      >
                        <Link
                          to={route.path}
                          onClick={closeMenu}
                          onTouchStart={() => prefetchRoute(route.path)}
                          className={`group flex items-center justify-between gap-3 px-4 py-3 rounded-xl border transition-colors min-h-[50px] ${
                            isCurrent
                              ? 'bg-[#33241C] border-[#DFC8A6]/42 text-champagne'
                              : 'bg-[#2A1F1A]/55 border-[#DFC8A6]/10 text-ivory hover:bg-[#33241C]/80 hover:border-[#DFC8A6]/28'
                          }`}
                        >
                          <div className="flex items-baseline gap-3 min-w-0">
                            <span className="font-mono text-[10px] tracking-[0.18em] text-champagne/70 tabular-nums shrink-0">
                              {route.index}
                            </span>
                            <span
                              className={`font-serif text-xl leading-tight font-light truncate ${
                                isCurrent ? 'italic text-champagne' : 'text-ivory'
                              }`}
                            >
                              {route.label}
                            </span>
                          </div>
                          <ArrowUpRight
                            className={`size-4 shrink-0 ${
                              isCurrent
                                ? 'text-champagne'
                                : 'text-champagne/45 group-hover:text-champagne'
                            }`}
                            aria-hidden="true"
                          />
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </nav>

              {/* Quick Actions Footer Inside Bottom Sheet */}
              <div className="mx-4 sm:mx-6 mt-2 pt-4 border-t border-champagne/14 flex flex-wrap items-center gap-2">
                {onOpenCv && (
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      onOpenCv();
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-full bg-champagne text-[#1A120E] font-mono text-[10px] tracking-[0.15em] uppercase font-medium hover:bg-ivory transition-colors cursor-pointer"
                  >
                    <FileText className="size-3.5" aria-hidden="true" />
                    <span>Unduh CV</span>
                  </button>
                )}

                {onOpenCommandPalette && (
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      onOpenCommandPalette();
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-full border border-champagne/28 bg-[#2A1F1A] font-mono text-[10px] tracking-[0.14em] uppercase text-champagne hover:border-champagne transition-colors cursor-pointer"
                  >
                    <Search className="size-3.5" aria-hidden="true" />
                    <span>⌘K Cari</span>
                  </button>
                )}

                <a
                  href={contactData.linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-full border border-champagne/20 bg-[#2A1F1A] font-mono text-[10px] tracking-[0.14em] uppercase text-ivory hover:border-champagne hover:text-champagne transition-colors"
                >
                  <Linkedin className="size-3.5" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>

                <a
                  href={contactData.githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-full border border-champagne/20 bg-[#2A1F1A] font-mono text-[10px] tracking-[0.14em] uppercase text-ivory hover:border-champagne hover:text-champagne transition-colors"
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export const Navbar = React.memo(NavbarComponent);
