
const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');
const logger = require('../utils/logger');
const biDatasets = require('./biDatasets.json');

let usePostgres = false;

// Vercel menggunakan filesystem read-only.
const IS_VERCEL_RUNTIME = process.env.VERCEL === '1';

const IS_PRODUCTION =
  process.env.NODE_ENV === 'production' || IS_VERCEL_RUNTIME;

const DATA_DIR = path.join(__dirname, '../../data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

const datasetKegiatan = biDatasets.kegiatan_bi.map((k, idx) => ({
  id: idx + 1,
  judul: k.judul,
  tanggal: k.tanggal,
  pokja_id: k.pokja_id,
  pengguna_id: k.pengguna_id,
  ringkasan:
    k.kode_kegiatan === 'KEG-028'
      ? 'Kegiatan bersama Ketua TP PKK Kelurahan Kapasmadya Baru dalam mengoptimalkan lahan pekarangan melalui penanaman tanaman pangan, Tanaman Obat Keluarga (TOGA), dan tanaman hias untuk mendukung ketahanan pangan serta menciptakan lingkungan yang asri dan produktif.'
      : k.ringkasan,
  lokasi: k.lokasi,
  jumlah_peserta: 0,
  tautan_sosmed: k.tautan_sosmed || 'https://www.instagram.com/pkk_kapasmadyabaru/',
  status: k.status,
  foto_sampul: k.foto_sampul || `/images/ilustrasi-pokja-${k.pokja_id || 1}.svg`,
  kode_kegiatan: k.kode_kegiatan,
  id_rw: k.id_rw,
  sumber_data: k.sumber_data,
  ketepatan_tanggal: k.ketepatan_tanggal,
  sasaran: k.sasaran,
  sumber_dana: k.sumber_dana,
  cakupan_wilayah: k.cakupan_wilayah,
  dibuat_pada: `${k.tanggal}T08:00:00Z`,
  diperbarui_pada: `${k.tanggal}T08:00:00Z`
}));

const datasetProduk = biDatasets.produk_up2k.map((p, idx) => ({
  id: idx + 1,
  ...p,
  dibuat_pada: '2026-11-15T08:00:00Z'
}));

const defaultData = {
  pokja: [
    {
      id: 1,
      nama: 'Pokja I',
      singkatan: 'Penghayatan & Gotong Royong',
      deskripsi: 'Pembinaan mental spiritual, pola asuh anak & remaja (PAAR), kesadaran hukum, dan semangat gotong royong warga.',
      warna_heksadesimal: '#2563EB',
      warna_teks: '#ffffff'
    },
    {
      id: 2,
      nama: 'Pokja II',
      singkatan: 'Pendidikan & Keterampilan',
      deskripsi: 'Peningkatan pendidikan keluarga, literasi digital, pemberdayaan ekonomi perempuan melalui UP2K (Usaha Peningkatan Pendapatan Keluarga).',
      warna_heksadesimal: '#DB2777',
      warna_teks: '#ffffff'
    },
    {
      id: 3,
      nama: 'Pokja III',
      singkatan: 'Penguatan Ketahanan Pangan',
      deskripsi: 'Pemanfaatan pekarangan (AKU HATINYA PKK), pangan Beragam, Bergizi, Seimbang dan Aman (B2SA), serta tata laksana rumah tangga.',
      warna_heksadesimal: '#0284C7',
      warna_teks: '#ffffff'
    },
    {
      id: 4,
      nama: 'Pokja IV',
      singkatan: 'Kesehatan & Lingkungan',
      deskripsi: 'Pelayanan Posyandu, pencegahan stunting, kelestarian lingkungan hidup, serta perencanaan keluarga sehat berkualitas.',
      warna_heksadesimal: '#E11D48',
      warna_teks: '#ffffff'
    }
  ],

  pengguna: [
    {
      id: 1,
      nama: 'Admin Kelurahan Kapasmadya Baru',
      email: 'admin@kadaya.local',
      password_hash: '$2a$10$RFCFuoRNIsqKw7lRLP6p..2sNbKEjwTYbMD640hmlEaTdTA9ORWXG',
      peran: 'admin',
      pokja_id: null,
      wajib_ganti_sandi: false,
      aktif: true
    },
    {
      id: 2,
      nama: 'Mbak Hilwa Nabila (PIC Pokja I)',
      email: 'pokja1@kadaya.local',
      password_hash: '$2a$10$NgBCpZsvo3tGaIbM8zxoK.5Z5RqJnz6/hdH7ijrkqb006tu4z7t8m',
      peran: 'pengurus_pokja',
      pokja_id: 1,
      wajib_ganti_sandi: false,
      aktif: true
    },
    {
      id: 3,
      nama: 'Ibu Tri Astuti (PIC Pokja II)',
      email: 'pokja2@kadaya.local',
      password_hash: '$2a$10$NgBCpZsvo3tGaIbM8zxoK.5Z5RqJnz6/hdH7ijrkqb006tu4z7t8m',
      peran: 'pengurus_pokja',
      pokja_id: 2,
      wajib_ganti_sandi: false,
      aktif: true
    },
    {
      id: 4,
      nama: 'Ibu Nurul Aini (PIC Pokja III)',
      email: 'pokja3@kadaya.local',
      password_hash: '$2a$10$NgBCpZsvo3tGaIbM8zxoK.5Z5RqJnz6/hdH7ijrkqb006tu4z7t8m',
      peran: 'pengurus_pokja',
      pokja_id: 3,
      wajib_ganti_sandi: false,
      aktif: true
    },
    {
      id: 5,
      nama: 'Bidan Dewi Lestari (PIC Pokja IV)',
      email: 'pokja4@kadaya.local',
      password_hash: '$2a$10$NgBCpZsvo3tGaIbM8zxoK.5Z5RqJnz6/hdH7ijrkqb006tu4z7t8m',
      peran: 'pengurus_pokja',
      pokja_id: 4,
      wajib_ganti_sandi: false,
      aktif: true
    }
  ],

  profil_pengurus: [
    { id: 1, nama: 'WORO RENIE TRISYANTI', jabatan: 'Ketua PKK', pokja_id: null, alamat: 'MEDOKAN ASRI UTARA II BLOK G NO.20D', periode: '2024 - 2029', foto_url: null, urutan: 1, aktif: true },
    { id: 2, nama: 'SITI KHADIJAH', jabatan: 'Wakil PKK', pokja_id: null, alamat: 'KAPAS BARU 7/26', periode: '2024 - 2029', foto_url: null, urutan: 2, aktif: true },
    { id: 3, nama: 'YULIANA MARTI WAHYUDI', jabatan: 'Sekretaris PKK', pokja_id: null, alamat: 'KAPAS LOR WETAN 3/8', periode: '2024 - 2029', foto_url: null, urutan: 3, aktif: true },
    { id: 4, nama: 'HILWA JAUDAH', jabatan: 'Sekretaris PKK', pokja_id: null, alamat: 'KAPAS BARU 11/6', periode: '2024 - 2029', foto_url: null, urutan: 4, aktif: true },
    { id: 5, nama: 'YULI YUSWANDARI, SE', jabatan: 'Bendahara PKK', pokja_id: null, alamat: 'KARANGGAYAM NO.25', periode: '2024 - 2029', foto_url: null, urutan: 5, aktif: true },
    { id: 6, nama: 'DRA. HJ. SRI WAHYUNI', jabatan: 'Ketua Pokja I', pokja_id: 1, alamat: 'KAPAS BARU 4/12', periode: '2024 - 2029', foto_url: null, urutan: 6, aktif: true },
    { id: 7, nama: 'TRI ASTUTI, S.PD', jabatan: 'Ketua Pokja II', pokja_id: 2, alamat: 'KAPAS MADYA II/54', periode: '2024 - 2029', foto_url: null, urutan: 7, aktif: true },
    { id: 8, nama: 'NURUL AINI', jabatan: 'Ketua Pokja III', pokja_id: 3, alamat: 'KAPAS MADYA 3B/18', periode: '2024 - 2029', foto_url: null, urutan: 8, aktif: true },
    { id: 9, nama: 'BIDAN DEWI LESTARI, AMD.KEB', jabatan: 'Ketua Pokja IV', pokja_id: 4, alamat: 'KAPAS MADYA BARU IV/21', periode: '2024 - 2029', foto_url: null, urutan: 9, aktif: true },
    { id: 10, nama: 'SITI AMINAH', jabatan: 'Anggota Pokja I', pokja_id: 1, alamat: 'KAPAS BARU 8/15', periode: '2024 - 2029', foto_url: null, urutan: 10, aktif: true },
    { id: 11, nama: 'RATNA DEWI', jabatan: 'Anggota Pokja II', pokja_id: 2, alamat: 'KAPAS LOR 2/30', periode: '2024 - 2029', foto_url: null, urutan: 11, aktif: true },
    { id: 12, nama: 'SRI MULYANI', jabatan: 'Anggota Pokja III', pokja_id: 3, alamat: 'KAPAS MADYA 1/10', periode: '2024 - 2029', foto_url: null, urutan: 12, aktif: true },
    { id: 13, nama: 'WARSINI', jabatan: 'Anggota Pokja IV', pokja_id: 4, alamat: 'KAPAS BARU 9/4', periode: '2024 - 2029', foto_url: null, urutan: 13, aktif: true }
  ],

  kegiatan: datasetKegiatan,

  kegiatan_foto: [
    {
      id: 1,
      kegiatan_id: 28,
      url: '/images/pokja-iii-pemanfaatan-lahan-pekarangan.jpg',
      keterangan: 'Dokumentasi kegiatan Pemanfaatan Lahan Pekarangan (Hatinya PKK) Bersama Ketua PKK, 25 Mei 2026',
      adalah_sampul: true,
      urutan: 1
    }
  ],

  produk: datasetProduk,

  jadwal: [
    {
      id: 1,
      judul: 'Posyandu ILP Balita & Lansia Rutin RW 02',
      tanggal: '2026-11-25',
      waktu_mulai: '08:00',
      waktu_selesai: '11:30',
      lokasi: 'Balai RW 02 Kapasmadya Baru',
      pokja_id: 4,
      kegiatan_id: null,
      keterangan: 'Penimbangan berat badan, imunisasi, dan konseling gizi pencegahan stunting.',
      status: 'akan_datang'
    },
    {
      id: 2,
      judul: 'Rapat Koordinasi Pleno Bulanan Pengurus PKK',
      tanggal: '2026-11-28',
      waktu_mulai: '15:30',
      waktu_selesai: '17:30',
      lokasi: 'Pendopo Kelurahan Lt. 2',
      pokja_id: null,
      kegiatan_id: null,
      keterangan: 'Evaluasi program kerja Pokja I-IV dan persiapan gebyar akhir tahun.',
      status: 'akan_datang'
    },
    {
      id: 3,
      judul: 'Bazar Produk Olahan Pangan Lokal & Kerajinan UP2K',
      tanggal: '2026-12-05',
      waktu_mulai: '07:00',
      waktu_selesai: '12:00',
      lokasi: 'Halaman Kantor Kelurahan',
      pokja_id: 2,
      kegiatan_id: null,
      keterangan: 'Pameran karya ibu-ibu PKK sekaligus etalase produk binaan KADAYA.',
      status: 'akan_datang'
    },
    {
      id: 4,
      judul: 'Pemeriksaan Jentik & Kerja Bakti Kebersihan Lingkungan',
      tanggal: '2026-12-10',
      waktu_mulai: '06:30',
      waktu_selesai: '09:00',
      lokasi: 'Lingkungan RW 01 - 05',
      pokja_id: 4,
      kegiatan_id: null,
      keterangan: 'Gerakan PSN serentak bersama warga dan kader Jumantik PKK.',
      status: 'akan_datang'
    },
    {
      id: 5,
      judul: 'Aksi Panen Raya Sayur Hidroponik "AKU HATINYA PKK"',
      tanggal: '2026-11-10',
      waktu_mulai: '08:00',
      waktu_selesai: '10:00',
      lokasi: 'Kebun Gizi RW 02',
      pokja_id: 3,
      kegiatan_id: 28,
      keterangan: 'Sudah terlaksana dengan sukses.',
      status: 'selesai'
    }
  ],

  pengumuman: [
    {
      id: 1,
      judul: 'Jadwal Pemberian Vitamin A & Posyandu ILP Balita/Lansia',
      isi: 'Diberitahukan kepada seluruh ibu balita Kelurahan Kapasmadya Baru agar membawa buku KIA pada jadwal Posyandu terdekat di RW 01–08 untuk mendapatkan kapsul Vitamin A biru/merah serta layanan cek kesehatan gratis.',
      penting: true,
      tayang_mulai: '2026-11-01',
      tayang_sampai: '2027-06-30'
    },
    {
      id: 2,
      judul: 'Pendaftaran Pelatihan Tata Boga, Kemasan & Digital Marketing UP2K',
      isi: 'Pokja II PKK membuka kelas pelatihan keterampilan desain kemasan modern dan pemasaran digital bagi pelaku UMKM dan ibu-ibu PKK Kapasmadya Baru. Gratis tanpa dipungut biaya. Hubungi Sekretariat PKK kelurahan.',
      penting: false,
      tayang_mulai: '2026-11-15',
      tayang_sampai: '2027-06-30'
    },
    {
      id: 3,
      judul: 'Etalase Karya KADAYA: Dukung Usaha Ibu-Ibu PKK Kita',
      isi: 'Kini warga dapat melihat 28 produk olahan pangan, minuman herbal, dan kerajinan karya ibu-ibu PKK (UP2K RW 01–08) langsung di website KADAYA. Klik tombol Pesan via WhatsApp pada kartu produk untuk pemesanan langsung.',
      penting: true,
      tayang_mulai: '2026-11-01',
      tayang_sampai: '2027-06-30'
    },
    {
      id: 4,
      judul: 'Pendampingan Gratis Pengurusan NIB, PIRT & Sertifikasi Halal UMKM',
      isi: 'Berdasarkan hasil survei warga dan pendataan UP2K di RW 01–08, Pokja II memfasilitasi pendampingan pendaftaran NIB (OSS), izin edar PIRT, dan sertifikasi Halal gratis bagi pelaku usaha mikro anggota PKK.',
      penting: true,
      tayang_mulai: '2026-12-01',
      tayang_sampai: '2027-06-30'
    },
    {
      id: 5,
      judul: 'Gerakan Urban Farming AKU HATINYA PKK & Pengelolaan Bank Sampah',
      isi: 'Pokja III mengajak seluruh kader dan warga RW 01–08 mengoptimalkan pekarangan rumah untuk tanaman pangan/TOGA serta menyetorkan sampah pilahan ke Bank Sampah di masing-masing RW.',
      penting: false,
      tayang_mulai: '2026-12-01',
      tayang_sampai: '2027-06-30'
    },
    {
      id: 6,
      judul: 'Program Gempur 2T & Edukasi Gizi Balita Cegah Stunting',
      isi: 'Pokja IV bersama Puskesmas Gading dan kader KSH membuka layanan konsultasi gizi balita, pendampingan ibu hamil, serta pemantauan tumbuh kembang anak secara berkala di seluruh Posyandu RW 01–08.',
      penting: false,
      tayang_mulai: '2026-12-01',
      tayang_sampai: '2027-06-30'
    }
  ],

  pesan_kontak: [
    {
      id: 1,
      nama_pengirim: 'Rina Agustina',
      kontak_pengirim: '081299887766',
      jenis: 'pesanan_produk',
      produk_id: 2,
      pesan: 'Halo, saya ingin memesan Kripik Tempe Renyah Barokah (UP2K Sejahtera 01) sebanyak 10 bungkus untuk acara keluarga hari Minggu depan. Apakah stok tersedia?',
      status: 'dibaca',
      catatan_admin: 'Diteruskan ke UP2K Sejahtera 01 via WhatsApp',
      dibuat_pada: '2026-11-20T10:15:00Z'
    },
    {
      id: 2,
      nama_pengirim: 'Fajar Ramadhan',
      kontak_pengirim: 'fajar.ramadhan@mhs.unesa.ac.id',
      jenis: 'relawan',
      produk_id: null,
      pesan: 'Selamat siang ibu pengurus PKK, saya mahasiswa yang ingin menjadi relawan mengajar literasi digital untuk anak-anak di Pojok Bacaan RW 03. Bagaimana mekanismenya?',
      status: 'baru',
      catatan_admin: null,
      dibuat_pada: '2026-11-21T14:40:00Z'
    },
    {
      id: 3,
      nama_pengirim: 'Dewi Sartika',
      kontak_pengirim: '085744332211',
      jenis: 'pertanyaan',
      produk_id: null,
      pesan: 'Mohon info persyaratan untuk bergabung dalam kelompok UP2K binaan Pokja II apakah harus sudah memiliki produk sendiri?',
      status: 'dibalas',
      catatan_admin: 'Dijawab via chat WA',
      dibuat_pada: '2026-11-22T09:12:00Z'
    }
  ],

  program_kerja: [
    { id: 1, tahun: 2025, pokja_id: 2, kode_bidang: 'I', nama_bidang: 'Program Pendidikan dan Keterampilan', nomor_urut: 1, kegiatan: 'Pendataan ulang PAUD, SPS (PPT) se-wilayah Kelurahan Kapasmadya', sasaran: 'SPS (PPT) se-wilayah Kelurahan Kapasmadya Baru', sumber_dana: 'Swadaya', bulan_pelaksanaan: [2], daftar_pelaksanaan: [{ id: 'seed-1-1', tanggal: '2025-02-05', bulan: 2, uraian: 'Pendataan ulang PAUD & SPS se-Kelurahan', lokasi: 'Kelurahan Kapasmadya Baru', jumlah_peserta: 24, keterangan: 'Terlaksana pada tgl 5-2-2025' }], status_pelaksanaan: 'terlaksana', tanggal_pelaksanaan: '2025-02-05', keterangan: 'Terlaksana pada tgl 5-2-2025', pengguna_id: 3 },
    { id: 2, tahun: 2025, pokja_id: 2, kode_bidang: 'I', nama_bidang: 'Program Pendidikan dan Keterampilan', nomor_urut: 2, kegiatan: 'Sosialisasi Literasi di Taman Baca di wilayah Kelurahan Kapasmadya', sasaran: 'PKK RW 1-8 & masyarakat', sumber_dana: 'Swadaya', bulan_pelaksanaan: [3], daftar_pelaksanaan: [{ id: 'seed-2-1', tanggal: '2025-03-20', bulan: 3, uraian: 'Sosialisasi Literasi Taman Baca', lokasi: 'Taman Baca RW 03', jumlah_peserta: 30, keterangan: 'Terlaksana pada tgl 20-3-2025' }], status_pelaksanaan: 'terlaksana', tanggal_pelaksanaan: '2025-03-20', keterangan: 'Terlaksana pada tgl 20-3-2025', pengguna_id: 3 },
    { id: 3, tahun: 2025, pokja_id: 2, kode_bidang: 'I', nama_bidang: 'Program Pendidikan dan Keterampilan', nomor_urut: 3, kegiatan: 'Pendataan ulang kader BKB se-wilayah kelurahan', sasaran: 'Kader BKB se-wilayah kelurahan RW 1-8', sumber_dana: 'Swadaya', bulan_pelaksanaan: [], daftar_pelaksanaan: [], status_pelaksanaan: 'belum_terlaksana', tanggal_pelaksanaan: null, keterangan: '', pengguna_id: 3 },
    { id: 4, tahun: 2025, pokja_id: 2, kode_bidang: 'I', nama_bidang: 'Program Pendidikan dan Keterampilan', nomor_urut: 4, kegiatan: 'Sosialisasi deteksi dini kekerasan terhadap anak', sasaran: 'Ketua PKK RW 1-8', sumber_dana: 'Swadaya', bulan_pelaksanaan: [], daftar_pelaksanaan: [], status_pelaksanaan: 'belum_terlaksana', tanggal_pelaksanaan: null, keterangan: '', pengguna_id: 3 },
    { id: 5, tahun: 2025, pokja_id: 2, kode_bidang: 'I', nama_bidang: 'Program Pendidikan dan Keterampilan', nomor_urut: 5, kegiatan: 'Pelatihan sekolah ramah anak', sasaran: 'Bunda-bunda pendidik RW 1-8 Pokja 1-4', sumber_dana: 'Swadaya', bulan_pelaksanaan: [], daftar_pelaksanaan: [], status_pelaksanaan: 'belum_terlaksana', tanggal_pelaksanaan: null, keterangan: '', pengguna_id: 3 },
    { id: 6, tahun: 2025, pokja_id: 2, kode_bidang: 'II', nama_bidang: 'Pengembangan Kehidupan Berkoperasi', nomor_urut: 1, kegiatan: 'Pembentukan koperasi UP2K tingkat kelurahan', sasaran: 'PKK RW 1-8 & Ketua Pokja 1-4', sumber_dana: 'Swadaya', bulan_pelaksanaan: [], daftar_pelaksanaan: [], status_pelaksanaan: 'belum_terlaksana', tanggal_pelaksanaan: null, keterangan: '', pengguna_id: 3 },
    { id: 7, tahun: 2026, pokja_id: 2, kode_bidang: 'I', nama_bidang: 'Program Pendidikan dan Keterampilan', nomor_urut: 1, kegiatan: 'Pendataan ulang PAUD, SPS/PPT se-wilayah Kelurahan Kapasmadya', sasaran: 'SPS (PPT) se-wilayah Kelurahan Kapasmadya Baru', sumber_dana: 'Swadaya', bulan_pelaksanaan: [1], daftar_pelaksanaan: [{ id: 'seed-7-1', tanggal: '2026-01-15', bulan: 1, uraian: 'Pendataan PAUD & SPS Tahap I', lokasi: 'RW 1-8', jumlah_peserta: 20, keterangan: 'Terlaksana pada bulan Januari 2026' }], status_pelaksanaan: 'terlaksana', tanggal_pelaksanaan: '2026-01-15', keterangan: 'Terlaksana pada bulan Januari 2026', pengguna_id: 3 },
    { id: 8, tahun: 2026, pokja_id: 2, kode_bidang: 'I', nama_bidang: 'Program Pendidikan dan Keterampilan', nomor_urut: 2, kegiatan: 'Sosialisasi Literasi Taman Baca di wilayah Kelurahan Kapasmadya', sasaran: 'PKK RW 1-8 dan masyarakat', sumber_dana: 'Swadaya', bulan_pelaksanaan: [2], daftar_pelaksanaan: [], status_pelaksanaan: 'terlaksana', tanggal_pelaksanaan: '2026-02-12', keterangan: 'Terlaksana pada bulan Februari 2026', pengguna_id: 3 },
    { id: 9, tahun: 2026, pokja_id: 2, kode_bidang: 'I', nama_bidang: 'Program Pendidikan dan Keterampilan', nomor_urut: 3, kegiatan: 'Pendataan ulang kader BKB se-wilayah kelurahan', sasaran: 'Kader BKB RW 1-8', sumber_dana: 'Swadaya', bulan_pelaksanaan: [1], daftar_pelaksanaan: [], status_pelaksanaan: 'terlaksana', tanggal_pelaksanaan: '2026-01-22', keterangan: 'Terlaksana pada bulan Januari 2026', pengguna_id: 3 },
    { id: 10, tahun: 2026, pokja_id: 2, kode_bidang: 'I', nama_bidang: 'Program Pendidikan dan Keterampilan', nomor_urut: 4, kegiatan: 'Sosialisasi deteksi dini kekerasan dan hidup bersih', sasaran: 'Ketua PKK RW 1-8 dan Ketua PPT RW 1-8', sumber_dana: 'Swadaya', bulan_pelaksanaan: [2], daftar_pelaksanaan: [], status_pelaksanaan: 'terlaksana', tanggal_pelaksanaan: '2026-02-18', keterangan: 'Terlaksana pada bulan Februari 2026', pengguna_id: 3 },
    { id: 11, tahun: 2026, pokja_id: 2, kode_bidang: 'I', nama_bidang: 'Program Pendidikan dan Keterampilan', nomor_urut: 5, kegiatan: 'Pelatihan sekolah ramah anak', sasaran: 'Bunda-bunda pendidik RW 1-8 Pokja 1-4', sumber_dana: 'Swadaya', bulan_pelaksanaan: [2], daftar_pelaksanaan: [], status_pelaksanaan: 'terlaksana', tanggal_pelaksanaan: '2026-02-25', keterangan: 'Terlaksana pada bulan Februari 2026', pengguna_id: 3 },
    { id: 12, tahun: 2026, pokja_id: 2, kode_bidang: 'II', nama_bidang: 'Pengembangan Kehidupan Berkoperasi', nomor_urut: 1, kegiatan: 'Pendampingan pemasaran digital & penguatan modal UP2K RW 1-8', sasaran: 'Kader UP2K & pelaku UMKM ibu PKK', sumber_dana: 'Swadaya', bulan_pelaksanaan: [], daftar_pelaksanaan: [], status_pelaksanaan: 'belum_terlaksana', tanggal_pelaksanaan: null, keterangan: 'Dijadwalkan semester kedua', pengguna_id: 3 },
    { id: 13, tahun: 2025, pokja_id: 1, kode_bidang: 'I', nama_bidang: 'Penghayatan dan Pengamalan Pancasila', nomor_urut: 1, kegiatan: 'Penyuluhan Pola Asuh Anak & Remaja (PAAR) di Era Digital', sasaran: 'Kader Pokja I & orang tua RW 1-8', sumber_dana: 'Swadaya', bulan_pelaksanaan: [4], daftar_pelaksanaan: [], status_pelaksanaan: 'terlaksana', tanggal_pelaksanaan: '2025-04-12', keterangan: 'Terlaksana di Balai RW 03', pengguna_id: 2 },
    { id: 14, tahun: 2025, pokja_id: 1, kode_bidang: 'II', nama_bidang: 'Gotong Royong', nomor_urut: 1, kegiatan: 'Jumat Bersih & santunan lansia tangguh se-kelurahan', sasaran: 'Lansia dan warga RW 1-8', sumber_dana: 'Swadaya', bulan_pelaksanaan: [6, 9], daftar_pelaksanaan: [], status_pelaksanaan: 'terlaksana', tanggal_pelaksanaan: '2025-09-19', keterangan: 'Terlaksana rutin triwulan II & III', pengguna_id: 2 },
    { id: 15, tahun: 2026, pokja_id: 1, kode_bidang: 'I', nama_bidang: 'Penghayatan dan Pengamalan Pancasila', nomor_urut: 1, kegiatan: 'Pembinaan Kesadaran Bela Negara & pencegahan narkoba (KRISAN)', sasaran: 'Remaja & PKK RW 1-8', sumber_dana: 'Swadaya', bulan_pelaksanaan: [3], daftar_pelaksanaan: [], status_pelaksanaan: 'terlaksana', tanggal_pelaksanaan: '2026-03-10', keterangan: 'Terlaksana pada tgl 10-3-2026', pengguna_id: 2 },
    { id: 16, tahun: 2026, pokja_id: 1, kode_bidang: 'II', nama_bidang: 'Gotong Royong', nomor_urut: 1, kegiatan: 'Gerakan Lansia Produktif & kerja bakti serentak RW 1-8', sasaran: 'Kader & warga RW 1-8', sumber_dana: 'Swadaya', bulan_pelaksanaan: [], daftar_pelaksanaan: [], status_pelaksanaan: 'belum_terlaksana', tanggal_pelaksanaan: null, keterangan: 'Rencana pelaksanaan triwulan IV', pengguna_id: 2 },
    { id: 17, tahun: 2025, pokja_id: 3, kode_bidang: 'I', nama_bidang: 'Pangan & AKU HATINYA PKK', nomor_urut: 1, kegiatan: 'Pemanfaatan lahan pekarangan dengan tanaman TOGA & sayur', sasaran: 'Kader Pokja III & warga RW 1-8', sumber_dana: 'Swadaya', bulan_pelaksanaan: [5], daftar_pelaksanaan: [], status_pelaksanaan: 'terlaksana', tanggal_pelaksanaan: '2025-05-18', keterangan: 'Terlaksana pada tgl 18-5-2025', pengguna_id: 4 },
    { id: 18, tahun: 2026, pokja_id: 3, kode_bidang: 'I', nama_bidang: 'Pangan & AKU HATINYA PKK', nomor_urut: 1, kegiatan: 'Optimalisasi lahan pekarangan, TOGA, dan tanaman pangan B2SA', sasaran: 'TP PKK & warga RW 1-8', sumber_dana: 'Swadaya', bulan_pelaksanaan: [5], daftar_pelaksanaan: [], status_pelaksanaan: 'terlaksana', tanggal_pelaksanaan: '2026-05-25', keterangan: 'Terlaksana pada tgl 25-5-2026', pengguna_id: 4 },
    { id: 19, tahun: 2026, pokja_id: 3, kode_bidang: 'II', nama_bidang: 'Sandang & Tata Laksana Rumah Tangga', nomor_urut: 1, kegiatan: 'Pelatihan lomba cipta menu kudapan B2SA pencegah anemia', sasaran: 'Perwakilan RT/RW se-Kapasmadya Baru', sumber_dana: 'Swadaya', bulan_pelaksanaan: [], daftar_pelaksanaan: [], status_pelaksanaan: 'belum_terlaksana', tanggal_pelaksanaan: null, keterangan: 'Persiapan lomba tingkat kecamatan', pengguna_id: 4 },
    { id: 20, tahun: 2025, pokja_id: 4, kode_bidang: 'I', nama_bidang: 'Kesehatan & Posyandu', nomor_urut: 1, kegiatan: 'Posyandu ILP Balita, Ibu Hamil & Lansia serentak', sasaran: 'Balita, Ibu Hamil & Lansia RW 1-8', sumber_dana: 'Swadaya & APBD', bulan_pelaksanaan: [2, 5, 8, 11], daftar_pelaksanaan: [], status_pelaksanaan: 'terlaksana', tanggal_pelaksanaan: '2025-11-15', keterangan: 'Terlaksana berkala sepanjang 2025', pengguna_id: 5 },
    { id: 21, tahun: 2026, pokja_id: 4, kode_bidang: 'I', nama_bidang: 'Kesehatan & Posyandu', nomor_urut: 1, kegiatan: 'Posyandu Terintegrasi ILP & pemberian Vitamin A balita', sasaran: 'Balita & Lansia RW 1-8', sumber_dana: 'Swadaya & APBD', bulan_pelaksanaan: [2, 8], daftar_pelaksanaan: [], status_pelaksanaan: 'terlaksana', tanggal_pelaksanaan: '2026-08-20', keterangan: 'Terlaksana Februari & Agustus', pengguna_id: 5 },
    { id: 22, tahun: 2026, pokja_id: 4, kode_bidang: 'II', nama_bidang: 'Kelestarian Lingkungan Hidup', nomor_urut: 1, kegiatan: 'Gerakan PSN (Pemberantasan Sarang Nyamuk) bebas DBD serentak', sasaran: 'Kader Jumantik & rumah warga RW 1-8', sumber_dana: 'Swadaya', bulan_pelaksanaan: [], daftar_pelaksanaan: [], status_pelaksanaan: 'belum_terlaksana', tanggal_pelaksanaan: null, keterangan: 'Agenda pemantauan jentik lanjutan', pengguna_id: 5 }
  ],

  log_aktivitas: [
    { id: 1, pengguna_id: 1, nama_pengguna: 'Admin', aksi: 'SEEDED', entitas: 'sistem', entitas_id: 0, rincian: 'Inisialisasi data master PKK Kelurahan Kapasmadya Baru', dibuat_pada: '2026-11-22T10:00:00Z' },
    { id: 2, pengguna_id: 2, nama_pengguna: 'Mbak Hilwa Nabila (Pokja I)', aksi: 'CREATE', entitas: 'kegiatan', entitas_id: 30, rincian: 'Unggah dokumentasi: Peringatan Hari Kesatuan Gerak (HKG) PKK ke-54', dibuat_pada: '2026-11-22T10:15:00Z' },
    { id: 3, pengguna_id: 3, nama_pengguna: 'Ibu Tri Astuti (Pokja II)', aksi: 'CREATE', entitas: 'produk', entitas_id: 2, rincian: 'Menambahkan produk UMKM: Kripik Tempe Renyah Barokah', dibuat_pada: '2026-11-22T11:00:00Z' },
    { id: 4, pengguna_id: 4, nama_pengguna: 'Ibu Nurul Aini (Pokja III)', aksi: 'CREATE', entitas: 'kegiatan', entitas_id: 28, rincian: 'Unggah dokumentasi: Pemanfaatan Lahan Pekarangan (Hatinya PKK) Bersama Ketua PKK', dibuat_pada: '2026-11-22T11:30:00Z' },
    { id: 5, pengguna_id: 5, nama_pengguna: 'Bidan Dewi Lestari (Pokja IV)', aksi: 'CREATE', entitas: 'kegiatan', entitas_id: 27, rincian: 'Unggah dokumentasi: Sosialisasi Kebijakan Pelaksanaan Program Pemeriksaan Kesehatan Gratis', dibuat_pada: '2026-11-22T12:00:00Z' }
  ],

  master_rw: biDatasets.master_rw,
  survei_warga: biDatasets.survei_warga
};

const store = JSON.parse(JSON.stringify(defaultData));

const counters = {
  kegiatan: 60,
  kegiatan_foto: 10,
  produk: 50,
  jadwal: 10,
  pengumuman: 10,
  pesan_kontak: 10,
  log_aktivitas: 35,
  pengguna: 10,
  profil_pengurus: 20,
  program_kerja: 30
};

// Perubahan: JSON Store hanya digunakan untuk development lokal.
function persistStore() {
  // JSON Store hanya untuk development lokal.
  if (
    usePostgres ||
    process.env.NODE_ENV === 'test' ||
    IS_PRODUCTION
  ) {
    return;
  }

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    fs.writeFileSync(
      STORE_FILE,
      JSON.stringify({ store, counters }, null, 2),
      'utf8'
    );
  } catch (err) {
    logger.error('DB', 'Gagal menyimpan store ke disk', err);
  }
}
function loadStoreFromDisk() {
// JSON Store hanya digunakan di development lokal.
  if (
    process.env.NODE_ENV === 'test' ||
    IS_PRODUCTION
  ) {
    return;
  }

  if (process.env.NODE_ENV === 'test') return;

  try {
    if (!fs.existsSync(STORE_FILE)) {
      persistStore();
      return;
    }

    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw);

    if (parsed && parsed.store) {
      Object.keys(defaultData).forEach((key) => {
        if (Array.isArray(parsed.store[key])) {
          store[key] = parsed.store[key];
        }
      });
    }

    if (parsed && parsed.counters) {
      Object.assign(counters, parsed.counters);
    }

    let needsResync = false;

    if (!Array.isArray(store.master_rw) || store.master_rw.length === 0) {
      store.master_rw = JSON.parse(JSON.stringify(defaultData.master_rw));
      needsResync = true;
    }

    if (!Array.isArray(store.survei_warga) || store.survei_warga.length === 0) {
      store.survei_warga = JSON.parse(JSON.stringify(defaultData.survei_warga));
      needsResync = true;
    }

    const existingKegCodes = new Set(
      store.kegiatan.map((k) => k.kode_kegiatan).filter(Boolean)
    );

    datasetKegiatan.forEach((k) => {
      if (!existingKegCodes.has(k.kode_kegiatan)) {
        counters.kegiatan = Math.max(
          counters.kegiatan,
          store.kegiatan.reduce((m, x) => Math.max(m, x.id || 0), 0)
        ) + 1;

        store.kegiatan.push({ ...k, id: counters.kegiatan });
        needsResync = true;
      }
    });

    const existingProdCodes = new Set(
      store.produk.map((p) => p.kode_produk).filter(Boolean)
    );

    const datasetProdukByCode = new Map(
      datasetProduk.map((p) => [p.kode_produk, p])
    );

    datasetProduk.forEach((p) => {
      if (!existingProdCodes.has(p.kode_produk)) {
        counters.produk = Math.max(
          counters.produk,
          store.produk.reduce((m, x) => Math.max(m, x.id || 0), 0)
        ) + 1;

        store.produk.push({ ...p, id: counters.produk });
        needsResync = true;
      }
    });

    store.produk.forEach((p) => {
      const defProd = p.kode_produk && datasetProdukByCode.get(p.kode_produk);

      if (
        defProd &&
        (!p.foto_url || p.foto_url.startsWith('/images/ilustrasi-umkm-')) &&
        defProd.foto_url &&
        !defProd.foto_url.startsWith('/images/ilustrasi-umkm-')
      ) {
        p.foto_url = defProd.foto_url;
        needsResync = true;
      }
    });

    store.kegiatan.forEach((k) => {
      if (!k.foto_sampul) {
        k.foto_sampul = `/images/ilustrasi-pokja-${k.pokja_id || 1}.svg`;
        needsResync = true;
      }

      if (!k.tautan_sosmed) {
        k.tautan_sosmed = 'https://www.instagram.com/pkk_kapasmadyabaru/';
        needsResync = true;
      }
    });

    defaultData.pengumuman.forEach((defP) => {
      const existingP = store.pengumuman.find((p) => p.id === defP.id);

      if (!existingP) {
        store.pengumuman.push({ ...defP });
        counters.pengumuman = Math.max(counters.pengumuman, defP.id);
        needsResync = true;
      } else if (existingP.tayang_sampai < '2027-01-01') {
        Object.assign(existingP, defP);
        needsResync = true;
      }
    });

    if (needsResync) {
      persistStore();
      logger.info('DB', 'Dataset BI berhasil disinkronkan ke store lokal.');
    }

    logger.info('DB', `Data lokal berhasil dimuat dari ${STORE_FILE}`);
  } catch (err) {
    logger.warn(
      'DB',
      `Gagal memuat store dari disk, memakai data awal: ${err.message}`
    );
  }
}

