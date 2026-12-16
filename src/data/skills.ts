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
 * Pemetaan kapabilitas teknis berbasis hierarki tipografi editorial.
 */
export const skillDomains: SkillDomain[] = [
  {
    id: 'web-development',
    index: '01',
    title: 'Web Development',
    subtitle: 'Antarmuka frontend, sistem styling & fondasi web server-side',
    description:
      'Membangun aplikasi web yang responsif dan terstruktur menggunakan ekosistem JavaScript modern, sekaligus memahami alur pengembangan server-side berbasis PHP dan Laravel.',
    items: [
      {
        name: 'HTML & CSS',
        tier: 'Hands-on Experience',
        context: 'Struktur markup semantik, CSS Grid, Flexbox, serta komposisi editorial presisi.',
        proofProjects: [
          { slug: 'kompresor-media', label: 'Kompresor Media' },
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
      {
        name: 'JavaScript',
        tier: 'Hands-on Experience',
        context: 'Logika antarmuka interaktif, manajemen state, serta pemrosesan media sisi klien pada Kompresor Media · BY AMDZ.',
        proofProjects: [
          { slug: 'kompresor-media', label: 'Kompresor Media' },
        ],
      },
      {
        name: 'React.js',
        tier: 'Hands-on Experience',
        context: 'Pengembangan Component-Based Architecture, hooks, dan routing multi-halaman pada AFLAN DOSSIER.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
          { slug: 'satu-ruang-creative', label: 'SatuRuangCreative' },
        ],
      },
      {
        name: 'Tailwind CSS',
        tier: 'Hands-on Experience',
        context: 'Sistem design token yang konsisten, tipografi responsif, dan efisiensi styling.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'TypeScript',
        tier: 'Working Knowledge',
        context: 'Penulisan struktur data bertipe aman untuk menjaga maintainability proyek web.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
      {
        name: 'PHP',
        tier: 'Working Knowledge',
        context: 'Membaca, mengevaluasi, dan membangun alur aplikasi web server-rendered.',
        proofProjects: [
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'Laravel',
        tier: 'Working Knowledge',
        context: 'Memahami pola MVC, Blade template, serta mengevaluasi generator berbasis Laravel seperti ASIS Builder.',
        proofProjects: [
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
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
    title: 'Mobile Development',
    subtitle: 'Antarmuka lintas platform & aplikasi mobile terintegrasi cloud',
    description:
      'Mengembangkan aplikasi mobile lintas platform menggunakan Flutter, Dart, dan layanan Firebase, diterapkan langsung pada aplikasi kampus SOMASII.',
    items: [
      {
        name: 'Flutter',
        tier: 'Working Knowledge',
        context: 'Penyusunan widget tree yang modular dan tata letak mobile lintas platform.',
        proofProjects: [
          { slug: 'somasii-lost-and-found', label: 'SOMASII' },
        ],
      },
      {
        name: 'Dart',
        tier: 'Working Knowledge',
        context: 'Pengelolaan model data, logika layar, dan alur state pada aplikasi Flutter.',
        proofProjects: [
          { slug: 'somasii-lost-and-found', label: 'SOMASII' },
        ],
      },
      {
        name: 'Firebase Auth',
        tier: 'Working Knowledge',
        context: 'Implementasi autentikasi pengguna dan manajemen sesi pada aplikasi mobile.',
        proofProjects: [
          { slug: 'somasii-lost-and-found', label: 'SOMASII' },
        ],
      },
      {
        name: 'Cloud Firestore',
        tier: 'Working Knowledge',
        context: 'Struktur koleksi NoSQL dan real-time CRUD pelaporan pada aplikasi SOMASII.',
        proofProjects: [
          { slug: 'somasii-lost-and-found', label: 'SOMASII' },
        ],
      },
      {
        name: 'Firebase Storage',
        tier: 'Working Knowledge',
        context: 'Penyimpanan aset media foto barang pada alur pelaporan Lost & Found.',
        proofProjects: [
          { slug: 'somasii-lost-and-found', label: 'SOMASII' },
        ],
      },
    ],
  },
  {
    id: 'ui-ux-design',
    index: '03',
    title: 'UI/UX',
    subtitle: 'Hierarki editorial, desain responsif & sistem antarmuka modular',
    description:
      'Merancang antarmuka dengan hierarki tipografi yang tegas, rasio kontras terukur, dan keterbacaan konsisten di desktop, tablet, maupun smartphone.',
    items: [
      {
        name: 'UI Design',
        tier: 'Hands-on Experience',
        context: 'Kontras warna terukur, pairing tipografi editorial, dan komposisi halaman SatuRuangCreative & AFLAN DOSSIER.',
        proofProjects: [
          { slug: 'satu-ruang-creative', label: 'SatuRuangCreative' },
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
      {
        name: 'Responsive Web Design',
        tier: 'Hands-on Experience',
        context: 'Adaptasi layout, skala huruf, dan interaksi touch-friendly lintas 3 breakpoint utama.',
        proofProjects: [
          { slug: 'kompresor-media', label: 'Kompresor Media' },
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
      {
        name: 'Component-Based Interface',
        tier: 'Hands-on Experience',
        context: 'Memecah tampilan kompleks menjadi komponen reusable yang rapi dan konsisten.',
        proofProjects: [
          { slug: 'kompresor-media', label: 'Kompresor Media' },
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
      {
        name: 'Interaction Design',
        tier: 'Working Knowledge',
        context: 'Merancang mikro-interaksi taktil dan transisi berbasis kurva easing deterministik.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
    ],
  },
  {
    id: 'software-testing-qa',
    index: '04',
    title: 'Software Testing & QA',
    subtitle: 'Evaluasi terstruktur, analisis workflow & dokumentasi kualitas',
    description:
      'Dipraktikkan langsung saat magang di PT Puskomedia Indonesia Kreatif dan evaluasi ASIS Builder, mengubah temuan pengujian menjadi rekomendasi perbaikan nyata.',
    items: [
      {
        name: 'Functional Testing',
        tier: 'Hands-on Experience',
        context: 'Memverifikasi alur fitur, skenario input pengguna, dan konsistensi output sistem.',
        proofProjects: [
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'Bug Identification',
        tier: 'Hands-on Experience',
        context: 'Menemukan anomali, mereproduksi defect secara presisi, dan mencatat bottleneck.',
        proofProjects: [
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'Debugging',
        tier: 'Hands-on Experience',
        context: 'Menelusuri akar masalah pada interaksi frontend, layout, maupun state aplikasi.',
        proofProjects: [
          { slug: 'kompresor-media', label: 'Kompresor Media' },
        ],
      },
      {
        name: 'Requirement Analysis',
        tier: 'Hands-on Experience',
        context: 'Memetakan kesesuaian sistem terhadap kebutuhan pengguna serta mengusulkan penyempurnaan.',
        proofProjects: [
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
      {
        name: 'Documentation',
        tier: 'Hands-on Experience',
        context: 'Menyusun catatan pengujian QA, langkah reproduksi bug, dan rekomendasi perbaikan yang sistematis.',
        proofProjects: [
          { slug: 'asis-builder-page-generator', label: 'ASIS Builder (NDA)' },
        ],
      },
    ],
  },
  {
    id: 'ai-agent-orchestration',
    index: '05',
    title: 'AI-Assisted Engineering & Agent Orchestration',
    subtitle: 'Pemanfaatan ekosistem AI untuk riset arsitektur, QA, dan validasi rilis',
    description:
      'Memakai ekosistem AI dalam alur kerja harian untuk merumuskan spesifikasi teknis, mengawal konsistensi UI/UX, serta membantu verifikasi kualitas kode secara terstruktur.',
    items: [
      {
        name: 'Gemini & ChatGPT',
        tier: 'Hands-on Experience',
        context: 'Eksplorasi arsitektur perangkat lunak, penyusunan spesifikasi teknis, dan validasi keputusan desain sistem.',
      },
      {
        name: 'Muse.ai',
        tier: 'Hands-on Experience',
        context: 'Pemeriksaan kelengkapan fitur, keandalan alur antarmuka, dan ketelitian uji fungsi produk.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
      {
        name: 'Antigravity',
        tier: 'Hands-on Experience',
        context: 'Pengembangan fitur React/TypeScript, perapihan struktur modul, dan verifikasi build produksi berbantuan agen AI.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
      {
        name: 'Lunyzz',
        tier: 'Hands-on Experience',
        context: 'Peninjauan detail UI/UX lintas ukuran layar, pencegahan regresi responsif, dan pengecekan aksesibilitas.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
      {
        name: 'Production Prompt Engineering',
        tier: 'Hands-on Experience',
        context: 'Penyusunan instruksi teknis terstruktur dengan batasan SOP yang ketat demi menjaga integritas data asli.',
        proofProjects: [
          { slug: 'aflan-digital-identity', label: 'AFLAN DOSSIER' },
        ],
      },
    ],
  },
];
