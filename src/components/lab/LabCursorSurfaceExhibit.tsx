import React, { useState } from 'react';
import { Copy, Eye, FileText, Gamepad2, MousePointerClick, ShieldCheck, Sparkles } from 'lucide-react';
import { useSpecularBorder } from '@/hooks/useSpecularBorder';

const CURSOR_ZONES = [
  {
    id: 'inspect',
    label: 'Inspeksi ↗',
    cursorLabel: 'Inspeksi ↗',
    caption: 'Kartu karya & pratinjau studi kasus',
    icon: Eye,
  },
  {
    id: 'pdf',
    label: 'Buka PDF',
    cursorLabel: 'Buka PDF',
    caption: 'Sertifikat & company profile resmi',
    icon: FileText,
  },
  {
    id: 'copy',
    label: 'Salin',
    cursorLabel: 'Salin',
    caption: 'Salin email, hex warna & tautan cepat',
    icon: Copy,
  },
  {
    id: 'play',
    label: 'Main ▸',
    cursorLabel: 'Main ▸',
    caption: 'Arena game & simulasi interaktif',
    icon: Gamepad2,
  },
] as const;

export const LabCursorSurfaceExhibit: React.FC = () => {
  const [polarity, setPolarity] = useState<'dark' | 'light'>('dark');
  const [lastTapped, setLastTapped] = useState<string>('Inspeksi ↗');
  const [magneticClicks, setMagneticClicks] = useState<number>(0);
  const [magneticDelta, setMagneticDelta] = useState<{ dx: number; dy: number }>({
    dx: 0,
    dy: 0,
  });
  const [specularCoords, setSpecularCoords] = useState<{ x: number; y: number }>({
    x: 120,
    y: 48,
  });
  const specularProps = useSpecularBorder();

  const isLight = polarity === 'light';

  const handleMagneticMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ry = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    const dx = Number(Math.max(-4, Math.min(4, rx * 4)).toFixed(1));
    const dy = Number(Math.max(-4, Math.min(4, ry * 4)).toFixed(1));
    setMagneticDelta({ dx, dy });
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Live Dark/Light Polarity Stage + Real-Time Magnetic Pull dx/dy Pad */}
      <div className="rounded-2xl border border-[#E5D0AE]/20 overflow-hidden">
        <div className="bg-[#241914] px-4 py-3 border-b border-[#E5D0AE]/14 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-[#E5D0AE]">
            <MousePointerClick className="size-3.5" aria-hidden="true" />
            <span>PRECISION RETICLE · MAGNETIC PULL &amp; CLICK RIPPLE</span>
          </div>

          <div
            role="group"
            aria-label="Pilih polaritas permukaan kursor"
            className="inline-flex items-center gap-1 rounded-full bg-[#1B120E] border border-[#E5D0AE]/22 p-0.5"
          >
            {(
              [
                { id: 'dark', label: 'Gelap #241914' },
                { id: 'light', label: 'Terang #FAF6F0' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPolarity(opt.id)}
                aria-pressed={polarity === opt.id}
                className={`min-h-[34px] px-3 py-1 rounded-full font-mono text-[9.5px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                  polarity === opt.id
                    ? 'bg-[#E5D0AE] text-[#241914] font-medium'
                    : 'text-[#C4AB90] hover:text-[#FAF6F0]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div
          data-cursor-tone={polarity}
          className={`p-4 sm:p-6 transition-colors duration-300 space-y-4 ${
            isLight ? 'bg-[#FAF6F0] text-[#241914]' : 'bg-[#241914] text-[#FAF6F0]'
          }`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {CURSOR_ZONES.map((zone) => {
              const Icon = zone.icon;
              const isSelected = lastTapped === zone.label;
              return (
                <button
                  key={zone.id}
                  type="button"
                  data-cursor-label={zone.cursorLabel}
                  onClick={() => setLastTapped(zone.label)}
                  onMouseEnter={() => setLastTapped(zone.label)}
                  className={`group text-left rounded-xl p-4 border transition-colors cursor-pointer min-h-[112px] flex flex-col justify-between gap-3 ${
                    isLight
                      ? isSelected
                        ? 'bg-[#EFE6D8] border-[#8A6D4B] text-[#241914]'
                        : 'bg-[#FDFBF7] border-[#8A6D4B]/26 text-[#241914] hover:border-[#8A6D4B]'
                      : isSelected
                        ? 'bg-[#3A281F] border-[#E5D0AE]/60 text-[#FAF6F0]'
                        : 'bg-[#302119] border-[#E5D0AE]/18 text-[#FAF6F0] hover:border-[#E5D0AE]/45'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`size-8 rounded-lg flex items-center justify-center border ${
                        isLight
                          ? 'bg-[#FAF6F0] border-[#8A6D4B]/28 text-[#654B39]'
                          : 'bg-[#241914] border-[#E5D0AE]/25 text-[#E5D0AE]'
                      }`}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span
                      className={`font-mono text-[9.5px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-full border ${
                        isLight
                          ? 'border-[#8A6D4B]/30 text-[#654B39]'
                          : 'border-[#E5D0AE]/28 text-[#E5D0AE]'
                      }`}
                    >
                      {zone.label}
                    </span>
                  </div>
                  <p
                    className={`font-sans text-xs leading-snug ${
                      isLight ? 'text-[#302119]/82' : 'text-[#EFE6D8]/78'
                    }`}
                  >
                    {zone.caption}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Live Magnetic Pull (4px) + Coordinate Telemetry Strip */}
          <div
            className={`pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 ${
              isLight ? 'border-[#8A6D4B]/18' : 'border-[#E5D0AE]/14'
            }`}
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[10px] tracking-[0.14em] uppercase tabular-nums">
              <span className={isLight ? 'text-[#654B39]' : 'text-[#C4AB90]'}>
                LABEL:{' '}
                <strong className={isLight ? 'text-[#241914]' : 'text-[#E5D0AE]'}>
                  {lastTapped}
                </strong>
              </span>
              <span className={isLight ? 'text-[#654B39]' : 'text-[#C4AB90]'}>
                MAGNETIS:{' '}
                <strong className={isLight ? 'text-[#241914]' : 'text-[#E5D0AE]'}>
                  dx {magneticDelta.dx >= 0 ? `+${magneticDelta.dx}` : magneticDelta.dx}px · dy{' '}
                  {magneticDelta.dy >= 0 ? `+${magneticDelta.dy}` : magneticDelta.dy}px
                </strong>
              </span>
            </div>

            <button
              type="button"
              data-magnetic="true"
              onPointerMove={handleMagneticMove}
              onPointerLeave={() => setMagneticDelta({ dx: 0, dy: 0 })}
              onClick={() => setMagneticClicks((c) => c + 1)}
              className={`self-start sm:self-auto inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full border font-mono text-[10px] tracking-[0.14em] uppercase cursor-pointer transition-colors ${
                isLight
                  ? 'bg-[#241914] text-[#FAF6F0] border-[#241914]'
                  : 'bg-[#E5D0AE] text-[#241914] border-[#E5D0AE] font-medium'
              }`}
            >
              <span>Uji Tarikan 4px &amp; Riak Klik</span>
              <span className="tabular-nums opacity-80">({magneticClicks})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Anti-Jitter ("Anti-Gempa") Card Lab + Interactive Specular Border */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 surface-inset-well rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE]">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              <span>LAB KARTU ANTI-GETAR (&ldquo;ANTI-GEMPA&rdquo;)</span>
            </span>
            <span className="font-mono text-[9px] text-[#C4AB90]">ARAHKAN KE TEPI BAWAH</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-xl border border-[#654B39]/55 bg-[#241914] p-4 space-y-2.5">
              <span className="inline-block px-2 py-0.5 rounded-full bg-[#302119] border border-[#C29868]/40 font-mono text-[9px] tracking-[0.12em] uppercase text-[#C4AB90]">
                Hitbox Bergeser (Getar)
              </span>
              <p className="font-serif text-base text-[#FAF6F0]">
                Parent ikut melompat saat hover
              </p>
              <div className="h-10 rounded-lg border border-dashed border-[#8A6D4B]/55 bg-[#1B120E] flex items-center justify-center px-3">
                <span className="font-mono text-[9.5px] text-[#E5D0AE]/80 animate-bounce motion-reduce:animate-none">
                  ↑↓ Tepi hitbox keluar-masuk kursor
                </span>
              </div>
              <p className="font-sans text-[11px] text-[#C4AB90] leading-relaxed">
                Jika kotak pemicu hover naik 8px, kursor di tepi bawah langsung kehilangan hover lalu bergetar bolak-balik.
              </p>
            </div>

            <div className="group/stable relative rounded-xl">
              <div className="rounded-xl border border-[#E5D0AE]/30 bg-[#302119] p-4 space-y-2.5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/stable:-translate-y-0.5 motion-reduce:transform-none">
                <span className="inline-block px-2 py-0.5 rounded-full bg-[#E5D0AE]/15 border border-[#E5D0AE]/40 font-mono text-[9px] tracking-[0.12em] uppercase text-[#E5D0AE]">
                  Hover Parent, Move Child (-2px)
                </span>
                <p className="font-serif text-base text-[#FAF6F0]">
                  Hitbox diam, visual terangkat halus
                </p>
                <div className="h-10 rounded-lg border border-[#E5D0AE]/22 bg-[#241914] flex items-center justify-center px-3">
                  <span className="font-mono text-[9.5px] text-[#E5D0AE]">
                    Stabil 0 getar di semua sisi kartu
                  </span>
                </div>
                <p className="font-sans text-[11px] text-[#EFE6D8]/78 leading-relaxed">
                  Wrapper luar tetap diam sebagai zona hitbox, sedangkan permukaan dalam bergeser halus 2px saja.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Specular Champagne Border Surface */}
        <div
          {...specularProps}
          onPointerMove={(e) => {
            if ('onPointerMove' in specularProps && specularProps.onPointerMove) {
              specularProps.onPointerMove(e);
            }
            const rect = e.currentTarget.getBoundingClientRect();
            setSpecularCoords({
              x: Math.round(e.clientX - rect.left),
              y: Math.round(e.clientY - rect.top),
            });
          }}
          className="lg:col-span-5 surface-dossier-folio specular-card rounded-2xl p-5 flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE]">
              <Sparkles className="size-3.5" aria-hidden="true" />
              <span>SPECULAR CHAMPAGNE BORDER</span>
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-light text-[#FAF6F0]">
              Kilau Tepi Mengikuti Kursor
            </h3>
            <p className="font-sans text-xs sm:text-[13px] text-[#EFE6D8]/80 leading-relaxed">
              Gerakkan kursor melintasi bingkai kartu ini. Koordinat `--sx` &amp; `--sy` ditulis langsung ke variabel CSS tanpa memicu re-render React.
            </p>
          </div>

          <div className="surface-inset-well rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 font-mono text-[10.5px] tracking-[0.14em] uppercase tabular-nums">
            <span className="text-[#C4AB90]">POSISI KILAU</span>
            <span className="text-[#E5D0AE]">
              --sx: {specularCoords.x}px · --sy: {specularCoords.y}px
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
