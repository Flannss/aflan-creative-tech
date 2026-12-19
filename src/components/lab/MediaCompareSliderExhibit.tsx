import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Download, ExternalLink, MoveHorizontal, Upload } from 'lucide-react';
import { useToast } from '@/hooks/useToast';

type PresetSampleId = 'asis' | 'kompresor' | 'custom';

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
  mime: 'image/webp' | 'image/jpeg';
  sourceUrl: string;
  quality: number;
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

function formatKb(bytes: number): string {
  if (bytes <= 0) return '0 KB';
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
  qualityPct: number,
): Promise<{ blob: Blob; mime: 'image/webp' | 'image/jpeg' }> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const maxEdge = 1920;
    const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    canvas.width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    canvas.height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas context tidak tersedia'));
      return;
    }

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const q = Math.max(0.15, Math.min(0.95, qualityPct / 100));

    canvas.toBlob(
      (webpBlob) => {
        if (webpBlob && webpBlob.type === 'image/webp') {
          resolve({ blob: webpBlob, mime: 'image/webp' });
          return;
        }
        canvas.toBlob(
          (jpegBlob) => {
            if (jpegBlob) {
              resolve({ blob: jpegBlob, mime: 'image/jpeg' });
            } else {
              reject(new Error('Browser gagal mengompresi gambar'));
            }
          },
          'image/jpeg',
          q,
        );
      },
      'image/webp',
      q,
    );
  });
}

/**
 * Module 02 — Mini Kompresor WebP Nyata:
 * 100% real client-side WebP/JPEG encoder powered by native `<canvas>.toBlob()`.
 * Preloads `/images/asis-builder.jpg`, supports custom user image uploads, shows exact
 * original vs compressed byte size & savings, GPU Before/After split curtain, and direct download.
 */
