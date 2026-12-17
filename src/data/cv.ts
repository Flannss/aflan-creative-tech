import { achievementsData } from '@/data/achievements';
import { contactData } from '@/data/contact';
import { journeyMilestones } from '@/data/journey';
import { personalData } from '@/data/personal';
import { projectsData } from '@/data/projects';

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
  faculty?: string;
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

export interface CvOrganizationItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  summary: string;
  highlights: readonly string[];
}

export interface CvCredentialItem {
  id: string;
  type: 'Sertifikasi' | 'Publikasi';
  title: string;
  issuer: string;
  dateLabel: string;
  summary: string;
  url?: string;
}

export interface CvSkillGroup {
  id: string;
  title: string;
  items: readonly string[];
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

const CV_PROJECT_ORDER = [
  'asis-builder-page-generator',
  'kompresor-media',
  'somasii-lost-and-found',
  'aflan-digital-identity',
] as const;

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
    githubLabel: `github.com/${contactData.githubHandle}`,
    githubUrl: contactData.githubHref,
    portfolioLabel: personalData.siteDomain,
    portfolioUrl: personalData.siteUrl,
  },
  aboutSummary:
    'Mahasiswa S1 Teknologi Informasi (TI24A, Semester 5) Universitas Amikom Purwokerto yang berfokus pada pengembangan web modern, aplikasi mobile Flutter, dan Software QA berbasis bukti. Berpengalaman pada ASIS Builder di PT Puskomedia Indonesia Kreatif serta aktif memimpin Bidang Kaderisasi HMPSTI.',
  education: [
    {
      id: 'edu-amikom',
      institution: personalData.university,
      program: personalData.studyProgram,
      faculty: personalData.faculty,
      period: personalData.studyPeriod,
      location: 'Purwokerto, Jawa Tengah',
      notes: [
        'Fokus pada Web Development, Mobile Application (Flutter & Firebase), basis data MySQL, Software QA, Jaringan Komputer, Cybersecurity, dan Kriptografi.',
      ],
    },
    {
      id: 'edu-smk',
      institution: personalData.vocationalSchool,
      program: 'Alumni · Pendidikan Menengah Kejuruan',
      period: 'PKL 3 Bulan · GT Computer Purwokerto',
      location: 'Purwokerto, Jawa Tengah',
      notes: [
        'Menyelesaikan Praktik Kerja Lapangan 3 bulan pada kelas XI di bidang diagnostik & perbaikan perangkat keras/lunak PC dan laptop.',
      ],
    },
  ] satisfies CvEducationItem[],
  experience: [
    {
      id: 'exp-puskomedia',
      role: 'Programmer Intern · Software QA',
      organization: personalData.internship.company,
      period: 'Magang Kampus Berdampak',
      location: 'Purwokerto, Jawa Tengah',
      summary: puskomediaMilestone?.summary ?? personalData.internship.focus,
      highlights: [
        'Merancang alur penerapan templat (profil, kabar, kontak, dan halaman lembaga) pada ASIS Builder untuk website sekolah & yayasan tanpa menulis kode.',
        'Mengembangkan pengisian data otomatis dari akun lembaga (identitas, kontak, statistik) agar halaman langsung terisi dan rapi lintas ukuran perangkat.',
        'Mengevaluasi 1.950 komponen Builder secara sistematis: 769 komponen terverifikasi sesuai standar (39.4%) dan 1.181 komponen lainnya didokumentasikan dengan bukti visual & rekomendasi tindak lanjut.',
      ],
    },
    {
      id: 'exp-saturuang',
      role: 'Co-Founder & Web Developer',
      organization: 'SatuRuangCreative',
      period: satuRuangMilestone?.periodLabel ?? 'Studio Aktif',
      location: 'Student-Built Creative & Digital Studio',
      summary:
        'Mendirikan studio kreatif digital mahasiswa bersama tim untuk perancangan UI/UX, tata letak responsif, dan implementasi frontend.',
      highlights: [
        'Membangun platform edukasi lingkungan RuangHijau Nusantara lengkap dengan kalkulator dampak interaktif dan showcase saturuangcreative.framer.website.',
      ],
    },
    {
      id: 'exp-gtcomputer',
      role: 'Technical Support & Hardware PKL',
      organization: personalData.vocationalInternship.company,
      period: personalData.vocationalInternship.period,
      location: 'Purwokerto, Jawa Tengah',
      summary:
        gtComputerMilestone?.summary ?? personalData.vocationalInternship.focus,
      highlights: [
        'Diagnostik & reparasi hardware/software PC dan laptop, manajemen inventaris suku cadang (spare parts), serta konsultasi pengadaan unit pelanggan.',
      ],
    },
  ] satisfies CvExperienceItem[],
  featuredProjects: CV_PROJECT_ORDER.map((slug) =>
    projectsData.find((p) => p.slug === slug),
  )
    .filter((p): p is (typeof projectsData)[number] => Boolean(p))
    .map(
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
  organizations: personalData.organizations.map(
    (org): CvOrganizationItem => ({
      id: org.id,
      role: org.role,
      organization: org.organization,
      period: org.period,
      summary: org.summary,
      highlights: org.highlights,
    }),
  ),
  credentials: [
    {
      id: 'cred-ccna',
      type: 'Sertifikasi',
      title: ccnaEntry?.title ?? 'CCNA: Introduction to Networks',
      issuer: ccnaEntry?.issuer ?? 'Cisco Networking Academy',
      dateLabel: ccnaEntry?.dateLabel ?? 'Jul 2026',
      summary:
        'Arsitektur jaringan komputer, protokol TCP/IP, IPv4/IPv6, dan konfigurasi perangkat dasar.',
      url: ccnaEntry?.certificateUrl,
    },
    {
      id: 'cred-jpmba',
      type: 'Publikasi',
      title:
        jpmbaEntry?.title ??
        'Pelatihan Dasar Pemrograman Bahasa Python untuk Siswa SMP Muhammadiyah 1 Purwokerto',
      issuer: 'JPMBA · Vol. 3 No. 11 (2026) · Hal. 6496–6500 · Garuda',
      dateLabel: 'e-ISSN 2987-0135',
      summary:
        'Corresponding Author bersama tim Universitas Amikom Purwokerto; praktik Python & IDE Thonny untuk ~15 siswa kelas VII.',
      url: jpmbaEntry?.externalUrl,
    },
  ] satisfies CvCredentialItem[],
  skillGroups: [
    {
      id: 'prog-web',
      title: 'Programming & Web',
      items: [
        'HTML & CSS',
        'JavaScript',
        'TypeScript',
        'React.js',
        'Tailwind CSS',
        'PHP',
        'Laravel',
        'Java',
        'Python',
      ],
    },
    {
      id: 'mobile-db',
      title: 'Mobile & Database',
      items: ['Flutter', 'Dart', 'MySQL', 'Firebase Auth', 'Cloud Firestore', 'Firebase Storage'],
    },
    {
      id: 'qa-eng',
      title: 'QA & Engineering',
      items: [
        'Software Evaluation',
        'Functional Testing',
        'Requirement Analysis',
        'QA Documentation',
        'Responsive UI/UX',
      ],
    },
    {
      id: 'net-sec',
      title: 'Network & Security',
      items: ['Jaringan Komputer (CCNA)', 'Cybersecurity', 'Kriptografi'],
    },
    {
      id: 'tools',
      title: 'Tools',
      items: ['Visual Studio Code', 'Git & GitHub', 'Framer', 'Microsoft Office'],
    },
  ] satisfies CvSkillGroup[],
} as const;
