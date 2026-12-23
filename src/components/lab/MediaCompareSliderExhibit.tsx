import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Download, ExternalLink, MoveHorizontal, Upload } from 'lucide-react';
import { useToast } from '@/hooks/useToast';

type PresetSampleId = 'asis' | 'kompresor' | 'custom';
type OutputFormat = 'image/webp' | 'image/jpeg' | 'image/png';
type ResizePreset = 0 | 1920 | 1280 | 800;

interface LoadedSource {
  id: PresetSampleId;
  name: string;
  url: string;
  isObjectUrl: boolean;
  bytes: number;
  width: number;
  height: number;
  imageEl: HTMLImageElement;
}

interface EncodedOutput {
  url: string;
  bytes: number;
  mime: OutputFormat;
  width: number;
  height: number;
  sourceUrl: string;
  quality: number;
  maxWidth: ResizePreset;
}

const PRESET_SAMPLES: ReadonlyArray<{
  id: Exclude<PresetSampleId, 'custom'>;
  label: string;
  src: string;
  filename: string;
}> = [
  {
    id: 'asis',
    label: 'ASIS Builder',
    src: '/images/asis-builder.jpg',
    filename: 'asis-builder.jpg',
  },
  {
    id: 'kompresor',
    label: 'Kompresor UI',
    src: '/images/kompresor-media.png',
    filename: 'kompresor-media.png',
  },
];

const FORMAT_OPTIONS: ReadonlyArray<{ mime: OutputFormat; label: string; ext: string }> = [
  { mime: 'image/webp', label: 'WebP', ext: 'webp' },
  { mime: 'image/jpeg', label: 'JPEG', ext: 'jpg' },
  { mime: 'image/png', label: 'PNG', ext: 'png' },
];

const RESIZE_OPTIONS: ReadonlyArray<{ value: ResizePreset; label: string }> = [
  { value: 0, label: 'Asli' },
  { value: 1920, label: '1920px' },
  { value: 1280, label: '1280px' },
  { value: 800, label: '800px' },
];

function formatSize(bytes: number): string {
  if (bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  const kb = bytes / 1024;
  return kb >= 100 ? `${Math.round(kb)} KB` : `${kb.toFixed(1)} KB`;
}

function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memuat gambar sumber'));
    img.src = url;
  });
}

function encodeCanvasBlob(
  img: HTMLImageElement,
  format: OutputFormat,
  qualityPct: number,
  maxWidth: ResizePreset,
): Promise<{ blob: Blob; mime: OutputFormat; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const natW = Math.max(1, img.naturalWidth || 1);
    const natH = Math.max(1, img.naturalHeight || 1);
    const scale = maxWidth > 0 && natW > maxWidth ? maxWidth / natW : 1;
    const outW = Math.max(1, Math.round(natW * scale));
    const outH = Math.max(1, Math.round(natH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas context tidak tersedia'));
      return;
    }

    if (format === 'image/jpeg') {
      ctx.fillStyle = '#FAF6F0';
      ctx.fillRect(0, 0, outW, outH);
    }
    ctx.drawImage(img, 0, 0, outW, outH);
    const q = Math.max(0.15, Math.min(0.95, qualityPct / 100));

    canvas.toBlob(
      (blob) => {
        if (blob) {
          const actualMime: OutputFormat =
            blob.type === 'image/png'
              ? 'image/png'
              : blob.type === 'image/jpeg'
                ? 'image/jpeg'
                : 'image/webp';
          resolve({ blob, mime: actualMime, width: outW, height: outH });
          return;
        }
        canvas.toBlob(
          (fallbackBlob) => {
            if (fallbackBlob) {
              resolve({ blob: fallbackBlob, mime: 'image/jpeg', width: outW, height: outH });
            } else {
              reject(new Error('Browser gagal mengompresi gambar'));
            }
          },
          'image/jpeg',
          q,
        );
      },
      format,
      format === 'image/png' ? undefined : q,
    );
  });
}

/**
 * Module 02 — Kompresor Gambar Nyata (Multi-Format WebP / JPEG / PNG + Max-Width Resize):
 * 100% client-side `<canvas>.toBlob()` encoder with drag-and-drop, Before/After split curtain,
 * real KB/MB savings readout, and direct download.
 */
