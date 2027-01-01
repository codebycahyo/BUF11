import type { OfficialSponsor, SponsorTier } from "@/types";

export const cooperationForms = [
  {
    title: "Barter",
    description: "Kerja sama penyediaan produk sponsor yang ditukar dengan kebutuhan acara BUF #11.",
  },
  {
    title: "Dana",
    description: "Dukungan dana sponsorship sesuai pilihan paket dari Bronze hingga Diamond.",
  },
  {
    title: "Donatur",
    description: "Bantuan sukarela di luar kebutuhan kegiatan untuk mendukung suksesnya BUF #11.",
  },
];

export const tiers: SponsorTier[] = [
  {
    id: "diamond",
    tier: "Diamond",
    minValue: "> Rp700.000",
    logoSize: "50%",
    websiteDuration: "1 tahun",
    socialPromo: "Feed 7 hari + SG 7 hari",
    badgeText: "Logo Website 1 Tahun",
    perks: [
      "Stand / booth di area acara",
      "Logo (ukuran 50%) di gerbang dan banner panggung utama serta hiburan",
      "Logo tampil di website BUF #11 selama 1 tahun",
      "Promosi media sosial: Feed 7 hari + Story 7 hari",
      "Pembagian sampel produk / brosur",
      "Ucapan di pembukaan dan penutupan",
      "Iklan oleh guest star dan peserta",
      "Dokumentasi acara",
    ],
  },
  {
    id: "platinum",
    tier: "Platinum",
    minValue: "≥ Rp500.000",
    logoSize: "40%",
    websiteDuration: "1 tahun",
    socialPromo: "Feed 5 hari + SG 5 hari",
    badgeText: "Logo Website 1 Tahun",
    perks: [
      "Stand / booth di area acara",
      "Logo (ukuran 40%) di gerbang dan banner panggung utama serta hiburan",
      "Logo tampil di website BUF #11 selama 1 tahun",
      "Promosi media sosial: Feed 5 hari + Story 5 hari",
      "Pembagian sampel produk / brosur",
      "Ucapan di pembukaan dan penutupan",
      "Iklan oleh guest star dan peserta",
      "Dokumentasi acara",
    ],
  },
  {
    id: "gold",
    tier: "Gold",
    minValue: "≥ Rp300.000",
    logoSize: "35%",
    websiteDuration: "–",
    socialPromo: "Feed 4 hari + SG 4 hari",
    badgeText: "Booth + Iklan Video",
    perks: [
      "Stand / booth di area acara",
      "Logo (ukuran 35%) di gerbang dan banner panggung",
      "Promosi media sosial: Feed 4 hari + Story 4 hari",
      "Pembagian sampel produk / brosur",
      "Ucapan di pembukaan dan penutupan",
      "Iklan video dari peserta",
      "Dokumentasi acara",
    ],
  },
  {
    id: "silver",
    tier: "Silver",
    minValue: "≥ Rp200.000",
    logoSize: "25%",
    websiteDuration: "–",
    socialPromo: "Feed 3 hari + SG 3 hari (hanya foto)",
    badgeText: "Banner + Foto",
    perks: [
      "Banner perusahaan di area acara",
      "Logo (ukuran 25%) di gerbang dan banner panggung",
      "Promosi media sosial: Feed 3 hari + Story 3 hari (hanya foto)",
      "Pembagian sampel produk / brosur (tanpa video, hanya foto)",
    ],
  },
  {
    id: "bronze",
    tier: "Bronze",
    minValue: "≥ Rp50.000",
    logoSize: "10%",
    websiteDuration: "–",
    socialPromo: "Instastory 3 hari",
    badgeText: "Panggung Hiburan",
    perks: [
      "Logo (ukuran 10%) di banner panggung hiburan",
      "Ucapan di pembukaan dan penutupan",
      "Promosi media sosial: Instastory 3 hari",
    ],
  },
];

export const sponsorAdvantages = [
  "Diikuti seluruh siswa SMA Negeri 1 Bambanglipuro (kelas X, XI, dan XII).",
  "Terbuka untuk peserta eksternal pada hari kedua (Selasa, 2 Februari 2027).",
  "Logo sponsor tampil di media publikasi dan backdrop panggung acara.",
  "Produk sponsor diiklankan selama rangkaian acara berlangsung.",
];

export const sponsorRules = [
  "Dana diberikan maksimal 5 hari setelah surat perjanjian ditandatangani.",
  "Logo, banner, dan benefit paket serta dana diambil oleh panitia.",
];

/**
 * Tambahkan logo sponsor resmi di sini setelah dikonfirmasi.
 * Selama array kosong, area sponsor menampilkan keterangan "Segera hadir".
 */
export const officialSponsors: OfficialSponsor[] = [];
