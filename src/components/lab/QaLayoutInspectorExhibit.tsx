import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Monitor,
  RotateCcw,
  ScanEye,
  Smartphone,
  Tablet,
  Wrench,
} from 'lucide-react';
import { CountUpNumber } from '@/components/motion/EditorialText';
import { prefetchRoute } from '@/utils/routePrefetch';

type ViewportMode = 'desktop' | 'tablet' | 'mobile';
type BugKey = 'overflow' | 'contrast' | 'touch';

const VIEWPORT_SPECS: ReadonlyArray<{
  id: ViewportMode;
  label: string;
  widthLabel: string;
  frameWidth: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'desktop', label: 'Desktop', widthLabel: '1440px', frameWidth: '100%', icon: Monitor },
  { id: 'tablet', label: 'Tablet', widthLabel: '768px', frameWidth: '580px', icon: Tablet },
  { id: 'mobile', label: 'Mobile', widthLabel: '375px', frameWidth: '340px', icon: Smartphone },
];

const QA_CHECKPOINTS: ReadonlyArray<{
  key: BugKey;
  code: string;
  title: string;
  beforeNote: string;
  afterNote: string;
}> = [
  {
    key: 'overflow',
    code: '#01',
    title: 'Overflow Teks',
    beforeNote: 'Judul lembaga keluar batas kartu (+28px) karena nowrap di layar sempit.',
    afterNote: 'Teks wrap alami dengan min-w-0 dan ritme baris seimbang di 3 layar.',
  },
  {
    key: 'contrast',
    code: '#02',
    title: 'Kontras Rendah',
    beforeNote: 'Label metadata pudar di atas ivory (rasio 2.4:1 — gagal WCAG AA).',
    afterNote: 'Kontras teks espresso di atas ivory menembus 12.1:1 (lolos AAA).',
  },
  {
    key: 'touch',
    code: '#03',
    title: 'Target Sentuh Sempit',
    beforeNote: 'Tombol utama hanya setinggi 28px dan jarak grid terlalu rapat.',
    afterNote: 'Target sentuh 44px, padding 24px, dan grid kolom rapi lintas perangkat.',
  },
];

/**
 * Module 01 — QA X-Ray Inspector:
 * - Zero-reflow circular X-Ray magnifying lens (DOMRect cached on pointerenter/pointerdown).
 * - Interactive 3-Bug Audit Checklist letting visitors toggle individual fixes and watch
 *   both the live specimen and QA Audit Score (`0/3 -> 3/3 Lolos`) update in real time.
 */
