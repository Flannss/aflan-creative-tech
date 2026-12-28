import React from 'react';

export type SectionSeamVariant =
  | 'editorial-notch'
  | 'atelier-ribbon'
  | 'horizon-rule'
  | 'arched-portal';

interface SectionSeamProps {
  variant: SectionSeamVariant;
  fromColor: string;
  toColor: string;
  tone?: 'dark' | 'light';
  chapterLabel?: string;
  className?: string;
}

/**
 * Pure CSS/SVG Architectural Color-Band Seam (0% scroll CPU, 0 canvas):
 * Replaces abrupt flat rectangular color edges between dark Roasted Chocolate
 * and light Porcelain Ivory / Almond Sand chapters with crafted gallery transitions.
 */
export const SectionSeam: React.FC<SectionSeamProps> = ({
  variant,
  fromColor,
  toColor,
  tone = 'light',
  chapterLabel,
  className = '',
}) => {
  const accentStroke =
    tone === 'dark' ? 'rgba(229, 208, 174, 0.34)' : 'rgba(138, 109, 75, 0.34)';
  const diamondColor = tone === 'dark' ? '#E5D0AE' : '#8A6D4B';

  if (variant === 'editorial-notch') {
    return (
      <div
        aria-hidden="true"
        style={{ backgroundColor: fromColor }}
        className={`relative block w-full h-9 sm:h-11 select-none pointer-events-none overflow-hidden -my-[1px] ${className}`}
      >
        <svg
          viewBox="0 0 1440 44"
          preserveAspectRatio="none"
          shapeRendering="geometricPrecision"
          className="block w-full h-full"
        >
          {/* Architectural Chamfered Folio Step (extended +2px below baseline for zero subpixel seam) */}
          <path
            d="M-2,12 L488,12 L520,34 L920,34 L952,12 L1442,12 L1442,46 L-2,46 Z"
            fill={toColor}
          />
          {/* Razor-Thin Metallic Champagne / Bronze Chamfer Crease */}
          <path
            d="M0,12 L488,12 L520,34 L920,34 L952,12 L1440,12"
            fill="none"
            stroke={accentStroke}
            strokeWidth="1.15"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          style={{ backgroundColor: diamondColor }}
          className="absolute left-1/2 bottom-[9px] -translate-x-1/2 size-[5px] rotate-45 opacity-80"
        />
      </div>
    );
  }

  if (variant === 'atelier-ribbon') {
    const pillBg = tone === 'dark' ? '#241914' : '#FAF6F0';
    const pillText = tone === 'dark' ? '#E5D0AE' : '#654B39';
    const pillBorder =
      tone === 'dark' ? 'rgba(229, 208, 174, 0.28)' : 'rgba(138, 109, 75, 0.28)';

    return (
      <div
        aria-hidden="true"
        style={{
          background: `linear-gradient(180deg, ${fromColor} 0%, ${fromColor} 50%, ${toColor} 50%, ${toColor} 100%)`,
        }}
        className={`relative w-full py-3.5 px-5 sm:px-7 md:px-10 lg:px-12 select-none pointer-events-none -mt-px -mb-px ${className}`}
      >
        <div className="max-w-[1280px] mx-auto flex items-center gap-3 sm:gap-5">
          <span
            style={{
              background: `linear-gradient(90deg, transparent, ${accentStroke})`,
            }}
            className="h-px flex-1"
          />
          <span
            style={{ backgroundColor: diamondColor }}
            className="size-1 rotate-45 opacity-75 shrink-0"
          />
          {chapterLabel && (
            <span
              style={{
                backgroundColor: pillBg,
                color: pillText,
                borderColor: pillBorder,
              }}
              className="px-3.5 py-1 rounded-full border font-mono text-[9.5px] tracking-[0.22em] uppercase whitespace-nowrap shadow-[0_4px_12px_rgba(27,18,14,0.06)]"
            >
              {chapterLabel}
            </span>
          )}
          <span
            style={{ backgroundColor: diamondColor }}
            className="size-1 rotate-45 opacity-75 shrink-0"
          />
          <span
            style={{
              background: `linear-gradient(90deg, ${accentStroke}, transparent)`,
            }}
            className="h-px flex-1"
          />
        </div>
      </div>
    );
  }

  if (variant === 'arched-portal') {
    return (
      <div
        aria-hidden="true"
        style={{ backgroundColor: fromColor }}
        className={`relative block w-full h-10 sm:h-12 select-none pointer-events-none overflow-hidden -my-[1px] ${className}`}
      >
        <svg
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          shapeRendering="geometricPrecision"
          className="block w-full h-full"
        >
          {/* Sculpted Shallow Atelier Portal Arch */}
          <path
            d="M-2,44 Q720,-4 1442,44 L1442,50 L-2,50 Z"
            fill={toColor}
          />
          {/* Razor-Thin Metallic Champagne Arch Rim */}
          <path
            d="M0,44 Q720,-4 1440,44"
            fill="none"
            stroke={accentStroke}
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          style={{ backgroundColor: diamondColor }}
          className="absolute left-1/2 top-[17px] sm:top-[20px] -translate-x-1/2 size-[5px] rotate-45 opacity-85"
        />
      </div>
    );
  }

  // 'horizon-rule'
  return (
    <div
      aria-hidden="true"
      style={{
        background: `linear-gradient(180deg, ${fromColor} 0%, ${toColor} 100%)`,
      }}
      className={`relative w-full py-3 px-5 sm:px-7 md:px-10 lg:px-12 select-none pointer-events-none -mt-px -mb-px ${className}`}
    >
      <div className="max-w-[1280px] mx-auto flex items-center gap-2.5">
        <span
          style={{ backgroundColor: accentStroke }}
          className="h-2.5 w-px shrink-0"
        />
        <span
          style={{
            background: `linear-gradient(90deg, ${accentStroke}, ${diamondColor}66, ${accentStroke})`,
          }}
          className="h-px flex-1"
        />
        <span
          style={{ backgroundColor: diamondColor }}
          className="size-[4.5px] rotate-45 opacity-75 shrink-0"
        />
        <span
          style={{
            background: `linear-gradient(90deg, ${accentStroke}, ${diamondColor}66, ${accentStroke})`,
          }}
          className="h-px flex-1"
        />
        <span
          style={{ backgroundColor: accentStroke }}
          className="h-2.5 w-px shrink-0"
        />
      </div>
    </div>
  );
};
