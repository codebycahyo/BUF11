import type { DaySchedule } from "@/types";

export const eventComponents = [
  {
    title: "Pameran Stand Perguruan Tinggi",
    tag: "30 Institusi",
    description:
      "Stand dijaga langsung oleh mahasiswa dari tiap institusi, siap menjawab pertanyaan dan memberi bimbingan kepada siswa.",
  },
  {
    title: "Talkshow",
    tag: "Mahasiswa Berprestasi",
    description:
      "Sesi talkshow dan tanya jawab bersama narasumber mahasiswa berprestasi.",
  },
  {
    title: "Hiburan",
    tag: "Guest Star (Segera Diumumkan)",
    description:
      "Penampilan tari, flashmob, serta hiburan musik dari guest star eksternal pada hari kedua.",
  },
  {
    title: "Photobooth",
    tag: "Sepanjang Acara",
    description:
      "Tersedia selama rangkaian acara berlangsung untuk mengabadikan momen BUF #11.",
  },
];

export const scheduleDays: DaySchedule[] = [
  {
    id: "hari-1",
    label: "Hari 1",
    date: "Senin, 1 Februari 2027",
    title: "Sesi Kelas & Pengenalan Kampus",
    description:
      "Sesi kelas bagi siswa SMA Negeri 1 Bambanglipuro bersama perwakilan perguruan tinggi peserta.",
    isPublic: false,
    items: [
      { time: "07.00–07.15", title: "Pembukaan", description: "Pembukaan rangkaian hari pertama BUF #11." },
      { time: "07.15–10.10", title: "Sesi kelas 1", description: "Pemaparan dan diskusi pengenalan perguruan tinggi di kelas." },
      { time: "10.15–10.30", title: "Istirahat", description: "Waktu istirahat peserta." },
      { time: "10.30–12.00", title: "Sesi kelas 2", description: "Lanjutan pemaparan prodi, biaya, dan jalur masuk." },
      { time: "12.00–12.30", title: "Ishoma", description: "Istirahat, salat, dan makan siang." },
      { time: "12.30–15.00", title: "Sesi kelas 3", description: "Pendalaman informasi kampus dan tanya jawab di kelas." },
      { time: "15.00–15.15", title: "Penutupan", description: "Penutupan kegiatan hari pertama." },
    ],
  },
  {
    id: "hari-2",
    label: "Hari 2",
    date: "Selasa, 2 Februari 2027",
    title: "Expo Kampus, Talkshow & Guest Star",
    description:
      "Rangkaian puncak BUF #11 di lapangan dan area expo SMAN 1 Bambanglipuro. Terbuka untuk eksternal.",
    isPublic: true,
    items: [
      { time: "07.00–07.30", title: "Pembukaan di kelas dan pemaparan kegiatan hari ke-2", description: "Pengarahan kegiatan puncak hari kedua di kelas." },
      { time: "07.30–07.45", title: "Perpindahan ke lapangan", description: "Mobilisasi peserta menuju lapangan utama." },
      { time: "07.45–07.50", title: "Pembukaan di lapangan", description: "Pembukaan rangkaian puncak di lapangan." },
      { time: "07.55–08.05", title: "Lagu Indonesia Raya dan Mars SMAN 1 Bambanglipuro", description: "Menyanyikan lagu kebangsaan dan mars sekolah." },
      { time: "08.05–08.15", title: "Sambutan", description: "Sambutan pembukaan acara puncak BUF #11." },
      { time: "08.15–08.30", title: "Tari", description: "Penampilan tari pembuka." },
      { time: "08.30–08.55", title: "Display universitas", description: "Pengenalan dan penampilan perwakilan 30 institusi peserta." },
      { time: "08.55–09.00", title: "Flashmob", description: "Penampilan flashmob bersama." },
      { time: "09.00–10.45", title: "Talkshow dan tanya jawab", description: "Talkshow bersama narasumber mahasiswa berprestasi serta sesi tanya jawab." },
      { time: "10.45–11.45", title: "Expo", description: "Kunjungan ke pameran stand 30 perguruan tinggi dan photobooth." },
      { time: "11.45–12.30", title: "Ishoma", description: "Istirahat, salat, dan makan siang." },
      { time: "12.30–12.40", title: "Pengumpulan tugas", description: "Pengumpulan tugas peserta." },
      { time: "12.40–12.55", title: "Mobilisasi peserta ke lapangan", description: "Peserta menuju lapangan untuk sesi awarding." },
      { time: "12.55–13.10", title: "Awarding", description: "Penyerahan penghargaan kepada peserta." },
      { time: "13.10–13.15", title: "Penutupan", description: "Penutupan sesi formal hari kedua." },
      { time: "13.15–14.15", title: "Guest star", description: "Hiburan musik dari guest star eksternal (segera diumumkan)." },
      { time: "14.15–14.30", title: "Mobilisasi peserta ke kelas", description: "Peserta kembali ke ruang kelas." },
      { time: "14.30–15.15", title: "Sesi kelas dan penutupan", description: "Sesi kelas penutup rangkaian BUF #11." },
    ],
  },
];
