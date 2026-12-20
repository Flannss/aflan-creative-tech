import React, { useMemo } from 'react';

export type PaperTextureMode = 'cotton-light' | 'cardstock-dark';

const TILE_SIZE = 128;
const DEFAULT_OPACITY: Record<PaperTextureMode, number> = {
  'cotton-light': 0.03,
  'cardstock-dark': 0.035,
};

let cachedSatinTileUrl: string | null = null;

/**
 * Generates a single spotless 128x128 monochromatic micro-satin film ONCE at init
 * and caches it in memory as a PNG dataURL (0 rAF loops, 0 SVG filter, 0 scroll CPU).
 * Strictly prevents gradient banding while keeping surfaces clean, smooth, and stain-free.
 */
function getMicroSatinTileDataUrl(): string | null {
  if (typeof document === 'undefined') return null;
  if (cachedSatinTileUrl !== null) return cachedSatinTileUrl;

  try {
    const canvas = document.createElement('canvas');
    canvas.width = TILE_SIZE;
    canvas.height = TILE_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const imageData = ctx.createImageData(TILE_SIZE, TILE_SIZE);
    const data = imageData.data;

    // Uniform high-frequency monochromatic micro-satin (zero blotches, zero fibers, zero dirt)
    let seed = 31991;
    for (let i = 0; i < data.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      const v = 112 + (seed % 33); // Soft 112-144 narrow monochromatic range
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }

    ctx.putImageData(imageData, 0, 0);
    cachedSatinTileUrl = canvas.toDataURL('image/png');
    return cachedSatinTileUrl;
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
 * Spotless Anti-Banding Micro-Satin Film:
 * - Single cached `128x128` monochromatic PNG dataURL (0% scroll CPU, 0 SVG filter).
 * - Keeps Warm Ivory (`#F6F1E9`) & Warm Espresso (`#211814`) spotless, calm, and gallery-clean.
 */
export const CanvasPaperTexture: React.FC<CanvasPaperTextureProps> = ({
  mode,
  tone = 'dark',
  opacity,
  className = '',
}) => {
  const resolvedMode: PaperTextureMode =
    mode ?? (tone === 'light' ? 'cotton-light' : 'cardstock-dark');
  const tileUrl = useMemo(() => getMicroSatinTileDataUrl(), []);

  if (!tileUrl) return null;

  const isLight = resolvedMode === 'cotton-light';
  const resolvedOpacity =
    opacity !== undefined
      ? Math.min(opacity, 0.05)
      : DEFAULT_OPACITY[resolvedMode];

  return (
    <div
      aria-hidden="true"
      style={{
        backgroundImage: `url(${tileUrl})`,
        backgroundRepeat: 'repeat',
        backgroundSize: `${TILE_SIZE}px ${TILE_SIZE}px`,
        mixBlendMode: isLight ? 'multiply' : 'soft-light',
        opacity: resolvedOpacity,
      }}
      className={`pointer-events-none absolute inset-0 z-[1] select-none ${className}`}
    />
  );
};
