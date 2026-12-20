import React from 'react';
import { useHeroInViewRef } from '@/hooks/useHeroInViewRef';

export type CalmBackdropVariant =
  | 'silk-caustic'
  | 'drafting-nodes'
  | 'topo-horizon';

interface CalmBackdropProps {
  variant: CalmBackdropVariant;
  tone?: 'dark' | 'light';
  className?: string;
}

interface DraftingNodeSpec {
  id: string;
  left: string;
  top: string;
  duration: string;
  delay: string;
  tick?: string;
}

const DRAFTING_NODES: readonly DraftingNodeSpec[] = [
  { id: 'dn1', left: '11%', top: '26%', duration: '5.2s', delay: '0s', tick: '01' },
  { id: 'dn2', left: '24%', top: '68%', duration: '6.4s', delay: '-1.8s' },
  { id: 'dn3', left: '37%', top: '22%', duration: '4.8s', delay: '-3.1s', tick: '02' },
  { id: 'dn4', left: '52%', top: '74%', duration: '7.1s', delay: '-0.9s' },
  { id: 'dn5', left: '66%', top: '30%', duration: '5.6s', delay: '-2.6s', tick: '03' },
  { id: 'dn6', left: '78%', top: '64%', duration: '6.8s', delay: '-4.2s' },
  { id: 'dn7', left: '87%', top: '24%', duration: '5.0s', delay: '-1.4s', tick: '04' },
  { id: 'dn8', left: '18%', top: '48%', duration: '7.4s', delay: '-3.7s' },
] as const;

/**
 * Spotless Architectural Sub-Page Backdrops (60–120 FPS GPU-Only, Zero Muddy Blobs):
 * - `silk-caustic` (Light `/about`, `/contact`): Crisp architectural hairline grid at 0.06 +
 *   2 razor-thin Champagne-Gold SVG drafting curves with gliding highlight (ZERO stain clouds).
 * - `silk-caustic` (Dark `ClosingExpandPortal`): Clean top gallery key-light + 2 Champagne curves.
 * - `drafting-nodes` (`/skills`, `/lab`): Clean top key-light + 28px dot matrix + 8 breathing `+` nodes.
 * - `topo-horizon` (`/journey`, `/projects`, `/games`, `/honors`): Clean top key-light + crisp
 *   metallic Champagne topographic contours + subtle top horizon light ribbon.
 */
