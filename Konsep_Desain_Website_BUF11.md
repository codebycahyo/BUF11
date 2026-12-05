# Konsep Desain Website BUF #11

**Website:** https://buf.bamsayota.id/
**Referensi struktur dan pola desain:** https://nusx.edu.sg/ (NUSX)
**Dokumen pendamping:** `Brief_Update_Website_BUF11.md` (isi konten, data, dan daftar konfirmasi)

---

## 1. Prinsip Konsep

Referensi NUSX dipakai untuk **pola struktur dan interaksi**, bukan untuk teks, gambar, atau gaya korporatnya. NUSX adalah situs deep-tech yang formal. BUF #11 adalah acara siswa SMA, sehingga nuansanya harus lebih ceria, dekat, dan jelas.

| Dipinjam dari NUSX | Disesuaikan untuk BUF #11 |
|---|---|
| Menu dropdown dengan kartu sorotan | Kartu sorotan berisi ajakan (jadwal, jadi sponsor) |
| Hero dengan judul berganti kata | Kata-kata tentang mimpi dan langkah siswa |
| Kartu acara unggulan (When / Where / Who) | Kartu BUF #11: kapan, di mana, untuk siapa |
| Misi 4 poin bernomor | 4 manfaat BUF untuk siswa |
| Blok angka besar ("Three Ones") | Angka nyata dari proposal saja |
| 4 jalur fokus bertema | 4 kelompok perguruan tinggi |
| "Find your path" untuk 3 jenis pengunjung | Siswa/orang tua, universitas, sponsor |
| Cerita founder (kartu dan carousel) | Cerita alumni, kampus, dan narasumber |
| FAQ akordeon bernomor | FAQ dengan jawaban dari proposal |
| Panel preferensi cookie | Banner persetujuan sederhana |

**Yang tidak ditiru:** klaim dan angka NUSX, bahasa yang korporat, dan visual bergaya dark/deep-tech. Semua angka di BUF hanya boleh berasal dari proposal.

---

## 2. Identitas Visual

Mengikuti proposal sponsorship.

**Warna** (ambil kode pastinya dari file desain proposal; nilai di bawah perkiraan dari tampilan):

| Peran | Perkiraan | Pemakaian |
|---|---|---|
| Biru royal | `#2535F5` | Warna utama, judul, tombol utama, footer |
| Kuning | `#F7D117` | Aksen, bintang, sorotan, tombol sekunder |
| Krem | `#FFF8CC` | Latar halaman |
| Putih | `#FFFFFF` | Kartu dan area teks panjang |
| Biru tua | `#101A8C` | Teks di atas krem, hover |

- Biru di atas krem atau putih: kontras baik.
- **Kuning tidak dipakai sebagai warna teks** di atas putih atau krem (kontras rendah). Kuning hanya untuk bentuk, latar tombol (dengan teks biru tua), dan hiasan.

**Tipografi**
- Judul: huruf tebal dan lebar bergaya poster, mirip kata "PROPOSAL" di sampul. Cari font Google Fonts yang mirip, lalu cocokkan dengan desain asli.
- Teks isi: sans-serif yang mudah dibaca, ukuran minimal 16px di mobile.
- Siapkan fallback font untuk setiap pilihan.

**Elemen grafis**
- Motif **checkerboard** biru-putih (pita vertikal di tepi, seperti di proposal)
- **Bintang kuning** bergaya coretan tangan
- Bentuk lengkung (blob) biru di sudut
- Logo sekolah dan logo BUF (pena)
- Footer bergelombang biru-kuning dengan tagline dan @buf.11_

---

## 3. Navigasi

Menu atas sticky. Di mobile menjadi menu geser (drawer). Di desktop, menu bercabang punya dropdown dengan **kartu sorotan** di sisi kanan, seperti pola NUSX.

