import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Copy, Layers, Palette, Type } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { copyTextSafely } from '@/utils/clipboard';
import { EASE_LUXURY } from '@/utils/motion';

const PALETTE_DECK = [
  { name: 'Roasted Espresso', hex: '#241914', role: 'Kanvas Gelap Utama', textDark: false },
  { name: 'Smoked Umber', hex: '#302119', role: 'Permukaan Sekunder', textDark: false },
  { name: 'Porcelain Ivory', hex: '#FAF6F0', role: 'Kanvas Terang Utama', textDark: true },
  { name: 'Warm Almond', hex: '#EFE6D8', role: 'Latar Editorial Hangat', textDark: true },
  { name: 'Brushed Champagne', hex: '#E5D0AE', role: 'Aksen & Sorotan Utama', textDark: true },
  { name: 'Warm Brass', hex: '#C29868', role: 'Garis & Detail Logam', textDark: true },
  { name: 'Burgundy Micro', hex: '#8C2430', role: 'Aksen Mikro Terbatas', textDark: false },
] as const;

const SEMANTIC_TOKENS = [
  {
    name: 'Live / Terverifikasi',
    hex: '#7FB08E',
    cssVar: '--semantic-live',
    rule: 'Status ketersediaan aktif & produk live (maks 1 titik 6px tajam per layar).',
  },
  {
    name: 'Prototipe / WIP',
    hex: '#D9A86C',
    cssVar: '--semantic-wip',
    rule: 'Khusus prototipe simulasi konsep (RuangHijau SR-001) & status draf.',
  },
  {
    name: 'NDA / Galat Validasi',
    hex: '#C4515E',
    cssVar: '--semantic-nda',
    rule: 'Hanya untuk badge NDA (ASIS Builder), peringatan, dan galat formulir.',
  },
] as const;

const MATERIAL_SURFACES = [
  {
    id: 'bevel',
    label: 'Atelier Bevel',
    className: 'surface-atelier-bevel text-[#FAF6F0]',
    stageBg: 'bg-[#241914]',
    cssToken: '.surface-atelier-bevel',
    layers: ['Gradasi #34241C → #271B15', 'Inset 1px Champagne atas', 'Permukaan solid 120 FPS'],
    note: 'Dipakai untuk panggung utama, kartu hero, dan panel interaktif gelap.',
  },
  {
    id: 'inset',
    label: 'Inset Well',
    className: 'surface-inset-well text-[#FAF6F0]',
    stageBg: 'bg-[#302119]',
    cssToken: '.surface-inset-well',
    layers: ['Cekungan #1B120E', 'Inner shadow atas halus', 'Rim bawah 16% Champagne'],
    note: 'Dipakai untuk wadah tab, pratinjau indeks, dan elemen yang tertanam ke dalam.',
  },
  {
    id: 'folio',
    label: 'Dossier Folio',
    className: 'surface-dossier-folio text-[#FAF6F0]',
    stageBg: 'bg-[#241914]',
    cssToken: '.surface-dossier-folio',
    layers: ['Pelat arsip cokelat hangat', 'Garis kilau atas dinamis', 'Kontras tinggi untuk PDF'],
    note: 'Dipakai untuk kartu sertifikat di /honors dan katalog karya pilihan.',
  },
  {
    id: 'stationery',
    label: 'Warm Stationery',
    className: 'surface-warm-stationery text-[#241914]',
    stageBg: 'bg-[#EFE6D8]',
    cssToken: '.surface-warm-stationery',
    layers: ['Kertas porselen #FDFBF7', 'Border perunggu 22%', 'Garis atas emas 2px saat hover'],
    note: 'Dipakai untuk catatan bacaan, profil studi kasus, dan biodata ringan.',
  },
] as const;

