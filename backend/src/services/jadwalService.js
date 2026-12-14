const jadwalRepository = require('../repositories/jadwalRepository');
const logRepository = require('../repositories/logRepository');
const cacheService = require('./cacheService');
const { AppError } = require('../middleware/errorHandler');
const { sanitizeText, sanitizeOptionalText, toPositiveInt } = require('../utils/sanitizer');

async function listForDashboard(user, query) {
  let pokjaFilter = toPositiveInt(query.pokja_id);
  if (user.peran === 'pengurus_pokja') {
    pokjaFilter = user.pokja_id;
  }
  return jadwalRepository.findAll({ pokjaFilter, includePleno: true });
}

async function create(user, body) {
  const judul = sanitizeText(body.judul, { maxLength: 255 });
  const tanggal = sanitizeText(body.tanggal, { maxLength: 20 });
  const pokjaId = user.peran === 'pengurus_pokja' ? user.pokja_id : toPositiveInt(body.pokja_id);

  if (!judul || !tanggal) {
    throw new AppError(422, 'VALIDASI_GAGAL', 'Judul kegiatan dan tanggal wajib diisi.');
  }

  const validStatuses = ['akan_datang', 'selesai', 'dibatalkan'];
  const finalStatus = validStatuses.includes(body.status) ? body.status : 'akan_datang';

  const created = await jadwalRepository.create({
    judul,
    tanggal,
    waktu_mulai: sanitizeOptionalText(body.waktu_mulai, 10),
    waktu_selesai: sanitizeOptionalText(body.waktu_selesai, 10),
    lokasi: sanitizeOptionalText(body.lokasi, 255),
    pokja_id: pokjaId,
    keterangan: sanitizeOptionalText(body.keterangan, 2000),
    status: finalStatus
  });

  await logRepository.create({
    pengguna_id: user.id,
    nama_pengguna: user.nama,
    aksi: 'CREATE',
    entitas: 'jadwal',
    entitas_id: created.id,
    rincian: `Menambahkan agenda: "${judul}"`
  });

  cacheService.invalidatePrefix('publik:');
  return created;
}

async function update(user, id, body) {
  const existing = await jadwalRepository.findById(id);
  if (!existing) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Jadwal tidak ditemukan.');
  }
  if (user.peran === 'pengurus_pokja' && Number(existing.pokja_id) !== Number(user.pokja_id)) {
    throw new AppError(403, 'FORBIDDEN', 'Anda hanya berhak mengelola jadwal milik Pokja Anda.');
  }

  const validStatuses = ['akan_datang', 'selesai', 'dibatalkan'];
  const nextPokja =
    user.peran === 'pengurus_pokja'
      ? existing.pokja_id
      : body.pokja_id !== undefined
        ? toPositiveInt(body.pokja_id)
        : existing.pokja_id;

  const updated = await jadwalRepository.update(id, {
    judul: body.judul !== undefined ? sanitizeText(body.judul, { maxLength: 255 }) : existing.judul,
    tanggal: body.tanggal !== undefined ? sanitizeText(body.tanggal, { maxLength: 20 }) : existing.tanggal,
    waktu_mulai: body.waktu_mulai !== undefined ? sanitizeOptionalText(body.waktu_mulai, 10) : existing.waktu_mulai,
    waktu_selesai:
      body.waktu_selesai !== undefined ? sanitizeOptionalText(body.waktu_selesai, 10) : existing.waktu_selesai,
    lokasi: body.lokasi !== undefined ? sanitizeOptionalText(body.lokasi, 255) : existing.lokasi,
    pokja_id: nextPokja,
    keterangan: body.keterangan !== undefined ? sanitizeOptionalText(body.keterangan, 2000) : existing.keterangan,
    status: body.status !== undefined && validStatuses.includes(body.status) ? body.status : existing.status,
    kegiatan_id:
      body.kegiatan_id !== undefined ? toPositiveInt(body.kegiatan_id) : existing.kegiatan_id
  });

  await logRepository.create({
    pengguna_id: user.id,
    nama_pengguna: user.nama,
    aksi: 'UPDATE',
    entitas: 'jadwal',
    entitas_id: Number(id),
    rincian: `Memperbarui agenda: "${updated.judul}"`
  });

  cacheService.invalidatePrefix('publik:');
  return updated;
}

async function remove(user, id) {
  const existing = await jadwalRepository.findById(id);
  if (!existing) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Jadwal tidak ditemukan.');
  }
  if (user.peran === 'pengurus_pokja' && Number(existing.pokja_id) !== Number(user.pokja_id)) {
    throw new AppError(403, 'FORBIDDEN', 'Anda hanya berhak menghapus jadwal milik Pokja Anda.');
  }

  await jadwalRepository.remove(id);
  await logRepository.create({
    pengguna_id: user.id,
    nama_pengguna: user.nama,
    aksi: 'DELETE',
    entitas: 'jadwal',
    entitas_id: Number(id),
    rincian: `Menghapus agenda: "${existing.judul}"`
  });

  cacheService.invalidatePrefix('publik:');
}

module.exports = { listForDashboard, create, update, remove };
