import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Monitor, Smartphone, Tablet } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { copyTextSafely } from '@/utils/clipboard';

interface ClampPreset {
  id: string;
  label: string;
  minFont: number;
  maxFont: number;
  minVw: number;
  maxVw: number;
  sampleHeading: string;
}

const CLAMP_PRESETS: readonly ClampPreset[] = [
  {
    id: 'hero-display',
    label: 'Hero Display',
    minFont: 36,
    maxFont: 72,
    minVw: 375,
    maxVw: 1440,
    sampleHeading: 'Tipografi Editorial Mengalir Halus',
  },
  {
    id: 'section-heading',
    label: 'Judul Seksi',
    minFont: 24,
    maxFont: 44,
    minVw: 375,
    maxVw: 1440,
    sampleHeading: 'Skala Proporsional Lintas 3 Layar',
  },
  {
    id: 'body-copy',
    label: 'Teks Isi',
    minFont: 14,
    maxFont: 18,
    minVw: 375,
    maxVw: 1440,
    sampleHeading: 'Paragraf tetap nyaman dibaca tanpa loncatan breakpoint kasar di ponsel maupun monitor lebar.',
  },
] as const;

function computeFluidClamp(
  minFontPx: number,
  maxFontPx: number,
  minVwPx: number,
  maxVwPx: number,
) {
  const safeMinVw = Math.min(minVwPx, maxVwPx - 80);
  const safeMaxVw = Math.max(maxVwPx, safeMinVw + 80);
  const safeMinFont = Math.min(minFontPx, maxFontPx);
  const safeMaxFont = Math.max(minFontPx, maxFontPx);

  const slope = (safeMaxFont - safeMinFont) / (safeMaxVw - safeMinVw);
  const slopeVw = slope * 100;
  const interceptPx = safeMinFont - slope * safeMinVw;
  const interceptRem = interceptPx / 16;
  const minRem = safeMinFont / 16;
  const maxRem = safeMaxFont / 16;

  const sign = interceptRem >= 0 ? '+' : '-';
  const preferredCss = `${Math.abs(interceptRem).toFixed(3)}rem ${sign === '+' ? '+' : '-'} ${slopeVw.toFixed(3)}vw`;
  const preferred =
    interceptRem >= 0
      ? `${interceptRem.toFixed(3)}rem + ${slopeVw.toFixed(3)}vw`
      : `${slopeVw.toFixed(3)}vw - ${Math.abs(interceptRem).toFixed(3)}rem`;

  const cssClamp = `clamp(${minRem.toFixed(3)}rem, ${preferred}, ${maxRem.toFixed(3)}rem)`;
  const twClamp = `text-[clamp(${minRem.toFixed(3)}rem,${preferred.replace(/\s+/g, '')},${maxRem.toFixed(3)}rem)]`;

  return {
    cssClamp,
    twClamp,
    preferredCss,
    slope,
    interceptPx,
    safeMinFont,
    safeMaxFont,
    safeMinVw,
    safeMaxVw,
  };
}

/**
 * Module 05 — Kalkulator Fluid Clamp & Skala Teks:
 * Real frontend utility for generating exact CSS `clamp()` & Tailwind arbitrary classes,
 * paired with a live interactive Viewport Width Simulator (`375px <-> 1440px`).
 */
