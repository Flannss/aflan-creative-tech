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
    dateLabel: 'Jul 2026',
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
      "Artikel pengabdian masyarakat yang saya tulis sebagai Corresponding Author bersama tim Universitas Amikom Purwokerto, terbit di JPMBA Vol. 3 No. 11 (2026, hal. 6496–6500, e-ISSN 2987-0135) dan terindeks Garuda.",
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
    title: 'Programmer Intern · ASIS Builder & Audit 1.950 Komponen QA',
    issuer: 'PT Puskomedia Indonesia Kreatif · Magang Kampus Berdampak',
    dateLabel: 'Magang Kampus Berdampak · Purwokerto',
    status: 'Milestone Terverifikasi',
    summary:
      'Ikut merancang alur penerapan templat dan pengisian data otomatis lembaga di ASIS Builder, sekaligus memeriksa 1.950 komponen satu per satu (769 lolos standar, 1.181 catatan perbaikan bergambar).',
    details:
      'Dari magang ini saya melihat langsung bagaimana produk dipakai operator sekolah dan yayasan sehari-hari—detail kecil seperti jarak elemen, data kosong, atau tampilan di layar HP ternyata sangat menentukan. Seluruh dokumentasi proyek dijaga sesuai NDA perusahaan.',
  },
  {
    id: 'hmpsti-kaderisasi',
    code: 'ORG-01',
    category: 'Organisasi',
    title: 'Kepala Bidang Kaderisasi · HMPSTI',
    issuer: 'Himpunan Mahasiswa Program Studi Teknologi Informasi · Amikom Purwokerto',
    dateLabel: '2025 – Sekarang',
    status: 'Milestone Terverifikasi',
    summary:
      'Mengurus program kaderisasi, pengembangan anggota, dan ritme kerja bareng lintas pengurus di HMPSTI.',
    details:
      'Bersama tim pengurus, saya ikut menyiapkan Bonding & Upgrading, Evaluasi Kinerja berkala, dan Malam Keakraban (Makrab TI), selain pernah membantu kepanitiaan TECH4FEST. Banyak pelajaran soal komunikasi tim dan menjaga komitmen bareng.',
  },
  {
    id: 'gt-computer-pkl',
    code: 'EXP-02',
    category: 'Pengalaman Profesional',
    title: 'Technical Support & Hardware Specialist (PKL SMK)',
    issuer: 'GT Computer Purwokerto · SMK Wiworotomo Purwokerto',
    dateLabel: 'PKL 3 Bulan · Kelas XI',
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
    dateLabel: '2024 – Sekarang',
    status: 'Milestone Terverifikasi',
    summary:
      'Sedang menempuh kuliah S1 Teknologi Informasi (TI24A, Semester 5) di Universitas Amikom Purwokerto selepas lulus dari SMK Wiworotomo Purwokerto.',
    details:
      'Di kampus saya memperdalam pengembangan web, aplikasi mobile (Flutter & Firebase), basis data MySQL, Software Quality Assurance, jaringan komputer (CCNA), serta dasar cybersecurity dan kriptografi.',
  },
];
