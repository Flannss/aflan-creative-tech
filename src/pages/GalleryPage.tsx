import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Info,
  Maximize2,
  Sparkles,
  X,
} from 'lucide-react';
import {
  galleryCategories,
  galleryItems,
  type GalleryCategory,
  type GalleryItem,
} from '@/data/gallery';
import { MonogramMark } from '@/components/brand/Monogram';
import { ApertureFrame } from '@/components/motion/ApertureFrame';
import { HairlineRule, Reveal, StaggerGroup, StaggerItem } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { EASE_LUXURY, SPRING_TACTILE } from '@/utils/motion';

type TonalTreatment = 'original' | 'sepia' | 'monochrome';

const TONAL_FILTERS: Record<
  TonalTreatment,
  { label: string; cssFilter: string; note: string }
> = {
  original: {
    label: 'Asli',
    cssFilter: '',
    note: 'Nada warna autentik masing-masing pelat personal.',
  },
  sepia: {
    label: 'Sepia',
    cssFilter: 'sepia(34%) contrast(1.06) brightness(0.98)',
    note: 'Nuansa cetak hangat mengikuti palet Espresso dan Champagne.',
  },
  monochrome: {
    label: 'Monokrom',
    cssFilter: 'grayscale(90%) sepia(14%) contrast(1.14)',
    note: 'Kontras hitam-putih hangat yang menonjolkan arah cahaya.',
  },
};

const PALETTE_BARS = [
  { name: 'Espresso', hex: '#211814' },
  { name: 'Mocha', hex: '#2A1E18' },
  { name: 'Walnut', hex: '#33241C' },
  { name: 'Champagne', hex: '#DFC8A6' },
  { name: 'Ivory', hex: '#F6F1E9' },
] as const;

const OPTICAL_GRAIN_STYLE = {
  backgroundImage:
    'radial-gradient(rgba(244, 239, 230, 0.24) 0.65px, transparent 0.65px)',
  backgroundSize: '3px 3px',
} as const;

interface PlateVisualProps {
  item: GalleryItem;
  tonalMode: TonalTreatment;
  filmGrain: boolean;
  inLightbox?: boolean;
}

/**
 * Renders either a CSS-treated variation of AFLAN's personal studio portrait
 * or a minimalist typographic abstract plate.
 * In Lightbox mode, strictly uses object-contain so portraits are never cropped on mobile.
 */
