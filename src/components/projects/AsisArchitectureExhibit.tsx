import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Database,
  Layers,
  Monitor,
  Smartphone,
  Tablet,
} from 'lucide-react';

type TemplatePageId = 'profil' | 'kabar' | 'kontak' | 'lembaga';
type PreviewViewport = 'desktop' | 'tablet' | 'mobile';

const TEMPLATE_PAGES: ReadonlyArray<{
  id: TemplatePageId;
  label: string;
  blocks: readonly string[];
  hydrationFields: readonly string[];
}> = [
  {
    id: 'profil',
    label: 'Profil',
    blocks: ['Hero Identitas Sekolah', 'Visi & Misi Lembaga', 'Sambutan Pimpinan', 'Statistik Siswa & Guru'],
    hydrationFields: ['Nama Lembaga', 'Logo & Akreditasi', 'Jumlah Siswa & Guru'],
  },
  {
    id: 'kabar',
    label: 'Kabar',
    blocks: ['Sorotan Berita Utama', 'Grid Artikel & Agenda', 'Kategori Kegiatan', 'Footer Kontak Cepat'],
    hydrationFields: ['Nama Lembaga', 'Feed Berita Aktif', 'Kanal Media Resmi'],
  },
  {
    id: 'kontak',
    label: 'Kontak',
    blocks: ['Alamat & Jam Layanan', 'Telepon & Email Resmi', 'Peta Lokasi Sekolah', 'Formulir Pesan'],
    hydrationFields: ['Alamat Lengkap', 'Nomor Telepon & Email', 'Koordinat Lembaga'],
  },
  {
    id: 'lembaga',
    label: 'Lembaga',
    blocks: ['Struktur Yayasan', 'Daftar Unit Pendidikan', 'Fasilitas & Prestasi', 'Statistik Tahunan'],
    hydrationFields: ['Identitas Yayasan', 'Daftar Unit & Jurusan', 'Statistik Terverifikasi'],
  },
];

const VIEWPORT_OPTIONS: ReadonlyArray<{
  id: PreviewViewport;
  label: string;
  widthClass: string;
  colsClass: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  {
    id: 'desktop',
    label: 'Desktop',
    widthClass: 'max-w-full',
    colsClass: 'grid-cols-2',
    Icon: Monitor,
  },
  {
    id: 'tablet',
    label: 'Tablet',
    widthClass: 'max-w-[440px]',
    colsClass: 'grid-cols-2',
    Icon: Tablet,
  },
  {
    id: 'mobile',
    label: 'Mobile',
    widthClass: 'max-w-[260px]',
    colsClass: 'grid-cols-1',
    Icon: Smartphone,
  },
];

/**
 * NDA-safe interactive architectural exhibit for ASIS Builder (PT Puskomedia Indonesia Kreatif):
 * 1. Template Page Generator Flow with live Desktop / Tablet / Mobile layout switcher.
 * 2. Institutional Auto-Hydration Pipeline (Akun Lembaga -> Identitas/Kontak/Statistik -> Render).
 * 3. Builder Quality & Cross-Device Verification Workflow alongside the engineering team.
 */
