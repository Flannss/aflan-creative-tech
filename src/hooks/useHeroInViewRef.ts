import { useEffect, useRef } from 'react';

/**
 * Zero-React-re-render offscreen & tab-visibility pause hook:
 * Updates `data-inview="true" | "false"` directly on the wrapper DOM node so CSS
 * `.hero-atmos-stage[data-inview="false"] * { animation-play-state: paused !important; }`
 * halts compositor animations instantaneously when offscreen OR when the tab is hidden.
 */
export function useHeroInViewRef() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    let isIntersecting = true;
    const syncState = () => {
      el.dataset.inview = !document.hidden && isIntersecting ? 'true' : 'false';
    };
    syncState();

    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersecting = Boolean(entry?.isIntersecting);
        syncState();
      },
      { threshold: 0.01 },
    );
    observer.observe(el);

    document.addEventListener('visibilitychange', syncState);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncState);
    };
  }, []);

  return ref;
}
