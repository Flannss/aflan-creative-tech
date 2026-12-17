export type SkillTier =
  | 'Hands-on Experience'
  | 'Working Knowledge'
  | 'Currently Learning';

export interface SkillProofProject {
  slug: string;
  label: string;
}

export interface SkillItem {
  name: string;
  tier: SkillTier;
  context: string;
  proofProjects?: ReadonlyArray<SkillProofProject>;
}

export interface SkillDomain {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  items: SkillItem[];
}

export const skillTiers: Array<'All' | SkillTier> = [
  'All',
  'Hands-on Experience',
  'Working Knowledge',
  'Currently Learning',
];

/**
 * Pemetaan kompetensi teknis berbasis pengalaman akademik dan proyek nyata.
 */
export const skillDomains: SkillDomain[] = [
  {
    id: 'web-development',
    index: '01',
    title: 'Programming & Web Development',
    subtitle: 'Frontend modern, bahasa pemrograman inti & aplikasi web server-side',
    description:
      'Membangun antarmuka web responsif menggunakan HTML, CSS, JavaScript, TypeScript, React.js, dan Tailwind CSS, didukung pemahaman pengembangan PHP/Laravel serta bahasa pemrograman Java dan Python.',
    items: [
      {
        name: 'HTML & CSS',
        tier: 'Hands-on Experience',
        context: 'Markup semantik, CSS Grid, Flexbox, dan tata letak responsif lintas ukuran layar.',
        proofProjects: [
          { slug: 'kompresor-media', label: 'Kompresor Media' },
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
      {
        name: 'JavaScript',
        tier: 'Hands-on Experience',
        context: 'Interaksi antarmuka, manajemen state, dan pemrosesan media lokal browser pada Kompresor Media · BY AMDZ.',
        proofProjects: [
          { slug: 'kompresor-media', label: 'Kompresor Media' },
        ],
      },
      {
        name: 'React.js',
        tier: 'Hands-on Experience',
        context: 'Arsitektur komponen modular, custom hooks, dan routing multi-halaman pada AFLAN DOSSIER.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
          { slug: 'satu-ruang-creative', label: 'SatuRuangCreative' },
        ],
      },
      {
        name: 'Tailwind CSS',
        tier: 'Hands-on Experience',
        context: 'Design token terstruktur, tipografi editorial, dan evaluasi komponen templat pada ASIS Builder.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'TypeScript',
        tier: 'Working Knowledge',
        context: 'Struktur data bertipe aman untuk menjaga keandalan kode frontend dan engine interaktif.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
      {
        name: 'PHP & Laravel',
        tier: 'Working Knowledge',
        context: 'Pola MVC, Blade template, serta perancangan alur penerapan templat dan pengisian data otomatis pada ASIS Builder.',
        proofProjects: [
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'Python',
        tier: 'Working Knowledge',
        context: 'Pemrograman dasar, otomasi skrip, serta pengajaran dasar Python pada pengabdian masyarakat (publikasi JPMBA 2026).',
      },
      {
        name: 'Java',
        tier: 'Working Knowledge',
        context: 'Pemrograman berorientasi objek (OOP) dan struktur data pada perkuliahan S1 Teknologi Informasi.',
      },
      {
        name: 'Next.js',
        tier: 'Currently Learning',
        context: 'Mendalami App Router, server components, dan arsitektur full-stack React modern.',
      },
    ],
  },
  {
    id: 'mobile-development',
    index: '02',
    title: 'Mobile & Database',
    subtitle: 'Aplikasi mobile lintas platform, basis data relasional & layanan cloud',
    description:
      'Mengembangkan aplikasi mobile Flutter & Dart terintegrasi Firebase (Authentication, Cloud Firestore, Storage) pada SOMASII serta mengelola basis data relasional MySQL.',
    items: [
      {
        name: 'Flutter',
        tier: 'Working Knowledge',
        context: 'Penyusunan widget tree modular dan antarmuka mobile lintas platform pada aplikasi kampus SOMASII.',
        proofProjects: [
          { slug: 'somasii-lost-and-found', label: 'SOMASII' },
        ],
      },
      {
        name: 'Dart',
        tier: 'Working Knowledge',
        context: 'Model data, alur layar, dan manajemen state aplikasi mobile Flutter.',
        proofProjects: [
          { slug: 'somasii-lost-and-found', label: 'SOMASII' },
        ],
      },
      {
        name: 'MySQL',
        tier: 'Working Knowledge',
        context: 'Perancangan skema relasional, query SQL, dan pengelolaan data terstruktur untuk aplikasi web.',
      },
      {
        name: 'Firebase Auth & Cloud Firestore',
        tier: 'Working Knowledge',
        context: 'Autentikasi pengguna serta real-time CRUD pelaporan barang pada aplikasi Lost & Found SOMASII.',
        proofProjects: [
          { slug: 'somasii-lost-and-found', label: 'SOMASII' },
        ],
      },
      {
        name: 'Firebase Storage',
        tier: 'Working Knowledge',
        context: 'Penyimpanan dokumentasi foto barang pada alur pelaporan dan verifikasi klaim SOMASII.',
        proofProjects: [
          { slug: 'somasii-lost-and-found', label: 'SOMASII' },
        ],
      },
    ],
  },
  {
    id: 'software-testing-qa',
    index: '03',
    title: 'Software Testing & QA Engineering',
    subtitle: 'Evaluasi komponen berskala besar, analisis sistem & dokumentasi bukti visual',
    description:
      'Diterapkan langsung pada program Magang Kampus Berdampak di PT Puskomedia Indonesia Kreatif melalui audit sistematis 1.950 komponen ASIS Builder (769 terverifikasi standar, 1.181 catatan perbaikan beserta bukti visual).',
    items: [
      {
        name: 'Software Evaluation & Functional Testing',
        tier: 'Hands-on Experience',
        context: 'Audit fungsional 1.950 komponen ASIS Builder, pengujian alur penerapan templat, dan validasi responsivitas lintas perangkat.',
        proofProjects: [
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'Evidence-Based QA Documentation',
        tier: 'Hands-on Experience',
        context: 'Mendokumentasikan 1.181 catatan perbaikan lengkap dengan bukti visual, langkah reproduksi, dan rekomendasi tindak lanjut untuk tim pengembang.',
        proofProjects: [
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'System Requirement Analysis',
        tier: 'Hands-on Experience',
        context: 'Memetakan kebutuhan website sekolah/yayasan ke spesifikasi modul templat dan pengisian data otomatis akun lembaga.',
        proofProjects: [
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'Debugging & Cross-Device QA',
        tier: 'Hands-on Experience',
        context: 'Menelusuri cacat layout, state, dan performa di layar desktop, tablet, maupun ponsel.',
        proofProjects: [
          { slug: 'kompresor-media', label: 'Kompresor Media' },
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
    ],
  },
  {
    id: 'ui-ux-design',
    index: '04',
    title: 'Responsive UI/UX',
    subtitle: 'Hierarki tipografi, desain responsif & sistem antarmuka berbasis komponen',
    description:
      'Merancang antarmuka yang jelas, kontras terbaca, dan adaptif di desktop, tablet, maupun ponsel dengan sistem komponen yang konsisten.',
    items: [
      {
        name: 'Responsive UI/UX Design',
        tier: 'Hands-on Experience',
        context: 'Adaptasi tata letak, hierarki tipografi, dan alur pengguna pada SatuRuangCreative, Kompresor Media, dan AFLAN DOSSIER.',
        proofProjects: [
          { slug: 'satu-ruang-creative', label: 'SatuRuangCreative' },
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
      {
        name: 'Component-Based Interface',
        tier: 'Hands-on Experience',
        context: 'Menyusun antarmuka modular dan templat halaman yang mudah dipakai ulang serta konsisten secara visual.',
        proofProjects: [
          { slug: 'kompresor-media', label: 'Kompresor Media' },
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'Interaction & Motion Design',
        tier: 'Working Knowledge',
        context: 'Transisi antarmuka berbasis GPU dan umpan balik interaksi yang tenang serta menghormati preferensi aksesibilitas.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
    ],
  },
  {
    id: 'network-security-tools',
    index: '05',
    title: 'Network, Security & Engineering Tools',
    subtitle: 'Fondasi jaringan CCNA, keamanan informasi & perangkat kerja harian',
    description:
      'Fondasi jaringan komputer tersertifikasi CCNA Cisco, pemahaman dasar cybersecurity dan kriptografi dari perkuliahan S1 TI, serta alat bantu pengembangan perangkat lunak harian.',
    items: [
      {
        name: 'Jaringan Komputer (CCNA Cisco)',
        tier: 'Hands-on Experience',
        context: 'Tersertifikasi CCNA: Introduction to Networks (Cisco Networking Academy, Jul 2026) — TCP/IP, IPv4/IPv6, dan konfigurasi perangkat dasar.',
      },
      {
        name: 'Cybersecurity & Kriptografi',
        tier: 'Working Knowledge',
        context: 'Pemahaman prinsip keamanan sistem informasi, enkripsi dasar, dan perlindungan integritas data pada studi S1 Teknologi Informasi.',
      },
      {
        name: 'Visual Studio Code & Git / GitHub',
        tier: 'Hands-on Experience',
        context: 'Lingkungan pengembangan harian, kontrol versi terstruktur, manajemen cabang, dan publikasi proyek web.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
          { slug: 'kompresor-media', label: 'Kompresor Media' },
        ],
      },
      {
        name: 'Framer & Microsoft Office',
        tier: 'Hands-on Experience',
        context: 'Publikasi situs studio SatuRuang Creative di Framer serta dokumentasi laporan QA, evaluasi komponen, dan administrasi organisasi HMPSTI.',
        proofProjects: [
          { slug: 'satu-ruang-creative', label: 'SatuRuang Creative' },
        ],
      },
    ],
  },
  {
    id: 'ai-augmented-dev',
    index: '06',
    title: 'AI-Augmented Development',
    subtitle: 'Vibe Coding, spesifikasi terstruktur & kolaborasi pengembangan dengan AI',
    description:
      'Sebagai mahasiswa TI yang terus belajar dan bereksperimen melalui proyek nyata, saya memadukan pemahaman teknis dengan kolaborasi AI secara disiplin untuk mempercepat prototipe, memecah alur fitur, dan mengaudit kualitas hasil akhir.',
    items: [
      {
        name: 'Vibe Coding & AI Collaboration',
        tier: 'Hands-on Experience',
        context: 'Membangun, mengiterasi, dan menyempurnakan antarmuka web end-to-end dengan memecah arsitektur fitur serta mengawal konsistensi kode secara langsung.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
          { slug: 'kompresor-media', label: 'Kompresor Media' },
        ],
      },
      {
        name: 'System Specification & Structured Prompting',
        tier: 'Hands-on Experience',
        context: 'Merumuskan spesifikasi teknis, batasan kualitas, dan instruksi terstruktur agar keluaran kolaborasi AI tetap faktual, rapi, dan mudah diuji.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
      {
        name: 'AI-Assisted Code & QA Verification',
        tier: 'Working Knowledge',
        context: 'Menggunakan peninjauan berbantuan AI sebagai lapis tambahan bersama pengujian manual lintas perangkat dan pemeriksaan TypeScript/ESLint.',
      },
    ],
  },
];
