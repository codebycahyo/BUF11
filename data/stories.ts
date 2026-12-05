export type StoryItem = {
  id: string;
  number: string;
  category: "Perwakilan Kampus" | "Talkshow" | "Alumni & Siswa";
  author: string;
  affiliation: string;
  quote: string;
  summary: string;
  href: string;
};

export const stories: StoryItem[] = [
  {
    id: "stand-mahasiswa",
    number: "01 / 03",
    category: "Perwakilan Kampus",
    author: "Stand Perguruan Tinggi",
    affiliation: "30 Institusi Peserta BUF #11",
    quote: "Bertemu langsung dengan mahasiswa tiap kampus bikin pilihan jurusan jauh lebih jelas.",
    summary:
      "Di area pameran stand, mahasiswa dari 30 perguruan tinggi siap menjawab pertanyaan seputar prodi, biaya, fasilitas, dan kehidupan kuliah.",
    href: "/directory",
  },
  {
    id: "talkshow-berprestasi",
    number: "02 / 03",
    category: "Talkshow",
    author: "Narasumber Talkshow",
    affiliation: "Mahasiswa Berprestasi · Hari ke-2",
    quote: "Melangkah mandiri dimulai dari berani mencari informasi dan mengenali minat bakat sendiri.",
    summary:
      "Sesi talkshow dan tanya jawab di Hari ke-2 (09.00–10.45 WIB) menghadirkan pengalaman nyata seputar strategi kuliah dan beasiswa.",
    href: "/acara",
  },
  {
    id: "persiapan-siswa",
    number: "03 / 03",
    category: "Alumni & Siswa",
    author: "Siswa SMAN 1 Bambanglipuro",
    affiliation: "Kelas X, XI, dan XII",
    quote: "Dari bingung menentukan kampus sampai mantap menyiapkan langkah setelah lulus SMA.",
    summary:
      "Rangkaian sesi kelas di Hari 1 dan expo terbuka di Hari 2 membantu siswa merancang langkah pendidikan lanjutan dengan percaya diri.",
    href: "/#tentang",
  },
];
