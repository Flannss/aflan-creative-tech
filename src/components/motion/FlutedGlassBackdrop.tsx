import React from 'react';

interface FlutedGlassBackdropProps {
  className?: string;
  withLightRays?: boolean;
}

/**
 * Static vertical architectural fluted glass ribs retained exclusively for
 * the locked `SplashIntro` curtain surface (zero continuous animation loops).
 */
export const FlutedGlassBackdrop: React.FC<FlutedGlassBackdropProps> = ({
  className = '',
  withLightRays = false,
}) => {
  void withLightRays;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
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
    </div>
  );
};
