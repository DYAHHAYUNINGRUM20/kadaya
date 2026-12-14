const pokjaRepository = require('../repositories/pokjaRepository');
const kegiatanRepository = require('../repositories/kegiatanRepository');
const produkRepository = require('../repositories/produkRepository');
const jadwalRepository = require('../repositories/jadwalRepository');
const adminRepository = require('../repositories/adminRepository');
const biRepository = require('../repositories/biRepository');
const cacheService = require('./cacheService');
const { AppError } = require('../middleware/errorHandler');
const { sanitizeText } = require('../utils/sanitizer');

async function getBeranda() {
  return cacheService.remember('publik:beranda', async () => {
    const [kegiatanTerbaru, jadwalTerdekat, pengumumanAktif, statistik, pokjaList] = await Promise.all([
      kegiatanRepository.findPublic({ batas: 4 }),
      jadwalRepository.findAll({ status: 'akan_datang' }),
      adminRepository.getPengumumanAktif(),
      adminRepository.getStatistik(),
      pokjaRepository.findAll()
    ]);

    const demografiRingkasan = statistik.analitik_bi?.demografi_rw?.ringkasan || {};

    return {
      kegiatan_terbaru: kegiatanTerbaru.data,
      jadwal_terdekat: jadwalTerdekat.slice(0, 3),
      pengumuman_aktif: pengumumanAktif,
      pokja: pokjaList,
      statistik: {
        ...statistik.ringkasan,
        total_kader_pkk: demografiRingkasan.total_kader_pkk || 0,
        total_rw: demografiRingkasan.total_rw || 0,
        total_penduduk: demografiRingkasan.total_penduduk || 0
      }
    };
  });
}

async function getKegiatanPublik(query) {
  const { q, pokja, tanggal, rw, halaman } = query;
  return kegiatanRepository.findPublic({
    q: sanitizeText(q, { maxLength: 100 }),
    pokja,
    tanggal,
    rw: sanitizeText(rw, { maxLength: 20 }),
    halaman: halaman ? parseInt(halaman, 10) : 1,
    batas: 9
  });
}

async function getKegiatanDetail(id) {
  const kegiatan = await kegiatanRepository.findById(id);
  if (!kegiatan || kegiatan.status !== 'terbit') {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Dokumentasi kegiatan tidak ditemukan atau belum terbit.');
  }
  return kegiatan;
}

async function getProfilPengurus() {
  return cacheService.remember('publik:pengurus', () => adminRepository.getProfilPengurus());
}

async function getProdukPublik({ pokja, search, rw, kategori }) {
  return produkRepository.findPublic({
    pokja,
    rw: sanitizeText(rw, { maxLength: 20 }),
    kategori: sanitizeText(kategori, { maxLength: 100 }),
    search: sanitizeText(search, { maxLength: 100 })
  });
}

async function getJadwalPublik({ status }) {
  return jadwalRepository.findAll({ status });
}

async function getPengumumanPublik() {
  return cacheService.remember('publik:pengumuman', () => adminRepository.getPengumumanAktif());
}

async function getStatistikPublik() {
  return cacheService.remember('publik:statistik', () => adminRepository.getStatistik());
}

async function getAnalitikBiPublik() {
  return cacheService.remember('publik:analitik', () => biRepository.getAnalitikBi());
}

async function kirimPesanKontak(body) {
  const { nama_pengirim, kontak_pengirim, jenis, produk_id, pesan, website_url } = body;

  // Honeypot spam bot check
  if (website_url) {
    return { spamFiltered: true, id: null };
  }

  const cleanNama = sanitizeText(nama_pengirim, { maxLength: 150 });
  const cleanKontak = sanitizeText(kontak_pengirim, { maxLength: 150 });
  const cleanPesan = sanitizeText(pesan, { maxLength: 2000 });

  if (!cleanNama || !cleanKontak || !cleanPesan) {
    throw new AppError(422, 'VALIDASI_GAGAL', 'Nama, kontak (WhatsApp/Email), dan pesan wajib diisi.');
  }

  const jenisValid = ['pertanyaan', 'pesanan_produk', 'relawan', 'lainnya'];
  const finalJenis = jenisValid.includes(jenis) ? jenis : 'pertanyaan';

  const idBaru = await adminRepository.createPesanKontak({
    nama_pengirim: cleanNama,
    kontak_pengirim: cleanKontak,
    jenis: finalJenis,
    produk_id: produk_id ? Number(produk_id) : null,
    pesan: cleanPesan
  });

  return { spamFiltered: false, id: idBaru };
}

module.exports = {
  getBeranda,
  getKegiatanPublik,
  getKegiatanDetail,
  getProfilPengurus,
  getProdukPublik,
  getJadwalPublik,
  getPengumumanPublik,
  getStatistikPublik,
  getAnalitikBiPublik,
  kirimPesanKontak
};
