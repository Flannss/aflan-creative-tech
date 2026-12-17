import React, { useId } from 'react';
import type { PieceColor, PieceType } from '@/lib/games/chessEngine';

interface ChessPieceSvgProps {
  type: PieceType;
  color: PieceColor;
  className?: string;
}

/**
 * Role-Distinct Sculpted Staunton-Atelier Chess Pieces:
 * - Distinct silhouette & height hierarchy: Pawn < Rook/Knight/Bishop < Queen < King.
 * - Light Side: Warm Ivory Porcelain & Champagne Gold (`#FFFDF9 -> #E5CFA9 -> #A87D4F`).
 * - Dark Side: Smoked Obsidian Walnut & Brushed Bronze (`#634D3E -> #2A1F19 -> #120B08`)
 *   with a restrained dark-maroon velvet felt base trim (`#6E1F28`).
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

  const strokeMain = isLight ? '#2C1F17' : '#E2CCA8';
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
            <linearGradient id={bodyGrad} x1="16" y1="4" x2="50" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFDF9" />
              <stop offset="36%" stopColor="#F4E7D1" />
              <stop offset="72%" stopColor="#D6B589" />
              <stop offset="100%" stopColor="#9C7246" />
            </linearGradient>
            <linearGradient id={specGrad} x1="20" y1="6" x2="36" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={baseGrad} x1="12" y1="50" x2="52" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EED9B8" />
              <stop offset="50%" stopColor="#C8A070" />
              <stop offset="100%" stopColor="#8E663D" />
            </linearGradient>
          </>
        ) : (
          <>
            <linearGradient id={bodyGrad} x1="14" y1="4" x2="50" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#695344" />
              <stop offset="38%" stopColor="#352720" />
              <stop offset="76%" stopColor="#1B130F" />
              <stop offset="100%" stopColor="#0D0806" />
            </linearGradient>
            <linearGradient id={specGrad} x1="20" y1="6" x2="34" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F2E1C5" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#DFC8A6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={baseGrad} x1="12" y1="50" x2="52" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#523E32" />
              <stop offset="50%" stopColor="#2A1E18" />
              <stop offset="100%" stopColor="#120C09" />
            </linearGradient>
          </>
        )}
      </defs>

      {/* Ground Contact Shadow */}
      <ellipse cx="32" cy="58.2" rx="18" ry="3" fill="#0A0705" fillOpacity="0.45" />

      {/* PAWN — Compact sculpted sentinel (distinctly shorter than major pieces) */}
      {type === 'p' && (
        <g stroke={strokeMain} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M19 56H45C45 52.8 42.5 51 39.5 50.4H24.5C21.5 51 19 52.8 19 56Z" fill={`url(#${baseGrad})`} />
          <line x1="20" y1="56" x2="44" y2="56" stroke={feltBase} strokeWidth="2.1" />
          <path d="M25 50.4C26.4 44.8 27.6 40.5 28 35.5H36C36.4 40.5 37.6 44.8 39 50.4Z" fill={`url(#${bodyGrad})`} />
          <ellipse cx="32" cy="35" rx="7.2" ry="2.2" fill={`url(#${baseGrad})`} />
          <circle cx="32" cy="26.5" r="7.4" fill={`url(#${bodyGrad})`} />
          <path d="M28.6 22.5C27.5 24 27.3 26.2 28 28.4" stroke={`url(#${specGrad})`} strokeWidth="1.9" />
          <line x1="25.5" y1="47.5" x2="38.5" y2="47.5" stroke={inlayStroke} strokeWidth="1.1" />
        </g>
      )}

      {/* ROOK — Strong architectural fortress turret with deep carved crenellations & masonry band */}
      {type === 'r' && (
        <g stroke={strokeMain} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M14 56H50C50 52.2 46.8 50 42.8 49.4H21.2C17.2 50 14 52.2 14 56Z" fill={`url(#${baseGrad})`} />
          <line x1="15" y1="56" x2="49" y2="56" stroke={feltBase} strokeWidth="2.2" />
          <path d="M20.5 49.4L23 26.5H41L43.5 49.4Z" fill={`url(#${bodyGrad})`} />
          {/* Masonry Band & Recessed Arch Window */}
          <line x1="22.4" y1="44.8" x2="41.6" y2="44.8" stroke={inlayStroke} strokeWidth="1.2" />
          <line x1="23.2" y1="31.5" x2="40.8" y2="31.5" stroke={inlayStroke} strokeWidth="1.1" />
          <path d="M29.6 41.5V36.4C29.6 35.1 30.7 34 32 34C33.3 34 34.4 35.1 34.4 36.4V41.5Z" fill={strokeMain} fillOpacity="0.22" stroke={inlayStroke} strokeWidth="1.05" />
          {/* Corbel Ledge */}
          <path d="M19.5 26.5L17 22H47L44.5 26.5Z" fill={`url(#${baseGrad})`} />
          {/* Deep Carved 3-Merlon Battlements */}
          <path d="M17 22V11.5H23.6V17.4H28.8V11.5H35.2V17.4H40.4V11.5H47V22Z" fill={`url(#${bodyGrad})`} />
          <line x1="26.5" y1="28.5" x2="25.5" y2="47" stroke={`url(#${specGrad})`} strokeWidth="1.7" />
        </g>
      )}

      {/* KNIGHT — Expressive carved stallion profile with arched crest, mane ridges & strong muzzle */}
      {type === 'n' && (
        <g stroke={strokeMain} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M14 56H50C50 52.2 46.8 50 42.8 49.4H21.2C17.2 50 14 52.2 14 56Z" fill={`url(#${baseGrad})`} />
          <line x1="15" y1="56" x2="49" y2="56" stroke={feltBase} strokeWidth="2.2" />
          {/* Sculpted Stallion Silhouette */}
          <path
            d="M20 49.4C20.5 41.5 23.6 36.2 27.6 32.4C24.4 34 19.6 35.2 16 33.8C14 33 13.4 30.7 14.6 29L20.4 20.6C22 17.8 24.4 15 27.2 13L27.8 8.6L32 11.8C36.8 11.4 41.8 14 44.6 18.8C47.5 23.8 47.4 31.2 44.6 39.2C43.4 42.8 43 46.2 43.4 49.4Z"
            fill={`url(#${bodyGrad})`}
          />
          {/* Carved Flowing Multi-Ridge Mane */}
          <path d="M35 14.5C40 16.8 43 22.5 42 30.8C41.2 36.6 39.6 41.8 39.6 46.8" stroke={inlayStroke} strokeWidth="1.4" />
          <path d="M37.5 18.5C40.4 21 41.5 25 40.5 29.8" stroke={inlayStroke} strokeWidth="1.1" />
          {/* Strong Jawline & Cheek Bridle */}
          <path d="M27.6 32.4C31.2 30.8 33.5 28 34.4 24.6" stroke={inlayStroke} strokeWidth="1.25" />
          {/* Expressive Eye & Nostril */}
          <circle cx="25.2" cy="20.4" r="1.55" fill={strokeMain} stroke="none" />
          <circle cx="17.6" cy="30.2" r="1" fill={strokeMain} stroke="none" />
          <path d="M23 18.8L29.2 13.8" stroke={`url(#${specGrad})`} strokeWidth="1.75" />
        </g>
      )}

      {/* BISHOP — Tall slender mitered dome with sharp diagonal cleft, jewel stud & pointed finial */}
      {type === 'b' && (
        <g stroke={strokeMain} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M15 56H49C49 52.2 46 50 42 49.4H22C18 50 15 52.2 15 56Z" fill={`url(#${baseGrad})`} />
          <line x1="16" y1="56" x2="48" y2="56" stroke={feltBase} strokeWidth="2.2" />
          {/* Tall Slender Tapered Column */}
          <path d="M22.8 49.4C24.8 42.2 26.2 36.8 26.8 31.8H37.2C37.8 36.8 39.2 42.2 41.2 49.4Z" fill={`url(#${bodyGrad})`} />
          <ellipse cx="32" cy="31.8" rx="7.6" ry="2.2" fill={`url(#${baseGrad})`} />
          {/* Tall Sculpted Miter Dome */}
          <path d="M25.2 30.8C21.6 26.4 22.6 18.4 32 10.6C41.4 18.4 42.4 26.4 38.8 30.8Z" fill={`url(#${bodyGrad})`} />
          {/* Sharp Diagonal Miter Cleft & Jewel Stud */}
          <path d="M32.4 16.5L38.2 22.8" stroke={strokeMain} strokeWidth="1.85" />
          <circle cx="32" cy="24.5" r="1.4" fill={inlayStroke} stroke="none" />
          <path d="M27.4 18.4C25.8 21.2 25.6 25.2 26.8 28.2" stroke={`url(#${specGrad})`} strokeWidth="1.75" />
          {/* Pointed Finial Orb */}
          <circle cx="32" cy="8.2" r="2.6" fill={`url(#${baseGrad})`} />
          <line x1="25" y1="45.8" x2="39" y2="45.8" stroke={inlayStroke} strokeWidth="1.15" />
        </g>
      )}

      {/* QUEEN — Wide radiant 5-point royal coronet with pearl tips, sculpted waist & layered base */}
      {type === 'q' && (
        <g stroke={strokeMain} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M13 56H51C51 52 47.8 49.8 43.4 49.2H20.6C16.2 49.8 13 52 13 56Z" fill={`url(#${baseGrad})`} />
          <line x1="14" y1="56" x2="50" y2="56" stroke={feltBase} strokeWidth="2.2" />
          {/* Sculpted Royal Gown Waist */}
          <path d="M20.6 49.2C23.2 41.8 24.8 35.8 25.4 29H38.6C39.2 35.8 40.8 41.8 43.4 49.2Z" fill={`url(#${bodyGrad})`} />
          <ellipse cx="32" cy="29" rx="9.2" ry="2.4" fill={`url(#${baseGrad})`} />
          {/* Wide Radiant 5-Point Royal Coronet */}
          <path
            d="M22.2 28L14.5 14.5L23.4 21.4L26.4 11.4L32 19.6L37.6 11.4L40.6 21.4L49.5 14.5L41.8 28Z"
            fill={`url(#${bodyGrad})`}
          />
          {/* 5 Pearl Tips */}
          <circle cx="14.2" cy="13.2" r="2.1" fill={`url(#${baseGrad})`} />
          <circle cx="26.2" cy="10" r="2.2" fill={`url(#${baseGrad})`} />
          <circle cx="32" cy="7.6" r="2.6" fill={`url(#${baseGrad})`} />
          <circle cx="37.8" cy="10" r="2.2" fill={`url(#${baseGrad})`} />
          <circle cx="49.8" cy="13.2" r="2.1" fill={`url(#${baseGrad})`} />
          {/* Coronet Jewel Band & Specular */}
          <line x1="23.4" y1="25.8" x2="40.6" y2="25.8" stroke={inlayStroke} strokeWidth="1.2" />
          <line x1="27.4" y1="32.2" x2="25.8" y2="46.8" stroke={`url(#${specGrad})`} strokeWidth="1.7" />
          <line x1="23.2" y1="45.2" x2="40.8" y2="45.2" stroke={inlayStroke} strokeWidth="1.15" />
        </g>
      )}

      {/* KING — Tallest sovereign piece with bold imperial cross crown, regal mantle & broad plinth */}
      {type === 'k' && (
        <g stroke={strokeMain} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M12.5 56H51.5C51.5 51.8 48.2 49.6 43.8 49H20.2C15.8 49.6 12.5 51.8 12.5 56Z" fill={`url(#${baseGrad})`} />
          <line x1="13.5" y1="56" x2="50.5" y2="56" stroke={feltBase} strokeWidth="2.3" />
          {/* Broad Architectural Sovereign Column */}
          <path d="M20 49C22.2 41.2 23.8 35.4 24.4 29H39.6C40.2 35.4 41.8 41.2 44 49Z" fill={`url(#${bodyGrad})`} />
          {/* Regal Collar Mantle */}
          <ellipse cx="32" cy="29" rx="9.8" ry="2.6" fill={`url(#${baseGrad})`} />
          {/* Imperial Crown Body */}
          <path
            d="M22 28C18.6 22.4 20.4 15.6 27.2 15C29.2 14.8 30.8 15.5 32 16.6C33.2 15.5 34.8 14.8 36.8 15C43.6 15.6 45.4 22.4 42 28Z"
            fill={`url(#${bodyGrad})`}
          />
          <line x1="32" y1="16.6" x2="32" y2="27.2" stroke={inlayStroke} strokeWidth="1.3" />
          <line x1="23.2" y1="25.2" x2="40.8" y2="25.2" stroke={inlayStroke} strokeWidth="1.2" />
          {/* Bold Tallest Imperial Finial Cross */}
          <line x1="32" y1="3.4" x2="32" y2="14.2" stroke={strokeMain} strokeWidth="2.5" />
          <line x1="26.8" y1="7.8" x2="37.2" y2="7.8" stroke={strokeMain} strokeWidth="2.5" />
          <circle cx="32" cy="13.8" r="2.3" fill={`url(#${baseGrad})`} />
          {/* Specular & Ring Inlays */}
          <line x1="27.2" y1="32" x2="25.6" y2="46.6" stroke={`url(#${specGrad})`} strokeWidth="1.8" />
          <line x1="23" y1="44.8" x2="41" y2="44.8" stroke={inlayStroke} strokeWidth="1.2" />
        </g>
      )}
    </svg>
  );
};
