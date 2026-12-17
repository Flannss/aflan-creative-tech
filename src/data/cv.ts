import { achievementsData } from '@/data/achievements';
import { contactData } from '@/data/contact';
import { journeyMilestones } from '@/data/journey';
import { personalData } from '@/data/personal';
import { projectsData } from '@/data/projects';
import { skillDomains } from '@/data/skills';

export interface CvExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  location: string;
  summary: string;
  highlights: readonly string[];
}

export interface CvEducationItem {
  id: string;
  institution: string;
  program: string;
  period: string;
  location: string;
  notes: readonly string[];
}

export interface CvProjectItem {
  slug: string;
  title: string;
  role: string;
  status: string;
  summary: string;
  stack: readonly string[];
  url?: string;
}

export interface CvCredentialItem {
  id: string;
  type: 'Certification' | 'Publication';
  title: string;
  issuer: string;
  dateLabel: string;
  summary: string;
  url?: string;
}

export const CV_PDF_PATH = '/cv/CV-Aflan-Muafa-Dzulfiqar.pdf';
export const CV_PDF_FILENAME = 'CV-Aflan-Muafa-Dzulfiqar.pdf';
export const OPEN_CV_EVENT = 'aflan-open-cv-modal';

export function openCvModal(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_CV_EVENT));
  }
}

const puskomediaMilestone = journeyMilestones.find((m) => m.id === 'intern-puskomedia');
const satuRuangMilestone = journeyMilestones.find((m) => m.id === 'satu-ruang-creative');
const gtComputerMilestone = journeyMilestones.find((m) => m.id === 'pkl-gt-computer');
const ccnaEntry = achievementsData.find((a) => a.id === 'cisco-ccna-intro-networks');
const jpmbaEntry = achievementsData.find((a) => a.id === 'publikasi-pengabdian-garuda');

export const cvData = {
  pdfPath: CV_PDF_PATH,
  pdfFilename: CV_PDF_FILENAME,
  identity: {
    fullName: personalData.fullName,
    monogram: personalData.monogram,
    positioning: personalData.positioning,
    location: personalData.currentLocation,
    birthplace: personalData.birthplace,
    birthDateDisplay: '2 Desember 2005',
    email: contactData.email,
    phone: contactData.whatsappNumber,
    githubLabel: `github.com/${contactData.githubHandle}`,
    githubUrl: contactData.githubHref,
    portfolioLabel: personalData.siteDomain,
    portfolioUrl: personalData.siteUrl,
  },
  summary: personalData.shortBio,
  education: [
    {
      id: 'edu-amikom',
      institution: personalData.university,
      program: personalData.studyProgram,
      period: 'Studi Aktif · TI24A',
      location: 'Purwokerto, Jawa Tengah',
      notes: [
        'Fokus pengembangan perangkat lunak web modern, aplikasi mobile lintas platform, jaringan komputer, dan Software Quality Assurance.',
        'Merilis studio web browser-lokal Kompresor Media · BY AMDZ, meraih sertifikasi CCNA Cisco (Jul 2026), dan menerbitkan artikel pengabdian masyarakat di JPMBA Vol. 3 No. 11 (2026).',
      ],
    },
    {
      id: 'edu-smk',
      institution: personalData.vocationalSchool,
      program: 'Pendidikan Menengah Kejuruan (Alumni)',
      period: 'Lulus · PKL Kelas XI (3 Bulan)',
      location: 'Purwokerto, Jawa Tengah',
      notes: [
        'Menyelesaikan Praktik Kerja Lapangan (PKL) 3 bulan di GT Computer Purwokerto pada bidang diagnostik hardware/software PC & laptop.',
      ],
    },
  ] satisfies CvEducationItem[],
  experience: [
    {
      id: 'exp-puskomedia',
      role: 'Programmer Intern / Software QA',
      organization: personalData.internship.company,
      period: personalData.internship.period,
      location: 'Purwokerto, Indonesia',
      summary: puskomediaMilestone?.summary ?? personalData.internship.focus,
      highlights: puskomediaMilestone?.highlights ?? [
        'Software Evaluation, Functional Testing & System Requirement Analysis pada ASIS Builder.',
      ],
    },
    {
      id: 'exp-saturuang',
      role: 'Co-Founder & Web Developer',
      organization: 'SatuRuangCreative',
      period: satuRuangMilestone?.periodLabel ?? 'Studio Aktif',
      location: 'Student-Built Creative & Digital Studio',
      summary:
        satuRuangMilestone?.summary ??
        'Mendirikan studio kreatif digital mahasiswa sekaligus menangani perancangan UI/UX, tata letak responsif, dan implementasi frontend.',
      highlights: satuRuangMilestone?.highlights ?? [
        'Membangun platform web RuangHijau Nusantara dan showcase saturuangcreative.framer.website.',
      ],
    },
    {
      id: 'exp-gtcomputer',
      role: 'Technical Support & Hardware PKL',
      organization: personalData.vocationalInternship.company,
      period: personalData.vocationalInternship.period,
      location: 'Purwokerto, Indonesia',
      summary: gtComputerMilestone?.summary ?? personalData.vocationalInternship.focus,
      highlights: gtComputerMilestone?.highlights ?? [
        'Diagnostik dan reparasi hardware/software PC & laptop serta manajemen inventaris spare parts.',
      ],
    },
  ] satisfies CvExperienceItem[],
  featuredProjects: projectsData.map(
    (project): CvProjectItem => ({
      slug: project.slug,
      title: project.title,
      role: project.role,
      status: project.verificationState,
      summary: project.summary,
      stack: project.stack,
      url: project.liveUrl,
    }),
  ),
  credentials: [
    {
      id: 'cred-ccna',
      type: 'Certification',
      title: ccnaEntry?.title ?? 'CCNA: Introduction to Networks',
      issuer: ccnaEntry?.issuer ?? 'Cisco Networking Academy',
      dateLabel: ccnaEntry?.dateLabel ?? 'Jul 2026',
      summary:
        ccnaEntry?.details ??
        'Arsitektur jaringan, protokol TCP/IP, IPv4/IPv6, dan konfigurasi perangkat jaringan dasar.',
      url: ccnaEntry?.certificateUrl,
    },
    {
      id: 'cred-jpmba',
      type: 'Publication',
      title:
        jpmbaEntry?.title ??
        'Pelatihan Dasar Pemrograman Bahasa Python untuk Siswa SMP Muhammadiyah 1 Purwokerto',
      issuer: jpmbaEntry?.issuer ?? 'Jurnal Pengabdian Masyarakat Bangsa (JPMBA)',
      dateLabel: jpmbaEntry?.dateLabel ?? 'Vol. 3 No. 11 · 2026',
      summary:
        jpmbaEntry?.summary ??
        'Artikel pengabdian masyarakat terindeks Garuda (hal. 6496–6500, e-ISSN 2987-0135) bersama tim Universitas Amikom Purwokerto.',
      url: jpmbaEntry?.externalUrl,
    },
  ] satisfies CvCredentialItem[],
  technicalStack: skillDomains.map((domain) => ({
    id: domain.id,
    title: domain.title,
    items: domain.items.map((item) => item.name),
  })),
} as const;
