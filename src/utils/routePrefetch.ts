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

const PRIORITY_BATCH_ONE = ['/projects', '/games', '/lab', '/about'] as const;
const PRIORITY_BATCH_TWO = ['/journey', '/skills', '/achievements', '/contact'] as const;

/**
 * Eagerly prefetches ALL 8 sub-route chunks in two parallel idle batches right after
 * `SplashIntro` finishes (within ~150ms), eliminating blank Suspense flashes on `/games` & `/lab`.
 */
export function warmUpCoreRoutes(delayMs = 150): () => void {
  if (typeof window === 'undefined') return () => {};

  let cancelled = false;
  let idleId: number | null = null;
  let batchTwoTimer: number | null = null;

  const prefetchBatch = (routes: readonly string[]) => {
    if (cancelled) return;
    for (const route of routes) {
      prefetchRoute(route);
    }
  };

  const triggerWarmup = () => {
    if (cancelled) return;
    prefetchBatch(PRIORITY_BATCH_ONE);
    batchTwoTimer = window.setTimeout(() => {
      prefetchBatch(PRIORITY_BATCH_TWO);
    }, 180);
  };

  const delayTimer = window.setTimeout(() => {
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(triggerWarmup, { timeout: 600 });
    } else {
      triggerWarmup();
    }
  }, delayMs);

  return () => {
    cancelled = true;
    window.clearTimeout(delayTimer);
    if (batchTwoTimer !== null) window.clearTimeout(batchTwoTimer);
    if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
      window.cancelIdleCallback(idleId);
    }
  };
}
