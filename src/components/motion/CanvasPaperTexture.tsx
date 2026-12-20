import React, { useMemo } from 'react';

export type PaperTextureMode = 'cotton-light' | 'cardstock-dark';

const TILE_SIZE = 256;
const DEFAULT_OPACITY: Record<PaperTextureMode, number> = {
  'cotton-light': 0.22,
  'cardstock-dark': 0.16,
};

const cachedTiles: Partial<Record<PaperTextureMode, string>> = {};

function createPrng(seedStart: number) {
  let seed = seedStart;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/**
 * Generates a single seamless, toroidal-wrapped 256x256 offscreen multi-scale paper tile
 * ONCE per mode and caches it in memory as a PNG dataURL (0 rAF loops, 0 SVG filter, 0 scroll CPU).
 *
 * Layers:
 * - Layer B (Base Pixel Tooth): Crisp mineral speckles & warm organic grain (+ bookcloth weave on dark).
 * - Layer A (Low-Frequency Pulp Clouding): Soft overlapping 18px-42px radial pulp depth.
 * - Layer C (Pressed Cotton Fibers): 28-34 delicate curved organic hairlines wrapped across edges.
 */
function getPaperTileDataUrl(mode: PaperTextureMode): string | null {
  if (typeof document === 'undefined') return null;
  if (cachedTiles[mode]) return cachedTiles[mode] ?? null;

  try {
    const canvas = document.createElement('canvas');
    canvas.width = TILE_SIZE;
    canvas.height = TILE_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const isLight = mode === 'cotton-light';
    const rand = createPrng(isLight ? 41927 : 67319);

    // -------------------------------------------------------------------------
    // LAYER B: High-Frequency Crisp Paper Tooth & Mineral Speckles
    // -------------------------------------------------------------------------
    const imageData = ctx.createImageData(TILE_SIZE, TILE_SIZE);
    const data = imageData.data;

    for (let y = 0; y < TILE_SIZE; y++) {
      for (let x = 0; x < TILE_SIZE; x++) {
        const idx = (y * TILE_SIZE + x) * 4;
        const n = rand();

        if (isLight) {
          // Warm umber (#4A3425) & muted sand (#C8B092) fine organic paper tooth
          if (n > 0.86) {
            // Crisp warm umber mineral speckle
            data[idx] = 74;
            data[idx + 1] = 52;
            data[idx + 2] = 37;
            data[idx + 3] = Math.floor(42 + rand() * 58);
          } else if (n > 0.52) {
            // Muted warm sand grain
            data[idx] = 178 + Math.floor(rand() * 26);
            data[idx + 1] = 152 + Math.floor(rand() * 24);
            data[idx + 2] = 122 + Math.floor(rand() * 24);
            data[idx + 3] = Math.floor(24 + rand() * 44);
          } else {
            // Subtle warm cotton tooth
            data[idx] = 148;
            data[idx + 1] = 120;
            data[idx + 2] = 92;
            data[idx + 3] = Math.floor(8 + rand() * 20);
          }
        } else {
          // Dark bookcloth / matte cardstock: balanced champagne tooth + deep espresso micro-pits
          const isWeaveRib = x % 4 === 0 || y % 4 === 0;
          if (n > 0.84) {
            // Crisp champagne micro-tooth highlight
            data[idx] = 223;
            data[idx + 1] = 200;
            data[idx + 2] = 166;
            data[idx + 3] = Math.floor((isWeaveRib ? 54 : 38) + rand() * 56);
          } else if (n > 0.56) {
            // Warm bronze-sand mid-tooth
            data[idx] = 176;
            data[idx + 1] = 144;
            data[idx + 2] = 108;
            data[idx + 3] = Math.floor((isWeaveRib ? 34 : 20) + rand() * 34);
          } else if (n < 0.24) {
            // Deep espresso micro-pit
            data[idx] = 14;
            data[idx + 1] = 9;
            data[idx + 2] = 7;
            data[idx + 3] = Math.floor(48 + rand() * 68);
          } else {
            // Pressed bookcloth micro-crossgrain
            data[idx] = isWeaveRib ? 204 : 26;
            data[idx + 1] = isWeaveRib ? 178 : 18;
            data[idx + 2] = isWeaveRib ? 142 : 14;
            data[idx + 3] = isWeaveRib ? Math.floor(18 + rand() * 22) : Math.floor(12 + rand() * 22);
          }
        }
      }
    }
    ctx.putImageData(imageData, 0, 0);

    // Subtle organic 2px mineral tooth clusters (adds tactile paper crispness without harsh static)
    const clusterCount = isLight ? 160 : 140;
    for (let c = 0; c < clusterCount; c++) {
      const cx = Math.floor(rand() * TILE_SIZE);
      const cy = Math.floor(rand() * TILE_SIZE);
      const w = rand() > 0.5 ? 2 : 1;
      const h = rand() > 0.5 ? 2 : 1;
      if (isLight) {
        ctx.fillStyle =
          rand() > 0.45
            ? `rgba(74, 52, 37, ${(0.14 + rand() * 0.18).toFixed(3)})`
            : `rgba(186, 158, 124, ${(0.18 + rand() * 0.2).toFixed(3)})`;
      } else {
        ctx.fillStyle =
          rand() > 0.48
            ? `rgba(223, 200, 166, ${(0.16 + rand() * 0.22).toFixed(3)})`
            : `rgba(14, 9, 7, ${(0.22 + rand() * 0.24).toFixed(3)})`;
      }
      ctx.fillRect(cx, cy, w, h);
    }

    // -------------------------------------------------------------------------
    // LAYER A: Soft Organic Pulp Tooth (Low-Frequency Toroidal Paper Clouding)
    // -------------------------------------------------------------------------
    const pulpCount = isLight ? 26 : 24;
    for (let p = 0; p < pulpCount; p++) {
      const px = rand() * TILE_SIZE;
      const py = rand() * TILE_SIZE;
      const radius = 18 + rand() * 24; // 18px-42px soft radial falloff
      const isWarmHighlight = rand() > 0.48;

      const innerColor = isLight
        ? isWarmHighlight
          ? `rgba(196, 170, 138, ${(0.16 + rand() * 0.12).toFixed(3)})`
          : `rgba(122, 92, 64, ${(0.11 + rand() * 0.1).toFixed(3)})`
        : isWarmHighlight
          ? `rgba(212, 184, 146, ${(0.13 + rand() * 0.11).toFixed(3)})`
          : `rgba(12, 8, 6, ${(0.18 + rand() * 0.14).toFixed(3)})`;

      const outerColor = isLight
        ? 'rgba(138, 109, 75, 0)'
        : isWarmHighlight
          ? 'rgba(212, 184, 146, 0)'
          : 'rgba(12, 8, 6, 0)';

      for (let ox = -TILE_SIZE; ox <= TILE_SIZE; ox += TILE_SIZE) {
        for (let oy = -TILE_SIZE; oy <= TILE_SIZE; oy += TILE_SIZE) {
          const x = px + ox;
          const y = py + oy;
          if (
            x + radius < 0 ||
            x - radius > TILE_SIZE ||
            y + radius < 0 ||
            y - radius > TILE_SIZE
          ) {
            continue;
          }
          const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
          grad.addColorStop(0, innerColor);
          grad.addColorStop(1, outerColor);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // -------------------------------------------------------------------------
    // LAYER C: Delicate Pressed Cotton Fibers (Toroidal-Wrapped Organic Hairlines)
    // -------------------------------------------------------------------------
    const fiberCount = isLight ? 34 : 30;
    ctx.lineCap = 'round';

    for (let f = 0; f < fiberCount; f++) {
      const x0 = rand() * TILE_SIZE;
      const y0 = rand() * TILE_SIZE;
      const angle = rand() * Math.PI * 2;
      const len = 6 + rand() * 12; // 6px-18px organic cotton fibers
      const bend = (rand() - 0.5) * 5;
      const x1 = x0 + Math.cos(angle) * len;
      const y1 = y0 + Math.sin(angle) * len;
      const cx = (x0 + x1) * 0.5 - Math.sin(angle) * bend;
      const cy = (y0 + y1) * 0.5 + Math.cos(angle) * bend;

      ctx.lineWidth = 0.6 + rand() * 0.4; // 0.6px-1.0px
      if (isLight) {
        ctx.strokeStyle =
          rand() > 0.35
            ? `rgba(88, 62, 42, ${(0.24 + rand() * 0.22).toFixed(3)})`
            : `rgba(154, 122, 88, ${(0.28 + rand() * 0.2).toFixed(3)})`;
      } else {
        ctx.strokeStyle =
          rand() > 0.4
            ? `rgba(223, 200, 166, ${(0.28 + rand() * 0.22).toFixed(3)})`
            : `rgba(18, 12, 9, ${(0.34 + rand() * 0.24).toFixed(3)})`;
      }

      for (let ox = -TILE_SIZE; ox <= TILE_SIZE; ox += TILE_SIZE) {
        for (let oy = -TILE_SIZE; oy <= TILE_SIZE; oy += TILE_SIZE) {
          if (
            (ox !== 0 && x0 + ox > TILE_SIZE + 24) ||
            (ox !== 0 && x0 + ox < -24) ||
            (oy !== 0 && y0 + oy > TILE_SIZE + 24) ||
            (oy !== 0 && y0 + oy < -24)
          ) {
            continue;
          }
          ctx.beginPath();
          ctx.moveTo(x0 + ox, y0 + oy);
          ctx.quadraticCurveTo(cx + ox, cy + oy, x1 + ox, y1 + oy);
          ctx.stroke();
        }
      }
    }

    const url = canvas.toDataURL('image/png');
    cachedTiles[mode] = url;
    return url;
  } catch {
    return null;
  }
}

interface CanvasPaperTextureProps {
  mode?: PaperTextureMode;
  tone?: 'dark' | 'light';
  opacity?: number;
  className?: string;
}

/**
 * Tactile Archival Cotton Paper & Matte Bookcloth Texture Overlay:
 * - Seamless 256x256 multi-scale offscreen canvas PNG cached once per mode.
 * - Zero runtime rAF loop, zero SVG filter, zero per-frame scroll repaint.
 */
export const CanvasPaperTexture: React.FC<CanvasPaperTextureProps> = ({
  mode,
  tone = 'dark',
  opacity,
  className = '',
}) => {
  const resolvedMode: PaperTextureMode =
    mode ?? (tone === 'light' ? 'cotton-light' : 'cardstock-dark');
  const tileUrl = useMemo(() => getPaperTileDataUrl(resolvedMode), [resolvedMode]);

  if (!tileUrl) return null;

  const isLight = resolvedMode === 'cotton-light';
  const resolvedOpacity = opacity ?? DEFAULT_OPACITY[resolvedMode];

  return (
    <div
      aria-hidden="true"
      style={{
        backgroundImage: `url(${tileUrl})`,
        backgroundRepeat: 'repeat',
        backgroundSize: `${TILE_SIZE}px ${TILE_SIZE}px`,
        mixBlendMode: isLight ? 'multiply' : 'normal',
        opacity: resolvedOpacity,
      }}
      className={`pointer-events-none absolute inset-0 z-[1] select-none ${className}`}
    />
  );
};
