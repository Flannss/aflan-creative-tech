export interface NavRoute {
  index: string;
  label: string;
  shortLabel: string;
  path: string;
  subtitle: string;
}

export interface PhilosophyPillar {
  number: string;
  title: string;
  summary: string;
  detail: string;
}

export interface OrganizationRecord {
  id: string;
  role: string;
  organization: string;
  period: string;
  summary: string;
  highlights: readonly string[];
}

export const personalData = {
  fullName: "Aflan Mu'afa Dzulfiqar",
  firstName: 'AFLAN',
  middleName: "Mu'afa",
  lastName: 'DZULFIQAR',
  brandName: 'AFLAN',
  monogram: 'AMDZ',
  siteUrl: 'https://aflandossier.vercel.app/',
  siteDomain: 'aflandossier.vercel.app',
  birthDateISO: '2005-12-02',
  birthplace: 'Tangerang, Indonesia',
  currentLocation: 'Purwokerto / Banyumas, Jawa Tengah',
  coordinates: '7.4244° S · 109.2302° E',
  timezone: 'Asia/Jakarta',
  status: 'Mahasiswa S1 Teknologi Informasi · Semester 5 (TI24A)',
  positioning: 'Information Technology Student · Web Developer · Software QA',
  positioningParts: [
    'Information Technology Student',
    'Web Developer',
    'Software QA',
  ],
  university: 'Universitas Amikom Purwokerto',
  faculty: 'Fakultas Ilmu Komputer',
  studyProgram: 'S1 Teknologi Informasi (TI24A)',
  studyPeriod: '2024 – Sekarang · Semester 5',
  vocationalSchool: 'SMK Wiworotomo Purwokerto',
  internship: {
    role: 'Programmer Intern',
    company: 'PT Puskomedia Indonesia Kreatif',
    program: 'Magang Kampus Berdampak · Purwokerto',
    period: 'Magang Kampus Berdampak · Purwokerto',
    isActive: true,
    focus:
      'Mendukung ASIS Builder membantu sekolah dan yayasan memiliki website profesional tanpa menulis kode: merancang alur penerapan templat, mengembangkan pengisian data otomatis lembaga, serta mengevaluasi 1.950 komponen Builder (769 terverifikasi sesuai standar, 1.181 didokumentasikan untuk perbaikan bersama bukti visual).',
  },
  vocationalInternship: {
    role: 'Technical Support & Hardware Specialist',
    company: 'GT Computer Purwokerto',
    school: 'SMK Wiworotomo Purwokerto',
    period: 'PKL SMK · 3 Bulan (Kelas XI)',
    focus:
      'Diagnostik dan reparasi hardware/software PC & laptop, manajemen inventaris suku cadang (spare parts), serta konsultasi teknis dan pengadaan unit pelanggan.',
  },
  organizations: [
    {
      id: 'org-hmpsti',
      role: 'Kepala Bidang Kaderisasi',
      organization: 'Himpunan Mahasiswa Program Studi Teknologi Informasi (HMPSTI)',
      period: '2025 – Sekarang',
      summary:
        'Mengoordinasikan program kaderisasi dan pengembangan kapasitas anggota HMPSTI serta menjaga kolaborasi kerja lintas pengurus.',
      highlights: [
        'Merancang dan menjalankan program Bonding & Upgrading untuk penguatan tim pengurus dan anggota',
        'Menyusun mekanisme Evaluasi Kinerja berkala serta mengawal pelaksanaan Malam Keakraban (Makrab TI)',
        'Membangun koordinasi lintas bidang dalam agenda kemahasiswaan Program Studi Teknologi Informasi',
      ],
    },
    {
      id: 'org-tech4fest',
      role: 'Panitia',
      organization: 'TECH4FEST',
      period: 'Kepanitiaan Kampus',
      summary:
        'Mendukung persiapan teknis dan kelancaran pelaksanaan kegiatan TECH4FEST bersama tim panitia lintas divisi.',
      highlights: [
        'Terlibat langsung dalam persiapan operasional, koordinasi lapangan, dan dukungan jalannya acara bersama tim panitia',
      ],
    },
  ] satisfies OrganizationRecord[],
  portraitPath: '/images/aflan.jpeg',
  headlineDescriptor:
    'Mahasiswa S1 Teknologi Informasi Semester 5 (TI24A), Fakultas Ilmu Komputer, Universitas Amikom Purwokerto. Berfokus pada pengembangan web frontend, evaluasi Software QA pada ASIS Builder di PT Puskomedia Indonesia Kreatif, serta kepemimpinan kaderisasi di HMPSTI.',
  shortBio:
    'Mahasiswa S1 Teknologi Informasi (TI24A, Semester 5) Universitas Amikom Purwokerto yang berfokus pada pengembangan web modern, aplikasi mobile Flutter, dan Software Quality Assurance. Berpengalaman sebagai Programmer Intern (Magang Kampus Berdampak) di PT Puskomedia Indonesia Kreatif untuk ASIS Builder—termasuk evaluasi 1.950 komponen—serta aktif memimpin Bidang Kaderisasi di HMPSTI.',
  extendedStory: [
    'Fondasi teknis saya berawal dari praktik diagnostik dan perbaikan perangkat keras selama PKL 3 bulan di GT Computer Purwokerto saat duduk di SMK Wiworotomo Purwokerto, sebelum melanjutkan studi S1 Teknologi Informasi (TI24A, Semester 5), Fakultas Ilmu Komputer, Universitas Amikom Purwokerto.',
    'Melalui program Magang Kampus Berdampak sebagai Programmer Intern di PT Puskomedia Indonesia Kreatif, saya mendukung ASIS Builder agar sekolah dan yayasan dapat memiliki website profesional tanpa menulis kode. Saya merancang alur penerapan templat halaman, mengembangkan pengisian data otomatis dari akun lembaga agar rapi di berbagai perangkat, serta mengevaluasi 1.950 komponen Builder secara sistematis—dengan 769 komponen terverifikasi sesuai standar dan 1.181 komponen lainnya didokumentasikan beserta bukti visual dan rekomendasi tindak lanjut.',
    'Di luar proyek seperti Kompresor Media · BY AMDZ, SatuRuangCreative, dan aplikasi mobile kampus SOMASII, saya aktif sebagai Kepala Bidang Kaderisasi di HMPSTI (2025 – Sekarang) untuk mengawal program Bonding & Upgrading, Evaluasi Kinerja, dan Malam Keakraban (Makrab TI), serta terlibat sebagai Panitia TECH4FEST.',
  ],
  traits: [
    'Web Developer',
    'Software QA & Audit',
    'System Requirement Analysis',
    'Flutter & Firebase',
    'Network & Security (CCNA)',
    'Leadership · HMPSTI',
  ],
  philosophyPillars: [
    {
      number: 'I',
      title: 'Pengujian Berbasis Bukti',
      summary: 'Setiap temuan kualitas dicatat dengan reproduksi dan bukti visual yang jelas.',
      detail:
        'Pengalaman mengevaluasi 1.950 komponen ASIS Builder di PT Puskomedia Indonesia Kreatif membentuk disiplin dokumentasi sistematis—memisahkan 769 komponen sesuai standar dan menyusun catatan tindak lanjut pada 1.181 komponen agar tim pengembang dapat langsung mengeksekusi perbaikan.',
    },
    {
      number: 'II',
      title: 'Arsitektur Antarmuka Rapi',
      summary: 'Struktur komponen modular yang konsisten lintas desktop, tablet, dan ponsel.',
      detail:
        'Baik pada alur pengisian data otomatis halaman lembaga, studio lokal Kompresor Media · BY AMDZ, maupun aplikasi mobile SOMASII, setiap antarmuka dibangun agar mudah dirawat, cepat dimuat, dan nyaman dibaca.',
    },
    {
      number: 'III',
      title: 'Transparansi Ruang Lingkup',
      summary: 'Setiap karya, peran, dan kredensial disajikan sesuai fakta aktual.',
      detail:
        'Atribusi peran ditulis apa adanya: kepatuhan NDA pada ASIS Builder, status Academic Final Project pada SOMASII, sertifikasi CCNA Cisco (Jul 2026), publikasi JPMBA Vol. 3 No. 11 (2026), serta peran organisasi di HMPSTI dan TECH4FEST.',
    },
  ] satisfies PhilosophyPillar[],
  marqueeTerms: [
    "AFLAN MU'AFA DZULFIQAR",
    'WEB DEVELOPER',
    'SOFTWARE QA',
    'S1 TEKNOLOGI INFORMASI · TI24A',
    'PURWOKERTO · INDONESIA',
    'AMDZ',
  ],
} as const;

