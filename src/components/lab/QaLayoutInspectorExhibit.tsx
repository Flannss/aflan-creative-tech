import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowUpRight, CheckCircle2, Monitor, Smartphone, Tablet } from 'lucide-react';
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
    beforeNote: 'Judul lembaga & tombol aksi keluar jalur pada lebar sempit.',
    afterNote: 'Teks wrap rapi dengan batas `min-w-0` dan jarak konsisten.',
  },
  {
    code: '#02',
    title: 'Kontras & Keterbacaan AA+',
    beforeNote: 'Label metadata pudar di atas permukaan terang (rasio < 3:1).',
    afterNote: 'Kontras teks espresso di atas ivory menembus standar AA+.',
  },
  {
    code: '#03',
    title: 'Hierarki Padding & Target Sentuh',
    beforeNote: 'Tombol utama terlalu tipis (`28px`) dan menempel tepi kartu.',
    afterNote: 'Target klik lega (`>= 44px`) dan grid responsif di 3 layar.',
  },
] as const;

/**
 * Module 01 — QA Responsive & Layout Inspector:
 * Live interactive demonstration of Aflan's real Puskomedia ASIS Builder QA workflow
 * (NDA-safe specimen card showing Before QA bugs vs After QA fixes across 3 viewports).
 */
export const QaLayoutInspectorExhibit: React.FC = () => {
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [qaState, setQaState] = useState<QaState>('before');

  const activeViewport =
    VIEWPORT_SPECS.find((item) => item.id === viewport) ?? VIEWPORT_SPECS[0];
  const isFixed = qaState === 'after';

  return (
    <div className="space-y-6">
      {/* Top Interactive Control Strip */}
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

        {/* Before QA vs After QA Switch */}
        <div
          role="group"
          aria-label="Pilih kondisi sebelum atau sesudah audit QA"
          className="inline-flex items-center gap-1 rounded-full bg-[#211814] border border-[#453227] p-1"
        >
          <button
            type="button"
            onClick={() => setQaState('before')}
            aria-pressed={!isFixed}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
              !isFixed
                ? 'bg-[#8C2430] text-[#F6F1E9] font-medium'
                : 'text-[#EAE0D0]/78 hover:text-[#DFC8A6]'
            }`}
          >
            <AlertTriangle className="size-3.5" aria-hidden="true" />
            <span>Before QA (Bug)</span>
          </button>
          <button
            type="button"
            onClick={() => setQaState('after')}
            aria-pressed={isFixed}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
              isFixed
                ? 'bg-[#DFC8A6] text-[#211814] font-medium'
                : 'text-[#EAE0D0]/78 hover:text-[#DFC8A6]'
            }`}
          >
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            <span>After QA (Rapi)</span>
          </button>
        </div>
      </div>

      {/* Interactive Specimen Viewport Stage */}
      <div
        data-cursor="active"
        className="rounded-2xl bg-[#211814] border border-[#453227] p-4 sm:p-6 space-y-5 overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#453227] font-mono text-[10px] tracking-[0.16em] uppercase">
          <span className="text-[#C2AA91]">
            PREVIEW FRAME · {activeViewport.label} ({activeViewport.widthLabel})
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

        {/* Simulated Responsive Device Container */}
        <div className="flex justify-center py-2">
          <div
            style={{ maxWidth: activeViewport.frameWidth }}
            className="w-full transition-[max-width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] rounded-xl bg-[#F6F1E9] text-[#211814] border border-[#DFC8A6]/35 shadow-[0_18px_40px_rgba(8,5,3,0.45)] overflow-hidden"
          >
            {/* Specimen Top Bar */}
            <div className="px-4 py-2.5 bg-[#EAE0D0] border-b border-[#8A6D4B]/22 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[#8A6D4B]/60" />
                <span className="size-2 rounded-full bg-[#B08960]/60" />
                <span className="size-2 rounded-full bg-[#654B39]/60" />
              </div>
              <span className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#654B39] truncate">
                demo-profil-lembaga.asis
              </span>
            </div>

            {/* Specimen Content Body (Visually Contrasts Before QA vs After QA) */}
            <div className={isFixed ? 'p-5 sm:p-6 space-y-5' : 'p-2.5 space-y-2'}>
              <div
                className={
                  isFixed
                    ? `grid gap-4 items-center ${viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`
                    : 'flex items-start justify-between gap-2 overflow-hidden'
                }
              >
                <div className={isFixed ? (viewport === 'mobile' ? 'space-y-2' : 'col-span-8 space-y-2 min-w-0') : 'min-w-0'}>
                  <div className="flex items-center gap-2">
                    <span
                      className={
                        isFixed
                          ? 'font-mono text-[10px] tracking-[0.18em] uppercase text-[#654B39] font-medium'
                          : 'font-mono text-[9px] tracking-[0.1em] uppercase text-[#C9BCA8]'
                      }
                    >
                      PROFIL LEMBAGA PENDIDIKAN
                    </span>
                    {!isFixed && (
                      <span className="px-1.5 py-0.5 rounded bg-[#8C2430] text-[#F6F1E9] font-mono text-[8.5px]">
                        #02 Kontras
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <h3
                      className={
                        isFixed
                          ? 'font-serif text-xl sm:text-2xl leading-tight font-medium text-[#211814]'
                          : 'font-serif text-2xl leading-none font-medium text-[#211814] whitespace-nowrap'
                      }
                    >
                      Yayasan Pendidikan Contoh Nusantara
                    </h3>
                    {!isFixed && (
                      <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#8C2430] text-[#F6F1E9] font-mono text-[8.5px]">
                        #01 Overflow
                      </span>
                    )}
                  </div>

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
                        : 'inline-flex items-center gap-1.5 h-7 px-2 rounded bg-[#C9BCA8] text-[#FAF7F1] font-mono text-[9px] whitespace-nowrap'
                    }
                  >
                    <span>Lihat Unit</span>
                    {!isFixed && (
                      <span className="px-1 rounded bg-[#8C2430] text-[#F6F1E9] text-[8px]">
                        #03
                      </span>
                    )}
                  </span>
                </div>
              </div>

              {/* Mini Institutional Stats Row */}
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
                    <p className={isFixed ? 'font-serif text-sm font-medium text-[#211814] mt-0.5' : 'font-serif text-xs text-[#211814] truncate'}>
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Concise 3-Point Inspection Readout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          {QA_CHECKPOINTS.map((item) => (
            <div
              key={item.code}
              className={`rounded-xl border p-3.5 space-y-1 transition-colors ${
                isFixed
                  ? 'bg-[#2A1F1A] border-[#DFC8A6]/22'
                  : 'bg-[#2A1F1A] border-[#8C2430]/55'
              }`}
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.16em] uppercase">
                <span className={isFixed ? 'text-[#DFC8A6]' : 'text-[#F6F1E9]'}>
                  {item.code} · {item.title}
                </span>
              </div>
              <p className="font-sans text-xs text-[#EAE0D0]/78 leading-relaxed">
                {isFixed ? item.afterNote : item.beforeNote}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Link to Real ASIS Builder Case Study */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <p className="font-sans text-xs sm:text-sm text-[#EAE0D0]/82">
          Diambil dari alur audit nyata di PT Puskomedia:{' '}
          <span className="font-mono text-[#DFC8A6]">
            <CountUpNumber value={1950} /> komponen
          </span>{' '}
          dievaluasi (<span className="font-mono text-[#F6F1E9]"><CountUpNumber value={769} /> lolos standar</span>).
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