export const MediaCompareSliderExhibit: React.FC = () => {
  const { showToast } = useToast();
  const [sampleId, setSampleId] = useState<PresetSampleId>('asis');
  const [quality, setQuality] = useState<number>(62);
  const [splitPercent, setSplitPercent] = useState<number>(50);
  const [source, setSource] = useState<LoadedSource | null>(null);
  const [output, setOutput] = useState<EncodedOutput | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const encoding =
    Boolean(source) &&
    !errorMsg &&
    (!output || output.sourceUrl !== source?.url || output.quality !== quality);

  const frameRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const sourceRef = useRef<LoadedSource | null>(null);
  const outputUrlRef = useRef<string | null>(null);

  // Load built-in preset samples (`asis` or `kompresor`) with exact fetched byte length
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

  // Real client-side re-encoding via `<canvas>.toBlob()` whenever source or quality changes
  useEffect(() => {
    if (!source) return;
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      try {
        const { blob, mime } = await encodeCanvasBlob(source.imageEl, quality);
        if (cancelled) return;

        const nextUrl = URL.createObjectURL(blob);
        if (outputUrlRef.current) {
          URL.revokeObjectURL(outputUrlRef.current);
        }
        outputUrlRef.current = nextUrl;
        setOutput({
          url: nextUrl,
          bytes: blob.size,
          mime,
          sourceUrl: source.url,
          quality,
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
  }, [quality, source]);

  // Guarantee Object URL cleanup on unmount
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

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Format Tidak Didukung', 'Pilih berkas gambar (JPG, PNG, atau WebP).');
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
      showToast('Gambar Dimuat Lokal', `${file.name} (${formatKb(file.size)})`);
    } catch {
      URL.revokeObjectURL(objectUrl);
      showToast('Gagal Membaca Berkas', 'Coba gunakan gambar JPG atau PNG lain.');
    } finally {
      e.target.value = '';
    }
  };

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

  const savingsPct =
    source && output && source.bytes > 0
      ? Math.round(((source.bytes - output.bytes) / source.bytes) * 100)
      : 0;
  const outputExt = output?.mime === 'image/jpeg' ? 'jpg' : 'webp';
  const baseFilename = (source?.name ?? 'gambar').replace(/\.[^.]+$/, '');
  const downloadFilename = `${baseFilename}-q${quality}.${outputExt}`;

  return (
    <div className="space-y-5">
      {/* Top Controls: Sample Selector, Local File Upload, & Live Quality Slider */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Pilih contoh gambar bawaan"
            className="inline-flex items-center gap-1 rounded-full bg-[#211814] border border-[#453227] p-1"
          >
            {PRESET_SAMPLES.map((item) => {
              const active = sampleId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSampleId(item.id)}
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

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-full border border-[#B08960]/45 bg-[#211814] text-[#DFC8A6] hover:border-[#DFC8A6] hover:bg-[#DFC8A6] hover:text-[#211814] font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
          >
            <Upload className="size-3.5" aria-hidden="true" />
            <span>Unggah Gambar</span>
          </button>
        </div>

        {/* Real-Time Compression Quality Slider (15%-95%) */}
        <div className="flex items-center gap-3 rounded-full bg-[#211814] border border-[#453227] px-4 py-2 min-w-[235px]">
          <label
            htmlFor="lab-webp-quality"
            className="font-mono text-[10px] tracking-[0.15em] uppercase text-[#C2AA91] shrink-0"
          >
            Kualitas
          </label>
          <input
            id="lab-webp-quality"
            type="range"
            min={15}
            max={95}
            step={1}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-28 sm:w-32 accent-[#DFC8A6] cursor-pointer"
          />
          <span className="font-mono text-[11px] font-medium text-[#DFC8A6] tabular-nums w-9 text-right">
            {quality}%
          </span>
        </div>
      </div>

      {errorMsg && (
        <p role="alert" className="font-sans text-xs text-[#DFC8A6] bg-[#8C2430]/35 border border-[#8C2430]/60 rounded-xl px-4 py-2.5">
          {errorMsg}
        </p>
      )}

      {/* GPU Clip-Path Real Before / After Split Curtain */}
      <div
        ref={frameRef}
        role="slider"
        tabIndex={0}
        aria-label="Geser pembanding gambar asli vs hasil kompresi WebP nyata"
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
        {/* Right Side (Base): Real Encoded WebP Output */}
        {output && (
          <img
            src={output.url}
            alt={`Hasil kompresi ${outputExt.toUpperCase()} kualitas ${quality}%`}
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
        )}

        {/* Left Side (Clipped GPU Layer): Exact Original Source */}
        {source && (
          <div
            style={{
              clipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
            }}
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

        {/* Live Exact Byte Readout Badges */}
        <span className="pointer-events-none absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#211814]/92 border border-[#DFC8A6]/32 font-mono text-[10px] tracking-[0.15em] uppercase text-[#F6F1E9] tabular-nums">
          ASLI · {source ? formatKb(source.bytes) : 'Memuat...'}
        </span>
        <span className="pointer-events-none absolute top-3.5 right-3.5 px-3 py-1 rounded-full bg-[#DFC8A6] text-[#211814] font-mono text-[10px] tracking-[0.15em] uppercase font-medium tabular-nums">
          {encoding
            ? 'MENGOMPRES...'
            : `${outputExt.toUpperCase()} ${quality}% · ${output ? formatKb(output.bytes) : '—'}`}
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

      {/* Real Exact Telemetry & Working Local WebP Download */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#EAE0D0]/82 tabular-nums">
          <span>
            Efisiensi:{' '}
            <span className="text-[#DFC8A6] font-medium">
              {savingsPct >= 0 ? `-${savingsPct}% hemat` : `+${Math.abs(savingsPct)}% lebih besar`}
            </span>
          </span>
          {source && (
            <span className="text-[#C2AA91]">
              {source.width} × {source.height}px
            </span>
          )}
          <span className="font-sans normal-case tracking-normal text-xs text-[#EAE0D0]/72">
            Diproses 100% lokal di browser tanpa unggah ke server.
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
                  `${downloadFilename} (${formatKb(output.bytes)})`,
                )
              }
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-full bg-[#DFC8A6] text-[#211814] hover:bg-[#F6F1E9] font-mono text-[10.5px] tracking-[0.15em] uppercase font-medium transition-colors"
            >
              <Download className="size-3.5" aria-hidden="true" />
              <span>Unduh Hasil {outputExt.toUpperCase()}</span>
            </a>
          )}
          <a
            href="https://kompresor-media.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="open"
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-full border border-[#DFC8A6]/40 text-[#DFC8A6] hover:border-[#DFC8A6] hover:text-[#F6F1E9] font-mono text-[10.5px] tracking-[0.15em] uppercase transition-colors"
          >
            <span>Buka Kompresor Media</span>
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
};
