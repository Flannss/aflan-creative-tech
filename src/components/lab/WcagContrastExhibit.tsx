import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, Check, CheckCircle2, Copy, Sparkles, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { copyTextSafely } from '@/utils/clipboard';

interface PalettePreset {
  id: string;
  label: string;
  bg: string;
  fg: string;
  note: string;
}

const PALETTE_PRESETS: readonly PalettePreset[] = [
  {
    id: 'espresso-champagne',
    label: 'Espresso × Champagne',
    bg: '#241914',
    fg: '#E5D0AE',
    note: 'Kombinasi utama Hero & aksen judul AFLAN DOSSIER.',
  },
  {
    id: 'ivory-bronze',
    label: 'Ivory × Warm Bronze',
    bg: '#FAF6F0',
    fg: '#654B39',
    note: 'Teks tubuh di halaman terang seperti /about dan /contact.',
  },
  {
    id: 'walnut-almond',
    label: 'Walnut × Almond Sand',
    bg: '#3A281F',
    fg: '#EFE6D8',
    note: 'Kartu proyek gelap yang tetap ringan dibaca lama.',
  },
  {
    id: 'low-contrast-bug',
    label: 'Bug Kontras Rendah',
    bg: '#3A281F',
    fg: '#7A5D47',
    note: 'Contoh temuan QA yang gagal AA Normal — coba tombol Auto-Fix AA/AAA.',
  },
] as const;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return [0, 0, 0];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function rgbToHsl(r8: number, g8: number, b8: number): [number, number, number] {
  const r = r8 / 255;
  const g = g8 / 255;
  const b = b8 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = l * 255;
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (tIn: number) => {
    let t = tIn;
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [hue2rgb(h + 1 / 3) * 255, hue2rgb(h) * 255, hue2rgb(h - 1 / 3) * 255];
}

function channelLuminance(c8: number): number {
  const s = c8 / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

function calculateWcagContrast(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Mathematically adjusts foreground lightness (preserving hue) until it hits
 * `targetRatio` (`4.5` for AA or `7.0` for AAA) against `bgHex`.
 */
function solveForegroundForContrast(
  fgHex: string,
  bgHex: string,
  targetRatio: number,
): string {
  if (calculateWcagContrast(fgHex, bgHex) >= targetRatio) {
    return fgHex.toUpperCase();
  }
  const [h, s, startL] = rgbToHsl(...hexToRgb(fgHex));
  const bgLum = relativeLuminance(bgHex);

  const searchDir = (dir: 1 | -1): { hex: string; ratio: number; dist: number } => {
    let lo = dir === 1 ? startL : 0;
    let hi = dir === 1 ? 1 : startL;
    let bestHex = dir === 1 ? '#FFFFFF' : '#000000';
    let bestRatio = calculateWcagContrast(bestHex, bgHex);

    for (let i = 0; i < 18; i += 1) {
      const mid = (lo + hi) * 0.5;
      const candidateHex = rgbToHex(...hslToRgb(h, s, mid));
      const r = calculateWcagContrast(candidateHex, bgHex);
      if (r >= targetRatio) {
        bestHex = candidateHex;
        bestRatio = r;
        if (dir === 1) hi = mid;
        else lo = mid;
      } else if (dir === 1) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    const finalL = rgbToHsl(...hexToRgb(bestHex))[2];
    return { hex: bestHex, ratio: bestRatio, dist: Math.abs(finalL - startL) };
  };

  const lighter = searchDir(1);
  const darker = searchDir(-1);
  const preferLighter = bgLum < 0.35;

  if (preferLighter && lighter.ratio >= targetRatio) return lighter.hex;
  if (!preferLighter && darker.ratio >= targetRatio) return darker.hex;
  if (lighter.ratio >= targetRatio && darker.ratio >= targetRatio) {
    return lighter.dist <= darker.dist ? lighter.hex : darker.hex;
  }
  return lighter.ratio >= darker.ratio ? lighter.hex : darker.hex;
}

export const WcagContrastExhibit: React.FC = () => {
  const { showToast } = useToast();
  const [bgHex, setBgHex] = useState<string>('#241914');
  const [fgHex, setFgHex] = useState<string>('#E5D0AE');
  const [copiedCss, setCopiedCss] = useState<boolean>(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const ratio = useMemo(() => calculateWcagContrast(fgHex, bgHex), [fgHex, bgHex]);
  const passAaNormal = ratio >= 4.5;
  const passAaLarge = ratio >= 3.0;
  const passAaa = ratio >= 7.0;

  const activePreset = PALETTE_PRESETS.find(
    (p) =>
      p.bg.toLowerCase() === bgHex.toLowerCase() &&
      p.fg.toLowerCase() === fgHex.toLowerCase(),
  );

  const handleSwap = () => {
    setBgHex(fgHex);
    setFgHex(bgHex);
  };

  const handleAutoFix = (target: 4.5 | 7.0) => {
    const solved = solveForegroundForContrast(fgHex, bgHex, target);
    setFgHex(solved);
    const nextRatio = calculateWcagContrast(solved, bgHex);
    showToast(
      target === 7.0 ? 'Auto-Fix ke AAA Selesai' : 'Auto-Fix ke AA Selesai',
      `Teks disesuaikan ke ${solved} (${nextRatio.toFixed(2)}:1)`,
    );
  };

  const handleCopyCssVars = async () => {
    const snippet = `:root {\n  --surface-bg: ${bgHex.toUpperCase()};\n  --surface-fg: ${fgHex.toUpperCase()}; /* WCAG ${ratio.toFixed(2)}:1 */\n}`;
    const ok = await copyTextSafely(snippet);
    if (ok) {
      setCopiedCss(true);
      showToast('Variabel CSS Tersalin', `--surface-bg & --surface-fg (${ratio.toFixed(2)}:1)`);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedCss(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      {/* Presets + Swap + Copy CSS */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {PALETTE_PRESETS.map((preset) => {
            const isSelected = activePreset?.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setBgHex(preset.bg);
                  setFgHex(preset.fg);
                }}
                className={`inline-flex items-center gap-2 min-h-[38px] px-3.5 py-1.5 rounded-full border font-mono text-[10.5px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#E5D0AE] text-[#241914] border-[#E5D0AE] font-medium'
                    : 'bg-[#241914]/75 text-[#EFE6D8]/82 border-[#E5D0AE]/20 hover:border-[#E5D0AE]/50 hover:text-[#E5D0AE]'
                }`}
              >
                <span aria-hidden="true" className="inline-flex items-center -space-x-1">
                  <span
                    style={{ backgroundColor: preset.bg }}
                    className="size-3 rounded-full border border-[#E5D0AE]/40"
                  />
                  <span
                    style={{ backgroundColor: preset.fg }}
                    className="size-3 rounded-full border border-[#E5D0AE]/40"
                  />
                </span>
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSwap}
            className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#E5D0AE]/32 bg-[#241914]/80 text-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="size-3.5" aria-hidden="true" />
            <span>Tukar</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyCssVars()}
            className="btn-atelier-primary inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full bg-[#E5D0AE] text-[#241914] hover:bg-[#FAF6F0] font-mono text-[10px] tracking-[0.14em] uppercase font-medium transition-colors cursor-pointer"
          >
            {copiedCss ? (
              <Check className="size-3.5 stroke-[2.4]" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            <span>{copiedCss ? 'Tersalin' : 'Salin Variabel CSS'}</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-xl bg-[#241914] border border-[#E5D0AE]/18 p-5">
          <div className="grid grid-cols-2 gap-3">
            <label className="rounded-xl bg-[#302119] border border-[#E5D0AE]/18 p-3 space-y-2 cursor-pointer">
              <span className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#C4AB90]">
                Latar (BG)
              </span>
              <div className="flex items-center gap-2.5">
                <input
                  type="color"
                  value={bgHex}
                  onChange={(e) => setBgHex(e.target.value)}
                  aria-label="Pilih warna latar"
                  className="size-8 rounded-md bg-transparent border border-[#E5D0AE]/30 cursor-pointer shrink-0"
                />
                <span className="font-mono text-xs uppercase text-[#FAF6F0] tabular-nums">
                  {bgHex.toUpperCase()}
                </span>
              </div>
            </label>

            <label className="rounded-xl bg-[#302119] border border-[#E5D0AE]/18 p-3 space-y-2 cursor-pointer">
              <span className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#C4AB90]">
                Teks (FG)
              </span>
              <div className="flex items-center gap-2.5">
                <input
                  type="color"
                  value={fgHex}
                  onChange={(e) => setFgHex(e.target.value)}
                  aria-label="Pilih warna teks"
                  className="size-8 rounded-md bg-transparent border border-[#E5D0AE]/30 cursor-pointer shrink-0"
                />
                <span className="font-mono text-xs uppercase text-[#FAF6F0] tabular-nums">
                  {fgHex.toUpperCase()}
                </span>
              </div>
            </label>
          </div>

          <div className="rounded-xl bg-[#1B120E] border border-[#E5D0AE]/14 p-4 flex items-baseline justify-between gap-3">
            <div>
              <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#C4AB90]">
                RASIO KONTRAS WCAG 2.1
              </span>
              <p className="font-serif text-4xl sm:text-5xl font-light text-[#E5D0AE] tabular-nums mt-1">
                {ratio.toFixed(2)} : 1
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase border ${
                passAaNormal
                  ? 'border-[#E5D0AE]/50 bg-[#E5D0AE]/14 text-[#E5D0AE]'
                  : 'border-[#C29868]/60 bg-[#7A2029]/45 text-[#FAF6F0]'
              }`}
            >
              {passAaa ? 'AAA Aman' : passAaNormal ? 'AA Lolos' : 'Perlu Revisi'}
            </span>
          </div>

          {/* 1-Click Mathematical Auto-Fix Bar */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={passAaNormal}
              onClick={() => handleAutoFix(4.5)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E5D0AE]/35 bg-[#302119] text-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] disabled:opacity-45 disabled:cursor-not-allowed font-mono text-[10px] tracking-[0.13em] uppercase transition-colors cursor-pointer"
            >
              <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Auto-Fix ke AA</span>
            </button>
            <button
              type="button"
              disabled={passAaa}
              onClick={() => handleAutoFix(7.0)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E5D0AE]/35 bg-[#302119] text-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] disabled:opacity-45 disabled:cursor-not-allowed font-mono text-[10px] tracking-[0.13em] uppercase transition-colors cursor-pointer"
            >
              <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Auto-Fix ke AAA</span>
            </button>
          </div>

          {/* Live 3-Tier Pass/Fail Badges */}
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { label: 'AA Normal', req: '≥ 4.5', ok: passAaNormal },
                { label: 'AA Besar', req: '≥ 3.0', ok: passAaLarge },
                { label: 'AAA', req: '≥ 7.0', ok: passAaa },
              ] as const
            ).map((tier) => (
              <div
                key={tier.label}
                className={`rounded-lg border p-2.5 space-y-1 ${
                  tier.ok
                    ? 'bg-[#302119] border-[#E5D0AE]/30 text-[#FAF6F0]'
                    : 'bg-[#241914] border-[#7A2029]/55 text-[#EFE6D8]/70'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[9.5px] tracking-[0.12em] uppercase">
                    {tier.label}
                  </span>
                  {tier.ok ? (
                    <CheckCircle2 className="size-3.5 text-[#E5D0AE] shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="size-3.5 text-[#D97C84] shrink-0" aria-hidden="true" />
                  )}
                </div>
                <div className="flex items-center justify-between font-mono text-[9px] tabular-nums">
                  <span className="text-[#C4AB90]">{tier.req}</span>
                  <span className={tier.ok ? 'text-[#E5D0AE]' : 'text-[#E39BA2]'}>
                    {tier.ok ? 'LOLOS' : 'GAGAL'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 7 Cols: Live Realistic Component Preview */}
        <div
          style={{ backgroundColor: bgHex, color: fgHex }}
          className="lg:col-span-7 rounded-xl border border-[#E5D0AE]/22 p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors duration-200"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.18em] uppercase opacity-80">
              <span>PRATINJAU KOMPONEN NYATA</span>
              <span className="tabular-nums">{ratio.toFixed(1)} : 1</span>
            </div>

            <h3 className="font-serif text-2xl sm:text-3xl font-light leading-tight">
              Teks judul harus langsung terbaca jelas tanpa bikin mata lelah.
            </h3>

            <p className="font-sans text-sm sm:text-base leading-relaxed opacity-92 max-w-xl">
              {activePreset
                ? activePreset.note
                : 'Contoh paragraf ukuran normal (14–16px). Klik Auto-Fix ke AA atau AAA untuk menyelaraskan kecerahan teks secara matematis sambil menjaga rona warna.'}
            </p>
          </div>

          <div
            style={{ borderColor: `${fgHex}33` }}
            className="pt-5 border-t flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                style={{ backgroundColor: fgHex, color: bgHex }}
                className="inline-flex items-center px-4 py-2 rounded-full font-mono text-[10.5px] tracking-[0.15em] uppercase font-medium"
              >
                Tombol Utama
              </span>
              <span
                style={{ borderColor: fgHex }}
                className="inline-flex items-center px-4 py-2 rounded-full border font-mono text-[10.5px] tracking-[0.15em] uppercase"
              >
                Tombol Sekunder
              </span>
            </div>

            <span className="font-mono text-[10px] tracking-[0.14em] uppercase opacity-75">
              16px Body · 11px Label
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
