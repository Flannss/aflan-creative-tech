import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useNavigationType,
  type NavigationType,
} from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { ErrorBoundary } from '@/components/layout/ErrorBoundary';
import { SplashIntro, type SplashExitKind } from '@/components/layout/SplashIntro';
import { ToastProvider } from '@/components/ui/ToastProvider';
import { SmoothScrollProvider } from '@/components/motion/SmoothScrollProvider';
import {
  PageTransition,
  RouteSweepIndicator,
} from '@/components/motion/PageTransition';
import { projectsData } from '@/data/projects';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import type { RouteTransitionKind } from '@/utils/motion';
import {
  loadAboutPage,
  loadAchievementsPage,
  loadContactPage,
  loadCreativeLabPage,
  loadGamesPage,
  loadJourneyPage,
  loadNotFoundPage,
  loadProjectDetailPage,
  loadProjectsPage,
  loadSkillsPage,
  prefetchRoute,
  warmUpCoreRoutes,
} from '@/utils/routePrefetch';
import { HomePage } from '@/pages/HomePage';

const AboutPage = lazy(loadAboutPage);
const JourneyPage = lazy(loadJourneyPage);
const SkillsPage = lazy(loadSkillsPage);
const ProjectsPage = lazy(loadProjectsPage);
const ProjectDetailPage = lazy(loadProjectDetailPage);
const CreativeLabPage = lazy(loadCreativeLabPage);
const GamesPage = lazy(loadGamesPage);
const AchievementsPage = lazy(loadAchievementsPage);
const ContactPage = lazy(loadContactPage);
const NotFoundPage = lazy(loadNotFoundPage);

const ROUTE_ORDER_MAP: Record<string, number> = {
  '/': 0,
  '/about': 1,
  '/journey': 2,
  '/skills': 3,
  '/projects': 4,
  '/lab': 5,
  '/creative-lab': 5,
  '/games': 6,
  '/gallery': 6,
  '/achievements': 7,
  '/honors': 7,
  '/contact': 8,
};

function getRouteOrderIndex(pathname: string): number {
  if (pathname.startsWith('/projects/')) return 4;
  return ROUTE_ORDER_MAP[pathname] ?? 0;
}

function getRouteKind(pathname: string): RouteTransitionKind {
  if (pathname === '/' || pathname === '/about') {
    return 'logo-cover';
  }
  if (pathname === '/projects' || pathname.startsWith('/projects/')) {
    return 'diagonal-clip';
  }
  if (
    pathname === '/lab' ||
    pathname === '/creative-lab' ||
    pathname === '/games' ||
    pathname === '/gallery'
  ) {
    return 'box-clip';
  }
  return 'stack-sweep';
}

function getProjectSlugIndex(pathname: string): number {
  if (!pathname.startsWith('/projects/')) return -1;
  const slug = pathname.slice('/projects/'.length);
  return projectsData.findIndex((p) => p.slug === slug);
}

function getHistoryIdx(): number {
  if (typeof window === 'undefined') return 0;
  const state = window.history.state as { idx?: unknown } | null;
  return typeof state?.idx === 'number' ? state.idx : 0;
}

function resolveNavDirection(
  prevPath: string,
  nextPath: string,
  navType: NavigationType,
  prevHistIdx: number,
  nextHistIdx: number,
  stateDir?: 1 | -1,
): 1 | -1 {
  if (stateDir === 1 || stateDir === -1) {
    return stateDir;
  }

  if (navType === 'POP' && nextHistIdx !== prevHistIdx) {
    return nextHistIdx < prevHistIdx ? -1 : 1;
  }

  const prevProjIdx = getProjectSlugIndex(prevPath);
  const nextProjIdx = getProjectSlugIndex(nextPath);
  if (prevProjIdx >= 0 && nextProjIdx >= 0 && prevProjIdx !== nextProjIdx) {
    return nextProjIdx < prevProjIdx ? -1 : 1;
  }

  if (prevPath.startsWith('/projects/') && nextPath === '/projects') {
    return -1;
  }

  if (prevPath === '/projects' && nextPath.startsWith('/projects/')) {
    return 1;
  }

  const prevOrder = getRouteOrderIndex(prevPath);
  const nextOrder = getRouteOrderIndex(nextPath);
  return nextOrder < prevOrder ? -1 : 1;
}

const ROUTE_WHISPER_MAP: Record<string, { code: string; label: string }> = {
  '/': { code: '01', label: 'HOME' },
  '/about': { code: '02', label: 'ABOUT' },
  '/journey': { code: '03', label: 'JOURNEY' },
  '/skills': { code: '04', label: 'SKILLS' },
  '/projects': { code: '05', label: 'PROJECTS' },
  '/lab': { code: '06', label: 'CREATIVE LAB' },
  '/creative-lab': { code: '06', label: 'CREATIVE LAB' },
  '/games': { code: '07', label: 'GAMES' },
  '/gallery': { code: '07', label: 'GAMES' },
  '/achievements': { code: '08', label: 'HONORS' },
  '/honors': { code: '08', label: 'HONORS' },
  '/contact': { code: '09', label: 'CONTACT' },
};

function getRouteWhisper(pathname: string): { code: string; label: string } {
  if (pathname.startsWith('/projects/')) {
    return { code: '05', label: 'CASE STUDY' };
  }
  return ROUTE_WHISPER_MAP[pathname] ?? { code: 'AMDZ', label: 'DOSSIER' };
}

