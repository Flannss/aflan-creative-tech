import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';

export interface SideRailSection {
  id: string;
  code: string;
  label: string;
}

interface SideRailMarkerProps {
  sections: readonly SideRailSection[];
}

const RAIL_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 30,
  mass: 0.6,
};

/**
 * Desktop Right-Edge Side Rail Marker (`xl:` only):
 * - Whisper-quiet vertical chapter rail driven strictly by `IntersectionObserver`
 *   (0 scroll listener spam) with sliding Champagne active marker & label reveal on hover.
 * - Marked `data-global-chrome="true"` so `/games` fullscreen hides it automatically.
 */
export const SideRailMarker: React.FC<SideRailMarkerProps> = ({ sections }) => {
  const prefersReducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? '');

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const visibleRatios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleRatios.set(
            entry.target.id,
            entry.isIntersecting ? entry.intersectionRatio : 0,
          );
        });

        let bestId = '';
        let bestRatio = 0;
        for (const section of sections) {
          const ratio = visibleRatios.get(section.id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = section.id;
          }
        }
        if (bestId) {
          setActiveId(bestId);
        }
      },
      {
        rootMargin: '-28% 0px -36% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  return (
    <aside
      data-global-chrome="true"
      aria-label="Indeks bagian halaman beranda"
      className="group/rail hidden xl:flex fixed right-4 2xl:right-6 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-2.5 select-none"
    >
      <div className="flex flex-col items-end gap-1.5 rounded-full bg-[#211814]/76 border border-[#DFC8A6]/18 px-2.5 py-3 shadow-sm">
        {sections.map((section) => {
          const isActive = section.id === activeId;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => scrollTo(`#${section.id}`, { offset: -64, duration: 0.75 })}
              aria-label={`Lompat ke ${section.code} ${section.label}`}
              aria-current={isActive ? 'true' : undefined}
              className="group/item relative flex items-center gap-2.5 py-1.5 px-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-champagne rounded-full"
            >
              <span
                className={`pointer-events-none font-mono text-[9.5px] tracking-[0.16em] uppercase whitespace-nowrap transition-[opacity,transform,color] duration-250 ${
                  isActive
                    ? 'opacity-95 translate-x-0 text-[#DFC8A6]'
                    : 'opacity-0 translate-x-1.5 group-hover/rail:opacity-75 group-hover/rail:translate-x-0 text-[#EAE0D0]/75 group-hover/item:text-[#DFC8A6]'
                }`}
              >
                <span className="tabular-nums opacity-70 mr-1">{section.code}</span>
                {section.label}
              </span>

              <span className="relative flex items-center justify-center w-3 h-3 shrink-0">
                <span
                  aria-hidden="true"
                  className={`block rounded-full transition-colors ${
                    isActive
                      ? 'size-2 bg-transparent'
                      : 'size-1.5 bg-[#DFC8A6]/32 group-hover/item:bg-[#DFC8A6]/75'
                  }`}
                />
                {isActive && (
                  <motion.span
                    layoutId="home-side-rail-dot"
                    transition={prefersReducedMotion ? { duration: 0 } : RAIL_SPRING}
                    className="absolute inset-0 m-auto size-2 rounded-full bg-[#DFC8A6] ring-2 ring-[#DFC8A6]/28"
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
};
