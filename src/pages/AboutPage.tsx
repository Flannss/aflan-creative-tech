import React, { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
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
import { calculateExactAge } from '@/utils/age';
import { KineticLabel } from '@/components/motion/KineticLabel';
import { HairlineRule, Reveal, StaggerGroup, StaggerItem } from '@/components/motion/Reveal';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { TextReveal } from '@/components/motion/TextReveal';
import { ParallaxFrame } from '@/components/motion/ParallaxFrame';
import { MonogramMark } from '@/components/brand/Monogram';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { cvData, openCvModal } from '@/data/cv';
import {
  EditorialAccordion,
  type EditorialAccordionItem,
} from '@/components/ui/EditorialAccordion';

const NOW_FOCUS_ITEMS = [
  {
    code: '01',
    title: 'Kuliah TI24A & Fondasi Jaringan',
    body: 'Menjalani Semester 5 S1 Teknologi Informasi di Universitas Amikom Purwokerto sambil memperdalam dasar jaringan (CCNA) dan berbagi materi dasar Python untuk siswa SMP (terbit di JPMBA).',
  },
  {
    code: '02',
    title: 'Frontend & Software QA Berbasis Bukti',
    body: 'Terbiasa menulis antarmuka responsif sekaligus menguji secara teliti—berangkat dari audit 1.950 komponen ASIS Builder di PT Puskomedia dan proyek klien di SatuRuang Creative.',
  },
  {
    code: '03',
    title: 'Organisasi & Kerja Tim HMPSTI',
    body: 'Mengawal program kaderisasi sebagai Kepala Bidang Kaderisasi HMPSTI (Bonding & Upgrading, Evaluasi Kinerja, Makrab TI) serta aktif mendukung agenda kampus seperti TECH4FEST.',
  },
  {
    code: '04',
    title: 'Belajar Cepat Lewat AI-Assisted Coding',
    body: 'Memakai alur Vibe Coding secara sadar—menulis spesifikasi yang jelas, membaca ulang kode yang dihasilkan AI, lalu menguji sendiri di 3 ukuran layar sebelum dirilis.',
  },
] as const;

export const AboutPage: React.FC = () => {
  const ageInfo = useMemo(() => calculateExactAge(personalData.birthDateISO), []);
  const prefersReducedMotion = useReducedMotion();
  const narrativeTrackRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: storyProgress } = useScroll({
    target: narrativeTrackRef,
    offset: ['start 25%', 'end 85%'],
  });
  const smoothStoryProgress = useSpring(storyProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });
  const satuRuangUrl =
    getProjectBySlug('satu-ruang-creative')?.liveUrl ??
    'https://saturuangcreative.framer.website/';

  const dossierRows = [
    { id: 'about-fullname', label: 'Nama Lengkap', value: personalData.fullName },
    { id: 'about-positioning', label: 'Posisi Fokus', value: personalData.positioning },
    {
      id: 'about-brand',
      label: 'Identitas Brand',
      value: `${personalData.brandName} · ${personalData.monogram}`,
    },
    { id: 'about-birthdate', label: 'Tanggal Lahir', value: '2 Desember 2005' },
    {
      id: 'about-age',
      label: 'Usia Aktual',
      value: ageInfo.isBirthdayToday
        ? `${ageInfo.age} Tahun · Berulang Tahun Hari Ini`
        : `${ageInfo.age} Tahun (${ageInfo.daysUntilNextBirthday} hari menuju usia ${ageInfo.age + 1})`,
    },
    { id: 'about-birthplace', label: 'Tempat Lahir', value: personalData.birthplace },
    { id: 'about-domicile', label: 'Domisili Saat Ini', value: personalData.currentLocation },
    { id: 'about-university', label: 'Universitas', value: `${personalData.university} · ${personalData.faculty}` },
    { id: 'about-program', label: 'Program Studi', value: `${personalData.studyProgram} · ${personalData.studyPeriod}` },
    { id: 'about-vocational', label: 'Pendidikan Menengah', value: personalData.vocationalSchool },
    {
      id: 'about-internship',
      label: 'Magang Industri',
      value: `${personalData.internship.role} · ${personalData.internship.company} (${personalData.internship.period})`,
    },
    {
      id: 'about-organization',
      label: 'Organisasi',
      value: 'Kepala Bidang Kaderisasi · HMPSTI (2025 – Sekarang) & Panitia TECH4FEST',
    },
    {
      id: 'about-pkl',
      label: 'PKL SMK (3 Bulan)',
      value: `${personalData.vocationalInternship.role} · ${personalData.vocationalInternship.company} (${personalData.vocationalInternship.period})`,
    },
    {
      id: 'about-studio',
      label: 'Inisiatif Studio',
      value: 'Co-Founder · Developer & Visual Designer · SatuRuang Creative (Purwokerto)',
    },
  ];

  const aboutAccordionItems: EditorialAccordionItem[] = [
    {
      id: 'about-dossier-specs',
      eyebrow: '01 · BIODATA LENGKAP',
      title: 'Spesifikasi Identitas & Riwayat Pendidikan (14 Entri)',
      content: (
        <dl className="divide-y divide-espresso/12 border-t border-espresso/12 pt-1">
          {dossierRows.map((row) => (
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
      eyebrow: '02 · FOKUS PERAN',
      title: 'Fokus Peran & Kontribusi Utama',
      content: (
        <p>
          Ngoding antarmuka web modern ({personalData.positioning}), membuat aplikasi
          mobile Flutter, serta pengujian Software QA yang rapi dengan bukti visual.
        </p>
      ),
    },
    {
      id: 'faq-workflow-qa',
      eyebrow: '03 · METODE KERJA',
      title: 'Alur Kerja Frontend & Pengujian QA',
      content: (
        <p>
          Membangun UI pakai React, TypeScript, Tailwind CSS, dan Framer Motion yang
          selalu dicek di tiga ukuran layar (Mobile, Tablet, Desktop) serta aksesibilitasnya.
        </p>
      ),
    },
    {
      id: 'faq-availability',
      eyebrow: '04 · KETERSEDIAAN',
      title: 'Ketersediaan Proyek, Magang & Kolaborasi',
      content: (
        <p>
          Berdomisili di {personalData.currentLocation}, terbiasa kerja jarak jauh maupun
          hybrid bareng tim kampus atau profesional ({contactData.availabilityStatus}).
        </p>
      ),
    },
  ];

  return (
    <div className="w-full overflow-x-clip">
      <section className="relative bg-warm-paper text-espresso pt-28 sm:pt-32 md:pt-36 pb-14 sm:pb-16 md:pb-20 lg:pb-24 px-5 sm:px-7 md:px-10 lg:px-12 border-b border-bronze/20">
        <div className="max-w-[1440px] mx-auto">
          <Reveal variant="up" className="flex flex-wrap items-center justify-between gap-4">
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-bronze">
              PERSONAL DOSSIER
            </span>
            <span className="text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] font-medium text-bronze">
              {personalData.positioning}
            </span>
          </Reveal>
          <HairlineRule tone="espresso" immediate className="mt-6" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pt-10 lg:pt-12 items-start">
            <div className="lg:col-span-8">
              <TextReveal
                as="h1"
                immediate
                className="font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-light tracking-tight text-espresso/90"
                lines={[
                  <>Editorial Craft &amp;</>,
                  <>
                    <span className="italic text-mocha">Frontend Engineering</span>.
                  </>,
                ]}
              />
            </div>

            <Reveal variant="up" delay={0.14} className="lg:col-span-4 lg:pt-2 space-y-5">
              <p className="font-sans text-sm md:text-base leading-[1.72] text-espresso/80">
                Mahasiswa TI semester 5 yang senang membangun antarmuka web yang rapi dan nguji sistem pakai bukti nyata.
              </p>
              <div className="flex flex-wrap gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-mocha">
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
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-espresso text-ivory font-mono text-[11px] tracking-[0.16em] uppercase hover:bg-mocha active:scale-[0.97] transition-all cursor-pointer"
                >
                  <FileText className="size-3.5 text-champagne" aria-hidden="true" />
                  <span>Lihat &amp; Unduh CV</span>
                </button>
                <a
                  href={cvData.pdfPath}
                  download={cvData.pdfFilename}
                  data-cursor-label="PDF"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-espresso/25 text-espresso font-mono text-[11px] tracking-[0.15em] uppercase hover:border-espresso hover:bg-espresso/5 active:scale-[0.97] transition-all"
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  <span>PDF</span>
                </a>
                <a
                  href={contactData.linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="open"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-espresso/25 text-espresso font-mono text-[11px] tracking-[0.15em] uppercase hover:border-espresso hover:bg-espresso/5 active:scale-[0.97] transition-all"
                >
                  <Linkedin className="size-3.5" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
              </div>
            </Reveal>
          </div>

          <div
            ref={narrativeTrackRef}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 mt-12 sm:mt-16 lg:mt-20 items-start"
          >
            {/* Commanding Balanced Sticky Portrait Column (350px–385px, 4:5 Ratio) */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 self-start flex flex-col items-center lg:items-start space-y-4">
              <div className="w-full max-w-[350px] lg:max-w-[385px] space-y-4">
                <Reveal variant="clip">
                  <figure className="group relative bg-[#211814] p-4 sm:p-5 rounded-2xl border border-[#8A6D4B]/30 shadow-[0_24px_56px_rgba(33,24,20,0.2)]">
                    {/* Subtle Double-Hairline Inner Architectural Frame */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-2 rounded-[13px] border border-[#DFC8A6]/16 z-20"
                    />
                    <ParallaxFrame className="aspect-[4/5] rounded-xl overflow-hidden bg-[#211814]" offset={16}>
                      <SmoothImage
                        src={personalData.portraitPath}
                        alt="Studi potret editorial Aflan Mu'afa Dzulfiqar"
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

                {/* Compact Editorial Reading Progress Strip beneath Sticky Portrait */}
                <div className="rounded-xl bg-[#EAE0D0]/70 border border-[#8A6D4B]/24 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.18em] uppercase text-[#654B39]">
                    <span>PROGRES BACA</span>
                    <span className="text-[#211814]">PURWOKERTO · ID</span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="h-[2px] w-full bg-[#654B39]/18 rounded-full overflow-hidden"
                  >
                    <motion.div
                      style={{ scaleX: prefersReducedMotion ? 1 : smoothStoryProgress }}
                      className="h-full w-full origin-left bg-linear-to-r from-[#8A6D4B] to-[#B08960] will-change-transform"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#33241C]">
                    <span>TI24A · SEM 5</span>
                    <span className="text-[#8A6D4B]">PUSKOMEDIA QA</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-9">
              <Reveal variant="up" delay={0.08}>
                <p className="font-mono text-[10px] md:text-xs tracking-[0.22em] uppercase text-bronze font-medium mb-4">
                  CERITA SINGKAT
                </p>
                <div className="space-y-4 font-sans text-sm md:text-base leading-[1.74] text-espresso/85">
                  {personalData.extendedStory.map((paragraph, idx) => (
                    <p key={`story-${idx}`}>{paragraph}</p>
                  ))}
                </div>
              </Reveal>

              {/* Magazine Editorial Pull-Quote Interrupting Narrative Cleanly */}
              <Reveal variant="up" delay={0.1}>
                <blockquote className="relative border-y border-[#8A6D4B]/32 py-6 sm:py-7 px-1">
                  <p className="font-serif italic text-2xl sm:text-[1.85rem] lg:text-[2.05rem] leading-[1.32] font-light text-[#211814]">
                    &ldquo;Antarmuka yang rapi baru benar-benar terasa saat dipakai dan diuji langsung di layar orang lain.&rdquo;
                  </p>
                  <footer className="mt-3 font-mono text-[10px] tracking-[0.2em] uppercase text-[#8A6D4B]">
                    — CATATAN KERJA · FRONTEND &amp; SOFTWARE QA
                  </footer>
                </blockquote>
              </Reveal>

              {/* Sekarang Sedang Fokus & Cara Kerja — SpotlightCard Editorial Grid */}
              <div className="pt-2">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <p className="font-mono text-[10px] md:text-[11px] tracking-[0.22em] uppercase text-bronze font-medium">
                    SEKARANG SEDANG FOKUS · CARA KERJA
                  </p>
                  <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-bronze/75 tabular-nums">
                    04 POIN
                  </span>
                </div>
                <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {NOW_FOCUS_ITEMS.map((item) => (
                    <StaggerItem key={item.code}>
                      <SpotlightCard
                        as="article"
                        tone="light"
                        className="h-full rounded-xl bg-[#F6F1E9] hover:bg-[#FAF7F1] border border-[#8A6D4B]/24 hover:border-[#654B39]/50 p-5 space-y-2.5 transition-colors duration-300"
                      >
                        <div className="relative z-10 flex items-baseline justify-between gap-2 pb-2 border-b border-[#8A6D4B]/16">
                          <h3 className="font-serif text-lg font-medium text-[#211814] leading-snug">
                            {item.title}
                          </h3>
                          <span className="font-mono text-[10px] tracking-[0.18em] text-[#8A6D4B] tabular-nums shrink-0">
                            {item.code}
                          </span>
                        </div>
                        <p className="relative z-10 font-sans text-xs sm:text-[13.5px] leading-[1.68] text-[#33241C]/86">
                          {item.body}
                        </p>
                      </SpotlightCard>
                    </StaggerItem>
                  ))}
                </StaggerGroup>
              </div>

              <Reveal variant="up" delay={0.14} className="space-y-4">
                <div className="bg-obsidian hover:bg-umber text-ivory p-6 sm:p-7 rounded-2xl border border-champagne/18 transition-colors duration-300 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.24em] uppercase text-champagne">
                      <Briefcase className="size-3.5" aria-hidden="true" />
                      MAGANG PROFESIONAL TERVERIFIKASI
                    </span>
                    <span className="inline-flex max-w-full px-2.5 py-0.5 rounded-full border border-champagne/30 font-mono text-[10px] tracking-[0.18em] uppercase text-champagne/90">
                      Aktif · {personalData.internship.period}
                    </span>
                  </div>
                  <h2 className="font-serif text-xl sm:text-2xl md:text-3xl font-light text-ivory">
                    {personalData.internship.role} ·{' '}
                    <span className="italic text-champagne">
                      {personalData.internship.company}
                    </span>
                  </h2>
                  <p className="font-sans text-sm md:text-base text-ivory/80 leading-relaxed">
                    {personalData.internship.focus}
                  </p>
                </div>

                <div className="bg-offwhite hover:bg-ivory text-espresso p-6 sm:p-7 rounded-2xl border border-bronze/20 transition-colors duration-300 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] uppercase text-bronze font-medium">
                      <Briefcase className="size-3.5" aria-hidden="true" />
                      PKL SMK · {personalData.vocationalInternship.school}
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-bronze">
                      {personalData.vocationalInternship.period}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl font-light text-espresso">
                    {personalData.vocationalInternship.role} ·{' '}
                    <span className="italic text-mocha">
                      {personalData.vocationalInternship.company}
                    </span>
                  </h3>
                  <p className="font-sans text-sm md:text-base text-espresso/80 leading-relaxed">
                    {personalData.vocationalInternship.focus}
                  </p>
                </div>

                {/* Organisasi & Kepemimpinan Kampus (HMPSTI & TECH4FEST) */}
                <div className="bg-offwhite hover:bg-ivory text-espresso p-6 sm:p-7 rounded-2xl border border-bronze/20 transition-colors duration-300 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] uppercase text-bronze font-medium">
                      <Award className="size-3.5" aria-hidden="true" />
                      ORGANISASI &amp; KEPANITIAAN KAMPUS
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-bronze">
                      2025 – Sekarang
                    </span>
                  </div>
                  <div className="space-y-3.5">
                    {personalData.organizations.map((org) => (
                      <div
                        key={org.id}
                        className="pt-3 first:pt-0 border-t first:border-t-0 border-bronze/15 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-serif text-lg sm:text-xl font-light text-espresso">
                            {org.role} · <span className="italic text-mocha">{org.organization}</span>
                          </h3>
                          <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-bronze">
                            {org.period}
                          </span>
                        </div>
                        <p className="font-sans text-xs sm:text-sm text-espresso/80 leading-relaxed">
                          {org.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>

              <div className="pt-4 border-t border-espresso/15">
                <p className="font-mono text-[11px] tracking-[0.26em] uppercase text-bronze font-medium mb-4">
                  KARAKTER KERJA · ARCHITECTURAL SPEC
                </p>
                <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {personalData.traits.map((trait, index) => (
                    <StaggerItem
                      key={trait}
                      className="group relative overflow-hidden rounded-xl flex items-center justify-between p-4 sm:px-5 sm:py-4 bg-offwhite hover:bg-ivory border border-bronze/18 hover:border-bronze/55 transition-colors duration-300"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-bronze origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:hidden"
                      />
                      <span className="font-serif text-lg sm:text-xl text-espresso group-hover:text-mocha transition-colors">
                        {trait}
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.2em] text-bronze tabular-nums">
                        0{index + 1}
                      </span>
                    </StaggerItem>
                  ))}
                </StaggerGroup>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        data-nav-surface="dark"
        className="relative bg-umber text-ivory py-14 sm:py-16 md:py-20 lg:py-24 px-5 sm:px-7 md:px-10 lg:px-12"
      >
        <div className="max-w-[1440px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pb-10 sm:pb-14 lg:pb-16 border-b border-champagne/15 items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-[11px] tracking-[0.28em] uppercase text-champagne mb-4">
                BEHIND THE BUILD · PRINSIP KERJA
              </p>
              <TextReveal
                as="h2"
                className="font-serif text-3xl md:text-5xl font-light tracking-tight leading-[1.08] text-ivory"
                lines={[
                  <>Kebiasaan di balik setiap</>,
                  <>
                    <span className="italic text-champagne/90">build &amp; evaluasi</span>
                  </>,
                ]}
              />
            </div>
            <Reveal variant="up" delay={0.08} className="lg:col-span-5">
              <p className="font-sans text-sm md:text-base text-ivory/80 leading-relaxed">
                Memadukan ketelitian Software QA dan kepekaan antarmuka menjaga setiap
                implementasi tetap rapi, teruji, dan jelas ruang lingkupnya.
              </p>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 md:gap-6 lg:gap-0 divide-y md:divide-y-0 lg:divide-x divide-champagne/15 border-b border-champagne/15 md:py-10 lg:py-0">
            {personalData.philosophyPillars.map((pillar, idx) => (
              <Reveal
                key={pillar.number}
                variant="up"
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

      <section className="relative bg-linen text-espresso py-14 sm:py-16 md:py-20 px-5 sm:px-7 md:px-10 lg:px-12 border-t border-bronze/20">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <Reveal variant="up" className="lg:col-span-7 space-y-6">
            <div>
              <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-bronze font-medium mb-2">
                DETAIL &amp; FAQ
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-light tracking-tight text-espresso/95">
                Biodata Lengkap &amp; <span className="italic text-mocha">Cara Kolaborasi</span>
              </h2>
            </div>

            <EditorialAccordion
              items={aboutAccordionItems}
              surface="light"
              defaultOpenIds={['faq-role-focus']}
            />
          </Reveal>

          <Reveal variant="up" delay={0.12} className="lg:col-span-5 space-y-6">
            <aside className="bg-obsidian text-ivory rounded-2xl border border-champagne/18 p-6 sm:p-8 lg:p-10 space-y-7 sm:space-y-8 shadow-xl">
              <div className="flex items-center justify-between border-b border-champagne/15 pb-5">
                <span className="font-mono text-[10px] tracking-[0.26em] uppercase text-champagne">
                  SOROTAN TERVERIFIKASI · 2026
                </span>
                <MonogramMark size={28} className="text-champagne/80" />
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] uppercase text-taupe">
                    <Award className="size-3.5 text-champagne" aria-hidden="true" />
                    KREDENSIAL &amp; PUBLIKASI
                  </span>
                  <h3 className="font-serif text-xl md:text-2xl font-light text-ivory leading-snug">
                    CCNA: Introduction to Networks &amp; Publikasi Jurnal JPMBA
                  </h3>
                  <p className="font-sans text-sm text-ivory/75 leading-relaxed">
                    Cisco Networking Academy (Jul 2026) serta artikel &ldquo;Pelatihan Dasar
                    Pemrograman Bahasa Python untuk Siswa SMP Muhammadiyah 1 Purwokerto&rdquo;
                    di JPMBA Vol. 3 No. 11 (2026 · Terindeks Garuda).
                  </p>
                </div>

                <div className="pt-5 border-t border-champagne/15 space-y-2.5">
                  <span className="block font-mono text-[10px] tracking-[0.2em] uppercase text-taupe">
                    INISIATIF STUDIO MAHASISWA
                  </span>
                  <h3 className="font-serif text-xl md:text-2xl font-light text-champagne italic leading-snug">
                    SatuRuang Creative
                  </h3>
                  <p className="font-sans text-sm text-ivory/75 leading-relaxed">
                    Co-Founder, Developer &amp; Visual Designer · &ldquo;Satu Ruang, Banyak Ide, Satu
                    Cerita&rdquo;.
                  </p>
                  <a
                    href={satuRuangUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 min-h-[44px] max-w-full min-w-0 pt-1 font-mono text-[10px] tracking-[0.18em] uppercase text-champagne hover:text-ivory transition-colors"
                  >
                    <span className="truncate">saturuangcreative.framer.website</span>
                    <ExternalLink
                      className="size-3 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>
            </aside>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/journey"
                className="group inline-flex items-center gap-2 min-h-[44px] px-5 py-3 rounded-full bg-espresso text-ivory font-mono text-xs tracking-[0.18em] uppercase hover:bg-mocha active:scale-[0.985] transition-all"
              >
                <KineticLabel>Jelajahi Perjalanan</KineticLabel>
                <ArrowRight
                  className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </Link>
              <Link
                to="/achievements"
                className="group inline-flex items-center gap-2 min-h-[44px] px-5 py-3 rounded-full border border-espresso/30 text-espresso font-mono text-xs tracking-[0.18em] uppercase hover:border-espresso hover:bg-ivory active:scale-[0.985] transition-all"
              >
                <KineticLabel>Pencapaian &amp; Sertifikasi</KineticLabel>
                <ArrowUpRight
                  className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-3 border-t border-espresso/15 font-mono text-[11px] tracking-[0.18em] uppercase text-espresso/80">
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
                  className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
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
                  className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
