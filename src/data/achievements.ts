export type AchievementCategory =
  | 'Sertifikasi'
  | 'Publikasi Ilmiah'
  | 'Pengalaman Profesional'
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
      'Menyelesaikan sertifikasi kompetensi jaringan komputer dasar melalui Cisco Networking Academy pada Juli 2026.',
    details:
      'Mencakup pemahaman arsitektur jaringan, protokol komunikasi TCP/IP, pengalamatan IPv4/IPv6, konfigurasi perangkat jaringan dasar, serta prinsip keamanan dan konektivitas infrastruktur.',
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
      "Artikel pengabdian kepada masyarakat yang ditulis oleh Aflan Mu'afa Dzulfiqar (Corresponding Author) bersama tim Universitas Amikom Purwokerto, terbit di Jurnal Pengabdian Masyarakat Bangsa (JPMBA), Volume 3, No. 11, Tahun 2026, hal. 6496–6500 (e-ISSN 2987-0135), terindeks Garuda.",
    details:
      'Kegiatan di Laboratorium Komputer SMP Muhammadiyah 1 Purwokerto bersama sekitar 15 siswa kelas VII melalui penyampaian teori, praktik langsung, dan pendampingan IDE Thonny—mencakup pengenalan Python, program Hello World, variabel, tipe data, input pengguna (biodata), serta sesi reward challenge untuk melatih berpikir logis dan literasi digital.',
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
    title: 'Programmer Intern · Software Evaluation & Testing',
    issuer: 'PT Puskomedia Indonesia Kreatif',
    dateLabel: 'Sep 2026 – Sedang Berjalan',
    status: 'Milestone Terverifikasi',
    summary:
      'Menjalani magang aktif sebagai Programmer Intern dengan fokus pada Software Evaluation, Functional Testing, Bug Identification, dan System Requirement Analysis.',
    details:
      'Menjalankan uji fungsional harian dan menulis saran perbaikan untuk sistem ASIS Builder sesuai aturan NDA perusahaan.',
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
      'Menyelesaikan Praktik Kerja Lapangan selama 3 bulan pada kelas XI SMK Wiworotomo Purwokerto di GT Computer Purwokerto.',
    details:
      'Menangani diagnostik dan reparasi hardware maupun software PC & laptop, manajemen inventaris suku cadang (spare parts), serta konsultasi teknis dan pengadaan unit pelanggan.',
  },
  {
    id: 'amikom-ti-study',
    code: 'EDU-01',
    category: 'Akademik',
    title: 'Mahasiswa S1 Teknologi Informasi (TI24A)',
    issuer: 'Universitas Amikom Purwokerto · Alumni SMK Wiworotomo Purwokerto',
    dateLabel: 'Studi Aktif',
    status: 'Milestone Terverifikasi',
    summary:
      'Menempuh pendidikan sarjana pada Program Studi S1 Teknologi Informasi (TI24A) di Universitas Amikom Purwokerto sebagai alumni SMK Wiworotomo Purwokerto.',
    details:
      'Membangun fondasi formal di bidang Web Development, Mobile Application Development, UI/UX Design, jaringan komputer, Software Quality Assurance, dan orkestrasi ekosistem AI.',
  },
];