| Menu | Isi dropdown | Kartu sorotan |
|---|---|---|
| **Acara** | Tentang BUF, Rangkaian Acara, Jadwal Hari 1 dan 2, Talkshow dan Guest Star | "Rabu, 20 Januari: terbuka untuk umum" → Lihat jadwal |
| **Universitas** | Daftar 30 institusi, Kelompok kampus | "Temui 30 kampus di satu tempat" → Lihat daftar |
| **Sponsor** | Paket Sponsor, Benefit, Sponsor dan Mitra, Ketentuan | "Jadi bagian BUF #11" → Hubungi koordinator |
| **Cerita** | Gallery, Archive (BUF #1–#10), Cerita Alumni | Kartu cerita terbaru |
| **Tentang** | Panitia, Kontak, FAQ | "Ada pertanyaan?" → WhatsApp |

- Tombol tetap di kanan atas: **Hubungi Panitia** (menggantikan "Register Now" sampai fungsi pendaftaran diputuskan).
- Menu yang halamannya masih kosong disembunyikan, tidak ditampilkan sebagai halaman kosong.

---

## 4. Struktur Beranda (urutan blok)

### 4.1 Hero
- **Judul dengan kata berganti** (animasi bergantian), pola seperti NUSX:
  > Dari **bingung** menjadi **yakin**, dari **mimpi** menjadi **langkah**.
  (Rangkaian kata bisa diganti: bingung → yakin, pilihan → arah, mimpi → kampus, takut → berani.)
- Sub-judul: *You're On Your Own Now! Melangkah Mandiri, Tumbuh Berdikari.*
- Dua tombol: **Lihat Rangkaian Acara** (utama, biru) dan **Hubungi Panitia** (sekunder, kuning).
- Elemen interaktif opsional (seperti "< drag me >" di NUSX): bintang atau stiker yang bisa digeser di atas motif checkerboard. Pelengkap saja, tidak boleh menutupi teks.
- Hitung mundur menuju **19 Januari 2027, 07.00 WIB**.

### 4.2 Kartu Acara Unggulan
Kartu besar berbingkai, dengan pola Kapan / Di mana / Untuk siapa:

| | |
|---|---|
| **Kapan** | Selasa–Rabu, 19–20 Januari 2027, mulai 07.00 WIB |
| **Di mana** | SMA Negeri 1 Bambanglipuro |
| **Untuk siapa** | Siswa kelas X, XI, XII; hari kedua terbuka untuk umum |

Label topik: Pameran Kampus / Talkshow / Guest Star / Photobooth.
Tombol: **Lihat jadwal** dan **Tentang BUF**.

### 4.3 Misi: 4 Manfaat BUF
Daftar bernomor 01–04 (tinggi seragam, ikon sederhana):

1. **Informasi terpercaya:** prodi, biaya, fasilitas, dan peluang langsung dari kampus (tujuan 1 dan 2 di proposal)
2. **Bimbingan memilih jurusan:** sesuai minat dan bakat (tujuan 3)
3. **Bertemu langsung:** perwakilan universitas dan mahasiswa (tujuan 4)
4. **Kenal beasiswa:** bantuan keuangan di perguruan tinggi (tujuan 5)

### 4.4 Angka BUF
Meniru blok angka besar NUSX, tetapi **hanya angka yang ada di proposal**:

| Angka | Keterangan |
|---|---|
| **11** | Edisi BUF |
| **30** | Institusi peserta expo |
| **2** | Hari kegiatan |
| **4** | Komponen acara (stand, talkshow, hiburan, photobooth) |

Jangan menambah angka lain (jumlah pengunjung, persentase, dsb.) tanpa data resmi panitia.

### 4.5 Kelompok Perguruan Tinggi
Pengganti "Strategic tracks": 4 kelompok bergambar, masing-masing dengan kata kunci dan satu kalimat penjelas.

| Kelompok | Contoh | Jumlah* |
|---|---|---|
| Perguruan Tinggi Negeri | UGM, UNY, Undip, UNS, Unnes, dll. | 14 |
| Perguruan Tinggi Swasta | UII, UMY, UAD, Sanata Dharma, Amikom, dll. | 11 |
| Politeknik | Poltekkes Kemenkes Yogyakarta, Politeknik YKPN | 2 |
| Sekolah Tinggi | Stikes Notokusumo, STIKES Akbidyo, STM Yogyakarta | 3 |

\*Pengelompokan ini hasil pembacaan dari nama institusi di proposal dan **perlu diverifikasi panitia** (misalnya status Universitas Terbuka, ISI Yogyakarta, dan ITK).

Tiap kartu membuka halaman Universitas yang sudah terfilter.

### 4.6 Temukan Jalurmu ("Find your path")
Tiga kartu besar, masing-masing dengan 3 tautan dan 3 foto kecil:

1. **Siswa dan Orang Tua:** Lihat jadwal, Daftar kampus peserta, FAQ
2. **Universitas:** Kampus peserta, Hubungi panitia, Ketentuan stand
3. **Sponsor dan Mitra:** Paket sponsor, Benefit, Hubungi koordinator

Foto memakai dokumentasi BUF atau foto sekolah. Tidak memakai foto stok yang tidak relevan.

### 4.7 Cerita (carousel + kartu)
- **Carousel** 3 cerita utama dengan nomor "01 / 03", berisi kutipan pendek sebagai judul.
- **Kartu cerita** di bawahnya: label kategori, nama kampus atau tokoh, kutipan, tautan "Baca cerita".
- Isi cerita: alumni SMAN 1 Bambanglipuro, mahasiswa perwakilan kampus, atau narasumber talkshow.
- **Hanya tampil jika ada cerita asli.** Jika belum ada, blok ini disembunyikan.

### 4.8 Sponsor dan Mitra
- Logo dikelompokkan per paket (Diamond → Bronze), ukuran mengikuti hierarki paket.
- Sebelum ada sponsor resmi: tulis "Segera hadir" dan tombol **Jadi Sponsor**.

### 4.9 FAQ
Akordeon bernomor [1]–[6]. Draf pertanyaan dan jawaban (jawaban hanya dari proposal; sisanya ditandai konfirmasi):

| No | Pertanyaan | Dasar jawaban |
|---|---|---|
| 1 | Apa itu BUF? | Latar belakang proposal |
| 2 | Kapan dan di mana BUF #11? | 19–20 Januari 2027, SMAN 1 Bambanglipuro |
| 3 | Siapa yang boleh hadir? | Sasaran proposal; hari kedua terbuka untuk eksternal |
| 4 | Kampus mana saja yang ikut? | Daftar 30 institusi |
| 5 | Apakah ada biaya masuk? | **Konfirmasi panitia** |
| 6 | Bagaimana menjadi sponsor? | Paket dan kontak koordinator |

### 4.10 Footer
- Latar biru, gelombang kuning, tagline, logo BUF, @buf.11_, tautan cepat, dan kontak.
- Tautan Privacy dan Terms harus berfungsi (saat ini masih `#`).

---

## 5. Halaman Pendukung

| Halaman | Pola desain |
|---|---|
| **Acara / Jadwal** | Dua tab (Hari 1, Hari 2); garis waktu vertikal; penanda "Terbuka untuk umum" di Hari 2 |
| **Universitas** | Grid logo 30 institusi, kolom cari, filter kelompok |
| **Sponsor** | Tabel 5 paket, kartu benefit per paket, tombol WhatsApp, area logo sponsor |
| **Cerita** | Grid kartu cerita dengan filter kategori |
| **Panitia** | Kartu per jabatan, dikelompokkan: pelindung, inti, koordinator divisi |
| **Kontak** | Dua narahubung dengan tombol WhatsApp, Instagram, QR code |

---

## 6. Interaksi dan Gerak

- Judul hero dengan kata berganti: pergantian 2–3 detik, transisi halus.
- Bintang kuning dan checkerboard: gerak lambat dan ringan sebagai latar.
- Kartu naik sedikit saat disentuh atau di-hover.
- Angka pada blok "Angka BUF" menghitung naik saat terlihat di layar.
- **Hormati `prefers-reduced-motion`:** semua animasi dimatikan atau disederhanakan bagi pengguna yang memintanya.
- Tidak ada animasi yang menghalangi pembacaan jadwal atau kontak.

---

## 7. Mobile First

- Mayoritas pengunjung adalah siswa di ponsel. Desain dimulai dari layar ±380px.
- Menu drawer, tombol berukuran minimal 44px, dan tombol "Hubungi Panitia" selalu mudah dijangkau.
- Tabel (jadwal, paket sponsor) dibuat bisa digulir mendatar atau berubah menjadi kartu.
- Gambar diperkecil dan dimuat bertahap (lazy loading) agar ringan di koneksi lambat.

---

## 8. Aksesibilitas dan Privasi

- Rasio kontras teks minimal WCAG AA; kuning tidak untuk teks.
- Semua gambar punya teks alternatif; logo universitas dan sponsor diberi nama institusi.
- Semua elemen interaktif bisa dipakai dengan keyboard.
- Banner cookie sederhana (diperlukan hanya jika memakai analitik atau penyematan pihak ketiga): kategori Penting, Analitik, Fungsional; tombol **Terima semua**, **Tolak semua**, **Simpan pilihan**.

---

## 9. Aset yang Perlu Disiapkan

- File desain asli proposal (logo, font, kode warna, bentuk bintang, checkerboard)
- Logo 30 institusi peserta (resolusi tinggi, latar transparan)
- Foto dokumentasi BUF sebelumnya dan foto sekolah
- Foto atau profil narasumber dan konten cerita (jika ada)
- Logo sponsor (bertahap)
- Teks versi final: jadwal terkoreksi, FAQ, deskripsi tiap blok

---

## 10. Catatan Keterbatasan

- Referensi NUSX dibaca dari **teks halaman**. Tampilan visual, animasi, dan perilaku interaksi (misalnya "< drag me >", pergantian kata di judul) saya simpulkan dari teksnya dan **perlu dicek langsung di browser** sebelum ditiru.
- Pengelompokan perguruan tinggi di 4.5 adalah dugaan dan perlu dikonfirmasi.
- Kode warna dan font adalah perkiraan sampai ada file desain asli.

---

## 11. Urutan Pengerjaan

1. Kerangka dan sistem desain (warna, font, komponen kartu, tombol, motif)
2. Menu dan footer
3. Beranda: hero, kartu acara, misi, angka
4. Halaman Jadwal, Universitas, Sponsor, Kontak
5. Kelompok kampus, "Temukan jalurmu", FAQ
6. Cerita, Gallery, Archive (jika kontennya tersedia)
7. Animasi, uji mobile, aksesibilitas, metadata
