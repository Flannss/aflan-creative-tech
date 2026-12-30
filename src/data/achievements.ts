export type AchievementCategory =
  | 'Sertifikasi'
  | 'Publikasi Ilmiah'
  | 'Pengalaman Profesional'
  | 'Organisasi'
  | 'Akademik';

export interface AchievementMetadataNote {
  label: string;
  value: string;
}

export interface AchievementDocument {
  id: string;
  label: string;
  subtitle: string;
  dateLabel: string;
  url: string;
  fileName: string;
}

export interface AchievementEntry {
  id: string;
  code: string;
  category: AchievementCategory;
  title: string;
  issuer: string;
  dateLabel: string;
  status: 'Kredensial Terverifikasi' | 'Publikasi Terindeks' | 'Milestone Terverifikasi';
  summary: string;
  details: string;
  certificateUrl?: string;
  certificateFileName?: string;
  documents?: ReadonlyArray<AchievementDocument>;
  externalUrl?: string;
  externalLabel?: string;
  metadataNotes?: ReadonlyArray<AchievementMetadataNote>;
}

export const achievementCategories: Array<'Semua' | AchievementCategory> = [
  'Semua',
  'Sertifikasi',
  'Publikasi Ilmiah',
  'Pengalaman Profesional',
  'Organisasi',
  'Akademik',
];

