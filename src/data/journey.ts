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
  takeaway: string;
  tags: readonly string[];
  highlights: string[];
}

export interface ProkerPhoto {
  src: string;
  alt: string;
  caption: string;
}

export interface KaderisasiProker {
  id: 'bonding-upgrading' | 'forum-evaluasi' | 'makrab-iteration';
  code: string;
  tabLabel: string;
  eventType: string;
  title: string;
  dateLocation: string;
  participants: string;
  purpose: string;
  activities: readonly string[];
  aflanRoleTitle: string;
  aflanRoleNote: string;
  extraLabel: string;
  extraNote: string;
  photos: ReadonlyArray<ProkerPhoto>;
}

export interface KaderisasiTeamGroup {
  roleLabel: string;
  countLabel: string;
  members: ReadonlyArray<{
    name: string;
    isAflan?: boolean;
  }>;
}

export interface KaderisasiDossier {
  period: string;
  organization: string;
  roleTitle: string;
  roleSummary: string;
  totalActiveMembers: number;
  teamGroups: ReadonlyArray<KaderisasiTeamGroup>;
  prokers: ReadonlyArray<KaderisasiProker>;
}

export const kaderisasiDossier: KaderisasiDossier = {
  period: 'Periode 2026/2027',
  organization: 'Bidang Kaderisasi HMPSTI — Universitas Amikom Purwokerto',
  roleTitle: 'Kepala Bidang Kaderisasi · Penanggung Jawab Acara',
  roleSummary:
    'Dipercaya mengoordinasi Bidang Kaderisasi HMPSTI bersama 3 staff dan 4 anggota aktif. Peran saya lebih banyak di balik layar—membantu menyusun struktur tim, merapikan konsep dasar kegiatan, mengawasi persiapan, dan turun membantu seperlunya agar rekan-rekan panitia bisa menjalankan acara dengan tenang.',
  totalActiveMembers: 8,
  teamGroups: [
    {
      roleLabel: 'Kepala Bidang',
      countLabel: '1 Orang',
      members: [{ name: "Aflan Mu'afa Dzulfiqar", isAflan: true }],
    },
    {
      roleLabel: 'Staff Kaderisasi',
      countLabel: '3 Orang',
      members: [
        { name: 'Ibnu Hafiz Asqolani' },
        { name: 'Dzikri Kridantama' },
        { name: 'Nihlatul Jannah' },
      ],
    },
    {
      roleLabel: 'Anggota Aktif',
      countLabel: '4 Orang',
      members: [
        { name: 'Daffa Maulana Akhmad Muzakki' },
        { name: 'Muhammad Hanif Albana' },
        { name: 'Fahri Muflihun Ridwan Hidayatullah' },
        { name: 'Aufiatu Risqiyah Nurainun Qolbu' },
      ],
    },
  ],
  prokers: [
    {
      id: 'bonding-upgrading',
      code: '01',
      tabLabel: '01 · Bonding & Upgrading',
      eventType: 'Internal Pengurus',
      title: 'Bonding & Upgrading HMPSTI 2026',
      dateLocation: '12 April 2026, 08.00–15.00 WIB · Vila Gudel Baturraden',
      participants: '±22 Pengurus HMPSTI',
      purpose:
        'Mempererat kekompakan pengurus dan menyegarkan dasar kepemimpinan serta tata kelola organisasi.',
      activities: [
        'Materi leadership & keorganisasian',
        'Refleksi antar bidang pengurus',
        'Fun games kolaboratif (tebak gaya, segitiga, eja kata, estafet powder)',
      ],
      aflanRoleTitle: 'Peran Aflan (Di Balik Layar)',
      aflanRoleNote:
        'Ikut membantu menyusun alur dasar acara, briefing lokasi bersama tim, serta mendampingi persiapan agar panitia pelaksana bisa bekerja tenang.',
      extraLabel: 'Catatan Evaluasi Jujur',
      extraNote:
        'Suasana fun games sukses mencairkan keakraban, sementara partisipasi di sesi materi menjadi catatan agar forum berikutnya lebih interaktif.',
      photos: [
        {
          src: '/images/journey/bonding-upgrading-1.jpg',
          alt: 'Dokumentasi kegiatan Bonding & Upgrading HMPSTI 2026 di Vila Gudel Baturraden',
          caption: 'Sesi kebersamaan pengurus HMPSTI di Vila Gudel Baturraden',
        },
        {
          src: '/images/journey/bonding-upgrading-2.jpg',
          alt: 'Dokumentasi sesi fun games dan interaksi Bonding & Upgrading HMPSTI 2026',
          caption: 'Rangkaian materi ringan dan fun games antar pengurus',
        },
      ],
    },
    {
      id: 'forum-evaluasi',
      code: '02',
      tabLabel: '02 · Forum Evaluasi',
      eventType: 'Evaluasi Berkala',
      title: 'Forum Evaluasi Kinerja HMPSTI',
      dateLocation: 'Periode 2026/2027 · Sekretariat HMPSTI / Ruang Kelas',
      participants: 'Seluruh Pengurus HMPSTI',
      purpose:
        'Ruang evaluasi terbuka untuk meninjau capaian program kerja tiap bidang secara objektif dan konstruktif.',
      activities: [
        'Diskusi terarah tanpa menyerang pribadi (no personal attack)',
        'Izin bicara teratur lewat moderator forum',
        'Alokasi waktu terukur (±2 menit per tanggapan) berfokus pada perbaikan kinerja',
      ],
      aflanRoleTitle: 'Peran Aflan (Di Balik Layar)',
      aflanRoleNote:
        'Membantu menyusun tata tertib forum—termasuk aturan diskusi objektif tanpa menyerang pribadi dan batas waktu tanggapan—supaya evaluasi tetap kondusif.',
      extraLabel: 'Tata Tertib Kunci',
      extraNote:
        'Masukan difokuskan ke alur kerja dan solusi perbaikan proker sehingga tiap bidang nyaman menyampaikan kendala lapangan.',
      photos: [
        {
          src: '/images/journey/forum-evaluasi-1.jpg',
          alt: 'Dokumentasi Forum Evaluasi Kinerja HMPSTI periode 2026/2027',
          caption: 'Forum evaluasi kinerja terbuka lintas bidang pengurus HMPSTI',
        },
      ],
    },
    {
      id: 'makrab-iteration',
      code: '03',
      tabLabel: '03 · Makrab ITERATION',
      eventType: 'Penyambutan Maba TI',
      title: 'Malam Keakraban (Makrab) TI 2026 — "ITERATION"',
      dateLocation: '17–18 Oktober 2026 · Villa Symphony Baturraden',
      participants:
        'Mahasiswa Baru TI 2026, Pengurus HMPSTI, Kaprodi TI (Dr. Rujianto Eko Saputro, M.Kom), Pembina HMPSTI (Ilham Albanna, S.Kom., M.MSI), perwakilan HMPS FIK & SEMA',
      purpose:
        'Menyambut mahasiswa baru Program Studi Teknologi Informasi agar lebih cepat mengenal lingkungan akademik, dosen, kakak tingkat, dan budaya kolaborasi prodi.',
      activities: [
        'Pengenalan Prodi TI bersama Kaprodi & dosen serta sesi ice breaking',
        'Pentas seni & penilaian, malam api unggun, dan senam pagi',
        'Fun games keakraban hingga penutupan tukar kado',
      ],
      aflanRoleTitle: 'Peran Aflan (Di Balik Layar)',
      aflanRoleNote:
        'Bertugas sebagai Penanggung Jawab Acara di balik layar—membantu konsep awal, penyusunan kepanitiaan, dan pengawasan persiapan. Eksekusi lapangan dipimpin Ketua Pelaksana (Daffa Maulana Akhmad Muzakki) & Wakil (Dzikri Kridantama) bersama seluruh divisi.',
      extraLabel: 'Struktur Eksekusi · 7 Divisi Aktif',
      extraNote:
        'Didukung 7 divisi aktif: Sekretaris, Bendahara, Acara, Korlap/Perkap, Keamanan, Konsumsi, dan PDD.',
      photos: [
        {
          src: '/images/journey/makrab-iteration-1.jpg',
          alt: 'Dokumentasi Malam Keakraban TI 2026 ITERATION di Villa Symphony Baturraden',
          caption: 'Suasana penyambutan mahasiswa baru pada Makrab TI 2026 ITERATION',
        },
        {
          src: '/images/journey/makrab-iteration-2.jpg',
          alt: 'Dokumentasi kebersamaan Makrab TI 2026 ITERATION bersama pengurus dan panitia',
          caption: 'Momen kebersamaan mahasiswa baru TI 2026, pengurus, dan panitia',
        },
      ],
    },
  ],
};

