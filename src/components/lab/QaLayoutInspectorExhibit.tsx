import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Monitor,
  ScanEye,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { CountUpNumber } from '@/components/motion/EditorialText';
import { prefetchRoute } from '@/utils/routePrefetch';

type ViewportMode = 'desktop' | 'tablet' | 'mobile';
type QaState = 'before' | 'after';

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

const QA_CHECKPOINTS = [
  {
    code: '#01',
    title: 'Overflow & Pemenggalan Teks',
    beforeNote: 'Judul lembaga keluar batas kartu (+28px) pada layar sempit.',
    afterNote: 'Teks wrap alami dengan batas `min-w-0` dan jarak baris seimbang.',
  },
  {
    code: '#02',
    title: 'Kontras & Keterbacaan AA+',
    beforeNote: 'Label metadata pudar di atas ivory (rasio 2.4:1 — gagal AA).',
    afterNote: 'Kontras teks espresso di atas ivory menembus 12.1:1 (AAA).',
  },
  {
    code: '#03',
    title: 'Padding & Target Sentuh',
    beforeNote: 'Tombol utama tipis (`28px`) dan ruang napas antarkolom terlalu rapat.',
    afterNote: 'Target sentuh `44px`, padding `24px`, dan grid responsif 3 layar.',
  },
] as const;

/**
 * Module 01 — QA X-Ray Loupe:
 * Interactive circular X-Ray magnifying lens (`clip-path: circle(88px at var(--rx) var(--ry))`)
 * driven strictly via DOM CSS variables (0 React re-renders during pointer/touch movement).
 * Echoes the Atelier Loupe cursor and Aflan's real PT Puskomedia ASIS Builder (1.950) QA audit.
 */
