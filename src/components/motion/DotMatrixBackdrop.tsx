import React from 'react';

interface DotMatrixBackdropProps {
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Subtle Architectural Dot-Matrix Pulse Backdrop (Pure CSS GPU):
 * - Ultra-fine 24px drafting dot grid masked softly with a calm 10s opacity breath.
 * - Gives technical routes (`/skills`, `/lab`) a clean studio-engineering texture.
 */
export const DotMatrixBackdrop: React.FC<DotMatrixBackdropProps> = ({
  tone = 'dark',
  className = '',
}) => (
  <div
    aria-hidden="true"
    style={{
      backgroundImage:
        tone === 'dark'
          ? 'radial-gradient(rgba(223,200,166,0.16) 1px, transparent 1px)'
          : 'radial-gradient(rgba(138,109,75,0.18) 1px, transparent 1px)',
      backgroundSize: '24px 24px',
      maskImage:
        'radial-gradient(ellipse 84% 78% at 50% 44%, #000 28%, transparent 100%)',
      WebkitMaskImage:
        'radial-gradient(ellipse 84% 78% at 50% 44%, #000 28%, transparent 100%)',
    }}
    className={`aflan-dot-pulse pointer-events-none absolute inset-0 select-none ${className}`}
  />
);

interface TopographicLinesBackdropProps {
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Delicate Architectural Topographic Contour Hairlines (Pure Vector, Zero Filter):
 * - Low-opacity organic contour curves for narrative & archive routes (`/projects`, `/journey`).
 */
export const TopographicLinesBackdrop: React.FC<TopographicLinesBackdropProps> = ({
  tone = 'dark',
  className = '',
}) => {
  const stroke = tone === 'dark' ? '#DFC8A6' : '#8A6D4B';
  const opacity = tone === 'dark' ? 0.065 : 0.085;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <svg
        viewBox="0 0 1200 640"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
      >
        <g fill="none" stroke={stroke} strokeWidth="0.9" strokeOpacity={opacity}>
          <path d="M-80 120 C 180 40, 420 220, 720 140 C 960 76, 1120 160, 1280 100" />
          <path d="M-60 220 C 220 140, 460 310, 760 220 C 990 152, 1140 245, 1280 190" />
          <path d="M-40 330 C 250 245, 500 410, 810 315 C 1020 250, 1160 340, 1280 295" />
          <path d="M-60 450 C 210 375, 480 520, 790 435 C 1010 375, 1150 455, 1280 415" />
          <path d="M-80 560 C 190 495, 460 615, 780 545 C 1000 495, 1150 565, 1280 525" />
        </g>
      </svg>
    </div>
  );
};
