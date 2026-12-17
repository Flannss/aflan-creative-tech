import React, { useId } from 'react';
import type { PieceColor, PieceType } from '@/lib/games/chessEngine';

interface ChessPieceSvgProps {
  type: PieceType;
  color: PieceColor;
  className?: string;
}

/**
 * Realistic Bespoke Staunton-Atelier Sculpted Chess Pieces:
 * - Light Side: Warm Ivory Marble & Satin Gold (`#FFFDF9 -> #E5CFA9 -> #B08556`).
 * - Dark Side: Smoked Ebony & Brushed Bronze (`#5C493D -> #2C211B -> #140E0B`)
 *   resting on a subtle dark-maroon velvet felt base ring (`#6E1F28`).
 */
export const ChessPieceSvg: React.FC<ChessPieceSvgProps> = ({
  type,
  color,
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/:/g, '');
  const isLight = color === 'w';
  const bodyGrad = `st-b-${uid}`;
  const specGrad = `st-s-${uid}`;
  const baseGrad = `st-f-${uid}`;

  const strokeMain = isLight ? '#2D2018' : '#DFC8A6';
  const inlayStroke = isLight ? '#8F6A42' : '#C8A87B';
  const feltBase = isLight ? '#A67C4E' : '#6E1F28';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        {isLight ? (
          <>
            <linearGradient id={bodyGrad} x1="16" y1="6" x2="50" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFDF9" />
              <stop offset="36%" stopColor="#F3E5CE" />
              <stop offset="72%" stopColor="#D6B589" />
              <stop offset="100%" stopColor="#9E7448" />
            </linearGradient>
            <linearGradient id={specGrad} x1="20" y1="8" x2="36" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={baseGrad} x1="12" y1="50" x2="52" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EBD6B4" />
              <stop offset="50%" stopColor="#C8A070" />
              <stop offset="100%" stopColor="#8F673E" />
            </linearGradient>
          </>
        ) : (
          <>
            <linearGradient id={bodyGrad} x1="14" y1="6" x2="50" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#655042" />
              <stop offset="38%" stopColor="#352821" />
              <stop offset="76%" stopColor="#1D1410" />
              <stop offset="100%" stopColor="#0E0907" />
            </linearGradient>
            <linearGradient id={specGrad} x1="20" y1="8" x2="34" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F0DEC2" stopOpacity="0.44" />
              <stop offset="100%" stopColor="#DFC8A6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={baseGrad} x1="12" y1="50" x2="52" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4F3C31" />
              <stop offset="50%" stopColor="#2A1E18" />
              <stop offset="100%" stopColor="#120C09" />
            </linearGradient>
          </>
        )}
      </defs>

      {/* Soft Ground Contact Shadow */}
      <ellipse cx="32" cy="57.5" rx="18" ry="3.2" fill="#0A0705" fillOpacity="0.44" />

      {type === 'p' && (
        <g stroke={strokeMain} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
          {/* Turned Classic Staunton Base */}
          <path d="M18 55.5H46C46 52 43 50 40 49.5H24C21 50 18 52 18 55.5Z" fill={`url(#${baseGrad})`} />
          <line x1="19" y1="55.5" x2="45" y2="55.5" stroke={feltBase} strokeWidth="2.2" />
          {/* Tapered Turned Stem */}
          <path d="M24.5 49.5C26 42.5 27.2 37 27.5 31H36.5C36.8 37 38 42.5 39.5 49.5Z" fill={`url(#${bodyGrad})`} />
          {/* Sculpted Collar Ring */}
          <ellipse cx="32" cy="30.5" rx="7.2" ry="2.3" fill={`url(#${baseGrad})`} />
          {/* Classic Domed Head */}
          <circle cx="32" cy="21" r="8.2" fill={`url(#${bodyGrad})`} />
          <path d="M28.5 16.5C27.2 18 26.8 20.5 27.5 23" stroke={`url(#${specGrad})`} strokeWidth="2" />
          <line x1="25" y1="49.5" x2="39" y2="49.5" stroke={inlayStroke} strokeWidth="1.1" />
        </g>
      )}

      {type === 'r' && (
        <g stroke={strokeMain} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M14.5 55.5H49.5C49.5 51.8 46.5 49.5 42.5 49H21.5C17.5 49.5 14.5 51.8 14.5 55.5Z" fill={`url(#${baseGrad})`} />
          <line x1="15.5" y1="55.5" x2="48.5" y2="55.5" stroke={feltBase} strokeWidth="2.2" />
          {/* Tapered Masonry Tower Shaft */}
          <path d="M21 49L23.5 26H40.5L43 49Z" fill={`url(#${bodyGrad})`} />
          {/* Turret Collar */}
          <path d="M20 26L18 22H46L44 26Z" fill={`url(#${baseGrad})`} />
          {/* Crenellated Battlements (3 Merlons) */}
          <path d="M18 22V12.5H24V16.8H29V12.5H35V16.8H40V12.5H46V22Z" fill={`url(#${bodyGrad})`} />
          {/* Specular Fluting Lines */}
          <line x1="27" y1="29" x2="26" y2="46.5" stroke={`url(#${specGrad})`} strokeWidth="1.6" />
          <line x1="22.5" y1="45" x2="41.5" y2="45" stroke={inlayStroke} strokeWidth="1.1" />
        </g>
      )}

      {type === 'n' && (
        <g stroke={strokeMain} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M14.5 55.5H49.5C49.5 51.8 46.5 49.5 42.5 49H21.5C17.5 49.5 14.5 51.8 14.5 55.5Z" fill={`url(#${baseGrad})`} />
          <line x1="15.5" y1="55.5" x2="48.5" y2="55.5" stroke={feltBase} strokeWidth="2.2" />
          {/* Sculpted Staunton Stallion Head, Arched Mane & Neck */}
          <path
            d="M20.5 49C21 41.5 24 36.5 27.5 32.5C24.8 33.8 20.5 34.8 17.2 33.5C15.4 32.8 14.6 30.8 15.6 29.2L20.8 21.5C22.4 18.8 24.4 16 27 14L27.5 9.8L31.5 12.6C35.8 12.2 40.5 14.2 43.2 18.5C46 23 46.2 30 43.8 38.2C42.8 42 42.5 45.8 43 49Z"
            fill={`url(#${bodyGrad})`}
          />
          {/* Carved Flowing Mane Ridge */}
          <path
            d="M34.5 15.5C39.2 17.5 42 22.8 41 30.8C40.2 36.2 38.8 41.2 38.8 46"
            stroke={inlayStroke}
            strokeWidth="1.35"
          />
          {/* Jawline & Bridle Contour */}
          <path d="M27.5 32.5C30.8 31 33 28.5 33.8 25.5" stroke={inlayStroke} strokeWidth="1.2" />
          {/* Sculpted Eye & Nostril */}
          <circle cx="25.2" cy="21" r="1.45" fill={strokeMain} stroke="none" />
          <circle cx="18.4" cy="30.2" r="0.95" fill={strokeMain} stroke="none" />
          {/* Forehead Highlight */}
          <path d="M23.5 19.5L29 14.5" stroke={`url(#${specGrad})`} strokeWidth="1.6" />
        </g>
      )}

      {type === 'b' && (
        <g stroke={strokeMain} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M15 55.5H49C49 51.8 46 49.5 42 49H22C18 49.5 15 51.8 15 55.5Z" fill={`url(#${baseGrad})`} />
          <line x1="16" y1="55.5" x2="48" y2="55.5" stroke={feltBase} strokeWidth="2.2" />
          {/* Tall Turned Pedestal */}
          <path d="M22.5 49C24.5 42 26 36.5 26.5 31.5H37.5C38 36.5 39.5 42 41.5 49Z" fill={`url(#${bodyGrad})`} />
          {/* Miter Collar */}
          <ellipse cx="32" cy="31.5" rx="7.6" ry="2.3" fill={`url(#${baseGrad})`} />
          {/* Sculpted Miter Head */}
          <path
            d="M25.5 30.5C22.2 26.8 22.8 19.5 32 12.2C41.2 19.5 41.8 26.8 38.5 30.5Z"
            fill={`url(#${bodyGrad})`}
          />
          {/* Iconic Diagonal Miter Cleft */}
          <path d="M32.5 18L37.8 23.8" stroke={strokeMain} strokeWidth="1.7" />
          <path d="M27.6 19.5C26 22 25.8 25.5 27 28" stroke={`url(#${specGrad})`} strokeWidth="1.7" />
          {/* Top Finial Orb */}
          <circle cx="32" cy="9.8" r="2.7" fill={`url(#${baseGrad})`} />
          <line x1="25" y1="45.5" x2="39" y2="45.5" stroke={inlayStroke} strokeWidth="1.1" />
        </g>
      )}

      {type === 'q' && (
        <g stroke={strokeMain} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M13.5 55.5H50.5C50.5 51.8 47.5 49.5 43.2 49H20.8C16.5 49.5 13.5 51.8 13.5 55.5Z" fill={`url(#${baseGrad})`} />
          <line x1="14.5" y1="55.5" x2="49.5" y2="55.5" stroke={feltBase} strokeWidth="2.2" />
          {/* Fluted Royal Gown Stem */}
          <path d="M21 49C23 41.5 24.5 35.5 25 29H39C39.5 35.5 41 41.5 43 49Z" fill={`url(#${bodyGrad})`} />
          <ellipse cx="32" cy="29" rx="9" ry="2.4" fill={`url(#${baseGrad})`} />
          {/* 5-Point Sculpted Royal Coronet */}
          <path
            d="M22.5 28L16.2 15.5L24.2 21.8L27.2 13L32 20.5L36.8 13L39.8 21.8L47.8 15.5L41.5 28Z"
            fill={`url(#${bodyGrad})`}
          />
          {/* Coronet Pearls */}
          <circle cx="16" cy="14.2" r="2.1" fill={`url(#${baseGrad})`} />
          <circle cx="27" cy="11.5" r="2.2" fill={`url(#${baseGrad})`} />
          <circle cx="37" cy="11.5" r="2.2" fill={`url(#${baseGrad})`} />
          <circle cx="48" cy="14.2" r="2.1" fill={`url(#${baseGrad})`} />
          <circle cx="32" cy="9.5" r="2.5" fill={`url(#${baseGrad})`} />
          {/* Specular & Collar Inlay */}
          <line x1="27.5" y1="32" x2="26" y2="46.5" stroke={`url(#${specGrad})`} strokeWidth="1.6" />
          <line x1="23.5" y1="45" x2="40.5" y2="45" stroke={inlayStroke} strokeWidth="1.15" />
        </g>
      )}

      {type === 'k' && (
        <g stroke={strokeMain} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M13.5 55.5H50.5C50.5 51.8 47.5 49.5 43.2 49H20.8C16.5 49.5 13.5 51.8 13.5 55.5Z" fill={`url(#${baseGrad})`} />
          <line x1="14.5" y1="55.5" x2="49.5" y2="55.5" stroke={feltBase} strokeWidth="2.2" />
          {/* Regal Pedestal Column */}
          <path d="M20.5 49C22.5 41.5 24 35.5 24.5 29.5H39.5C40 35.5 41.5 41.5 43.5 49Z" fill={`url(#${bodyGrad})`} />
          <ellipse cx="32" cy="29.5" rx="9.4" ry="2.5" fill={`url(#${baseGrad})`} />
          {/* Multi-Tier Sovereign Crown */}
          <path
            d="M22.5 28.5C19.5 23.2 21 16.5 27.5 16C29.4 15.8 30.8 16.5 32 17.5C33.2 16.5 34.6 15.8 36.5 16C43 16.5 44.5 23.2 41.5 28.5Z"
            fill={`url(#${bodyGrad})`}
          />
          <line x1="32" y1="17.5" x2="32" y2="27.5" stroke={inlayStroke} strokeWidth="1.2" />
          {/* Sovereign Finial Cross */}
          <line x1="32" y1="5.5" x2="32" y2="15.2" stroke={strokeMain} strokeWidth="2.3" />
          <line x1="27.5" y1="9.5" x2="36.5" y2="9.5" stroke={strokeMain} strokeWidth="2.3" />
          <circle cx="32" cy="14.8" r="2.2" fill={`url(#${baseGrad})`} />
          {/* Specular & Ring Inlays */}
          <line x1="27.5" y1="32.5" x2="26" y2="46.5" stroke={`url(#${specGrad})`} strokeWidth="1.7" />
          <line x1="23.5" y1="45" x2="40.5" y2="45" stroke={inlayStroke} strokeWidth="1.15" />
        </g>
      )}
    </svg>
  );
};