const LIGHT_TOP_ROUTES = new Set(['/about', '/contact']);
const LIGHT_SWEEP_ROUTES = new Set(['/about', '/journey', '/contact']);

const RouteFallback: React.FC<{ pathname: string }> = ({ pathname }) => {
  const isLight = LIGHT_TOP_ROUTES.has(pathname);
  return (
    <div
      aria-live="polite"
      className={`min-h-[78dvh] flex flex-col items-center justify-center gap-3.5 px-5 md:px-8 ${
        isLight ? 'bg-[#F6F1E9] text-[#211814]' : 'bg-[#211814] text-[#F6F1E9]'
      }`}
    >
      <span
        className={`block w-14 h-px animate-pulse motion-reduce:animate-none ${
          isLight ? 'bg-[#8A6D4B]/55' : 'bg-[#DFC8A6]/45'
        }`}
      />
      <span
        className={`font-mono text-[10px] tracking-[0.28em] uppercase pl-[0.28em] ${
          isLight ? 'text-[#654B39]/80' : 'text-[#DFC8A6]/75'
        }`}
      >
        AMDZ
      </span>
    </div>
  );
};

interface NavTrackState {
  path: string;
  dir: 1 | -1;
  histIdx: number;
  count: number;
}

const AppRoutes: React.FC<{ introReady: boolean }> = ({ introReady }) => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const { scrollTo } = useSmoothScroll();
  const [navTrack, setNavTrack] = useState<NavTrackState>(() => ({
    path: location.pathname,
    dir: 1,
    histIdx: getHistoryIdx(),
    count: 0,
  }));

  if (navTrack.path !== location.pathname) {
    const nextHistIdx = getHistoryIdx();
    const locState = location.state as { navDirection?: unknown } | null;
    const stateDir =
      locState?.navDirection === 1 || locState?.navDirection === -1
        ? locState.navDirection
        : undefined;

    const nextDir = resolveNavDirection(
      navTrack.path,
      location.pathname,
      navigationType,
      navTrack.histIdx,
      nextHistIdx,
      stateDir,
    );

    setNavTrack({
      path: location.pathname,
      dir: nextDir,
      histIdx: nextHistIdx,
      count: navTrack.count + 1,
    });
  }

  const routeKind = getRouteKind(location.pathname);
  const routeWhisper = getRouteWhisper(location.pathname);

  useLayoutEffect(() => {
    scrollTo(0, { immediate: true });
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, scrollTo]);

  return (
    <>
      <RouteSweepIndicator
        transitionId={navTrack.count}
        direction={navTrack.dir}
        kind={routeKind}
        targetTone={LIGHT_SWEEP_ROUTES.has(location.pathname) ? 'light' : 'dark'}
        routeCode={routeWhisper.code}
        routeLabel={routeWhisper.label}
        visible={true}
      />
      <PageTransition
        key={location.pathname}
        direction={navTrack.dir}
        kind={routeKind}
      >
        <Suspense fallback={<RouteFallback pathname={location.pathname} />}>
          <Routes location={location}>
            <Route path="/" element={<HomePage introReady={introReady} />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/journey" element={<JourneyPage />} />
            <Route path="/skills" element={<SkillsPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="/lab" element={<CreativeLabPage />} />
            <Route path="/creative-lab" element={<Navigate to="/lab" replace />} />
            <Route path="/games" element={<GamesPage />} />
            <Route path="/gallery" element={<Navigate to="/games" replace />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/honors" element={<Navigate to="/achievements" replace />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </PageTransition>
    </>
  );
};

let hasPlayedSplashThisLoad = false;

const AppShell: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    if (typeof window === 'undefined' || hasPlayedSplashThisLoad) return false;
    return location.pathname === '/';
  });
  const [splashExitKind, setSplashExitKind] = useState<SplashExitKind>('auto');
  const [introReady, setIntroReady] = useState<boolean>(() => !showSplash);

  useEffect(() => {
    if (location.pathname !== '/') {
      hasPlayedSplashThisLoad = true;
    }
  }, [location.pathname]);

  useEffect(() => {
    if (showSplash || introReady) return;
    const handOffDelay = splashExitKind === 'skip' ? 0 : 120;
    const timerId = window.setTimeout(() => {
      setIntroReady(true);
    }, handOffDelay);
    return () => window.clearTimeout(timerId);
  }, [introReady, showSplash, splashExitKind]);

  useEffect(() => {
    if (showSplash) return;
    return warmUpCoreRoutes(150);
  }, [showSplash]);

  const handleEnterPortfolio = useCallback(
    (exitKind: SplashExitKind, targetPath?: string) => {
      hasPlayedSplashThisLoad = true;
      if (targetPath && targetPath !== location.pathname) {
        prefetchRoute(targetPath);
        navigate(targetPath);
      }
      setSplashExitKind(exitKind);
      setShowSplash(false);
    },
    [location.pathname, navigate],
  );

  return (
    <>
      <AnimatePresence custom={splashExitKind} mode="wait">
        {showSplash && (
          <SplashIntro
            key="aflan-splash-intro"
            onEnter={handleEnterPortfolio}
          />
        )}
      </AnimatePresence>

      <Layout splashActive={showSplash}>
        <ErrorBoundary>
          <AppRoutes introReady={introReady} />
        </ErrorBoundary>
      </Layout>
    </>
  );
};

export const App: React.FC = () => (
  <MotionConfig reducedMotion="user">
    <SmoothScrollProvider>
      <ToastProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </ToastProvider>
    </SmoothScrollProvider>
  </MotionConfig>
);

export default App;