export const AsisArchitectureExhibit: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<TemplatePageId>('profil');
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');

  const activeTemplate =
    TEMPLATE_PAGES.find((t) => t.id === selectedTemplate) ?? TEMPLATE_PAGES[0];
  const activeViewport =
    VIEWPORT_OPTIONS.find((v) => v.id === viewport) ?? VIEWPORT_OPTIONS[0];

  return (
    <div className="space-y-5">
      {/* LAYER 1 & 2: Template Generator Flow + Institutional Auto-Hydration */}
      <div className="rounded-2xl border border-champagne/26 bg-obsidian text-ivory p-5 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-champagne/18">
          <div className="space-y-0.5">
            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-champagne">
              ARSITEKTUR NDA-SAFE · ASIS BUILDER
            </p>
            <h3 className="font-serif text-xl sm:text-2xl font-light text-ivory">
              Template Generator &amp; Institutional Auto-Hydration
            </h3>
          </div>

          <div
            role="group"
            aria-label="Pilih ukuran pratinjau responsif templat"
            className="inline-flex items-center gap-1 rounded-full border border-champagne/25 bg-espresso/75 p-1"
          >
            {VIEWPORT_OPTIONS.map(({ id, label, Icon }) => {
              const isActive = viewport === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewport(id)}
                  aria-pressed={isActive}
                  className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-champagne text-obsidian font-medium'
                      : 'text-taupe hover:text-ivory'
                  }`}
                >
                  <Icon className="size-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Layer 1: Template Page Switcher + Schematic Responsive Frame */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-champagne/90">
              <Layers className="size-3.5" aria-hidden="true" />
              01 · Template Application Flow
            </span>
            <div
              role="group"
              aria-label="Pilih jenis templat halaman lembaga"
              className="flex flex-wrap gap-1.5"
            >
              {TEMPLATE_PAGES.map((tpl) => {
                const isSelected = tpl.id === selectedTemplate;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplate(tpl.id)}
                    aria-pressed={isSelected}
                    className={`min-h-[36px] px-3 py-1 rounded-lg border font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-champagne bg-[#3A281F] text-ivory'
                        : 'border-champagne/20 bg-espresso/55 text-taupe hover:border-champagne/50 hover:text-ivory'
                    }`}
                  >
                    {tpl.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-champagne/20 bg-[#18110E] p-4 sm:p-5">
            <div
              className={`mx-auto w-full ${activeViewport.widthClass} transition-all duration-300 rounded-lg border border-champagne/28 bg-linear-to-b from-[#251A15] to-[#1B130F] p-3.5 sm:p-4 space-y-3`}
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-champagne/15 font-mono text-[9px] tracking-[0.16em] uppercase text-taupe">
                <span className="text-champagne">TEMPLAT · {activeTemplate.label}</span>
                <span>{activeViewport.label} VIEW</span>
              </div>
              <div className={`grid ${activeViewport.colsClass} gap-2.5`}>
                {activeTemplate.blocks.map((block, idx) => (
                  <div
                    key={block}
                    className={`rounded-md border border-champagne/18 bg-obsidian/70 px-3 py-2.5 space-y-1 ${
                      idx === 0 && activeViewport.colsClass === 'grid-cols-2'
                        ? 'col-span-2 border-champagne/35 bg-[#302119]/80'
                        : ''
                    }`}
                  >
                    <span className="block font-mono text-[9px] tracking-[0.16em] uppercase text-champagne/80 tabular-nums">
                      BLOK 0{idx + 1}
                    </span>
                    <span className="block font-sans text-xs text-ivory/90">
                      {block}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Layer 2: Institutional Auto-Hydration Pipeline */}
        <div className="pt-4 border-t border-champagne/16 space-y-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-champagne/90">
            <Database className="size-3.5" aria-hidden="true" />
            02 · Institutional Auto-Hydration Pipeline
          </span>
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1.2fr_auto_1fr] gap-2.5 items-center">
            <div className="rounded-xl border border-champagne/20 bg-espresso/60 p-3.5 space-y-1">
              <p className="font-mono text-[9px] tracking-[0.18em] uppercase text-champagne">
                SUMBER DATA
              </p>
              <p className="font-serif text-base text-ivory">Akun Lembaga</p>
              <p className="font-sans text-xs text-ivory/75">
                Profil sekolah &amp; yayasan terpusat
              </p>
            </div>

            <ArrowRight
              className="hidden md:block size-4 text-champagne/70 mx-auto"
              aria-hidden="true"
            />

            <div className="rounded-xl border border-champagne/35 bg-[#302119] p-3.5 space-y-1.5">
              <p className="font-mono text-[9px] tracking-[0.18em] uppercase text-champagne">
                AUTO-HYDRATION · {activeTemplate.label}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {activeTemplate.hydrationFields.map((field) => (
                  <span
                    key={field}
                    className="px-2 py-0.5 rounded border border-champagne/25 bg-obsidian/70 font-mono text-[9px] tracking-[0.1em] uppercase text-ivory/90"
                  >
                    {field}
                  </span>
                ))}
              </div>
            </div>

            <ArrowRight
              className="hidden md:block size-4 text-champagne/70 mx-auto"
              aria-hidden="true"
            />

            <div className="rounded-xl border border-champagne/20 bg-espresso/60 p-3.5 space-y-1">
              <p className="font-mono text-[9px] tracking-[0.18em] uppercase text-champagne">
                KELUARAN HALAMAN
              </p>
              <p className="font-serif text-base text-ivory">Render Siap Terbit</p>
              <p className="font-sans text-xs text-ivory/75">
                Rapi lintas desktop, tablet &amp; ponsel
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* LAYER 3: Builder Development & Cross-Device UI Quality Checklist (Monochrome-Warm) */}
      <div className="rounded-2xl border border-bronze/25 bg-offwhite text-espresso p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-espresso/12">
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-cognac font-medium">
              03 · PENGEMBANGAN &amp; KUALITAS BUILDER
            </p>
            <h3 className="font-serif text-xl sm:text-2xl font-light text-espresso mt-0.5">
              Pengecekan Komponen &amp; Responsivitas Bersama Tim
            </h3>
          </div>
          <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-bronze">
            PT PUSKOMEDIA · MAGANG KAMPUS BERDAMPAK
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-0 sm:divide-x sm:divide-espresso/14 pt-1">
          <div className="sm:pr-5 space-y-1.5">
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-bronze">
              01 · ALUR TEMPLAT
            </p>
            <p className="font-serif text-lg font-medium text-espresso">
              Penerapan Tanpa Kode
            </p>
            <p className="font-sans text-xs text-espresso/78 leading-relaxed">
              Merapikan alur pemakaian templat halaman profil, kabar, kontak, dan unit lembaga agar langsung siap pakai oleh operator sekolah.
            </p>
          </div>

          <div className="pt-4 border-t border-espresso/12 sm:pt-0 sm:border-t-0 sm:px-5 space-y-1.5">
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-espresso font-medium">
              <CheckCircle2 className="size-3.5 text-cognac" aria-hidden="true" />
              02 · DATA LEMBAGA
            </p>
            <p className="font-serif text-lg font-medium text-espresso">
              Isi Otomatis Akun
            </p>
            <p className="font-sans text-xs text-espresso/78 leading-relaxed">
              Menghubungkan identitas, kontak, dan statistik lembaga langsung ke blok halaman supaya data konsisten di seluruh templat.
            </p>
          </div>

          <div className="pt-4 border-t border-espresso/12 sm:pt-0 sm:border-t-0 sm:pl-5 space-y-1.5">
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-cognac font-medium">
              03 · UJI &amp; DOKUMENTASI
            </p>
            <p className="font-serif text-lg font-medium text-espresso">
              Cek Komponen &amp; Bukti Visual
            </p>
            <p className="font-sans text-xs text-espresso/78 leading-relaxed">
              Mengecek perilaku komponen lintas desktop, tablet, dan ponsel serta merapikan catatan perbaikan bergambar untuk tim developer.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
