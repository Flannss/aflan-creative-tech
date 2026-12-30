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
 * Whisper-Thin Transparent Architectural Margin Rail (`min-[1600px]` only — guaranteed clear outer margin):
 * - Zero opaque capsule background, zero text collision with Hero `01-03` ledger on 1280px–1536px screens.
 * - Vertical 1px bronze hairline + 5 delicate horizontal ticks (active tick elongates to 16px
 *   with whisper-small mono index; full label glides in softly on hover).
 * - Driven strictly by `IntersectionObserver` (0 scroll-loop layout queries).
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
      className="hidden min-[1600px]:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 pointer-events-none select-none"
    >
      <div className="pointer-events-auto relative flex flex-col items-end gap-3.5 py-2 pr-1">
        {/* Whisper-thin 1px vertical margin hairline */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute right-[1px] top-2 bottom-2 w-px transition-colors duration-300 ${
            isOnLight ? 'bg-[#7A5C3E]/25' : 'bg-[#C29868]/30'
          }`}
        />

        {HOME_RAIL_SECTIONS.map((section) => {
          const isActive = section.id === activeId;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => handleJump(section.id)}
              aria-label={`Lompat ke ${section.code} ${section.label}`}
              aria-current={isActive ? 'location' : undefined}
              className="group relative flex items-center justify-end gap-2 h-5 pl-6 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C29868] rounded-sm"
            >
              {/* Active whisper-small code OR soft full label on hover */}
              <span
                className={`font-mono text-[9.5px] tracking-[0.18em] uppercase tabular-nums transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? isOnLight
                      ? 'opacity-85 text-[#7A5C3E]'
                      : 'opacity-90 text-[#E5D0AE]'
                    : isOnLight
                      ? 'opacity-0 translate-x-1 group-hover:opacity-85 group-hover:translate-x-0 group-focus-visible:opacity-85 group-focus-visible:translate-x-0 text-[#7A5C3E]'
                      : 'opacity-0 translate-x-1 group-hover:opacity-90 group-hover:translate-x-0 group-focus-visible:opacity-90 group-focus-visible:translate-x-0 text-[#E5D0AE]'
                }`}
              >
                <span className="group-hover:hidden group-focus-visible:hidden">
                  {section.code}
                </span>
                <span className="hidden group-hover:inline group-focus-visible:inline">
                  {section.code} · {section.label}
                </span>
              </span>

              {/* Delicate horizontal architectural micro-tick (`5px` resting -> `16px` active) */}
              <span
                aria-hidden="true"
                className={`block h-px transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? isOnLight
                      ? 'w-4 bg-[#241914]'
                      : 'w-4 bg-[#E5D0AE]'
                    : isOnLight
                      ? 'w-[6px] bg-[#7A5C3E]/45 group-hover:w-3 group-hover:bg-[#241914]'
                      : 'w-[6px] bg-[#C29868]/45 group-hover:w-3 group-hover:bg-[#E5D0AE]'
                }`}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
};