export const achievementsData: AchievementEntry[] = [
  {
    id: 'cisco-ccna-intro-networks',
    code: 'CERT-01',
    category: 'Sertifikasi',
    title: 'CCNA: Introduction to Networks',
    issuer: 'Cisco Networking Academy',
    dateLabel: 'Juli 2026',
    status: 'Kredensial Terverifikasi',
    summary:
      'Menyelesaikan sertifikasi dasar jaringan komputer lewat Cisco Networking Academy pada Juli 2026.',
    details:
      'Lewat kelas ini saya makin paham cara kerja jaringan di balik aplikasi yang biasa saya bangun—mulai dari arsitektur TCP/IP, pengalamatan IPv4/IPv6, konfigurasi perangkat dasar, sampai prinsip konektivitas dan keamanan awal.',
    certificateUrl: '/certificates/cisco-ccna-aflan.pdf',
    certificateFileName: "cisco_Aflan Mu'afa Dzulfiqar.pdf",
  },
  {
    id: 'publikasi-pengabdian-garuda',
    code: 'PUB-01',
    category: 'Publikasi Ilmiah',
    title:
      'Pelatihan Dasar Pemrograman Bahasa Python untuk Siswa SMP Muhammadiyah 1 Purwokerto',
    issuer: 'Jurnal Pengabdian Masyarakat Bangsa (JPMBA)',
    dateLabel: 'Vol. 3 No. 11 · 2026',
    status: 'Publikasi Terindeks',
    summary:
      'Artikel pengabdian masyarakat sebagai Corresponding Author bersama tim Amikom Purwokerto, terbit di JPMBA Vol. 3 No. 11 (2026, hal. 6496–6500, e-ISSN 2987-0135) dan terindeks Garuda.',
    details:
      'Di Laboratorium Komputer SMP Muhammadiyah 1 Purwokerto, kami mendampingi sekitar 15 siswa kelas VII belajar dasar Python lewat IDE Thonny—dari Hello World, variabel, tipe data, input biodata, sampai tantangan kecil. Mengajar dari nol bikin saya belajar menjelaskan konsep teknis dengan bahasa yang sederhana.',
    certificateUrl:
      '/publications/jpmba-pelatihan-python-smp-muhammadiyah-1-purwokerto.pdf',
    certificateFileName:
      'jpmba-pelatihan-python-smp-muhammadiyah-1-purwokerto.pdf',
    externalUrl:
      'https://jurnalpengabdianmasyarakatbangsa.com/index.php/jpmba/article/view/3829',
    externalLabel: 'Baca di Jurnal JPMBA',
    metadataNotes: [
      {
        label: 'Penulis & Afiliasi',
        value:
          "Aflan Mu'afa Dzulfiqar (Corresponding Author), Anggun Maula Khusna, Atainanur Hifdil Birri, Muhammad Bagus, Antonius Setiawan · Universitas Amikom Purwokerto",
      },
      {
        label: 'Edisi & Halaman',
        value: 'JPMBA Vol. 3, No. 11 (2026) · Hal. 6496–6500 · e-ISSN 2987-0135',
      },
      {
        label: 'Fokus Pelatihan',
        value:
          'Bahasa Python & IDE Thonny (variabel, tipe data, input pengguna) untuk ~15 siswa kelas VII SMP Muhammadiyah 1 Purwokerto',
      },
      {
        label: 'Lisensi Terbuka',
        value: 'Creative Commons Attribution 4.0 International (CC-BY 4.0)',
      },
    ],
  },
  {
    id: 'puskomedia-internship',
    code: 'EXP-01',
    category: 'Pengalaman Profesional',
    title: 'Programmer Intern · Pengembangan ASIS Builder & UI QA',
    issuer: 'PT Puskomedia Indonesia Kreatif · Purwokerto',
    dateLabel: 'Magang Kampus Berdampak',
    status: 'Kredensial Terverifikasi',
    summary:
      'Mengikuti magang untuk memperdalam pemrograman nyata di jalur pengembangan ASIS Builder—ikut merancang alur templat halaman, isi otomatis data lembaga, serta pengujian kestabilan komponen bersama tim developer.',
    details:
      'Dari magang ini saya melihat langsung bagaimana produk dipakai operator sekolah dan yayasan sehari-hari—detail kecil seperti jarak elemen, data kosong, atau tampilan di layar HP ternyata sangat menentukan. Sertifikat resmi dari mitra dapat dibuka langsung, sementara data internal proyek tetap dijaga sesuai NDA.',
    certificateUrl: '/docs/sertifikat-magang-puskomedia-aflan.pdf',
    certificateFileName: 'sertifikat-magang-puskomedia-aflan.pdf',
    metadataNotes: [
      {
        label: 'Mitra Industri',
        value: 'PT Puskomedia Indonesia Kreatif (Purwokerto) · Magang Kampus Berdampak',
      },
      {
        label: 'Bukti Resmi',
        value: 'Sertifikat Magang dari Mitra (PDF terlampir · NDA sistem internal tetap dijaga)',
      },
    ],
  },
  {
    id: 'hmpsti-kaderisasi',
    code: 'ORG-01',
    category: 'Organisasi',
    title: 'Kepala Bidang Kaderisasi · HMPSTI',
    issuer: 'Himpunan Mahasiswa Program Studi Teknologi Informasi · Amikom Purwokerto',
    dateLabel: 'Periode 2026/2027',
    status: 'Kredensial Terverifikasi',
    summary:
      'Dipercaya mengoordinasi Bidang Kaderisasi HMPSTI bersama 3 staff dan 4 anggota aktif, dengan peran utama di balik layar untuk penyusunan struktur tim, konsep dasar, dan pendampingan persiapan proker.',
    details:
      'Tiga program kerja resmi bidang berjalan bersama panitia: Bonding & Upgrading HMPSTI 2026 (12 April 2026 · Vila Gudel Baturraden) untuk kekompakan pengurus, Forum Evaluasi Kinerja HMPSTI dengan tata tertib diskusi objektif tanpa menyerang pribadi, dan Malam Keakraban TI 2026 "ITERATION" (17–18 Oktober 2026 · Villa Symphony Baturraden) bersama Kaprodi TI, Pembina HMPSTI, serta 7 divisi aktif di bawah Ketua Pelaksana Daffa Maulana & Wakil Dzikri Kridantama.',
    certificateUrl: '/docs/sertifikat-bonding-upgrading-hmpsti-2026.pdf',
    certificateFileName: 'sertifikat-bonding-upgrading-hmpsti-2026.pdf',
    documents: [
      {
        id: 'hmpsti-bonding-upgrading-2026',
        label: 'Sertifikat Bonding & Upgrading 2026',
        subtitle: '12 April 2026 · Vila Gudel Baturraden',
        dateLabel: '12 April 2026',
        url: '/docs/sertifikat-bonding-upgrading-hmpsti-2026.pdf',
        fileName: 'sertifikat-bonding-upgrading-hmpsti-2026.pdf',
      },
      {
        id: 'hmpsti-makrab-iteration-2026',
        label: 'Sertifikat Makrab ITERATION 2026',
        subtitle: '17–18 Oktober 2026 · Villa Symphony Baturraden',
        dateLabel: '17–18 Oktober 2026',
        url: '/docs/sertifikat-makrab-iteration-hmpsti-2026.pdf',
        fileName: 'sertifikat-makrab-iteration-hmpsti-2026.pdf',
      },
    ],
    metadataNotes: [
      {
        label: 'Tim Aktif Bidang',
        value: '8 Orang (1 Kepala Bidang, 3 Staff, 4 Anggota Aktif)',
      },
      {
        label: 'Dokumen Arsip',
        value: '2 Sertifikat Kegiatan Terverifikasi (Bonding & Upgrading 2026 · Makrab ITERATION 2026)',
      },
    ],
  },
  {
    id: 'gt-computer-pkl',
    code: 'EXP-02',
    category: 'Pengalaman Profesional',
    title: 'Technical Support & Hardware Specialist (PKL SMK)',
    issuer: 'GT Computer Purwokerto · SMK Wiworotomo Purwokerto',
    dateLabel: 'PKL SMK · 3 Bulan',
    status: 'Milestone Terverifikasi',
    summary:
      'Menjalani Praktik Kerja Lapangan 3 bulan saat kelas XI SMK Wiworotomo Purwokerto di GT Computer Purwokerto.',
    details:
      'Pengalaman pertama bekerja langsung dengan perangkat dan pelanggan nyata: mengecek kerusakan hardware maupun software PC dan laptop, merapikan stok suku cadang, sampai membantu menjelaskan spesifikasi unit sesuai kebutuhan pembeli.',
  },
  {
    id: 'amikom-ti-study',
    code: 'EDU-01',
    category: 'Akademik',
    title: 'Mahasiswa S1 Teknologi Informasi (TI24A · Semester 5)',
    issuer: 'Fakultas Ilmu Komputer · Universitas Amikom Purwokerto',
    dateLabel: '2024–Sekarang · Semester 5',
    status: 'Milestone Terverifikasi',
    summary:
      'Sedang menempuh kuliah S1 Teknologi Informasi (TI24A, Semester 5) di Universitas Amikom Purwokerto selepas lulus dari SMK Wiworotomo Purwokerto.',
    details:
      'Di kampus saya memperdalam pengembangan web, aplikasi mobile (Flutter & Firebase), basis data MySQL, Software Quality Assurance, jaringan komputer (CCNA), serta dasar cybersecurity dan kriptografi.',
  },
];
