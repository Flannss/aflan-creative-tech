import React, { useMemo } from 'react';

let cachedPaperTileUrl: string | null = null;

function getWarmPaperTileDataUrl(): string | null {
  if (typeof document === 'undefined') return null;
  if (cachedPaperTileUrl !== null) return cachedPaperTileUrl;

  try {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;

    // Deterministic warm-tinted subtle grain (offscreen canvas only, zero rAF loop)
    let seed = 18427;
    for (let i = 0; i < data.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      const v = (seed & 0xff);
      data[i] = Math.min(255, v + 14);
      data[i + 1] = Math.min(255, v + 6);
      data[i + 2] = Math.max(0, v - 8);
      data[i + 3] = 255;
    }

    ctx.putImageData(imageData, 0, 0);
    cachedPaperTileUrl = canvas.toDataURL('image/png');
    return cachedPaperTileUrl;
  } catch {
    return null;
  }
}

interface CanvasPaperTextureProps {
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Tactile Offscreen Canvas Paper Grain Overlay:
 * - Generated once into a cached `128x128` data URL (0 runtime CPU, 0 rAF, pure canvas grain).
 */
export const CanvasPaperTexture: React.FC<CanvasPaperTextureProps> = ({
  tone = 'dark',
  className = '',
}) => {
  const tileUrl = useMemo(() => getWarmPaperTileDataUrl(), []);

  if (!tileUrl) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        backgroundImage: `url(${tileUrl})`,
        backgroundRepeat: 'repeat',
        backgroundSize: '128px 128px',
        opacity: tone === 'dark' ? 0.032 : 0.024,
      }}
      className={`pointer-events-none absolute inset-0 select-none ${className}`}
    />
  );
};
