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
  studyPeriod: '2024–Sekarang · Semester 5',
  vocationalSchool: 'SMK Wiworotomo Purwokerto',
  internship: {
    role: 'Programmer Intern',
    company: 'PT Puskomedia Indonesia Kreatif',
    program: 'Magang Kampus Berdampak · Purwokerto',
    period: 'Magang Kampus Berdampak · Purwokerto',
    isActive: true,
    focus:
      'Ikut mengembangkan ASIS Builder agar sekolah dan yayasan punya website rapi tanpa menulis kode. Fokus pada alur templat, pengisian otomatis data lembaga, dan audit 1.950 komponen QA (769 lolos standar, 1.181 catatan perbaikan bergambar).',
  },
  vocationalInternship: {
    role: 'Technical Support & Hardware Specialist',
    company: 'GT Computer Purwokerto',
    school: 'SMK Wiworotomo Purwokerto',
    period: 'PKL SMK · 3 Bulan (Kelas XI)',
    focus:
      'Menangani cek kerusakan hardware/software PC & laptop, pencatatan suku cadang, serta konsultasi spesifikasi unit pelanggan.',
  },
  organizations: [
    {
      id: 'org-hmpsti',
      role: 'Kepala Bidang Kaderisasi',
      organization: 'Himpunan Mahasiswa Program Studi Teknologi Informasi (HMPSTI)',
      period: 'Periode 2026/2027',
      summary:
        'Dipercaya mengoordinasi Bidang Kaderisasi HMPSTI bersama 3 staff dan 4 anggota aktif. Peran saya lebih banyak di balik layar—membantu menyusun struktur tim, merapikan konsep dasar kegiatan, mengawasi persiapan, dan turun membantu seperlunya agar rekan-rekan panitia bisa menjalankan acara dengan tenang.',
      highlights: [
        'Bonding & Upgrading HMPSTI 2026 (12 April 2026 · Vila Gudel Baturraden): ikut menyiapkan alur dasar, briefing lokasi, dan mendampingi persiapan panitia untuk penguatan kekompakan pengurus',
        'Forum Evaluasi Kinerja HMPSTI (Periode 2026/2027): ikut menyusun tata tertib diskusi objektif tanpa menyerang pribadi agar evaluasi tiap bidang berjalan kondusif',
        'Malam Keakraban TI 2026 "ITERATION" (17–18 Oktober 2026 · Villa Symphony Baturraden): Penanggung Jawab Acara di balik layar sementara eksekusi lapangan dipimpin Ketua Pelaksana (Daffa Maulana) bersama seluruh divisi',
      ],
    },
    {
      id: 'org-tech4fest',
      role: 'Panitia & Tim Visual',
      organization: 'TECH4FEST 2026 — "TECH IN MOTION"',
      period: 'Kepanitiaan Kampus · 2026',
      summary:
        'Mendukung persiapan operasional serta identitas visual acara (main banner & aset publikasi digital) bersama mahasiswa TI Angkatan 24 & 25.',
      highlights: [
        'Terlibat dalam penyusunan materi visual acara bersama tim Satu Ruang Creative dan koordinasi kelancaran kegiatan lintas divisi',
      ],
    },
  ] satisfies OrganizationRecord[],
  portraitPath: '/images/aflan.jpeg',
  personalPhilosophy:
    'Sebuah kemewahan itu berasal dari ilmu pengetahuan yang selalu terbuka dan diperbarui oleh alur yang selalu bergerak maju.',
  headlineDescriptor:
    'Mahasiswa S1 Teknologi Informasi Semester 5 (TI24A) di Universitas Amikom Purwokerto. Sehari-hari fokus bikin tampilan web yang rapi, uji kualitas aplikasi di ASIS Builder (PT Puskomedia), dan mendampingi Kaderisasi HMPSTI.',
  shortBio:
    'Mahasiswa S1 Teknologi Informasi (TI24A, Semester 5) Universitas Amikom Purwokerto yang terbiasa membangun web, aplikasi Flutter, dan pengujian Software QA. Pernah mengaudit 1.950 komponen ASIS Builder di PT Puskomedia, menjadi Developer di Satu Ruang Creative, dan mengoordinasi Bidang Kaderisasi HMPSTI.',
  extendedStory: [
    "Halo, saya Aflan Mu'afa Dzulfiqar. Saat ini saya sedang menempuh pendidikan di Program Studi Teknologi Informasi, Universitas Amikom Purwokerto. Ketertarikan saya cukup dekat dengan dunia teknologi, khususnya pengembangan website, desain digital, dan proses membangun sesuatu dari ide hingga bisa digunakan.",
    'Saya suka memperhatikan cara kerja sebuah produk sampai ke detail kecilnya. Dari situ saya jadi tertarik ikut menguji, mencari kekurangan, dan merapikan hal-hal yang sering terlewat.',
    'Di luar perkuliahan, saya aktif mengembangkan beberapa proyek, terlibat dalam kegiatan organisasi, serta membangun ruang kreatif bersama tim melalui Satu Ruang Creative. Setiap pengalaman memberi sudut pandang baru tentang bagaimana sebuah ide bisa berkembang melalui proses, kolaborasi, dan pengetahuan.',
    'Bagi saya, selalu ada sesuatu yang bisa dipelajari dari setiap proses. Tidak harus selalu dimulai dengan sesuatu yang besar, selama ada kemauan untuk mencoba dan terus memperbaikinya.',
  ],
  traits: [
    'Tampilan Web & UI/UX',
    'Uji Kualitas Aplikasi (QA)',
    'Analisis Kebutuhan Sistem',
    'Aplikasi Mobile Flutter & Firebase',
    'Dasar Jaringan (CCNA Cisco)',
    'Kerja Tim & Kaderisasi HMPSTI',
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
        'Proyek NDA seperti ASIS Builder dijaga kerahasiaannya, proyek kampus SOMASII ditulis sesuai statusnya, dan kredensial CCNA (Juli 2026), publikasi JPMBA (2026), serta peran di HMPSTI dicantumkan tanpa dilebih-lebihkan.',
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
    subtitle: 'Perkenalan, karya pilihan & prinsip kerja AMDZ',
  },
  {
    index: '02',
    label: 'About',
    shortLabel: 'ABOUT',
    path: '/about',
    subtitle: 'Cerita singkat, prinsip belajar & biodata',
  },
  {
    index: '03',
    label: 'Journey',
    shortLabel: 'JOURNEY',
    path: '/journey',
    subtitle: 'Puskomedia, HMPSTI, Satu Ruang, GT Computer & Amikom',
  },
  {
    index: '04',
    label: 'Skills',
    shortLabel: 'SKILLS',
    path: '/skills',
    subtitle: 'Web, Mobile, Software QA, Jaringan & AI Workflow',
  },
  {
    index: '05',
    label: 'Projects',
    shortLabel: 'PROJECTS',
    path: '/projects',
    subtitle: 'ASIS Builder, Kompresor Media, Satu Ruang & SOMASII',
  },
  {
    index: '06',
    label: 'Lab',
    shortLabel: 'LAB',
    path: '/lab',
    subtitle: '5 exhibit interaktif navigasi, kursor, material & kanvas 120 FPS',
  },
  {
    index: '07',
    label: 'Games',
    shortLabel: 'GAMES',
    path: '/games',
    subtitle: 'Chess, Chronos Drift, Rally, Lumina Prism & Tempo Pulse',
  },
  {
    index: '08',
    label: 'Honors',
    shortLabel: 'HONORS',
    path: '/achievements',
    subtitle: 'Sertifikasi CCNA, Magang Puskomedia, HMPSTI & Jurnal JPMBA',
  },
  {
    index: '09',
    label: 'Contact',
    shortLabel: 'CONTACT',
    path: '/contact',
    subtitle: 'Kirim pesan langsung & kanal resmi',
  },
];
