export type ProjectCategory =
  | 'QA & Evaluation'
  | 'Mobile Application'
  | 'Web Development';

export type VerificationState =
  | 'Verified Experience · NDA'
  | 'Academic Final Project'
  | 'Live Studio Initiative'
  | 'Verified Live Work';

export interface BlueprintStage {
  step: string;
  stage: string;
  detail: string;
}

export interface ProjectEntry {
  slug: string;
  index: string;
  title: string;
  subtitle: string;
  platform: string;
  category: ProjectCategory;
  yearLabel: string;
  verificationState: VerificationState;
  verificationNotice?: string;
  role: string;
  contributionScope: string;
  notableWork?: string;
  summary: string;
  overview: string[];
  stack: string[];
  architectureFocus?: ReadonlyArray<{ label: string; detail: string }>;
  blueprintStages?: ReadonlyArray<BlueprintStage>;
  outcomes: string[];
  previewImage?: string;
  previewImageFit?: 'cover' | 'contain';
  previewObjectPosition?: string;
  previewBg?: string;
  previewCaption: string;
  typographicDisplay?: {
    eyebrow: string;
    primaryWord: string;
    secondaryWord: string;
    footerNote: string;
  };
  featuredOnHome: boolean;
  liveRoute?: string;
  liveUrl?: string;
  liveUrlLabel?: string;
}

export const projectCategories: Array<'All' | ProjectCategory> = [
  'All',
  'Web Development',
  'Mobile Application',
  'QA & Evaluation',
];

