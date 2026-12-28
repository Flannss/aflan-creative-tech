import React, { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Calendar,
  Download,
  ExternalLink,
  FileText,
  Github,
  GraduationCap,
  Linkedin,
  MapPin,
} from 'lucide-react';
import { personalData } from '@/data/personal';
import { contactData } from '@/data/contact';
import { getProjectBySlug } from '@/data/projects';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { calculateExactAge } from '@/utils/age';
import { NextChapterStrip } from '@/components/layout/NextChapterStrip';
import { MarkerHighlight } from '@/components/motion/EditorialText';
import { CalmBackdrop } from '@/components/motion/CalmBackdrop';
import { KineticLabel } from '@/components/motion/KineticLabel';
import { HairlineRule, Reveal } from '@/components/motion/Reveal';
import { RollingNumber } from '@/components/motion/RollingNumber';
import { SectionSeam } from '@/components/motion/SectionSeam';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { TextReveal } from '@/components/motion/TextReveal';
import { ParallaxFrame } from '@/components/motion/ParallaxFrame';
import { MonogramMark } from '@/components/brand/Monogram';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { AuditRadialChart } from '@/components/viz/AuditRadialChart';
import { cvData, openCvModal } from '@/data/cv';
import {
  EditorialAccordion,
  type EditorialAccordionItem,
} from '@/components/ui/EditorialAccordion';

const DAILY_FOCUS_ITEMS = [
  {
    code: '01',
    title: 'Tampilan Web & UI/UX',
    body: 'Menyusun halaman web pakai React, TypeScript, dan Tailwind CSS supaya enak dibaca serta nyaman dibuka di HP, tablet, maupun laptop.',
  },
  {
    code: '02',
    title: 'Uji Kualitas Aplikasi (QA)',
    body: 'Terbiasa memeriksa tombol, alur, dan tampilan satu per satu sambil mencatat tangkapan layar bug—berangkat dari pemeriksaan 1.950 komponen ASIS Builder.',
  },
  {
    code: '03',
    title: 'Kuliah, Jaringan & Aplikasi',
    body: 'Menjalani Semester 5 TI24A sambil mengasah dasar jaringan (CCNA Cisco), aplikasi mobile Flutter & Firebase (SOMASII), dan berbagi materi dasar Python (JPMBA).',
  },
  {
    code: '04',
    title: 'Organisasi & Kerja Bareng',
    body: 'Mengoordinasi Bidang Kaderisasi HMPSTI di balik layar bersama 3 staff dan 4 anggota aktif, ikut kepanitiaan TECH4FEST 2026, serta menjadi Developer di Satu Ruang Creative.',
  },
] as const;

const DesktopStoryProgressBar: React.FC<{
  targetRef: React.RefObject<HTMLDivElement | null>;
}> = ({ targetRef }) => {
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start 25%', 'end 85%'],
  });

  return (
    <motion.div
      style={{ scaleX: scrollYProgress }}
      className="h-full w-full origin-left bg-linear-to-r from-[#8A6D4B] to-[#B08960] will-change-transform"
    />
  );
};

