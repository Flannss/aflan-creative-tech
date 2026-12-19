import React from 'react';
import { useHeroInViewRef } from '@/hooks/useHeroInViewRef';

interface BackdropToneProps {
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Backdrop 2 (`/about` Hero) — Flowing Lines:
 * Five graceful thin SVG bezier contour curves with continuous GPU `translate3d`
 * horizontal phase drift + slow `stroke-dashoffset` flow (`18s-26s`), edge-masked.
 */
export const FlowingLinesBackdrop: React.FC<BackdropToneProps> = ({
  tone = 'light',
  className = '',
}) => {
  const stageRef = useHeroInViewRef();
  const stroke = tone === 'light' ? '#8A6D4B' : '#DFC8A6';

  return (
    <div
      ref={stageRef}
      data-inview="true"
      aria-hidden="true"
      style={{
        maskImage:
          'radial-gradient(ellipse 92% 86% at 50% 44%, #000 42%, transparent 100%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 92% 86% at 50% 44%, #000 42%, transparent 100%)',
      }}
      className={`hero-atmos-stage pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <div className="aflan-flow-drift-a absolute -inset-x-[8%] inset-y-0 will-change-transform">
        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          className="w-full h-full"
        >
          <path
            d="M-120 120 C 220 30, 480 220, 820 125 C 1100 45, 1320 170, 1560 95"
            stroke={stroke}
            strokeWidth="1.1"
            strokeOpacity={tone === 'light' ? 0.24 : 0.2}
            strokeDasharray="18 14"
            className="aflan-stroke-flow-a"
          />
          <path
            d="M-100 235 C 260 155, 520 325, 880 220 C 1140 145, 1340 275, 1560 205"
            stroke={stroke}
            strokeWidth="1"
            strokeOpacity={tone === 'light' ? 0.22 : 0.18}
          />
          <path
            d="M-120 355 C 240 280, 560 440, 920 340 C 1180 268, 1360 390, 1560 325"
            stroke={stroke}
            strokeWidth="0.95"
            strokeOpacity={tone === 'light' ? 0.18 : 0.15}
            strokeDasharray="12 16"
            className="aflan-stroke-flow-b"
          />
        </svg>
      </div>

      <div className="aflan-flow-drift-b absolute -inset-x-[8%] inset-y-0 will-change-transform">
        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          className="w-full h-full"
        >
          <path
            d="M-100 175 C 200 265, 540 90, 860 185 C 1140 268, 1340 120, 1560 190"
            stroke={stroke}
            strokeWidth="0.95"
            strokeOpacity={tone === 'light' ? 0.2 : 0.16}
          />
          <path
            d="M-120 425 C 260 345, 540 480, 900 400 C 1160 342, 1340 445, 1560 390"
            stroke={stroke}
            strokeWidth="0.9"
            strokeOpacity={tone === 'light' ? 0.16 : 0.14}
          />
        </svg>
      </div>
    </div>
  );
};

/**
 * Backdrop 5 (`/games` & `/honors` Heroes) — Architectural Halftone / Diagonal Louver Stripes:
 * Warm architectural diagonal louver lines + drifting halftone veil (`16s linear infinite`,
 * `0.08-0.13` Champagne contrast) with smooth edge & bottom fade.
 */
export const LouverWaveBackdrop: React.FC<BackdropToneProps> = ({
  tone = 'dark',
  className = '',
}) => {
  const stageRef = useHeroInViewRef();
  const isDark = tone === 'dark';

  return (
    <div
      ref={stageRef}
      data-inview="true"
      aria-hidden="true"
      style={{
        maskImage:
          'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.82) 72%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.82) 72%, transparent 100%)',
      }}
      className={`hero-atmos-stage pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Fine Architectural Diagonal Louver Stripes */}
      <div
        style={{
          backgroundImage: isDark
            ? 'repeating-linear-gradient(135deg, rgba(223,200,166,0.09) 0px, rgba(223,200,166,0.09) 1.5px, transparent 1.5px, transparent 16px)'
            : 'repeating-linear-gradient(135deg, rgba(138,109,75,0.11) 0px, rgba(138,109,75,0.11) 1.5px, transparent 1.5px, transparent 16px)',
        }}
        className="aflan-louver-glide absolute -inset-12 will-change-transform"
      />

      {/* Secondary Halftone Micro-Pattern Veil Sweeping Slowly */}
      <div
        style={{
          backgroundImage: isDark
            ? 'radial-gradient(rgba(223,200,166,0.15) 1px, transparent 1px)'
            : 'radial-gradient(rgba(138,109,75,0.16) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
          maskImage:
            'linear-gradient(120deg, transparent 15%, rgba(0,0,0,0.85) 50%, transparent 85%)',
          WebkitMaskImage:
            'linear-gradient(120deg, transparent 15%, rgba(0,0,0,0.85) 50%, transparent 85%)',
        }}
        className="aflan-louver-halftone absolute -inset-[25%] will-change-transform"
      />
    </div>
  );
};

/**
 * Backdrop 6 (`/contact` Hero & `ClosingExpandPortal`) — Subtle Conic Light Sweep + Radial Pulse:
 * Warm Espresso -> Caramel -> Champagne architectural gallery spotlight rotating slowly (`24s`)
 * paired with a calm radial pulse ring. Zero neon rainbow, zero heavy filter blur.
 */
export const ConicGalleryBackdrop: React.FC<BackdropToneProps> = ({
  tone = 'dark',
  className = '',
}) => {
  const stageRef = useHeroInViewRef();
  const isLight = tone === 'light';

  return (
    <div
      ref={stageRef}
      data-inview="true"
      aria-hidden="true"
      style={{
        maskImage:
          'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.86) 76%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.86) 76%, transparent 100%)',
      }}
      className={`hero-atmos-stage pointer-events-none absolute inset-0 overflow-hidden select-none flex items-center justify-center ${className}`}
    >
      {/* Oversized GPU-Rotated Warm Conic Gallery Sweep */}
      <div
        style={{
          background: isLight
            ? 'conic-gradient(from 0deg at 50% 50%, rgba(138,109,75,0.02) 0deg, rgba(176,137,96,0.18) 68deg, rgba(223,200,166,0.22) 128deg, rgba(138,109,75,0.03) 205deg, rgba(176,137,96,0.14) 288deg, rgba(138,109,75,0.02) 360deg)'
            : 'conic-gradient(from 0deg at 50% 50%, rgba(33,24,20,0.0) 0deg, rgba(176,137,96,0.16) 64deg, rgba(223,200,166,0.2) 118deg, rgba(33,24,20,0.0) 196deg, rgba(138,109,75,0.14) 282deg, rgba(33,24,20,0.0) 360deg)',
        }}
        className="aflan-conic-sweep absolute w-[150vmax] h-[150vmax] will-change-transform"
      />

      {/* Quiet Warm Architectural Radial Pulse Ring */}
      <div
        className={`aflan-radial-pulse absolute size-[min(74vw,540px)] rounded-full border will-change-[transform,opacity] ${
          isLight ? 'border-[#8A6D4B]/24' : 'border-[#DFC8A6]/18'
        }`}
      />
      <div
        className={`absolute size-[min(46vw,340px)] rounded-full border ${
          isLight ? 'border-[#8A6D4B]/16' : 'border-[#DFC8A6]/12'
        }`}
      />
    </div>
  );
};