async function ensureSchemaAndSeedPostgres() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS program_kerja (
      id SERIAL PRIMARY KEY,
      tahun INT NOT NULL,
      pokja_id INT NOT NULL REFERENCES pokja(id) ON DELETE RESTRICT,
      kode_bidang VARCHAR(20) NOT NULL DEFAULT 'I',
      nama_bidang VARCHAR(255) NOT NULL,
      nomor_urut INT NOT NULL DEFAULT 1,
      kegiatan TEXT NOT NULL,
      sasaran TEXT NOT NULL,
      sumber_dana VARCHAR(150) NOT NULL DEFAULT 'Swadaya',
      bulan_pelaksanaan JSONB NOT NULL DEFAULT '[]'::jsonb,
      daftar_pelaksanaan JSONB NOT NULL DEFAULT '[]'::jsonb,
      status_pelaksanaan VARCHAR(30) NOT NULL DEFAULT 'belum_terlaksana'
        CHECK (status_pelaksanaan IN ('belum_terlaksana', 'terlaksana')),
      tanggal_pelaksanaan DATE,
      keterangan TEXT,
      pengguna_id INT REFERENCES pengguna(id) ON DELETE SET NULL,
      dibuat_pada TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      diperbarui_pada TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    ALTER TABLE program_kerja
    ADD COLUMN IF NOT EXISTS daftar_pelaksanaan JSONB NOT NULL DEFAULT '[]'::jsonb
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_proker_tahun_pokja
    ON program_kerja(tahun DESC, pokja_id ASC, kode_bidang ASC, nomor_urut ASC)
  `);

  await pool.query(`
    ALTER TABLE profil_pengurus
    ADD COLUMN IF NOT EXISTS alamat VARCHAR(255)
  `);

  // Ensure master Pokja data exists.
  for (const item of defaultData.pokja) {
    await pool.query(
      `INSERT INTO pokja
        (id, nama, singkatan, deskripsi, warna_heksadesimal, warna_teks)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT DO NOTHING`,
      [item.id, item.nama, item.singkatan, item.deskripsi,
       item.warna_heksadesimal, item.warna_teks]
    );
  }

  await pool.query(`
    SELECT setval('pokja_id_seq',
      GREATEST(COALESCE((SELECT MAX(id) FROM pokja), 1), 1))
  `);
  // Ensure user accounts exist without overwriting existing records.
  for (const item of defaultData.pengguna) {
    await pool.query(
      `INSERT INTO pengguna
        (id, nama, email, password_hash, peran, pokja_id,
         wajib_ganti_sandi, aktif)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT DO NOTHING`,
      [item.id, item.nama, item.email, item.password_hash,
       item.peran, item.pokja_id, item.wajib_ganti_sandi, item.aktif]
    );
  }

  // Ensure organizer profiles exist.
  for (const item of defaultData.profil_pengurus) {
    await pool.query(
      `INSERT INTO profil_pengurus
        (id, nama, jabatan, pokja_id, alamat, periode,
         foto_url, urutan, aktif)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT DO NOTHING`,
      [item.id, item.nama, item.jabatan, item.pokja_id, item.alamat,
       item.periode, item.foto_url, item.urutan, item.aktif]
    );
  }

  // Synchronize ID sequences.
  await pool.query(`
    SELECT setval('pengguna_id_seq',
      GREATEST(COALESCE((SELECT MAX(id) FROM pengguna), 1), 1))
  `);

  await pool.query(`
    SELECT setval('profil_pengurus_id_seq',
      GREATEST(COALESCE((SELECT MAX(id) FROM profil_pengurus), 1), 1))
  `);

  logger.info('DB', 'Master data checked successfully.');
  const prokerCountRes = await pool.query(
    'SELECT COUNT(*) FROM program_kerja'
  );

  const prokerCount = parseInt(prokerCountRes.rows[0].count, 10);

  if (
    prokerCount === 0 &&
    Array.isArray(defaultData.program_kerja) &&
    defaultData.program_kerja.length > 0
  ) {
    logger.info(
      'DB',
      'Tabel program_kerja kosong, mengisi data awal program_kerja...'
    );

    for (const item of defaultData.program_kerja) {
      await pool.query(
        `INSERT INTO program_kerja
          (id, tahun, pokja_id, kode_bidang, nama_bidang, nomor_urut,
           kegiatan, sasaran, sumber_dana, bulan_pelaksanaan,
           daftar_pelaksanaan, status_pelaksanaan, tanggal_pelaksanaan,
           keterangan, pengguna_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9,
                 $10::jsonb, $11::jsonb, $12, $13, $14, $15)
         ON CONFLICT (id) DO NOTHING`,
        [
          item.id,
          item.tahun,
          item.pokja_id,
          item.kode_bidang,
          item.nama_bidang,
          item.nomor_urut,
          item.kegiatan,
          item.sasaran,
          item.sumber_dana,
          JSON.stringify(item.bulan_pelaksanaan || []),
          JSON.stringify(item.daftar_pelaksanaan || []),
          item.status_pelaksanaan,
          item.tanggal_pelaksanaan || null,
          item.keterangan || null,
          item.pengguna_id || null
        ]
      );
    }

    await pool.query(
      "SELECT setval('program_kerja_id_seq', COALESCE((SELECT MAX(id) FROM program_kerja), 1))"
    );

    logger.info(
      'DB',
      `Auto-seed ${defaultData.program_kerja.length} baris program_kerja selesai.`
    );
  }

  await pool.query(`
    ALTER TABLE kegiatan
      ADD COLUMN IF NOT EXISTS kode_kegiatan VARCHAR(30) UNIQUE,
      ADD COLUMN IF NOT EXISTS id_rw VARCHAR(20),
      ADD COLUMN IF NOT EXISTS sumber_data VARCHAR(100),
      ADD COLUMN IF NOT EXISTS ketepatan_tanggal VARCHAR(100),
      ADD COLUMN IF NOT EXISTS sasaran VARCHAR(255),
      ADD COLUMN IF NOT EXISTS sumber_dana VARCHAR(150),
      ADD COLUMN IF NOT EXISTS cakupan_wilayah VARCHAR(150)
  `);

  await pool.query(`
    ALTER TABLE produk
      ADD COLUMN IF NOT EXISTS kode_produk VARCHAR(30) UNIQUE,
      ADD COLUMN IF NOT EXISTS kategori_produk VARCHAR(100),
      ADD COLUMN IF NOT EXISTS id_rw VARCHAR(20),
      ADD COLUMN IF NOT EXISTS nama_kelompok_up2k VARCHAR(150),
      ADD COLUMN IF NOT EXISTS estimasi_terjual_per_bulan INT DEFAULT 0,
      ADD COLUMN IF NOT EXISTS status_legalitas VARCHAR(100),
      ADD COLUMN IF NOT EXISTS kanal_pemasaran VARCHAR(255),
      ADD COLUMN IF NOT EXISTS estimasi_omzet_bulanan_rp NUMERIC(14, 2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS status_sertifikasi_halal VARCHAR(50),
      ADD COLUMN IF NOT EXISTS status_nib VARCHAR(50),
      ADD COLUMN IF NOT EXISTS keterangan_data TEXT
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS master_rw (
      id_rw VARCHAR(20) PRIMARY KEY,
      nama_rw VARCHAR(50) NOT NULL,
      kelurahan VARCHAR(100) NOT NULL,
      kecamatan VARCHAR(100) NOT NULL,
      jumlah_rt INT NOT NULL DEFAULT 0,
      jumlah_kk INT NOT NULL DEFAULT 0,
      jumlah_penduduk INT NOT NULL DEFAULT 0,
      penduduk_laki_laki INT NOT NULL DEFAULT 0,
      penduduk_perempuan INT NOT NULL DEFAULT 0,
      jumlah_kader_pkk INT NOT NULL DEFAULT 0,
      jumlah_posyandu INT NOT NULL DEFAULT 0,
      jumlah_paud_ppt INT NOT NULL DEFAULT 0,
      latitude NUMERIC(10, 6),
      longitude NUMERIC(10, 6),
      sumber_dan_metodologi TEXT,
      dibuat_pada TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS survei_warga (
      id_responden VARCHAR(30) PRIMARY KEY,
      id_rw VARCHAR(20) NOT NULL REFERENCES master_rw(id_rw) ON DELETE CASCADE,
      kelompok_usia VARCHAR(50) NOT NULL,
      status_responden VARCHAR(100) NOT NULL,
      akses_info_kegiatan_pkk VARCHAR(100) NOT NULL,
      pernah_mengikuti_kegiatan VARCHAR(20) NOT NULL,
      skor_kepuasan_manfaat INT NOT NULL
        CHECK (skor_kepuasan_manfaat BETWEEN 1 AND 5),
      program_prioritas_diharapkan VARCHAR(255) NOT NULL,
      kendala_ekonomi_up2k VARCHAR(255) NOT NULL,
      keterangan_data TEXT,
      dibuat_pada TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const rwCountRes = await pool.query('SELECT COUNT(*) FROM master_rw');

  if (parseInt(rwCountRes.rows[0].count, 10) === 0) {
    for (const r of biDatasets.master_rw) {
      await pool.query(
        `INSERT INTO master_rw
          (id_rw, nama_rw, kelurahan, kecamatan, jumlah_rt, jumlah_kk,
           jumlah_penduduk, penduduk_laki_laki, penduduk_perempuan,
           jumlah_kader_pkk, jumlah_posyandu, jumlah_paud_ppt,
           latitude, longitude, sumber_dan_metodologi)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
         ON CONFLICT (id_rw) DO NOTHING`,
        [
          r.id_rw,
          r.nama_rw,
          r.kelurahan,
          r.kecamatan,
          r.jumlah_rt,
          r.jumlah_kk,
          r.jumlah_penduduk,
          r.penduduk_laki_laki,
          r.penduduk_perempuan,
          r.jumlah_kader_pkk,
          r.jumlah_posyandu,
          r.jumlah_paud_ppt,
          r.latitude,
          r.longitude,
          r.sumber_dan_metodologi
        ]
      );
    }
  }

  const surveiCountRes = await pool.query(
    'SELECT COUNT(*) FROM survei_warga'
  );

  if (parseInt(surveiCountRes.rows[0].count, 10) === 0) {
    for (const s of biDatasets.survei_warga) {
      await pool.query(
        `INSERT INTO survei_warga
          (id_responden, id_rw, kelompok_usia, status_responden,
           akses_info_kegiatan_pkk, pernah_mengikuti_kegiatan,
           skor_kepuasan_manfaat, program_prioritas_diharapkan,
           kendala_ekonomi_up2k, keterangan_data)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         ON CONFLICT (id_responden) DO NOTHING`,
        [
          s.id_responden,
          s.id_rw,
          s.kelompok_usia,
          s.status_responden,
          s.akses_info_kegiatan_pkk,
          s.pernah_mengikuti_kegiatan,
          s.skor_kepuasan_manfaat,
          s.program_prioritas_diharapkan,
          s.kendala_ekonomi_up2k,
          s.keterangan_data
        ]
      );
    }
  }

  for (const p of datasetProduk) {
    if (
      p.kode_produk &&
      p.foto_url &&
      !p.foto_url.startsWith('/images/ilustrasi-umkm-')
    ) {
      await pool.query(
        `UPDATE produk
         SET foto_url = $1, diperbarui_pada = CURRENT_TIMESTAMP
         WHERE kode_produk = $2
         AND (foto_url IS NULL OR foto_url LIKE '/images/ilustrasi-umkm-%')`,
        [p.foto_url, p.kode_produk]
      );
    }
  }
}

// Perubahan: Production wajib menggunakan PostgreSQL.
// Jika PostgreSQL gagal, aplikasi akan menampilkan error, bukan fallback.
async function initDb() {
  if (
    process.env.NODE_ENV === 'test' &&
    process.env.FORCE_IN_MEMORY === 'true'
  ) {
    usePostgres = false;
    return;
  }

  try {
    const res = await pool.query('SELECT NOW()');

    logger.info(
      'DB',
      `Terhubung ke PostgreSQL: ${res.rows[0].now}`
    );

    await ensureSchemaAndSeedPostgres();

    usePostgres = true;

    logger.info(
      'DB',
      'Schema dan data awal PostgreSQL berhasil disiapkan.'
    );
  } catch (err) {
    usePostgres = false;

    logger.error(
      'DB',
      `Koneksi atau inisialisasi PostgreSQL gagal: ${err.message}`
    );

    if (IS_PRODUCTION) {
      throw new Error(
        `Database PostgreSQL production gagal: ${err.message}`
      );
    }

    logger.warn(
      'DB',
      'Menggunakan JSON store lokal untuk development.'
    );

    loadStoreFromDisk();
  }
}
function resetMemoryStoreForTest() {
  const fresh = JSON.parse(JSON.stringify(defaultData));

  Object.keys(fresh).forEach((key) => {
    store[key] = fresh[key];
  });

  Object.assign(counters, {
    kegiatan: 60,
    kegiatan_foto: 10,
    produk: 50,
    jadwal: 10,
    pengumuman: 10,
    pesan_kontak: 10,
    log_aktivitas: 35,
    pengguna: 10,
    profil_pengurus: 20,
    program_kerja: 30
  });
}

module.exports = {
  pool,
  initDb,
  isPostgres: () => usePostgres,
  store,
  counters,
  persistStore,
  resetMemoryStoreForTest
};

