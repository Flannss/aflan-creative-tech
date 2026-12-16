import React, { useId } from 'react';
import type { PieceColor, PieceType } from '@/lib/games/chessEngine';

interface ChessPieceSvgProps {
  type: PieceType;
  color: PieceColor;
  className?: string;
}

/**
 * Museum-Grade Sculpted Atelier SVG Chess Pieces:
 * - Champagne Ivory (`'w'`): Multi-stop porcelain ivory -> warm champagne -> antique gold
 *   with crisp espresso contour, beveled plinths, and dual studio rim highlights.
 * - Royal Burgundy (`'b'`): Multi-stop ruby burgundy -> deep claret -> obsidian bronze
 *   with luminous champagne-gold filigree and warm crown edge highlights.
 */
export const ChessPieceSvg: React.FC<ChessPieceSvgProps> = ({
  type,
  color,
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/:/g, '');
  const bodyGradId = `ac-body-${color}-${type}-${uid}`;
  const baseGradId = `ac-base-${color}-${type}-${uid}`;
  const sheenGradId = `ac-sheen-${color}-${type}-${uid}`;
  const crownGradId = `ac-crown-${color}-${type}-${uid}`;

  const isWhite = color === 'w';

  const strokeOuter = isWhite ? '#241711' : '#EAD5B3';
  const strokeFine = isWhite ? '#6E4E33' : '#DFC8A6';
  const accentJewel = isWhite ? '#9B7046' : '#F3DFBE';

  const stopTop = isWhite ? '#FFFDF9' : '#BD3847';
  const stopMid = isWhite ? '#EAD5B4' : '#7B1D28';
  const stopLow = isWhite ? '#B38554' : '#310B10';

  const baseTop = isWhite ? '#E5CCA4' : '#781D28';
  const baseMid = isWhite ? '#C59969' : '#4E1118';
  const baseLow = isWhite ? '#8E643B' : '#24070B';

  const crownTop = isWhite ? '#FFFDF8' : '#D64858';
  const crownLow = isWhite ? '#D6B688' : '#5E151E';

  const sheenStart = isWhite ? 'rgba(255, 253, 248, 0.90)' : 'rgba(246, 228, 198, 0.44)';
  const sheenEnd = isWhite ? 'rgba(255, 253, 248, 0.0)' : 'rgba(246, 228, 198, 0.0)';

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bodyGradId} x1="11" y1="6" x2="38" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={stopTop} />
          <stop offset="48%" stopColor={stopMid} />
          <stop offset="100%" stopColor={stopLow} />
        </linearGradient>
        <linearGradient id={baseGradId} x1="10" y1="33" x2="38" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={baseTop} />
          <stop offset="52%" stopColor={baseMid} />
          <stop offset="100%" stopColor={baseLow} />
        </linearGradient>
        <linearGradient id={crownGradId} x1="14" y1="4" x2="34" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={crownTop} />
          <stop offset="100%" stopColor={crownLow} />
        </linearGradient>
        <linearGradient id={sheenGradId} x1="13" y1="8" x2="26" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={sheenStart} />
          <stop offset="100%" stopColor={sheenEnd} />
        </linearGradient>
      </defs>

      {/* Grounded Sculptural Contact Shadow */}
      <ellipse cx="24" cy="43.6" rx="14.2" ry="2.4" fill="rgba(10, 6, 4, 0.48)" />
      <ellipse cx="24" cy="43.2" rx="10.8" ry="1.3" fill="rgba(10, 6, 4, 0.34)" />

      {/* PAWN — Tall Sculpted Chalice Pedestal + Fluted Collar + Crowned Pearl Finial */}
      {type === 'p' && (
        <g>
          <path
            d="M11.6 42.2H36.4L34.6 37.6H13.4L11.6 42.2Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M14.2 37.6L15.6 34.6H32.4L33.8 37.6H14.2Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Sculpted Fluted Stem */}
          <path
            d="M16.8 34.6C18.8 30.2 19.9 25.8 20.2 21.4H27.8C28.1 25.8 29.2 30.2 31.2 34.6H16.8Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M18.6 33.4C20.1 29.6 21 25.9 21.3 22.3H23.6C23.1 26.2 22.1 29.8 20.9 33.4H18.6Z"
            fill={`url(#${sheenGradId})`}
          />
          {/* Beveled Neck Collar */}
          <path
            d="M17.4 21.4C17.4 19.9 18.6 18.8 20.1 18.8H27.9C29.4 18.8 30.6 19.9 30.6 21.4H17.4Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Crowned Head Orb */}
          <circle
            cx="24"
            cy="13.2"
            r="5.8"
            fill={`url(#${crownGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
          />
          <path
            d="M19.8 12.6C20.4 9.8 22.5 8.5 24.9 8.6C23.1 9.6 21.9 11.4 21.5 14C20.5 13.7 19.9 13.2 19.8 12.6Z"
            fill={`url(#${sheenGradId})`}
          />
          {/* Top Finial Bead & Engraved Crest */}
          <circle cx="24" cy="6.4" r="1.45" fill={accentJewel} stroke={strokeOuter} strokeWidth="0.9" />
          <line x1="20.4" y1="31.8" x2="27.6" y2="31.8" stroke={strokeFine} strokeWidth="1" strokeLinecap="round" />
          <path
            d="M22.2 13.2L24 11.4L25.8 13.2L24 15Z"
            fill={accentJewel}
            fillOpacity="0.45"
            stroke={strokeFine}
            strokeWidth="0.9"
          />
        </g>
      )}

      {/* ROOK — Architectural Watchtower Bastion */}
      {type === 'r' && (
        <g>
          <path
            d="M11 42.2H37L35 37.4H13L11 42.2Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <rect
            x="13.8"
            y="34.2"
            width="20.4"
            height="3.2"
            rx="1.1"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.2"
          />
          <path
            d="M15.6 34.2L17 18.2H31L32.4 34.2H15.6Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M17.2 33L18.2 19.2H22.2L21.4 33H17.2Z" fill={`url(#${sheenGradId})`} />
          {/* Crenellated Crown */}
          <path
            d="M12.6 18.2V8.6H17.8V12.4H21.4V8.6H26.6V12.4H30.2V8.6H35.4V18.2H12.6Z"
            fill={`url(#${crownGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          {/* Cornice & Fluting */}
          <line x1="15.2" y1="20.8" x2="32.8" y2="20.8" stroke={strokeFine} strokeWidth="1.2" />
          <line x1="20.2" y1="23.4" x2="20.2" y2="31.4" stroke={strokeFine} strokeWidth="1.1" strokeLinecap="round" />
          <line x1="24" y1="22.8" x2="24" y2="31.4" stroke={strokeFine} strokeWidth="1.1" strokeLinecap="round" />
          <line x1="27.8" y1="23.4" x2="27.8" y2="31.4" stroke={strokeFine} strokeWidth="1.1" strokeLinecap="round" />
        </g>
      )}

      {/* KNIGHT — Sculpted Crested Warhorse Bust */}
      {type === 'n' && (
        <g>
          <path
            d="M11 42.2H37L35 37.4H13L11 42.2Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <rect
            x="13.8"
            y="34.2"
            width="20.4"
            height="3.2"
            rx="1.1"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.2"
          />
          {/* Noble Horse Head & Arched Neck */}
          <path
            d="M15 34.2C15.5 28.4 18.4 25.4 22.1 22.8L14.8 22.2L12.1 17.8L17.8 11.8L19.8 6.4L25.4 9.8L29.6 7.4L33.8 13.2C36.8 18 35.9 27.6 33.2 34.2H15Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          {/* Cheek & Forehead Highlight */}
          <path
            d="M14 17.8L19 12.7L20.8 8.6L24.2 10.4C22 13.8 20.1 17.4 19.6 21.1L15.6 20.6L14 17.8Z"
            fill={`url(#${sheenGradId})`}
          />
          {/* Carved Mane & Bridle */}
          <path
            d="M28.4 11.4C31.8 16.2 32.6 24.2 30.6 31.8"
            stroke={strokeFine}
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M25.8 14.6C28.4 18.8 29 24.8 27.5 31.8"
            stroke={strokeFine}
            strokeWidth="1.05"
            strokeLinecap="round"
          />
          <path d="M14.2 19.2L19.6 18.6" stroke={strokeFine} strokeWidth="1" strokeLinecap="round" />
          <circle cx="20.4" cy="14.2" r="1.45" fill={accentJewel} stroke={strokeOuter} strokeWidth="0.75" />
        </g>
      )}

      {/* BISHOP — Sculpted Mitre & Ribbon Finial */}
      {type === 'b' && (
        <g>
          <path
            d="M11.4 42.2H36.6L34.6 37.4H13.4L11.4 42.2Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <rect
            x="14.2"
            y="34.2"
            width="19.6"
            height="3.2"
            rx="1.1"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.2"
          />
          <path
            d="M15.6 34.2C16.8 27.2 18.2 23.4 18.2 19.2C18.2 14 21 10.4 24 8.6C27 10.4 29.8 14 29.8 19.2C29.8 23.4 31.2 27.2 32.4 34.2H15.6Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M17.8 33.1C18.9 26.8 19.6 23 19.6 19.2C19.6 15.2 21.4 12 23.6 10.4C22.4 14.5 21.9 23.8 20.8 33.1H17.8Z"
            fill={`url(#${sheenGradId})`}
          />
          <circle
            cx="24"
            cy="6.1"
            r="2.45"
            fill={`url(#${crownGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.25"
          />
          <path d="M20.8 18.6L27.2 13.4" stroke={strokeFine} strokeWidth="1.55" strokeLinecap="round" />
          <line x1="17.8" y1="30.2" x2="30.2" y2="30.2" stroke={strokeFine} strokeWidth="1.15" />
          <line x1="18.8" y1="26.8" x2="29.2" y2="26.8" stroke={strokeFine} strokeWidth="1" />
        </g>
      )}

      {/* QUEEN — Five-Spire Imperial Diadem & Faceted Crest */}
      {type === 'q' && (
        <g>
          <path
            d="M10.8 42.2H37.2L35 37.4H13L10.8 42.2Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <rect
            x="13.8"
            y="34.2"
            width="20.4"
            height="3.2"
            rx="1.1"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.2"
          />
          <path
            d="M14.6 34.2L9.6 14.6L16.8 20.8L20.4 11L24 18.6L27.6 11L31.2 20.8L38.4 14.6L33.4 34.2H14.6Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M16 33L11.8 17.2L17.6 22.2L20.5 13.8L23 19.8L21.4 33H16Z"
            fill={`url(#${sheenGradId})`}
          />
          {/* Pearl Tip Orbs */}
          <circle cx="9.4" cy="12.6" r="1.95" fill={`url(#${crownGradId})`} stroke={strokeOuter} strokeWidth="1.2" />
          <circle cx="20.2" cy="9" r="2.05" fill={`url(#${crownGradId})`} stroke={strokeOuter} strokeWidth="1.2" />
          <circle cx="27.8" cy="9" r="2.05" fill={`url(#${crownGradId})`} stroke={strokeOuter} strokeWidth="1.2" />
          <circle cx="38.6" cy="12.6" r="1.95" fill={`url(#${crownGradId})`} stroke={strokeOuter} strokeWidth="1.2" />
          <circle cx="24" cy="6.4" r="2.05" fill={accentJewel} stroke={strokeOuter} strokeWidth="1.15" />
          {/* Diadem Band & Diamond Medallion */}
          <line x1="15.8" y1="30.8" x2="32.2" y2="30.8" stroke={strokeFine} strokeWidth="1.25" />
          <path
            d="M21.6 25.6L24 22.2L26.4 25.6L24 28.8Z"
            fill={accentJewel}
            stroke={strokeFine}
            strokeWidth="0.95"
          />
        </g>
      )}

      {/* KING — Sovereign Crown Mantle & Beveled Imperial Cross */}
      {type === 'k' && (
        <g>
          <path
            d="M10.6 42.2H37.4L35.2 37.4H12.8L10.6 42.2Z"
            fill={`url(#${baseGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <rect
            x="13.6"
            y="34.2"
            width="20.8"
            height="3.2"
            rx="1.1"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.2"
          />
          <path
            d="M14.4 34.2L12.2 19.2C12.2 15.2 16.4 13.2 20.4 15.4L24 17.8L27.6 15.4C31.6 13.2 35.8 15.2 35.8 19.2L33.6 34.2H14.4Z"
            fill={`url(#${bodyGradId})`}
            stroke={strokeOuter}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M16 33L14.1 19.6C14.2 16.9 17.2 15.6 20 17.2L23 19.2L21.7 33H16Z"
            fill={`url(#${sheenGradId})`}
          />
          {/* Sovereign Cross Finial */}
          <path
            d="M24 4.8V15.6M19.4 9.2H28.6"
            stroke={strokeOuter}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M24 5.4V15M20 9.2H28"
            stroke={isWhite ? '#FFFDF8' : '#C93F4F'}
            strokeWidth="1.55"
            strokeLinecap="round"
          />
          {/* Imperial Collar & Rib */}
          <line x1="24" y1="19.2" x2="24" y2="29" stroke={strokeFine} strokeWidth="1.2" />
          <rect
            x="16.8"
            y="29.6"
            width="14.4"
            height="2.5"
            rx="1"
            fill={`url(#${baseGradId})`}
            stroke={strokeFine}
            strokeWidth="1"
          />
        </g>
      )}
    </svg>
  );
};
