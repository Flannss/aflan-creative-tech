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

export type ProjectShowcaseGroup =
  | 'Produk Web'
  | 'Studio & Brand'
  | 'Sistem & Riset';

export interface ProjectEntry {
  slug: string;
  index: string;
  title: string;
  subtitle: string;
  platform: string;
  category: ProjectCategory;
  showcaseGroup: ProjectShowcaseGroup;
  statusBadge: 'Produk Live' | 'Studio Tim' | 'Riset Akademik' | 'Sistem & QA · NDA';
  year: string;
  yearLabel: string;
  verificationState: VerificationState;
  verificationNotice?: string;
  role: string;
  problemContext: string;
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
      'Kompresi dan penajaman foto 2K–8K serta video 1080p HD, 100% lokal di browser',
    platform: 'Web Application · Media Engineering',
    category: 'Web Development',
    showcaseGroup: 'Produk Web',
    statusBadge: 'Produk Live',
    year: '2026',
    yearLabel: 'Live Production · 2026',
    verificationState: 'Verified Live Work',
    role: 'Creator & Frontend Engineer',
    problemContext:
      'Banyak situs kompresi daring mengharuskan unggah file pribadi ke server, lambat untuk video besar, dan menempelkan watermark.',
    contributionScope:
      'Merancang tampilan dual mode foto & video, menyusun pemrosesan 100% lokal di browser dengan akselerasi perangkat keras, dan menambahkan pembanding Before/After langsung tanpa unggah server.',
    notableWork:
      'Mode RealPhoto 2K–8K dengan 9 alat piksel dan 12 filter warna, serta studio Video 1080p HD BT.709 / Vlog HD 8,5 Mbps untuk berkas 4K 60fps berdurasi 30+ menit langsung di perangkat.',
    summary:
      'Aplikasi web untuk mengecilkan dan menajamkan foto (RealPhoto 2K–8K) serta video (1080p HD) langsung di perangkat—100% lokal tanpa unggah server dan tanpa watermark.',
    overview: [
      'Berawal dari rasa kurang nyaman saat harus mengunggah foto atau video pribadi ke situs kompresor daring yang sering lambat dan memberi watermark, saya membangun Kompresor Media · BY AMDZ (kompresor-media.vercel.app) agar semuanya cukup diproses langsung di perangkat sendiri.',
      'Di mode Foto, pengguna bisa mengolah hingga 9 berkas sekaligus (JPG, PNG, WebP, AVIF) memakai preset RealPhoto 2K hingga 8K, 9 alat perbaikan piksel, 12 filter warna, dan geser perbandingan Before/After untuk mengecek ketajaman sebelum disimpan.',
      'Di mode Video, alur lokalnya menangani hingga 5 berkas (MP4, MOV, WebM, MKV)—termasuk video 4K 60fps berdurasi lebih dari 30 menit—menuju keluaran 1080p HD BT.709 atau Vlog HD 8,5 Mbps, lengkap dengan 4 model penajaman, color grading, trim, audio, dan subtitle. Proses pengujian berulang di beberapa perangkat melatih saya menjaga memori browser tetap stabil tanpa unggah server maupun watermark.',
    ],
    stack: [
      'Client-Side Media',
      'Hardware Accel',
      'Before/After UI',
      'Vercel',
    ],
    architectureFocus: [
      {
        label: 'Pemrosesan Lokal di Perangkat',
        detail:
          'Semua konversi dan peningkatan kualitas foto maupun video berjalan lokal dengan akselerasi perangkat keras browser—file tidak pernah dikirim ke server dan keluarannya bebas watermark.',
      },
      {
        label: 'Dual Mode Foto & Video',
        detail:
          'Mode Foto menangani hingga 9 berkas (JPG, PNG, WebP, AVIF) dengan preset RealPhoto 2K–8K, 9 alat piksel, dan 12 filter warna; mode Video menangani hingga 5 berkas (MP4, MOV, WebM, MKV) ke 1080p HD BT.709 dan Vlog HD 8,5 Mbps.',
      },
      {
        label: 'Pengecekan Before/After Sebelum Simpan',
        detail:
          'Pengguna bisa langsung membandingkan hasil kompresi, trim, audio, color grading, dan subtitle di layar sebelum mengunduh berkas akhir.',
      },
    ],
    blueprintStages: [
      {
        step: '01 · INPUT',
        stage: 'Pilih Media di Browser',
        detail:
          'Memilih hingga 9 berkas foto (JPG, PNG, WebP, AVIF) atau 5 berkas video (MP4, MOV, WebM, MKV) langsung dari perangkat.',
      },
      {
        step: '02 · ENGINE',
        stage: 'Pipeline Lokal (RealPhoto 2K–8K / 1080p HD)',
        detail:
          'Pemrosesan lokal dengan akselerasi perangkat keras browser: 9 alat piksel, 12 filter warna, serta target Video 1080p HD BT.709 / Vlog HD 8,5 Mbps.',
      },
      {
        step: '03 · INSPECT',
        stage: 'Cek Before/After',
        detail:
          'Membandingkan hasil kompresi, color grading, trim, audio, dan subtitle secara langsung sebelum mengunduh.',
      },
      {
        step: '04 · EXPORT',
        stage: 'Simpan Privat ke Perangkat',
        detail:
          'Berkas akhir tersimpan langsung ke perangkat tanpa lewat server dan tanpa watermark.',
      },
    ],
    outcomes: [
      'Mode Foto RealPhoto 2K–8K dengan 9 alat perbaikan piksel, 12 filter warna, pembanding Before/After, dan batch hingga 9 berkas (JPG, PNG, WebP, AVIF).',
      'Mode Video 1080p HD BT.709 dan Vlog HD 8,5 Mbps untuk sumber 4K 60fps berdurasi 30+ menit dengan 4 model penajaman, color grading, trim, audio, dan subtitle hingga 5 berkas (MP4, MOV, WebM, MKV).',
      'Aktif dipakai langsung di kompresor-media.vercel.app — 100% lokal di browser tanpa unggah server dan bebas watermark.',
    ],
    previewImage: '/images/kompresor-media.png',
    previewImageFit: 'cover',
    previewObjectPosition: 'center top',
    previewBg: '#211814',
    previewCaption:
      'Kompresor Media · BY AMDZ — Antarmuka studio kompresi foto dan video lokal browser.',
    featuredOnHome: true,
    liveUrl: 'https://kompresor-media.vercel.app/',
    liveUrlLabel: 'Live App',
  },
  {
    slug: 'satu-ruang-creative',
    index: '02',
    title: 'Satu Ruang Creative',
    subtitle:
      '"Satu Ruang, Banyak Ide, Satu Cerita" — Studio kreatif mahasiswa di Purwokerto untuk Web & UI/UX Design serta Graphic Design & Visual Branding',
    platform: 'Web & Visual Studio · Universitas Amikom Purwokerto',
    category: 'Web Development',
    showcaseGroup: 'Studio & Brand',
    statusBadge: 'Studio Tim',
    year: '2026',
    yearLabel: 'Studio Aktif · 2026',
    verificationState: 'Live Studio Initiative',
    role: 'Developer · Tim 5 Peran Satu Ruang Creative',
    problemContext:
      'UMKM lokal, acara kampus, dan inisiatif komunitas butuh partner web & branding yang alur kerjanya tertib dengan pembagian peran yang jelas.',
    contributionScope:
      'Berperan sebagai Developer bersama Project Manager, Business Analyst, Account Manager, dan sesama Developer dalam merancang web showcase (saturuangcreative.framer.website), prototipe RuangHijau Nusantara (SR-001), aset identitas visual TECH4FEST 2026, serta publikasi cetak lokal.',
    notableWork:
      'RuangHijau Nusantara (SR-001 · Prototipe simulasi konsep), identitas visual TECH4FEST 2026 ("TECH IN MOTION"), dan publikasi cetak masyarakat Desa Jompo Kulon serta UMKM lokal.',
    summary:
      'Studio kreatif mahasiswa di Purwokerto ("Satu Ruang, Banyak Ide, Satu Cerita" · @saturuang.creative) dengan 5 peran tim nyata, 2 layanan utama, dan alur kerja 4 tahap.',
    overview: [
      'Satu Ruang Creative ("Satu Ruang, Banyak Ide, Satu Cerita") adalah studio kreatif mahasiswa berbasis di Purwokerto (Universitas Amikom Purwokerto · IG @saturuang.creative) yang fokus pada dua layanan utama: Web & UI/UX Design serta Graphic Design & Visual Branding.',
      'Supaya setiap pekerjaan punya pembagian tanggung jawab yang jelas, tim kami terdiri dari 5 peran nyata: Lughri Wijaya Pamungkas (Project Manager), Aurayang Nyata Sahazika (Business Analyst), Antonius Setiawan (Account Manager), saya sendiri sebagai Developer, dan Najmal Fallah (Developer). Setiap proyek dijalankan lewat alur 4 tahap: Diskusi & Brief, Perencanaan, Eksekusi, hingga Evaluasi & Serah Terima.',
      'Beberapa karya yang sudah kami garap antara lain RuangHijau Nusantara (SR-001, 2026)—prototipe simulasi konsep landing page komunitas lingkungan di prototype01.netlify.app dengan simulator estimasi pengelolaan sampah (bukan data aktual)—identitas visual TECH4FEST 2026 ("TECH IN MOTION") bersama mahasiswa TI Angkatan 24 & 25, serta publikasi cetak lokal untuk kegiatan masyarakat Desa Jompo Kulon (Musrenbangdes, Rakor TP PKK, Pembinaan Lembaga) dan UMKM lokal.',
    ],
    stack: [
      'Web & UI/UX Design',
      'Visual Branding',
      'Framer',
      'CMYK Pre-Press',
    ],
    architectureFocus: [
      {
        label: 'RuangHijau Nusantara (SR-001 · Prototipe Simulasi Konsep)',
        detail:
          'Prototipe landing page komunitas lingkungan di prototype01.netlify.app lengkap dengan simulator estimasi pengelolaan sampah. Ditandai jelas sebagai simulasi konsep, bukan data operasional aktual.',
      },
      {
        label: 'TECH4FEST 2026 — "TECH IN MOTION"',
        detail:
          'Penyusunan identitas visual acara berupa main banner dan aset publikasi digital secara kolaboratif bersama mahasiswa TI Angkatan 24 & 25.',
      },
      {
        label: 'Publikasi & Cetak Lokal (Desa Jompo Kulon & UMKM)',
        detail:
          'Desain dan pra-cetak banner kegiatan masyarakat Desa Jompo Kulon (Musrenbangdes, Rakor TP PKK, Pembinaan Lembaga) serta materi visual UMKM lokal lewat alur 4 tahap yang rapi.',
      },
    ],
    blueprintStages: [
      {
        step: '01 · BRIEF',
        stage: 'Diskusi & Brief',
        detail:
          'Menampung kebutuhan klien, tujuan visual, dan batasan pekerjaan secara terbuka bersama Account Manager dan Business Analyst.',
      },
      {
        step: '02 · RENCANA',
        stage: 'Perencanaan',
        detail:
          'Menyusun ruang lingkup, pembagian tugas tim, jadwal kerja, serta arah struktur web atau panduan visual.',
      },
      {
        step: '03 · EKSEKUSI',
        stage: 'Eksekusi',
        detail:
          'Pengerjaan antarmuka web, prototipe interaktif, atau desain grafis dan persiapan file pra-cetak sesuai standar.',
      },
      {
        step: '04 · QC',
        stage: 'Evaluasi & Serah Terima',
        detail:
          'Pengecekan hasil akhir, revisi terukur, hingga serah terima berkas siap pakai kepada klien atau penyelenggara.',
      },
    ],
    outcomes: [
      'RuangHijau Nusantara (SR-001, 2026): prototipe simulasi konsep di prototype01.netlify.app dengan simulator estimasi pengelolaan sampah.',
      'TECH4FEST 2026 ("TECH IN MOTION"): main banner dan aset publikasi digital bersama mahasiswa TI Angkatan 24 & 25.',
      'Publikasi & Cetak Lokal: banner kegiatan masyarakat Desa Jompo Kulon (Musrenbangdes, Rakor TP PKK, Pembinaan Lembaga) & materi UMKM lokal.',
    ],
    previewImage: '/images/satu-ruang-creative.png',
    previewImageFit: 'contain',
    previewObjectPosition: 'center',
    previewBg: '#33241C',
    previewCaption: 'Satu Ruang Creative — Emblem resmi studio kreatif mahasiswa Purwokerto.',
    featuredOnHome: true,
    liveUrl: 'https://saturuangcreative.framer.website/',
    liveUrlLabel: 'Live App',
  },
  {
    slug: 'somasii-lost-and-found',
    index: '03',
    title: 'SOMASII (System Online Mahasiswa Sharing Items Information)',
    subtitle: 'Aplikasi mobile Lost & Found kampus memakai Flutter & Firebase (Proyek Akhir Akademik)',
    platform: 'Mobile Application',
    category: 'Mobile Application',
    showcaseGroup: 'Sistem & Riset',
    statusBadge: 'Riset Akademik',
    year: '2025',
    yearLabel: 'Proyek Akademik · 2025',
    verificationState: 'Academic Final Project',
    verificationNotice:
      'Status proyek: Proyek Akhir Akademik (Academic Final Project) — aplikasi mobile kampus yang dibangun dan diuji di lingkungan pengembangan untuk mencatat, mencari, dan memverifikasi klaim barang hilang-temuan mahasiswa.',
    role: 'Mobile Application Developer (Academic Final Project)',
    problemContext:
      'Informasi barang hilang atau temuan di kampus sering tenggelam di grup percakapan tanpa alur verifikasi klaim yang aman.',
    contributionScope:
      'Membangun aplikasi mobile Flutter & Dart dengan autentikasi Firebase, Cloud Firestore untuk pencatatan laporan real-time, Firebase Storage untuk foto barang, tautan langsung ke WhatsApp, serta alur verifikasi klaim oleh admin.',
    summary:
      'Aplikasi mobile kampus untuk mencatat dan mencari barang hilang-temuan secara real-time di Cloud Firestore, lengkap dengan kontak WhatsApp dan cek klaim admin.',
    overview: [
      'Di lingkungan kampus, kabar barang hilang atau barang temuan biasanya tercecer di grup chat dan cepat tenggelam. SOMASII (System Online Mahasiswa Sharing Items Information) saya bangun sebagai proyek akhir akademik untuk mengumpulkan laporan itu di satu aplikasi mobile yang ringkas.',
      'Menggunakan Flutter dan Dart, alur pencatatan serta pencarian dibuat sesederhana mungkin supaya mahasiswa tidak malas melapor. Di sisi backend, Firebase Authentication menjaga akses akun, Cloud Firestore menyimpan data laporan secara real-time, dan Firebase Storage menampung foto barang. Supaya serah terima lebih aman, pelapor dan pemilik bisa langsung menghubungi lewat WhatsApp dengan tahap verifikasi klaim oleh admin.',
    ],
    stack: ['Flutter & Dart', 'Firebase Auth', 'Cloud Firestore', 'Firebase Storage'],
    architectureFocus: [
      {
        label: 'Alur Mobile Ringkas (Flutter & Dart)',
        detail:
          'Form laporan dan daftar pencarian disusun singkat agar mahasiswa bisa mencatat atau menemukan informasi barang dalam beberapa ketukan.',
      },
      {
        label: 'Sinkronisasi Real-Time Firebase',
        detail:
          'Firebase Authentication untuk login akun, Cloud Firestore untuk CRUD laporan langsung terbaca, dan Firebase Storage untuk foto bukti barang.',
      },
      {
        label: 'Kontak WhatsApp & Cek Klaim Admin',
        detail:
          'Menghubungkan pelapor dan pemilik lewat WhatsApp setelah klaim kepemilikan diperiksa admin agar barang tidak salah tangan.',
      },
    ],
    blueprintStages: [
      {
        step: '01 · AUTH & INPUT',
        stage: 'Masuk & Catat Laporan',
        detail:
          'Pengguna masuk lewat Firebase Authentication lalu mengisi laporan barang hilang atau temuan dari aplikasi Flutter.',
      },
      {
        step: '02 · CLOUD CRUD',
        stage: 'Firestore & Foto Barang',
        detail:
          'Data laporan tersimpan real-time di Cloud Firestore sementara foto barang diunggah ke Firebase Storage.',
      },
      {
        step: '03 · VERIFY',
        stage: 'Verifikasi Klaim Admin',
        detail:
          'Admin memeriksa kecocokan ciri barang sebelum klaim kepemilikan disetujui.',
      },
      {
        step: '04 · HANDOVER',
        stage: 'Koordinasi WhatsApp',
        detail:
          'Pelapor dan pemilik terhubung langsung via WhatsApp untuk pengembalian barang di kampus.',
      },
    ],
    outcomes: [
      'Pencatatan dan pembaruan laporan barang berjalan real-time lewat Cloud Firestore dan Firebase Storage.',
      'Tautan langsung ke WhatsApp memudahkan komunikasi cepat antara pelapor dan pemilik barang.',
      'Alur verifikasi klaim oleh admin membantu menjaga keakuratan serah terima barang pada prototipe akademik.',
    ],
    previewImage: '/images/somasii.jpg',
    previewImageFit: 'cover',
    previewObjectPosition: 'center',
    previewBg: '#211814',
    previewCaption: 'SOMASII — Identitas visual proyek aplikasi mobile kampus.',
    featuredOnHome: true,
  },
  {
    slug: 'asis-builder-page-generator',
    index: '04',
    title: 'ASIS Builder (Website Template Page Generator)',
    subtitle:
      'Kontribusi magang di PT Puskomedia: alur templat halaman, pengisian data otomatis lembaga & audit 1.950 komponen QA',
    platform: 'Internal Web System · NDA · Magang Kampus Berdampak',
    category: 'QA & Evaluation',
    showcaseGroup: 'Sistem & Riset',
    statusBadge: 'Sistem & QA · NDA',
    year: '2026',
    yearLabel: 'PT Puskomedia · NDA · 2026',
    verificationState: 'Verified Experience · NDA',
    verificationNotice:
      'Kepatuhan NDA: Tangkapan layar di atas memakai halaman demo publik "Yayasan Contoh ASIS" agar data klien dan sistem internal PT Puskomedia tetap aman. Angka 1.950 komponen diperiksa (769 lolos standar, 1.181 catatan perbaikan) adalah catatan kerja aktual selama Magang Kampus Berdampak.',
    role: 'Programmer Intern · Template Flow & Software QA',
    problemContext:
      'Operator sekolah dan yayasan membutuhkan cara menyusun situs lembaga yang rapi tanpa menulis kode, disertai standar kualitas komponen yang terukur.',
    contributionScope:
      'Sebagai bagian dari tim di PT Puskomedia Indonesia Kreatif, saya ikut merancang alur penerapan templat (profil, kabar, kontak, halaman lembaga), mengembangkan pengisian data otomatis dari akun lembaga, dan mengaudit 1.950 komponen Builder lengkap dengan tangkapan layar bukti.',
    notableWork:
      'Audit 1.950 komponen Builder: 769 lolos standar (39,4%) & 1.181 catatan perbaikan dengan bukti visual.',
    summary:
      'Generator halaman templat tanpa ngoding untuk sekolah & yayasan—mencakup alur templat, isi otomatis data akun lembaga, dan audit QA 1.950 komponen (769 lolos, 1.181 catatan).',
    overview: [
      'Banyak sekolah dan yayasan butuh website yang rapi tanpa harus menyentuh kode. Selama Magang Kampus Berdampak sebagai Programmer Intern di PT Puskomedia Indonesia Kreatif (Purwokerto), saya ikut mendukung tim pengembang ASIS Builder—sistem berbasis Laravel, PHP, Tailwind CSS, dan Alpine.js untuk membantu kebutuhan tersebut.',
      'Di sisi fitur, saya ikut menyusun alur penerapan templat (halaman profil, kabar, kontak, dan halaman lembaga lainnya) serta pengisian data otomatis dari akun lembaga supaya nama, kontak, dan statistik langsung terpasang rapi di desktop, tablet, dan ponsel.',
      'Bagian yang paling banyak mengasah ketelitian saya ada di pengujian QA: saya memeriksa 1.950 komponen Builder satu per satu. Hasilnya, 769 komponen dinyatakan sesuai standar (39,4%), sementara 1.181 komponen sisanya saya catat sebagai laporan perbaikan lengkap dengan bukti visual dan saran tindak lanjut agar mudah diperbaiki tim developer.',
    ],
    stack: [
      'Laravel & PHP',
      'Tailwind CSS',
      'Alpine.js',
      'QA Audit (1.950)',
    ],
    architectureFocus: [
      {
        label: 'Alur Penerapan Templat Tanpa Ngoding',
        detail:
          'Menyusun langkah pemilihan dan penerapan templat halaman standar (profil, kabar, kontak, halaman lembaga) supaya operator sekolah bisa menyusun halaman dengan cepat dan konsisten.',
      },
      {
        label: 'Pengisian Data Otomatis Akun Lembaga',
        detail:
          'Menghubungkan identitas, kontak, dan statistik dari akun lembaga langsung ke blok templat, lalu mengecek kerapiannya di layar desktop, tablet, dan ponsel.',
      },
      {
        label: 'Audit QA 1.950 Komponen Berbasis Bukti',
        detail:
          'Memeriksa 1.950 komponen satu per satu: 769 lolos standar (39,4%), dan 1.181 temuan didokumentasikan beserta tangkapan layar serta saran perbaikan untuk tim developer.',
      },
    ],
    blueprintStages: [
      {
        step: '01 · TEMPLAT',
        stage: 'Alur Penerapan Templat',
        detail:
          'Menyiapkan alur pakai templat untuk halaman Profil, Kabar, Kontak, dan halaman lembaga agar siap terbit tanpa menulis kode.',
      },
      {
        step: '02 · HYDRATION',
        stage: 'Isi Otomatis Data Lembaga',
        detail:
          'Identitas, kontak, dan statistik dari akun lembaga masuk otomatis ke komponen halaman dan dicek proporsinya di tiap layar.',
      },
      {
        step: '03 · QA AUDIT',
        stage: 'Periksa 1.950 Komponen',
        detail:
          'Menguji 1.950 komponen Builder satu per satu dari sisi fungsi, responsivitas, dan kerapian struktur.',
      },
      {
        step: '04 · EVIDENCE',
        stage: '769 Lolos · 1.181 Catatan',
        detail:
          '769 komponen terverifikasi sesuai standar (39,4%) dan 1.181 catatan perbaikan bergambar diserahkan ke tim pengembang (NDA).',
      },
    ],
    outcomes: [
      'Alur penerapan templat (profil, kabar, kontak, halaman lembaga) membantu operator sekolah menyusun situs tanpa menyentuh kode.',
      'Pengisian otomatis dari akun lembaga membuat identitas, kontak, dan statistik langsung tampil rapi lintas desktop, tablet, dan ponsel.',
      'Audit 1.950 komponen selesai terdokumentasi: 769 lolos standar (39,4%) dan 1.181 catatan perbaikan bergambar untuk tim developer.',
      'Pratinjau di halaman ini memakai demo publik "Yayasan Contoh ASIS" sesuai kepatuhan NDA PT Puskomedia.',
    ],
    previewImage: '/images/asis-builder.jpg',
    previewImageFit: 'cover',
    previewObjectPosition: 'top center',
    previewBg: '#1A120E',
    previewCaption:
      'ASIS Builder — Halaman demo "Yayasan Contoh ASIS" (alur templat & audit QA 1.950 komponen).',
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
    subtitle: 'Portofolio web 9 halaman, 5 exhibit Creative Lab, dan 5 game ringan berbasis React & TypeScript',
    platform: 'Web Application',
    category: 'Web Development',
    showcaseGroup: 'Produk Web',
    statusBadge: 'Produk Live',
    year: '2026',
    yearLabel: 'Live Production · 2026',
    verificationState: 'Verified Live Work',
    role: 'Web Developer & UI Engineer (Proyek Pribadi)',
    problemContext:
      'Merangkum karya web, pengalaman QA, organisasi, dan eksperimen antarmuka dalam satu situs personal yang cepat, faktual, dan mudah ditelusuri.',
    contributionScope:
      'Dibangun sendiri memakai React, TypeScript, Tailwind CSS, dan Framer Motion—lengkap dengan 5 exhibit interaktif Creative Lab, 5 game ringan browser, dan uji lintas layar.',
    summary:
      'Situs personal di aflandossier.vercel.app tempat saya merangkum karya, 5 exhibit arsitektur Creative Lab, 5 game browser, dan eksperimen antarmuka 60–144 FPS.',
    overview: [
      'Situs ini saya jadikan ruang praktik langsung untuk menguji semua hal yang saya pelajari di tampilan web dan QA—mulai dari keterbacaan tipografi, palet cokelat hangat yang tenang, sampai kelancaran gulir 60–144 FPS.',
      'Seluruh datanya dipisahkan rapi ke file TypeScript supaya mudah dicek ulang faktanya, dilengkapi form kontak langsung ke inbox, pratinjau CV PDF, 5 exhibit interaktif di Creative Lab, serta 5 game ringan yang ikut menguji performa interaksi browser.',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    architectureFocus: [
      {
        label: '9 Rute & Data TypeScript Terpusat',
        detail:
          'Data profil, proyek, keahlian, perjalanan, sertifikasi, dan kontak dipisah ke modul TypeScript agar konsisten dan gampang diperbarui.',
      },
      {
        label: '5 Exhibit Arsitektur di Creative Lab & Gerak Ringan',
        detail:
          'Transisi Framer Motion berbasis GPU 60–144 FPS serta 5 exhibit interaktif di /lab (Navigasi & Transisi, Kursor & Kartu, Warna & Material, Odometer & Seam, serta Kanvas 120 FPS) yang patuh pada prefers-reduced-motion.',
      },
    ],
    blueprintStages: [
      {
        step: '01 · DATA',
        stage: 'Modul Data TypeScript',
        detail:
          'Profil, karya, keahlian, linimasa, dan pencapaian dikelola di modul TypeScript terpisah supaya semua halaman sinkron.',
      },
      {
        step: '02 · SYSTEM',
        stage: 'Palet Cokelat & Permukaan Arsitektural',
        detail:
          'Palet Roasted Chocolate × Porcelain Ivory, permukaan arsitektural bersih, dan hirarki serif–sans–mono yang tenang dibaca.',
      },
      {
        step: '03 · MOTION',
        stage: 'Transisi Ringan 60–144 FPS',
        detail:
          'Perpindahan antar-9 rute dengan prefetch otomatis, Silk Veil 310ms, dan animasi GPU yang menghormati reduced-motion.',
      },
      {
        step: '04 · LAB & QA',
        stage: '5 Exhibit Lab & Cek 3 Layar',
        detail:
          'Lima exhibit arsitektur interaktif di /lab plus pengecekan tampilan berulang di layar desktop, tablet, dan ponsel.',
      },
    ],
    outcomes: [
      'Sembilan rute aktif berjalan mulus dengan data terpusat dan perpindahan halaman tanpa reload.',
      'Seluruh catatan magang, organisasi, sertifikat, dan proyek ditulis apa adanya sesuai bukti nyata.',
      'Terus diuji di layar desktop, tablet, dan ponsel dengan dukungan aksesibilitas dan reduced-motion.',
    ],
    previewImage: '/images/aflan.jpeg',
    previewImageFit: 'cover',
    previewObjectPosition: '50% 18%',
    previewBg: '#211814',
    previewCaption: 'AFLAN DOSSIER — Situs personal dan ruang eksperimen di aflandossier.vercel.app.',
    featuredOnHome: false,
    liveUrl: 'https://aflandossier.vercel.app/',
    liveUrlLabel: 'aflandossier.vercel.app',
    liveRoute: '/lab',
  },
];

