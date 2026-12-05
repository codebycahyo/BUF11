# BUF #11 — Bamsayota University Fair

Situs informasi resmi **Bamsayota University Fair ke-11** (19–20 Januari 2027), dihosting di subdomain `https://buf.bamsayota.id`.

## Stack

- Next.js 15 (App Router)
- React 19, Tailwind CSS 3
- Framer Motion, Lenis, Embla Carousel

## Pengembangan

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

## Build produksi

```bash
npm run build
npm start
```

## Data konten

Konten statis berada di folder `data/` (universitas, jadwal, sponsor, FAQ, galeri, arsip, panitia).

## Form pendaftaran

`register` mengarahkan ke WhatsApp panitia setelah validasi client-side — tidak ada backend terpisah.

## Situs sekolah

Portal utama SMANSABA: [https://bamsayota.id](https://bamsayota.id) — proyek Astro di folder `bamsayota-main`.
