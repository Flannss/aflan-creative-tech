import { useEffect, useRef } from 'react';

/**
 * Zero-React-re-render offscreen pause hook:
 * Updates `data-inview="true" | "false"` directly on the wrapper DOM node so CSS
 * `.hero-atmos-stage[data-inview="false"] * { animation-play-state: paused !important; }`
 * halts compositor animations instantaneously when scrolled past the Hero.
 */
export function useHeroInViewRef() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    el.dataset.inview = 'true';

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (el) {
          el.dataset.inview = entry?.isIntersecting ? 'true' : 'false';
        }
      },
      { threshold: 0.01 },
    );
    observer.observe(el);

    const onVisibility = () => {
      if (el) {
        el.dataset.inview = document.hidden ? 'false' : 'true';
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return ref;
}
