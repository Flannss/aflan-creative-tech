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
 * Catatan keahlian teknis berbasis proyek, magang, dan kuliah yang benar-benar dikerjakan.
 */
export const skillDomains: SkillDomain[] = [
  {
    id: 'web-development',
    index: '01',
    title: 'Programming & Web Development',
    subtitle: 'Tampilan web, bahasa inti & aplikasi server-side',
    description:
      'Bidang yang paling sering saya pegang sehari-hari: menyusun halaman web yang nyaman dibuka di HP maupun laptop dengan React, TypeScript, dan Tailwind CSS, plus pemahaman Laravel, Python, dan Java dari kuliah serta magang.',
    items: [
      {
        name: 'HTML & CSS',
        tier: 'Hands-on Experience',
        context:
          'Dipakai untuk menjaga struktur halaman tetap rapi, semantik, dan tidak berantakan saat layar diperkecil.',
        proofProjects: [
          { slug: 'kompresor-media', label: 'Kompresor Media' },
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
      {
        name: 'JavaScript',
        tier: 'Hands-on Experience',
        context:
          'Saya pakai untuk logika interaksi halaman sampai pemrosesan foto dan video lokal browser di Kompresor Media · BY AMDZ.',
        proofProjects: [
          { slug: 'kompresor-media', label: 'Kompresor Media' },
        ],
      },
      {
        name: 'React.js',
        tier: 'Hands-on Experience',
        context:
          'Alat utama saya untuk memecah tampilan jadi komponen kecil yang gampang dirawat ulang di situs multi-halaman.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
          { slug: 'satu-ruang-creative', label: 'SatuRuang Creative' },
        ],
      },
      {
        name: 'Tailwind CSS',
        tier: 'Hands-on Experience',
        context:
          'Membantu saya menjaga jarak, warna, dan ukuran huruf tetap seragam lintas layar, termasuk waktu memeriksa komponen ASIS Builder.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'TypeScript',
        tier: 'Working Knowledge',
        context:
          'Saya pakai supaya struktur data dan props komponen ketahuan salahnya sejak awal sebelum sampai ke browser.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
      {
        name: 'PHP & Laravel',
        tier: 'Working Knowledge',
        context:
          'Dipakai saat magang di PT Puskomedia untuk alur penerapan templat dan pengisian data otomatis lembaga di ASIS Builder.',
        proofProjects: [
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'Python',
        tier: 'Working Knowledge',
        context:
          'Dipakai untuk skrip sederhana, latihan logika, dan materi pelatihan dasar Python untuk siswa SMP (terbit di JPMBA 2026).',
      },
      {
        name: 'Java',
        tier: 'Working Knowledge',
        context:
          'Fondasi pemrograman berorientasi objek dan struktur data yang saya pelajari di perkuliahan S1 Teknologi Informasi.',
      },
      {
        name: 'Next.js',
        tier: 'Currently Learning',
        context:
          'Sedang saya pelajari perlahan, terutama cara kerja App Router dan server components untuk proyek React skala lebih besar.',
      },
    ],
  },
  {
    id: 'mobile-development',
    index: '02',
    title: 'Mobile & Database',
    subtitle: 'Aplikasi mobile Flutter, basis data MySQL & Firebase',
    description:
      'Dipakai langsung saat membangun aplikasi Lost & Found kampus SOMASII dengan Flutter, Dart, dan layanan Firebase, serta praktik perancangan tabel relasional di MySQL.',
    items: [
      {
        name: 'Flutter',
        tier: 'Working Knowledge',
        context:
          'Saya pakai untuk menyusun layar dan alur pelaporan barang yang ringkas di aplikasi mobile kampus SOMASII.',
        proofProjects: [
          { slug: 'somasii-lost-and-found', label: 'SOMASII' },
        ],
      },
      {
        name: 'Dart',
        tier: 'Working Knowledge',
        context:
          'Dipakai untuk merapikan model data, navigasi layar, dan pengelolaan state aplikasi SOMASII.',
        proofProjects: [
          { slug: 'somasii-lost-and-found', label: 'SOMASII' },
        ],
      },
      {
        name: 'MySQL',
        tier: 'Working Knowledge',
        context:
          'Saya pakai untuk merancang relasi tabel dan menulis query data terstruktur pada tugas kuliah maupun latihan backend.',
      },
      {
        name: 'Firebase Auth & Cloud Firestore',
        tier: 'Working Knowledge',
        context:
          'Menangani login akun dan pencatatan laporan barang secara real-time supaya pembaruan di SOMASII langsung terbaca.',
        proofProjects: [
          { slug: 'somasii-lost-and-found', label: 'SOMASII' },
        ],
      },
      {
        name: 'Firebase Storage',
        tier: 'Working Knowledge',
        context:
          'Dipakai untuk menyimpan foto barang temuan dan barang hilang agar admin mudah memverifikasi klaim pemilik.',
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
    subtitle: 'Audit komponen, analisis alur & catatan bug bergambar',
    description:
      'Kebiasaan yang paling banyak membentuk ketelitian saya. Berangkat dari magang di PT Puskomedia Indonesia Kreatif saat mengaudit 1.950 komponen ASIS Builder (769 lolos standar, 1.181 dicatat dengan bukti visual).',
    items: [
      {
        name: 'Software Evaluation & Functional Testing',
        tier: 'Hands-on Experience',
        context:
          'Memeriksa 1.950 komponen ASIS Builder satu per satu untuk memastikan fungsi templat berjalan sesuai harapan di semua layar.',
        proofProjects: [
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'Evidence-Based QA Documentation',
        tier: 'Hands-on Experience',
        context:
          'Menulis 1.181 catatan perbaikan lengkap dengan tangkapan layar, langkah ulang bug, dan saran perbaikan agar mudah ditindaklanjuti developer.',
        proofProjects: [
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'System Requirement Analysis',
        tier: 'Hands-on Experience',
        context:
          'Menerjemahkan kebutuhan website sekolah dan yayasan menjadi alur templat serta pengisian data otomatis yang tidak membingungkan operator.',
        proofProjects: [
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'Debugging & Cross-Device QA',
        tier: 'Hands-on Experience',
        context:
          'Mencari detail yang sering terlewat seperti teks kepotong, tombol susah diklik, atau layout geser di desktop, tablet, dan ponsel.',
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
    subtitle: 'Keterbacaan, struktur komponen & gerak yang tenang',
    description:
      'Buat saya, tampilan yang baik itu bukan yang paling ramai, melainkan yang jelas dibaca, enak dinavigasi, dan tetap terasa utuh dari layar lebar sampai layar HP.',
    items: [
      {
        name: 'Responsive UI/UX Design',
        tier: 'Hands-on Experience',
        context:
          'Menata hierarki teks, kontras warna, dan alur pengguna di SatuRuang Creative, Kompresor Media, serta situs ini.',
        proofProjects: [
          { slug: 'satu-ruang-creative', label: 'SatuRuang Creative' },
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
      {
        name: 'Component-Based Interface',
        tier: 'Hands-on Experience',
        context:
          'Merancang blok antarmuka yang seragam dan mudah dipakai ulang agar tampilan antarmuka tidak terasa tambal-sulam.',
        proofProjects: [
          { slug: 'kompresor-media', label: 'Kompresor Media' },
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'Interaction & Motion Design',
        tier: 'Working Knowledge',
        context:
          'Menambahkan transisi GPU ringan sebagai umpan balik interaksi yang halus sambil tetap menghormati pengaturan reduced-motion.',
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
    subtitle: 'Dasar jaringan CCNA, keamanan data & alat kerja harian',
    description:
      'Bekal infrastruktur dan alat kerja sehari-hari: mulai dari sertifikasi jaringan CCNA Cisco, materi keamanan informasi di kuliah, hingga perangkat dokumentasi untuk tim dan organisasi.',
    items: [
      {
        name: 'Jaringan Komputer (CCNA Cisco)',
        tier: 'Hands-on Experience',
        context:
          'Sertifikasi CCNA: Introduction to Networks (Cisco Networking Academy, Juli 2026) yang menguatkan pemahaman TCP/IP, IPv4/IPv6, dan konfigurasi dasar.',
      },
      {
        name: 'Cybersecurity & Kriptografi',
        tier: 'Working Knowledge',
        context:
          'Mempelajari dasar perlindungan integritas data, prinsip enkripsi, dan keamanan sistem informasi selama kuliah S1 Teknologi Informasi.',
      },
      {
        name: 'Visual Studio Code & Git / GitHub',
        tier: 'Hands-on Experience',
        context:
          'Alat kerja harian untuk menulis kode, merapikan riwayat commit, mengelola cabang, dan merilis proyek web.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
          { slug: 'kompresor-media', label: 'Kompresor Media' },
        ],
      },
      {
        name: 'Framer & Microsoft Office',
        tier: 'Hands-on Experience',
        context:
          'Dipakai untuk merilis showcase SatuRuang Creative di Framer serta menyusun laporan audit QA dan dokumen organisasi HMPSTI.',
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
    subtitle: 'Vibe Coding terarah, spesifikasi fitur & pengecekan hasil',
    description:
      'Sebagai mahasiswa yang terus belajar lewat proyek nyata, saya memakai AI sebagai teman diskusi teknis—bukan untuk terima jadi, melainkan untuk mempercepat prototipe sambil tetap mengaudit kode dan tampilannya secara manual.',
    items: [
      {
        name: 'Vibe Coding & AI Collaboration',
        tier: 'Hands-on Experience',
        context:
          'Memecah fitur menjadi langkah kecil dan beriterasi cepat membangun antarmuka web sambil menjaga struktur kodenya tetap terkontrol.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
          { slug: 'kompresor-media', label: 'Kompresor Media' },
        ],
      },
      {
        name: 'System Specification & Structured Prompting',
        tier: 'Hands-on Experience',
        context:
          'Menulis batasan ruang lingkup, fakta data, dan aturan desain yang jelas supaya keluaran kolaborasi AI tetap rapi dan mudah diuji.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
      {
        name: 'AI-Assisted Code & QA Verification',
        tier: 'Working Knowledge',
        context:
          'Memakai tinjauan berbantuan AI sebagai pemeriksaan awal sebelum saya uji ulang manual bersama TypeScript, ESLint, dan cek layar langsung.',
      },
    ],
  },
];
