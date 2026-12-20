import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, CheckCircle2, XCircle } from 'lucide-react';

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
    bg: '#211814',
    fg: '#DFC8A6',
    note: 'Kombinasi utama Hero & aksen judul AFLAN DOSSIER.',
  },
  {
    id: 'ivory-bronze',
    label: 'Ivory × Warm Bronze',
    bg: '#F6F1E9',
    fg: '#654B39',
    note: 'Teks tubuh di halaman terang seperti /about dan /contact.',
  },
  {
    id: 'walnut-almond',
    label: 'Walnut × Almond Cream',
    bg: '#33241C',
    fg: '#EAE0D0',
    note: 'Kartu proyek gelap yang tetap ringan dibaca lama.',
  },
  {
    id: 'low-contrast-bug',
    label: 'Bug Kontras Rendah',
    bg: '#33241C',
    fg: '#654B39',
    note: 'Contoh temuan QA yang gagal standar AA Normal.',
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

function channelLuminance(c8: number): number {
  const s = c8 / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/**
 * Exact WCAG 2.1 relative luminance & contrast ratio formula:
 * (L_lighter + 0.05) / (L_darker + 0.05)
 */
function calculateWcagContrast(fgHex: string, bgHex: string): number {
  const [fr, fg, fb] = hexToRgb(fgHex);
  const [br, bg, bb] = hexToRgb(bgHex);
  const l1 =
    0.2126 * channelLuminance(fr) +
    0.7152 * channelLuminance(fg) +
    0.0722 * channelLuminance(fb);
  const l2 =
    0.2126 * channelLuminance(br) +
    0.7152 * channelLuminance(bg) +
    0.0722 * channelLuminance(bb);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export const WcagContrastExhibit: React.FC = () => {
  const [bgHex, setBgHex] = useState<string>('#211814');
  const [fgHex, setFgHex] = useState<string>('#DFC8A6');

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

  return (
    <div className="space-y-6">
      {/* Preset Pills */}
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
                    ? 'bg-[#DFC8A6] text-[#211814] border-[#DFC8A6] font-medium'
                    : 'bg-[#211814]/70 text-[#EAE0D0]/82 border-[#DFC8A6]/20 hover:border-[#DFC8A6]/50 hover:text-[#DFC8A6]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="inline-flex items-center -space-x-1"
                >
                  <span
                    style={{ backgroundColor: preset.bg }}
                    className="size-3 rounded-full border border-[#DFC8A6]/40"
                  />
                  <span
                    style={{ backgroundColor: preset.fg }}
                    className="size-3 rounded-full border border-[#DFC8A6]/40"
                  />
                </span>
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleSwap}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#DFC8A6]/32 bg-[#211814]/75 text-[#DFC8A6] hover:bg-[#DFC8A6] hover:text-[#211814] font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors cursor-pointer"
        >
          <ArrowLeftRight className="size-3.5" aria-hidden="true" />
          <span>Tukar Warna</span>
        </button>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 5 Cols: Pickers + Score + WCAG Badges */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-5 rounded-xl bg-[#211814] border border-[#DFC8A6]/18 p-5">
          <div className="grid grid-cols-2 gap-3">
            <label className="rounded-xl bg-[#2A1F1A] border border-[#DFC8A6]/18 p-3 space-y-2 cursor-pointer">
              <span className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#C2AA91]">
                Latar (Background)
              </span>
              <div className="flex items-center gap-2.5">
                <input
                  type="color"
                  value={bgHex}
                  onChange={(e) => setBgHex(e.target.value)}
                  aria-label="Pilih warna latar"
                  className="size-8 rounded-md bg-transparent border border-[#DFC8A6]/30 cursor-pointer shrink-0"
                />
                <span className="font-mono text-xs uppercase text-[#F6F1E9] tabular-nums">
                  {bgHex.toUpperCase()}
                </span>
              </div>
            </label>

            <label className="rounded-xl bg-[#2A1F1A] border border-[#DFC8A6]/18 p-3 space-y-2 cursor-pointer">
              <span className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#C2AA91]">
                Teks (Foreground)
              </span>
              <div className="flex items-center gap-2.5">
                <input
                  type="color"
                  value={fgHex}
                  onChange={(e) => setFgHex(e.target.value)}
                  aria-label="Pilih warna teks"
                  className="size-8 rounded-md bg-transparent border border-[#DFC8A6]/30 cursor-pointer shrink-0"
                />
                <span className="font-mono text-xs uppercase text-[#F6F1E9] tabular-nums">
                  {fgHex.toUpperCase()}
                </span>
              </div>
            </label>
          </div>

          {/* Exact Ratio Readout */}
          <div className="rounded-xl bg-[#18110E] border border-[#DFC8A6]/14 p-4 flex items-baseline justify-between gap-3">
            <div>
              <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#C2AA91]">
                RASIO KONTRAS WCAG 2.1
              </span>
              <p className="font-serif text-4xl sm:text-5xl font-light text-[#DFC8A6] tabular-nums mt-1">
                {ratio.toFixed(2)} : 1
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase border ${
                passAaNormal
                  ? 'border-[#DFC8A6]/50 bg-[#DFC8A6]/14 text-[#DFC8A6]'
                  : 'border-[#B08960]/60 bg-[#7A2029]/45 text-[#F6F1E9]'
              }`}
            >
              {passAaa ? 'AAA Aman' : passAaNormal ? 'AA Lolos' : 'Perlu Revisi'}
            </span>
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
                    ? 'bg-[#2A1F1A] border-[#DFC8A6]/30 text-[#F6F1E9]'
                    : 'bg-[#211814] border-[#7A2029]/55 text-[#EAE0D0]/70'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[9.5px] tracking-[0.12em] uppercase">
                    {tier.label}
                  </span>
                  {tier.ok ? (
                    <CheckCircle2 className="size-3.5 text-[#DFC8A6] shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="size-3.5 text-[#C56C74] shrink-0" aria-hidden="true" />
                  )}
                </div>
                <div className="flex items-center justify-between font-mono text-[9px] tabular-nums">
                  <span className="text-[#C2AA91]">{tier.req}</span>
                  <span className={tier.ok ? 'text-[#DFC8A6]' : 'text-[#E39BA2]'}>
                    {tier.ok ? 'LOLOS' : 'GAGAL'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 7 Cols: Live Realistic Miniature UI Component Preview */}
        <div
          style={{ backgroundColor: bgHex, color: fgHex }}
          className="lg:col-span-7 rounded-xl border border-[#DFC8A6]/22 p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors duration-200"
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
                : 'Contoh paragraf ukuran normal (14–16px). Standar WCAG AA mensyaratkan rasio minimal 4.5 : 1 agar tetap nyaman dibaca di layar HP maupun monitor.'}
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
