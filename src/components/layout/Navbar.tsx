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

/**
 * Zero-Scroll-ReRender Persistent Navbar (`h-[72px]` Constant, Solid Surface):
 * - Uses direct DOM `data-scrolled` / `data-tone` mutations & direct `scaleX` progress bar updates
 *   inside one passive rAF callback -> ZERO React `setState` on scroll and ZERO spring double-damping lag.
 * - Strictly ONE full-width `2px` Champagne scroll-progress hairline moving in 1:1 lockstep with page scroll.
 */
const NavbarComponent: React.FC<NavbarProps> = ({ onOpenCommandPalette, onOpenCv }) => {
  const location = useLocation();
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const [navHoverPath, setNavHoverPath] = useState<string | null>(null);
  const [wibTime, setWibTime] = useState<string>(getPurwokertoWibTime);
  const prefersReducedMotion = useReducedMotion();
  const canHoverFine = useCanHoverFine();
  const enableSheenFx = canHoverFine && !prefersReducedMotion;
  const { pauseScroll, resumeScroll } = useSmoothScroll();

  const headerRef = useRef<HTMLElement | null>(null);
  const dockRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLSpanElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const navPillRectRef = useRef<DOMRect | null>(null);

  const navX = useMotionValue(0);
  const navY = useMotionValue(0);
  const navDarkSheen = useMotionTemplate`radial-gradient(170px circle at ${navX}px ${navY}px, rgba(223,200,166,0.20) 0%, rgba(185,141,97,0.08) 44%, transparent 72%)`;

  const menuOpen = menuOpenPath === location.pathname;
  const isLightRouteBase =
    location.pathname === '/about' || location.pathname === '/contact';

  const openMenu = () => {
    setWibTime(getPurwokertoWibTime());
    setMenuOpenPath(location.pathname);
  };
  const closeMenu = () => {
    setMenuOpenPath(null);
  };

  // Zero-setState, zero-layout-thrash passive rAF scroll evaluator:
  // Caches dark-section vertical bounds via ResizeObserver so scroll ticks run 0 getBoundingClientRect() calls.
  useEffect(() => {
    let rafId: number | null = null;
    let cachedMaxScroll = 1;
    let cachedDarkBounds: Array<{ top: number; bottom: number }> = [];

    const measureLayout = () => {
      cachedMaxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      if (!isLightRouteBase) {
        cachedDarkBounds = [];
        return;
      }
      const scrollY = window.scrollY;
      const darkSections = document.querySelectorAll<HTMLElement>(
        '[data-nav-surface="dark"]',
      );
      const nextBounds: Array<{ top: number; bottom: number }> = [];
      darkSections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        nextBounds.push({
          top: rect.top + scrollY,
          bottom: rect.bottom + scrollY,
        });
      });
      cachedDarkBounds = nextBounds;
    };

    const evaluate = () => {
      rafId = null;
      const currentY = window.scrollY;
      const ratio = Math.max(0, Math.min(1, currentY / cachedMaxScroll));

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      const forcedTheme = document.documentElement.dataset.headerTheme;
      let overDark = false;
      if (forcedTheme === 'dark') {
        overDark = true;
      } else if (forcedTheme === 'light') {
        overDark = false;
      } else if (isLightRouteBase && cachedDarkBounds.length > 0) {
        const probeY = currentY + 56;
        for (let i = 0; i < cachedDarkBounds.length; i += 1) {
          const bound = cachedDarkBounds[i];
          if (bound.top <= probeY && bound.bottom > probeY) {
            overDark = true;
            break;
          }
        }
      }

      const nextTone: 'light' | 'dark' =
        isLightRouteBase && !overDark ? 'light' : 'dark';
      const nextScrolled = currentY > 24 ? 'true' : 'false';

      if (headerRef.current) {
        if (headerRef.current.dataset.scrolled !== nextScrolled) {
          headerRef.current.dataset.scrolled = nextScrolled;
        }
        if (headerRef.current.dataset.tone !== nextTone) {
          headerRef.current.dataset.tone = nextTone;
          headerRef.current.dataset.cursorTone = nextTone;
        }
      }

      if (dockRef.current) {
        const dockTone = menuOpen ? 'dark' : nextTone;
        if (dockRef.current.dataset.tone !== dockTone) {
          dockRef.current.dataset.tone = dockTone;
        }
      }
    };

    const scheduleEvaluate = () => {
      navPillRectRef.current = null;
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(evaluate);
    };

    const handleRelayout = () => {
      measureLayout();
      scheduleEvaluate();
    };

    measureLayout();
    evaluate();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(handleRelayout)
        : null;
    resizeObserver?.observe(document.body);

    window.addEventListener('scroll', scheduleEvaluate, { passive: true });
    window.addEventListener('resize', handleRelayout, { passive: true });
    window.addEventListener('aflan-nav-theme-sync', handleRelayout);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', scheduleEvaluate);
      window.removeEventListener('resize', handleRelayout);
      window.removeEventListener('aflan-nav-theme-sync', handleRelayout);
    };
  }, [isLightRouteBase, location.pathname, menuOpen]);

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

  const initialTone: 'light' | 'dark' = isLightRouteBase ? 'light' : 'dark';

  return (
    <>
      <header
        ref={headerRef}
        data-global-chrome="true"
        data-tone={initialTone}
        data-scrolled="false"
        data-cursor-tone={initialTone}
        className="group/hdr fixed top-0 inset-x-0 z-50 h-[72px] flex items-center transition-[background-color,border-color,box-shadow] duration-200 ease-out bg-[#241914]/94 border-b border-[#E5D0AE]/12 data-[scrolled=true]:bg-[#241914]/98 data-[scrolled=true]:border-[#E5D0AE]/20 data-[scrolled=true]:shadow-[inset_0_1px_0_rgba(229,208,174,0.12),0_10px_24px_-12px_rgba(10,6,4,0.58)] data-[tone=light]:bg-[#FAF6F0]/94 data-[tone=light]:border-[#3A281F]/10 data-[tone=light]:data-[scrolled=true]:bg-[#FAF6F0]/98 data-[tone=light]:data-[scrolled=true]:border-[#3A281F]/16 data-[tone=light]:data-[scrolled=true]:shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_8px_22px_-12px_rgba(36,25,20,0.16)]"
      >
        <div className="w-full max-w-[1280px] 2xl:max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-6 xl:px-10 2xl:px-12 flex items-center justify-between gap-2.5 sm:gap-3 xl:gap-4">
          <Link
            to="/"
            aria-label="AFLAN Home"
            data-cursor-label="Beranda"
            onMouseEnter={() => prefetchRoute('/')}
            className="shrink-0 px-2 py-1 -ml-2 rounded-lg border border-transparent transition-colors duration-250 focus-visible:outline-2 focus-visible:outline-champagne hover:border-[#E5D0AE]/28 hover:bg-[#302119]/65 group-data-[tone=light]/hdr:hover:border-[#8A6D4B]/30 group-data-[tone=light]/hdr:hover:bg-[#EFE6D8]/45"
          >
            <BrandSignature compact={false} tone="auto" />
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
            className="group/pill relative isolate overflow-hidden hidden lg:flex items-center gap-0.5 2xl:gap-1 px-1.5 2xl:px-2 py-1 rounded-full border border-[#E5D0AE]/14 bg-[#2A1E18]/92 shadow-[inset_0_1px_0_rgba(229,208,174,0.08)] group-data-[tone=light]/hdr:bg-[#FAF6F0]/96 group-data-[tone=light]/hdr:border-[#8A6D4B]/20 group-data-[tone=light]/hdr:shadow-[inset_0_1px_0_rgba(255,255,255,0.94),0_8px_18px_-10px_rgba(36,25,20,0.12)]"
          >
            {enableSheenFx && (
              <motion.span
                aria-hidden="true"
                style={{ background: navDarkSheen }}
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
                    return `group/nav relative z-10 isolate px-2 xl:px-2.5 2xl:px-3.5 py-1.5 rounded-full font-mono text-[9.5px] xl:text-[10px] 2xl:text-[11px] tracking-[0.09em] xl:tracking-[0.14em] uppercase whitespace-nowrap transition-colors duration-250 ${
                      active
                        ? 'text-[#231A15] font-medium group-data-[tone=light]/hdr:text-[#FAF7F1]'
                        : 'text-[#C2AA91] hover:text-[#FAF7F1] group-data-[tone=light]/hdr:text-[#4A3728] group-data-[tone=light]/hdr:hover:text-[#231A15]'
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
                            className="pointer-events-none absolute inset-0 z-0 rounded-full bg-[#DFC8A6]/12 border border-[#DFC8A6]/18 group-data-[tone=light]/hdr:bg-[#231A15]/8 group-data-[tone=light]/hdr:border-[#231A15]/14"
                          />
                        )}
                        {active && (
                          <motion.span
                            layoutId="nav-active-bubble"
                            aria-hidden="true"
                            transition={
                              prefersReducedMotion ? { duration: 0 } : BUBBLE_SPRING
                            }
                            className="pointer-events-none absolute inset-0 z-0 rounded-full bg-[#DFC8A6] shadow-[inset_0_1px_0_rgba(246,241,233,0.30)] group-data-[tone=light]/hdr:bg-[#231A15] group-data-[tone=light]/hdr:shadow-[inset_0_1px_0_rgba(223,200,166,0.22)]"
                          >
                            <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-3 h-[1.5px] rounded-full bg-[#231A15]/70 group-data-[tone=light]/hdr:bg-[#DFC8A6]" />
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
            {onOpenCv && (
              <button
                type="button"
                onClick={onOpenCv}
                aria-label="Lihat dan unduh CV Aflan Mu'afa Dzulfiqar"
                data-cursor-label="CV"
                data-magnetic="true"
                className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full border font-mono text-[10px] tracking-[0.15em] uppercase transition-colors cursor-pointer shrink-0 border-[#E5D0AE]/26 bg-[#302119]/85 text-[#E5D0AE] hover:border-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] group-data-[tone=light]/hdr:border-[#8A6D4B]/30 group-data-[tone=light]/hdr:bg-[#EFE6D8]/80 group-data-[tone=light]/hdr:text-[#241914] group-data-[tone=light]/hdr:hover:border-[#241914] group-data-[tone=light]/hdr:hover:bg-[#241914] group-data-[tone=light]/hdr:hover:text-[#FAF6F0]"
              >
                <FileText className="size-3.5" aria-hidden="true" />
                <span>CV</span>
              </button>
            )}
            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Buka indeks cepat Command Palette"
                data-cursor-label="INDEX"
                data-magnetic="true"
                className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full border font-mono text-[10px] tracking-[0.16em] uppercase transition-colors cursor-pointer shrink-0 border-[#DFC8A6]/18 bg-[#2E221B]/78 text-champagne/90 hover:border-champagne/50 hover:text-ivory group-data-[tone=light]/hdr:border-[#231A15]/18 group-data-[tone=light]/hdr:bg-[#FAF7F1]/88 group-data-[tone=light]/hdr:text-[#3A2A20] group-data-[tone=light]/hdr:hover:border-[#8A6D4B] group-data-[tone=light]/hdr:hover:text-[#231A15]"
              >
                <Search className="size-3.5" aria-hidden="true" />
                <span>⌘K</span>
              </button>
            )}
          </div>
        </div>

        {/* Strictly ONE 2px Champagne Scroll-Progress Hairline (1:1 Frame Lockstep, Zero Spring Lag) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden"
        >
          <span
            ref={progressFillRef}
            style={{ transform: 'scaleX(0)' }}
            className="block h-full w-full origin-left will-change-transform bg-linear-to-r from-[#C29868] via-[#E5D0AE] to-[#FAF6F0] group-data-[tone=light]/hdr:from-[#C29868] group-data-[tone=light]/hdr:via-[#8A6D4B] group-data-[tone=light]/hdr:to-[#302119]"
          />
        </span>
      </header>

      {/* Mobile & Tablet (<1024px) Sleek Safe-Area Floating Pill Dock (44px Tap Targets) */}
      <nav
        data-global-chrome="true"
        aria-label="Navigasi cepat bawah"
        className="lg:hidden fixed inset-x-4 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-70 max-w-[420px] mx-auto flex justify-center pointer-events-none"
      >
        <div
          ref={dockRef}
          data-tone={menuOpen ? 'dark' : initialTone}
          className="group/dock pointer-events-auto relative isolate flex items-center justify-center gap-1 px-1.5 py-1 rounded-full glass-liquid-lens data-[tone=light]:bg-[#FAF6F0]/97 data-[tone=light]:border-[#8A6D4B]/24 data-[tone=light]:shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_10px_22px_-10px_rgba(36,25,20,0.14)]"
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
                    ? 'text-[#231A15] group-data-[tone=light]/dock:text-[#FAF7F1]'
                    : 'text-[#C2AA91] hover:text-[#FAF7F1] group-data-[tone=light]/dock:text-[#4A3728] group-data-[tone=light]/dock:hover:text-[#231A15]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-tab-pill"
                    aria-hidden="true"
                    transition={prefersReducedMotion ? { duration: 0 } : BUBBLE_SPRING}
                    className="pointer-events-none absolute inset-0 z-0 rounded-full bg-[#DFC8A6] group-data-[tone=light]/dock:bg-[#231A15]"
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
                : 'text-[#C2AA91] hover:text-[#FAF7F1] group-data-[tone=light]/dock:text-[#4A3728] group-data-[tone=light]/dock:hover:text-[#231A15]'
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

      {/* Tactile Floating Sheet Menu Positioned Cleanly ABOVE the Bottom Pill Dock (0 Overlap) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="aflan-bottom-sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.22, ease: EASE_LUXURY }}
            onClick={closeMenu}
            className="lg:hidden fixed inset-0 z-65 bg-[#16100D]/86 px-3 sm:px-5 pt-4 pb-[calc(5.75rem+env(safe-area-inset-bottom))] flex items-end justify-center"
          >
            <motion.div
              id="aflan-bottom-sheet-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Navigasi lengkap situs"
              initial={prefersReducedMotion ? { opacity: 0 } : { y: 24, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { y: 18, opacity: 0, scale: 0.98, transition: { duration: 0.2, ease: EASE_LUXURY } }
              }
              transition={{ duration: prefersReducedMotion ? 0.14 : 0.28, ease: EASE_LUXURY }}
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
              className="w-full max-w-2xl max-h-[calc(100dvh-8.25rem)] rounded-2xl bg-[#241914] text-ivory border border-[#E5D0AE]/24 overflow-y-auto overscroll-contain pb-5 shadow-lg"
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
