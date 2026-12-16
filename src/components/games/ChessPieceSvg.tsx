import React, { useId } from 'react';
import type { PieceColor, PieceType } from '@/lib/games/chessEngine';

interface ChessPieceSvgProps {
  type: PieceType;
  color: PieceColor;
  className?: string;
}

/**
 * Bespoke Architectural Collector Chess Pieces (AMDZ Signature Edition):
 * - Faceted geometric silhouettes with tapered octagonal pedestals, sharp specular
 *   inlays, and diamond-crest accents echoing the AMDZ monogram identity.
 * - Light side (`'w'`): Champagne Ivory × Warm Gold with Espresso architectural contour.
 * - Dark side (`'b'`): Deep Burgundy Maroon × Smoked Bronze with Champagne Gold filigree.
 */
export const ChessPieceSvg: React.FC<ChessPieceSvgProps> = ({
  type,
  color,
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/:/g, '');
  const bodyGradId = `amdz-b-${color}-${type}-${uid}`;
  const facetGradId = `amdz-f-${color}-${type}-${uid}`;
  const baseGradId = `amdz-p-${color}-${type}-${uid}`;
  const sheenGradId = `amdz-s-${color}-${type}-${uid}`;

  const isWhite = color === 'w';

  const strokeOuter = isWhite ? '#231610' : '#EAD4B0';
  const strokeInlay = isWhite ? '#7A5636' : '#DFC8A6';
  const diamondFill = isWhite ? '#9A6F44' : '#F3DFBF';

  const bodyTop = isWhite ? '#FFFDF9' : '#C13848';
  const bodyMid = isWhite ? '#EBD6B6' : '#781B26';
  const bodyLow = isWhite ? '#B48653' : '#2C0A0F';

  const facetTop = isWhite ? '#F7EBD6' : '#9B2735';
  const facetLow = isWhite ? '#C99E6B' : '#430E15';

  const baseTop = isWhite ? '#E4CAA2' : '#731A24';
  const baseLow = isWhite ? '#8A613A' : '#22060A';

  const sheenTop = isWhite ? 'rgba(255, 253, 248, 0.92)' : 'rgba(248, 232, 204, 0.45)';
  const sheenLow = isWhite ? 'rgba(255, 253, 248, 0)' : 'rgba(248, 232, 204, 0)';

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bodyGradId} x1="12" y1="5" x2="36" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={bodyTop} />
          <stop offset="50%" stopColor={bodyMid} />
          <stop offset="100%" stopColor={bodyLow} />
        </linearGradient>
        <linearGradient id={facetGradId} x1="24" y1="8" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={facetTop} />
          <stop offset="100%" stopColor={facetLow} />
        </linearGradient>
        <linearGradient id={baseGradId} x1="10" y1="35" x2="38" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={baseTop} />
          <stop offset="100%" stopColor={baseLow} />
        </linearGradient>
        <linearGradient id={sheenGradId} x1="14" y1="8" x2="25" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={sheenTop} />
          <stop offset="100%" stopColor={sheenLow} />
        </linearGradient>
      </defs>

      {/* Architectural Contact Shadow */}
      <ellipse cx="24" cy="43.8" rx="14.5" ry="2.2" fill="rgba(9, 5, 4, 0.5)" />

      {/* PAWN — Faceted Obelisk Stem + Geometric Diamond Crest Finial */}
      {type === 'p' && (
        <g>
          <path
            d="M11.8 42.4L13.8 38H34.2L36.2 42.4H11.8Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M14.8 38L16.4 35.2H31.6L33.2 38H14.8Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Faceted Tapered Tower Body */}
          <path
            d="M17.2 35.2L20.4 20.6H27.6L30.8 35.2H17.2Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M24 20.6H27.6L30.8 35.2H24V20.6Z" fill={`url(#${facetGradId})`} opacity="0.55" />
          <path d="M18.6 34.2L21.2 21.6H23.5L22 34.2H18.6Z" fill={`url(#${sheenGradId})`} />
          {/* Sharp Collar Bevel */}
          <path
            d="M17.4 20.6L19.4 18.2H28.6L30.6 20.6H17.4Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Octagonal Faceted Head */}
          <path
            d="M24 6.6L30 11.4L28.2 18.2H19.8L18 11.4L24 6.6Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M24 6.6L18 11.4L19.8 18.2H24V6.6Z" fill={`url(#${sheenGradId})`} opacity="0.65" />
          {/* AMDZ Diamond Crest Inlay */}
          <path
            d="M24 10L26.4 12.8L24 15.6L21.6 12.8Z"
            fill={diamondFill}
            stroke={strokeOuter}
            strokeWidth="0.9"
          />
          <line x1="24" y1="22.8" x2="24" y2="33" stroke={strokeInlay} strokeWidth="1" />
        </g>
      )}

      {/* ROOK — Monolithic Chamfered Citadel Keep */}
      {type === 'r' && (
        <g>
          <path
            d="M10.8 42.4L13 37.8H35L37.2 42.4H10.8Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M14 37.8L15.4 34.8H32.6L34 37.8H14Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M16 34.8L17.4 17.6H30.6L32 34.8H16Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M24 17.6H30.6L32 34.8H24V17.6Z" fill={`url(#${facetGradId})`} opacity="0.52" />
          <path d="M17.4 33.8L18.5 18.8H22.2L21.4 33.8H17.4Z" fill={`url(#${sheenGradId})`} />
          {/* Geometric Slotted Parapet */}
          <path
            d="M12.4 17.6V8.2H17.8V12.2H21.2V8.2H26.8V12.2H30.2V8.2H35.6V17.6L32.8 19.6H15.2L12.4 17.6Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M24 22.2L26.2 25.4L24 28.6L21.8 25.4Z" fill={diamondFill} stroke={strokeInlay} strokeWidth="0.95" />
          <line x1="19.6" y1="22.4" x2="19.6" y2="32.2" stroke={strokeInlay} strokeWidth="1" />
          <line x1="28.4" y1="22.4" x2="28.4" y2="32.2" stroke={strokeInlay} strokeWidth="1" />
        </g>
      )}

      {/* KNIGHT — Angular Sculpted Architectural Charger */}
      {type === 'n' && (
        <g>
          <path
            d="M10.8 42.4L13 37.8H35L37.2 42.4H10.8Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M14 37.8L15.4 34.8H32.6L34 37.8H14Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Sharp Faceted Horse Silhouette */}
          <path
            d="M15 34.8L16.4 26.8L22.2 22.6L14.4 22L11.4 17.6L18.2 11.2L20.4 5.8L25.6 9.6L30.2 6.8L34.4 13.4L35.4 24.4L33 34.8H15Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          {/* Side Armor Facet */}
          <path
            d="M25.6 9.6L30.2 6.8L34.4 13.4L35.4 24.4L33 34.8H25.8L28.4 22.8L25.6 9.6Z"
            fill={`url(#${facetGradId})`}
            opacity="0.58"
          />
          <path
            d="M13.2 17.6L19.2 12L21 8L24.2 10.2L19.8 20.6L15.4 20.2L13.2 17.6Z"
            fill={`url(#${sheenGradId})`}
          />
          {/* Geometric Mane Chevrons & Diamond Eye */}
          <path d="M29.2 11.2L32.2 16.4L30.8 24.6L28.6 32.4" stroke={strokeInlay} strokeWidth="1.3" strokeLinecap="round" />
          <path d="M13.8 19.2L20.2 18.4" stroke={strokeInlay} strokeWidth="1" strokeLinecap="round" />
          <path d="M20.2 12.6L22 14.2L20.2 15.8L18.4 14.2Z" fill={diamondFill} stroke={strokeOuter} strokeWidth="0.8" />
        </g>
      )}

      {/* BISHOP — Spire Mitre with Diagonal Architectural Slit */}
      {type === 'b' && (
        <g>
          <path
            d="M11.2 42.4L13.4 37.8H34.6L36.8 42.4H11.2Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M14.4 37.8L15.8 34.8H32.2L33.6 37.8H14.4Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Faceted Mitre Spire */}
          <path
            d="M16 34.8L18.2 22.4L17.6 15.8L24 8.2L30.4 15.8L29.8 22.4L32 34.8H16Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M24 8.2L30.4 15.8L29.8 22.4L32 34.8H24V8.2Z" fill={`url(#${facetGradId})`} opacity="0.54" />
          <path d="M17.8 33.6L19.4 22.4L19 16.4L23.5 10.6L21.5 33.6H17.8Z" fill={`url(#${sheenGradId})`} />
          {/* Top Diamond Finial */}
          <path
            d="M24 3.8L26.6 6.4L24 9L21.4 6.4Z"
            fill={diamondFill}
            stroke={strokeOuter}
            strokeWidth="1.1"
          />
          {/* Diagonal Cut & Collar Band */}
          <path d="M20.2 18.6L27.8 12.8" stroke={strokeInlay} strokeWidth="1.65" strokeLinecap="round" />
          <line x1="18" y1="29.4" x2="30" y2="29.4" stroke={strokeInlay} strokeWidth="1.15" />
          <line x1="18.8" y1="25.6" x2="29.2" y2="25.6" stroke={strokeInlay} strokeWidth="1" />
        </g>
      )}

      {/* QUEEN — Five-Peak Geometric Atelier Crown */}
      {type === 'q' && (
        <g>
          <path
            d="M10.4 42.4L12.8 37.8H35.2L37.6 42.4H10.4Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M13.6 37.8L15 34.8H33L34.4 37.8H13.6Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Sharp Architectural Crown Spires */}
          <path
            d="M14.8 34.8L9.6 13.8L17 20.6L20.4 9.6L24 18.4L27.6 9.6L31 20.6L38.4 13.8L33.2 34.8H14.8Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M24 18.4L27.6 9.6L31 20.6L38.4 13.8L33.2 34.8H24V18.4Z"
            fill={`url(#${facetGradId})`}
            opacity="0.52"
          />
          <path
            d="M16.2 33.4L11.8 16.6L17.8 22.2L20.5 12.6L23 19.6L21.6 33.4H16.2Z"
            fill={`url(#${sheenGradId})`}
          />
          {/* Diamond Crown Finials */}
          <path d="M9.4 10.6L11 12.2L9.4 13.8L7.8 12.2Z" fill={diamondFill} stroke={strokeOuter} strokeWidth="0.95" />
          <path d="M20.2 6.4L22 8.2L20.2 10L18.4 8.2Z" fill={diamondFill} stroke={strokeOuter} strokeWidth="0.95" />
          <path d="M27.8 6.4L29.6 8.2L27.8 10L26 8.2Z" fill={diamondFill} stroke={strokeOuter} strokeWidth="0.95" />
          <path d="M38.6 10.6L40.2 12.2L38.6 13.8L37 12.2Z" fill={diamondFill} stroke={strokeOuter} strokeWidth="0.95" />
          <path d="M24 4.2L26 6.4L24 8.6L22 6.4Z" fill={diamondFill} stroke={strokeOuter} strokeWidth="1" />
          {/* Imperial Waist Crest */}
          <line x1="15.8" y1="30.6" x2="32.2" y2="30.6" stroke={strokeInlay} strokeWidth="1.2" />
          <path d="M24 21.8L26.8 25.4L24 29L21.2 25.4Z" fill={diamondFill} stroke={strokeInlay} strokeWidth="0.95" />
        </g>
      )}

      {/* KING — Sovereign Architectural Monolith + Beveled Cross */}
      {type === 'k' && (
        <g>
          <path
            d="M10.2 42.4L12.6 37.8H35.4L37.8 42.4H10.2Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M13.4 37.8L14.8 34.8H33.2L34.6 37.8H13.4Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Architectural Mantle Shoulders */}
          <path
            d="M14.6 34.8L11.8 18.2L17.4 14.2L24 17.6L30.6 14.2L36.2 18.2L33.4 34.8H14.6Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M24 17.6L30.6 14.2L36.2 18.2L33.4 34.8H24V17.6Z"
            fill={`url(#${facetGradId})`}
            opacity="0.54"
          />
          <path
            d="M16 33.4L13.6 19.2L18 16L23 18.8L21.8 33.4H16Z"
            fill={`url(#${sheenGradId})`}
          />
          {/* Beveled Architectural Cross Finial */}
          <path
            d="M24 4.2V15.8M19 8.8H29"
            stroke={strokeOuter}
            strokeWidth="3.6"
            strokeLinecap="square"
          />
          <path
            d="M24 4.8V15.2M19.6 8.8H28.4"
            stroke={isWhite ? '#FFFDF8' : '#D04252'}
            strokeWidth="1.5"
            strokeLinecap="square"
          />
          {/* Center Diamond Crest & Sovereign Collar */}
          <path d="M24 20.6L26.6 24.4L24 28.2L21.4 24.4Z" fill={diamondFill} stroke={strokeInlay} strokeWidth="0.95" />
          <rect
            x="16.4"
            y="29.8"
            width="15.2"
            height="2.5"
            rx="0.8"
            fill={`url(#${baseGradId})`}
            stroke={strokeInlay}
            strokeWidth="1"
          />
        </g>
      )}
    </svg>
  );
};
