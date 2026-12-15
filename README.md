# KADAYA (Kapasmadya Berdaya)

Platform web resmi **Tim Penggerak PKK Kelurahan Kapasmadya Baru, Kecamatan Tambaksari, Kota Surabaya**.

KADAYA menjadi wadah digital terpusat untuk mendokumentasikan kegiatan Pokja I sampai IV secara seragam, memamerkan karya dan produk UMKM binaan anggota PKK (UP2K), mengumumkan jadwal posyandu dan pertemuan warga, serta memperkuat keterbukaan informasi publik kelurahan. Proyek ini mendukung **SDGs Nomor 5: Kesetaraan Gender**.

---

## Daftar Isi

1. [Tech Stack](#1-tech-stack)
2. [Dukungan terhadap SDGs 5](#2-dukungan-terhadap-sdgs-5)
3. [Fitur Berdasarkan Peran](#3-fitur-berdasarkan-peran)
4. [Struktur Repositori](#4-struktur-repositori)
5. [Menjalankan Proyek](#5-menjalankan-proyek)
6. [Environment Variables](#6-environment-variables)
7. [Pengujian](#7-pengujian)
8. [Dokumentasi API](#8-dokumentasi-api)
9. [Deployment](#9-deployment)
10. [Akun Awal](#10-akun-awal)
11. [Mitra Implementasi](#11-mitra-implementasi)

---

## 1. Tech Stack

| Lapisan | Teknologi |
|---|---|
| Frontend | React (Vite), React Router v6, Tailwind CSS, Lucide Icons |
| Backend | Node.js (Express), JWT, bcryptjs, CORS, express-rate-limit, multer |
| Database | PostgreSQL (driver `pg`, SQL murni) dengan *Smart Data Store* sebagai cadangan untuk pengujian |

---

## 2. Dukungan terhadap SDGs 5

| Target SDGs 5 | Implementasi di KADAYA |
|---|---|
| **5.5** Kepemimpinan & partisipasi perempuan | Profil pengurus TP PKK dan ketua Pokja I–IV, serta halaman statistik partisipasi perempuan di posyandu, pelatihan, dan forum warga. |
| **5.a** Hak atas sumber daya ekonomi | Etalase UMKM UP2K menampilkan nama ibu pengrajin, nomor WhatsApp, domisili RT/RW, dan tombol pesan langsung via WhatsApp. Transaksi dilakukan di luar platform agar usaha tetap mandiri. |
| **5.b** Teknologi & inklusi digital | Teks minimal 18px, target sentuh minimal 48px, panduan 3 langkah bergambar, dan formulir dokumentasi yang hanya mewajibkan 3 kolom. |

---

## 3. Fitur Berdasarkan Peran

### A. Pengguna Publik (warga, generasi muda, calon pembeli)
1. **Beranda:** pencarian cepat, pintasan Pokja I–IV, dokumentasi terbaru, agenda terdekat, banner edukasi SDGs 5.
2. **Profil PKK:** visi, misi, 10 Program Pokok PKK, dan struktur pengurus.
3. **Arsip Kegiatan:** filter kata kunci, filter Pokja, dan filter kalender tanggal.
4. **Detail Dokumentasi:** uraian, statistik peserta, lokasi, galeri foto, tombol bagikan ke WhatsApp, dan salin tautan.
5. **Etalase Produk UMKM (non-transaksi):** foto, nama produk, kategori Pokja, harga, nama dan kontak pemilik, tombol "Pesan via WhatsApp".
6. **Jadwal & Agenda:** agenda mendatang dan riwayat kegiatan yang tertaut ke arsip.
7. **Papan Pengumuman:** imunisasi, bansos, pelatihan gratis.
8. **Statistik Capaian:** data per Pokja, kegiatan bulanan, dan indikator SDGs 5.
9. **Kontak Warga:** info sekretariat dan formulir pesan (pertanyaan, pesanan produk, relawan).

### B. Pengurus Pokja (`/dashboard`)
1. **Ringkasan:** sapaan, jumlah dokumentasi Pokja, panduan 3 langkah bergambar, tombol cepat.
2. **Formulir Dokumentasi:** 3 kolom wajib (judul, tanggal, Pokja yang terkunci otomatis). Lokasi, peserta, ringkasan, dan foto bersifat opsional.
3. **Draf otomatis:** isian formulir tersimpan sementara di browser.
4. **Kelola Produk Pokja:** tambah, ubah, hapus karya anggota beserta nama pemilik dan kontak WhatsApp.
5. **Kelola Jadwal Pokja:** tambah dan atur agenda wilayahnya.
6. **Buku Program Kerja & Pelaksanaan** (`/dashboard/proker`, `/admin/proker`): privat, hanya untuk pengurus Pokja dan admin. Mendukung banyak program kerja dan banyak kegiatan pelaksanaan per tahun buku.

### C. Admin Kelurahan (`/admin`)
1. **Statistik Admin:** pesan masuk baru, total dokumentasi, akun terdaftar, produk aktif.
2. **Manajemen Akun:** buat akun PIC Pokja atau Admin, reset sandi, nonaktifkan akun.
3. **Moderasi Dokumentasi:** tinjau semua kegiatan, sembunyikan atau tayangkan kembali.
4. **Kotak Masuk Pesan Warga:** baca, tandai selesai, balas ke WhatsApp pengirim.
5. **Manajemen Pengumuman:** atur masa tayang dan tandai pengumuman penting.
6. **Audit Log:** rekam jejak tambah, ubah, hapus, dan login.

---

## 4. Struktur Repositori

```
kadaya/
├── README.md
├── package.json                # Script pintasan (dev, test, build) untuk monorepo
├── docker-compose.yml          # PostgreSQL untuk pengembangan lokal
├── .gitignore
│
├── database/
│   ├── schema.sql              # Tabel, indeks, dan view PostgreSQL
│   ├── seed.sql                # Data awal PKK Kelurahan Kapasmadya Baru
│   └── migrations/             # Skrip pembaruan data (dijalankan manual bila perlu)
│
├── backend/                    # Express API (dapat dipisah ke repo GitHub Backend)
│   ├── package.json
│   ├── .env.example
│   ├── tests/                  # Pengujian API (node --test)
│   ├── uploads/                # Penyimpanan foto lokal (isi tidak di-commit)
│   ├── data/                   # Cache data lokal mode in-memory (tidak di-commit)
│   └── src/
│       ├── index.js            # Entry point Express dan /api/docs
│       ├── config/             # Koneksi database
│       ├── middleware/         # JWT, RBAC, security headers, rate limit, error handler
│       ├── routes/             # Definisi endpoint
│       ├── controllers/        # Handler request/response
│       ├── services/           # Logika bisnis, validasi, cache TTL
│       ├── repositories/       # Akses data (PostgreSQL dan JSON store)
│       ├── utils/              # Logger, sanitasi XSS, dokumentasi API
│       └── scripts/            # Seed database
│
└── frontend/                   # React + Vite (dapat dipisah ke repo GitHub Frontend)
    ├── package.json
    ├── .env.example
    ├── vite.config.js          # Code splitting (manualChunks) dan proxy dev
    ├── tailwind.config.js
    ├── vercel.json             # SPA rewrite untuk Vercel
    ├── public/                 # Logo dan gambar statis
    └── src/
        ├── main.jsx
        ├── App.jsx             # React.lazy, Suspense, ErrorBoundary
        ├── components/
        │   ├── ui/             # Design system: Button, Input, Card, Modal, Badge, PageLoader, ErrorBoundary
        │   └── proker/         # Komponen fitur Program Kerja
        ├── context/            # AuthContext dan ToastContext
        ├── services/           # api.js (klien HTTP dengan retry untuk GET)
        ├── utils/              # Validasi dan sanitasi input sisi klien
        └── pages/
            ├── publik/         # Halaman warga
            ├── auth/           # Login pengurus
            ├── dashboard/      # Panel Pengurus Pokja
            └── admin/          # Panel Admin Kelurahan
```

---

## 5. Menjalankan Proyek

**Prasyarat:** Node.js 18 atau lebih baru (disarankan 20+), dan PostgreSQL (Docker atau instalasi lokal).

### Langkah 1 — Database

Dengan Docker (skema dan seed dimuat otomatis):

```bash
docker compose up -d
```

Dengan PostgreSQL lokal:

```bash
psql -U postgres -d kadaya -f database/schema.sql
psql -U postgres -d kadaya -f database/seed.sql
```

> Jika PostgreSQL belum berjalan, backend otomatis memakai *Smart Data Store* (in-memory) berisi data yang sama dengan `seed.sql`, sehingga seluruh fitur tetap bisa dicoba. Mode ini hanya untuk pengembangan dan pengujian, bukan untuk produksi.

### Langkah 2 — Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

API berjalan di `http://localhost:4000`.

### Langkah 3 — Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Aplikasi berjalan di `http://localhost:5173`. Saat pengembangan, Vite meneruskan `/api` dan `/uploads` ke `localhost:4000`.

### Pintasan dari folder root

```bash
npm run dev:backend
npm run dev:frontend
npm run test:backend
npm run build:frontend
npm run seed:db
```

---

## 6. Environment Variables

**`backend/.env`** (salin dari `.env.example`)

| Variabel | Fungsi |
|---|---|
| `PORT`, `NODE_ENV` | Port dan mode server |
| `DATABASE_URL` atau `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Koneksi PostgreSQL |
| `DB_SSL` | Isi `true` untuk PostgreSQL cloud (Supabase, Neon, Render) |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Penandatanganan token. **Wajib diganti** dengan nilai acak yang panjang di produksi |
| `CLIENT_URL` | Origin frontend untuk CORS (boleh lebih dari satu, pisahkan koma) |
| `UPLOAD_DIR` | Folder penyimpanan foto (opsional, untuk persistent disk) |
| `CLOUDINARY_*` | Opsional. Jika diisi, unggahan foto otomatis ke Cloudinary |

**`frontend/.env`** (salin dari `.env.example`)

| Variabel | Fungsi |
|---|---|
| `VITE_API_URL` | URL backend live. Kosongkan saat pengembangan lokal |

File `.env` tidak boleh di-commit.

---

## 7. Pengujian

```bash
cd backend
npm test
```

Pengujian memakai `node --test` dan berjalan pada mode in-memory. Cakupannya: endpoint info dan dokumentasi, pembatasan akses Proker, endpoint publik beserta sanitasi XSS pada formulir kontak, dan pembuatan beberapa program kerja dan pelaksanaan.

---

## 8. Dokumentasi API

Setelah backend berjalan, daftar endpoint tersedia di `GET /api/docs` (contoh lokal: `http://localhost:4000/api/docs`). Ringkasan grup endpoint:

| Prefix | Keterangan |
|---|---|
| `/api/auth` | Login, logout, profil pengguna |
| `/api/publik` | Data publik: beranda, statistik, pengumuman, kontak |
| `/api/kegiatan` | Dokumentasi kegiatan Pokja |
| `/api/produk` | Produk UMKM |
| `/api/jadwal` | Agenda |
| `/api/proker` | Program kerja (privat, butuh login) |
| `/api/upload` | Unggah foto |
| `/api/admin` | Fitur admin kelurahan |

---

## 9. Deployment

Frontend dan backend di-deploy terpisah.

- **Frontend (Vercel):** root directory `frontend`, build command `npm run build`, output `dist`. Isi `VITE_API_URL` dengan URL backend live. Aturan SPA rewrite sudah ada di `vercel.json`.
- **Backend:** deploy folder `backend` ke layanan Node.js (Render, Railway, VPS, atau lainnya), isi environment variables pada bagian 6, dan arahkan ke PostgreSQL online.
- **Database:** jalankan `database/schema.sql` lalu `database/seed.sql` pada PostgreSQL online.
- **Foto unggahan:** gunakan Cloudinary atau persistent disk (`UPLOAD_DIR`), karena penyimpanan lokal pada layanan serverless tidak permanen.

---

## 10. Akun Awal

Akun bawaan dari `seed.sql`. Segera ganti kata sandi setelah login pertama, dan jangan memakai kata sandi ini di lingkungan produksi.

| Peran | Email | Kata Sandi |
|---|---|---|
| Admin Kelurahan | `admin@kadaya.local` | `Sandi4998#` |
| Pengurus Pokja I | `pokja1@kadaya.local` | `Pokja#2026` |
| Pengurus Pokja II | `pokja2@kadaya.local` | `Pokja#2026` |
| Pengurus Pokja III | `pokja3@kadaya.local` | `Pokja#2026` |
| Pengurus Pokja IV | `pokja4@kadaya.local` | `Pokja#2026` |

Admin dapat membuat akun baru dan mereset sandi lewat `/admin/pengguna`.

---

## 11. Mitra Implementasi

- **Mitra:** Tim Penggerak PKK Kelurahan Kapasmadya Baru
- **Alamat:** Jl. Kapas Madya II No. 54, Kelurahan Kapasmadya Baru, Kecamatan Tambaksari, Kota Surabaya, Jawa Timur 60134
- **Konteks:** Proyek Implementasi Studi Independen, Mahasiswa D4 Manajemen Informatika Semester 5
