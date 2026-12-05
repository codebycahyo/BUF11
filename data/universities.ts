import type { InstitutionCategory, University } from "@/types";

export const universities: University[] = [
  { id: 1, slug: "ugm", name: "Universitas Gadjah Mada", category: "PTN", monogram: "UGM", url: "https://ugm.ac.id/", logo: "https://ugm.ac.id/wp-content/uploads/2022/11/LOGO-UGM-BAKU-tnp-back-grou-300x300.jpg" },
  { id: 2, slug: "uny", name: "Universitas Negeri Yogyakarta", category: "PTN", monogram: "UNY", url: "https://www.uny.ac.id/", logo: "https://www.uny.ac.id/sites/default/files/inline-images/logo-uny.png" },
  { id: 3, slug: "upn-veteran-yogyakarta", name: 'UPN "Veteran" Yogyakarta', category: "PTN", monogram: "UPN", url: "https://www.upnyk.ac.id/", logo: "https://www.upnyk.ac.id/public/frontend/images/logo-upn.png" },
  { id: 4, slug: "undip", name: "Universitas Diponegoro", category: "PTN", monogram: "UNDIP", url: "https://undip.ac.id/", logo: "https://feb.undip.ac.id/wp-content/uploads/2021/09/undip-png.png" },
  { id: 5, slug: "uin-sunan-kalijaga", name: "UIN Sunan Kalijaga", category: "PTN", monogram: "UIN", url: "https://www.uin-suka.ac.id/", logo: "https://upload.wikimedia.org/wikipedia/id/c/c6/Logo_UIN_Sunan_Kalijaga.png" },
  { id: 6, slug: "untidar", name: "Universitas Tidar", category: "PTN", monogram: "TIDAR", url: "https://untidar.ac.id/", logo: "https://untidar.ac.id/wp-content/uploads/2018/11/LOGO-UNTIDAR-2017-218x218.png" },
  { id: 7, slug: "uns", name: "Universitas Negeri Sebelas Maret", category: "PTN", monogram: "UNS", url: "https://uns.ac.id/", logo: "https://uns.ac.id/id/wp-content/uploads/2023/06/cropped-cropped-logo-uns-biru-1.webp" },
  { id: 8, slug: "um", name: "Universitas Negeri Malang", category: "PTN", monogram: "UM", url: "https://um.ac.id/", logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtoG5Dw78C8i2hqRKDDiaw_A8QyH8g0VVjGQ&s" },
  { id: 9, slug: "unej", name: "Universitas Jember", category: "PTN", monogram: "UNEJ", url: "https://unej.ac.id/", logo: "https://upload.wikimedia.org/wikipedia/commons/d/d4/Logo_unej.png" },
  { id: 10, slug: "unsoed", name: "Universitas Jenderal Soedirman", category: "PTN", monogram: "UNSOED", url: "https://unsoed.ac.id/", logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPxD8T8isS2ISVFIAc5nLW_tv1VDw1GQGGPQ&s" },
  { id: 11, slug: "uii", name: "Universitas Islam Indonesia", category: "PTS", monogram: "UII", url: "https://uii.ac.id/", logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTBpr6vdmunG2nSoBkvc0xv4__DFcOBJwtyw&s" },
  { id: 12, slug: "umy", name: "Universitas Muhammadiyah Yogyakarta", category: "PTS", monogram: "UMY", url: "https://umy.ac.id/", logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQdAzQagfJto-bVwC0l5k_Vj-DdqJzyIjIaGg&s" },
  { id: 13, slug: "uad", name: "Universitas Ahmad Dahlan", category: "PTS", monogram: "UAD", url: "https://uad.ac.id/", logo: "https://uad.ac.id/wp-content/uploads/logo-warna.png" },
  { id: 14, slug: "usd", name: "Universitas Sanata Dharma", category: "PTS", monogram: "USD", url: "https://usd.ac.id/", logo: "https://www.usd.ac.id/assets/img/USD500.png" },
  { id: 15, slug: "ust", name: "Universitas Sarjanawiyata Tamansiswa", category: "PTS", monogram: "UST", url: "https://ustjogja.ac.id/", logo: "https://i.pinimg.com/736x/28/16/76/2816762331ca862f6104d7084c90c7f5.jpg" },
  { id: 16, slug: "ut", name: "Universitas Terbuka", category: "PTN", monogram: "UT", url: "https://www.ut.ac.id/", logo: "https://upload.wikimedia.org/wikipedia/id/thumb/c/c3/Logo_Universitas_Terbuka.svg/1200px-Logo_Universitas_Terbuka.svg.png" },
  { id: 17, slug: "uty", name: "Universitas Teknologi Yogyakarta", category: "PTS", monogram: "UTY", url: "https://uty.ac.id/", logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFqZ1mgVassbJyuWYZQ0pwe1NHlVl5PU8d5A&s" },
  { id: 18, slug: "upy", name: "Universitas PGRI Yogyakarta", category: "PTS", monogram: "UPY", url: "https://upy.ac.id/", logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQlRzYGvCuPdONJaSk5IK7Np82VYMWbbF-WqA&s" },
  { id: 19, slug: "ukdw", name: "Universitas Kristen Duta Wacana", category: "PTS", monogram: "UKDW", url: "https://ukdw.ac.id/", logo: "https://www.ukdw.ac.id/public_html/wp-content/uploads/2017/10/logo-ukdw.png" },
  { id: 20, slug: "utdi", name: "Universitas Teknologi Digital Indonesia", category: "PTS", monogram: "UTDI", url: "https://utdi.ac.id/", logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSo4HyCGDFo7-k59QXAuvhEjpgqBrI3CHGxwA&s" },
  { id: 21, slug: "amikom", name: "Universitas Amikom Yogyakarta", category: "PTS", monogram: "AMIKOM", url: "https://home.amikom.ac.id/", logo: "https://kadowisudaku.com/wp-content/uploads/2018/01/logo-amikom.png" },
  { id: 22, slug: "isi-yogyakarta", name: "Institut Seni Indonesia Yogyakarta", category: "PTN", monogram: "ISI", url: "https://isi.ac.id/", logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRtggeCROFscG8BKySTEP-Zn_ZpB7TRNP-LmA&s" },
  { id: 23, slug: "itk", name: "Institut Teknologi Kalimantan", category: "PTN", monogram: "ITK", url: "https://itk.ac.id/", logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTq5vboLRFkrMF53foNIemsfbEbEoxS5b1u0g&s" },
  { id: 24, slug: "poltekkes-yogyakarta", name: "Poltekkes Kemenkes Yogyakarta", category: "Politeknik", monogram: "POLKESYO", url: "https://poltekkesjogja.ac.id/", logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQrDTTcdfJF5ETD_GbuU-R9fFyEJBZflgdaAg&s" },
  { id: 25, slug: "politeknik-ykpn", name: "Politeknik YKPN Yogyakarta", category: "Politeknik", monogram: "YKPN", url: "https://ykpn.ac.id/", logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQyPhmFNDgZ8momExRYAK7r0dBwo1d_GYkDdw&s" },
  { id: 26, slug: "stikes-notokusumo", name: "Stikes Notokusumo Yogyakarta", category: "Sekolah Tinggi", monogram: "SNY", url: "https://stikes-notokusumo.ac.id/", logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQFvmsrj5mmwBZehD_qmTSmpzApDtINxbbRAA&s" },
  { id: 27, slug: "stikes-akbidyo", name: "STIKES Akbidyo", category: "Sekolah Tinggi", monogram: "AKBIDYO", url: "https://akbidyo.ac.id/", logo: "https://akbidyo.ac.id/logo_image/stikes_akbidyo_edfa0b5e18a741b5.jpg" },
  { id: 28, slug: "stimaryo", name: "Sekolah Tinggi Maritim Yogyakarta", category: "Sekolah Tinggi", monogram: "STIMARYO", url: "https://stimaryo.ac.id/", logo: "https://jogjaversitas.id/wp-content/uploads/2020/07/STIMARYO.jpg" },
  { id: 29, slug: "widya-mataram", name: "Universitas Widya Mataram", category: "PTS", monogram: "UWM", url: "https://new.widyamataram.ac.id/" },
  { id: 30, slug: "unnes", name: "Universitas Negeri Semarang", category: "PTN", monogram: "UNNES", url: "https://unnes.ac.id/" },
];

export const categories: Array<"Semua" | InstitutionCategory> = [
  "Semua",
  "PTN",
  "PTS",
  "Politeknik",
  "Sekolah Tinggi",
];

export const campusGroups = [
  {
    category: "PTN" as const,
    title: "Perguruan Tinggi Negeri",
    count: 14,
    examples: "UGM, UNY, Undip, UNS, Unnes, UPN, UIN Suka, dan lainnya",
    desc: "Perguruan tinggi negeri dari Yogyakarta, Jawa Tengah, Jawa Timur, hingga Kalimantan.",
  },
  {
    category: "PTS" as const,
    title: "Perguruan Tinggi Swasta",
    count: 11,
    examples: "Amikom, UII, UMY, UAD, Sanata Dharma, UKDW, UTY, dan lainnya",
    desc: "Kampus swasta unggulan dengan ragam pilihan program studi dan beasiswa.",
  },
  {
    category: "Politeknik" as const,
    title: "Politeknik",
    count: 2,
    examples: "Poltekkes Kemenkes Yogyakarta & Politeknik YKPN Yogyakarta",
    desc: "Pendidikan vokasi terapan di bidang kesehatan serta akuntansi dan keuangan.",
  },
  {
    category: "Sekolah Tinggi" as const,
    title: "Sekolah Tinggi",
    count: 3,
    examples: "Stikes Notokusumo, STIKES Akbidyo, Sekolah Tinggi Maritim Yogyakarta",
    desc: "Institusi spesialis bidang keperawatan, kebidanan, kesehatan, dan kemaritiman.",
  },
];

/** Urutan tampilan daftar: Amikom selalu di posisi pertama, sisanya menurut id. */
const FIRST_DISPLAY_SLUG = "amikom";

export function compareUniversityDisplayOrder(a: University, b: University) {
  if (a.slug === FIRST_DISPLAY_SLUG) return -1;
  if (b.slug === FIRST_DISPLAY_SLUG) return 1;
  return a.id - b.id;
}

export function sortUniversitiesForDisplay(list: University[]) {
  return [...list].sort(compareUniversityDisplayOrder);
}

export function getUniversity(slug: string) {
  return universities.find((u) => u.slug === slug);
}
