import React, { useMemo } from 'react';

export type PaperTextureMode = 'cotton-light' | 'cardstock-dark';

const TILE_SIZE = 160;
const cachedTiles: Partial<Record<PaperTextureMode, string>> = {};

function createPrng(seedStart: number) {
  let seed = seedStart;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/**
 * Generates a single seamless 160x160 offscreen archival paper tile ONCE per mode
 * and caches it in memory as a PNG dataURL (0 rAF loops, 0 SVG filter, 0 scroll CPU).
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
    const rand = createPrng(isLight ? 24197 : 38917);

    // 1. Soft organic fine-paper speckles (Fabriano/Moleskine tooth, never harsh TV static)
    const imageData = ctx.createImageData(TILE_SIZE, TILE_SIZE);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const n = rand();
      if (isLight) {
        // Warm sepia micro-tooth on transparent canvas (blends via multiply)
        const shade = n > 0.52 ? 126 + Math.floor(rand() * 44) : 168 + Math.floor(rand() * 38);
        data[i] = shade;
        data[i + 1] = Math.max(0, shade - 18);
        data[i + 2] = Math.max(0, shade - 38);
        data[i + 3] = n > 0.68 ? Math.floor(38 + rand() * 58) : Math.floor(10 + rand() * 24);
      } else {
        // Soft champagne velvet grain on transparent canvas (blends via soft-light)
        const shade = n > 0.5 ? 218 + Math.floor(rand() * 30) : 178 + Math.floor(rand() * 34);
        data[i] = Math.min(255, shade + 6);
        data[i + 1] = Math.min(255, shade - 6);
        data[i + 2] = Math.max(0, shade - 26);
        data[i + 3] = n > 0.66 ? Math.floor(42 + rand() * 56) : Math.floor(12 + rand() * 26);
      }
    }
    ctx.putImageData(imageData, 0, 0);

    // 2. Ultra-faint hairline cotton fibers wrapped seamlessly across tile edges
    const fiberCount = isLight ? 22 : 18;
    ctx.lineCap = 'round';

    for (let f = 0; f < fiberCount; f++) {
      const x0 = rand() * TILE_SIZE;
      const y0 = rand() * TILE_SIZE;
      const angle = rand() * Math.PI * 2;
      const len = 7 + rand() * 14;
      const bend = (rand() - 0.5) * 4.5;
      const x1 = x0 + Math.cos(angle) * len;
      const y1 = y0 + Math.sin(angle) * len;
      const cx = (x0 + x1) * 0.5 - Math.sin(angle) * bend;
      const cy = (y0 + y1) * 0.5 + Math.cos(angle) * bend;

      ctx.lineWidth = 0.55 + rand() * 0.45;
      ctx.strokeStyle = isLight
        ? `rgba(116, 88, 62, ${(0.18 + rand() * 0.2).toFixed(3)})`
        : `rgba(223, 200, 166, ${(0.22 + rand() * 0.22).toFixed(3)})`;

      // Wrap draws across 3x3 offsets so fibers crossing tile borders stay 100% seamless
      for (let ox = -TILE_SIZE; ox <= TILE_SIZE; ox += TILE_SIZE) {
        for (let oy = -TILE_SIZE; oy <= TILE_SIZE; oy += TILE_SIZE) {
          if (
            (ox !== 0 && x0 + ox > TILE_SIZE + 20) ||
            (ox !== 0 && x0 + ox < -20) ||
            (oy !== 0 && y0 + oy > TILE_SIZE + 20) ||
            (oy !== 0 && y0 + oy < -20)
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
  className?: string;
}

/**
 * Archival Cotton Paper & Matte Cardstock Texture Overlay:
 * - Pre-baked once per mode into a seamless `160x160` offscreen canvas PNG dataURL.
 * - Zero runtime rAF loop, zero SVG filter, zero per-frame repaint.
 */
export const CanvasPaperTexture: React.FC<CanvasPaperTextureProps> = ({
  mode,
  tone = 'dark',
  className = '',
}) => {
  const resolvedMode: PaperTextureMode =
    mode ?? (tone === 'light' ? 'cotton-light' : 'cardstock-dark');
  const tileUrl = useMemo(() => getPaperTileDataUrl(resolvedMode), [resolvedMode]);

  if (!tileUrl) return null;

  const isLight = resolvedMode === 'cotton-light';

  return (
    <div
      aria-hidden="true"
      style={{
        backgroundImage: `url(${tileUrl})`,
        backgroundRepeat: 'repeat',
        backgroundSize: `${TILE_SIZE}px ${TILE_SIZE}px`,
        mixBlendMode: isLight ? 'multiply' : 'soft-light',
        opacity: isLight ? 0.075 : 0.06,
      }}
      className={`pointer-events-none absolute inset-0 select-none ${className}`}
    />
  );
};
