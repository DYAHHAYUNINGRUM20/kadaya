/**
 * Dokumentasi endpoint API KADAYA untuk konsumsi developer & pengujian capstone.
 */

const apiDocs = {
  aplikasi: 'KADAYA (Kapasmadya Berdaya) API',
  versi: '2.0.0',
  arsitektur: 'Modular Monolith (Routes -> Controllers -> Services -> Repositories)',
  catatan_akses_proker: 'Modul Program Kerja & Buku Pelaksanaan bersifat privat dan hanya dapat diakses oleh pengurus PKK (admin & pengurus_pokja) yang terautentikasi.',
  endpoints: {
    auth: [
      { method: 'POST', path: '/api/auth/masuk', akses: 'Publik', deskripsi: 'Masuk pengurus Pokja / Admin dan mendapatkan JWT token.' },
      { method: 'GET', path: '/api/auth/saya', akses: 'Auth', deskripsi: 'Ambil profil pengguna yang sedang login.' },
      { method: 'PATCH', path: '/api/auth/sandi', akses: 'Auth', deskripsi: 'Ubah kata sandi akun pengguna.' },
      { method: 'POST', path: '/api/auth/keluar', akses: 'Publik', deskripsi: 'Akhiri sesi pengguna.' }
    ],
    publik: [
      { method: 'GET', path: '/api/publik/beranda', akses: 'Publik', deskripsi: 'Ringkasan beranda (kegiatan terbaru, jadwal terdekat, pengumuman, statistik).' },
      { method: 'GET', path: '/api/publik/kegiatan', akses: 'Publik', deskripsi: 'Daftar dokumentasi kegiatan terbit dengan filter q, pokja, tanggal, dan pagination.' },
      { method: 'GET', path: '/api/publik/kegiatan/:id', akses: 'Publik', deskripsi: 'Detail dokumentasi kegiatan dan galeri foto.' },
      { method: 'GET', path: '/api/publik/profil-pengurus', akses: 'Publik', deskripsi: 'Struktur organisasi pengurus TP PKK.' },
      { method: 'GET', path: '/api/publik/produk', akses: 'Publik', deskripsi: 'Etalase produk UMKM binaan PKK (SDGs 5).' },
      { method: 'GET', path: '/api/publik/jadwal', akses: 'Publik', deskripsi: 'Agenda dan jadwal kegiatan warga.' },
      { method: 'GET', path: '/api/publik/pengumuman', akses: 'Publik', deskripsi: 'Pengumuman warga yang sedang aktif tayang.' },
      { method: 'GET', path: '/api/publik/statistik', akses: 'Publik', deskripsi: 'Statistik capaian Pokja, partisipasi warga, serta analitik BI (Master RW, UMKM UP2K, Survei Warga).' },
      { method: 'GET', path: '/api/publik/analitik', akses: 'Publik', deskripsi: 'Ringkasan Business Intelligence terpadu dari dataset RW, Kegiatan PKK, Produk UP2K, dan Survei Warga.' },
      { method: 'POST', path: '/api/publik/pesan', akses: 'Publik', deskripsi: 'Kirim pesan warga / pertanyaan / pesanan produk.' }
    ],
    proker_privat: [
      { method: 'GET', path: '/api/proker', akses: 'Admin / Pengurus Pokja', deskripsi: 'Daftar program kerja & daftar pelaksanaan tahunan (mendukung filter tahun, pokja_id, status, q).' },
      { method: 'POST', path: '/api/proker', akses: 'Admin / Pengurus Pokja', deskripsi: 'Tambah program kerja baru ke tahun buku yang dipilih atau tahun tersimpan.' },
      { method: 'PATCH', path: '/api/proker/:id', akses: 'Admin / Pengurus Pokja', deskripsi: 'Ubah data program kerja & status pelaksanaan.' },
      { method: 'DELETE', path: '/api/proker/:id', akses: 'Admin / Pengurus Pokja', deskripsi: 'Hapus baris program kerja.' },
      { method: 'POST', path: '/api/proker/:id/pelaksanaan', akses: 'Admin / Pengurus Pokja', deskripsi: 'Tambah entri kegiatan pelaksanaan baru pada program kerja tanpa menimpa pelaksanaan sebelumnya.' },
      { method: 'PATCH', path: '/api/proker/:id/pelaksanaan/:execId', akses: 'Admin / Pengurus Pokja', deskripsi: 'Ubah entri kegiatan pelaksanaan tertentu.' },
      { method: 'DELETE', path: '/api/proker/:id/pelaksanaan/:execId', akses: 'Admin / Pengurus Pokja', deskripsi: 'Hapus entri kegiatan pelaksanaan tertentu.' }
    ],
    kegiatan: [
      { method: 'GET', path: '/api/kegiatan', akses: 'Admin / Pengurus Pokja', deskripsi: 'Daftar dokumentasi kegiatan untuk dashboard.' },
      { method: 'GET', path: '/api/kegiatan/:id', akses: 'Admin / Pengurus Pokja', deskripsi: 'Detail dokumentasi termasuk draf untuk form edit.' },
      { method: 'POST', path: '/api/kegiatan', akses: 'Admin / Pengurus Pokja', deskripsi: 'Tambah dokumentasi kegiatan baru.' },
      { method: 'PATCH', path: '/api/kegiatan/:id', akses: 'Admin / Pengurus Pokja', deskripsi: 'Ubah dokumentasi kegiatan.' },
      { method: 'DELETE', path: '/api/kegiatan/:id', akses: 'Admin / Pengurus Pokja', deskripsi: 'Hapus dokumentasi kegiatan.' }
    ],
    produk: [
      { method: 'GET', path: '/api/produk', akses: 'Admin / Pengurus Pokja', deskripsi: 'Daftar produk UMKM untuk dashboard.' },
      { method: 'POST', path: '/api/produk', akses: 'Admin / Pengurus Pokja', deskripsi: 'Tambah produk UMKM.' },
      { method: 'PATCH', path: '/api/produk/:id', akses: 'Admin / Pengurus Pokja', deskripsi: 'Ubah produk UMKM.' },
      { method: 'DELETE', path: '/api/produk/:id', akses: 'Admin / Pengurus Pokja', deskripsi: 'Hapus produk UMKM.' }
    ],
    jadwal: [
      { method: 'GET', path: '/api/jadwal', akses: 'Admin / Pengurus Pokja', deskripsi: 'Daftar agenda jadwal untuk dashboard.' },
      { method: 'POST', path: '/api/jadwal', akses: 'Admin / Pengurus Pokja', deskripsi: 'Tambah agenda jadwal.' },
      { method: 'PATCH', path: '/api/jadwal/:id', akses: 'Admin / Pengurus Pokja', deskripsi: 'Ubah agenda jadwal.' },
      { method: 'DELETE', path: '/api/jadwal/:id', akses: 'Admin / Pengurus Pokja', deskripsi: 'Hapus agenda jadwal.' }
    ],
    upload: [
      { method: 'POST', path: '/api/upload', akses: 'Admin / Pengurus Pokja', deskripsi: 'Unggah berkas foto (lokal / Cloudinary).' }
    ],
    admin: [
      { method: 'GET', path: '/api/admin/statistik', akses: 'Admin', deskripsi: 'Statistik lengkap portal admin.' },
      { method: 'GET/POST/PATCH', path: '/api/admin/pengguna', akses: 'Admin', deskripsi: 'Manajemen akun pengurus Pokja & Admin.' },
      { method: 'GET/PATCH', path: '/api/admin/pesan', akses: 'Admin', deskripsi: 'Kelola kotak masuk pesan warga.' },
      { method: 'PATCH', path: '/api/admin/kegiatan/:id/status', akses: 'Admin', deskripsi: 'Moderasi status dokumentasi kegiatan.' },
      { method: 'GET/POST/PATCH/DELETE', path: '/api/admin/pengumuman', akses: 'Admin', deskripsi: 'Manajemen pengumuman warga.' },
      { method: 'GET/POST/PATCH/DELETE', path: '/api/admin/pengurus', akses: 'Admin', deskripsi: 'Manajemen struktur profil pengurus PKK.' },
      { method: 'GET', path: '/api/admin/log', akses: 'Admin', deskripsi: 'Log audit aktivitas sistem.' }
    ]
  }
};

module.exports = apiDocs;
