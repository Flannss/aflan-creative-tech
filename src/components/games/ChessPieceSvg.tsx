import React, { useId } from 'react';
import type { PieceColor, PieceType } from '@/lib/games/chessEngine';

interface ChessPieceSvgProps {
  type: PieceType;
  color: PieceColor;
  className?: string;
}

/**
 * Sculpted Volumetric Architectural SVG Chess Pieces:
 * - Light side (`'w'`): Champagne Ivory (#FAF5EC -> #DFC8A6 -> #B98D61) with dark Espresso contour & engravings.
 * - Dark side (`'b'`): Deep Burgundy Maroon (#9E2A37 -> #6B1923 -> #3D0D13) with Champagne Gold (#DFC8A6) rim & filigree.
 */
export const ChessPieceSvg: React.FC<ChessPieceSvgProps> = ({
  type,
  color,
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/:/g, '');
  const bodyGradId = `chess-body-${color}-${type}-${uid}`;
  const baseGradId = `chess-base-${color}-${type}-${uid}`;
  const sheenGradId = `chess-sheen-${color}-${type}-${uid}`;

  const isWhite = color === 'w';

  const strokeOuter = isWhite ? '#2A1C15' : '#DFC8A6';
  const strokeDetail = isWhite ? '#5E432C' : '#DFC8A6';
  const accentFill = isWhite ? '#8E6B4B' : '#B98D61';

  const stopTop = isWhite ? '#FAF5EC' : '#9E2A37';
  const stopMid = isWhite ? '#DFC8A6' : '#6B1923';
  const stopLow = isWhite ? '#B98D61' : '#3D0D13';

  const baseStopTop = isWhite ? '#DFC8A6' : '#6B1923';
  const baseStopLow = isWhite ? '#9B7349' : '#2B090D';

  const sheenStart = isWhite ? 'rgba(255, 252, 245, 0.84)' : 'rgba(223, 200, 166, 0.36)';
  const sheenEnd = isWhite ? 'rgba(255, 252, 245, 0.0)' : 'rgba(223, 200, 166, 0.0)';

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bodyGradId} x1="12" y1="6" x2="36" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={stopTop} />
          <stop offset="54%" stopColor={stopMid} />
          <stop offset="100%" stopColor={stopLow} />
        </linearGradient>
        <linearGradient id={baseGradId} x1="12" y1="34" x2="36" y2="43" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={baseStopTop} />
          <stop offset="100%" stopColor={baseStopLow} />
        </linearGradient>
        <linearGradient id={sheenGradId} x1="13" y1="10" x2="27" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={sheenStart} />
          <stop offset="100%" stopColor={sheenEnd} />
        </linearGradient>
      </defs>

      {/* Grounded contact shadow */}
      <ellipse cx="24" cy="42.6" rx="12.8" ry="2.3" fill="rgba(12, 7, 5, 0.42)" />

      {type === 'p' && (
        <g>
          {/* Tiered Plinth Base */}
          <path
            d="M13 41.2H35L33.4 36.2H14.6L13 41.2Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <rect
            x="15.8"
            y="33.5"
            width="16.4"
            height="3"
            rx="1.2"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.25"
          />
          {/* Sculpted Waist */}
          <path
            d="M17.8 33.5C19.6 29.2 20.6 25.4 20.8 21.6H27.2C27.4 25.4 28.4 29.2 30.2 33.5H17.8Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          {/* Specular Facet */}
          <path
            d="M19.3 32.4C20.8 28.8 21.5 25.5 21.8 22.4H24C23.5 26 22.6 29.5 21.5 32.4H19.3Z"
            fill={`url(#${sheenGradId})`}
          />
          {/* Collar Ring */}
          <rect
            x="18.6"
            y="19.6"
            width="10.8"
            height="2.4"
            rx="1.1"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.15"
          />
          {/* Head Sphere */}
          <circle
            cx="24"
            cy="14.2"
            r="5.6"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.45"
          />
          <path
            d="M20.4 13.8C20.8 11.4 22.6 10.2 24.8 10.2C23.2 11.2 22.1 12.8 21.8 15.1C21.1 14.9 20.5 14.4 20.4 13.8Z"
            fill={`url(#${sheenGradId})`}
          />
          {/* Engraved Center Medallion */}
          <path
            d="M21.8 14.2L24 12L26.2 14.2L24 16.4Z"
            stroke={strokeDetail}
            strokeWidth="1.05"
            fill="none"
          />
        </g>
      )}

      {type === 'r' && (
        <g>
          {/* Tiered Plinth Base */}
          <path
            d="M11.8 41.2H36.2L34.2 36H13.8L11.8 41.2Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <rect
            x="14.5"
            y="33.2"
            width="19"
            height="3"
            rx="1"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.25"
          />
          {/* Fluted Keep Column */}
          <path
            d="M16.2 33.2L17.4 18.4H30.6L31.8 33.2H16.2Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          {/* Specular Facet */}
          <path d="M17.5 32L18.4 19.3H22.2L21.5 32H17.5Z" fill={`url(#${sheenGradId})`} />
          {/* Crenellated Battlement Crown */}
          <path
            d="M13.5 18.4V10H18.2V13.4H21.6V10H26.4V13.4H29.8V10H34.5V18.4H13.5Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          {/* Engraved Masonry Details */}
          <line x1="16.5" y1="20.6" x2="31.5" y2="20.6" stroke={strokeDetail} strokeWidth="1.15" />
          <line x1="20.6" y1="23.4" x2="20.6" y2="30.5" stroke={strokeDetail} strokeWidth="1.15" />
          <line x1="24" y1="23.4" x2="24" y2="30.5" stroke={strokeDetail} strokeWidth="1.15" />
          <line x1="27.4" y1="23.4" x2="27.4" y2="30.5" stroke={strokeDetail} strokeWidth="1.15" />
        </g>
      )}

      {type === 'n' && (
        <g>
          {/* Tiered Plinth Base */}
          <path
            d="M12 41.2H36L34 36H14L12 41.2Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <rect
            x="14.5"
            y="33.2"
            width="19"
            height="3"
            rx="1"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.25"
          />
          {/* Sculpted Charger Head & Crest */}
          <path
            d="M15.6 33.2C16.2 27.6 19 25 22.4 22.8L15.4 22L13.2 17.8L18.8 12.6L20.4 7.8L25.8 10.6L29.6 8.6L33.2 13.8C35.8 18 35 26.8 32.4 33.2H15.6Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          {/* Forehead / Cheek Specular */}
          <path
            d="M15 17.8L19.6 13.4L21.2 9.8L24.5 11.4C22.4 14.4 20.6 17.8 20 21.4L16.2 20.8L15 17.8Z"
            fill={`url(#${sheenGradId})`}
          />
          {/* Engraved Mane & Eye */}
          <path
            d="M27.8 12.2C30.8 16.5 31.6 23.6 29.8 30.8"
            stroke={strokeDetail}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M25.4 15.2C27.6 19 28.2 24.4 26.8 30.8"
            stroke={strokeDetail}
            strokeWidth="1.05"
            strokeLinecap="round"
          />
          <circle cx="20.8" cy="14.8" r="1.45" fill={accentFill} stroke={strokeOuter} strokeWidth="0.7" />
        </g>
      )}

      {type === 'b' && (
        <g>
          {/* Tiered Plinth Base */}
          <path
            d="M12.2 41.2H35.8L33.8 36H14.2L12.2 41.2Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <rect
            x="14.8"
            y="33.2"
            width="18.4"
            height="3"
            rx="1"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.25"
          />
          {/* Mitre Body */}
          <path
            d="M16.2 33.2C17.2 26.8 18.6 23.2 18.6 19.4C18.6 14.6 21.2 11.2 24 9.6C26.8 11.2 29.4 14.6 29.4 19.4C29.4 23.2 30.8 26.8 31.8 33.2H16.2Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          {/* Specular Facet */}
          <path
            d="M18.2 32.2C19.2 26.4 19.8 22.8 19.8 19.4C19.8 15.6 21.5 12.6 23.6 11.2C22.4 15 22 23.5 21 32.2H18.2Z"
            fill={`url(#${sheenGradId})`}
          />
          {/* Crown Finial Sphere */}
          <circle
            cx="24"
            cy="7.2"
            r="2.4"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
          />
          {/* Engraved Mitre Cleft & Waist Band */}
          <path d="M21 18.8L27 14" stroke={strokeDetail} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="18.2" y1="29.6" x2="29.8" y2="29.6" stroke={strokeDetail} strokeWidth="1.15" />
          <line x1="19.2" y1="26.4" x2="28.8" y2="26.4" stroke={strokeDetail} strokeWidth="1.0" />
        </g>
      )}

      {type === 'q' && (
        <g>
          {/* Tiered Plinth Base */}
          <path
            d="M11.8 41.2H36.2L34 36H14L11.8 41.2Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <rect
            x="14.5"
            y="33.2"
            width="19"
            height="3"
            rx="1"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.25"
          />
          {/* Crown Spires */}
          <path
            d="M15.2 33.2L10.6 15.4L17.4 21.2L20.8 12.2L24 19.2L27.2 12.2L30.6 21.2L37.4 15.4L32.8 33.2H15.2Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          {/* Specular Facet */}
          <path
            d="M16.4 32L12.6 17.6L18 22.4L20.8 14.8L23 20.4L21.5 32H16.4Z"
            fill={`url(#${sheenGradId})`}
          />
          {/* Crown Tip Orbs */}
          <circle cx="10.4" cy="13.4" r="1.85" fill={stopTop} stroke={strokeOuter} strokeWidth="1.25" />
          <circle cx="20.6" cy="10.2" r="1.95" fill={stopTop} stroke={strokeOuter} strokeWidth="1.25" />
          <circle cx="27.4" cy="10.2" r="1.95" fill={stopTop} stroke={strokeOuter} strokeWidth="1.25" />
          <circle cx="37.6" cy="13.4" r="1.85" fill={stopTop} stroke={strokeOuter} strokeWidth="1.25" />
          <circle cx="24" cy="7.6" r="1.8" fill={stopTop} stroke={strokeOuter} strokeWidth="1.2" />
          {/* Engraved Diadem Band & Jewel */}
          <line x1="16.4" y1="30.2" x2="31.6" y2="30.2" stroke={strokeDetail} strokeWidth="1.25" />
          <path
            d="M21.8 25.8L24 22.6L26.2 25.8L24 28.8Z"
            fill={accentFill}
            stroke={strokeDetail}
            strokeWidth="1"
          />
        </g>
      )}

      {type === 'k' && (
        <g>
          {/* Tiered Plinth Base */}
          <path
            d="M11.6 41.2H36.4L34.2 36H13.8L11.6 41.2Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <rect
            x="14.4"
            y="33.2"
            width="19.2"
            height="3"
            rx="1"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.25"
          />
          {/* Regal Mantle & Crown Shoulders */}
          <path
            d="M15 33.2L13 19.6C13 16 16.8 14 20.5 16L24 18.2L27.5 16C31.2 14 35 16 35 19.6L33 33.2H15Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          {/* Specular Facet */}
          <path
            d="M16.4 32L14.6 19.8C14.7 17.4 17.5 16.2 20.2 17.6L23 19.4L21.8 32H16.4Z"
            fill={`url(#${sheenGradId})`}
          />
          {/* Finial Cross */}
          <path
            d="M24 6V16M19.8 10.2H28.2"
            stroke={strokeOuter}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M24 6.6V15.4M20.4 10.2H27.6"
            stroke={isWhite ? '#FAF5EC' : '#9E2A37'}
            strokeWidth="1.45"
            strokeLinecap="round"
          />
          {/* Center Rib & Imperial Collar */}
          <line x1="24" y1="19.5" x2="24" y2="28.5" stroke={strokeDetail} strokeWidth="1.2" />
          <rect
            x="17.2"
            y="29.2"
            width="13.6"
            height="2.4"
            rx="1"
            fill={`url(#${baseGradId})`}
            stroke={strokeDetail}
            strokeWidth="1.05"
          />
        </g>
      )}
    </svg>
  );
};
