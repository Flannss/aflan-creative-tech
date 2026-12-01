import React, { useId } from 'react';
import type { PieceColor, PieceType } from '@/lib/games/chessEngine';

interface ChessPieceSvgProps {
  type: PieceType;
  color: PieceColor;
  className?: string;
}

/**
 * Bespoke Geometric-Editorial Architectural SVG Chess Pieces:
 * - Light side (`'w'`): Satin Ivory -> Champagne cream body with espresso chamfered bevels.
 * - Dark side (`'b'`): Deep Burgundy Maroon -> Smoked Espresso body with champagne contour filigree.
 */
export const ChessPieceSvg: React.FC<ChessPieceSvgProps> = ({
  type,
  color,
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `chess-${color}-${type}-${uid}`;
  const isWhite = color === 'w';

  const strokeMain = isWhite ? '#2A1D17' : '#DFC8A6';
  const strokeAccent = isWhite ? '#8E6B4B' : '#B98D61';
  const stopA = isWhite ? '#FCF8F1' : '#962834';
  const stopB = isWhite ? '#E6D2B5' : '#641720';
  const stopC = isWhite ? '#C9A87C' : '#281515';

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="10" y1="6" x2="38" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={stopA} />
          <stop offset="56%" stopColor={stopB} />
          <stop offset="100%" stopColor={stopC} />
        </linearGradient>
      </defs>

      {type === 'p' && (
        <g>
          <path
            d="M14 40H34L32.2 35.2H15.8L14 40Z"
            fill={`url(#${gradId})`}
            stroke={strokeMain}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M17.5 35.2L20.5 23H27.5L30.5 35.2H17.5Z"
            fill={`url(#${gradId})`}
            stroke={strokeMain}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <line x1="24" y1="25.5" x2="24" y2="33" stroke={strokeAccent} strokeWidth="1.3" />
          <circle
            cx="24"
            cy="15.5"
            r="5.6"
            fill={`url(#${gradId})`}
            stroke={strokeMain}
            strokeWidth="1.7"
          />
          <path
            d="M21 15.5L24 12.5L27 15.5L24 18.5Z"
            stroke={strokeAccent}
            strokeWidth="1.15"
            fill="none"
          />
        </g>
      )}

      {type === 'r' && (
        <g>
          <path
            d="M12.5 40.5H35.5L33.5 35.2H14.5L12.5 40.5Z"
            fill={`url(#${gradId})`}
            stroke={strokeMain}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M16 35.2V18.5H32V35.2H16Z"
            fill={`url(#${gradId})`}
            stroke={strokeMain}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M13.5 18.5V10.5H18V14H21.5V10.5H26.5V14H30V10.5H34.5V18.5H13.5Z"
            fill={`url(#${gradId})`}
            stroke={strokeMain}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <rect x="20.5" y="23.5" width="7" height="7" stroke={strokeAccent} strokeWidth="1.25" />
          <line x1="17" y1="32" x2="31" y2="32" stroke={strokeAccent} strokeWidth="1.15" />
        </g>
      )}

      {type === 'n' && (
        <g>
          <path
            d="M12.5 40.5H35.5L33.5 35.2H14.5L12.5 40.5Z"
            fill={`url(#${gradId})`}
            stroke={strokeMain}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M16 35.2C16.8 29.2 19.6 26.8 22.8 24.4L16.2 23.6L14 19.2L19.4 13.8L20.8 9L26 11.4L29.6 9.6L32.8 14.4C35 18.2 34.4 27.6 31.8 35.2H16Z"
            fill={`url(#${gradId})`}
            stroke={strokeMain}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M25.5 16C28.5 19.5 29.5 25.5 28 32"
            stroke={strokeAccent}
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <circle cx="21" cy="15.8" r="1.3" fill={strokeAccent} />
        </g>
      )}

      {type === 'b' && (
        <g>
          <path
            d="M13 40.5H35L33 35.2H15L13 40.5Z"
            fill={`url(#${gradId})`}
            stroke={strokeMain}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M16.5 35.2C17.2 28 19 24.2 19 20.5C19 15.8 21.4 12.6 24 10.6C26.6 12.6 29 15.8 29 20.5C29 24.2 30.8 28 31.5 35.2H16.5Z"
            fill={`url(#${gradId})`}
            stroke={strokeMain}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle
            cx="24"
            cy="8"
            r="2.4"
            fill={`url(#${gradId})`}
            stroke={strokeMain}
            strokeWidth="1.5"
          />
          <path d="M21 20L27 15.5" stroke={strokeAccent} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="19" y1="30" x2="29" y2="30" stroke={strokeAccent} strokeWidth="1.2" />
        </g>
      )}

      {type === 'q' && (
        <g>
          <path
            d="M12.5 40.5H35.5L33.5 35.2H14.5L12.5 40.5Z"
            fill={`url(#${gradId})`}
            stroke={strokeMain}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M15.5 35.2L11.5 16.5L18.2 22L24 12.2L29.8 22L36.5 16.5L32.5 35.2H15.5Z"
            fill={`url(#${gradId})`}
            stroke={strokeMain}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="11.2" cy="14" r="1.9" fill={stopA} stroke={strokeMain} strokeWidth="1.35" />
          <circle cx="24" cy="9.5" r="2.2" fill={stopA} stroke={strokeMain} strokeWidth="1.35" />
          <circle cx="36.8" cy="14" r="1.9" fill={stopA} stroke={strokeMain} strokeWidth="1.35" />
          <path
            d="M17.5 30.8H30.5"
            stroke={strokeAccent}
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M21.5 26.2L24 22.8L26.5 26.2L24 29.2Z"
            stroke={strokeAccent}
            strokeWidth="1.15"
          />
        </g>
      )}

      {type === 'k' && (
        <g>
          <path
            d="M12 40.5H36L34 35.2H14L12 40.5Z"
            fill={`url(#${gradId})`}
            stroke={strokeMain}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M15 35.2L13.5 21C13.5 17.5 17 15.2 20.5 17.2L24 19.2L27.5 17.2C31 15.2 34.5 17.5 34.5 21L33 35.2H15Z"
            fill={`url(#${gradId})`}
            stroke={strokeMain}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M24 6.5V15.5M20 10.5H28"
            stroke={strokeMain}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M24 7V15M20.5 10.5H27.5"
            stroke={strokeAccent}
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <rect x="18" y="29.8" width="12" height="2.4" rx="1" stroke={strokeAccent} strokeWidth="1.1" />
        </g>
      )}
    </svg>
  );
};