export const navigationRoutes: NavRoute[] = [
  {
    index: '01',
    label: 'Home',
    shortLabel: 'HOME',
    path: '/',
    subtitle: 'Editorial Cover, AMDZ & Works',
  },
  {
    index: '02',
    label: 'About',
    shortLabel: 'ABOUT',
    path: '/about',
    subtitle: 'Personal Dossier, Internship & HMPSTI',
  },
  {
    index: '03',
    label: 'Journey',
    shortLabel: 'JOURNEY',
    path: '/journey',
    subtitle: 'Puskomedia, HMPSTI, GT Computer & Amikom',
  },
  {
    index: '04',
    label: 'Skills',
    shortLabel: 'SKILLS',
    path: '/skills',
    subtitle: 'Web, Mobile, QA, Network & Tools',
  },
  {
    index: '05',
    label: 'Projects',
    shortLabel: 'PROJECTS',
    path: '/projects',
    subtitle: 'Kompresor Media, SatuRuang, SOMASII & ASIS',
  },
  {
    index: '06',
    label: 'Lab',
    shortLabel: 'LAB',
    path: '/lab',
    subtitle: 'Interactive UI & Motion Workbench',
  },
  {
    index: '07',
    label: 'Games',
    shortLabel: 'GAMES',
    path: '/games',
    subtitle: 'Chess, Corridor & Rally · Online 1v1',
  },
  {
    index: '08',
    label: 'Honors',
    shortLabel: 'HONORS',
    path: '/achievements',
    subtitle: 'CCNA (2026) & JPMBA Vol. 3 No. 11',
  },
  {
    index: '09',
    label: 'Contact',
    shortLabel: 'CONTACT',
    path: '/contact',
    subtitle: 'Direct Inbox & Collaboration',
  },
];
