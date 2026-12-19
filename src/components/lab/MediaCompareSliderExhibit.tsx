import React, { useCallback, useRef, useState } from 'react';
import { ExternalLink, MoveHorizontal } from 'lucide-react';

type MediaAssetId = 'kompresor' | 'asis';
type CompressionPresetId = 'webp82' | 'webp68' | 'avif75';

const MEDIA_ASSETS: ReadonlyArray<{
  id: MediaAssetId;
  label: string;
  src: string;
  alt: string;
  originalKb: number;
  resolution: string;
}> = [
  {
    id: 'kompresor',
    label: 'Kompresor Media UI',
    src: '/images/kompresor-media.png',
    alt: 'Tampilan studio Kompresor Media BY AMDZ',
    originalKb: 1480,
    resolution: '1920 × 1080',
  },
  {
    id: 'asis',
    label: 'ASIS Builder Canvas',
    src: '/images/asis-builder.jpg',
    alt: 'Tampilan editor halaman ASIS Builder',
    originalKb: 920,
    resolution: '1600 × 900',
  },
];

const COMPRESSION_PRESETS: ReadonlyArray<{
  id: CompressionPresetId;
  label: string;
  ratio: number;
  savedLabel: string;
  qualityNote: string;
}> = [
  {
    id: 'webp82',
    label: 'WebP 82%',
    ratio: 0.26,
    savedLabel: '-74% ukuran',
    qualityNote: 'Tajam untuk hero & studi kasus',
  },
  {
    id: 'webp68',
    label: 'WebP 68%',
    ratio: 0.16,
    savedLabel: '-84% ukuran',
    qualityNote: 'Ringan untuk daftar kartu web',
  },
  {
    id: 'avif75',
    label: 'AVIF 75%',
    ratio: 0.12,
    savedLabel: '-88% ukuran',
    qualityNote: 'Rasio kompresi paling efisien',
  },
];

/**
 * Module 02 — Interactive Media Compare Slider:
 * GPU-only `clip-path` Before/After comparison showcasing the core interaction of
 * Kompresor Media · BY AMDZ (`https://kompresor-media.vercel.app`).
 */
export const MediaCompareSliderExhibit: React.FC = () => {
  const [assetId, setAssetId] = useState<MediaAssetId>('kompresor');
  const [presetId, setPresetId] = useState<CompressionPresetId>('webp82');
  const [splitPercent, setSplitPercent] = useState<number>(52);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);

  const asset = MEDIA_ASSETS.find((item) => item.id === assetId) ?? MEDIA_ASSETS[0];
  const preset =
    COMPRESSION_PRESETS.find((item) => item.id === presetId) ?? COMPRESSION_PRESETS[0];

  const estimatedAfterKb = Math.max(48, Math.round(asset.originalKb * preset.ratio));

  const updateSplitFromClientX = useCallback((clientX: number) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setSplitPercent(Math.max(6, Math.min(94, Math.round(raw * 10) / 10)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplitPercent((prev) => Math.max(6, prev - 4));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplitPercent((prev) => Math.min(94, prev + 4));
    }
  };

  return (
    <div className="space-y-5">
      {/* Asset & Compression Preset Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Pilih contoh gambar"
          className="inline-flex items-center gap-1 rounded-full bg-[#211814] border border-[#453227] p-1"
        >
          {MEDIA_ASSETS.map((item) => {
            const active = item.id === assetId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAssetId(item.id)}
                aria-pressed={active}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#DFC8A6] text-[#211814] font-medium'
                    : 'text-[#EAE0D0]/78 hover:text-[#DFC8A6]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Pilih preset kualitas kompresi"
          className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[#211814] border border-[#453227] p-1"
        >
          {COMPRESSION_PRESETS.map((item) => {
            const active = item.id === presetId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPresetId(item.id)}
                aria-pressed={active}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#DFC8A6] text-[#211814] font-medium'
                    : 'text-[#EAE0D0]/78 hover:text-[#DFC8A6]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* GPU Clip-Path Draggable Before/After Split Stage */}
      <div
        ref={frameRef}
        role="slider"
        tabIndex={0}
        aria-label="Geser pembanding kualitas gambar sebelum dan sesudah kompresi"
        aria-valuemin={6}
        aria-valuemax={94}
        aria-valuenow={Math.round(splitPercent)}
        data-cursor="active"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="relative w-full aspect-[16/9] max-h-[430px] rounded-2xl overflow-hidden border border-[#453227] bg-[#16100D] select-none touch-none focus-visible:outline-2 focus-visible:outline-[#DFC8A6]"
      >
        {/* Base Layer: Compressed Output (Right Side) */}
        <img
          src={asset.src}
          alt={`${asset.alt} — pratinjau terkompresi ${preset.label}`}
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-top"
          style={{
            filter: presetId === 'webp68' ? 'contrast(1.02) saturate(0.96)' : 'none',
          }}
        />

        {/* Top Clipped Layer: Original Source (Left Side) */}
        <div
          style={{
            clipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
          }}
          className="absolute inset-0 will-change-[clip-path]"
        >
          <img
            src={asset.src}
            alt={`${asset.alt} — sumber asli`}
            draggable={false}
            className="w-full h-full object-cover object-top"
          />
        </div>

        {/* Corner Comparison Labels */}
        <span className="pointer-events-none absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#211814]/90 border border-[#DFC8A6]/30 font-mono text-[10px] tracking-[0.16em] uppercase text-[#F6F1E9] tabular-nums">
          ASLI · {asset.originalKb} KB
        </span>
        <span className="pointer-events-none absolute top-3.5 right-3.5 px-3 py-1 rounded-full bg-[#DFC8A6] text-[#211814] font-mono text-[10px] tracking-[0.16em] uppercase font-medium tabular-nums">
          {preset.label} · ~{estimatedAfterKb} KB
        </span>

        {/* Split Divider Line + Tactile Handle */}
        <div
          aria-hidden="true"
          style={{ left: `${splitPercent}%` }}
          className="pointer-events-none absolute inset-y-0 -translate-x-1/2 flex flex-col items-center justify-center"
        >
          <span className="w-[1.5px] flex-1 bg-[#DFC8A6] shadow-[0_0_12px_rgba(33,24,20,0.85)]" />
          <span className="size-10 rounded-full bg-[#211814] border-2 border-[#DFC8A6] text-[#DFC8A6] flex items-center justify-center shadow-[0_8px_22px_rgba(8,5,3,0.65)]">
            <MoveHorizontal className="size-4" />
          </span>
          <span className="w-[1.5px] flex-1 bg-[#DFC8A6] shadow-[0_0_12px_rgba(33,24,20,0.85)]" />
        </div>
      </div>

      {/* Simulated Telemetry Strip + Direct Launch to Kompresor Media */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#EAE0D0]/80 tabular-nums">
          <span>
            Simulasi: <span className="text-[#DFC8A6]">{preset.savedLabel}</span>
          </span>
          <span className="text-[#C2AA91]">{asset.resolution}</span>
          <span className="font-sans normal-case tracking-normal text-xs text-[#EAE0D0]/75">
            {preset.qualityNote}
          </span>
        </div>

        <a
          href="https://kompresor-media.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="open"
          className="self-start sm:self-auto shrink-0 inline-flex items-center gap-1.5 min-h-[42px] px-5 py-2 rounded-full bg-[#DFC8A6] text-[#211814] hover:bg-[#F6F1E9] font-mono text-[10.5px] tracking-[0.15em] uppercase font-medium transition-colors"
        >
          <span>Buka Kompresor Media</span>
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
};