export const projectsData: ProjectEntry[] = [
  {
    slug: 'kompresor-media',
    index: '01',
    title: 'Kompresor Media · BY AMDZ',
    subtitle:
      'Studio kompresi dan peningkatan kualitas foto 2K hingga 8K serta video 1080p HD berbasis browser lokal',
    platform: 'Web Application · Media Engineering',
    category: 'Web Development',
    yearLabel: 'Live Production',
    verificationState: 'Verified Live Work',
    role: 'Creator & Frontend Engineer',
    contributionScope:
      'Merancang antarmuka dual mode foto dan video, membangun alur kompresi serta peningkatan kualitas 100% lokal di browser dengan akselerasi perangkat keras, dan menghadirkan pratinjau Before/After interaktif tanpa unggahan server.',
    notableWork:
      'Mode RealPhoto 2K hingga 8K dengan 9 alat perbaikan piksel dan 12 filter warna, serta studio Video 1080p HD BT.709 / Vlog HD 8,5 Mbps untuk berkas 4K 60fps berdurasi 30+ menit langsung di perangkat.',
    summary:
      'Aplikasi web kompresi dan peningkatan kualitas media berbasis browser dengan mode Foto (RealPhoto 2K hingga 8K) dan Video (1080p HD BT.709) yang diproses 100% lokal tanpa unggah server maupun watermark.',
    overview: [
      'Kompresor Media · BY AMDZ (kompresor-media.vercel.app) adalah aplikasi web studio media dual mode yang menggabungkan alur kompresi ukuran berkas dan peningkatan kualitas gambar maupun video langsung di browser.',
      'Pada mode Foto, pengguna dapat mengolah hingga 9 berkas (JPG, PNG, WebP, AVIF) menggunakan preset RealPhoto 2K hingga 8K, 9 alat perbaikan piksel, 12 filter warna, serta komparasi langsung Before/After sebelum menyimpan hasil.',
      'Pada mode Video, pipeline lokal mendukung hingga 5 berkas (MP4, MOV, WebM, MKV) termasuk sumber 4K 60fps dan durasi lebih dari 30 menit ke keluaran 1080p HD BT.709 atau Vlog HD 8,5 Mbps, lengkap dengan 4 model penajaman, color grading, trim, audio, serta subtitle. Seluruh pemrosesan memakai akselerasi perangkat keras browser secara lokal tanpa unggahan server dan tanpa watermark.',
    ],
    stack: [
      'Client-Side Media Processing',
      'Browser Hardware Acceleration',
      'Before/After Studio UI',
      'Color Grading & Filters',
      'Video BT.709 & Audio Pipeline',
      'Vercel',
    ],
    architectureFocus: [
      {
        label: 'Pemrosesan Browser Lokal',
        detail:
          'Seluruh konversi dan peningkatan kualitas gambar maupun video dijalankan lokal di perangkat dengan akselerasi perangkat keras browser tanpa unggahan ke server maupun watermark.',
      },
      {
        label: 'Dual Mode Foto & Video',
        detail:
          'Mode Foto mendukung preset RealPhoto 2K hingga 8K untuk hingga 9 berkas (JPG, PNG, WebP, AVIF) dengan 9 alat perbaikan piksel dan 12 filter warna, sementara mode Video menargetkan 1080p HD BT.709 dan Vlog HD 8,5 Mbps untuk hingga 5 berkas (MP4, MOV, WebM, MKV).',
      },
      {
        label: 'Alur Komparasi Interaktif',
        detail:
          'Antarmuka Before/After memungkinkan pemeriksaan langsung hasil kompresi, pemangkasan trim, penyesuaian audio, color grading, serta subtitle sebelum unduhan final.',
      },
    ],
    blueprintStages: [
      {
        step: '01 · INPUT',
        stage: 'Input Media (Browser)',
        detail:
          'Memilih hingga 9 berkas foto (JPG, PNG, WebP, AVIF) atau 5 berkas video (MP4, MOV, WebM, MKV) langsung di browser.',
      },
      {
        step: '02 · ENGINE',
        stage: 'Client-Side Pipeline (RealPhoto 2K–8K / 1080p HD Video)',
        detail:
          'Pemrosesan lokal dengan akselerasi perangkat keras browser: 9 alat piksel, 12 filter warna, serta target Video 1080p HD BT.709 / Vlog HD 8,5 Mbps.',
      },
      {
        step: '03 · INSPECT',
        stage: 'Before/After Inspection',
        detail:
          'Membandingkan hasil kompresi, color grading, trim, audio, dan subtitle secara langsung sebelum disimpan.',
      },
      {
        step: '04 · EXPORT',
        stage: 'Local Private Export',
        detail:
          'Berkas final tersimpan langsung ke perangkat tanpa unggahan ke server dan bebas watermark.',
      },
    ],
    outcomes: [
      'Mode Foto RealPhoto 2K hingga 8K dengan 9 alat perbaikan piksel, 12 filter warna, pratinjau Before/After, dan batch hingga 9 berkas (JPG, PNG, WebP, AVIF).',
      'Mode Video 1080p HD BT.709 dan Vlog HD 8,5 Mbps untuk sumber 4K 60fps berdurasi 30+ menit dengan 4 model penajaman, color grading, trim, audio, subtitle, hingga 5 berkas (MP4, MOV, WebM, MKV).',
      'Berjalan 100% lokal dengan akselerasi perangkat keras browser di kompresor-media.vercel.app tanpa unggahan ke server dan tanpa watermark.',
    ],
    previewImage: '/images/kompresor-media.png',
    previewImageFit: 'cover',
    previewObjectPosition: 'center top',
    previewBg: '#211814',
    previewCaption:
      'Kompresor Media · BY AMDZ · Antarmuka studio kompresi dan peningkatan kualitas foto serta video lokal.',
    featuredOnHome: true,
    liveUrl: 'https://kompresor-media.vercel.app/',
    liveUrlLabel: 'Live App',
  },
  {
    slug: 'satu-ruang-creative',
    index: '02',
    title: 'SatuRuang Creative',
    subtitle:
      'Digital & Visual Studio · Web Showcase & End-to-End Client Delivery (Purwokerto)',
    platform: 'Web & Visual Studio',
    category: 'Web Development',
    yearLabel: 'Studio Aktif',
    verificationState: 'Live Studio Initiative',
    role: 'Co-Founder · Developer & Visual Designer',
    contributionScope:
      'Merancang antarmuka web dan showcase studio (saturuangcreative.framer.website & RuangHijau Nusantara), sekaligus mengeksekusi proyek klien end-to-end dengan alur Mapping 3 hari kerja, standar pra-cetak CMYK 150–300 DPI, dan tata kelola dokumen penuh.',
    notableWork:
      'Showcase studio & RuangHijau Nusantara, serta delivery proyek klien Bapak Indra Nurseto (Desa Jompo Kulon, Sokaraja) dengan dokumen lengkap Quotation–SPK–PRD–BAST.',
    summary:
      'Studio digital & visual di Purwokerto yang menangani perancangan antarmuka web (RuangHijau Nusantara) dan proyek klien end-to-end dengan disiplin Mapping 3 hari kerja, standar pra-cetak CMYK, serta dokumentasi profesional.',
    overview: [
      'SatuRuang Creative adalah studio kreatif dan digital di Purwokerto tempat saya berperan sebagai Co-Founder, Developer & Visual Designer. Di ranah web, kami membangun showcase resmi di saturuangcreative.framer.website serta platform edukasi lingkungan RuangHijau Nusantara dengan tata letak responsif dan kalkulator dampak interaktif.',
      'Pada proyek klien nyata untuk Bapak Indra Nurseto (Desa Jompo Kulon, Sokaraja), kami menjalankan alur pengiriman end-to-end bersama tim lintas peran: Project Manager, Account Manager, Business Analyst, serta sesama Developer & Visual Designer.',
      'Pelaksanaan produksi dibagi disiplin dalam tenggat 3 hari kerja—Mapping 1 (2 hari perancangan visual & maksimal 3 revisi minor berbasis PRD) dan Mapping 2 (1 hari persiapan pra-cetak CMYK 150–300 DPI, margin aman 3 cm, pencetakan fisik, serta quality control)—didukung dokumentasi lengkap mulai dari Quotation, SPK, PRD, Form Revisi, Lisensi Eksklusif, Invoice, hingga BAST.',
    ],
    stack: [
      'UI/UX & Visual Design',
      'Responsive Web',
      'Framer',
      'CMYK 150–300 DPI Pre-Press',
      'PRD & BAST Governance',
    ],
    architectureFocus: [
      {
        label: 'Digital & Web Studio (RuangHijau Nusantara)',
        detail:
          'Merancang sistem antarmuka, tata letak responsif desktop hingga ponsel, serta implementasi web studio di saturuangcreative.framer.website bersama platform edukasi lingkungan RuangHijau Nusantara.',
      },
      {
        label: 'End-to-End Client Delivery & Kolaborasi Lintas Peran',
        detail:
          'Menangani proyek klien Bapak Indra Nurseto (Desa Jompo Kulon, Sokaraja) secara terstruktur bersama Project Manager, Account Manager, Business Analyst, dan tim desain/developer.',
      },
      {
        label: 'Disiplin Mapping 3 Hari Kerja & Tata Kelola Dokumen',
        detail:
          'Mapping 1 (2 hari desain visual + maksimal 3 revisi minor berbasis PRD) dan Mapping 2 (1 hari pra-cetak CMYK 150–300 DPI, margin aman 3 cm, cetak fisik & QC) dilengkapi Quotation, SPK, PRD, Form Revisi, Lisensi Eksklusif, Invoice, dan BAST.',
      },
    ],
    blueprintStages: [
      {
        step: '01 · SCOPE',
        stage: 'Quotation, SPK & PRD',
        detail:
          'Penyelarasan kebutuhan klien lintas Project Manager, Account Manager, dan Business Analyst ke dalam Quotation, SPK, dan PRD.',
      },
      {
        step: '02 · MAPPING 1',
        stage: '2 Hari Desain & Maks. 3 Revisi',
        detail:
          'Perancangan visual dan sistem antarmuka berbasis PRD dengan kontrol hingga 3 revisi minor terdokumentasi pada Form Revisi.',
      },
      {
        step: '03 · MAPPING 2',
        stage: 'Pra-Cetak CMYK & QC Fisik',
        detail:
          'Persiapan berkas pra-cetak CMYK 150–300 DPI dengan margin aman 3 cm, pencetakan fisik, dan pemeriksaan mutu akhir dalam 1 hari kerja.',
      },
      {
        step: '04 · HANDOVER',
        stage: 'Lisensi, Invoice & BAST',
        detail:
          'Serah terima resmi beserta dokumen Lisensi Eksklusif, Invoice, dan Berita Acara Serah Terima (BAST) di samping showcase live studio.',
      },
    ],
    outcomes: [
      'Merilis showcase resmi studio di saturuangcreative.framer.website dan platform web RuangHijau Nusantara.',
      'Menyelesaikan proyek klien Bapak Indra Nurseto (Desa Jompo Kulon, Sokaraja) tepat dalam 3 hari kerja lewat alur Mapping 1 & Mapping 2.',
      'Menegakkan standar teknis pra-cetak CMYK 150–300 DPI (margin aman 3 cm, QC fisik) serta tata kelola lengkap Quotation, SPK, PRD, Form Revisi, Lisensi Eksklusif, Invoice, dan BAST.',
    ],
    previewImage: '/images/satu-ruang-creative.png',
    previewImageFit: 'contain',
    previewObjectPosition: 'center',
    previewBg: '#33241C',
    previewCaption: 'SatuRuang Creative · Emblem resmi studio digital & visual Purwokerto.',
    featuredOnHome: true,
    liveUrl: 'https://saturuangcreative.framer.website/',
    liveUrlLabel: 'Live App',
  },
  {
    slug: 'somasii-lost-and-found',
    index: '03',
    title: 'SOMASII (System Online Mahasiswa Sharing Items Information)',
    subtitle: 'Mobile Application Lost & Found berbasis Flutter & Firebase untuk lingkungan kampus',
    platform: 'Mobile Application',
    category: 'Mobile Application',
    yearLabel: 'Academic Final Project',
    verificationState: 'Academic Final Project',
    verificationNotice:
      'Lingkup proyek: Aplikasi mobile kampus (Academic Final Project) yang dikembangkan secara penuh untuk menjawab kebutuhan pencatatan, pencarian, dan verifikasi klaim barang hilang-temuan di lingkungan mahasiswa.',
    role: 'Mobile Application Developer (Academic Final Project)',
    contributionScope:
      'Mengembangkan Mobile Application berbasis Flutter & Dart beserta integrasi Firebase Authentication, Cloud Firestore untuk real-time CRUD pelaporan, Firebase Storage, kontak langsung WhatsApp, dan alur verifikasi klaim oleh admin.',
    summary:
      'Aplikasi mobile Lost & Found kampus dengan real-time CRUD pelaporan melalui Cloud Firestore, integrasi kontak langsung WhatsApp, dan verifikasi klaim kepemilikan oleh admin.',
    overview: [
      'SOMASII (System Online Mahasiswa Sharing Items Information) merupakan aplikasi mobile yang dirancang untuk menjawab permasalahan pelaporan barang hilang dan temuan yang kerap tersebar di lingkungan kampus. Dibangun menggunakan Flutter dan Dart, antarmukanya difokuskan pada alur pelaporan yang ringkas agar mahasiswa dapat mencatat serta menelusuri informasi barang secara terstruktur.',
      'Di sisi backend, SOMASII memakai Firebase Authentication untuk akses akun, Cloud Firestore untuk CRUD pelaporan secara real-time, dan Firebase Storage untuk foto barang. Koordinasi pelapor dan pemilik terhubung langsung ke WhatsApp disertai verifikasi klaim oleh admin agar serah terima barang tepat sasaran.',
    ],
    stack: ['Flutter', 'Dart', 'Firebase Authentication', 'Cloud Firestore', 'Firebase Storage', 'WhatsApp Integration'],
    architectureFocus: [
      {
        label: 'Klien Mobile Flutter & Dart',
        detail:
          'Alur pencatatan serta pencarian barang hilang dan temuan disusun ringkas untuk penggunaan harian di lingkungan kampus.',
      },
      {
        label: 'Real-Time Backend Firebase',
        detail:
          'Memadukan Firebase Authentication untuk akses akun, Cloud Firestore untuk CRUD pelaporan real-time, serta Firebase Storage untuk dokumentasi foto barang.',
      },
      {
        label: 'Kontak Langsung & Verifikasi Admin',
        detail:
          'Koordinasi pelapor dan pemilik terhubung langsung via WhatsApp dengan verifikasi klaim kepemilikan oleh admin sebelum serah terima.',
      },
    ],
    blueprintStages: [
      {
        step: '01 · AUTH & INPUT',
        stage: 'Flutter UI & Firebase Auth',
        detail:
          'Pengguna masuk memakai Firebase Authentication dan menginput laporan barang hilang atau temuan melalui form mobile berbasis Flutter & Dart.',
      },
      {
        step: '02 · CLOUD CRUD',
        stage: 'Firestore & Firebase Storage',
        detail:
          'Data laporan tercatat secara real-time di Cloud Firestore sementara dokumentasi foto barang tersimpan di Firebase Storage.',
      },
      {
        step: '03 · VERIFY',
        stage: 'Verifikasi Klaim Admin',
        detail:
          'Admin meninjau kecocokan informasi klaim kepemilikan sebelum serah terima barang disetujui di lingkungan kampus.',
      },
      {
        step: '04 · HANDOVER',
        stage: 'Koordinasi WhatsApp',
        detail:
          'Pelapor dan pemilik terhubung langsung via integrasi WhatsApp untuk mempercepat pengembalian barang temuan.',
      },
    ],
    outcomes: [
      'Real-time CRUD pelaporan barang hilang & temuan terintegrasi langsung dengan Cloud Firestore dan Firebase Storage.',
      'Integrasi kontak langsung via WhatsApp untuk mempercepat koordinasi antara pelapor dan pemilik barang.',
      'Sistem verifikasi klaim kepemilikan oleh admin guna memastikan validitas serah terima barang di lingkungan kampus.',
    ],
    previewImage: '/images/somasii.jpg',
    previewImageFit: 'cover',
    previewObjectPosition: 'center',
    previewBg: '#211814',
    previewCaption: 'SOMASII · Cover identitas visual resmi (System Online Mahasiswa Sharing Items Information).',
    featuredOnHome: true,
  },
  {
    slug: 'asis-builder-page-generator',
    index: '04',
    title: 'ASIS Builder (Website Template Page Generator)',
    subtitle:
      'Perancangan alur templat, pengisian data otomatis lembaga & evaluasi 1.950 komponen Builder',
    platform: 'Internal Web System · NDA · Magang Kampus Berdampak',
    category: 'QA & Evaluation',
    yearLabel: 'PT Puskomedia · NDA',
    verificationState: 'Verified Experience · NDA',
    verificationNotice:
      'Kepatuhan NDA: Demi menjaga kerahasiaan sistem internal PT Puskomedia Indonesia Kreatif, proyek ini ditampilkan dalam presentasi arsitektural tanpa tangkapan layar antarmuka internal. Seluruh metrik evaluasi (1.950 komponen diperiksa, 769 terverifikasi sesuai standar, 1.181 catatan perbaikan) merupakan rekaman kerja aktual selama Magang Kampus Berdampak.',
    role: 'Programmer Intern · Template Flow & Software QA',
    contributionScope:
      'Merancang alur penerapan templat halaman (profil, kabar, kontak, dan halaman lembaga), mengembangkan pengisian data otomatis dari akun lembaga agar rapi lintas perangkat, serta mengevaluasi 1.950 komponen Builder secara sistematis dengan bukti visual dan rekomendasi tindak lanjut.',
    notableWork:
      'Audit 1.950 komponen Builder: 769 komponen terverifikasi sesuai standar (39.4%) & 1.181 komponen terdokumentasi untuk perbaikan lengkap dengan bukti visual.',
    summary:
      'Modul generator halaman berbasis templat pada ASIS Builder untuk membantu sekolah dan yayasan memiliki website profesional tanpa menulis kode—mencakup perancangan alur templat, auto-hydration data lembaga, dan audit 1.950 komponen.',
    overview: [
      'Selama program Magang Kampus Berdampak sebagai Programmer Intern di PT Puskomedia Indonesia Kreatif (Purwokerto), saya mendukung pengembangan dan evaluasi ASIS Builder—sistem internal berbasis Laravel, PHP, Tailwind CSS, dan Alpine.js yang membantu sekolah dan yayasan memiliki website profesional tanpa menulis kode.',
      'Kontribusi rekayasa saya berfokus pada dua alur inti: merancang alur penerapan templat (template application flow) untuk halaman profil, kabar, kontak, dan halaman lembaga lainnya, serta mengembangkan mekanisme pengisian data otomatis dari akun lembaga (institutional auto-hydration) agar identitas, kontak, dan statistik lembaga langsung tampil konsisten dan responsif di desktop, tablet, maupun ponsel.',
      'Di sisi penjaminan mutu, saya melaksanakan evaluasi sistematis terhadap 1.950 komponen Builder: sebanyak 769 komponen (39.4%) terverifikasi sesuai standar, sedangkan 1.181 komponen sisanya didokumentasikan sebagai catatan perbaikan lengkap dengan bukti visual serta rekomendasi tindak lanjut bagi tim pengembang. Pengalaman ini mengasah analisis sistem, pengujian perangkat lunak berbasis bukti, dokumentasi teknis, dan kolaborasi tim produk nyata.',
    ],
    stack: [
      'Laravel',
      'PHP',
      'Tailwind CSS',
      'Alpine.js',
      'Template Flow & Auto-Hydration',
      'QA Audit (1.950 Komponen)',
    ],
    architectureFocus: [
      {
        label: 'Template Application Flow (No-Code Sekolah & Yayasan)',
        detail:
          'Merancang alur pemilihan dan penerapan templat halaman standar (profil, kabar, kontak, dan halaman lembaga lainnya) agar operator sekolah dapat membangun situs web secara cepat, konsisten, dan tanpa menulis kode.',
      },
      {
        label: 'Institutional Auto-Hydration & Cross-Device Consistency',
        detail:
          'Mengembangkan alur pengisian data otomatis dari akun lembaga (identitas, kontak, serta statistik lembaga) ke setiap blok templat sekaligus memverifikasi kerapian tampilan pada desktop, tablet, dan ponsel.',
      },
      {
        label: 'Audit Sistematis 1.950 Komponen Builder',
        detail:
          'Menjalankan pengujian terstruktur pada 1.950 komponen: 769 komponen terverifikasi sesuai standar (39.4%), sementara 1.181 komponen lainnya dicatat dalam dokumentasi perbaikan lengkap dengan bukti visual dan rekomendasi tindak lanjut untuk tim developer.',
      },
    ],
    blueprintStages: [
      {
        step: '01 · TEMPLAT',
        stage: 'Template Page Generator Flow',
        detail:
          'Menyusun alur penerapan templat untuk halaman Profil, Kabar, Kontak, dan halaman lembaga lain sehingga sekolah/yayasan siap terbit tanpa menulis kode.',
      },
      {
        step: '02 · HYDRATION',
        stage: 'Institutional Auto-Hydration',
        detail:
          'Menghubungkan data akun lembaga (identitas, kontak, statistik) agar otomatis mengisi komponen halaman dan tetap proporsional di semua ukuran layar.',
      },
      {
        step: '03 · QA AUDIT',
        stage: 'Evaluasi 1.950 Komponen',
        detail:
          'Memeriksa 1.950 komponen Builder secara sistematis terhadap standar kualitas fungsional, responsivitas, dan konsistensi struktur halaman.',
      },
      {
        step: '04 · EVIDENCE',
        stage: '769 Standar · 1.181 Catatan Perbaikan',
        detail:
          'Memverifikasi 769 komponen sesuai standar (39.4%) serta mendokumentasikan 1.181 temuan lengkap dengan bukti visual dan rekomendasi tindak lanjut (NDA).',
      },
    ],
    outcomes: [
      'Merancang alur penerapan templat halaman (profil, kabar, kontak, dan halaman lembaga) yang mempercepat pembuatan situs sekolah dan yayasan tanpa menulis kode.',
      'Mengembangkan pengisian data otomatis dari akun lembaga (identitas, kontak, dan statistik) agar halaman langsung siap pakai dan rapi lintas perangkat.',
      'Mengevaluasi 1.950 komponen Builder: 769 komponen terverifikasi sesuai standar (39.4%) dan 1.181 komponen terdokumentasi beserta bukti visual & rekomendasi perbaikan untuk tim pengembang.',
      'Mematuhi kerahasiaan NDA internal PT Puskomedia Indonesia Kreatif tanpa menayangkan tangkapan layar sistem internal.',
    ],
    previewBg: '#261C17',
    previewCaption:
      'ASIS Builder · Eksibisi arsitektural NDA (aliran templat, auto-hydration lembaga & telemetri audit 1.950 komponen).',
    typographicDisplay: {
      eyebrow: 'PT PUSKOMEDIA · MAGANG KAMPUS BERDAMPAK · NDA',
      primaryWord: 'ASIS BUILDER',
      secondaryWord: 'Template Flow · Auto-Hydration · 1.950-Component Audit',
      footerNote: 'LARAVEL · PHP · TAILWIND CSS · ALPINE.JS',
    },
    featuredOnHome: true,
  },
  {
    slug: 'aflan-digital-identity',
    index: '05',
    title: 'AFLAN DOSSIER · Personal Digital Identity',
    subtitle: 'Portofolio editorial 9 halaman, sistem motion presisi & Creative Lab interaktif',
    platform: 'Web Application',
    category: 'Web Development',
    yearLabel: 'Live Production',
    verificationState: 'Verified Live Work',
    role: 'Web Developer & UI Engineer (Proyek Pribadi)',
    contributionScope:
      'Implementasi React.js + TypeScript secara penuh, perancangan sistem warna Espresso-Champagne-Ivory dengan Tailwind CSS, koreografi motion berbasis easing editorial, serta modul interaktif di Creative Lab.',
    summary:
      'Pengalaman web personal sembilan halaman di aflandossier.vercel.app yang memadukan desain editorial dossier, pengujian QA ketat, dan arsitektur frontend React/TypeScript.',
    overview: [
      'AFLAN DOSSIER disusun sebagai web personal sembilan rute memakai sistem warna Espresso, Champagne, dan Ivory yang diuji di layar desktop, tablet, dan mobile.',
      'Seluruh konten disimpan di modul data TypeScript terpisah, terhubung ke form pesan langsung ke inbox email, Creative Lab interaktif, serta pengecekan responsif.',
    ],
    stack: ['React.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Vite', 'HTML & CSS'],
    architectureFocus: [
      {
        label: 'Arsitektur 9 Rute Terpusat',
        detail:
          'Data profil, proyek, keahlian, linimasa, arena game, dan pencapaian dipisahkan ke modul TypeScript terstruktur agar mudah diaudit tanpa duplikasi.',
      },
      {
        label: 'Koreografi Motion & Creative Lab',
        detail:
          'Transisi rute berbasis Framer Motion, animasi delta-time hingga 120fps, serta sembilan modul interaktif di Creative Lab yang menghormati prefers-reduced-motion.',
      },
    ],
    blueprintStages: [
      {
        step: '01 · DATA',
        stage: 'Modul Konten TypeScript Terpusat',
        detail:
          'Seluruh data profil, proyek, keahlian, linimasa, arena game, dan pencapaian dikelola pada modul TypeScript terpisah agar mudah diaudit.',
      },
      {
        step: '02 · SYSTEM',
        stage: 'Palette & Komponen Editorial UI',
        detail:
          'Sistem warna Espresso, Champagne, dan Ivory dibangun di Tailwind CSS dengan hierarki tipografi serif–sans–mono yang terkalibrasi.',
      },
      {
        step: '03 · MOTION',
        stage: 'Koreografi Framer Motion & Lenis',
        detail:
          'Transisi antar-9 rute, scroll-linked choreography, dan kurva easing editorial yang otomatis tunduk pada prefers-reduced-motion.',
      },
      {
        step: '04 · QA & LAB',
        stage: 'Creative Lab & Verifikasi Rilis',
        detail:
          'Sembilan modul eksperimental interaktif di /lab serta pengecekan ketahanan layout di desktop, tablet, dan ponsel.',
      },
    ],
    outcomes: [
      'Sembilan rute aktif terhubung ke data TypeScript terpusat dengan perpindahan halaman tanpa reload.',
      'Catatan keahlian dan pengalaman ditulis apa adanya, mencakup evaluasi 1.950 komponen ASIS Builder, PKL SMK, serta peran organisasi HMPSTI dan TECH4FEST.',
      'Tampilan responsif di tiga ukuran layar utama dengan dukungan reduced-motion dan tombol ramah sentuh.',
    ],
    previewImage: '/images/aflan.jpeg',
    previewImageFit: 'cover',
    previewObjectPosition: '50% 18%',
    previewBg: '#211814',
    previewCaption: 'AFLAN DOSSIER · Sistem editorial personal di aflandossier.vercel.app.',
    featuredOnHome: false,
    liveUrl: 'https://aflandossier.vercel.app/',
    liveUrlLabel: 'aflandossier.vercel.app',
    liveRoute: '/lab',
  },
];

export function getProjectBySlug(slug: string): ProjectEntry | undefined {
  return projectsData.find((p) => p.slug === slug);
}
