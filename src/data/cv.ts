import { achievementsData } from '@/data/achievements';
import { contactData } from '@/data/contact';
import { personalData } from '@/data/personal';

export interface CvExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  highlights: readonly string[];
}

export interface CvEducationItem {
  id: string;
  institution: string;
  detail: string;
  period: string;
}

export interface CvProjectItem {
  slug: string;
  title: string;
  meta: string;
  url?: string;
  summary: string;
  stack: string;
}

export interface CvOrganizationItem {
  id: string;
  organization: string;
  rolePeriod: string;
  summary: string;
}

export interface CvCredentialItem {
  id: string;
  title: string;
  meta: string;
  detail?: string;
}

export interface CvSkillLine {
  id: string;
  label: string;
  items: string;
}

export const CV_PDF_PATH = '/cv/CV-Aflan-Muafa-Dzulfiqar.pdf';
export const CV_PDF_FILENAME = 'CV-Aflan-Muafa-Dzulfiqar.pdf';
export const OPEN_CV_EVENT = 'aflan-open-cv-modal';

export function openCvModal(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_CV_EVENT));
  }
}

const ccnaEntry = achievementsData.find((a) => a.id === 'cisco-ccna-intro-networks');
const jpmbaEntry = achievementsData.find((a) => a.id === 'publikasi-pengabdian-garuda');

/**
 * Clean, Non-Redundant Formal CV Data (Synced 1:1 with Modal & A4 PDF):
 * - ASIS Builder is featured cleanly under PT Puskomedia Experience (zero duplication in Projects).
 * - Projects lists 3 distinct works (Kompresor Media · BY AMDZ, SOMASII, AFLAN DOSSIER).
 */