export const QaLayoutInspectorExhibit: React.FC = () => {
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [qaState, setQaState] = useState<QaState>('before');
  const [xrayAlwaysOn, setXrayAlwaysOn] = useState<boolean>(true);
  const cardStageRef = useRef<HTMLDivElement | null>(null);

  const activeViewport =
    VIEWPORT_SPECS.find((item) => item.id === viewport) ?? VIEWPORT_SPECS[0];
  const isFixed = qaState === 'after';

  const updateLensCoords = (clientX: number, clientY: number) => {
    const el = cardStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
    el.style.setProperty('--rx', `${x}px`);
    el.style.setProperty('--ry', `${y}px`);
    el.dataset.xrayHover = 'true';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    updateLensCoords(e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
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
    const el = cardStageRef.current;
    if (!el) return;
    el.dataset.xrayHover = 'false';
    el.style.setProperty('--rx', '50%');
    el.style.setProperty('--ry', '46%');
  };

  return (
    <div className="space-y-6">
      {/* Top Interactive Controls: Viewport Width + Bug/Rapi Switch + X-Ray Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Pilih ukuran layar uji"
          className="inline-flex items-center gap-1 rounded-full bg-[#211814] border border-[#453227] p-1"
        >
          {VIEWPORT_SPECS.map((vp) => {
            const Icon = vp.icon;
            const active = viewport === vp.id;
            return (
              <button
                key={vp.id}
                type="button"
                onClick={() => setViewport(vp.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#DFC8A6] text-[#211814] font-medium'
                    : 'text-[#EAE0D0]/78 hover:text-[#DFC8A6]'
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
          <div
            role="group"
            aria-label="Mode perbandingan sebelum atau sesudah audit QA"
            className="inline-flex items-center gap-1 rounded-full bg-[#211814] border border-[#453227] p-1"
          >
            <button
              type="button"
              onClick={() => setQaState('before')}
              aria-pressed={!isFixed}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                !isFixed
                  ? 'bg-[#8C2430] text-[#F6F1E9] font-medium'
                  : 'text-[#EAE0D0]/78 hover:text-[#DFC8A6]'
              }`}
            >
              <AlertTriangle className="size-3.5" aria-hidden="true" />
              <span>Bug</span>
            </button>
            <button
              type="button"
              onClick={() => setQaState('after')}
              aria-pressed={isFixed}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                isFixed
                  ? 'bg-[#DFC8A6] text-[#211814] font-medium'
                  : 'text-[#EAE0D0]/78 hover:text-[#DFC8A6]'
              }`}
            >
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              <span>Rapi</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setXrayAlwaysOn((prev) => !prev)}
            aria-pressed={xrayAlwaysOn}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full border font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
              xrayAlwaysOn
                ? 'border-[#DFC8A6]/55 bg-[#33241C] text-[#DFC8A6]'
                : 'border-[#453227] bg-[#211814] text-[#EAE0D0]/72 hover:text-[#DFC8A6]'
            }`}
          >
            <ScanEye className="size-3.5" aria-hidden="true" />
            <span>Lensa X-Ray</span>
          </button>
        </div>
      </div>

      {/* Interactive X-Ray Specimen Stage */}
      <div className="rounded-2xl bg-[#211814] border border-[#453227] p-4 sm:p-6 space-y-5 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#453227] font-mono text-[10px] tracking-[0.16em] uppercase">
          <span className="text-[#C2AA91]">
            GERAKKAN KURSOR / GESER DI KARTU UNTUK X-RAY · {activeViewport.label} ({activeViewport.widthLabel})
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border tabular-nums ${
              isFixed
                ? 'border-[#DFC8A6]/45 text-[#DFC8A6] bg-[#33241C]'
                : 'border-[#8C2430]/75 text-[#F6F1E9] bg-[#8C2430]/35'
            }`}
          >
            {isFixed ? '3/3 CEK LOLOS' : '3 TEMUAN LAYOUT'}
          </span>
        </div>

        {/* Simulated Responsive Device Card with Real Circular X-Ray Lens */}
        <div className="flex justify-center py-2">
          <div
            ref={cardStageRef}
            data-cursor="active"
            data-xray-hover="false"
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
            className="relative w-full transition-[max-width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] rounded-xl bg-[#F6F1E9] text-[#211814] border border-[#DFC8A6]/35 shadow-[0_18px_40px_rgba(8,5,3,0.45)] overflow-hidden select-none touch-none"
          >
            {/* BASE VISIBLE LAYER: Realistic Institutional Web Specimen */}
            <div>
              <div className="px-4 py-2.5 bg-[#EAE0D0] border-b border-[#8A6D4B]/22 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-[#8A6D4B]/60" />
                  <span className="size-2 rounded-full bg-[#B08960]/60" />
                  <span className="size-2 rounded-full bg-[#654B39]/60" />
                </div>
                <span className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#654B39] truncate">
                  yayasan-pendidikan.asis
                </span>
              </div>

              <div className={isFixed ? 'p-5 sm:p-6 space-y-5' : 'p-2.5 space-y-2'}>
                <div
                  className={
                    isFixed
                      ? `grid gap-4 items-center ${viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`
                      : 'flex items-start justify-between gap-2 overflow-hidden'
                  }
                >
                  <div
                    className={
                      isFixed
                        ? viewport === 'mobile'
                          ? 'space-y-2'
                          : 'col-span-8 space-y-2 min-w-0'
                        : 'min-w-0'
                    }
                  >
                    <span
                      className={
                        isFixed
                          ? 'block font-mono text-[10px] tracking-[0.18em] uppercase text-[#654B39] font-medium'
                          : 'block font-mono text-[9px] tracking-[0.1em] uppercase text-[#C9BCA8]'
                      }
                    >
                      PROFIL LEMBAGA PENDIDIKAN
                    </span>

                    <h3
                      className={
                        isFixed
                          ? 'font-serif text-xl sm:text-2xl leading-tight font-medium text-[#211814]'
                          : 'font-serif text-2xl leading-none font-medium text-[#211814] whitespace-nowrap'
                      }
                    >
                      Yayasan Pendidikan Contoh Nusantara
                    </h3>

                    <p
                      className={
                        isFixed
                          ? 'font-sans text-xs sm:text-sm text-[#33241C]/85 leading-relaxed'
                          : 'font-sans text-[11px] text-[#33241C]/65 leading-tight'
                      }
                    >
                      Data profil sekolah, berita kegiatan, dan kontak lembaga terisi otomatis dari akun institusi.
                    </p>
                  </div>

                  <div
                    className={
                      isFixed
                        ? viewport === 'mobile'
                          ? 'flex flex-wrap gap-2'
                          : 'col-span-4 flex sm:justify-end'
                        : 'shrink-0 pt-4'
                    }
                  >
                    <span
                      className={
                        isFixed
                          ? 'inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-full bg-[#211814] text-[#F6F1E9] font-mono text-[10px] tracking-[0.14em] uppercase whitespace-nowrap'
                          : 'inline-flex items-center h-7 px-2 rounded bg-[#C9BCA8] text-[#FAF7F1] font-mono text-[9px] whitespace-nowrap'
                      }
                    >
                      Lihat Unit
                    </span>
                  </div>
                </div>

                <div
                  className={
                    isFixed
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
                        isFixed
                          ? 'rounded-lg bg-[#EAE0D0]/65 px-3.5 py-2.5'
                          : 'bg-[#EAE0D0]/40 px-1.5 py-1 overflow-hidden'
                      }
                    >
                      <p
                        className={
                          isFixed
                            ? 'font-mono text-[9px] tracking-[0.16em] uppercase text-[#654B39]'
                            : 'font-mono text-[8px] uppercase text-[#B5A692] truncate'
                        }
                      >
                        {stat.label}
                      </p>
                      <p
                        className={
                          isFixed
                            ? 'font-serif text-sm font-medium text-[#211814] mt-0.5'
                            : 'font-serif text-xs text-[#211814] truncate'
                        }
                      >
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* X-RAY QA BLUEPRINT OVERLAY (Zero React Re-Renders via CSS Var Clip-Path) */}
            {xrayAlwaysOn && (
              <>
                <div
                  aria-hidden="true"
                  style={{
                    clipPath: 'circle(88px at var(--rx, 50%) var(--ry, 46%))',
                    backgroundImage:
                      'linear-gradient(to right, rgba(223,200,166,0.11) 1px, transparent 1px), linear-gradient(to bottom, rgba(223,200,166,0.09) 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                  }}
                  className="pointer-events-none absolute inset-0 z-20 bg-[#1A120E]/96 text-[#DFC8A6] will-change-[clip-path]"
                >
                  {/* 12-Column CSS Blueprint Overlay */}
                  <div className="absolute inset-0 grid grid-cols-12 gap-2 px-5 opacity-25">
                    {Array.from({ length: 12 }).map((_, colIdx) => (
                      <div key={colIdx} className="h-full border-x border-[#DFC8A6]/45" />
                    ))}
                  </div>

                  {/* X-Ray Top Chrome */}
                  <div className="px-4 py-2.5 border-b border-[#DFC8A6]/25 flex items-center justify-between font-mono text-[9px] tracking-[0.18em] uppercase">
                    <span className="text-[#DFC8A6]">QA X-RAY · GRID 12-COL</span>
                    <span className={isFixed ? 'text-[#DFC8A6]' : 'text-[#F6F1E9] bg-[#8C2430] px-1.5 rounded'}>
                      {isFixed ? 'AA+ 12.1:1 PASS' : 'CONTRAST 2.4:1 FAIL'}
                    </span>
                  </div>

                  {/* X-Ray Structural Callouts Aligned to Card Regions */}
                  <div className={isFixed ? 'p-5 sm:p-6 space-y-5' : 'p-2.5 space-y-2'}>
                    <div
                      className={
                        isFixed
                          ? `grid gap-4 items-center ${viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`
                          : 'flex items-start justify-between gap-2'
                      }
                    >
                      <div
                        className={
                          isFixed
                            ? viewport === 'mobile'
                              ? 'space-y-2 border border-dashed border-[#DFC8A6]/55 p-2 rounded'
                              : 'col-span-8 space-y-2 border border-dashed border-[#DFC8A6]/55 p-2 rounded'
                            : 'space-y-1.5 border border-dashed border-[#8C2430] bg-[#8C2430]/20 p-1.5 rounded flex-1'
                        }
                      >
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[9px] tracking-[0.14em] uppercase">
                          <span className={isFixed ? 'text-[#DFC8A6]' : 'text-[#FAF3E6] bg-[#8C2430] px-1.5 rounded'}>
                            {isFixed ? 'CONTRAST 12.1:1 OK' : '#02 CONTRAST 2.4:1 FAIL'}
                          </span>
                          <span className={isFixed ? 'text-[#C2AA91]' : 'text-[#FAF3E6] bg-[#8C2430] px-1.5 rounded'}>
                            {isFixed ? 'WRAP MIN-W-0 OK' : '#01 OVERFLOW +28PX'}
                          </span>
                        </div>
                        <p className="font-mono text-[11px] text-[#FAF3E6]">
                          {isFixed
                            ? 'padding: 24px · gap: 16px · line-height: 1.25'
                            : 'padding: 10px · white-space: nowrap (CLIP)'}
                        </p>
                      </div>

                      <div
                        className={
                          isFixed
                            ? viewport === 'mobile'
                              ? 'flex'
                              : 'col-span-4 flex sm:justify-end'
                            : 'shrink-0 pt-3'
                        }
                      >
                        <span
                          className={`inline-flex items-center justify-center px-3 font-mono text-[9px] tracking-[0.14em] uppercase rounded border border-dashed ${
                            isFixed
                              ? 'min-h-[44px] border-[#DFC8A6] text-[#DFC8A6] bg-[#33241C]/80'
                              : 'h-7 border-[#8C2430] text-[#FAF3E6] bg-[#8C2430]/55'
                          }`}
                        >
                          {isFixed ? 'TAP 44px PASS' : '#03 TAP 28px FAIL'}
                        </span>
                      </div>
                    </div>

                    <div
                      className={`grid gap-3 pt-3 border-t border-dashed border-[#DFC8A6]/35 ${
                        isFixed && viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'
                      }`}
                    >
                      {['COL 1-4', 'COL 5-8', 'COL 9-12'].map((colLabel) => (
                        <div
                          key={colLabel}
                          className={`rounded border border-dashed px-2.5 py-2 font-mono text-[9px] tracking-[0.14em] uppercase ${
                            isFixed
                              ? 'border-[#DFC8A6]/45 text-[#DFC8A6]'
                              : 'border-[#8C2430]/85 text-[#FAF3E6]'
                          }`}
                        >
                          {colLabel} · {isFixed ? '16px GAP' : '4px CRAMPED'}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Crisp Circular Loupe Rim Tracking CSS Vars (Zero React Re-Renders) */}
                <div
                  aria-hidden="true"
                  style={{
                    transform:
                      'translate3d(calc(var(--rx, 50%) - 88px), calc(var(--ry, 46%) - 88px), 0)',
                  }}
                  className="pointer-events-none absolute top-0 left-0 z-30 size-[176px] rounded-full border border-[#DFC8A6]/75 shadow-[0_0_0_1px_rgba(33,24,20,0.65),inset_0_0_24px_rgba(223,200,166,0.16)] will-change-transform"
                >
                  <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-px h-2 bg-[#DFC8A6]" />
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-px h-2 bg-[#DFC8A6]" />
                  <span className="absolute top-1/2 -left-1 -translate-y-1/2 h-px w-2 bg-[#DFC8A6]" />
                  <span className="absolute top-1/2 -right-1 -translate-y-1/2 h-px w-2 bg-[#DFC8A6]" />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Concise 3-Point Inspection Readout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {QA_CHECKPOINTS.map((item) => (
            <div
              key={item.code}
              className={`rounded-xl border p-3.5 space-y-1 transition-colors ${
                isFixed
                  ? 'bg-[#2A1F1A] border-[#DFC8A6]/22'
                  : 'bg-[#2A1F1A] border-[#8C2430]/55'
              }`}
            >
              <div className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#DFC8A6]">
                {item.code} · {item.title}
              </div>
              <p className="font-sans text-xs text-[#EAE0D0]/80 leading-relaxed">
                {isFixed ? item.afterNote : item.beforeNote}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Link to Real ASIS Builder Case Study */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <p className="font-sans text-xs sm:text-sm text-[#EAE0D0]/82">
          Terinspirasi dari alur audit nyata PT Puskomedia:{' '}
          <span className="font-mono text-[#DFC8A6]">
            <CountUpNumber value={1950} /> komponen
          </span>{' '}
          dievaluasi (
          <span className="font-mono text-[#F6F1E9]">
            <CountUpNumber value={769} /> lolos standar
          </span>
          ).
        </p>

        <Link
          to="/projects/asis-builder-page-generator"
          data-cursor="view"
          onMouseEnter={() => prefetchRoute('/projects/asis-builder-page-generator')}
          onFocus={() => prefetchRoute('/projects/asis-builder-page-generator')}
          className="self-start sm:self-auto shrink-0 inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full border border-[#DFC8A6]/40 text-[#DFC8A6] hover:bg-[#DFC8A6] hover:text-[#211814] font-mono text-[10px] tracking-[0.15em] uppercase transition-colors"
        >
          <span>Studi Kasus ASIS Builder</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
};
