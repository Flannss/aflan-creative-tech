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

export const cvData = {
  pdfPath: CV_PDF_PATH,
  pdfFilename: CV_PDF_FILENAME,
  portraitPath: personalData.portraitPath,
  identity: {
    fullName: personalData.fullName,
    monogram: personalData.monogram,
    positioning: personalData.positioning,
    location: personalData.currentLocation,
    email: contactData.email,
    phone: contactData.whatsappNumber,
    linkedinLabel: contactData.linkedinLabel,
    linkedinUrl: contactData.linkedinHref,
    githubLabel: `github.com/${contactData.githubHandle}`,
    githubUrl: contactData.githubHref,
    portfolioLabel: personalData.siteDomain,
    portfolioUrl: personalData.siteUrl,
  },
  profileSummary:
    'Mahasiswa S1 Teknologi Informasi (TI24A, Semester 5) Universitas Amikom Purwokerto yang terbiasa membangun web frontend, aplikasi Flutter, dan menguji Software QA dengan dokumentasi bukti visual.',
  education: [
    {
      id: 'edu-amikom',
      institution: 'Universitas Amikom Purwokerto',
      detail: 'S1 Teknologi Informasi TI24A · Fakultas Ilmu Komputer',
      period: '2024 – Sekarang · Sem 5',
    },
    {
      id: 'edu-smk',
      institution: 'SMK Wiworotomo Purwokerto',
      detail: 'Alumni · PKL 3 Bulan (GT Computer Purwokerto)',
      period: 'Lulus',
    },
  ] satisfies CvEducationItem[],
  skillLines: [
    {
      id: 'sk-web',
      label: 'Web',
      items:
        'HTML/CSS · JavaScript · TypeScript · React.js · Tailwind CSS · PHP · Laravel · Java · Python',
    },
    {
      id: 'sk-mobile',
      label: 'Mobile & Data',
      items: 'Flutter · Dart · MySQL · Firebase (Auth, Firestore, Storage)',
    },
    {
      id: 'sk-qa',
      label: 'QA & UI/UX',
      items: 'Functional Testing · QA Audit · System Analysis · Responsive UI/UX',
    },
    {
      id: 'sk-net',
      label: 'Jaringan & Tools',
      items: 'CCNA · Cybersecurity · Kriptografi · VS Code · Git/GitHub · Framer',
    },
    {
      id: 'sk-ai',
      label: 'AI-Augmented Dev',
      items: 'Vibe Coding · Spesifikasi Sistem · Structured Prompting · Audit End-to-End',
    },
  ] satisfies CvSkillLine[],
  credentials: [
    {
      id: 'cred-ccna',
      title: ccnaEntry?.title ?? 'CCNA: Introduction to Networks',
      meta: 'Cisco Networking Academy · Jul 2026',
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
        'Merancang alur penerapan templat ASIS Builder (profil, kabar, kontak, halaman lembaga) supaya sekolah & yayasan bisa membuat situs tanpa ngoding.',
        'Membangun pengisian data otomatis dari akun lembaga (identitas, kontak, statistik) agar halaman langsung terisi rapi di desktop, tablet, dan ponsel.',
        'Mengaudit 1.950 komponen Builder satu per satu: 769 lolos standar (39.4%) dan 1.181 dicatat dengan bukti visual serta langkah perbaikan untuk tim dev.',
      ],
    },
    {
      id: 'exp-saturuang',
      role: 'Co-Founder, Developer & Visual Designer',
      organization: 'SatuRuang Creative',
      period: 'Studio Aktif · Purwokerto',
      highlights: [
        'Membangun antarmuka responsif dan showcase studio (saturuangcreative.framer.website) bersama situs edukasi lingkungan RuangHijau Nusantara.',
        'Menyelesaikan proyek klien Bapak Indra Nurseto (Sokaraja) dalam 3 hari kerja (2 hari desain + maks. 3 revisi; 1 hari pra-cetak CMYK 150–300 DPI, margin 3 cm & QC) lengkap dengan Quotation, SPK, PRD, Form Revisi, Lisensi, Invoice, dan BAST.',
      ],
    },
    {
      id: 'exp-gtcomputer',
      role: 'Technical Support & Hardware (PKL)',
      organization: 'GT Computer Purwokerto',
      period: 'PKL 3 Bulan · Kelas XI',
      highlights: [
        'Menangani diagnostik dan reparasi hardware/software PC & laptop, pencatatan inventaris suku cadang (spare parts), serta konsultasi teknis pengadaan unit pelanggan.',
      ],
    },
  ] satisfies CvExperienceItem[],
  featuredProjects: [
    {
      slug: 'asis-builder-page-generator',
      title: 'ASIS Builder',
      meta: 'Internal NDA',
      summary:
        'Alur penerapan templat, institutional auto-hydration, serta audit sistematis 1.950 komponen (769 standar, 1.181 catatan perbaikan beserta bukti visual).',
      stack: 'Laravel · PHP · Tailwind CSS · Alpine.js · Software QA',
    },
    {
      slug: 'kompresor-media',
      title: 'Kompresor Media · BY AMDZ',
      meta: 'kompresor-media.vercel.app',
      url: 'https://kompresor-media.vercel.app/',
      summary:
        'Studio kompresi & peningkatan kualitas foto (RealPhoto 2K–8K) dan video (1080p HD BT.709) 100% lokal di browser tanpa unggah server maupun watermark.',
      stack: 'Client-Side Media · Hardware Acceleration · Before/After UI · Vercel',
    },
    {
      slug: 'somasii-lost-and-found',
      title: 'SOMASII',
      meta: 'Flutter + Firebase',
      summary:
        'Aplikasi mobile Lost & Found kampus dengan real-time CRUD Cloud Firestore, penyimpanan foto Firebase Storage, koordinasi WhatsApp, dan verifikasi klaim admin.',
      stack: 'Flutter · Dart · Firebase Auth · Cloud Firestore · Firebase Storage',
    },
    {
      slug: 'aflan-digital-identity',
      title: 'AFLAN DOSSIER',
      meta: 'aflandossier.vercel.app',
      url: 'https://aflandossier.vercel.app/',
      summary:
        'Portofolio editorial 9 rute dengan arsitektur data terpusat, 9 modul Creative Lab interaktif, dan Atelier Arcade (AI, Lokal 2P & Online 1v1).',
      stack: 'React.js · TypeScript · Tailwind CSS · Framer Motion · Vite',
    },
  ] satisfies CvProjectItem[],
  organizations: [
    {
      id: 'org-hmpsti',
      organization: 'HMPSTI — Universitas Amikom Purwokerto',
      rolePeriod: 'Kepala Bidang Kaderisasi · 2025 – Sekarang',
      summary:
        'Mengoordinasikan program kaderisasi & kolaborasi lintas pengurus: Bonding & Upgrading, Evaluasi Kinerja berkala, serta Malam Keakraban (Makrab TI).',
    },
    {
      id: 'org-tech4fest',
      organization: 'TECH4FEST',
      rolePeriod: 'Panitia',
      summary:
        'Mendukung persiapan teknis, koordinasi operasional, dan kelancaran pelaksanaan kegiatan bersama tim panitia lintas divisi.',
    },
  ] satisfies CvOrganizationItem[],
} as const;
