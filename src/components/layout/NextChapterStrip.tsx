import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { prefetchRoute } from '@/utils/routePrefetch';

interface NextChapterStripProps {
  to: string;
  chapterCode: string;
  label: string;
  subtitle: string;
  tone?: 'dark' | 'light';
}

/**
 * Minimal Connected Next-Chapter Editorial Strip:
 * Links all 9 routes into one continuous reading sequence (`About -> Journey -> Skills ->
 * Projects -> Lab -> Games -> Honors -> Contact -> Home`) with subtle Tracking Expand hover.
 */
export const NextChapterStrip: React.FC<NextChapterStripProps> = ({
  to,
  chapterCode,
  label,
  subtitle,
  tone = 'dark',
}) => {
  const isLight = tone === 'light';

  return (
    <section
      aria-label={`Lanjut ke ${label}`}
      className={`border-t px-5 sm:px-7 md:px-10 lg:px-12 py-10 sm:py-12 ${
        isLight
          ? 'bg-[#EAE0D0] text-[#211814] border-[#8A6D4B]/22'
          : 'bg-[#211814] text-[#F6F1E9] border-[#453227]'
      }`}
    >
      <div className="max-w-[1440px] mx-auto">
        <Link
          to={to}
          data-cursor="view"
          onMouseEnter={() => prefetchRoute(to)}
          onFocus={() => prefetchRoute(to)}
          onTouchStart={() => prefetchRoute(to)}
          className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2"
        >
          <div className="space-y-1.5 min-w-0">
            <p
              className={`font-mono text-[10px] tracking-[0.22em] uppercase tabular-nums ${
                isLight ? 'text-[#654B39]' : 'text-[#DFC8A6]/80'
              }`}
            >
              LANJUT KE · {chapterCode}
            </p>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span
                className={`font-serif text-2xl sm:text-3xl md:text-4xl font-light tracking-tight transition-[letter-spacing,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:tracking-[0.03em] ${
                  isLight
                    ? 'text-[#211814] group-hover:text-[#654B39]'
                    : 'text-[#F6F1E9] group-hover:text-[#DFC8A6]'
                }`}
              >
                {label}
              </span>
              <span
                className={`font-sans text-xs sm:text-sm ${
                  isLight ? 'text-[#33241C]/75' : 'text-[#EAE0D0]/68'
                }`}
              >
                {subtitle}
              </span>
            </div>
          </div>

          <span
            className={`self-start sm:self-center shrink-0 inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-full border font-mono text-[10.5px] tracking-[0.16em] uppercase transition-colors ${
              isLight
                ? 'border-[#8A6D4B]/40 text-[#211814] group-hover:bg-[#211814] group-hover:text-[#F6F1E9] group-hover:border-[#211814]'
                : 'border-[#DFC8A6]/32 text-[#DFC8A6] group-hover:bg-[#DFC8A6] group-hover:text-[#211814] group-hover:border-[#DFC8A6]'
            }`}
          >
            <span>Buka Halaman</span>
            <ArrowRight
              className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </Link>
      </div>
    </section>
  );
};
