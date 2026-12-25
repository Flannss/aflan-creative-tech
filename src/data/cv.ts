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

export interface CvSkillGroup {
  id: string;
  label: string;
  tags: readonly string[];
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
 * Single Source of Truth for Editorial CV Modal & Matching A4 Vector PDF.
 * 100% verified factual records, zero fabricated metrics, zero fake percentage bars.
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
    roleLine: 'Frontend Web · UI/UX · Software QA',
    positioning: personalData.positioning,
    location: 'Purwokerto, Jawa Tengah',
    email: contactData.email,
    phone: contactData.whatsappNumber,
    phoneDisplay: '+62 831-4613-4546',
    linkedinLabel: contactData.linkedinLabel,
    linkedinUrl: contactData.linkedinHref,
    githubLabel: `github.com/${contactData.githubHandle}`,
    githubUrl: contactData.githubHref,
    instagramHandle: contactData.instagramHandle,
    instagramUrl: contactData.instagramHref,
    portfolioLabel: personalData.siteDomain,
    portfolioUrl: personalData.siteUrl,
  },
  profileSummary:
    'Mahasiswa S1 Teknologi Informasi (TI24A, Semester 5) Universitas Amikom Purwokerto yang terbiasa membangun antarmuka web modern dan menguji kualitas produk secara langsung. Berpengalaman mengaudit 1.950 komponen ASIS Builder di PT Puskomedia, ikut membangun SatuRuang Creative, dan memimpin Kaderisasi HMPSTI.',
  education: [
    {
      id: 'edu-amikom',
      institution: 'Universitas Amikom Purwokerto',
      detail: 'S1 Teknologi Informasi (TI24A) · Fakultas Ilmu Komputer',
      period: '2024–Sekarang · Semester 5',
    },
    {
      id: 'edu-smk',
      institution: 'SMK Wiworotomo Purwokerto',
      detail: 'Alumni · PKL 3 Bulan di GT Computer Purwokerto',
      period: 'Lulus',
    },
  ] satisfies CvEducationItem[],
  skillGroups: [
    {
      id: 'sg-frontend',
      label: 'Frontend & UI/UX',
      tags: ['React', 'TypeScript', 'Tailwind CSS', 'HTML/CSS', 'Figma'],
    },
    {
      id: 'sg-qa',
      label: 'Pengujian & QA',
      tags: ['UI/UX Audit', 'Manual & Functional Testing', 'Dokumentasi Bug'],
    },
    {
      id: 'sg-mobile-backend',
      label: 'Mobile & Backend',
      tags: ['Flutter', 'Firebase', 'MySQL', 'Python'],
    },
    {
      id: 'sg-network',
      label: 'Jaringan',
      tags: ['Cisco CCNA', 'Dasar Infrastruktur'],
    },
  ] satisfies CvSkillGroup[],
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
      role: 'Programmer Intern · Software QA',
      organization: 'PT Puskomedia Indonesia Kreatif',
      period: 'Magang Kampus Berdampak',
      highlights: [
        'Merancang alur templat halaman (profil, kabar, kontak, lembaga) dan pengisian otomatis data akun lembaga pada ASIS Builder (Laravel, PHP, Tailwind CSS, Alpine.js).',
        'Mengaudit 1.950 komponen ASIS Builder: 769 lolos standar produksi (39,4%) dan 1.181 catatan perbaikan terdokumentasi lengkap dengan bukti visual untuk tim pengembang.',
      ],
    },
    {
      id: 'exp-saturuang',
      role: 'Co-Founder · Developer & Visual Designer',
      organization: 'SatuRuang Creative · Purwokerto',
      period: 'Studio Aktif',
      highlights: [
        'Mengembangkan situs studio (saturuangcreative.framer.website) dan platform RuangHijau Nusantara bersama tim.',
        'Menyelesaikan proyek klien Bapak Indra Nurseto (Sokaraja) dalam 3 hari kerja beserta pra-cetak CMYK 150–300 DPI, QC fisik, dan dokumen Quotation–SPK–PRD–BAST.',
      ],
    },
    {
      id: 'exp-gtcomputer',
      role: 'Technical Support & Hardware (PKL)',
      organization: 'GT Computer Purwokerto',
      period: 'PKL SMK · 3 Bulan',
      highlights: [
        'Menangani diagnostik dan perbaikan hardware/software PC serta laptop, pencatatan suku cadang, hingga konsultasi spesifikasi unit pelanggan.',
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
        'Kompresi & peningkatan kualitas foto (2K–8K) serta video (1080p HD) 100% lokal di browser tanpa unggah server.',
      stack: 'Client-Side Media · Hardware Accel · Before/After UI',
    },
    {
      slug: 'somasii-lost-and-found',
      title: 'SOMASII (Lost & Found Kampus)',
      meta: 'Proyek Akademik',
      summary:
        'Aplikasi mobile Flutter & Firebase (Auth, Cloud Firestore real-time, Storage) dengan kontak WhatsApp dan verifikasi admin.',
      stack: 'Flutter · Dart · Firebase Auth · Cloud Firestore · Storage',
    },
    {
      slug: 'aflan-digital-identity',
      title: 'AFLAN DOSSIER',
      meta: 'aflandossier.vercel.app',
      url: 'https://aflandossier.vercel.app/',
      summary:
        'Portofolio web editorial 9 halaman (60–120 FPS) lengkap dengan 5 alat Studio Lab dan Atelier Game Lounge.',
      stack: 'React · TypeScript · Tailwind CSS · Framer Motion · Vite',
    },
  ] satisfies CvProjectItem[],
  organizations: [
    {
      id: 'org-hmpsti',
      organization: 'HMPSTI — Universitas Amikom Purwokerto',
      rolePeriod: 'Kepala Bidang Kaderisasi · 2025–Sekarang',
      summary:
        'Mengawal program kaderisasi anggota, Bonding & Upgrading, Evaluasi Kinerja pengurus, serta Malam Keakraban (Makrab TI).',
    },
    {
      id: 'org-tech4fest',
      organization: 'TECH4FEST',
      rolePeriod: 'Panitia',
      summary:
        'Mendukung persiapan teknis, koordinasi operasional, dan kelancaran rangkaian acara bersama panitia lintas divisi.',
    },
  ] satisfies CvOrganizationItem[],
} as const;

export function buildCvPlainSummary(): string {
  const { identity, profileSummary } = cvData;
  return [
    `${identity.fullName} — ${identity.roleLine}`,
    `Domisili: ${identity.location}`,
    `Email: ${identity.email}`,
    `WhatsApp: ${identity.phoneDisplay}`,
    `Portofolio: https://${identity.portfolioLabel}`,
    `GitHub: https://${identity.githubLabel}`,
    `LinkedIn: ${identity.linkedinUrl}`,
    `Instagram: ${identity.instagramHandle}`,
    '',
    profileSummary,
    '',
    'Sorotan Utama: Magang PT Puskomedia (ASIS Builder · Audit QA 1.950 komponen, 769 lolos standar, 1.181 catatan perbaikan), Co-Founder SatuRuang Creative, Kepala Bidang Kaderisasi HMPSTI, Cisco CCNA (Juli 2026), Publikasi JPMBA Vol. 3 No. 11 (2026).',
  ].join('\n');
}
