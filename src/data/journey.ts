export type JourneyCategory =
  | 'Pengalaman Profesional'
  | 'Pendidikan'
  | 'Proyek & Studio'
  | 'Latar Belakang';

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
  'Proyek & Studio',
  'Pendidikan',
  'Latar Belakang',
];

export const journeyMilestones: JourneyMilestone[] = [
  {
    id: 'intern-puskomedia',
    chapter: '01',
    periodLabel: 'Sep 2026 – Sedang Berjalan',
    isActive: true,
    category: 'Pengalaman Profesional',
    title: 'Programmer Intern · PT Puskomedia Indonesia Kreatif',
    location: 'Purwokerto, Indonesia',
    summary:
      'Menjalani magang aktif sebagai Programmer Intern dengan tanggung jawab utama pada Software Evaluation, Functional Testing, pelacakan bug, dan System Requirement Analysis bagi alur kerja ASIS Builder.',
    highlights: [
      'Peran: Programmer Intern di PT Puskomedia Indonesia Kreatif (Sep 2026 – Sedang Berjalan)',
      'Fokus utama: Software Evaluation, Functional Testing & System Requirement Analysis',
      'Mengevaluasi alur kerja ASIS Builder (Website Template Page Generator) dan menyusun rekomendasi perbaikan berbasis bukti pengujian',
    ],
  },
  {
    id: 'satu-ruang-creative',
    chapter: '02',
    periodLabel: 'Studio Aktif',
    category: 'Proyek & Studio',
    title: 'Co-Founder & Web Developer · SatuRuangCreative',
    location: 'Student-Built Creative & Digital Studio',
    summary:
      'Mendirikan studio kreatif digital mahasiswa ("Satu Ruang, Banyak Ide, Satu Cerita") sekaligus menangani perancangan UI/UX, tata letak responsif, dan implementasi frontend.',
    highlights: [
      'Peran: Co-Founder & Web Developer untuk kolaborasi desain dan implementasi web',
      'Karya utama: Platform web "RuangHijau Nusantara" (edukasi lingkungan & kalkulator dampak interaktif)',
      'Live showcase studio tersedia di saturuangcreative.framer.website',
    ],
  },
  {
    id: 'somasii-mobile-app',
    chapter: '03',
    periodLabel: 'Academic Final Project',
    category: 'Proyek & Studio',
    title: 'SOMASII · System Online Mahasiswa Sharing Items Information',
    location: 'Mobile Application · Flutter & Firebase',
    summary:
      'Merancang dan membangun aplikasi mobile Lost & Found kampus memakai Flutter, Dart, dan Firebase (Authentication, Cloud Firestore, Storage) yang terhubung ke kontak WhatsApp serta verifikasi klaim admin.',
    highlights: [
      'Peran & Lingkup: Pengembang Aplikasi Mobile (Academic Final Project) untuk lingkungan kampus',
      'Real-time CRUD pelaporan melalui Cloud Firestore & media barang di Firebase Storage',
      'Integrasi kontak langsung via WhatsApp dan sistem verifikasi klaim kepemilikan oleh admin',
    ],
  },
  {
    id: 'amikom-purwokerto',
    chapter: '04',
    periodLabel: 'Studi Sarjana · TI24A',
    category: 'Pendidikan',
    title: 'S1 Teknologi Informasi (TI24A) · Universitas Amikom Purwokerto',
    location: 'Purwokerto, Indonesia',
    summary:
      'Menempuh pendidikan sarjana S1 Teknologi Informasi (TI24A) di Universitas Amikom Purwokerto sekaligus merilis aplikasi web Kompresor Media · BY AMDZ, meraih sertifikasi CCNA Cisco (Jul 2026), dan menerbitkan artikel "Pelatihan Dasar Pemrograman Bahasa Python untuk Siswa SMP Muhammadiyah 1 Purwokerto" di JPMBA Vol. 3 No. 11 (2026).',
    highlights: [
      'Program Studi: S1 Teknologi Informasi (TI24A), Universitas Amikom Purwokerto',
      'Merilis studio web browser-lokal Kompresor Media · BY AMDZ (kompresor-media.vercel.app)',
      'Sertifikasi CCNA: Introduction to Networks · Cisco Networking Academy (Jul 2026)',
      'Publikasi JPMBA Vol. 3 No. 11 (2026, hal. 6496–6500 · Garuda): "Pelatihan Dasar Pemrograman Bahasa Python untuk Siswa SMP Muhammadiyah 1 Purwokerto"',
    ],
  },
  {
    id: 'pkl-gt-computer',
    chapter: '05',
    periodLabel: 'PKL SMK · 3 Bulan (Kelas XI)',
    category: 'Pengalaman Profesional',
    title: 'Technical Support & Hardware Specialist · GT Computer Purwokerto',
    location: 'GT Computer Purwokerto · SMK Wiworotomo Purwokerto',
    summary:
      'Menyelesaikan PKL selama 3 bulan saat kelas XI SMK Wiworotomo Purwokerto di GT Computer Purwokerto, menangani diagnostik serta perbaikan hardware/software PC dan laptop, pengelolaan inventaris suku cadang, hingga konsultasi pengadaan unit pelanggan.',
    highlights: [
      'Diagnostik serta reparasi hardware & software PC dan laptop secara sistematis',
      'Manajemen inventaris suku cadang (spare parts) dan pencatatan kebutuhan komponen perbaikan',
      'Konsultasi teknis spesifikasi perangkat dan pendampingan pengadaan unit pelanggan',
      'Program PKL SMK (3 Bulan, Kelas XI) · Alumni SMK Wiworotomo Purwokerto',
    ],
  },
  {
    id: 'roots-tangerang',
    chapter: '06',
    periodLabel: '2 Desember 2005',
    category: 'Latar Belakang',
    title: 'Akar Perjalanan · Tangerang ke Purwokerto',
    location: 'Tangerang · Purwokerto, Indonesia',
    summary:
      'Lahir di Tangerang sebelum menyelesaikan pendidikan kejuruan di SMK Wiworotomo Purwokerto dan melanjutkan studi S1 Teknologi Informasi di Universitas Amikom Purwokerto.',
    highlights: [
      'Tempat lahir terverifikasi: Tangerang, Indonesia (2 Desember 2005)',
      'Pendidikan Menengah: Alumni SMK Wiworotomo Purwokerto',
      'Domisili saat ini: Purwokerto, Jawa Tengah, Indonesia',
    ],
  },
];
