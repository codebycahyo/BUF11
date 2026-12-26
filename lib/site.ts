export const site = {
  name: "BUF #11",
  fullName: "Bamsayota University Fair (BUF) ke-11",
  theme: "You're On Your Own Now!",
  themeSubtitle: "Melangkah Mandiri, Tumbuh Berdikari",
  tagline: "You're On Your Own — Melangkah Mandiri, Tumbuh Berdikari",
  description:
    "Pusat informasi resmi Bamsayota University Fair (BUF) ke-11 di SMA Negeri 1 Bambanglipuro, 19–20 Januari 2027. Menghadirkan 30 perguruan tinggi peserta, talkshow mahasiswa berprestasi, hiburan, dan informasi beasiswa.",
  url: "https://buf.bamsayota.id",
  schoolUrl: "https://bamsayota.id",
  location: "SMA Negeri 1 Bambanglipuro",
  address: "Jl. Samas Km. 18, Bambanglipuro, Bantul, DI Yogyakarta 55764",
  dates: "Selasa–Rabu, 19–20 Januari 2027",
  startTime: "Mulai 07.00 WIB",
  startDate: "2027-01-19T07:00:00+07:00",
  endDate: "2027-01-20T15:15:00+07:00",
  audienceSummary: "Siswa kelas X, XI, XII; Hari ke-2 terbuka untuk eksternal",
  instagramHandle: "@buf.11_",
  contactEmail: "sman1bambanglipuro@gmail.com",
  social: {
    instagram: "https://www.instagram.com/buf.11_/",
    school: "https://bamsayota.id",
  },
  contacts: {
    elvanviro: {
      name: "Elvanviro",
      role: "Narahubung Resmi Panitia (Umum & Sponsorship)",
      phone: "+62 881-6535-479",
      waUrl:
        "https://wa.me/628816535479?text=Halo%20Elvan%2C%20saya%20ingin%20bertanya%20mengenai%20acara%20BUF%20%2311.",
    },
    sponsorship: {
      name: "Elvanviro",
      role: "Narahubung Sponsorship BUF #11",
      phone: "+62 881-6535-479",
      waUrl:
        "https://wa.me/628816535479?text=Halo%20Elvan%2C%20saya%20tertarik%20menjadi%20sponsor%20untuk%20Bamsayota%20University%20Fair%20%2311.",
    },
  },
} as const;

export const bufNumbers = [
  { value: 11, label: "Edisi BUF", detail: "Penyelenggaraan Bamsayota University Fair ke-11" },
  { value: 30, label: "Institusi Peserta", detail: "PTN, PTS, Politeknik, dan Sekolah Tinggi" },
  { value: 2, label: "Hari Kegiatan", detail: "19–20 Januari 2027 di SMAN 1 Bambanglipuro" },
  { value: 4, label: "Komponen Acara", detail: "Pameran stand, talkshow, hiburan, photobooth" },
] as const;

export const navDropdowns = [
  {
    id: "acara",
    label: "Acara",
    items: [
      { label: "Tentang BUF #11", desc: "Latar belakang, tujuan, dan penjelasan tema", href: "/#tentang" },
      { label: "Rangkaian Acara", desc: "Pameran stand, talkshow, hiburan, photobooth", href: "/acara" },
      { label: "Jadwal Hari 1 & 2", desc: "19–20 Januari 2027 (Hari 2 terbuka umum)", href: "/acara#jadwal" },
    ],
    highlight: {
      badge: "Hari ke-2 Umum",
      title: "Rabu, 20 Januari: terbuka untuk umum",
      ctaLabel: "Lihat jadwal",
      href: "/acara",
    },
  },
  {
    id: "universitas",
    label: "Universitas",
    items: [
      { label: "Daftar 30 Institusi", desc: "PTN, PTS, Politeknik, dan Sekolah Tinggi", href: "/directory" },
      { label: "Scan QR Booth (Kamera)", desc: "Pindai Live QR di stand kampus langsung dari web", href: "/scan" },
      { label: "Kelompok Kampus", desc: "Jelajahi kampus berdasarkan kategorinya", href: "/#kelompok-kampus" },
    ],
    highlight: {
      badge: "30 Institusi",
      title: "Temui 30 kampus di satu tempat",
      ctaLabel: "Lihat daftar",
      href: "/directory",
    },
  },
  {
    id: "sponsor",
    label: "Sponsor",
    items: [
      { label: "Paket Sponsor", desc: "Diamond, Platinum, Gold, Silver, dan Bronze", href: "/sponsors" },
      { label: "Unduh Proposal PDF", desc: "Proposal sponsorship & undangan perguruan tinggi", href: "/sponsors#unduh-proposal" },
      { label: "Benefit & Ketentuan", desc: "Bentuk kerja sama, hak logo, dan peraturan", href: "/sponsors#ketentuan" },
      { label: "Sponsor & Mitra", desc: "Area logo sponsor resmi BUF #11", href: "/sponsors#daftar-sponsor" },
    ],
    highlight: {
      badge: "Kemitraan",
      title: "Jadi bagian BUF #11",
      ctaLabel: "Hubungi Elvanviro",
      href: "https://wa.me/628816535479?text=Halo%20Elvan%2C%20saya%20tertarik%20menjadi%20sponsor%20untuk%20Bamsayota%20University%20Fair%20%2311.",
      external: true,
    },
  },
  {
    id: "cerita",
    label: "Cerita",
    items: [
      { label: "Gallery", desc: "Dokumentasi visual momen pameran & talkshow", href: "/gallery" },
      { label: "Archive (BUF #1–#10)", desc: "Rekam jejak perjalanan edisi sebelumnya", href: "/archive" },
      { label: "Cerita & Suara Kampus", desc: "Sorotan cerita alumni, kampus, dan narasumber", href: "/#cerita" },
      { label: "Kesan & Pesan", desc: "Kirim masukan untuk panitia & baca suara anonim", href: "/kesan-pesan" },
    ],
    highlight: {
      badge: "Edisi ke-11",
      title: "Jejak perjalanan BUF dari edisi ke edisi",
      ctaLabel: "Buka Archive",
      href: "/archive",
    },
  },
  {
    id: "tentang",
    label: "Tentang",
    items: [
      { label: "Panitia BUF #11", desc: "Susunan panitia & dashboard presensi", href: "/panitia" },
      { label: "Kontak", desc: "Narahubung panitia, Instagram, QR & peta", href: "/kontak" },
      { label: "Presensi & Bukti Hadir", desc: "Isi presensi digital & dapatkan QR hadir", href: "/presensi" },
      { label: "FAQ", desc: "Pertanyaan yang sering diajukan", href: "/#faq" },
    ],
    highlight: {
      badge: "Narahubung",
      title: "Ada pertanyaan seputar BUF #11?",
      ctaLabel: "WhatsApp Panitia",
      href: "https://wa.me/628816535479?text=Halo%20Panitia%20BUF%20%2311%2C%20saya%20ingin%20bertanya%20mengenai%20acara%20BUF%20%2311.",
      external: true,
    },
  },
] as const;
