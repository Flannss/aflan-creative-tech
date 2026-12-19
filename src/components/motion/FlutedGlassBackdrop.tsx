import React from 'react';
import { useHeroInViewRef } from '@/hooks/useHeroInViewRef';

interface FlutedGlassBackdropProps {
  className?: string;
  withLightRays?: boolean;
}

/**
 * Backdrop 1 (`/` Home Hero) — Architectural Fluted Glass + Moving Warm Light Rays:
 * - Vertical fluted glass ribs (18px cadence) + 2 staggered warm Champagne/Caramel diagonal
 *   light shafts (`14s` & `19s`) sweeping smoothly across the ribs on GPU `transform`/`opacity`.
 * - Auto-pauses via `data-inview` IntersectionObserver; zero WebGL, zero SVG noise filters.
 */
export const FlutedGlassBackdrop: React.FC<FlutedGlassBackdropProps> = ({
  className = '',
  withLightRays = true,
}) => {
  const stageRef = useHeroInViewRef();

  return (
    <div
      ref={stageRef}
      data-inview="true"
      aria-hidden="true"
      className={`hero-atmos-stage pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Crisp Vertical Fluted Glass Ribs (18px Architectural Cadence) */}
      <div
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(223,200,166,0.068) 0px, rgba(246,241,233,0.025) 1px, rgba(18,12,9,0.06) 2px, transparent 3px, transparent 18px)',
          maskImage:
            'radial-gradient(ellipse 92% 86% at 50% 42%, #000 38%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 92% 86% at 50% 42%, #000 38%, transparent 100%)',
        }}
        className="absolute inset-0"
      />

      {/* Staggered Warm Champagne & Caramel Diagonal Light Shafts */}
      {withLightRays && (
        <>
          <div
            style={{
              background:
                'linear-gradient(122deg, transparent 12%, rgba(223,200,166,0.13) 34%, rgba(176,137,96,0.065) 54%, transparent 78%)',
            }}
            className="aflan-god-ray-primary absolute -top-1/3 -left-1/4 w-[82%] h-[155%] will-change-[transform,opacity]"
          />
          <div
            style={{
              background:
                'linear-gradient(134deg, transparent 16%, rgba(246,241,233,0.095) 38%, rgba(185,141,97,0.048) 58%, transparent 80%)',
            }}
            className="aflan-god-ray-secondary absolute -top-1/4 left-[14%] w-[68%] h-[145%] will-change-[transform,opacity]"
          />
        </>
      )}
    </div>
  );
};