export const cvData = {
  pdfPath: CV_PDF_PATH,
  pdfFilename: CV_PDF_FILENAME,
  portraitPath: personalData.portraitPath,
  identity: {
    fullName: personalData.fullName,
    firstName: personalData.firstName,
    restName: "MU'AFA DZULFIQAR",
    monogram: personalData.monogram,
    roleLine: 'Mahasiswa Teknologi Informasi · Web Developer & Software QA',
    positioning: personalData.positioning,
    location: personalData.currentLocation,
    email: contactData.email,
    phone: contactData.whatsappNumber,
    phoneDisplay: '+62 831-4613-4546',
    linkedinLabel: contactData.linkedinLabel,
    linkedinUrl: contactData.linkedinHref,
    githubLabel: `github.com/${contactData.githubHandle}`,
    githubUrl: contactData.githubHref,
    portfolioLabel: personalData.siteDomain,
    portfolioUrl: personalData.siteUrl,
  },
  profileSummary:
    'Mahasiswa S1 Teknologi Informasi (TI24A, Semester 5) Universitas Amikom Purwokerto yang terbiasa membangun web frontend, aplikasi Flutter, dan menjalankan uji Software QA berbasis bukti visual.',
  education: [
    {
      id: 'edu-amikom',
      institution: 'Universitas Amikom Purwokerto',
      detail: 'S1 Teknologi Informasi (TI24A) · Fakultas Ilmu Komputer',
      period: '2024 – Sekarang · Semester 5',
    },
    {
      id: 'edu-smk',
      institution: 'SMK Wiworotomo Purwokerto',
      detail: 'Alumni · PKL 3 Bulan di GT Computer Purwokerto',
      period: 'Lulus',
    },
  ] satisfies CvEducationItem[],
  skillLines: [
    {
      id: 'sk-web',
      label: 'Web',
      items: 'HTML/CSS, JavaScript, TypeScript, React.js, Tailwind CSS, PHP, Laravel, Java, Python',
    },
    {
      id: 'sk-mobile',
      label: 'Mobile & Database',
      items: 'Flutter, Dart, MySQL, Firebase (Auth, Cloud Firestore, Storage)',
    },
    {
      id: 'sk-qa',
      label: 'QA & UI/UX',
      items: 'Functional Testing, QA Audit, System Analysis, Responsive UI/UX',
    },
    {
      id: 'sk-net-ai',
      label: 'Jaringan & AI-Assisted Dev',
      items: 'CCNA, Cybersecurity, Git/GitHub, Framer, Vibe Coding & Structured Prompting',
    },
  ] satisfies CvSkillLine[],
  credentials: [
    {
      id: 'cred-ccna',
      title: ccnaEntry?.title ?? 'CCNA: Introduction to Networks',
      meta: 'Cisco Networking Academy · Juli 2026',
    },
    {
      id: 'cred-jpmba',
      title:
        jpmbaEntry?.title ??
        'Pelatihan Dasar Pemrograman Bahasa Python untuk Siswa SMP Muhammadiyah 1 Purwokerto',
      meta: 'JPMBA Vol. 3 No. 11 (2026) · Corresponding Author',
      detail: 'Hal. 6496–6500 · e-ISSN 2987-0135 · Terindeks Garuda',
    },
  ] satisfies CvCredentialItem[],
  experience: [
    {
      id: 'exp-puskomedia',
      role: 'Programmer Intern',
      organization: 'PT Puskomedia Indonesia Kreatif',
      period: 'Magang Kampus Berdampak',
      highlights: [
        'Merancang alur penerapan templat ASIS Builder (profil, kabar, kontak, halaman lembaga) beserta pengisian otomatis data akun lembaga supaya website sekolah tampil rapi di desktop, tablet, dan ponsel tanpa ngoding (Laravel, PHP, Tailwind CSS, Alpine.js).',
        'Mengaudit 1.950 komponen ASIS Builder secara sistematis: 769 lolos standar (39.4%) dan 1.181 didokumentasikan lengkap dengan bukti visual serta rekomendasi perbaikan untuk tim pengembang.',
      ],
    },
    {
      id: 'exp-saturuang',
      role: 'Co-Founder, Developer & Visual Designer',
      organization: 'SatuRuang Creative',
      period: 'Studio Aktif · Purwokerto',
      highlights: [
        'Membangun antarmuka responsif dan showcase studio (saturuangcreative.framer.website) bersama situs edukasi lingkungan RuangHijau Nusantara.',
        'Menyelesaikan proyek klien Bapak Indra Nurseto (Sokaraja) dalam 3 hari kerja (desain + maks. 3 revisi; pra-cetak CMYK 150–300 DPI, margin 3 cm & QC) lengkap dengan Quotation, SPK, PRD, Lisensi, Invoice, dan BAST.',
      ],
    },
    {
      id: 'exp-gtcomputer',
      role: 'Technical Support & Hardware (PKL)',
      organization: 'GT Computer Purwokerto',
      period: 'PKL 3 Bulan · Kelas XI',
      highlights: [
        'Menangani diagnostik dan perbaikan hardware/software PC & laptop, pencatatan stok suku cadang, serta konsultasi spesifikasi pengadaan unit pelanggan.',
      ],
    },
  ] satisfies CvExperienceItem[],
  featuredProjects: [
    {
      slug: 'kompresor-media',
      title: 'Kompresor Media · BY AMDZ',
      meta: 'kompresor-media.vercel.app',
      url: 'https://kompresor-media.vercel.app/',
      summary:
        'Studio kompresi & peningkatan foto (2K–8K) dan video (1080p HD) 100% lokal di browser tanpa unggah server maupun watermark.',
      stack: 'Client-Side Media, Hardware Acceleration, Before/After UI',
    },
    {
      slug: 'somasii-lost-and-found',
      title: 'SOMASII (Lost & Found Kampus)',
      meta: 'Proyek Tugas Akhir',
      summary:
        'Aplikasi mobile Flutter dengan real-time CRUD Cloud Firestore, unggah foto Firebase Storage, kontak WhatsApp, dan verifikasi klaim admin.',
      stack: 'Flutter, Dart, Firebase Auth, Cloud Firestore, Storage',
    },
    {
      slug: 'aflan-digital-identity',
      title: 'AFLAN DOSSIER',
      meta: 'aflandossier.vercel.app',
      url: 'https://aflandossier.vercel.app/',
      summary:
        'Situs portofolio personal responsif lintas perangkat dengan arsitektur data terpusat dan performa animasi halus.',
      stack: 'React.js, TypeScript, Tailwind CSS, Framer Motion, Vite',
    },
  ] satisfies CvProjectItem[],
  organizations: [
    {
      id: 'org-hmpsti',
      organization: 'HMPSTI — Universitas Amikom Purwokerto',
      rolePeriod: 'Kepala Bidang Kaderisasi · 2025 – Sekarang',
      summary:
        'Mengoordinasikan program kaderisasi & kolaborasi pengurus: Bonding & Upgrading, Evaluasi Kinerja berkala, dan Malam Keakraban (Makrab TI).',
    },
    {
      id: 'org-tech4fest',
      organization: 'TECH4FEST',
      rolePeriod: 'Panitia',
      summary:
        'Mendukung persiapan teknis, koordinasi operasional, dan kelancaran acara bersama tim panitia lintas divisi.',
    },
  ] satisfies CvOrganizationItem[],
} as const;
