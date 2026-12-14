const kegiatanRepository = require('../repositories/kegiatanRepository');
const logRepository = require('../repositories/logRepository');
const cacheService = require('./cacheService');
const { AppError } = require('../middleware/errorHandler');
const { sanitizeText, sanitizeOptionalText, sanitizeUrl, toPositiveInt } = require('../utils/sanitizer');

function sanitizeGaleri(galeri) {
  if (!Array.isArray(galeri)) return [];
  return galeri
    .map((item) => {
      if (typeof item === 'string') {
        return { url: sanitizeUrl(item) || '', keterangan: '' };
      }
      return {
        url: item && typeof item.url === 'string' ? sanitizeUrl(item.url) || '' : '',
        keterangan: item && typeof item.keterangan === 'string' ? sanitizeText(item.keterangan, { maxLength: 255 }) : ''
      };
    })
    .filter((item) => Boolean(item.url));
}

async function listForDashboard(user, query) {
  let pokjaFilter = toPositiveInt(query.pokja_id);
  if (user.peran === 'pengurus_pokja') {
    pokjaFilter = user.pokja_id;
  }
  return kegiatanRepository.findAllForDashboard({ pokjaFilter });
}

async function getDetailForDashboard(user, id) {
  const item = await kegiatanRepository.findById(id);
  if (!item) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Kegiatan tidak ditemukan.');
  }
  if (user.peran === 'pengurus_pokja' && Number(item.pokja_id) !== Number(user.pokja_id)) {
    throw new AppError(403, 'FORBIDDEN', 'Anda hanya berhak mengakses dokumentasi milik Pokja Anda.');
  }
  return item;
}

async function create(user, body) {
  const judul = sanitizeText(body.judul, { maxLength: 255 });
  const tanggal = sanitizeText(body.tanggal, { maxLength: 20 });
  const pokjaId = user.peran === 'pengurus_pokja' ? user.pokja_id : toPositiveInt(body.pokja_id);

  if (!judul || !tanggal || !pokjaId) {
    throw new AppError(422, 'VALIDASI_GAGAL', 'Tiga kolom wajib diisi: Judul kegiatan, Tanggal, dan Pokja.');
  }

  const finalStatus = body.status === 'draft' ? 'draft' : 'terbit';
  const finalPeserta =
    body.jumlah_peserta !== undefined && body.jumlah_peserta !== '' && body.jumlah_peserta !== null
      ? Math.max(0, parseInt(body.jumlah_peserta, 10) || 0)
      : 0;

  const created = await kegiatanRepository.create(
    {
      judul,
      tanggal,
      pokja_id: pokjaId,
      pengguna_id: user.id,
      ringkasan: sanitizeOptionalText(body.ringkasan, 5000),
      lokasi: sanitizeOptionalText(body.lokasi, 255),
      jumlah_peserta: finalPeserta,
      tautan_sosmed: sanitizeUrl(body.tautan_sosmed),
      status: finalStatus,
      foto_sampul: sanitizeUrl(body.foto_sampul)
    },
    sanitizeGaleri(body.galeri)
  );

  await logRepository.create({
    pengguna_id: user.id,
    nama_pengguna: user.nama,
    aksi: 'CREATE',
    entitas: 'kegiatan',
    entitas_id: created.id,
    rincian: `Mengunggah dokumentasi: "${judul}" (${finalStatus})`
  });

  cacheService.invalidatePrefix('publik:');
  return created;
}

async function update(user, id, body) {
  const existing = await kegiatanRepository.findById(id);
  if (!existing) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Kegiatan tidak ditemukan.');
  }
  if (user.peran === 'pengurus_pokja' && Number(existing.pokja_id) !== Number(user.pokja_id)) {
    throw new AppError(403, 'FORBIDDEN', 'Anda hanya berhak mengubah dokumentasi milik Pokja Anda.');
  }

  const updatedPokja =
    user.peran === 'pengurus_pokja' ? user.pokja_id : toPositiveInt(body.pokja_id, existing.pokja_id);
  const nextPeserta =
    body.jumlah_peserta !== undefined
      ? body.jumlah_peserta === '' || body.jumlah_peserta === null
        ? 0
        : Math.max(0, Number(body.jumlah_peserta) || 0)
      : existing.jumlah_peserta;

  const updated = await kegiatanRepository.update(
    id,
    {
      judul: body.judul !== undefined ? sanitizeText(body.judul, { maxLength: 255 }) : existing.judul,
      tanggal: body.tanggal !== undefined ? sanitizeText(body.tanggal, { maxLength: 20 }) : existing.tanggal,
      pokja_id: updatedPokja,
      ringkasan: body.ringkasan !== undefined ? sanitizeOptionalText(body.ringkasan, 5000) : existing.ringkasan,
      lokasi: body.lokasi !== undefined ? sanitizeOptionalText(body.lokasi, 255) : existing.lokasi,
      jumlah_peserta: nextPeserta,
      tautan_sosmed: body.tautan_sosmed !== undefined ? sanitizeUrl(body.tautan_sosmed) : existing.tautan_sosmed,
      status: ['draft', 'terbit', 'disembunyikan'].includes(body.status) ? body.status : existing.status,
      foto_sampul: body.foto_sampul !== undefined ? sanitizeUrl(body.foto_sampul) : existing.foto_sampul
    },
    Array.isArray(body.galeri) ? sanitizeGaleri(body.galeri) : undefined
  );

  await logRepository.create({
    pengguna_id: user.id,
    nama_pengguna: user.nama,
    aksi: 'UPDATE',
    entitas: 'kegiatan',
    entitas_id: Number(id),
    rincian: `Memperbarui dokumentasi: "${updated.judul}"`
  });

  cacheService.invalidatePrefix('publik:');
  return updated;
}

async function remove(user, id) {
  const existing = await kegiatanRepository.findById(id);
  if (!existing) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Kegiatan tidak ditemukan.');
  }
  if (user.peran === 'pengurus_pokja' && Number(existing.pokja_id) !== Number(user.pokja_id)) {
    throw new AppError(403, 'FORBIDDEN', 'Anda hanya berhak menghapus dokumentasi milik Pokja Anda.');
  }

  await kegiatanRepository.remove(id);
  await logRepository.create({
    pengguna_id: user.id,
    nama_pengguna: user.nama,
    aksi: 'DELETE',
    entitas: 'kegiatan',
    entitas_id: Number(id),
    rincian: `Menghapus dokumentasi kegiatan: "${existing.judul}"`
  });

  cacheService.invalidatePrefix('publik:');
}

module.exports = {
  listForDashboard,
  getDetailForDashboard,
  create,
  update,
  remove
};