export const journeyCategories: Array<'Semua' | JourneyCategory> = [
  'Semua',
  'Pengalaman Profesional',
  'Proyek & Studio',
  'Organisasi',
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
      'Mengikuti magang di PT Puskomedia Indonesia Kreatif untuk memperdalam pemrograman di sistem nyata, dan ditempatkan di pengembangan ASIS Builder—ikut menyusun alur templat halaman, pengisian otomatis data lembaga, dan pengecekan kestabilan UI lintas perangkat.',
    takeaway:
      'Mengukur dan melatih kemampuan pemrograman di produk builder nyata sambil membiasakan pengujian komponen berbasis bukti visual.',
    tags: ['Laravel & PHP', 'Tailwind CSS', 'Alpine.js', 'Builder & UI QA'],
    highlights: [
      'Merancang alur penerapan templat untuk halaman profil, kabar, kontak, dan halaman lembaga tanpa kode',
      'Mengembangkan integrasi pengisian data otomatis dari akun lembaga supaya identitas, kontak, dan informasi penting tampil rapi di desktop, tablet, dan ponsel',
      'Membantu mengecek kestabilan komponen builder secara sistematis dan menyusun laporan temuan bergambar untuk tim developer',
      'Melatih analisis kebutuhan sistem, kerja kolaboratif di lingkungan industri, dan ketelitian tampilan lintas perangkat',
    ],
  },
  {
    id: 'hmpsti-kaderisasi',
    chapter: '02',
    periodLabel: 'Periode 2026/2027',
    isActive: true,
    category: 'Organisasi',
    title: 'Kepala Bidang Kaderisasi · HMPSTI',
    location: 'Himpunan Mahasiswa Prodi Teknologi Informasi · Amikom Purwokerto',
    summary: kaderisasiDossier.roleSummary,
    takeaway:
      'Belajar merapikan koordinasi tim kecil dari balik layar agar rekan panitia pelaksana bisa bekerja fokus dan nyaman.',
    tags: ['Koordinasi Tim', '8 Anggota Aktif', '3 Proker Resmi', 'Tata Tertib Forum'],
    highlights: [
      'Bonding & Upgrading HMPSTI 2026 (12 April 2026 · Vila Gudel Baturraden · ±22 pengurus): ikut menyiapkan alur dasar, briefing lokasi, dan mendampingi persiapan panitia',
      'Forum Evaluasi Kinerja HMPSTI (Periode 2026/2027): ikut menyusun tata tertib diskusi objektif tanpa menyerang pribadi agar evaluasi tiap bidang berjalan kondusif',
      'Malam Keakraban TI 2026 "ITERATION" (17–18 Oktober 2026 · Villa Symphony Baturraden): Penanggung Jawab Acara di balik layar sementara eksekusi lapangan dipimpin Ketua Pelaksana (Daffa Maulana) dan seluruh divisi',
      'Bekerja bersama 8 anggota aktif Bidang Kaderisasi (1 Kepala Bidang, 3 Staff, dan 4 Anggota)',
    ],
  },
  {
    id: 'satu-ruang-creative',
    chapter: '03',
    periodLabel: 'Studio Aktif · 2026',
    category: 'Proyek & Studio',
    title: 'Developer · Satu Ruang Creative',
    location: 'Purwokerto · Studio Kreatif Mahasiswa (Amikom Purwokerto)',
    summary:
      'Bergabung bersama tim mahasiswa Universitas Amikom Purwokerto di Satu Ruang Creative ("Satu Ruang, Banyak Ide, Satu Cerita") untuk layanan Web & UI/UX Design serta Graphic Design & Visual Branding dengan pembagian 5 peran tim yang jelas.',
    takeaway:
      'Membiasakan alur kerja studio 4 tahap (Brief → Perencanaan → Eksekusi → Evaluasi) dan pembagian peran yang jelas bersama tim.',
    tags: ['Web & UI/UX', 'Visual Branding', 'Tim 5 Peran', 'Company Profile'],
    highlights: [
      'Berperan sebagai Developer bersama Lughri Wijaya Pamungkas (PM), Aurayang Nyata Sahazika (BA), Antonius Setiawan (Account Manager), dan Najmal Fallah (Developer)',
      'RuangHijau Nusantara (SR-001, 2026): prototipe simulasi konsep landing page komunitas lingkungan (prototype01.netlify.app) lengkap dengan simulator estimasi pengelolaan sampah',
      'TECH4FEST 2026 — "TECH IN MOTION": ikut menggarap identitas visual acara (main banner & aset publikasi digital) bersama mahasiswa TI Angkatan 24 & 25',
      'Publikasi & Cetak Lokal: banner kegiatan masyarakat Desa Jompo Kulon (Musrenbangdes, Rakor TP PKK, Pembinaan Lembaga) serta materi UMKM lokal',
    ],
  },
  {
    id: 'somasii-mobile-app',
    chapter: '04',
    periodLabel: 'Proyek Akademik · 2025',
    category: 'Proyek & Studio',
    title: 'SOMASII · System Online Mahasiswa Sharing Items Information',
    location: 'Mobile Application · Flutter & Firebase',
    summary:
      'Merancang dan membangun aplikasi mobile Lost & Found kampus memakai Flutter, Dart, dan Firebase (Authentication, Cloud Firestore, Storage) yang terhubung ke kontak WhatsApp serta verifikasi klaim admin.',
    takeaway:
      'Merangkum alur pelaporan, pencarian, hingga verifikasi klaim barang kampus dalam satu aplikasi mobile real-time.',
    tags: ['Flutter & Dart', 'Firebase Auth', 'Cloud Firestore', 'Firebase Storage'],
    highlights: [
      'Pengembangan penuh aplikasi mobile kampus (Academic Final Project) berbasis Flutter & Dart',
      'Real-time CRUD pelaporan barang melalui Cloud Firestore serta penyimpanan foto barang di Firebase Storage',
      'Integrasi koordinasi langsung via WhatsApp dan verifikasi klaim kepemilikan oleh admin',
    ],
  },
  {
    id: 'tech4fest-committee',
    chapter: '05',
    periodLabel: 'Kepanitiaan Kampus · 2026',
    category: 'Organisasi',
    title: 'Panitia & Tim Visual · TECH4FEST 2026 ("TECH IN MOTION")',
    location: 'Universitas Amikom Purwokerto',
    summary:
      'Ikut mendukung persiapan operasional serta penyusunan identitas visual acara TECH4FEST 2026 ("TECH IN MOTION") bersama mahasiswa TI Angkatan 24 & 25.',
    takeaway:
      'Kolaborasi lintas angkatan TI 24 & 25 untuk menjaga kesatuan visual acara dan kesiapan publikasi digital.',
    tags: ['Identitas Visual', 'Main Banner', 'Publikasi Digital', 'Kolaborasi TI 24/25'],
    highlights: [
      'Membantu persiapan main banner dan aset publikasi digital acara bersama tim Satu Ruang Creative dan mahasiswa TI Angkatan 24 & 25',
      'Menjaga komunikasi antar-divisi supaya jadwal kegiatan dan kebutuhan peserta berjalan lancar',
    ],
  },
  {
    id: 'amikom-purwokerto',
    chapter: '06',
    periodLabel: '2024–Sekarang · Semester 5',
    isActive: true,
    category: 'Pendidikan',
    title: 'S1 Teknologi Informasi (TI24A) · Universitas Amikom Purwokerto',
    location: 'Fakultas Ilmu Komputer · Purwokerto, Jawa Tengah',
    summary:
      'Menempuh kuliah S1 Teknologi Informasi (TI24A, Semester 5) di Universitas Amikom Purwokerto sambil merilis Kompresor Media · BY AMDZ, lulus sertifikasi CCNA Cisco (Juli 2026), dan menerbitkan artikel pengabdian di JPMBA (2026).',
    takeaway:
      'Memadukan teori kuliah, sertifikasi jaringan CCNA, pengabdian masyarakat JPMBA, dan proyek perangkat lunak nyata.',
    tags: ['TI24A · Semester 5', 'CCNA Cisco', 'Jurnal JPMBA', 'Kompresor Media'],
    highlights: [
      'Program Studi: S1 Teknologi Informasi (TI24A), Fakultas Ilmu Komputer · 2024–Sekarang (Semester 5)',
      'Merilis studio web browser-lokal Kompresor Media · BY AMDZ (kompresor-media.vercel.app)',
      'Sertifikasi CCNA: Introduction to Networks · Cisco Networking Academy (Juli 2026)',
      'Publikasi JPMBA Vol. 3 No. 11 (2026, hal. 6496–6500 · Garuda): "Pelatihan Dasar Pemrograman Bahasa Python untuk Siswa SMP Muhammadiyah 1 Purwokerto"',
    ],
  },
  {
    id: 'pkl-gt-computer',
    chapter: '07',
    periodLabel: 'PKL SMK · 3 Bulan',
    category: 'Pengalaman Profesional',
    title: 'Technical Support & Hardware Specialist · GT Computer Purwokerto',
    location: 'GT Computer Purwokerto · SMK Wiworotomo Purwokerto',
    summary:
      'Menjalani PKL 3 bulan saat kelas XI SMK Wiworotomo Purwokerto di GT Computer—menangani cek & perbaikan PC/laptop, stok suku cadang, hingga konsultasi spesifikasi unit pelanggan.',
    takeaway:
      'Fondasi awal disiplin troubleshooting langsung pada perangkat keras dan komunikasi dengan pelanggan nyata.',
    tags: ['SMK Wiworotomo', 'Diagnostik PC/Laptop', 'Spare Parts', 'Konsultasi Unit'],
    highlights: [
      'Diagnostik serta reparasi hardware & software PC dan laptop dari pengecekan sampai unit kembali normal',
      'Manajemen inventaris suku cadang (spare parts) dan pencatatan kebutuhan komponen perbaikan',
      'Konsultasi teknis spesifikasi perangkat dan pendampingan pengadaan unit pelanggan',
      'Alumni SMK Wiworotomo Purwokerto · PKL SMK 3 Bulan (Kelas XI)',
    ],
  },
];
