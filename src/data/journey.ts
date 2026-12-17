export type JourneyCategory =
  | 'Pengalaman Profesional'
  | 'Organisasi'
  | 'Proyek & Studio'
  | 'Pendidikan';

export interface JourneyMilestone {
  id: string;
  chapter: string;
  periodLabel: string;
  isActive?: boolean;
  category: JourneyCategory;
  title: string;
  location: string;
  summary: string;
  highlights: string[];
}

export const journeyCategories: Array<'Semua' | JourneyCategory> = [
  'Semua',
  'Pengalaman Profesional',
  'Organisasi',
  'Proyek & Studio',
  'Pendidikan',
];

export const journeyMilestones: JourneyMilestone[] = [
  {
    id: 'intern-puskomedia',
    chapter: '01',
    periodLabel: 'Magang Kampus Berdampak',
    isActive: true,
    category: 'Pengalaman Profesional',
    title: 'Programmer Intern · PT Puskomedia Indonesia Kreatif',
    location: 'Purwokerto, Jawa Tengah',
    summary:
      'Mendukung ASIS Builder membantu sekolah dan yayasan memiliki website profesional tanpa menulis kode melalui perancangan serta evaluasi modul generator halaman berbasis templat (profil, kabar, kontak, dan halaman lembaga lainnya) yang cepat dan konsisten.',
    highlights: [
      'Merancang alur penerapan templat (template application flow) untuk halaman profil, kabar, kontak, dan halaman lembaga',
      'Mengembangkan pengisian data otomatis dari akun lembaga (institutional auto-hydration) agar identitas, kontak, dan statistik langsung terisi rapi di desktop, tablet, maupun ponsel',
      'Mengevaluasi 1.950 komponen Builder secara sistematis: 769 komponen terverifikasi sesuai standar (39.4%) dan 1.181 komponen lainnya didokumentasikan sebagai catatan perbaikan lengkap dengan bukti visual & rekomendasi tindak lanjut',
      'Mengasah analisis sistem, pengujian perangkat lunak berbasis bukti, dokumentasi teknis, serta kolaborasi tim produk nyata',
    ],
  },
  {
    id: 'hmpsti-kaderisasi',
    chapter: '02',
    periodLabel: '2025 – Sekarang',
    isActive: true,
    category: 'Organisasi',
    title: 'Kepala Bidang Kaderisasi · HMPSTI',
    location: 'Himpunan Mahasiswa Prodi Teknologi Informasi · Amikom Purwokerto',
    summary:
      'Memimpin Bidang Kaderisasi Himpunan Mahasiswa Program Studi Teknologi Informasi (HMPSTI) untuk mengoordinasikan pengembangan kapasitas anggota serta kolaborasi lintas pengurus.',
    highlights: [
      'Merancang dan mengawal program Bonding & Upgrading untuk penguatan soliditas dan keterampilan organisasi anggota',
      'Menjalankan Evaluasi Kinerja berkala guna menjaga kualitas pelaksanaan program kerja himpunan',
      'Mengoordinasikan penyelenggaraan Malam Keakraban (Makrab TI) bersama pengurus lintas bidang',
    ],
  },
  {
    id: 'satu-ruang-creative',
    chapter: '03',
    periodLabel: 'Studio Aktif',
    category: 'Proyek & Studio',
    title: 'Co-Founder, Developer & Visual Designer · SatuRuang Creative',
    location: 'Purwokerto · Digital & Visual Studio',
    summary:
      'Membangun studio kreatif digital SatuRuang Creative untuk perancangan antarmuka web (RuangHijau Nusantara & saturuangcreative.framer.website) sekaligus menangani pengiriman proyek klien end-to-end dengan tata kelola dokumen profesional.',
    highlights: [
      'Digital & Web Studio: Merancang sistem antarmuka, tata letak responsif, showcase saturuangcreative.framer.website, dan platform edukasi lingkungan RuangHijau Nusantara',
      'End-to-End Client Delivery: Mengerjakan proyek klien Bapak Indra Nurseto (Desa Jompo Kulon, Sokaraja) bersama tim lintas peran (Project Manager, Account Manager, Business Analyst, & Developer/Visual Designer)',
      'Disiplin Produksi 3 Hari Kerja: Mapping 1 (2 hari perancangan visual & maksimal 3 revisi minor berbasis PRD) dan Mapping 2 (1 hari pra-cetak CMYK 150–300 DPI, margin aman 3 cm, pencetakan fisik & QC)',
      'Tata Kelola Dokumen Penuh: Quotation, SPK, PRD, Form Revisi, Lisensi Eksklusif, Invoice, dan BAST',
    ],
  },
  {
    id: 'somasii-mobile-app',
    chapter: '04',
    periodLabel: 'Academic Final Project',
    category: 'Proyek & Studio',
    title: 'SOMASII · System Online Mahasiswa Sharing Items Information',
    location: 'Mobile Application · Flutter & Firebase',
    summary:
      'Merancang dan membangun aplikasi mobile Lost & Found kampus memakai Flutter, Dart, dan Firebase (Authentication, Cloud Firestore, Storage) yang terhubung ke kontak WhatsApp serta verifikasi klaim admin.',
    highlights: [
      'Pengembangan penuh aplikasi mobile kampus (Academic Final Project) berbasis Flutter & Dart',
      'Real-time CRUD pelaporan barang melalui Cloud Firestore serta penyimpanan foto barang di Firebase Storage',
      'Integrasi koordinasi langsung via WhatsApp dan verifikasi klaim kepemilikan oleh admin',
    ],
  },
  {
    id: 'tech4fest-committee',
    chapter: '05',
    periodLabel: 'Kepanitiaan Kampus',
    category: 'Organisasi',
    title: 'Panitia · TECH4FEST',
    location: 'Universitas Amikom Purwokerto',
    summary:
      'Mendukung persiapan operasional dan pelaksanaan kegiatan TECH4FEST secara kolaboratif bersama tim panitia lintas divisi.',
    highlights: [
      'Membantu persiapan teknis dan koordinasi pelaksanaan rangkaian kegiatan bersama tim panitia',
      'Menjaga komunikasi lintas divisi agar agenda berjalan sesuai jadwal dan kebutuhan peserta',
    ],
  },
  {
    id: 'amikom-purwokerto',
    chapter: '06',
    periodLabel: '2024 – Sekarang · Sem 5',
    isActive: true,
    category: 'Pendidikan',
    title: 'S1 Teknologi Informasi (TI24A) · Universitas Amikom Purwokerto',
    location: 'Fakultas Ilmu Komputer · Purwokerto, Jawa Tengah',
    summary:
      'Menempuh pendidikan sarjana S1 Teknologi Informasi (TI24A, Semester 5), Fakultas Ilmu Komputer, Universitas Amikom Purwokerto, sambil membangun Kompresor Media · BY AMDZ, meraih sertifikasi CCNA Cisco (Jul 2026), dan menerbitkan artikel pengabdian di JPMBA Vol. 3 No. 11 (2026).',
    highlights: [
      'Program Studi: S1 Teknologi Informasi (TI24A), Fakultas Ilmu Komputer · 2024 – Sekarang (Semester 5)',
      'Merilis studio web browser-lokal Kompresor Media · BY AMDZ (kompresor-media.vercel.app)',
      'Sertifikasi CCNA: Introduction to Networks · Cisco Networking Academy (Jul 2026)',
      'Publikasi JPMBA Vol. 3 No. 11 (2026, hal. 6496–6500 · Garuda): "Pelatihan Dasar Pemrograman Bahasa Python untuk Siswa SMP Muhammadiyah 1 Purwokerto"',
    ],
  },
  {
    id: 'pkl-gt-computer',
    chapter: '07',
    periodLabel: 'PKL SMK · 3 Bulan (Kelas XI)',
    category: 'Pengalaman Profesional',
    title: 'Technical Support & Hardware Specialist · GT Computer Purwokerto',
    location: 'GT Computer Purwokerto · SMK Wiworotomo Purwokerto',
    summary:
      'Menyelesaikan Praktik Kerja Lapangan (PKL) selama 3 bulan saat kelas XI SMK Wiworotomo Purwokerto di GT Computer Purwokerto, menangani diagnostik serta perbaikan hardware/software PC dan laptop, pengelolaan inventaris suku cadang, hingga konsultasi pengadaan unit pelanggan.',
    highlights: [
      'Diagnostik serta reparasi hardware & software PC dan laptop secara sistematis',
      'Manajemen inventaris suku cadang (spare parts) dan pencatatan kebutuhan komponen perbaikan',
      'Konsultasi teknis spesifikasi perangkat dan pendampingan pengadaan unit pelanggan',
      'Alumni SMK Wiworotomo Purwokerto · PKL SMK 3 Bulan (Kelas XI)',
    ],
  },
];