export const LabDesignSystemExhibit: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { showToast } = useToast();
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [activeSurfaceId, setActiveSurfaceId] = useState<(typeof MATERIAL_SURFACES)[number]['id']>(
    'bevel',
  );
  const [typeScale, setTypeScale] = useState<'compact' | 'editorial' | 'display'>('editorial');
  const timerRef = useRef<number | null>(null);

  const activeSurface =
    MATERIAL_SURFACES.find((s) => s.id === activeSurfaceId) ?? MATERIAL_SURFACES[0];

  const handleCopyHex = async (hex: string, name: string) => {
    const ok = await copyTextSafely(hex);
    if (ok) {
      setCopiedHex(hex);
      showToast('Kode Warna Tersalin', `${name} · ${hex}`);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopiedHex(null), 1700);
    }
  };

  const scaleSizes = {
    compact: { heading: 'text-xl sm:text-2xl', body: 'text-xs', mono: 'text-[10px]' },
    editorial: { heading: 'text-2xl sm:text-3xl', body: 'text-sm', mono: 'text-[11px]' },
    display: { heading: 'text-3xl sm:text-4xl', body: 'text-base', mono: 'text-xs' },
  }[typeScale];

  return (
    <div className="space-y-6">
      {/* 1. Quiet-Luxury Color Palette Deck (1-Click Copy Hex) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE]">
            <Palette className="size-3.5" aria-hidden="true" />
            <span>PALET ROASTED CHOCOLATE · KLIK UNTUK SALIN HEX</span>
          </span>
          <span className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#C4AB90]">
            0 ABU-ABU NETRAL
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5">
          {PALETTE_DECK.map((swatch) => {
            const isCopied = copiedHex === swatch.hex;
            return (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => void handleCopyHex(swatch.hex, swatch.name)}
                data-cursor-label="Salin"
                className="group text-left rounded-xl overflow-hidden border border-[#E5D0AE]/22 bg-[#241914] hover:border-[#E5D0AE]/60 transition-colors cursor-pointer"
              >
                <div
                  style={{ backgroundColor: swatch.hex }}
                  className="h-14 sm:h-16 p-2 flex items-end justify-between border-b border-[#241914]/15"
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    {isCopied ? (
                      <motion.span
                        key="ok"
                        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(2px)' }}
                        animate={{ opacity: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16, ease: EASE_LUXURY }}
                        className={`inline-flex items-center gap-1 font-mono text-[9px] tracking-[0.12em] uppercase font-semibold ${
                          swatch.textDark ? 'text-[#241914]' : 'text-[#FAF6F0]'
                        }`}
                      >
                        <svg viewBox="0 0 16 16" className="size-3" fill="none" aria-hidden="true">
                          <motion.path
                            d="M3 8.5 L6.5 11.8 L13 4.8"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={prefersReducedMotion ? false : { pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.2 }}
                          />
                        </svg>
                        <span>Tersalin</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key="hex"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className={`inline-flex items-center gap-1 font-mono text-[9.5px] font-medium tabular-nums ${
                          swatch.textDark ? 'text-[#241914]/90' : 'text-[#FAF6F0]/90'
                        }`}
                      >
                        <span>{swatch.hex}</span>
                        <Copy className="size-2.5 opacity-60 group-hover:opacity-100" aria-hidden="true" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
                <div className="p-2.5 space-y-0.5">
                  <p className="font-sans text-[11px] font-medium text-[#FAF6F0] truncate">
                    {swatch.name}
                  </p>
                  <p className="font-sans text-[10px] text-[#C4AB90] truncate">
                    {swatch.role}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Disciplined Semantic Status Strip */}
        <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {SEMANTIC_TOKENS.map((token) => (
            <div
              key={token.cssVar}
              className="border-t border-[#E5D0AE]/18 pt-2.5 flex items-start gap-2.5"
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: token.hex }}
                className="mt-1 size-2 rounded-full shrink-0"
              />
              <div className="min-w-0 space-y-0.5">
                <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#FAF6F0]">
                  {token.name}{' '}
                  <span className="text-[#C4AB90] tabular-nums">({token.hex})</span>
                </p>
                <p className="font-sans text-[11px] text-[#EFE6D8]/74 leading-relaxed">
                  {token.rule}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Interactive 4-Surface Material Comparator + Typography Trio Specimen */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 surface-inset-well rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE]">
              <Layers className="size-3.5" aria-hidden="true" />
              <span>KOMPARATOR 4 MATERIAL PERMUKAAN</span>
            </span>
            <span className="font-mono text-[9.5px] text-[#C4AB90]">{activeSurface.cssToken}</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {MATERIAL_SURFACES.map((surface) => {
              const selected = surface.id === activeSurface.id;
              return (
                <button
                  key={surface.id}
                  type="button"
                  onClick={() => setActiveSurfaceId(surface.id)}
                  aria-pressed={selected}
                  className={`min-h-[36px] px-3 py-1.5 rounded-full font-mono text-[9.5px] tracking-[0.12em] uppercase transition-colors cursor-pointer border ${
                    selected
                      ? 'bg-[#E5D0AE] text-[#241914] border-[#E5D0AE] font-medium'
                      : 'bg-[#241914] text-[#EFE6D8]/80 border-[#E5D0AE]/20 hover:border-[#E5D0AE]/45'
                  }`}
                >
                  {surface.label}
                </button>
              );
            })}
          </div>

          <div className={`rounded-xl p-4 sm:p-5 border border-[#E5D0AE]/14 ${activeSurface.stageBg}`}>
            <div className={`${activeSurface.className} rounded-xl p-4 sm:p-5 space-y-2.5`}>
              <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase opacity-75">
                LAPISAN PERMUKAAN AKTIF
              </p>
              <h4 className="font-serif text-xl sm:text-2xl font-light leading-snug">
                {activeSurface.label}
              </h4>
              <p className="font-sans text-xs leading-relaxed opacity-85">
                {activeSurface.note}
              </p>
              <div className="pt-2 flex flex-wrap gap-1.5">
                {activeSurface.layers.map((layer) => (
                  <span
                    key={layer}
                    className="px-2 py-0.5 rounded-md border border-current/20 font-mono text-[9px] tracking-[0.08em]"
                  >
                    {layer}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Typography Trio Specimen */}
        <div className="lg:col-span-6 surface-inset-well rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5D0AE]">
              <Type className="size-3.5" aria-hidden="true" />
              <span>SPESIMEN TRIO TIPOGRAFI</span>
            </span>

            <div className="inline-flex items-center gap-1 rounded-full bg-[#241914] border border-[#E5D0AE]/20 p-0.5">
              {(
                [
                  { id: 'compact', label: 'S' },
                  { id: 'editorial', label: 'M' },
                  { id: 'display', label: 'L' },
                ] as const
              ).map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => setTypeScale(sz.id)}
                  aria-pressed={typeScale === sz.id}
                  className={`size-7 rounded-full font-mono text-[10px] transition-colors cursor-pointer ${
                    typeScale === sz.id
                      ? 'bg-[#E5D0AE] text-[#241914] font-semibold'
                      : 'text-[#C4AB90] hover:text-[#FAF6F0]'
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl bg-[#241914] border border-[#E5D0AE]/16 p-3.5 space-y-1">
              <span className="font-mono text-[9px] tracking-[0.18em] uppercase text-[#C29868]">
                DISPLAY SERIF · PLAYFAIR DISPLAY
              </span>
              <p className={`font-masthead leading-[1.12] text-[#FAF6F0] ${scaleSizes.heading}`}>
                Tenang di mata, <span className="italic text-[#E5D0AE]">rapi di detail.</span>
              </p>
            </div>

            <div className="rounded-xl bg-[#241914] border border-[#E5D0AE]/16 p-3.5 space-y-1">
              <span className="font-mono text-[9px] tracking-[0.18em] uppercase text-[#C29868]">
                UI &amp; NARASI · PLUS JAKARTA SANS
              </span>
              <p className={`font-sans text-[#EFE6D8]/88 leading-relaxed ${scaleSizes.body}`}>
                Hirarki bacaan dibuat lega dengan batas 60–65 karakter per baris supaya nyaman dibaca di layar ponsel maupun monitor lebar.
              </p>
            </div>

            <div className="rounded-xl bg-[#241914] border border-[#E5D0AE]/16 p-3.5 space-y-1">
              <span className="font-mono text-[9px] tracking-[0.18em] uppercase text-[#C29868]">
                DATA TABULAR · MONOSPACE (`tabular-nums`)
              </span>
              <p className={`font-mono text-[#E5D0AE] tracking-[0.12em] uppercase tabular-nums ${scaleSizes.mono}`}>
                01 / 05 · AUDIT 1.950 KOMPONEN · 60–144 FPS
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
