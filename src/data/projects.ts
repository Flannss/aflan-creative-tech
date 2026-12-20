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
      'Alat kompresi dan peningkatan kualitas foto 2K–8K serta video 1080p HD yang berjalan lokal di browser',
    platform: 'Web Application · Media Engineering',
    category: 'Web Development',
    yearLabel: 'Live Production',
    verificationState: 'Verified Live Work',
    role: 'Creator & Frontend Engineer',
    contributionScope:
      'Saya merancang antarmuka dual mode foto dan video, menyusun alur pemrosesan 100% lokal di browser dengan akselerasi perangkat keras, dan menambahkan pembanding Before/After langsung tanpa unggah file ke server.',
    notableWork:
      'Mode RealPhoto 2K–8K dengan 9 alat perbaikan piksel dan 12 filter warna, serta studio Video 1080p HD BT.709 / Vlog HD 8,5 Mbps untuk berkas 4K 60fps berdurasi 30+ menit langsung di perangkat.',
    summary:
      'Aplikasi web kompresi dan perbaikan kualitas media di browser dengan mode Foto (RealPhoto 2K–8K) dan Video (1080p HD BT.709) — diproses 100% lokal tanpa unggah server dan tanpa watermark.',
    overview: [
      'Berawal dari rasa kurang nyaman saat harus mengunggah foto atau video pribadi ke situs kompresor daring yang sering lambat dan memberi watermark, saya membangun Kompresor Media · BY AMDZ (kompresor-media.vercel.app) agar semuanya cukup diproses langsung di perangkat sendiri.',
      'Di mode Foto, pengguna bisa mengolah hingga 9 berkas sekaligus (JPG, PNG, WebP, AVIF) memakai preset RealPhoto 2K hingga 8K, 9 alat perbaikan piksel, 12 filter warna, dan geser perbandingan Before/After untuk mengecek ketajaman sebelum disimpan.',
      'Di mode Video, alur lokalnya menangani hingga 5 berkas (MP4, MOV, WebM, MKV)—termasuk video 4K 60fps berdurasi lebih dari 30 menit—menuju keluaran 1080p HD BT.709 atau Vlog HD 8,5 Mbps, lengkap dengan 4 model penajaman, color grading, trim, audio, dan subtitle. Proses pengujian berulang di beberapa perangkat melatih saya menjaga memori browser tetap stabil tanpa unggah server maupun watermark.',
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
    title: 'SatuRuang Creative',
    subtitle:
      'Studio kecil web & desain visual yang dibangun bareng tim di Purwokerto dengan alur kerja klien yang rapi',
    platform: 'Web & Visual Studio',
    category: 'Web Development',
    yearLabel: 'Studio Aktif',
    verificationState: 'Live Studio Initiative',
    role: 'Co-Founder · Developer & Visual Designer',
    contributionScope:
      'Bersama tim pendiri, saya ikut merancang showcase studio (saturuangcreative.framer.website) dan web RuangHijau Nusantara, serta mengerjakan proyek klien dengan alur Mapping 3 hari kerja, standar pra-cetak CMYK 150–300 DPI, dan kelengkapan dokumen kerja.',
    notableWork:
      'Showcase studio & RuangHijau Nusantara, serta penyelesaian proyek klien Bapak Indra Nurseto (Desa Jompo Kulon, Sokaraja) lengkap dengan dokumen Quotation–SPK–PRD–BAST.',
    summary:
      'Studio kreatif dan digital di Purwokerto tempat saya ikut merancang web (RuangHijau Nusantara) sekaligus mengerjakan proyek klien bareng tim lewat alur Mapping 3 hari kerja dan dokumen kerja yang tertib.',
    overview: [
      'SatuRuang Creative lahir dari keinginan saya dan teman-teman di Purwokerto untuk punya ruang kerja bareng yang serius menggarap web dan desain visual. Di sini saya ikut berperan sebagai Co-Founder, Developer & Visual Designer—mulai dari merapikan situs resmi saturuangcreative.framer.website hingga membangun web edukasi lingkungan RuangHijau Nusantara yang responsif dengan kalkulator dampak interaktif.',
      'Waktu menangani proyek klien nyata untuk Bapak Indra Nurseto (Desa Jompo Kulon, Sokaraja), kami bekerja sebagai satu tim lintas peran bersama Project Manager, Account Manager, Business Analyst, dan rekan desainer/developer lain.',
      'Agar pengerjaan tidak molor dan ekspektasi klien jelas, kami membagi ritme menjadi 3 hari kerja: Mapping 1 (2 hari desain visual dengan batas 3 revisi minor mengacu PRD) dan Mapping 2 (1 hari persiapan pra-cetak CMYK 150–300 DPI, margin aman 3 cm, cetak fisik, dan cek mutu). Dari proyek ini saya belajar bahwa kerja desain yang baik selalu butuh dokumen yang jelas—mulai dari Quotation, SPK, PRD, Form Revisi, Dokumen Lisensi, Invoice, sampai BAST.',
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
        label: 'Showcase Studio & RuangHijau Nusantara',
        detail:
          'Menyusun tata letak web yang nyaman dibuka di desktop maupun HP untuk saturuangcreative.framer.website serta platform edukasi RuangHijau Nusantara.',
      },
      {
        label: 'Kerja Tim Lintas Peran pada Proyek Klien',
        detail:
          'Mengerjakan proyek Bapak Indra Nurseto (Desa Jompo Kulon, Sokaraja) bersama Project Manager, Account Manager, Business Analyst, dan sesama desainer/developer.',
      },
      {
        label: 'Mapping 3 Hari Kerja & Tertib Dokumen',
        detail:
          'Mapping 1 (2 hari desain + maks. 3 revisi minor sesuai PRD) dan Mapping 2 (1 hari pra-cetak CMYK 150–300 DPI, margin aman 3 cm, cetak fisik & QC) dilengkapi Quotation, SPK, PRD, Form Revisi, Dokumen Lisensi, Invoice, dan BAST.',
      },
    ],
    blueprintStages: [
      {
        step: '01 · SCOPE',
        stage: 'Quotation, SPK & PRD',
        detail:
          'Menyamakan kebutuhan klien bersama Project Manager, Account Manager, dan Business Analyst ke dalam Quotation, SPK, dan PRD.',
      },
      {
        step: '02 · MAPPING 1',
        stage: '2 Hari Desain & Maks. 3 Revisi',
        detail:
          'Merancang visual dan antarmuka mengacu PRD dengan batas maksimal 3 revisi minor yang tercatat rapi di Form Revisi.',
      },
      {
        step: '03 · MAPPING 2',
        stage: 'Pra-Cetak CMYK & QC Fisik',
        detail:
          'Menyiapkan file pra-cetak CMYK 150–300 DPI dengan margin aman 3 cm, mencetak fisik, lalu mengecek mutu akhir dalam 1 hari kerja.',
      },
      {
        step: '04 · HANDOVER',
        stage: 'Lisensi, Invoice & BAST',
        detail:
          'Serah terima hasil akhir bersama Dokumen Lisensi, Invoice, dan Berita Acara Serah Terima (BAST).',
      },
    ],
    outcomes: [
      'Merilis situs resmi saturuangcreative.framer.website dan platform web RuangHijau Nusantara bersama tim.',
      'Menyelesaikan proyek klien Bapak Indra Nurseto (Desa Jompo Kulon, Sokaraja) tepat dalam 3 hari kerja lewat alur Mapping 1 & Mapping 2.',
      'Membiasakan standar teknis pra-cetak CMYK 150–300 DPI (margin aman 3 cm, QC fisik) dan kelengkapan dokumen Quotation, SPK, PRD, Form Revisi, Dokumen Lisensi, Invoice, hingga BAST.',
    ],
    previewImage: '/images/satu-ruang-creative.png',
    previewImageFit: 'contain',
    previewObjectPosition: 'center',
    previewBg: '#33241C',
    previewCaption: 'SatuRuang Creative — Emblem resmi studio web dan visual Purwokerto.',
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
    yearLabel: 'Proyek Akademik',
    verificationState: 'Academic Final Project',
    verificationNotice:
      'Status proyek: Proyek Akhir Akademik (Academic Final Project) — aplikasi mobile kampus yang dibangun dan diuji di lingkungan pengembangan untuk mencatat, mencari, dan memverifikasi klaim barang hilang-temuan mahasiswa.',
    role: 'Mobile Application Developer (Academic Final Project)',
    contributionScope:
      'Membangun aplikasi mobile Flutter & Dart dengan autentikasi Firebase, Cloud Firestore untuk pencatatan laporan real-time, Firebase Storage untuk foto barang, tautan langsung ke WhatsApp, serta alur verifikasi klaim oleh admin.',
    summary:
      'Aplikasi mobile Lost & Found kampus (proyek akhir akademik) dengan pencatatan real-time di Cloud Firestore, kontak langsung WhatsApp, dan verifikasi klaim oleh admin.',
    overview: [
      'Di lingkungan kampus, kabar barang hilang atau barang temuan biasanya tercecer di grup chat dan cepat tenggelam. SOMASII (System Online Mahasiswa Sharing Items Information) saya bangun sebagai proyek akhir akademik untuk mengumpulkan laporan itu di satu aplikasi mobile yang ringkas.',
      'Menggunakan Flutter dan Dart, alur pencatatan serta pencarian dibuat sesederhana mungkin supaya mahasiswa tidak malas melapor. Di sisi backend, Firebase Authentication menjaga akses akun, Cloud Firestore menyimpan data laporan secara real-time, dan Firebase Storage menampung foto barang. Supaya serah terima lebih aman, pelapor dan pemilik bisa langsung menghubungi lewat WhatsApp dengan tahap verifikasi klaim oleh admin.',
    ],
    stack: ['Flutter', 'Dart', 'Firebase Authentication', 'Cloud Firestore', 'Firebase Storage', 'WhatsApp Integration'],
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
    yearLabel: 'PT Puskomedia · NDA',
    verificationState: 'Verified Experience · NDA',
    verificationNotice:
      'Kepatuhan NDA: Tangkapan layar di atas memakai halaman demo publik "Yayasan Contoh ASIS" agar data klien dan sistem internal PT Puskomedia tetap aman. Angka 1.950 komponen diperiksa (769 lolos standar, 1.181 catatan perbaikan) adalah catatan kerja aktual selama Magang Kampus Berdampak.',
    role: 'Programmer Intern · Template Flow & Software QA',
    contributionScope:
      'Sebagai bagian dari tim di PT Puskomedia Indonesia Kreatif, saya ikut merancang alur penerapan templat (profil, kabar, kontak, halaman lembaga), mengembangkan pengisian data otomatis dari akun lembaga, dan mengaudit 1.950 komponen Builder lengkap dengan tangkapan layar bukti.',
    notableWork:
      'Audit 1.950 komponen Builder: 769 lolos standar (39.4%) & 1.181 catatan perbaikan dengan bukti visual.',
    summary:
      'Kontribusi magang pada generator halaman templat tanpa ngoding untuk sekolah & yayasan — mencakup alur templat, pengisian otomatis data lembaga, dan audit QA 1.950 komponen.',
    overview: [
      'Banyak sekolah dan yayasan butuh website yang rapi tanpa harus menyentuh kode. Selama Magang Kampus Berdampak sebagai Programmer Intern di PT Puskomedia Indonesia Kreatif (Purwokerto), saya ikut mendukung tim pengembang ASIS Builder—sistem berbasis Laravel, PHP, Tailwind CSS, dan Alpine.js untuk membantu kebutuhan tersebut.',
      'Di sisi fitur, saya ikut menyusun alur penerapan templat (halaman profil, kabar, kontak, dan halaman lembaga lainnya) serta pengisian data otomatis dari akun lembaga supaya nama, kontak, dan statistik langsung terpasang rapi di desktop, tablet, dan ponsel.',
      'Bagian yang paling banyak mengasah ketelitian saya ada di pengujian QA: saya memeriksa 1.950 komponen Builder satu per satu. Hasilnya, 769 komponen dinyatakan sesuai standar (39.4%), sementara 1.181 komponen sisanya saya catat sebagai laporan perbaikan lengkap dengan bukti visual dan saran tindak lanjut agar mudah diperbaiki tim developer.',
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
          'Memeriksa 1.950 komponen satu per satu: 769 lolos standar (39.4%), dan 1.181 temuan didokumentasikan beserta tangkapan layar serta saran perbaikan untuk tim developer.',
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
          '769 komponen terverifikasi sesuai standar (39.4%) dan 1.181 catatan perbaikan bergambar diserahkan ke tim pengembang (NDA).',
      },
    ],
    outcomes: [
      'Alur penerapan templat (profil, kabar, kontak, halaman lembaga) membantu operator sekolah menyusun situs tanpa menyentuh kode.',
      'Pengisian otomatis dari akun lembaga membuat identitas, kontak, dan statistik langsung tampil rapi lintas desktop, tablet, dan ponsel.',
      'Audit 1.950 komponen selesai terdokumentasi: 769 lolos standar (39.4%) dan 1.181 catatan perbaikan bergambar untuk tim developer.',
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
    subtitle: 'Web portofolio 9 halaman, 5 alat Studio Lab, dan ruang eksperimen antarmuka React/TypeScript',
    platform: 'Web Application',
    category: 'Web Development',
    yearLabel: 'Live Production',
    verificationState: 'Verified Live Work',
    role: 'Web Developer & UI Engineer (Proyek Pribadi)',
    contributionScope:
      'Saya bangun sendiri dari awal memakai React, TypeScript, Tailwind CSS, dan Framer Motion—lengkap dengan 5 alat interaktif di Studio Lab, 5 game ringan di browser, dan pengujian lintas ukuran layar.',
    summary:
      'Situs personal 9 halaman di aflandossier.vercel.app tempat saya merangkum karya, catatan belajar, 5 alat uji di Studio Lab, dan eksperimen antarmuka yang terus saya perbaiki.',
    overview: [
      'Situs ini saya buat bukan sekadar sebagai daftar tautan, melainkan ruang praktik langsung untuk menguji semua hal yang saya pelajari di tampilan web dan QA—mulai dari keterbacaan tipografi, palet cokelat hangat yang tenang, sampai kelancaran gulir 60–120 FPS.',
      'Seluruh datanya dipisahkan rapi ke file TypeScript supaya mudah dicek ulang faktanya, dilengkapi form kontak langsung ke inbox, pratinjau CV PDF, 5 alat nyata di Studio Lab, serta 5 game ringan yang ikut menguji performa interaksi browser.',
    ],
    stack: ['React.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Vite', 'HTML & CSS'],
    architectureFocus: [
      {
        label: '9 Rute & Data TypeScript Terpusat',
        detail:
          'Data profil, proyek, keahlian, perjalanan, sertifikasi, dan kontak dipisah ke modul TypeScript agar konsisten dan gampang diperbarui.',
      },
      {
        label: '5 Alat Nyata di Studio Lab & Gerak Ringan',
        detail:
          'Transisi Framer Motion berbasis GPU 60–120 FPS serta 5 alat interaktif di /lab (QA X-Ray Loupe, Kompresor WebP, Studio Kurva & Spring, Audit Kontras WCAG, dan Kartu 3D) yang patuh pada prefers-reduced-motion.',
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
        stage: 'Palet Hangat & Kertas Editorial',
        detail:
          'Palet Warm Brown 10-nada, tekstur kertas offscreen ringan, dan hirarki serif–sans–mono yang tenang dibaca.',
      },
      {
        step: '03 · MOTION',
        stage: 'Transisi Ringan 60–120 FPS',
        detail:
          'Perpindahan antar-9 rute dengan prefetch otomatis, tirai adaptif, dan animasi GPU yang menghormati reduced-motion.',
      },
      {
        step: '04 · QA & LAB',
        stage: '5 Alat Lab & Cek 3 Layar',
        detail:
          'Lima alat uji browser di /lab plus pengecekan tampilan berulang di layar desktop, tablet, dan ponsel.',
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

export function getProjectBySlug(slug: string): ProjectEntry | undefined {
  return projectsData.find((p) => p.slug === slug);
}