export const QaLayoutInspectorExhibit: React.FC = () => {
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [xrayAlwaysOn, setXrayAlwaysOn] = useState<boolean>(true);
  const [fixedMap, setFixedMap] = useState<Record<BugKey, boolean>>({
    overflow: false,
    contrast: false,
    touch: false,
  });
  const [focusedBug, setFocusedBug] = useState<BugKey | null>(null);

  const cardStageRef = useRef<HTMLDivElement | null>(null);
  const stageRectRef = useRef<DOMRect | null>(null);

  const activeViewport =
    VIEWPORT_SPECS.find((item) => item.id === viewport) ?? VIEWPORT_SPECS[0];

  const fixedCount =
    (fixedMap.overflow ? 1 : 0) +
    (fixedMap.contrast ? 1 : 0) +
    (fixedMap.touch ? 1 : 0);
  const allFixed = fixedCount === 3;

  const toggleBug = (key: BugKey) => {
    setFixedMap((prev) => ({ ...prev, [key]: !prev[key] }));
    setFocusedBug(key);
  };

  const toggleAllBugs = (nextValue: boolean) => {
    setFixedMap({ overflow: nextValue, contrast: nextValue, touch: nextValue });
    setFocusedBug(null);
  };

  const syncStageRect = () => {
    const el = cardStageRef.current;
    if (el) {
      stageRectRef.current = el.getBoundingClientRect();
    }
  };

  const updateLensCoords = (clientX: number, clientY: number) => {
    const el = cardStageRef.current;
    if (!el) return;
    const rect = stageRectRef.current ?? el.getBoundingClientRect();
    stageRectRef.current = rect;
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
    el.style.setProperty('--rx', `${x.toFixed(1)}px`);
    el.style.setProperty('--ry', `${y.toFixed(1)}px`);
    el.dataset.xrayHover = 'true';
  };

  const handlePointerEnter = () => {
    syncStageRect();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    updateLensCoords(e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    syncStageRect();
    if (e.pointerType !== 'mouse') {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    updateLensCoords(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handlePointerLeave = () => {
    stageRectRef.current = null;
    const el = cardStageRef.current;
    if (!el) return;
    el.dataset.xrayHover = 'false';
    el.style.setProperty('--rx', '50%');
    el.style.setProperty('--ry', '46%');
  };

  const highlightRing = (key: BugKey) =>
    focusedBug === key
      ? 'ring-2 ring-[#C29868] ring-offset-2 ring-offset-[#F6F1E9] rounded-md'
      : '';

  return (
    <div className="space-y-6">
      {/* Top Controls: Viewport + Quick Fix All + X-Ray Lens */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Pilih ukuran layar uji"
          className="inline-flex items-center gap-1 rounded-full bg-[#241914] border border-[#4B3529] p-1"
        >
          {VIEWPORT_SPECS.map((vp) => {
            const Icon = vp.icon;
            const active = viewport === vp.id;
            return (
              <button
                key={vp.id}
                type="button"
                onClick={() => {
                  setViewport(vp.id);
                  stageRectRef.current = null;
                }}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E5D0AE] text-[#241914] font-medium'
                    : 'text-[#EFE6D8]/80 hover:text-[#E5D0AE]'
                }`}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                <span>{vp.label}</span>
                <span className="hidden sm:inline opacity-70 tabular-nums">{vp.widthLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleAllBugs(!allFixed)}
            className={`btn-atelier-primary inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase font-medium transition-colors cursor-pointer ${
              allFixed
                ? 'bg-[#302119] border border-[#E5D0AE]/35 text-[#E5D0AE] hover:border-[#E5D0AE]'
                : 'bg-[#E5D0AE] text-[#241914] hover:bg-[#FAF6F0]'
            }`}
          >
            {allFixed ? (
              <>
                <RotateCcw className="size-3.5" aria-hidden="true" />
                <span>Reset 3 Bug</span>
              </>
            ) : (
              <>
                <Wrench className="size-3.5" aria-hidden="true" />
                <span>Perbaiki Semua</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setXrayAlwaysOn((prev) => !prev)}
            aria-pressed={xrayAlwaysOn}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full border font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
              xrayAlwaysOn
                ? 'border-[#E5D0AE]/55 bg-[#3A281F] text-[#E5D0AE]'
                : 'border-[#4B3529] bg-[#241914] text-[#EFE6D8]/75 hover:text-[#E5D0AE]'
            }`}
          >
            <ScanEye className="size-3.5" aria-hidden="true" />
            <span>Lensa X-Ray</span>
          </button>
        </div>
      </div>

      {/* Interactive X-Ray Specimen Stage + Live Score */}
      <div className="rounded-2xl bg-[#241914] border border-[#4B3529] p-4 sm:p-6 space-y-5 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#4B3529] font-mono text-[10px] tracking-[0.16em] uppercase">
          <span className="text-[#C4AB90]">
            ARAHKAN KURSOR / GESER DI KARTU UNTUK X-RAY · {activeViewport.label} ({activeViewport.widthLabel})
          </span>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1">
              {[0, 1, 2].map((barIdx) => (
                <span
                  key={barIdx}
                  className={`h-1.5 w-6 rounded-full transition-colors duration-300 ${
                    barIdx < fixedCount ? 'bg-[#E5D0AE]' : 'bg-[#8C2430]/70'
                  }`}
                />
              ))}
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border tabular-nums ${
                allFixed
                  ? 'border-[#E5D0AE]/50 text-[#E5D0AE] bg-[#3A281F]'
                  : 'border-[#8C2430]/75 text-[#FAF6F0] bg-[#8C2430]/40'
              }`}
            >
              Skor Audit QA: {fixedCount}/3 {allFixed ? 'Lolos' : 'Teratasi'}
            </span>
          </div>
        </div>

        {/* Simulated Responsive Device Card with Real Circular X-Ray Lens */}
        <div className="flex justify-center py-2">
          <div
            ref={cardStageRef}
            data-cursor="active"
            data-xray-hover="false"
            onPointerEnter={handlePointerEnter}
            onPointerMove={handlePointerMove}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={handlePointerLeave}
            style={
              {
                maxWidth: activeViewport.frameWidth,
                '--rx': '50%',
                '--ry': '46%',
              } as React.CSSProperties
            }
            className="relative w-full transition-[max-width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] rounded-xl bg-[#FAF6F0] text-[#241914] border border-[#E5D0AE]/35 shadow-[0_18px_40px_rgba(8,5,3,0.45)] overflow-hidden select-none touch-none"
          >
            {/* BASE VISIBLE LAYER */}
            <div>
              <div className="px-4 py-2.5 bg-[#EFE6D8] border-b border-[#8A6D4B]/22 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-[#8A6D4B]/60" />
                  <span className="size-2 rounded-full bg-[#C29868]/60" />
                  <span className="size-2 rounded-full bg-[#654B39]/60" />
                </div>
                <span className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#654B39] truncate">
                  yayasan-pendidikan.asis
                </span>
              </div>

              <div className={fixedMap.touch ? 'p-5 sm:p-6 space-y-5' : 'p-2.5 space-y-2'}>
                <div
                  className={
                    fixedMap.overflow
                      ? `grid gap-4 items-center ${viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`
                      : 'flex items-start justify-between gap-2 overflow-hidden'
                  }
                >
                  <div
                    className={
                      fixedMap.overflow
                        ? viewport === 'mobile'
                          ? 'space-y-2'
                          : 'col-span-8 space-y-2 min-w-0'
                        : 'min-w-0'
                    }
                  >
                    <span
                      className={`block font-mono uppercase transition-colors ${highlightRing('contrast')} ${
                        fixedMap.contrast
                          ? 'text-[10px] tracking-[0.18em] text-[#654B39] font-medium'
                          : 'text-[9px] tracking-[0.1em] text-[#D3C7B5]'
                      }`}
                    >
                      PROFIL LEMBAGA PENDIDIKAN
                    </span>

                    <h3
                      className={`font-serif font-medium text-[#241914] transition-all ${highlightRing('overflow')} ${
                        fixedMap.overflow
                          ? 'text-xl sm:text-2xl leading-tight'
                          : 'text-2xl leading-none whitespace-nowrap'
                      }`}
                    >
                      Yayasan Pendidikan Contoh Nusantara
                    </h3>

                    <p
                      className={`font-sans transition-colors ${
                        fixedMap.contrast
                          ? 'text-xs sm:text-sm text-[#3A281F]/88 leading-relaxed'
                          : 'text-[11px] text-[#B8A994] leading-tight'
                      }`}
                    >
                      Data profil sekolah, berita kegiatan, dan kontak lembaga terisi otomatis dari akun institusi.
                    </p>
                  </div>

                  <div
                    className={
                      fixedMap.overflow
                        ? viewport === 'mobile'
                          ? 'flex flex-wrap gap-2'
                          : 'col-span-4 flex sm:justify-end'
                        : 'shrink-0 pt-3'
                    }
                  >
                    <span
                      className={`inline-flex items-center justify-center font-mono uppercase whitespace-nowrap transition-all ${highlightRing('touch')} ${
                        fixedMap.touch
                          ? 'min-h-[44px] px-4 py-2 rounded-full bg-[#241914] text-[#FAF6F0] text-[10px] tracking-[0.14em]'
                          : 'h-7 px-2 rounded bg-[#C9BCA8] text-[#FAF6F0] text-[9px]'
                      }`}
                    >
                      Lihat Unit
                    </span>
                  </div>
                </div>

                <div
                  className={
                    fixedMap.touch
                      ? `grid gap-3 pt-4 border-t border-[#8A6D4B]/20 ${
                          viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'
                        }`
                      : 'grid grid-cols-3 gap-1 pt-2 border-t border-[#8A6D4B]/15'
                  }
                >
                  {[
                    { label: 'Unit Sekolah', value: '04 Unit' },
                    { label: 'Kabar Aktif', value: '18 Artikel' },
                    { label: 'Status Halaman', value: 'Terverifikasi' },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className={
                        fixedMap.touch
                          ? 'rounded-lg bg-[#EFE6D8]/75 px-3.5 py-2.5'
                          : 'bg-[#EFE6D8]/45 px-1.5 py-1 overflow-hidden'
                      }
                    >
                      <p
                        className={
                          fixedMap.contrast
                            ? 'font-mono text-[9px] tracking-[0.16em] uppercase text-[#654B39]'
                            : 'font-mono text-[8px] uppercase text-[#C7B9A5] truncate'
                        }
                      >
                        {stat.label}
                      </p>
                      <p
                        className={
                          fixedMap.touch
                            ? 'font-serif text-sm font-medium text-[#241914] mt-0.5'
                            : 'font-serif text-xs text-[#241914] truncate'
                        }
                      >
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* X-RAY QA BLUEPRINT OVERLAY */}
            {xrayAlwaysOn && (
              <>
                <div
                  aria-hidden="true"
                  style={{
                    clipPath: 'circle(88px at var(--rx, 50%) var(--ry, 46%))',
                    backgroundImage:
                      'linear-gradient(to right, rgba(229,208,174,0.11) 1px, transparent 1px), linear-gradient(to bottom, rgba(229,208,174,0.09) 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                  }}
                  className="pointer-events-none absolute inset-0 z-20 bg-[#1B120E]/96 text-[#E5D0AE] will-change-[clip-path]"
                >
                  <div className="absolute inset-0 grid grid-cols-12 gap-2 px-5 opacity-25">
                    {Array.from({ length: 12 }).map((_, colIdx) => (
                      <div key={colIdx} className="h-full border-x border-[#E5D0AE]/45" />
                    ))}
                  </div>

                  <div className="px-4 py-2.5 border-b border-[#E5D0AE]/25 flex items-center justify-between font-mono text-[9px] tracking-[0.18em] uppercase">
                    <span className="text-[#E5D0AE]">QA X-RAY · SKOR {fixedCount}/3</span>
                    <span
                      className={
                        fixedMap.contrast
                          ? 'text-[#E5D0AE]'
                          : 'text-[#FAF6F0] bg-[#8C2430] px-1.5 rounded'
                      }
                    >
                      {fixedMap.contrast ? 'AA+ 12.1:1 PASS' : 'CONTRAST 2.4:1 FAIL'}
                    </span>
                  </div>

                  <div className={fixedMap.touch ? 'p-5 sm:p-6 space-y-5' : 'p-2.5 space-y-2'}>
                    <div
                      className={
                        fixedMap.overflow
                          ? `grid gap-4 items-center ${viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`
                          : 'flex items-start justify-between gap-2'
                      }
                    >
                      <div
                        className={`space-y-1.5 border border-dashed p-2 rounded ${
                          fixedMap.overflow
                            ? viewport === 'mobile'
                              ? ''
                              : 'col-span-8'
                            : 'flex-1'
                        } ${
                          fixedMap.overflow && fixedMap.contrast
                            ? 'border-[#E5D0AE]/55'
                            : 'border-[#8C2430] bg-[#8C2430]/20'
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[9px] tracking-[0.14em] uppercase">
                          <span
                            className={
                              fixedMap.contrast
                                ? 'text-[#E5D0AE]'
                                : 'text-[#FAF6F0] bg-[#8C2430] px-1.5 rounded'
                            }
                          >
                            {fixedMap.contrast ? '#02 CONTRAST OK' : '#02 CONTRAST 2.4:1 FAIL'}
                          </span>
                          <span
                            className={
                              fixedMap.overflow
                                ? 'text-[#C4AB90]'
                                : 'text-[#FAF6F0] bg-[#8C2430] px-1.5 rounded'
                            }
                          >
                            {fixedMap.overflow ? '#01 WRAP OK' : '#01 OVERFLOW +28PX'}
                          </span>
                        </div>
                        <p className="font-mono text-[11px] text-[#FAF6F0]">
                          {fixedMap.overflow
                            ? 'min-width: 0 · text-wrap: balance'
                            : 'white-space: nowrap (CLIPPED)'}
                        </p>
                      </div>

                      <div
                        className={
                          fixedMap.overflow
                            ? viewport === 'mobile'
                              ? 'flex'
                              : 'col-span-4 flex sm:justify-end'
                            : 'shrink-0 pt-2'
                        }
                      >
                        <span
                          className={`inline-flex items-center justify-center px-3 font-mono text-[9px] tracking-[0.14em] uppercase rounded border border-dashed ${
                            fixedMap.touch
                              ? 'min-h-[44px] border-[#E5D0AE] text-[#E5D0AE] bg-[#3A281F]/80'
                              : 'h-7 border-[#8C2430] text-[#FAF6F0] bg-[#8C2430]/55'
                          }`}
                        >
                          {fixedMap.touch ? '#03 TAP 44PX PASS' : '#03 TAP 28PX FAIL'}
                        </span>
                      </div>
                    </div>

                    <div
                      className={`grid gap-3 pt-3 border-t border-dashed border-[#E5D0AE]/35 ${
                        fixedMap.touch && viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'
                      }`}
                    >
                      {['COL 1-4', 'COL 5-8', 'COL 9-12'].map((colLabel) => (
                        <div
                          key={colLabel}
                          className={`rounded border border-dashed px-2.5 py-2 font-mono text-[9px] tracking-[0.14em] uppercase ${
                            fixedMap.touch
                              ? 'border-[#E5D0AE]/45 text-[#E5D0AE]'
                              : 'border-[#8C2430]/85 text-[#FAF6F0]'
                          }`}
                        >
                          {colLabel} · {fixedMap.touch ? '16px GAP' : '4px CRAMPED'}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Circular Loupe Rim */}
                <div
                  aria-hidden="true"
                  style={{
                    transform:
                      'translate3d(calc(var(--rx, 50%) - 88px), calc(var(--ry, 46%) - 88px), 0)',
                  }}
                  className="pointer-events-none absolute top-0 left-0 z-30 size-[176px] rounded-full border border-[#E5D0AE]/75 shadow-[0_0_0_1px_rgba(33,24,20,0.65),inset_0_0_24px_rgba(229,208,174,0.16)] will-change-transform"
                >
                  <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-px h-2 bg-[#E5D0AE]" />
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-px h-2 bg-[#E5D0AE]" />
                  <span className="absolute top-1/2 -left-1 -translate-y-1/2 h-px w-2 bg-[#E5D0AE]" />
                  <span className="absolute top-1/2 -right-1 -translate-y-1/2 h-px w-2 bg-[#E5D0AE]" />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Interactive 3-Bug Audit Checklist */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {QA_CHECKPOINTS.map((item) => {
            const solved = fixedMap[item.key];
            const isFocused = focusedBug === item.key;
            return (
              <div
                key={item.code}
                onMouseEnter={() => setFocusedBug(item.key)}
                onMouseLeave={() => setFocusedBug((prev) => (prev === item.key ? null : prev))}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                  solved
                    ? 'bg-[#302119] border-[#E5D0AE]/35'
                    : isFocused
                      ? 'bg-[#302119] border-[#C29868]'
                      : 'bg-[#302119]/80 border-[#8C2430]/60'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#E5D0AE]">
                      {item.code} · {item.title}
                    </span>
                    {solved ? (
                      <CheckCircle2 className="size-3.5 text-[#E5D0AE] shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="size-3.5 text-[#D97C84] shrink-0" aria-hidden="true" />
                    )}
                  </div>
                  <p className="font-sans text-xs text-[#EFE6D8]/84 leading-relaxed">
                    {solved ? item.afterNote : item.beforeNote}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleBug(item.key)}
                  aria-pressed={solved}
                  className={`self-start inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-full font-mono text-[9.5px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                    solved
                      ? 'border border-[#E5D0AE]/35 bg-[#241914] text-[#E5D0AE] hover:border-[#E5D0AE]'
                      : 'bg-[#E5D0AE] text-[#241914] font-medium hover:bg-[#FAF6F0]'
                  }`}
                >
                  <span>{solved ? 'Tampilkan Bug Lagi' : 'Perbaiki Temuan'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Verified Link to Real ASIS Builder Case Study */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <p className="font-sans text-xs sm:text-sm text-[#EFE6D8]/82">
          Berangkat dari alur audit nyata PT Puskomedia:{' '}
          <span className="font-mono text-[#E5D0AE]">
            <CountUpNumber value={1950} /> komponen
          </span>{' '}
          dievaluasi (
          <span className="font-mono text-[#FAF6F0]">
            <CountUpNumber value={769} /> lolos standar
          </span>
          ).
        </p>

        <Link
          to="/projects/asis-builder-page-generator"
          data-cursor="view"
          onMouseEnter={() => prefetchRoute('/projects/asis-builder-page-generator')}
          onFocus={() => prefetchRoute('/projects/asis-builder-page-generator')}
          className="btn-atelier-ghost self-start sm:self-auto shrink-0 inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full border border-[#E5D0AE]/40 text-[#E5D0AE] hover:bg-[#E5D0AE] hover:text-[#241914] font-mono text-[10px] tracking-[0.15em] uppercase transition-colors"
        >
          <span>Studi Kasus ASIS Builder</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
};
