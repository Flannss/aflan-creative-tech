import React from 'react';

interface KineticWaveFieldProps {
  active?: boolean;
  className?: string;
}

/**
 * Pure CSS/SVG Architectural Meridian Arc Overlay (0 JS Frames Per Second):
 * - Replaces the continuous 2D `<canvas>` `requestAnimationFrame` loop on Hero.
 * - Razor-sharp vector lines at every Retina/120Hz DPR with calm GPU-only rotation
 *   automatically disabled under `prefers-reduced-motion: reduce`.
 */
export const KineticWaveField: React.FC<KineticWaveFieldProps> = ({
  active = true,
  className = '',
}) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
  >
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className="w-full h-full opacity-90"
    >
      {/* Gentle Diagonal Architectural Curvature Hairline */}
      <path
        d="M-40 650 Q 720 430 1480 250"
        stroke="rgba(223, 200, 166, 0.11)"
        strokeWidth="0.9"
      />
      <path
        d="M-40 270 Q 720 490 1480 680"
        stroke="rgba(185, 141, 97, 0.08)"
        strokeWidth="0.85"
        strokeDasharray="4 9"
      />

      {/* Wide Framing Meridian Arcs (Pure CSS Compositor Drift) */}
      <g
        style={{ transformOrigin: '720px 486px' }}
        className={active ? 'aflan-ring-cw' : ''}
      >
        <path
          d="M 380 486 A 340 340 0 0 1 920 212"
          stroke="rgba(223, 200, 166, 0.13)"
          strokeWidth="0.95"
        />
      </g>
      <g
        style={{ transformOrigin: '720px 486px' }}
        className={active ? 'aflan-ring-ccw' : ''}
      >
        <path
          d="M 1165 486 A 445 445 0 0 1 560 900"
          stroke="rgba(185, 141, 97, 0.11)"
          strokeWidth="0.85"
          strokeDasharray="4 10"
        />
      </g>
    </svg>
  </div>
);