export const AboutPage: React.FC = () => {
  const ageInfo = useMemo(() => calculateExactAge(personalData.birthDateISO), []);
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const narrativeTrackRef = useRef<HTMLDivElement | null>(null);
  const satuRuangUrl =
    getProjectBySlug('satu-ruang-creative')?.liveUrl ??
    'https://saturuangcreative.framer.website/';

  const bioRows = [
    { id: 'about-fullname', label: 'Nama Lengkap', value: personalData.fullName },
    { id: 'about-initials', label: 'Inisial', value: `${personalData.brandName} · ${personalData.monogram}` },
    { id: 'about-birthdate', label: 'Tanggal Lahir', value: '2 Desember 2005' },
    {
      id: 'about-age',
      label: 'Usia Saat Ini',
      value: ageInfo.isBirthdayToday
        ? `${ageInfo.age} Tahun · Berulang Tahun Hari Ini`
        : `${ageInfo.age} Tahun (${ageInfo.daysUntilNextBirthday} hari lagi menuju ${ageInfo.age + 1})`,
    },
    { id: 'about-birthplace', label: 'Tempat Lahir', value: personalData.birthplace },
    { id: 'about-domicile', label: 'Domisili', value: personalData.currentLocation },
    { id: 'about-university', label: 'Kampus', value: `${personalData.university} · ${personalData.faculty}` },
    { id: 'about-program', label: 'Program Studi', value: `${personalData.studyProgram} · ${personalData.studyPeriod}` },
    { id: 'about-vocational', label: 'Sekolah Menengah', value: personalData.vocationalSchool },
    {
      id: 'about-internship',
      label: 'Magang Industri',
      value: `PT Puskomedia Indonesia Kreatif — ASIS Builder (1.950 komponen diperiksa)`,
    },
    {
      id: 'about-pkl',
      label: 'PKL SMK (3 Bulan)',
      value: `GT Computer Purwokerto — Perawatan perangkat keras & dukungan teknis`,
    },
    {
      id: 'about-organization',
      label: 'Organisasi Kampus',
      value: 'Kepala Bidang Kaderisasi HMPSTI (Periode 2026/2027) & Panitia TECH4FEST 2026',
    },
    {
      id: 'about-studio',
      label: 'Tim Studio',
      value: 'Developer · Satu Ruang Creative (Studio Kreatif Mahasiswa · Purwokerto)',
    },
  ];

  const aboutAccordionItems: EditorialAccordionItem[] = [
    {
      id: 'about-biodata',
      eyebrow: '01 · BIODATA & LATAR BELAKANG',
      title: 'Ringkasan Biodata, Kuliah & Riwayat Singkat (13 Poin)',
      content: (
        <dl className="divide-y divide-espresso/12 border-t border-espresso/12 pt-1">
          {bioRows.map((row) => (
            <div
              key={row.id}
              className="py-2.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4"
            >
              <dt
                id={row.id}
                className="sm:col-span-4 text-[11px] font-mono uppercase tracking-[0.14em] text-bronze"
              >
                {row.label}
              </dt>
              <dd
                aria-labelledby={row.id}
                className="sm:col-span-8 font-sans text-sm font-medium text-espresso"
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      ),
    },
    {
      id: 'faq-role-focus',
      eyebrow: '02 · FOKUS PEKERJAAN',
      title: 'Bidang apa yang paling sering dikerjakan?',
      content: (
        <p>
          Pembuatan tampilan web dengan React, TypeScript, dan Tailwind CSS, aplikasi mobile
          memakai Flutter dan Firebase, serta pengujian kualitas (QA) yang rapi dengan bukti tangkapan layar.
        </p>
      ),
    },
    {
      id: 'faq-workflow-qa',
      eyebrow: '03 · CARA KERJA',
      title: 'Bagaimana kebiasaan saat mengecek halaman sebelum dirilis?',
      content: (
        <p>
          Setiap halaman selalu diuji ulang di layar HP, tablet, dan laptop, dicek kontras tulisannya,
          dan dicoba semua tombol serta alurnya supaya tidak membingungkan waktu dipakai orang lain.
        </p>
      ),
    },
    {
      id: 'faq-availability',
      eyebrow: '04 · KOLABORASI',
      title: 'Apakah terbuka untuk proyek, magang, atau kerja bareng?',
      content: (
        <p>
          Ya, saya berdomisili di {personalData.currentLocation} dan terbiasa kerja jarak jauh maupun
          langsung bareng tim kampus atau perusahaan ({contactData.availabilityStatus}).
        </p>
      ),
    },
  ];

  return (
    <div className="w-full overflow-x-clip">
      <section
        data-cursor-tone="light"
        className="relative bg-[#FAF6F0] text-espresso pt-24 sm:pt-28 lg:pt-32 pb-12 sm:pb-16 lg:pb-20 px-5 sm:px-8 lg:px-10 2xl:px-12"
      >
        {/* Isolated Crisp Architectural Backdrop (Top Header Area Only — Keeps Portrait Sticky Safe) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[440px] sm:h-[490px] overflow-hidden"
        >
          <CalmBackdrop variant="silk-caustic" tone="light" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-b from-transparent to-[#FAF6F0]" />
        </div>

        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto">
          <Reveal variant="up" immediate>
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.18em] font-medium text-bronze">
              TENTANG SAYA
            </span>
          </Reveal>
          <HairlineRule tone="espresso" immediate className="mt-5" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 pt-9 lg:pt-11 items-start">
            <div className="lg:col-span-8">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-light tracking-tight text-espresso/95"
                lines={[
                  <>Membangun web yang rapi,</>,
                  <>
                    <span className="italic text-metallic-bronze">mudah dipakai, dan teruji</span>.
                  </>,
                ]}
              />
            </div>

            <Reveal variant="up" immediate delay={0.08} className="lg:col-span-4 lg:pt-1 space-y-5">
              <p className="font-sans text-sm md:text-base prose-editorial text-espresso/82">
                Mahasiswa Semester 5 Teknologi Informasi di Universitas Amikom Purwokerto yang sehari-hari fokus di pembuatan tampilan web dan pengujian kualitas aplikasi.
              </p>
              <div className="flex flex-wrap gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-mocha">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  Purwokerto
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="size-3.5" aria-hidden="true" />
                  Amikom Purwokerto
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Calendar className="size-3.5" aria-hidden="true" />
                  Usia {ageInfo.age}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={openCvModal}
                  data-cursor-label="CV"
                  className="btn-atelier-primary inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-espresso text-ivory font-mono text-[11px] tracking-[0.14em] uppercase hover:bg-mocha transition-all cursor-pointer"
                >
                  <FileText className="size-3.5 text-champagne" aria-hidden="true" />
                  <span>Lihat CV Terbaru</span>
                </button>
                <a
                  href={cvData.pdfPath}
                  download={cvData.pdfFilename}
                  data-cursor-label="PDF"
                  className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-espresso/25 text-espresso font-mono text-[11px] tracking-[0.14em] uppercase hover:border-espresso hover:bg-espresso/5 transition-all"
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  <span>Unduh PDF</span>
                </a>
                <a
                  href={contactData.linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="open"
                  className="btn-atelier-ghost inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-espresso/25 text-espresso font-mono text-[11px] tracking-[0.14em] uppercase hover:border-espresso hover:bg-espresso/5 transition-all"
                >
                  <Linkedin className="size-3.5" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
              </div>
            </Reveal>
          </div>

          {/* Live Status & Ketersediaan Indicator Bar paired with Direct Contact Action */}
          <Reveal variant="up" immediate delay={0.12} className="mt-8">
            <div className="surface-warm-stationery rounded-2xl p-5 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <span
                  aria-hidden="true"
                  className="mt-1.5 sm:mt-0 size-2 rounded-full bg-[#8A6D4B] shrink-0 animate-pulse motion-reduce:animate-none"
                />
                <div className="min-w-0 space-y-0.5">
                  <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-bronze">
                    STATUS &amp; KETERSEDIAAN · {personalData.studyPeriod}
                  </p>
                  <p className="font-sans text-xs sm:text-sm font-medium text-espresso">
                    {contactData.availabilityStatus}
                  </p>
                </div>
              </div>
              <Link
                to="/contact"
                data-cursor-label="Buka"
                className="btn-atelier-ghost self-start sm:self-center shrink-0 inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-4 py-1.5 rounded-full border border-[#8A6D4B]/35 bg-[#EFE6D8]/75 text-[#241914] font-mono text-[10px] tracking-[0.15em] uppercase font-medium hover:border-[#241914] hover:bg-[#241914] hover:text-[#FAF6F0] transition-colors"
              >
                <span>Hubungi Langsung</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div
            ref={narrativeTrackRef}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 mt-12 sm:mt-16 lg:mt-20 items-start"
          >
            {/* Commanding Balanced Sticky Portrait Column (320px–355px, 4:5 Ratio) */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 self-start flex flex-col items-center lg:items-start space-y-4">
              <div className="w-full max-w-[320px] lg:max-w-[355px] space-y-4">
                <Reveal variant="clip">
                  <figure className="group relative bg-[#241914] p-4 sm:p-5 rounded-2xl border border-[#8A6D4B]/35 shadow-[0_24px_56px_rgba(27,18,14,0.2)]">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-2 rounded-[13px] border border-[#E5D0AE]/20 z-20"
                    />
                    <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 z-30 size-2 border-t border-l border-[#E5D0AE]/75" />
                    <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 z-30 size-2 border-t border-r border-[#E5D0AE]/75" />
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 z-30 size-2 border-b border-l border-[#E5D0AE]/75" />
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 z-30 size-2 border-b border-r border-[#E5D0AE]/75" />
                    <ParallaxFrame className="aspect-[4/5] rounded-xl overflow-hidden bg-[#211814]" offset={12}>
                      <SmoothImage
                        src={personalData.portraitPath}
                        alt="Potret Aflan Mu'afa Dzulfiqar"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-top sepia-[18%] contrast-105 group-hover:sepia-0 group-hover:contrast-100 transition-all duration-700"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-linear-to-tr from-[#211814]/50 via-transparent to-transparent"
                      />
                    </ParallaxFrame>
                    <figcaption className="pt-4 pb-0.5 px-1 flex items-center justify-between gap-3 text-[#F6F1E9]">
                      <div className="min-w-0">
                        <p className="font-serif text-lg leading-tight truncate">
                          {personalData.fullName}
                        </p>
                        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#DFC8A6]/82 mt-1 tabular-nums">
                          PURWOKERTO · USIA {ageInfo.age}
                        </p>
                      </div>
                      <MonogramMark size={26} className="text-[#DFC8A6] shrink-0" />
                    </figcaption>
                  </figure>
                </Reveal>

                {/* Compact Reading Progress Bar beneath Sticky Portrait (surface-warm-stationery) */}
                <div className="surface-warm-stationery hidden lg:block rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.18em] uppercase text-[#654B39]">
                    <span>PROGRES BACA</span>
                    <span className="text-[#211814]">PURWOKERTO</span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="h-[2px] w-full bg-[#654B39]/18 rounded-full overflow-hidden"
                  >
                    {isDesktop && !prefersReducedMotion ? (
                      <DesktopStoryProgressBar targetRef={narrativeTrackRef} />
                    ) : (
                      <div className="h-full w-full bg-linear-to-r from-[#8A6D4B] to-[#B08960]" />
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#33241C]">
                    <span>TI24A · SEMESTER 5</span>
                    <span className="text-[#8A6D4B]">PUSKOMEDIA QA</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-9">
              <Reveal variant="slide-right" delay={0.05}>
                <p className="font-mono text-[10px] md:text-xs tracking-[0.2em] uppercase text-bronze font-medium mb-4">
                  CERITA SINGKAT
                </p>
                <div className="space-y-4 font-sans text-sm md:text-base text-espresso/88 prose-editorial">
                  {personalData.extendedStory.map((paragraph, idx) => (
                    <p key={`story-${idx}`}>{paragraph}</p>
                  ))}
                </div>
              </Reveal>

              {/* Verbatim Personal Philosophy Archival Frame (Focal Block 2/4: surface-paper-stack) */}
              <Reveal variant="slide-left" delay={0.08}>
                <blockquote className="surface-warm-stationery surface-paper-stack rounded-2xl p-6 sm:p-8 space-y-4">
                  <div className="flex items-center justify-between gap-3 font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#8A6D4B]">
                    <span>PRINSIP BELAJAR</span>
                    <span className="tabular-nums">AMDZ · CATATAN</span>
                  </div>
                  <p className="font-serif italic text-2xl sm:text-[1.8rem] lg:text-[1.95rem] leading-[1.38] font-light text-[#211814] text-pretty">
                    &ldquo;Sebuah kemewahan itu berasal dari{' '}
                    <MarkerHighlight tone="light">ilmu pengetahuan yang selalu terbuka</MarkerHighlight>{' '}
                    dan diperbarui oleh alur yang selalu bergerak maju.&rdquo;
                  </p>
                  <footer className="pt-2 border-t border-[#8A6D4B]/20 font-mono text-[10px] tracking-[0.18em] uppercase text-[#654B39]">
                    — Aflan Mu&apos;afa Dzulfiqar
                  </footer>
                </blockquote>
              </Reveal>

              <div aria-hidden="true" className="editorial-rule-ornament">
                <span className="editorial-rule-ornament-diamond" />
              </div>

              {/* 4 Fokus Sehari-hari — Alternating Zigzag Slide-in Stationery Cards */}
              <div>
                <p className="font-mono text-[10px] md:text-[11px] tracking-[0.2em] uppercase text-bronze font-medium mb-4">
                  FOKUS SEHARI-HARI
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                  {DAILY_FOCUS_ITEMS.map((item, idx) => (
                    <Reveal
                      key={item.code}
                      variant={idx % 2 === 0 ? 'slide-left' : 'slide-right'}
                      delay={idx * 0.05}
                      className="h-full"
                    >
                      <SpotlightCard
                        as="article"
                        tone="light"
                        className="surface-warm-stationery h-full rounded-xl p-5 flex flex-col gap-2.5"
                      >
                        <div className="relative z-10 flex items-baseline justify-between gap-2 pb-2 border-b border-[#8A6D4B]/16">
                          <h3 className="font-serif text-lg font-medium text-[#211814] leading-snug">
                            {item.title}
                          </h3>
                          <span className="font-mono text-[10px] tracking-[0.18em] text-[#8A6D4B] tabular-nums shrink-0">
                            {item.code}
                          </span>
                        </div>
                        <p className="relative z-10 font-sans text-xs sm:text-[13.5px] leading-[1.7] text-[#33241C]/86">
                          {item.body}
                        </p>
                      </SpotlightCard>
                    </Reveal>
                  ))}
                </div>
              </div>

              {/* Verified 3-Stat Snapshot Strip (surface-atelier-bevel) Linking Cleanly to /journey */}
              <Reveal variant="scale-settle" delay={0.1}>
                <div className="surface-atelier-bevel rounded-2xl text-[#F6F1E9] p-5 sm:p-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 divide-y sm:divide-y-0 sm:divide-x divide-[#DFC8A6]/15">
                    <div className="pt-0 sm:pr-4 space-y-1">
                      <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-[#DFC8A6]/80">
                        KULIAH AKTIF
                      </p>
                      <p className="font-serif text-xl sm:text-2xl font-light text-[#F6F1E9]">
                        Semester 5 · TI24A
                      </p>
                      <p className="font-sans text-xs text-[#EAE0D0]/74">
                        Amikom Purwokerto
                      </p>
                    </div>

                    <div className="pt-4 sm:pt-0 sm:px-4 space-y-1">
                      <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-[#DFC8A6]/80">
                        MAGANG PUSKOMEDIA
                      </p>
                      <p className="font-serif text-xl sm:text-2xl font-light text-[#DFC8A6]">
                        <RollingNumber value="1.950" rollOnView /> Komponen QA
                      </p>
                      <p className="font-sans text-xs text-[#EAE0D0]/74">
                        <RollingNumber value="769" rollOnView /> lolos · <RollingNumber value="1.181" rollOnView /> catatan
                      </p>
                    </div>

                    <div className="pt-4 sm:pt-0 sm:pl-4 space-y-1">
                      <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-[#DFC8A6]/80">
                        TIM &amp; ORGANISASI
                      </p>
                      <p className="font-serif text-xl sm:text-2xl font-light text-[#F6F1E9]">
                        Satu Ruang &amp; HMPSTI
                      </p>
                      <p className="font-sans text-xs text-[#EAE0D0]/74">
                        Developer · Kabid Kaderisasi
                      </p>
                    </div>
                  </div>

                  <AuditRadialChart variant="compact" />

                  <div className="pt-4 border-t border-[#DFC8A6]/15 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-sans text-xs sm:text-sm text-[#EAE0D0]/78">
                      Cerita lengkap soal magang PT Puskomedia, PKL GT Computer, HMPSTI, dan TECH4FEST ada di halaman perjalanan.
                    </span>
                    <Link
                      to="/journey"
                      data-cursor="view"
                      className="group inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] font-mono text-[10.5px] tracking-[0.15em] uppercase text-[#DFC8A6] hover:text-[#F6F1E9] transition-colors shrink-0"
                    >
                      <span className="border-b border-[#DFC8A6]/45 pb-0.5 group-hover:border-[#F6F1E9]">
                        Lihat Perjalanan Lengkap
                      </span>
                      <ArrowRight
                        className="size-3.5 transition-transform duration-250 group-hover:translate-x-[3px]"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <SectionSeam
        variant="editorial-notch"
        fromColor="#FAF6F0"
        toColor="#302119"
        tone="dark"
      />

      {/* Prinsip Kerja — Natural Clear Indonesian */}
      <section
        data-nav-surface="dark"
        data-cursor-tone="dark"
        className="cv-section relative bg-[#302119] text-ivory py-12 sm:py-16 lg:py-20 px-5 sm:px-8 lg:px-10 2xl:px-12 overflow-hidden"
      >
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pb-10 sm:pb-14 lg:pb-16 border-b border-champagne/15 items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-champagne mb-4">
                PRINSIP KERJA
              </p>
              <TextReveal
                as="h2"
                className="font-serif text-3xl md:text-5xl font-light tracking-tight leading-[1.08] text-ivory"
                lines={[
                  <>Kebiasaan yang selalu saya jaga</>,
                  <>
                    <span className="italic text-champagne/90">di setiap proyek</span>
                  </>,
                ]}
              />
            </div>
            <Reveal variant="up" delay={0.08} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-ivory/80 leading-relaxed">
                Menggabungkan ketelitian pengujian QA dengan rasa desain yang tenang supaya hasilnya rapi, mudah dipakai, dan jelas batasannya.
              </p>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 md:gap-6 lg:gap-0 divide-y md:divide-y-0 lg:divide-x divide-champagne/15 border-b border-champagne/15 md:py-10 lg:py-0">
            {personalData.philosophyPillars.map((pillar, idx) => (
              <Reveal
                key={pillar.number}
                variant={idx % 2 === 0 ? 'slide-left' : 'slide-right'}
                delay={idx * 0.08}
                className={`py-8 sm:py-10 md:p-7 md:border md:border-champagne/15 lg:border-0 lg:py-14 lg:px-9 first:lg:pl-0 last:lg:pr-0 flex flex-col justify-between gap-5 ${
                  idx === personalData.philosophyPillars.length - 1
                    ? 'md:col-span-2 lg:col-span-1'
                    : ''
                }`}
              >
                <div className="space-y-3.5">
                  <span className="font-serif italic text-4xl sm:text-5xl text-champagne/70 block leading-none">
                    {pillar.number}
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl font-light text-ivory">
                    {pillar.title}
                  </h3>
                  <p className="font-sans text-sm md:text-base font-medium text-champagne/90 leading-relaxed">
                    {pillar.summary}
                  </p>
                </div>
                <p className="font-sans text-sm md:text-base text-ivory/80 leading-relaxed">
                  {pillar.detail}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <SectionSeam
        variant="editorial-notch"
        fromColor="#302119"
        toColor="#EFE6D8"
        tone="light"
      />

      {/* Biodata & Latar Belakang (Collapsed by Default) + Ringkasan Bukti Belajar */}
      <section
        data-cursor-tone="light"
        className="cv-section relative bg-[#EFE6D8] text-espresso py-12 sm:py-16 lg:py-20 px-5 sm:px-8 lg:px-10 2xl:px-12"
      >
        <div className="relative z-10 max-w-[1280px] 2xl:max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <Reveal variant="slide-left" className="lg:col-span-7 space-y-6">
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-bronze font-medium mb-2">
                BIODATA &amp; TANYA JAWAB
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-light tracking-tight text-espresso/95">
                Biodata &amp; <span className="italic text-mocha">Latar Belakang</span>
              </h2>
            </div>

            <EditorialAccordion
              items={aboutAccordionItems}
              surface="light"
              defaultOpenIds={[]}
            />
          </Reveal>

          <Reveal variant="slide-right" delay={0.1} className="lg:col-span-5 space-y-6">
            <aside className="bg-obsidian text-ivory rounded-2xl border border-champagne/18 p-6 sm:p-8 lg:p-10 space-y-7 sm:space-y-8 shadow-xl">
              <div className="flex items-center justify-between border-b border-champagne/15 pb-5">
                <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-champagne">
                  CATATAN BELAJAR · 2026
                </span>
                <MonogramMark size={28} className="text-champagne/80" />
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-taupe">
                    <Award className="size-3.5 text-champagne" aria-hidden="true" />
                    SERTIFIKASI &amp; PUBLIKASI
                  </span>
                  <h3 className="font-serif text-xl md:text-2xl font-light text-ivory leading-snug">
                    CCNA Cisco &amp; Artikel Jurnal JPMBA
                  </h3>
                  <p className="font-sans text-sm text-ivory/75 leading-relaxed">
                    Sertifikasi jaringan CCNA dari Cisco (Juli 2026) serta artikel pengabdian
                    masyarakat tentang pelatihan dasar Python untuk siswa SMP Muhammadiyah 1
                    Purwokerto di jurnal JPMBA Vol. 3 No. 11 (2026).
                  </p>
                </div>

                <div className="pt-5 border-t border-champagne/15 space-y-2.5">
                  <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-taupe">
                    PROYEK BERSAMA TIM
                  </span>
                  <h3 className="font-serif text-xl md:text-2xl font-light text-champagne italic leading-snug">
                    Satu Ruang Creative
                  </h3>
                  <p className="font-sans text-sm text-ivory/75 leading-relaxed">
                    Studio kreatif mahasiswa bersama tim 5 peran di Universitas Amikom Purwokerto untuk layanan Web &amp; UI/UX Design serta Graphic Design &amp; Visual Branding.
                  </p>
                  <a
                    href={satuRuangUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 min-h-[44px] max-w-full min-w-0 pt-1 font-mono text-[10px] tracking-[0.16em] uppercase text-champagne hover:text-ivory transition-colors"
                  >
                    <span className="truncate">saturuangcreative.framer.website</span>
                    <ExternalLink
                      className="size-3 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>
            </aside>

            <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-espresso/15 font-mono text-[11px] tracking-[0.16em] uppercase text-espresso/80">
              <Link
                to="/achievements"
                className="group inline-flex items-center gap-1.5 min-h-[44px] hover:text-mocha transition-colors"
              >
                <KineticLabel>Sertifikasi &amp; Publikasi</KineticLabel>
                <ArrowUpRight
                  className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </Link>
              <a
                href={contactData.linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="open"
                className="group inline-flex items-center gap-1.5 min-h-[44px] hover:text-mocha transition-colors"
              >
                <Linkedin className="size-3.5" aria-hidden="true" />
                <span>LinkedIn</span>
                <ArrowUpRight
                  className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </a>
              <a
                href={contactData.githubHref}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="open"
                className="group inline-flex items-center gap-1.5 min-h-[44px] hover:text-mocha transition-colors"
              >
                <Github className="size-3.5" aria-hidden="true" />
                <span>GitHub ({contactData.githubHandle})</span>
                <ArrowUpRight
                  className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <NextChapterStrip
        to="/journey"
        chapterCode="03 · PERJALANAN"
        label="Perjalanan Lengkap"
        subtitle="Urutan kuliah, magang PT Puskomedia, PKL SMK, SatuRuang Creative, dan HMPSTI."
        tone="light"
      />
    </div>
  );
};