export const CalmBackdrop: React.FC<CalmBackdropProps> = ({
  variant,
  tone = 'dark',
  className = '',
}) => {
  const stageRef = useHeroInViewRef();
  const isLight = tone === 'light';

  if (variant === 'silk-caustic') {
    const baseStroke = isLight ? 'rgba(154,122,86,0.16)' : 'rgba(232,213,181,0.13)';
    const glowStroke = isLight ? 'rgba(176,137,96,0.58)' : 'rgba(232,213,181,0.58)';

    return (
      <div
        ref={stageRef}
        data-inview="true"
        aria-hidden="true"
        className={`hero-atmos-stage pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
      >
        {isLight ? (
          /* Spotless Architectural Hairline Grid at 0.06 (Zero Muddy Stain Clouds on Porcelain Ivory) */
          <div
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(138,109,75,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(138,109,75,0.06) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
              maskImage:
                'radial-gradient(ellipse 86% 78% at 50% 34%, #000 32%, transparent 94%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 86% 78% at 50% 34%, #000 32%, transparent 94%)',
            }}
            className="absolute inset-0"
          />
        ) : (
          /* Clean Upper Gallery Key-Light on Obsidian Espresso */
          <div
            style={{
              background:
                'radial-gradient(ellipse 68% 48% at 50% 0%, rgba(232,213,181,0.10) 0%, rgba(197,162,118,0.03) 48%, transparent 78%)',
            }}
            className="absolute inset-0"
          />
        )}

        {/* 2 Razor-Thin Architectural Champagne-Gold Drafting Curves with Gliding Highlight */}
        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full"
        >
          <path
            d="M-60 156 C 320 68, 690 256, 1110 146 C 1270 104, 1380 124, 1500 92"
            fill="none"
            stroke={baseStroke}
            strokeWidth="1"
          />
          <path
            d="M-60 156 C 320 68, 690 256, 1110 146 C 1270 104, 1380 124, 1500 92"
            fill="none"
            stroke={glowStroke}
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeDasharray="180 1420"
            className="aflan-ribbon-trace-a"
          />

          <path
            d="M-60 368 C 360 448, 760 274, 1140 356 C 1290 388, 1400 352, 1500 324"
            fill="none"
            stroke={baseStroke}
            strokeWidth="0.95"
          />
          <path
            d="M-60 368 C 360 448, 760 274, 1140 356 C 1290 388, 1400 352, 1500 324"
            fill="none"
            stroke={glowStroke}
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeDasharray="150 1450"
            className="aflan-ribbon-trace-b"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'drafting-nodes') {
    const dotColor = isLight ? 'rgba(138,109,75,0.14)' : 'rgba(232,213,181,0.16)';
    const nodeColor = isLight ? 'text-[#8A6D4B]' : 'text-[#DFC8A6]';

    return (
      <div
        ref={stageRef}
        data-inview="true"
        aria-hidden="true"
        className={`hero-atmos-stage pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
      >
        {/* Clean Radial Top Key-Light (Zero Muddy Smog) */}
        {!isLight && (
          <div
            style={{
              background:
                'radial-gradient(ellipse 68% 46% at 50% 0%, rgba(232,213,181,0.10) 0%, rgba(197,162,118,0.025) 48%, transparent 78%)',
            }}
            className="absolute inset-0"
          />
        )}

        {/* Crisp 28px Architectural Dot Matrix with Soft Edge Vignette */}
        <div
          style={{
            backgroundImage: `radial-gradient(${dotColor} 1px, transparent 1px)`,
            backgroundSize: '28px 28px',
            maskImage:
              'radial-gradient(ellipse 88% 82% at 50% 46%, #000 38%, transparent 98%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 88% 82% at 50% 46%, #000 38%, transparent 98%)',
          }}
          className="absolute inset-0"
        />

        {/* 8 Staggered Breathing Champagne Crosshair Nodes (+) & Coordinate Ticks */}
        {DRAFTING_NODES.map((node) => (
          <div
            key={node.id}
            style={{
              left: node.left,
              top: node.top,
              animationDuration: node.duration,
              animationDelay: node.delay,
            }}
            className={`aflan-node-breathe absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 ${nodeColor}`}
          >
            <span className="relative block size-3">
              <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-current" />
              <span className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-current" />
            </span>
            {node.tick && (
              <span className="hidden sm:inline font-mono text-[8.5px] tracking-[0.18em] opacity-75 tabular-nums">
                {node.tick}
              </span>
            )}
          </div>
        ))}
      </div>
    );
  }

  // variant === 'topo-horizon'
  const strokePrimary = isLight ? '#8A6D4B' : '#E5D2B5';
  const strokeSecondary = isLight ? '#654B39' : '#B89365';
  const opacityA = isLight ? 'opacity-[0.12]' : 'opacity-[0.16]';
  const opacityB = isLight ? 'opacity-[0.09]' : 'opacity-[0.12]';

  return (
    <div
      ref={stageRef}
      data-inview="true"
      aria-hidden="true"
      className={`hero-atmos-stage pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Clean Radial Top Key-Light on Dark Sections */}
      {!isLight && (
        <div
          style={{
            background:
              'radial-gradient(ellipse 70% 46% at 50% 0%, rgba(232,213,181,0.10) 0%, rgba(197,162,118,0.025) 48%, transparent 78%)',
          }}
          className="absolute inset-0"
        />
      )}

      {/* Layer A: Primary Metallic Champagne Topographic Contour Sheet (16s drift) */}
      <div
        style={{
          maskImage:
            'radial-gradient(ellipse 92% 86% at 50% 48%, #000 36%, transparent 98%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 92% 86% at 50% 48%, #000 36%, transparent 98%)',
        }}
        className="aflan-topo-a absolute -inset-8 will-change-transform"
      >
        <svg viewBox="0 0 1440 480" preserveAspectRatio="none" className={`w-full h-full ${opacityA}`}>
          <g fill="none" stroke={strokePrimary} strokeWidth="1.05">
            <path d="M-80 96 C 280 34, 620 156, 980 102 C 1180 72, 1340 94, 1520 68" />
            <path d="M-80 198 C 310 144, 650 264, 1020 202 C 1210 170, 1360 192, 1520 172" />
            <path d="M-80 318 C 290 272, 670 374, 1040 316 C 1220 288, 1370 308, 1520 284" />
            <path d="M-80 420 C 330 384, 690 456, 1080 412 C 1240 392, 1380 406, 1520 388" />
          </g>
        </svg>
      </div>

      {/* Layer B: Opposing Secondary Topographic Contour Sheet (23s counter-parallax) */}
      <div
        style={{
          maskImage:
            'radial-gradient(ellipse 90% 84% at 54% 52%, #000 32%, transparent 96%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 90% 84% at 54% 52%, #000 32%, transparent 96%)',
        }}
        className="aflan-topo-b absolute -inset-8 will-change-transform"
      >
        <svg viewBox="0 0 1440 480" preserveAspectRatio="none" className={`w-full h-full ${opacityB}`}>
          <g fill="none" stroke={strokeSecondary} strokeWidth="0.95" strokeDasharray="6 8">
            <path d="M-80 144 C 340 204, 680 86, 1060 152 C 1230 182, 1370 154, 1520 176" />
            <path d="M-80 268 C 320 322, 700 210, 1080 274 C 1250 302, 1380 276, 1520 296" />
            <path d="M-80 376 C 350 424, 710 330, 1100 382 C 1260 404, 1390 382, 1520 400" />
          </g>
        </svg>
      </div>

      {/* Calm Luminous Horizon Light Ribbon Sweeping Across Top Border */}
      <div
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(232,213,181,0.16) 28%, rgba(250,247,242,0.46) 50%, rgba(197,162,118,0.18) 72%, transparent 100%)',
        }}
        className="aflan-horizon-sheen absolute top-0 left-0 w-[44%] h-[1.5px] will-change-transform"
      />
    </div>
  );
};