export interface SatuRuangMember {
  name: string;
  role: string;
  initials: string;
  photo: string;
  isAflan?: boolean;
}

export interface SatuRuangWorkflowStep {
  code: string;
  shortLabel: string;
  label: string;
}

export interface SatuRuangHighlight {
  id: string;
  badge: string;
  title: string;
  description: string;
  disclaimer?: string;
  externalUrl?: string;
  externalLabel?: string;
}

export interface SatuRuangLogoElement {
  name: string;
  meaning: string;
}

export interface SatuRuangStudioProfile {
  name: string;
  tagline: string;
  location: string;
  instagramHandle: string;
  instagramUrl: string;
  websiteUrl: string;
  companyProfilePdfUrl: string;
  companyProfileFileName: string;
  teamBannerImage: string;
  teamBannerCaption: string;
  logoElements: ReadonlyArray<SatuRuangLogoElement>;
  services: readonly string[];
  workflow: ReadonlyArray<SatuRuangWorkflowStep>;
  team: ReadonlyArray<SatuRuangMember>;
  highlights: ReadonlyArray<SatuRuangHighlight>;
}

export const satuRuangStudioProfile: SatuRuangStudioProfile = {
  name: 'Satu Ruang Creative',
  tagline: 'Satu Ruang, Banyak Ide, Satu Cerita',
  location: 'Purwokerto · Studio Kreatif Mahasiswa (Universitas Amikom Purwokerto)',
  instagramHandle: '@saturuang.creative',
  instagramUrl: 'https://www.instagram.com/saturuang.creative/',
  websiteUrl: 'https://saturuangcreative.framer.website/',
  companyProfilePdfUrl: '/docs/company-profile-satu-ruang-creative.pdf',
  companyProfileFileName: 'company-profile-satu-ruang-creative.pdf',
  teamBannerImage: '/images/studio/satu-ruang-team.jpg',
  teamBannerCaption: 'Tim inti Satu Ruang Creative — "Meet the Minds Behind the Creativity"',
  logoElements: [
    { name: 'Archways', meaning: 'Ruang kolaborasi terbuka bagi beragam gagasan.' },
    { name: 'Staircase', meaning: 'Pertumbuhan proses dan kualitas karya yang berkelanjutan.' },
    { name: 'Creative Sparks', meaning: 'Gagasan segar yang lahir dari diskusi tim.' },
  ],
  services: ['Web & UI/UX Design', 'Graphic Design & Visual Branding'],
  workflow: [
    { code: '01', shortLabel: 'Brief', label: 'Diskusi & Brief' },
    { code: '02', shortLabel: 'Rencana', label: 'Perencanaan' },
    { code: '03', shortLabel: 'Eksekusi', label: 'Eksekusi' },
    { code: '04', shortLabel: 'QC', label: 'Evaluasi & Serah Terima' },
  ],
  team: [
    {
      name: 'Lughri Wijaya Pamungkas',
      role: 'Project Manager',
      initials: 'LP',
      photo: '/images/studio/team-lughri.jpg',
    },
    {
      name: 'Aurayang Nyata Sahazika',
      role: 'Business Analyst',
      initials: 'AS',
      photo: '/images/studio/team-aurayang.jpg',
    },
    {
      name: 'Antonius Setiawan',
      role: 'Account Manager',
      initials: 'AN',
      photo: '/images/studio/team-antonius.jpg',
    },
    {
      name: "Aflan Mu'afa Dzulfiqar",
      role: 'Developer',
      initials: 'AM',
      photo: '/images/studio/team-aflan.jpg',
      isAflan: true,
    },
    {
      name: 'Najmal Fallah',
      role: 'Developer',
      initials: 'NF',
      photo: '/images/studio/team-najmal.jpg',
    },
  ],
  highlights: [
    {
      id: 'ruanghijau-nusantara',
      badge: 'SR-001 · 2026 · Prototipe',
      title: 'RuangHijau Nusantara (SR-001 · Prototipe)',
      description:
        'Prototipe landing page komunitas lingkungan dilengkapi simulator estimasi pengelolaan sampah.',
      disclaimer: 'Prototipe simulasi konsep — bukan data aktual.',
      externalUrl: 'https://prototype01.netlify.app/',
      externalLabel: 'prototype01.netlify.app',
    },
    {
      id: 'tech4fest-2026',
      badge: 'Identitas Visual · 2026',
      title: 'TECH4FEST 2026 — "TECH IN MOTION"',
      description:
        'Identitas visual acara meliputi main banner dan aset publikasi digital bersama mahasiswa TI Angkatan 24 & 25.',
    },
    {
      id: 'publikasi-cetak-lokal',
      badge: 'Cetak & Publikasi Lokal',
      title: 'Desa Jompo Kulon & UMKM Lokal',
      description:
        'Banner kegiatan masyarakat Desa Jompo Kulon (Musrenbangdes, Rakor TP PKK, Pembinaan Lembaga) serta materi visual UMKM lokal.',
    },
  ],
};

export function getProjectBySlug(slug: string): ProjectEntry | undefined {
  return projectsData.find((p) => p.slug === slug);
}