const PlateVisual: React.FC<PlateVisualProps> = ({
  item,
  tonalMode,
  filmGrain,
  inLightbox = false,
}) => {
  const combinedFilter =
    [item.customFilter ?? '', TONAL_FILTERS[tonalMode].cssFilter]
      .filter(Boolean)
      .join(' ') || 'none';

  if (inLightbox && item.kind === 'photo' && item.src) {
    return (
      <div className="relative inline-flex items-center justify-center max-w-full max-h-full overflow-hidden rounded-lg">
        <SmoothImage
          src={item.src}
          alt={item.title}
          loading="eager"
          decoding="async"
          draggable={false}
          style={{ filter: combinedFilter }}
          className="block max-h-[60vh] sm:max-h-[68vh] max-w-full w-auto h-auto object-contain select-none pointer-events-none"
        />
        {filmGrain && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20 mix-blend-soft-light"
            style={OPTICAL_GRAIN_STYLE}
          />
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-obsidian ${
        inLightbox
          ? `w-[min(82vw,460px)] max-h-[58vh] sm:max-h-[66vh] ${item.aspectClass} mx-auto rounded-lg`
          : 'w-full h-full'
      }`}
    >
      {item.kind === 'photo' && item.src && (
        <SmoothImage
          src={item.src}
          alt={item.title}
          loading="lazy"
          decoding="async"
          style={{
            objectPosition: item.objectPosition ?? 'center',
            filter: combinedFilter,
          }}
          className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transform-none ${
            item.imageScaleClass ?? ''
          }`}
        />
      )}

      {item.kind === 'abstract-monogram' && (
        <div
          className="w-full h-full bg-obsidian text-ivory p-6 sm:p-8 flex flex-col justify-between relative"
          style={{ filter: TONAL_FILTERS[tonalMode].cssFilter || 'none' }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-12"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(216,195,165,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(216,195,165,0.28) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />
          <div className="relative z-10 flex items-center justify-between font-mono text-[9px] tracking-[0.22em] uppercase text-champagne/80">
            <span>AMDZ · GEOMETRI</span>
            <span>01 : 01</span>
          </div>
          <div className="relative z-10 my-auto py-6 flex flex-col items-center justify-center">
            <div className="size-32 sm:size-36 rounded-full border border-dashed border-champagne/40 bg-obsidian/70 flex items-center justify-center transition-transform duration-700 group-hover:scale-105">
              <MonogramMark size={78} className="text-champagne" />
            </div>
            <span className="mt-4 font-masthead font-semibold text-xl tracking-[0.06em] uppercase bg-linear-to-b from-[#F4EEE4] via-[#DFC9A8] to-[#B0875E] bg-clip-text text-transparent">
              AFLAN
            </span>
          </div>
          <div className="relative z-10 flex items-center justify-between font-mono text-[9px] tracking-[0.2em] uppercase text-taupe border-t border-champagne/15 pt-2.5">
            <span>IDENTITAS PERSONAL</span>
            <span>PURWOKERTO</span>
          </div>
        </div>
      )}

      {item.kind === 'abstract-palette' && (
        <div
          className="w-full h-full bg-obsidian text-ivory p-5 sm:p-6 flex flex-col justify-between"
          style={{ filter: TONAL_FILTERS[tonalMode].cssFilter || 'none' }}
        >
          <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.22em] uppercase text-champagne">
            <span>PALET IDENTITAS</span>
            <span>05 NADA</span>
          </div>

          <div className="my-auto py-3.5 space-y-3">
            <div className="flex flex-col gap-1.5">
              {PALETTE_BARS.map((bar) => {
                const isLightSwatch = bar.hex === '#F6F1E9' || bar.hex === '#DFC8A6';
                return (
                  <div
                    key={bar.hex}
                    className="border border-champagne/20 flex items-center justify-between gap-3 px-3 py-2 transition-transform duration-500 group-hover:translate-x-0.5"
                    style={{ backgroundColor: bar.hex }}
                  >
                    <span
                      className={`font-mono text-[10px] tracking-[0.14em] uppercase whitespace-nowrap font-medium ${
                        isLightSwatch ? 'text-obsidian' : 'text-ivory'
                      }`}
                    >
                      {bar.name}
                    </span>
                    <span
                      className={`font-mono text-[9px] tracking-[0.14em] uppercase whitespace-nowrap ${
                        isLightSwatch ? 'text-espresso/80' : 'text-champagne/85'
                      }`}
                    >
                      {bar.hex}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex items-baseline justify-between gap-2 pt-1">
              <span className="font-serif italic text-3xl sm:text-4xl font-light text-champagne leading-none">
                Aa
              </span>
              <span className="font-mono text-[9px] tracking-[0.18em] uppercase text-taupe text-right whitespace-nowrap">
                CORMORANT GARAMOND
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.18em] uppercase text-taupe border-t border-champagne/15 pt-2.5">
            <span>#211814 → #F6F1E9</span>
            <span>CHIAROSCURO</span>
          </div>
        </div>
      )}

      {item.kind === 'abstract-typography' && (
        <div
          className="w-full h-full bg-chocolate text-ivory p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden"
          style={{ filter: TONAL_FILTERS[tonalMode].cssFilter || 'none' }}
        >
          <div className="relative z-10 flex items-center justify-between font-mono text-[9px] tracking-[0.22em] uppercase text-champagne">
            <span>STUDI DISPLAY</span>
            <span>PLAYFAIR &amp; CORMORANT</span>
          </div>
          <div className="relative z-10 my-auto py-4 space-y-1.5 text-center">
            <p className="font-masthead font-semibold text-4xl sm:text-5xl tracking-[0.05em] uppercase bg-linear-to-b from-[#F4EEE4] via-[#DFC9A8] to-[#B0875E] bg-clip-text text-transparent leading-[0.95] transition-transform duration-700 group-hover:scale-[1.03]">
              AFLAN
            </p>
            <p className="font-serif italic text-2xl sm:text-3xl font-light tracking-[0.06em] uppercase editorial-outline-strong leading-none">
              MU&apos;AFA DZULFIQAR
            </p>
          </div>
          <div className="relative z-10 flex items-center justify-between font-mono text-[9px] tracking-[0.2em] uppercase text-taupe border-t border-champagne/15 pt-2.5">
            <span>SOLID · OUTLINE</span>
            <span>AMDZ</span>
          </div>
        </div>
      )}

      {filmGrain && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20 mix-blend-soft-light transition-opacity duration-300"
          style={OPTICAL_GRAIN_STYLE}
        />
      )}
    </div>
  );
};

export const GalleryPage: React.FC = () => {
  const [tonalMode, setTonalMode] = useState<TonalTreatment>('original');
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | GalleryCategory>(
    'Semua',
  );
  const [layoutMode, setLayoutMode] = useState<'masonry' | 'monograph'>('masonry');
  const [filmGrainEnabled, setFilmGrainEnabled] = useState<boolean>(true);
  const [revealedCardId, setRevealedCardId] = useState<string | null>(null);
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [lightboxDir, setLightboxDir] = useState<1 | -1>(1);
  const [showCaptions, setShowCaptions] = useState(true);
  const prefersReducedMotion = useReducedMotion();
  const { pauseScroll, resumeScroll } = useSmoothScroll();

  const openLightbox = useCallback((id: string) => {
    setLightboxDir(1);
    setLightboxId(id);
  }, []);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'Semua') return galleryItems;
    return galleryItems.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const categoryOptions = useMemo(
    () =>
      galleryCategories.map((cat) => ({
        value: cat,
        label: cat,
        badge:
          cat === 'Semua'
            ? galleryItems.length
            : galleryItems.filter((item) => item.category === cat).length,
      })),
    [],
  );

  const layoutOptions = useMemo(
    () =>
      [
        { value: 'masonry', label: 'Masonry' },
        { value: 'monograph', label: 'Monograf' },
      ] as const,
    [],
  );

  const tonalOptions = useMemo(
    () =>
      (Object.keys(TONAL_FILTERS) as TonalTreatment[]).map((key) => ({
        value: key,
        label: TONAL_FILTERS[key].label,
      })),
    [],
  );

  const lightboxIndex = useMemo(() => {
    if (!lightboxId) return null;
    const idx = filteredItems.findIndex((item) => item.id === lightboxId);
    return idx >= 0 ? idx : null;
  }, [lightboxId, filteredItems]);

  const activeItem =
    lightboxIndex !== null ? filteredItems[lightboxIndex] ?? null : null;
  const hasMultiplePlates = filteredItems.length > 1;

  const stepLightbox = useCallback(
    (delta: number) => {
      if (lightboxIndex === null || filteredItems.length === 0) return;
      setLightboxDir(delta >= 0 ? 1 : -1);
      const nextIdx =
        (lightboxIndex + delta + filteredItems.length) % filteredItems.length;
      setLightboxId(filteredItems[nextIdx]?.id ?? null);
    },
    [filteredItems, lightboxIndex],
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevHeaderTheme = document.documentElement.dataset.headerTheme;

    pauseScroll();
    document.documentElement.dataset.headerTheme = 'dark';
    window.dispatchEvent(new Event('aflan-nav-theme-sync'));

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxId(null);
      } else if (hasMultiplePlates && e.key === 'ArrowRight') {
        stepLightbox(1);
      } else if (hasMultiplePlates && e.key === 'ArrowLeft') {
        stepLightbox(-1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      resumeScroll();
      if (prevHeaderTheme === undefined) {
        delete document.documentElement.dataset.headerTheme;
      } else {
        document.documentElement.dataset.headerTheme = prevHeaderTheme;
      }
      window.dispatchEvent(new Event('aflan-nav-theme-sync'));
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, hasMultiplePlates, pauseScroll, resumeScroll, stepLightbox]);

  const handleLightboxDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (prefersReducedMotion) return;
    const absX = Math.abs(info.offset.x);
    const absY = Math.abs(info.offset.y);

    if (absY > absX && (info.offset.y > 110 || info.velocity.y > 600)) {
      setLightboxId(null);
      return;
    }

    if (!hasMultiplePlates) return;
    if (info.offset.x < -75 || info.velocity.x < -500) {
      stepLightbox(1);
    } else if (info.offset.x > 75 || info.velocity.x > 500) {
      stepLightbox(-1);
    }
  };

  return (
    <div className="relative w-full overflow-x-clip">
      {filmGrainEnabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 opacity-[0.04] mix-blend-soft-light"
          style={OPTICAL_GRAIN_STYLE}
        />
      )}

      <section className="bg-offwhite text-espresso pt-24 sm:pt-28 md:pt-32 pb-14 sm:pb-16 md:pb-20 px-5 sm:px-7 md:px-10 lg:px-12 border-b border-espresso/10">
        <div className="max-w-[1440px] mx-auto">
          <Reveal
            variant="up"
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-bronze tabular-nums">
              VISUAL ARCHIVE · {String(filteredItems.length).padStart(2, '0')} PLATES
            </span>
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-bronze">
              PERSONAL PORTRAITS &amp; TYPOGRAPHIC STUDIES
            </span>
          </Reveal>
          <HairlineRule tone="espresso" immediate className="mt-6" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-10 lg:pt-12 items-end">
            <div className="lg:col-span-7">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-light tracking-tight text-espresso/90"
                lines={[
                  <>Visual Archive &amp;</>,
                  <>
                    <span className="italic text-mocha">Monograph Plates</span>
                  </>,
                ]}
              />
            </div>

            <Reveal variant="up" delay={0.14} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-espresso/80 leading-relaxed">
                Kurasi potret studio, studi tipografi, dan spektrum warna dalam penampil lightbox.
              </p>
            </Reveal>
          </div>

          <div className="mt-8 lg:mt-12 space-y-4 min-w-0">
            <div className="flex flex-col md:flex-row md:items-stretch justify-between gap-3 md:gap-4 min-w-0">
              <SegmentedControl
                options={categoryOptions}
                value={selectedCategory}
                onChange={setSelectedCategory}
                layoutId="gallery-category-pill"
                ariaLabel="Filter kategori galeri"
                surface="light"
                className="flex-1"
              />

              <div className="flex flex-wrap items-center gap-4 pb-1 md:pb-0 md:pl-4 md:border-l md:border-b md:border-[#8E6B4B]/20 shrink-0">
                <button
                  type="button"
                  onClick={() => setFilmGrainEnabled((prev) => !prev)}
                  aria-pressed={filmGrainEnabled}
                  data-cursor="GRAIN"
                  className={`inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] py-1.5 font-mono text-[10px] sm:text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                    filmGrainEnabled
                      ? 'text-espresso font-medium'
                      : 'text-bronze/80 hover:text-espresso'
                  }`}
                >
                  <Sparkles className="size-3.5 text-mocha" aria-hidden="true" />
                  <span>Grain 35mm: {filmGrainEnabled ? 'On' : 'Off'}</span>
                </button>

                <span aria-hidden="true" className="w-px h-3.5 bg-espresso/20" />

                <div
                  role="group"
                  aria-label="Pilihan tata letak galeri"
                  className="inline-flex items-center gap-3.5"
                >
                  {layoutOptions.map((opt) => {
                    const active = layoutMode === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setLayoutMode(opt.value)}
                        aria-pressed={active}
                        className={`min-h-[44px] sm:min-h-[36px] py-1.5 font-mono text-[10px] sm:text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                          active
                            ? 'text-espresso font-medium underline decoration-espresso underline-offset-4'
                            : 'text-bronze/80 hover:text-espresso'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-4 overflow-x-auto scrollbar-hide min-w-0">
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-mocha shrink-0">
                  Tonal:
                </span>
                <div
                  role="group"
                  aria-label="Pilihan tonal visual"
                  className="inline-flex flex-nowrap items-center gap-4 whitespace-nowrap"
                >
                  {tonalOptions.map((opt) => {
                    const active = tonalMode === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setTonalMode(opt.value)}
                        aria-pressed={active}
                        className={`shrink-0 inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] py-1 font-mono text-[10px] sm:text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                          active
                            ? 'text-espresso font-medium'
                            : 'text-bronze/80 hover:text-espresso'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`size-1.5 rounded-full transition-colors ${
                            active
                              ? 'bg-espresso'
                              : 'bg-transparent border border-espresso/30'
                          }`}
                        />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-bronze">
                {TONAL_FILTERS[tonalMode].note}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        data-nav-surface="dark"
        className="bg-obsidian text-ivory py-14 sm:py-16 md:py-20 lg:py-24 px-5 sm:px-7 md:px-10 lg:px-12"
      >
        <div className="max-w-[1440px] mx-auto">
          {layoutMode === 'masonry' ? (
            <StaggerGroup
              key={selectedCategory}
              className="columns-1 md:columns-2 lg:columns-3 gap-6 lg:gap-8 space-y-6 lg:space-y-8"
            >
              {filteredItems.map((item) => {
                const isDetailOpen = revealedCardId === item.id;
                return (
                  <StaggerItem key={item.id} className="break-inside-avoid">
                    <article className="group bg-umber/85 rounded-2xl border border-champagne/18 hover:border-champagne/40 active:border-champagne transition-all duration-500 flex flex-col justify-between overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.45)]">
                      <div className={`relative ${item.aspectClass} w-full overflow-hidden bg-obsidian`}>
                        <button
                          type="button"
                          onClick={() => openLightbox(item.id)}
                          data-cursor-label="VIEW"
                          aria-label={`Buka ${item.title} pada lightbox layar penuh`}
                          className="block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-champagne"
                        >
                          <ApertureFrame className="w-full h-full">
                            <PlateVisual
                              item={item}
                              tonalMode={tonalMode}
                              filmGrain={filmGrainEnabled}
                            />
                          </ApertureFrame>
                        </button>

                        <div className="absolute top-3.5 right-3.5 z-30 flex items-center gap-1.5 pointer-events-auto">
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedCardId((prev) =>
                                prev === item.id ? null : item.id,
                              )
                            }
                            aria-pressed={isDetailOpen}
                            aria-label={`Tampilkan detail teknis ${item.title}`}
                            className={`size-11 sm:size-9 rounded-full border flex items-center justify-center active:scale-95 transition-colors cursor-pointer ${
                              isDetailOpen
                                ? 'bg-champagne text-obsidian border-champagne'
                                : 'glass-liquid-badge text-champagne hover:border-champagne hover:text-ivory'
                            }`}
                          >
                            <Info className="size-4 sm:size-3.5 relative z-10" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            data-cursor="zoom"
                            onClick={() => openLightbox(item.id)}
                            aria-label={`Perbesar ${item.title}`}
                            className="glass-liquid-badge size-11 sm:size-9 rounded-full flex items-center justify-center text-champagne hover:border-champagne hover:text-ivory active:scale-95 transition-colors cursor-pointer"
                          >
                            <Maximize2 className="size-4 sm:size-3.5 relative z-10" aria-hidden="true" />
                          </button>
                        </div>

                        <div
                          className={`pointer-events-none absolute inset-0 z-20 bg-[#211814]/[0.93] p-5 sm:p-6 flex flex-col justify-end transition-all duration-300 ${
                            isDetailOpen
                              ? 'opacity-100 translate-y-0'
                              : 'opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0'
                          }`}
                        >
                          <div className="space-y-3 border-t border-champagne/25 pt-3.5">
                            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase text-champagne">
                              <span>CATATAN VISUAL</span>
                              <span>{item.plateNumber}</span>
                            </div>

                            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2 text-xs">
                              <div>
                                <dt className="font-mono text-[9px] tracking-[0.18em] uppercase text-taupe">
                                  Medium
                                </dt>
                                <dd className="text-ivory font-medium mt-0.5">
                                  {item.meta.medium}
                                </dd>
                              </div>
                              <div>
                                <dt className="font-mono text-[9px] tracking-[0.18em] uppercase text-taupe">
                                  Karakter
                                </dt>
                                <dd className="text-champagne mt-0.5">
                                  {item.meta.treatment}
                                </dd>
                              </div>
                              <div>
                                <dt className="font-mono text-[9px] tracking-[0.18em] uppercase text-taupe">
                                  Komposisi
                                </dt>
                                <dd className="text-ivory/90 mt-0.5">
                                  {item.meta.composition}
                                </dd>
                              </div>
                              <div>
                                <dt className="font-mono text-[9px] tracking-[0.18em] uppercase text-taupe">
                                  Palet
                                </dt>
                                <dd className="text-ivory/90 mt-0.5">
                                  {item.meta.palette}
                                </dd>
                              </div>
                            </dl>
                          </div>
                        </div>
                      </div>

                      <div className="p-6 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.2em] uppercase">
                          <span className="text-champagne">
                            {item.plateNumber} · {item.category}
                          </span>
                          <span className="text-taupe">{item.technicalNote}</span>
                        </div>

                        <div>
                          <h2 className="font-serif text-2xl sm:text-[1.75rem] leading-snug font-light text-ivory group-hover:text-champagne transition-colors">
                            {item.title}
                          </h2>
                          <p className="font-serif italic text-base text-champagne/85 mt-0.5">
                            {item.subtitle}
                          </p>
                        </div>

                        <p className="font-sans text-sm leading-relaxed text-ivory/75">
                          {item.caption}
                        </p>
                      </div>
                    </article>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          ) : (
            <div className="space-y-12 sm:space-y-16">
              {filteredItems.map((item, idx) => {
                const isEven = idx % 2 === 0;
                return (
                  <Reveal key={item.id} variant="up">
                    <article className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-14 items-center border-b border-champagne/10 pb-12 sm:pb-16 last:border-b-0 last:pb-0">
                      <div
                        className={
                          isEven
                            ? 'md:col-span-6 md:order-1'
                            : 'md:col-span-6 md:order-2'
                        }
                      >
                        <button
                          type="button"
                          onClick={() => openLightbox(item.id)}
                          data-cursor-label="VIEW"
                          aria-label={`Buka ${item.title} pada lightbox layar penuh`}
                          className="group relative block w-full text-left rounded-2xl border border-champagne/18 bg-espresso/60 p-3 sm:p-5 shadow-[0_32px_90px_rgba(0,0,0,0.55)] active:scale-[0.99] transition-transform focus-visible:outline-2 focus-visible:outline-champagne"
                        >
                          <div className={`relative ${item.aspectClass} rounded-xl overflow-hidden`}>
                            <ApertureFrame className="w-full h-full">
                              <PlateVisual
                                item={item}
                                tonalMode={tonalMode}
                                filmGrain={filmGrainEnabled}
                              />
                            </ApertureFrame>
                            <span className="glass-liquid-badge absolute top-4 right-4 size-10 rounded-full flex items-center justify-center text-champagne group-hover:border-champagne group-hover:text-ivory transition-colors">
                              <Maximize2 className="size-4 relative z-10" aria-hidden="true" />
                            </span>
                          </div>

                          <div className="pt-4 flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.22em] uppercase text-champagne/80">
                            <span>
                              {item.plateNumber} · {item.badge}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Maximize2 className="size-3" aria-hidden="true" />
                              PERBESAR
                            </span>
                          </div>
                        </button>
                      </div>

                      <div
                        className={`${
                          isEven
                            ? 'md:col-span-6 md:order-2 lg:pl-6'
                            : 'md:col-span-6 md:order-1 lg:pr-6'
                        } space-y-6`}
                      >
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.24em] uppercase text-champagne">
                            <span>{item.plateNumber}</span>
                            <span className="text-champagne/35">/</span>
                            <span className="text-taupe">{item.category}</span>
                          </div>

                          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light leading-[1.06] text-ivory">
                            {item.title}
                          </h2>

                          <p className="font-serif italic text-base md:text-lg text-champagne/85">
                            {item.subtitle}
                          </p>
                        </div>

                        <p className="font-sans text-sm md:text-base leading-relaxed text-ivory/80">
                          {item.caption}
                        </p>

                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-champagne/15 text-sm">
                          <div>
                            <dt className="font-mono text-[10px] tracking-[0.2em] uppercase text-champagne">
                              Medium &amp; Karakter
                            </dt>
                            <dd className="text-ivory/85 mt-1">
                              {item.meta.medium} · {item.meta.treatment}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-mono text-[10px] tracking-[0.2em] uppercase text-champagne">
                              Komposisi &amp; Palet
                            </dt>
                            <dd className="text-ivory/85 mt-1">
                              {item.meta.composition} · {item.meta.palette}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* FULL-SCREEN LIGHTBOX PORTAL — LOCKED BORDER CONTAINMENT ON ALL VIEWPORTS */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeItem && lightboxIndex !== null && (
              <motion.div
                key="aflan-gallery-lightbox"
                role="dialog"
                aria-modal="true"
                aria-label={`Penampil Lightbox: ${activeItem.title}`}
                data-lenis-prevent
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0.14 : 0.25, ease: EASE_LUXURY }}
                onClick={() => setLightboxId(null)}
                className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 md:p-10 bg-[#1B1310]/[0.95] overflow-hidden overscroll-none"
              >
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.98, y: 12 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.985, y: 8 }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0.14 : 0.3,
                    ease: EASE_LUXURY,
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="glass-atelier-sheet relative w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl text-ivory"
                >
                  {/* Top Toolbar (Zero-Blur Child Rim Inside Tier C Modal) */}
                  <div className="glass-inner-rim border-x-0 border-t-0 shrink-0 flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-6 py-3.5 border-b border-champagne/18">
                    <span className="relative z-10 font-mono text-xs tracking-[0.22em] uppercase text-champagne tabular-nums">
                      {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                      {String(filteredItems.length).padStart(2, '0')} · {activeItem.plateNumber}
                    </span>

                    <div className="relative z-10 flex flex-wrap items-center gap-2 sm:gap-2.5">
                      <button
                        type="button"
                        onClick={() => setFilmGrainEnabled((prev) => !prev)}
                        className="glass-inner-rim inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3 sm:px-3.5 py-2 rounded-full text-champagne font-mono text-[10px] tracking-[0.16em] uppercase hover:border-champagne active:scale-95 transition-all cursor-pointer"
                      >
                        <Sparkles className="relative z-10 size-3.5" aria-hidden="true" />
                        <span className="relative z-10">Grain: {filmGrainEnabled ? 'ON' : 'OFF'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowCaptions((prev) => !prev)}
                        className="glass-inner-rim inline-flex items-center gap-2 min-h-[44px] sm:min-h-[36px] px-3 sm:px-3.5 py-2 rounded-full text-ivory font-mono text-[10px] tracking-[0.16em] uppercase hover:border-champagne active:scale-95 transition-all cursor-pointer"
                      >
                        {showCaptions ? (
                          <>
                            <EyeOff className="relative z-10 size-3.5" aria-hidden="true" />
                            <span className="relative z-10 hidden sm:inline">Sembunyikan Teks</span>
                            <span className="relative z-10 sm:hidden">Teks</span>
                          </>
                        ) : (
                          <>
                            <Eye className="relative z-10 size-3.5" aria-hidden="true" />
                            <span className="relative z-10 hidden sm:inline">Tampilkan Teks</span>
                            <span className="relative z-10 sm:hidden">Teks</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setLightboxId(null)}
                        aria-label="Tutup lightbox"
                        className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-4 py-2 rounded-full bg-champagne text-obsidian font-mono text-[10px] tracking-[0.2em] uppercase font-medium hover:bg-ivory active:scale-95 transition-all cursor-pointer"
                      >
                        Tutup
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Center Media Viewport — Tactile Swipe & Drag-Down Dismiss */}
                  <div className="flex-1 min-h-0 flex items-center justify-center gap-3 sm:gap-5 overflow-hidden p-3 sm:p-5">
                    {hasMultiplePlates && (
                      <button
                        type="button"
                        onClick={() => stepLightbox(-1)}
                        aria-label="Pelat sebelumnya"
                        className="glass-inner-rim hidden sm:flex shrink-0 size-11 rounded-full items-center justify-center text-champagne hover:border-champagne hover:text-ivory active:scale-95 transition-all cursor-pointer"
                      >
                        <ChevronLeft className="relative z-10 size-5" aria-hidden="true" />
                      </button>
                    )}

                    <div className="flex-1 min-w-0 min-h-0 h-full flex items-center justify-center overflow-hidden">
                      <AnimatePresence mode="wait" custom={lightboxDir}>
                        <motion.div
                          key={activeItem.id}
                          custom={lightboxDir}
                          initial={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, x: lightboxDir * 44, scale: 0.985 }
                          }
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : {
                                  opacity: 0,
                                  x: lightboxDir * -44,
                                  scale: 0.985,
                                  transition: { duration: 0.2, ease: EASE_LUXURY },
                                }
                          }
                          transition={
                            prefersReducedMotion
                              ? { duration: 0.14 }
                              : { duration: 0.28, ease: EASE_LUXURY }
                          }
                          drag={!prefersReducedMotion}
                          dragSnapToOrigin
                          dragElastic={{ left: 0.34, right: 0.34, top: 0.08, bottom: 0.45 }}
                          dragTransition={{
                            bounceStiffness: SPRING_TACTILE.stiffness,
                            bounceDamping: SPRING_TACTILE.damping,
                          }}
                          whileDrag={prefersReducedMotion ? undefined : { scale: 0.975 }}
                          onDragEnd={handleLightboxDragEnd}
                          className="w-full h-full flex items-center justify-center select-none touch-none cursor-grab active:cursor-grabbing will-change-transform"
                        >
                          <PlateVisual
                            item={activeItem}
                            tonalMode={tonalMode}
                            filmGrain={filmGrainEnabled}
                            inLightbox
                          />
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {hasMultiplePlates && (
                      <button
                        type="button"
                        onClick={() => stepLightbox(1)}
                        aria-label="Pelat berikutnya"
                        className="glass-inner-rim hidden sm:flex shrink-0 size-11 rounded-full items-center justify-center text-champagne hover:border-champagne hover:text-ivory active:scale-95 transition-all cursor-pointer"
                      >
                        <ChevronRight className="relative z-10 size-5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {/* Mobile Touch Navigation + Caption Footer */}
                  {(hasMultiplePlates || showCaptions) && (
                    <div className="shrink-0 px-4 sm:px-6 py-3.5 border-t border-champagne/15 bg-obsidian/55 text-center space-y-2.5">
                      {hasMultiplePlates && (
                        <div className="flex sm:hidden items-center justify-center gap-3">
                          <button
                            type="button"
                            onClick={() => stepLightbox(-1)}
                            aria-label="Pelat sebelumnya"
                            className="glass-inner-rim inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-champagne font-mono text-[10px] tracking-[0.18em] uppercase active:scale-95 transition-all"
                          >
                            <ChevronLeft className="relative z-10 size-4" aria-hidden="true" />
                            <span className="relative z-10">Sebelumnya</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => stepLightbox(1)}
                            aria-label="Pelat berikutnya"
                            className="glass-inner-rim inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-champagne font-mono text-[10px] tracking-[0.18em] uppercase active:scale-95 transition-all"
                          >
                            <span className="relative z-10">Berikutnya</span>
                            <ChevronRight className="relative z-10 size-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}

                      {!prefersReducedMotion && (
                        <p className="sm:hidden font-mono text-[9px] tracking-[0.16em] uppercase text-taupe/80">
                          Geser kiri/kanan · Tarik bawah untuk tutup
                        </p>
                      )}

                      {showCaptions && (
                        <div className="space-y-1">
                          <h3 className="font-serif text-lg sm:text-2xl font-light text-ivory leading-tight">
                            {activeItem.title}
                          </h3>
                          <p className="font-sans text-xs sm:text-sm text-ivory/75 max-w-2xl mx-auto line-clamp-2">
                            {activeItem.caption}
                          </p>
                          <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-taupe pt-0.5 truncate">
                            {activeItem.meta.medium} · {activeItem.meta.treatment}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
};
