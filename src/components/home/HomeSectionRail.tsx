import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';

export interface HomeRailSection {
  id: string;
  code: string;
  label: string;
  tone: 'dark' | 'light';
}

const HOME_RAIL_SECTIONS: readonly HomeRailSection[] = [
  { id: 'home-hero', code: '01', label: 'Hero', tone: 'dark' },
  { id: 'home-orientation', code: '02', label: 'Pengantar', tone: 'light' },
  { id: 'home-works', code: '03', label: 'Karya', tone: 'dark' },
  { id: 'home-manifesto', code: '04', label: 'Prinsip', tone: 'light' },
  { id: 'home-amdz', code: '05', label: 'AMDZ', tone: 'dark' },
] as const;

/**
 * Minimal Desktop Section Index Rail (`xl+` only, hidden on mobile/tablet):
 * - Tracks active Home section strictly via a single lightweight `IntersectionObserver`
 *   (zero scroll-loop `getBoundingClientRect()` calls).
 * - Smoothly jumps via native-compositor `scrollTo()` with hover micro-tooltip labels.
 */
export const HomeSectionRail: React.FC = () => {
  const { scrollTo } = useSmoothScroll();
  const prefersReducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string>('home-hero');

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const elements = HOME_RAIL_SECTIONS.map((s) =>
      document.getElementById(s.id),
    ).filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const ratios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let bestId = '';
        let bestRatio = 0;
        for (const section of HOME_RAIL_SECTIONS) {
          const r = ratios.get(section.id) ?? 0;
          if (r > bestRatio) {
            bestRatio = r;
            bestId = section.id;
          }
        }
        if (bestId) {
          setActiveId(bestId);
        }
      },
      {
        rootMargin: '-22% 0px -32% 0px',
        threshold: [0, 0.15, 0.35, 0.6, 0.85],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const activeSection =
    HOME_RAIL_SECTIONS.find((s) => s.id === activeId) ?? HOME_RAIL_SECTIONS[0];
  const isOnLight = activeSection.tone === 'light';

  const handleJump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveId(id);
    scrollTo(el, {
      offset: id === 'home-hero' ? 0 : -68,
      duration: 0.58,
      immediate: Boolean(prefersReducedMotion),
    });
  };

  return (
    <nav
      aria-label="Navigasi seksi halaman utama"
      data-global-chrome="true"
      className="hidden xl:flex fixed right-4 2xl:right-6 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-2.5 pointer-events-none"
    >
      <div
        className={`pointer-events-auto flex flex-col items-end gap-2 py-2.5 px-2 rounded-full border transition-colors duration-250 ${
          isOnLight
            ? 'bg-[#FAF6F0]/90 border-[#7A5C3E]/24'
            : 'bg-[#241914]/88 border-[#E5D0AE]/18'
        }`}
      >
        {HOME_RAIL_SECTIONS.map((section) => {
          const isActive = section.id === activeId;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => handleJump(section.id)}
              aria-label={`Lompat ke ${section.code} ${section.label}`}
              aria-current={isActive ? 'location' : undefined}
              className="group relative flex items-center justify-center size-5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C29868] rounded-full"
            >
              {/* Hover Micro-Tooltip */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute right-7 whitespace-nowrap px-2.5 py-1 rounded-full font-mono text-[9.5px] tracking-[0.16em] uppercase tabular-nums opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200 border ${
                  isOnLight
                    ? 'bg-[#241914] text-[#FAF6F0] border-[#E5D0AE]/24'
                    : 'bg-[#FAF6F0] text-[#241914] border-[#7A5C3E]/25'
                }`}
              >
                {section.code} · {section.label}
              </span>

              <span
                aria-hidden="true"
                className={`block rounded-full transition-all duration-250 ${
                  isActive
                    ? isOnLight
                      ? 'w-2 h-4 bg-[#241914]'
                      : 'w-2 h-4 bg-[#E5D0AE]'
                    : isOnLight
                      ? 'size-1.5 bg-[#7A5C3E]/40 group-hover:bg-[#241914]/75'
                      : 'size-1.5 bg-[#E5D0AE]/35 group-hover:bg-[#E5D0AE]/85'
                }`}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
};