export const MediaCompareSliderExhibit: React.FC = () => {
  const { showToast } = useToast();
  const [sampleId, setSampleId] = useState<PresetSampleId>('asis');
  const [format, setFormat] = useState<OutputFormat>('image/webp');
  const [maxWidth, setMaxWidth] = useState<ResizePreset>(0);
  const [quality, setQuality] = useState<number>(68);
  const [splitPercent, setSplitPercent] = useState<number>(50);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
  const [source, setSource] = useState<LoadedSource | null>(null);
  const [output, setOutput] = useState<EncodedOutput | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const encoding =
    Boolean(source) &&
    !errorMsg &&
    (!output ||
      output.sourceUrl !== source?.url ||
      output.quality !== quality ||
      output.mime !== format ||
      output.maxWidth !== maxWidth);

  const frameRef = useRef<HTMLDivElement | null>(null);
  const frameRectRef = useRef<DOMRect | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const sourceRef = useRef<LoadedSource | null>(null);
  const outputUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (sampleId === 'custom') return;
    const preset =
      PRESET_SAMPLES.find((item) => item.id === sampleId) ?? PRESET_SAMPLES[0];

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(preset.src);
        const blob = await res.blob();
        const objectUrl = URL.createObjectURL(blob);
        const img = await loadImageFromUrl(objectUrl);

        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        if (sourceRef.current?.isObjectUrl) {
          URL.revokeObjectURL(sourceRef.current.url);
        }

        const nextSource: LoadedSource = {
          id: preset.id,
          name: preset.filename,
          url: objectUrl,
          isObjectUrl: true,
          bytes: blob.size,
          width: img.naturalWidth,
          height: img.naturalHeight,
          imageEl: img,
        };
        sourceRef.current = nextSource;
        setErrorMsg(null);
        setSource(nextSource);
      } catch {
        if (!cancelled) {
          setErrorMsg('Gagal memuat contoh gambar lokal.');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sampleId]);

  useEffect(() => {
    if (!source) return;
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      try {
        const encoded = await encodeCanvasBlob(source.imageEl, format, quality, maxWidth);
        if (cancelled) return;

        const nextUrl = URL.createObjectURL(encoded.blob);
        if (outputUrlRef.current) {
          URL.revokeObjectURL(outputUrlRef.current);
        }
        outputUrlRef.current = nextUrl;
        setOutput({
          url: nextUrl,
          bytes: encoded.blob.size,
          mime: encoded.mime,
          width: encoded.width,
          height: encoded.height,
          sourceUrl: source.url,
          quality,
          maxWidth,
        });
        setErrorMsg(null);
      } catch {
        if (!cancelled) {
          setErrorMsg('Tidak dapat memproses kompresi gambar ini di browser.');
        }
      }
    }, 55);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [format, maxWidth, quality, source]);

  useEffect(() => {
    return () => {
      if (sourceRef.current?.isObjectUrl) {
        URL.revokeObjectURL(sourceRef.current.url);
      }
      if (outputUrlRef.current) {
        URL.revokeObjectURL(outputUrlRef.current);
      }
    };
  }, []);

  const ingestFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Format Tidak Didukung', 'Pilih berkas gambar (PNG, JPG, atau WebP).');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await loadImageFromUrl(objectUrl);
      if (sourceRef.current?.isObjectUrl) {
        URL.revokeObjectURL(sourceRef.current.url);
      }
      const nextSource: LoadedSource = {
        id: 'custom',
        name: file.name,
        url: objectUrl,
        isObjectUrl: true,
        bytes: file.size,
        width: img.naturalWidth,
        height: img.naturalHeight,
        imageEl: img,
      };
      sourceRef.current = nextSource;
      setSampleId('custom');
      setSource(nextSource);
      showToast('Gambar Dimuat Lokal', `${file.name} (${formatSize(file.size)})`);
    } catch {
      URL.revokeObjectURL(objectUrl);
      showToast('Gagal Membaca Berkas', 'Coba gunakan gambar PNG, JPG, atau WebP lain.');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await ingestFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void ingestFile(file);
    }
  };

  const updateSplitFromClientX = useCallback((clientX: number) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = frameRectRef.current ?? el.getBoundingClientRect();
    frameRectRef.current = rect;
    const raw = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setSplitPercent(Math.max(6, Math.min(94, Math.round(raw * 10) / 10)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    frameRectRef.current = frameRef.current?.getBoundingClientRect() ?? null;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    frameRectRef.current = null;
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

  const savingsPct =
    source && output && source.bytes > 0
      ? Math.round(((source.bytes - output.bytes) / source.bytes) * 100)
      : 0;
  const formatMeta =
    FORMAT_OPTIONS.find((f) => f.mime === (output?.mime ?? format)) ?? FORMAT_OPTIONS[0];
  const baseFilename = (source?.name ?? 'gambar').replace(/\.[^.]+$/, '');
  const sizeTag = maxWidth > 0 ? `-${maxWidth}w` : '';
  const downloadFilename = `${baseFilename}${sizeTag}-q${quality}.${formatMeta.ext}`;

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!isDraggingFile) setIsDraggingFile(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDraggingFile(false);
      }}
      onDrop={handleDrop}
      className={`space-y-5 rounded-xl transition-colors ${
        isDraggingFile ? 'ring-2 ring-[#E5D0AE] ring-offset-4 ring-offset-[#302119]' : ''
      }`}
    >
      {/* Row 1: Sample Selector + Upload + Output Format */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Pilih contoh gambar bawaan"
            className="inline-flex items-center gap-1 rounded-full bg-[#241914] border border-[#4B3529] p-1"
          >
            {PRESET_SAMPLES.map((item) => {
              const active = sampleId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSampleId(item.id)}
                  aria-pressed={active}
                  className={`min-h-[36px] px-3.5 py-1 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E5D0AE] text-[#241914] font-medium'
                      : 'text-[#EFE6D8]/78 hover:text-[#E5D0AE]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full border border-[#C29868]/50 bg-[#241914] text-[#E5D0AE] hover:border-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
          >
            <Upload className="size-3.5" aria-hidden="true" />
            <span>Unggah / Tarik Gambar</span>
          </button>
        </div>

        {/* Output Format Switcher: WebP / JPEG / PNG */}
        <div
          role="group"
          aria-label="Pilih format keluaran gambar"
          className="inline-flex items-center gap-1 rounded-full bg-[#241914] border border-[#4B3529] p-1"
        >
          {FORMAT_OPTIONS.map((opt) => {
            const active = format === opt.mime;
            return (
              <button
                key={opt.mime}
                type="button"
                onClick={() => setFormat(opt.mime)}
                aria-pressed={active}
                className={`min-h-[34px] px-3 py-1 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E5D0AE] text-[#241914] font-medium'
                    : 'text-[#EFE6D8]/78 hover:text-[#E5D0AE]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 2: Max-Width Resize Presets + Quality Slider */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#241914] border border-[#4B3529] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#C4AB90]">
            Lebar Maks:
          </span>
          <div role="group" aria-label="Batas lebar gambar hasil" className="inline-flex flex-wrap items-center gap-1">
            {RESIZE_OPTIONS.map((opt) => {
              const active = maxWidth === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMaxWidth(opt.value)}
                  aria-pressed={active}
                  className={`min-h-[32px] px-2.5 py-1 rounded-full font-mono text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E5D0AE] text-[#241914] font-medium'
                      : 'bg-[#302119] text-[#EFE6D8]/80 hover:text-[#E5D0AE]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-3 min-w-[220px]">
          <label
            htmlFor="lab-img-quality"
            className="font-mono text-[10px] tracking-[0.15em] uppercase text-[#C4AB90] shrink-0"
          >
            {format === 'image/png' ? 'PNG Lossless' : 'Kualitas'}
          </label>
          <input
            id="lab-img-quality"
            type="range"
            min={15}
            max={95}
            step={1}
            disabled={format === 'image/png'}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-28 sm:w-32 accent-[#E5D0AE] cursor-pointer disabled:opacity-40"
          />
          <span className="font-mono text-[11px] font-medium text-[#E5D0AE] tabular-nums w-9 text-right">
            {format === 'image/png' ? '100%' : `${quality}%`}
          </span>
        </div>
      </div>

      {errorMsg && (
        <p
          role="alert"
          className="font-sans text-xs text-[#E5D0AE] bg-[#8C2430]/35 border border-[#8C2430]/60 rounded-xl px-4 py-2.5"
        >
          {errorMsg}
        </p>
      )}

      {/* Before / After Split Curtain */}
      <div
        ref={frameRef}
        role="slider"
        tabIndex={0}
        aria-label="Geser pembanding gambar asli vs hasil kompresi lokal"
        aria-valuemin={6}
        aria-valuemax={94}
        aria-valuenow={Math.round(splitPercent)}
        data-cursor="active"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="relative w-full aspect-[16/9] max-h-[430px] rounded-2xl overflow-hidden border border-[#4B3529] bg-[#1B120E] select-none touch-none focus-visible:outline-2 focus-visible:outline-[#E5D0AE]"
      >
        {output && (
          <img
            src={output.url}
            alt={`Hasil kompresi ${formatMeta.label}`}
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
        )}

        {source && (
          <div
            style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
            className="absolute inset-0 will-change-[clip-path]"
          >
            <img
              src={source.url}
              alt={`Gambar asli ${source.name}`}
              draggable={false}
              className="w-full h-full object-cover object-top"
            />
          </div>
        )}

        <span className="pointer-events-none absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#241914]/92 border border-[#E5D0AE]/32 font-mono text-[10px] tracking-[0.14em] uppercase text-[#FAF6F0] tabular-nums">
          ASLI · {source ? formatSize(source.bytes) : 'Memuat...'}
        </span>
        <span className="pointer-events-none absolute top-3.5 right-3.5 px-3 py-1 rounded-full bg-[#E5D0AE] text-[#241914] font-mono text-[10px] tracking-[0.14em] uppercase font-medium tabular-nums">
          {encoding
            ? 'MENGOMPRES...'
            : `${formatMeta.label} · ${output ? formatSize(output.bytes) : '—'}`}
        </span>

        <div
          aria-hidden="true"
          style={{ left: `${splitPercent}%` }}
          className="pointer-events-none absolute inset-y-0 -translate-x-1/2 flex flex-col items-center justify-center"
        >
          <span className="w-[1.5px] flex-1 bg-[#E5D0AE] shadow-[0_0_12px_rgba(33,24,20,0.85)]" />
          <span className="size-10 rounded-full bg-[#241914] border-2 border-[#E5D0AE] text-[#E5D0AE] flex items-center justify-center shadow-[0_8px_22px_rgba(8,5,3,0.65)]">
            <MoveHorizontal className="size-4" />
          </span>
          <span className="w-[1.5px] flex-1 bg-[#E5D0AE] shadow-[0_0_12px_rgba(33,24,20,0.85)]" />
        </div>
      </div>

      {/* Exact Telemetry & Download */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#EFE6D8]/84 tabular-nums">
          <span>
            Efisiensi:{' '}
            <span className="text-[#E5D0AE] font-medium">
              {savingsPct >= 0 ? `-${savingsPct}% hemat` : `+${Math.abs(savingsPct)}% lebih besar`}
            </span>
          </span>
          {source && output && (
            <span className="text-[#C4AB90]">
              {source.width}×{source.height} → {output.width}×{output.height}px
            </span>
          )}
          <span className="font-sans normal-case tracking-normal text-xs text-[#EFE6D8]/72">
            100% lokal di browser tanpa unggah server.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {output && (
            <a
              href={output.url}
              download={downloadFilename}
              onClick={() =>
                showToast(
                  'Mengunduh Hasil Kompresi',
                  `${downloadFilename} (${formatSize(output.bytes)})`,
                )
              }
              className="btn-atelier-primary inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-full bg-[#E5D0AE] text-[#241914] hover:bg-[#FAF6F0] font-mono text-[10.5px] tracking-[0.15em] uppercase font-medium transition-colors"
            >
              <Download className="size-3.5" aria-hidden="true" />
              <span>Unduh Hasil {formatMeta.label}</span>
            </a>
          )}
          <a
            href="https://kompresor-media.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="open"
            className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-full border border-[#E5D0AE]/40 text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[10.5px] tracking-[0.15em] uppercase transition-colors"
          >
            <span>Buka Kompresor Media</span>
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
};
