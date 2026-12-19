const prefetchedKeys = new Set<string>();

export const loadAboutPage = () =>
  import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage }));

export const loadJourneyPage = () =>
  import('@/pages/JourneyPage').then((m) => ({ default: m.JourneyPage }));

export const loadSkillsPage = () =>
  import('@/pages/SkillsPage').then((m) => ({ default: m.SkillsPage }));

export const loadProjectsPage = () =>
  import('@/pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage }));

export const loadProjectDetailPage = () =>
  import('@/pages/ProjectDetailPage').then((m) => ({
    default: m.ProjectDetailPage,
  }));

export const loadCreativeLabPage = () =>
  import('@/pages/CreativeLabPage').then((m) => ({
    default: m.CreativeLabPage,
  }));

export const loadGamesPage = () =>
  import('@/pages/GamesPage').then((m) => ({ default: m.GamesPage }));

export const loadAchievementsPage = () =>
  import('@/pages/AchievementsPage').then((m) => ({
    default: m.AchievementsPage,
  }));

export const loadContactPage = () =>
  import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage }));

export const loadNotFoundPage = () =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }));

const ROUTE_LOADERS: Record<string, () => Promise<unknown>> = {
  '/about': loadAboutPage,
  '/journey': loadJourneyPage,
  '/skills': loadSkillsPage,
  '/projects': loadProjectsPage,
  '/lab': loadCreativeLabPage,
  '/creative-lab': loadCreativeLabPage,
  '/games': loadGamesPage,
  '/gallery': loadGamesPage,
  '/achievements': loadAchievementsPage,
  '/contact': loadContactPage,
};

/**
 * Prefetches the JS chunk for a route at most once per session.
 * Called on link hover/focus/touchStart and during idle warm-up for zero-lag route switches.
 */
export function prefetchRoute(path: string): void {
  const cleanPath = path.split('#')[0].split('?')[0] || '/';
  if (cleanPath === '/') return;

  const key = cleanPath.startsWith('/projects/') ? '/projects/:slug' : cleanPath;
  if (prefetchedKeys.has(key)) return;

  const loader = cleanPath.startsWith('/projects/')
    ? loadProjectDetailPage
    : ROUTE_LOADERS[cleanPath];

  if (!loader) return;

  prefetchedKeys.add(key);
  void loader().catch(() => {
    prefetchedKeys.delete(key);
  });
}

const CORE_WARMUP_ROUTES = [
  '/about',
  '/journey',
  '/skills',
  '/projects',
  '/lab',
  '/achievements',
  '/contact',
  '/games',
] as const;

/**
 * Silently prefetches lazy route chunks one-by-one during browser idle slices right after
 * initial mount / SplashIntro settles, ensuring 0ms-wait route switches with zero JS parse stall.
 */
export function warmUpCoreRoutes(delayMs = 260): () => void {
  if (typeof window === 'undefined') return () => {};

  let cancelled = false;
  let idleId: number | null = null;
  let timerId: number | null = null;
  let cursor = 0;

  const scheduleNext = () => {
    if (cancelled || cursor >= CORE_WARMUP_ROUTES.length) return;

    const runStep = () => {
      if (cancelled || cursor >= CORE_WARMUP_ROUTES.length) return;
      prefetchRoute(CORE_WARMUP_ROUTES[cursor]);
      cursor += 1;
      if (cursor < CORE_WARMUP_ROUTES.length) {
        timerId = window.setTimeout(scheduleNext, 120);
      }
    };

    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(runStep, { timeout: 1400 });
    } else {
      timerId = window.setTimeout(runStep, 160);
    }
  };

  const delayTimer = window.setTimeout(scheduleNext, delayMs);

  return () => {
    cancelled = true;
    window.clearTimeout(delayTimer);
    if (timerId !== null) window.clearTimeout(timerId);
    if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
      window.cancelIdleCallback(idleId);
    }
  };
}
