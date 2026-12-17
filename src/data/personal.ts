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
    'Mahasiswa S1 Teknologi Informasi Semester 5 (TI24A) di Universitas Amikom Purwokerto. Sehari-hari fokus ngoding web frontend, nguji Software QA di ASIS Builder (PT Puskomedia), dan mengurus Kaderisasi HMPSTI.',
  shortBio:
    'Mahasiswa S1 Teknologi Informasi (TI24A, Semester 5) Universitas Amikom Purwokerto yang suka membangun web frontend, aplikasi Flutter, dan menguji Software QA. Pernah menjalani Magang Kampus Berdampak di PT Puskomedia untuk ASIS Builder (audit 1.950 komponen) dan kini memimpin Bidang Kaderisasi di HMPSTI.',
  extendedStory: [
    'Awalnya saya banyak berkutat di perangkat keras—bongkar-pasang, cek kerusakan, dan bantu pengadaan PC/laptop selama PKL 3 bulan di GT Computer Purwokerto saat masih di SMK Wiworotomo. Dari situ kebiasaan merunut masalah pelan-pelan terbawa sampai sekarang kuliah S1 Teknologi Informasi (TI24A, Semester 5) di Universitas Amikom Purwokerto.',
    'Waktu ikut Magang Kampus Berdampak sebagai Programmer Intern di PT Puskomedia Indonesia Kreatif, saya banyak membantu pengembangan dan pengujian ASIS Builder—alat bantu bikin website sekolah dan yayasan tanpa ngoding. Saya ikut merancang alur penerapan templat, bikin pengisian data akun lembaga otomatis, lalu memeriksa 1.950 komponen satu per satu: 769 lolos standar, sementara 1.181 sisanya saya catat lengkap dengan tangkapan layar supaya tim dev gampang menindaklanjuti.',
    'Di luar kuliah dan magang, saya bangun Kompresor Media · BY AMDZ, ikut menggerakkan studio kecil SatuRuang Creative, dan ngerjain aplikasi mobile kampus SOMASII. Sisa waktunya saya bagi buat mengawal kaderisasi di HMPSTI (Bonding & Upgrading, Evaluasi Kinerja, Makrab TI), sempat ikut jadi panitia TECH4FEST, belajar jaringan lewat CCNA, mengajar dasar Python untuk siswa SMP (terbit di JPMBA), dan bereksperimen membangun proyek lebih cepat lewat alur AI-assisted coding.',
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
      title: 'Cek Pakai Bukti Nyata',
      summary: 'Bug ditulis jelas: langkah ulangnya, tangkapan layarnya, dan saran perbaikannya.',
      detail:
        'Waktu mengaudit 1.950 komponen ASIS Builder di PT Puskomedia, catatan yang rapi bikin kerja tim jauh lebih ringan—769 komponen dinyatakan aman, dan 1.181 temuan langsung punya konteks visual saat diperbaiki developer.',
    },
    {
      number: 'II',
      title: 'Antarmuka Rapi & Ringan',
      summary: 'Komponen dibuat simpel supaya enak dipakai di laptop, tablet, maupun HP.',
      detail:
        'Baik di pengisian otomatis halaman lembaga, studio lokal Kompresor Media · BY AMDZ, atau aplikasi Flutter SOMASII, saya usahakan layarnya responsif, teksnya lega dibaca, dan kodenya gampang dirawat ulang.',
    },
    {
      number: 'III',
      title: 'Jujur Soal Peran & Batasan',
      summary: 'Semua proyek, angka, dan sertifikat ditulis apa adanya sesuai fakta.',
      detail:
        'Proyek NDA seperti ASIS Builder dijaga kerahasiaannya, proyek kampus SOMASII ditulis sesuai statusnya, dan kredensial CCNA (Jul 2026), publikasi JPMBA (2026), serta peran di HMPSTI dicantumkan tanpa dilebih-lebihkan.',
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
    subtitle: 'Chess, Quadra & Rally · Online 1v1',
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
