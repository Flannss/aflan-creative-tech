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
 * Whisper-Clean Connected Next-Chapter Editorial Divider Bar:
 * Matches the active page's light or dark tone cleanly so sub-pages never stack
 * two heavy dark CTA banners back-to-back above Footer.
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
      data-cursor-tone={isLight ? 'light' : 'dark'}
      aria-label={`Lanjut ke ${label}`}
      className={`border-t px-5 sm:px-8 lg:px-10 2xl:px-12 py-8 sm:py-10 ${
        isLight
          ? 'bg-[#FAF6F0] text-[#241914] border-[#8A6D4B]/18'
          : 'micro-guilloche-dark bg-[#2A1D16] text-[#FAF6F0] border-[#E5D0AE]/14'
      }`}
    >
      <div className="max-w-[1280px] 2xl:max-w-[1400px] mx-auto">
        <Link
          to={to}
          data-cursor="view"
          onMouseEnter={() => prefetchRoute(to)}
          onFocus={() => prefetchRoute(to)}
          onTouchStart={() => prefetchRoute(to)}
          className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-1"
        >
          <div className="space-y-1 min-w-0">
            <p
              className={`font-mono text-[10px] tracking-[0.22em] uppercase tabular-nums ${
                isLight ? 'text-[#8A6D4B]' : 'text-[#DFC8A6]/75'
              }`}
            >
              LANJUT KE · {chapterCode}
            </p>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span
                className={`font-serif text-2xl sm:text-3xl font-light tracking-tight transition-[letter-spacing,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:tracking-[0.03em] ${
                  isLight
                    ? 'text-[#211814] group-hover:text-[#654B39]'
                    : 'text-[#F6F1E9] group-hover:text-[#DFC8A6]'
                }`}
              >
                {label}
              </span>
              <span
                className={`font-sans text-xs sm:text-sm ${
                  isLight ? 'text-[#33241C]/72' : 'text-[#EAE0D0]/66'
                }`}
              >
                {subtitle}
              </span>
            </div>
          </div>

          <span
            className={`self-start sm:self-center shrink-0 xl:pr-14 inline-flex items-center gap-2 min-h-[44px] font-mono text-[10.5px] tracking-[0.16em] uppercase transition-colors ${
              isLight
                ? 'text-[#211814] group-hover:text-[#8A6D4B]'
                : 'text-[#DFC8A6] group-hover:text-[#F6F1E9]'
            }`}
          >
            <span
              className={`border-b pb-0.5 transition-colors ${
                isLight
                  ? 'border-[#8A6D4B]/55 group-hover:border-[#211814]'
                  : 'border-[#DFC8A6]/45 group-hover:border-[#F6F1E9]'
              }`}
            >
              Buka Halaman
            </span>
            <ArrowRight
              className="size-3.5 transition-transform duration-250 group-hover:translate-x-[3px]"
              aria-hidden="true"
            />
          </span>
        </Link>
      </div>
    </section>
  );
};
