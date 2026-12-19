import React from 'react';
import { useHeroInViewRef } from '@/hooks/useHeroInViewRef';

interface DotMatrixBackdropProps {
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Backdrop 4 (`/skills` & `/lab` Heroes) — Cascading Dot Matrix Pulse Wave:
 * - Sharp 24px warm bronze base dot grid layered beneath a sweeping diagonal highlight wave
 *   (`9s ease-in-out infinite`, pure GPU `translate3d`) so groups of dots softly illuminate in sequence.
 * - Zero canvas overhead, auto-pauses offscreen via `data-inview` IntersectionObserver.
 */
export const DotMatrixBackdrop: React.FC<DotMatrixBackdropProps> = ({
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
          'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.85) 75%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.85) 75%, transparent 100%)',
      }}
      className={`hero-atmos-stage pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Crisp Base 24px Drafting Dot Matrix */}
      <div
        style={{
          backgroundImage: isDark
            ? 'radial-gradient(rgba(223,200,166,0.20) 1.1px, transparent 1.1px)'
            : 'radial-gradient(rgba(138,109,75,0.22) 1.1px, transparent 1.1px)',
          backgroundSize: '24px 24px',
        }}
        className="absolute inset-0"
      />

      {/* Sweeping Diagonal Studio Radar Highlight illuminating Dot Clusters */}
      <div
        style={{
          backgroundImage: isDark
            ? 'radial-gradient(rgba(246,241,233,0.48) 1.35px, transparent 1.35px)'
            : 'radial-gradient(rgba(138,109,75,0.42) 1.35px, transparent 1.35px)',
          backgroundSize: '24px 24px',
          maskImage:
            'radial-gradient(ellipse 36% 42% at 50% 50%, #000 0%, rgba(0,0,0,0.45) 45%, transparent 78%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 36% 42% at 50% 50%, #000 0%, rgba(0,0,0,0.45) 45%, transparent 78%)',
        }}
        className="aflan-dot-radar absolute -inset-[35%] will-change-transform"
      />
    </div>
  );
};

interface TopographicLinesBackdropProps {
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Backdrop 3 (`/journey` & `/projects` Heroes) — Animated Dual-Layer Topographic Lines:
 * - Two layered vector contour sheets drifting gently in opposing directions (`20s` / `28s`,
 *   GPU `translate3d` + subtle `scale(1.03)` breath) with offscreen `data-inview` auto-pause.
 */
export const TopographicLinesBackdrop: React.FC<TopographicLinesBackdropProps> = ({
  tone = 'dark',
  className = '',
}) => {
  const stageRef = useHeroInViewRef();
  const stroke = tone === 'dark' ? '#DFC8A6' : '#8A6D4B';
  const opPrimary = tone === 'dark' ? 0.14 : 0.18;
  const opSecondary = tone === 'dark' ? 0.095 : 0.13;

  return (
    <div
      ref={stageRef}
      data-inview="true"
      aria-hidden="true"
      style={{
        maskImage:
          'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.84) 76%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.84) 76%, transparent 100%)',
      }}
      className={`hero-atmos-stage pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Layer A: Primary Topographic Contour Sheet */}
      <div className="aflan-topo-drift-a absolute -inset-6 will-change-transform">
        <svg
          viewBox="0 0 1200 640"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
        >
          <g fill="none" stroke={stroke} strokeWidth="1" strokeOpacity={opPrimary}>
            <path d="M-80 115 C 180 35, 420 215, 720 135 C 960 72, 1120 160, 1280 95" />
            <path d="M-60 225 C 220 140, 460 315, 760 220 C 990 150, 1140 245, 1280 185" />
            <path d="M-40 340 C 250 250, 500 415, 810 315 C 1020 248, 1160 342, 1280 295" />
            <path d="M-60 455 C 210 375, 480 525, 790 435 C 1010 372, 1150 455, 1280 412" />
            <path d="M-80 565 C 190 495, 460 620, 780 545 C 1000 492, 1150 565, 1280 525" />
          </g>
        </svg>
      </div>

      {/* Layer B: Opposing Secondary Contour Sheet */}
      <div className="aflan-topo-drift-b absolute -inset-6 will-change-transform">
        <svg
          viewBox="0 0 1200 640"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
        >
          <g fill="none" stroke={stroke} strokeWidth="0.9" strokeOpacity={opSecondary}>
            <path d="M-80 168 C 210 235, 470 75, 770 165 C 1010 235, 1150 105, 1280 155" />
            <path d="M-60 288 C 240 350, 500 185, 810 280 C 1030 345, 1160 225, 1280 272" />
            <path d="M-60 405 C 210 470, 490 310, 800 398 C 1020 460, 1150 355, 1280 392" />
            <path d="M-80 518 C 200 578, 470 432, 790 512 C 1010 565, 1140 475, 1280 505" />
          </g>
        </svg>
      </div>
    </div>
  );
};
