import React from 'react';
import { useHeroInViewRef } from '@/hooks/useHeroInViewRef';

export type CalmBackdropVariant =
  | 'ambient-veil'
  | 'drafting-calm'
  | 'quiet-horizon';

interface CalmBackdropProps {
  variant: CalmBackdropVariant;
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Unified Quiet-Luxury Sub-Page & Closing Backdrops (60–120 FPS GPU-Only):
 * - `ambient-veil`: Slow-breathing multi-stop warm light washes + whisper-thin framing hairlines
 *   (`/about`, `/contact`, and Home `ClosingExpandPortal`).
 * - `drafting-calm`: Crisp stationary 26px architectural dot grid (vignette-masked) layered over
 *   one calm warm radial breath (`/skills`, `/lab`).
 * - `quiet-horizon`: Soft ambient warmth paired with one restrained architectural contour +
 *   horizon hairline (`/journey`, `/projects`, `/games`, `/honors`).
 *
 * Zero filter blur, zero SVG noise filters, auto-pauses offscreen via `useHeroInViewRef`.
 */
export const CalmBackdrop: React.FC<CalmBackdropProps> = ({
  variant,
  tone = 'dark',
  className = '',
}) => {
  const stageRef = useHeroInViewRef();
  const isLight = tone === 'light';

  if (variant === 'ambient-veil') {
    const poolA = isLight
      ? 'radial-gradient(ellipse 68% 64% at 46% 42%, rgba(176,137,96,0.125) 0%, rgba(176,137,96,0.082) 25%, rgba(223,200,166,0.044) 50%, rgba(223,200,166,0.014) 75%, transparent 100%)'
      : 'radial-gradient(ellipse 66% 62% at 44% 40%, rgba(223,200,166,0.13) 0%, rgba(223,200,166,0.082) 25%, rgba(176,137,96,0.044) 50%, rgba(176,137,96,0.014) 75%, transparent 100%)';

    const poolB = isLight
      ? 'radial-gradient(ellipse 64% 62% at 54% 52%, rgba(223,200,166,0.19) 0%, rgba(223,200,166,0.12) 25%, rgba(176,137,96,0.052) 50%, rgba(176,137,96,0.016) 75%, transparent 100%)'
      : 'radial-gradient(ellipse 64% 64% at 56% 52%, rgba(176,137,96,0.12) 0%, rgba(176,137,96,0.075) 25%, rgba(138,109,75,0.038) 50%, rgba(138,109,75,0.012) 75%, transparent 100%)';

    const hairlineH = isLight
      ? 'linear-gradient(90deg, transparent 0%, rgba(138,109,75,0.16) 26%, rgba(138,109,75,0.22) 50%, rgba(138,109,75,0.16) 74%, transparent 100%)'
      : 'linear-gradient(90deg, transparent 0%, rgba(223,200,166,0.10) 26%, rgba(176,137,96,0.15) 50%, rgba(223,200,166,0.10) 74%, transparent 100%)';

    const hairlineV = isLight
      ? 'linear-gradient(180deg, transparent 0%, rgba(138,109,75,0.14) 32%, rgba(138,109,75,0.14) 68%, transparent 100%)'
      : 'linear-gradient(180deg, transparent 0%, rgba(223,200,166,0.09) 32%, rgba(223,200,166,0.09) 68%, transparent 100%)';

    return (
      <div
        ref={stageRef}
        data-inview="true"
        aria-hidden="true"
        className={`hero-atmos-stage pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
      >
        <div
          style={{ background: poolA, animationDuration: '28s' }}
          className="aflan-calm-pool-a absolute -top-[22%] -left-[12%] w-[72%] h-[118%] will-change-[transform,opacity]"
        />
        <div
          style={{ background: poolB, animationDuration: '36s' }}
          className="aflan-calm-pool-b absolute -bottom-[24%] -right-[10%] w-[68%] h-[112%] will-change-[transform,opacity]"
        />
        <div
          style={{ background: hairlineH }}
          className="absolute inset-x-[6%] top-[24%] h-px"
        />
        <div
          style={{ background: hairlineV }}
          className="absolute right-[10%] inset-y-[14%] w-px hidden md:block"
        />
      </div>
    );
  }

  if (variant === 'drafting-calm') {
    const dotColor = isLight ? 'rgba(92,66,48,0.15)' : 'rgba(223,200,166,0.14)';
    const radialBreath = isLight
      ? 'radial-gradient(ellipse 66% 62% at 50% 42%, rgba(176,137,96,0.115) 0%, rgba(176,137,96,0.072) 25%, rgba(223,200,166,0.036) 50%, rgba(223,200,166,0.012) 75%, transparent 100%)'
      : 'radial-gradient(ellipse 68% 64% at 50% 40%, rgba(223,200,166,0.115) 0%, rgba(176,137,96,0.07) 25%, rgba(138,109,75,0.036) 50%, rgba(138,109,75,0.012) 75%, transparent 100%)';

    return (
      <div
        ref={stageRef}
        data-inview="true"
        aria-hidden="true"
        className={`hero-atmos-stage pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
      >
        {/* Single Calm Slow-Breathing Warm Radial Glow (30s) */}
        <div
          style={{ background: radialBreath, animationDuration: '30s' }}
          className="aflan-calm-pool-c absolute -top-[16%] left-[8%] w-[84%] h-[124%] will-change-[transform,opacity]"
        />

        {/* Stationary Crisp 26px Architectural Dot Grid with Soft Edge Vignette */}
        <div
          style={{
            backgroundImage: `radial-gradient(${dotColor} 1px, transparent 1px)`,
            backgroundSize: '26px 26px',
            maskImage:
              'radial-gradient(ellipse 84% 78% at 50% 44%, #000 34%, transparent 96%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 84% 78% at 50% 44%, #000 34%, transparent 96%)',
          }}
          className="absolute inset-0"
        />
      </div>
    );
  }

  // variant === 'quiet-horizon'
  const ambientWash = isLight
    ? 'radial-gradient(ellipse 70% 62% at 38% 42%, rgba(176,137,96,0.11) 0%, rgba(176,137,96,0.068) 25%, rgba(223,200,166,0.032) 50%, rgba(223,200,166,0.01) 75%, transparent 100%)'
    : 'radial-gradient(ellipse 70% 62% at 38% 42%, rgba(176,137,96,0.115) 0%, rgba(176,137,96,0.072) 25%, rgba(138,109,75,0.036) 50%, rgba(138,109,75,0.012) 75%, transparent 100%)';

  const contourStroke = isLight ? '#8A6D4B' : '#DFC8A6';
  const horizonLine = isLight
    ? 'linear-gradient(90deg, transparent 0%, rgba(138,109,75,0.15) 24%, rgba(138,109,75,0.22) 50%, rgba(138,109,75,0.15) 76%, transparent 100%)'
    : 'linear-gradient(90deg, transparent 0%, rgba(223,200,166,0.09) 24%, rgba(176,137,96,0.15) 50%, rgba(223,200,166,0.09) 76%, transparent 100%)';

  return (
    <div
      ref={stageRef}
      data-inview="true"
      aria-hidden="true"
      className={`hero-atmos-stage pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Calm Slow-Drifting Ambient Warmth (32s) */}
      <div
        style={{ background: ambientWash, animationDuration: '32s' }}
        className="aflan-calm-pool-a absolute -top-[18%] -left-[10%] w-[82%] h-[126%] will-change-[transform,opacity]"
      />

      {/* Single Whisper-Subtle Architectural Contour Layer (42s calm drift) */}
      <div
        style={{
          animationDuration: '42s',
          maskImage:
            'radial-gradient(ellipse 88% 82% at 52% 48%, #000 32%, transparent 96%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 88% 82% at 52% 48%, #000 32%, transparent 96%)',
        }}
        className="aflan-calm-pool-c absolute -inset-6 will-change-[transform,opacity]"
      >
        <svg
          viewBox="0 0 1440 480"
          preserveAspectRatio="none"
          className="w-full h-full opacity-[0.085]"
        >
          <g fill="none" stroke={contourStroke} strokeWidth="0.9">
            <path d="M-80 124 C 300 72, 620 182, 980 132 C 1180 104, 1340 120, 1520 96" />
            <path
              d="M-80 264 C 280 218, 660 326, 1020 262 C 1200 230, 1350 250, 1520 232"
              strokeOpacity="0.82"
            />
            <path
              d="M-80 392 C 320 356, 680 434, 1060 382 C 1220 360, 1360 374, 1520 354"
              strokeOpacity="0.62"
            />
          </g>
        </svg>
      </div>

      {/* Whisper-Fine Horizon Hairline Sheen */}
      <div
        style={{ background: horizonLine }}
        className="absolute inset-x-[4%] top-[62%] h-px opacity-85"
      />
    </div>
  );
};
