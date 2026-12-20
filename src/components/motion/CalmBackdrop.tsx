import React from 'react';
import {
  InteractiveBackdropCanvas,
  type InteractiveBackdropMotif,
} from '@/components/motion/InteractiveBackdropCanvas';
import { useHeroInViewRef } from '@/hooks/useHeroInViewRef';

export type CalmBackdropVariant =
  | 'silk-caustic'
  | 'drafting-nodes'
  | 'topo-horizon';

interface CalmBackdropProps {
  variant: CalmBackdropVariant;
  tone?: 'dark' | 'light';
  opacity?: number;
  maxFps?: number;
  className?: string;
}

const VARIANT_TO_MOTIF: Record<CalmBackdropVariant, InteractiveBackdropMotif> = {
  'silk-caustic': 'silk-ribbons',
  'drafting-nodes': 'magnetic-lattice',
  'topo-horizon': 'topo-illuminator',
};

/**
 * 3 Pointer-Interactive Sub-Page Architectural Backdrops (120–160 FPS, Zero Muddy Blobs):
 * - `silk-caustic` -> `silk-ribbons`: Interactive flowing Bronze silk spline ribbons (`/about`, `/contact`, Closing).
 * - `drafting-nodes` -> `magnetic-lattice`: Interactive precision `+` blueprint matrix with click ripple (`/skills`, `/lab`).
 * - `topo-horizon` -> `topo-illuminator`: Interactive topographic contours with warm Brushed-Gold torch (`/journey`, `/projects`, `/games`, `/honors`).
 */
export const CalmBackdrop: React.FC<CalmBackdropProps> = ({
  variant,
  tone = 'dark',
  opacity = 1,
  maxFps,
  className = '',
}) => {
  const stageRef = useHeroInViewRef();
  const isLight = tone === 'light';
  const motif = VARIANT_TO_MOTIF[variant];

  return (
    <div
      ref={stageRef}
      data-inview="true"
      aria-hidden="true"
      className={`hero-atmos-stage pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Spotless Base Architectural Geometry or Clean Upper Key-Light */}
      {isLight ? (
        <div
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(138,109,75,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(138,109,75,0.045) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
            maskImage:
              'radial-gradient(ellipse 86% 78% at 50% 34%, #000 30%, transparent 94%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 86% 78% at 50% 34%, #000 30%, transparent 94%)',
          }}
          className="absolute inset-0"
        />
      ) : (
        <div
          style={{
            background:
              'radial-gradient(ellipse 70% 48% at 50% 0%, rgba(229,208,174,0.11) 0%, rgba(194,152,104,0.03) 48%, transparent 78%)',
          }}
          className="absolute inset-0"
        />
      )}

      {/* Interactive 120–160 FPS Architectural Canvas */}
      <InteractiveBackdropCanvas
        motif={motif}
        tone={tone}
        opacity={opacity}
        maxFps={maxFps}
      />

      {/* Calm Luminous Horizon Light Ribbon on Topographic Routes */}
      {variant === 'topo-horizon' && (
        <div
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(229,208,174,0.16) 28%, rgba(250,246,240,0.44) 50%, rgba(194,152,104,0.18) 72%, transparent 100%)',
          }}
          className="aflan-horizon-sheen absolute top-0 left-0 w-[44%] h-[1.5px] will-change-transform"
        />
      )}
    </div>
  );
};
