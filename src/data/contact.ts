export interface ContactChannel {
  id: 'email' | 'whatsapp' | 'linkedin' | 'github' | 'instagram';
  label: string;
  value: string;
  displayHint: string;
  href: string;
  external: boolean;
}

export const contactData = {
  email: 'aflanmuafazulfiqar02@gmail.com',
  whatsappNumber: '+6283146134546',
  whatsappDisplay: '+62 831-4613-4546',
  whatsappHref: 'https://wa.me/6283146134546',
  linkedinLabel: 'linkedin.com/in/aflan-muafa-dzulfiqar',
  linkedinHref:
    'https://www.linkedin.com/in/aflan-mu%E2%80%99afa-dzulfiqar-ab41702a9/',
  instagramHandle: '@flanssly',
  instagramHref: 'https://www.instagram.com/flanssly/',
  githubHandle: 'Flannss',
  githubHref: 'https://github.com/Flannss',
  location: 'Purwokerto, Jawa Tengah, Indonesia',
  availabilityStatus: 'Terbuka untuk Proyek Web, Software QA & Magang',
  availabilityNote:
    'Saat ini aktif kuliah sambil terbuka untuk diskusi proyek web, pengujian Software QA, atau peluang magang dan kerja sama tim.',
  channels: [
    {
      id: 'email',
      label: 'Email',
      value: 'aflanmuafazulfiqar02@gmail.com',
      displayHint: 'Untuk diskusi proyek, magang, atau pesan yang lebih panjang',
      href: 'mailto:aflanmuafazulfiqar02@gmail.com',
      external: false,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      value: 'linkedin.com/in/aflan-muafa-dzulfiqar',
      displayHint: 'Profil profesional, riwayat magang & koneksi',
      href: 'https://www.linkedin.com/in/aflan-mu%E2%80%99afa-dzulfiqar-ab41702a9/',
      external: true,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      value: '+62 831-4613-4546',
      displayHint: 'Chat langsung kalau butuh respon cepat',
      href: 'https://wa.me/6283146134546',
      external: true,
    },
    {
      id: 'github',
      label: 'GitHub',
      value: 'Flannss',
      displayHint: 'Repositori kode, eksperimen frontend & proyek pribadi',
      href: 'https://github.com/Flannss',
      external: true,
    },
    {
      id: 'instagram',
      label: 'Instagram',
      value: '@flanssly',
      displayHint: 'Catatan visual & keseharian',
      href: 'https://www.instagram.com/flanssly/',
      external: true,
    },
  ] satisfies ContactChannel[],
} as const;
