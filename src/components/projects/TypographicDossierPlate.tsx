import React from 'react';
import { MonogramMark } from '@/components/brand/Monogram';
import type { ProjectEntry } from '@/data/projects';

interface TypographicDossierPlateProps {
  project: ProjectEntry;
  compact?: boolean;
  className?: string;
}

/**
 * Refined Warm Espresso x Champagne architectural drafting plate for NDA systems
 * such as ASIS Builder. Clean typography + proportional structural drafting lines,
 * with zero floating pill clutter.
 */
export const TypographicDossierPlate: React.FC<TypographicDossierPlateProps> = ({
  project,
  compact = false,
  className = '',
}) => {
  const isAsis = project.slug === 'asis-builder-page-generator';
  const display = project.typographicDisplay ?? {
    eyebrow: `${project.platform.toUpperCase()} · ${project.category.toUpperCase()}`,
    primaryWord: project.title,
    secondaryWord: project.role,
    footerNote: project.stack.slice(0, 4).join(' · ').toUpperCase(),
  };

  return (
    <div
      style={{
        background:
          'linear-gradient(145deg, #2D2019 0%, #221814 54%, #1A120F 100%)',
      }}
      className={`relative flex flex-col justify-between text-ivory border border-champagne/28 overflow-hidden ${
        compact ? 'p-4 sm:p-5' : 'p-6 sm:p-10'
      } ${className}`}
    >
      {/* Architectural Drafting Blueprint Background */}
      <svg
        viewBox="0 0 560 320"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
      >
        <defs>
          <pattern
            id={`asis-grid-${compact ? 'c' : 'f'}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke="#DFC8A6"
              strokeWidth="0.35"
              strokeOpacity="0.28"
            />
          </pattern>
        </defs>
        <rect
          width="560"
          height="320"
          fill={`url(#asis-grid-${compact ? 'c' : 'f'})`}
        />
        {/* Desktop + Mobile Responsive Drafting Silhouette */}
        <rect
          x="290"
          y="46"
          width="234"
          height="164"
          rx="6"
          fill="rgba(33,24,20,0.5)"
          stroke="#DFC8A6"
          strokeWidth="0.9"
          strokeOpacity="0.55"
        />
        <line
          x1="290"
          y1="68"
          x2="524"
          y2="68"
          stroke="#DFC8A6"
          strokeWidth="0.7"
          strokeOpacity="0.4"
        />
        <rect
          x="306"
          y="82"
          width="112"
          height="52"
          rx="3"
          fill="none"
          stroke="#DFC8A6"
          strokeWidth="0.75"
          strokeOpacity="0.55"
        />
        <rect
          x="428"
          y="82"
          width="80"
          height="52"
          rx="3"
          fill="rgba(122,32,41,0.22)"
          stroke="#B98D61"
          strokeWidth="0.75"
          strokeOpacity="0.6"
        />
        <rect
          x="306"
          y="146"
          width="202"
          height="48"
          rx="3"
          fill="none"
          stroke="#B98D61"
          strokeWidth="0.75"
          strokeDasharray="4 4"
          strokeOpacity="0.65"
        />
        {/* Linked Mobile Viewport Drafting Box */}
        <rect
          x="466"
          y="156"
          width="64"
          height="108"
          rx="7"
          fill="rgba(26,18,15,0.88)"
          stroke="#DFC8A6"
          strokeWidth="0.95"
          strokeOpacity="0.65"
        />
        <line
          x1="486"
          y1="166"
          x2="510"
          y2="166"
          stroke="#B98D61"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <rect
          x="475"
          y="178"
          width="46"
          height="26"
          rx="2"
          fill="none"
          stroke="#DFC8A6"
          strokeWidth="0.7"
          strokeOpacity="0.5"
        />
        <rect
          x="475"
          y="212"
          width="46"
          height="38"
          rx="2"
          fill="rgba(185,141,97,0.12)"
          stroke="#B98D61"
          strokeWidth="0.7"
          strokeOpacity="0.55"
        />
      </svg>

      {/* Top Architectural Header */}
      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-champagne/18 pb-2.5">
        <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-champagne truncate">
          {display.eyebrow}
        </span>
        <MonogramMark size={compact ? 20 : 26} className="text-champagne/80 shrink-0" />
      </div>

      {/* Main Drafting Title & ASIS Telemetry */}
      <div className={`relative z-10 my-auto ${compact ? 'py-3 space-y-2' : 'py-7 sm:py-10 space-y-3'}`}>
        <div className="space-y-1.5">
          <p
            className={`font-serif font-light uppercase tracking-[0.05em] leading-[0.94] text-ivory ${
              compact
                ? 'text-2xl sm:text-3xl'
                : 'text-4xl sm:text-5xl lg:text-6xl'
            }`}
          >
            {display.primaryWord}
          </p>
          <p
            className={`font-serif italic font-light leading-snug text-champagne/95 ${
              compact ? 'text-sm sm:text-base' : 'text-xl sm:text-2xl'
            }`}
          >
            {display.secondaryWord}
          </p>
        </div>

        {isAsis && (
          <div className={`max-w-md ${compact ? 'pt-1 space-y-1.5' : 'pt-3 space-y-2'}`}>
            <div className="flex items-center justify-between font-mono text-[9px] sm:text-[10px] tracking-[0.14em] uppercase tabular-nums">
              <span className="text-ivory/90">1.950 KOMPONEN DIAUDIT</span>
              <span className="text-champagne">769 STANDAR · 39.4%</span>
            </div>
            <div
              aria-hidden="true"
              className="h-1.5 w-full rounded-full bg-obsidian/80 border border-champagne/20 overflow-hidden flex"
            >
              <span className="h-full bg-champagne" style={{ width: '39.4%' }} />
              <span className="h-full bg-[#8D2834]" style={{ width: '60.6%' }} />
            </div>
            {!compact && (
              <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-taupe tabular-nums">
                769 TERVERIFIKASI STANDAR · 1.181 CATATAN PERBAIKAN &amp; BUKTI VISUAL
              </p>
            )}
          </div>
        )}
      </div>

      {/* Bottom Rule */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-champagne/18 pt-2.5 font-mono text-[9px] sm:text-[10px] tracking-[0.18em] uppercase text-taupe">
        <span className="truncate">{display.footerNote}</span>
        <span className="text-champagne/90 shrink-0 tabular-nums">DOSSIER · {project.index}</span>
      </div>
    </div>
  );
};