export const FluidTypographyExhibit: React.FC = () => {
  const { showToast } = useToast();
  const [minFont, setMinFont] = useState<number>(36);
  const [maxFont, setMaxFont] = useState<number>(72);
  const [minVw, setMinVw] = useState<number>(375);
  const [maxVw, setMaxVw] = useState<number>(1440);
  const [simVw, setSimVw] = useState<number>(960);
  const [copiedKind, setCopiedKind] = useState<'css' | 'tailwind' | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const calc = useMemo(
    () => computeFluidClamp(minFont, maxFont, minVw, maxVw),
    [minFont, maxFont, minVw, maxVw],
  );

  const computedFontPx = useMemo(() => {
    const raw = calc.interceptPx + calc.slope * simVw;
    return Math.max(calc.safeMinFont, Math.min(calc.safeMaxFont, raw));
  }, [calc, simVw]);

  const activePreset = CLAMP_PRESETS.find(
    (p) =>
      p.minFont === minFont &&
      p.maxFont === maxFont &&
      p.minVw === minVw &&
      p.maxVw === maxVw,
  );

  const deviceTag =
    simVw <= 520 ? 'Mobile' : simVw <= 1024 ? 'Tablet' : 'Desktop';

  const handleCopy = async (kind: 'css' | 'tailwind') => {
    const payload = kind === 'css' ? `font-size: ${calc.cssClamp};` : calc.twClamp;
    const ok = await copyTextSafely(payload);
    if (ok) {
      setCopiedKind(kind);
      showToast(
        kind === 'css' ? 'CSS clamp() Tersalin' : 'Kelas Tailwind Tersalin',
        payload,
      );
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedKind(null), 1800);
    }
  };

  // Visual preview container width normalized between 38% (375px) and 100% (1440px)
  const previewFramePct = Math.round(
    38 + ((Math.max(375, Math.min(1440, simVw)) - 375) / (1440 - 375)) * 62,
  );

  return (
    <div className="space-y-6">
      {/* 1-Click Presets + Quick Copy */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {CLAMP_PRESETS.map((preset) => {
            const active = activePreset?.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setMinFont(preset.minFont);
                  setMaxFont(preset.maxFont);
                  setMinVw(preset.minVw);
                  setMaxVw(preset.maxVw);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full border font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E5D0AE] text-[#241914] border-[#E5D0AE] font-medium'
                    : 'bg-[#241914]/75 text-[#EFE6D8]/82 border-[#E5D0AE]/20 hover:border-[#E5D0AE]/50 hover:text-[#E5D0AE]'
                }`}
              >
                {preset.label}{' '}
                <span className="opacity-70 tabular-nums">
                  {preset.minFont}–{preset.maxFont}px
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopy('css')}
            className="btn-atelier-primary inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full bg-[#E5D0AE] text-[#241914] hover:bg-[#FAF6F0] font-mono text-[10px] tracking-[0.13em] uppercase font-medium transition-colors cursor-pointer"
          >
            {copiedKind === 'css' ? (
              <Check className="size-3.5 stroke-[2.4]" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            <span>{copiedKind === 'css' ? 'Tersalin' : 'Salin CSS clamp()'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopy('tailwind')}
            className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#E5D0AE]/35 bg-[#241914] text-[#E5D0AE] hover:border-[#E5D0AE] hover:text-[#FAF6F0] font-mono text-[10px] tracking-[0.13em] uppercase transition-colors cursor-pointer"
          >
            {copiedKind === 'tailwind' ? (
              <Check className="size-3.5 stroke-[2.4]" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            <span>{copiedKind === 'tailwind' ? 'Tersalin' : 'Salin Tailwind'}</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid: Parameters + Live Viewport Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 5 Cols: Font & Viewport Controls + Code Output */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-xl bg-[#241914] border border-[#E5D0AE]/18 p-5">
          <div className="space-y-4">
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#C4AB90]">
              PARAMETER SKALA FLUID
            </p>

            <div className="grid grid-cols-2 gap-3.5">
              <label className="space-y-1.5 block">
                <div className="flex justify-between font-mono text-[10px] tracking-[0.12em] uppercase">
                  <span className="text-[#EFE6D8]/80">Min Font</span>
                  <span className="text-[#E5D0AE] tabular-nums">{minFont}px</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={64}
                  step={1}
                  value={minFont}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setMinFont(next);
                    if (next > maxFont) setMaxFont(next);
                  }}
                  className="w-full accent-[#E5D0AE] cursor-pointer"
                />
              </label>

              <label className="space-y-1.5 block">
                <div className="flex justify-between font-mono text-[10px] tracking-[0.12em] uppercase">
                  <span className="text-[#EFE6D8]/80">Max Font</span>
                  <span className="text-[#E5D0AE] tabular-nums">{maxFont}px</span>
                </div>
                <input
                  type="range"
                  min={14}
                  max={96}
                  step={1}
                  value={maxFont}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setMaxFont(next);
                    if (next < minFont) setMinFont(next);
                  }}
                  className="w-full accent-[#E5D0AE] cursor-pointer"
                />
              </label>

              <label className="space-y-1.5 block">
                <div className="flex justify-between font-mono text-[10px] tracking-[0.12em] uppercase">
                  <span className="text-[#EFE6D8]/80">Min Layar</span>
                  <span className="text-[#E5D0AE] tabular-nums">{minVw}px</span>
                </div>
                <input
                  type="range"
                  min={320}
                  max={768}
                  step={5}
                  value={minVw}
                  onChange={(e) => setMinVw(Number(e.target.value))}
                  className="w-full accent-[#E5D0AE] cursor-pointer"
                />
              </label>

              <label className="space-y-1.5 block">
                <div className="flex justify-between font-mono text-[10px] tracking-[0.12em] uppercase">
                  <span className="text-[#EFE6D8]/80">Max Layar</span>
                  <span className="text-[#E5D0AE] tabular-nums">{maxVw}px</span>
                </div>
                <input
                  type="range"
                  min={960}
                  max={1920}
                  step={20}
                  value={maxVw}
                  onChange={(e) => setMaxVw(Number(e.target.value))}
                  className="w-full accent-[#E5D0AE] cursor-pointer"
                />
              </label>
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-[#E5D0AE]/14">
            <div>
              <span className="block font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#C4AB90] mb-1">
                CSS SIAP PAKAI
              </span>
              <pre className="rounded-lg bg-[#1B120E] border border-[#E5D0AE]/12 px-3 py-2 font-mono text-[10.5px] text-[#E5D0AE] overflow-x-auto">
                <code>font-size: {calc.cssClamp};</code>
              </pre>
            </div>

            <div>
              <span className="block font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#C4AB90] mb-1">
                TAILWIND ARBITRARY CLASS
              </span>
              <pre className="rounded-lg bg-[#1B120E] border border-[#E5D0AE]/12 px-3 py-2 font-mono text-[10.5px] text-[#EFE6D8]/90 overflow-x-auto">
                <code>{calc.twClamp}</code>
              </pre>
            </div>
          </div>
        </div>

        {/* Right 7 Cols: Live Interactive Viewport Width Simulator */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-4 rounded-xl bg-[#241914] border border-[#E5D0AE]/18 p-5">
          {/* Interactive Viewport Slider Header */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-[#C4AB90]">
                {simVw <= 520 ? (
                  <Smartphone className="size-3.5 text-[#E5D0AE]" aria-hidden="true" />
                ) : simVw <= 1024 ? (
                  <Tablet className="size-3.5 text-[#E5D0AE]" aria-hidden="true" />
                ) : (
                  <Monitor className="size-3.5 text-[#E5D0AE]" aria-hidden="true" />
                )}
                <span>SIMULATOR LEBAR LAYAR · {deviceTag}</span>
              </div>

              <span className="px-3 py-0.5 rounded-full bg-[#302119] border border-[#E5D0AE]/35 font-mono text-[10.5px] text-[#E5D0AE] tabular-nums">
                {computedFontPx.toFixed(1)}px @ {simVw}px
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSimVw(375)}
                className="font-mono text-[9.5px] text-[#C4AB90] hover:text-[#E5D0AE] tabular-nums cursor-pointer"
              >
                375px
              </button>
              <input
                type="range"
                min={375}
                max={1440}
                step={5}
                value={simVw}
                aria-label="Simulasikan lebar viewport dari 375px sampai 1440px"
                onChange={(e) => setSimVw(Number(e.target.value))}
                className="flex-1 accent-[#E5D0AE] cursor-pointer"
              />
              <button
                type="button"
                onClick={() => setSimVw(1440)}
                className="font-mono text-[9.5px] text-[#C4AB90] hover:text-[#E5D0AE] tabular-nums cursor-pointer"
              >
                1440px
              </button>
            </div>
          </div>

          {/* Live Framed Editorial Specimen Scaling Fluidly */}
          <div className="flex-1 flex items-center justify-center rounded-xl bg-[#1B120E] border border-[#4B3529] p-4 sm:p-6 overflow-hidden">
            <div
              style={{ width: `${previewFramePct}%` }}
              className="mx-auto rounded-xl bg-[#FAF6F0] text-[#241914] border border-[#E5D0AE]/45 p-5 sm:p-6 transition-[width] duration-150 ease-out shadow-md overflow-hidden"
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#8A6D4B]/22 font-mono text-[9px] tracking-[0.16em] uppercase text-[#8A6D4B] tabular-nums">
                <span>PREVIEW · {simVw}PX</span>
                <span>{computedFontPx.toFixed(1)}PX</span>
              </div>

              <p
                style={{
                  fontSize: `${computedFontPx.toFixed(2)}px`,
                  lineHeight: computedFontPx >= 32 ? 1.12 : 1.55,
                }}
                className={
                  computedFontPx >= 24
                    ? 'font-serif font-light tracking-tight text-[#241914] break-words'
                    : 'font-sans text-[#302119] break-words'
                }
              >
                {activePreset?.sampleHeading ?? 'Tipografi Editorial Mengalir Halus'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#C4AB90] tabular-nums">
            <span>Rentang: {(calc.safeMinFont / 16).toFixed(2)}rem → {(calc.safeMaxFont / 16).toFixed(2)}rem</span>
            <span>Slope: {(calc.slope * 100).toFixed(2)}vw</span>
          </div>
        </div>
      </div>
    </div>
  );
};
