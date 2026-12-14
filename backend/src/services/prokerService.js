const prokerRepository = require('../repositories/prokerRepository');
const logRepository = require('../repositories/logRepository');
const { AppError } = require('../middleware/errorHandler');
const { sanitizeText, sanitizeOptionalText, toPositiveInt } = require('../utils/sanitizer');

function assertProkerAccess(user, proker) {
  if (!proker) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Program kerja tidak ditemukan.');
  }
  if (user.peran === 'pengurus_pokja' && Number(proker.pokja_id) !== Number(user.pokja_id)) {
    throw new AppError(403, 'FORBIDDEN', 'Anda hanya berhak mengakses atau mengubah program kerja milik Pokja Anda.');
  }
}

async function list(user, query) {
  const tahun = toPositiveInt(query.tahun);
  const status_pelaksanaan = ['belum_terlaksana', 'terlaksana'].includes(query.status) ? query.status : undefined;
  const q = sanitizeText(query.q, { maxLength: 100 }) || undefined;
  let pokjaFilter = toPositiveInt(query.pokja_id);

  if (user.peran === 'pengurus_pokja') {
    pokjaFilter = user.pokja_id;
  }

  const [data, tahunList] = await Promise.all([
    prokerRepository.findAll({ tahun, pokja_id: pokjaFilter, status_pelaksanaan, q }),
    prokerRepository.getTahunList()
  ]);

  const total = data.length;
  const terlaksana = data.filter((d) => d.status_pelaksanaan === 'terlaksana').length;

  return {
    data,
    tahun_tersedia: tahunList,
    ringkasan: {
      total,
      terlaksana,
      belum_terlaksana: total - terlaksana,
      persentase: total > 0 ? Math.round((terlaksana / total) * 100) : 0
    }
  };
}

async function create(user, body) {
  const tahun = toPositiveInt(body.tahun);
  const pokjaId = user.peran === 'pengurus_pokja' ? user.pokja_id : toPositiveInt(body.pokja_id);
  const namaBidang = sanitizeText(body.nama_bidang, { maxLength: 255 });
  const kegiatan = sanitizeText(body.kegiatan, { maxLength: 2000 });
  const sasaran = sanitizeText(body.sasaran, { maxLength: 2000 });

  if (!tahun || tahun < 2020 || tahun > 2100) {
    throw new AppError(422, 'VALIDASI_GAGAL', 'Tahun buku harus berupa angka tahun yang valid (2020 - 2100).');
  }
  if (!pokjaId || !namaBidang || !kegiatan || !sasaran) {
    throw new AppError(
      422,
      'VALIDASI_GAGAL',
      'Tahun, Pokja, Bidang Program, Kegiatan, dan Sasaran wajib diisi.'
    );
  }

  const itemBaru = await prokerRepository.create({
    tahun,
    pokja_id: pokjaId,
    kode_bidang: sanitizeText(body.kode_bidang, { maxLength: 20 }) || 'I',
    nama_bidang: namaBidang,
    nomor_urut: toPositiveInt(body.nomor_urut, 1),
    kegiatan,
    sasaran,
    sumber_dana: sanitizeText(body.sumber_dana, { maxLength: 150 }) || 'Swadaya',
    bulan_pelaksanaan: Array.isArray(body.bulan_pelaksanaan) ? body.bulan_pelaksanaan : [],
    daftar_pelaksanaan: Array.isArray(body.daftar_pelaksanaan) ? body.daftar_pelaksanaan : [],
    status_pelaksanaan: body.status_pelaksanaan,
    tanggal_pelaksanaan: sanitizeOptionalText(body.tanggal_pelaksanaan, 20),
    keterangan: sanitizeText(body.keterangan, { maxLength: 1000 }),
    pengguna_id: user.id
  });

  await logRepository.create({
    pengguna_id: user.id,
    nama_pengguna: user.nama,
    aksi: 'CREATE',
    entitas: 'program_kerja',
    entitas_id: itemBaru.id,
    rincian: `Menambahkan proker tahun ${tahun} (Pokja ${pokjaId}): "${kegiatan}"`
  });

  return itemBaru;
}

async function update(user, id, body) {
  const existing = await prokerRepository.findById(id);
  assertProkerAccess(user, existing);

  const payload = { ...body };
  if (user.peran === 'pengurus_pokja') {
    payload.pokja_id = user.pokja_id;
  }
  if (payload.nama_bidang !== undefined) payload.nama_bidang = sanitizeText(payload.nama_bidang, { maxLength: 255 });
  if (payload.kode_bidang !== undefined) payload.kode_bidang = sanitizeText(payload.kode_bidang, { maxLength: 20 }) || 'I';
  if (payload.kegiatan !== undefined) payload.kegiatan = sanitizeText(payload.kegiatan, { maxLength: 2000 });
  if (payload.sasaran !== undefined) payload.sasaran = sanitizeText(payload.sasaran, { maxLength: 2000 });
  if (payload.sumber_dana !== undefined) payload.sumber_dana = sanitizeText(payload.sumber_dana, { maxLength: 150 }) || 'Swadaya';
  if (payload.keterangan !== undefined) payload.keterangan = sanitizeText(payload.keterangan, { maxLength: 1000 });

  const updated = await prokerRepository.update(id, payload);

  await logRepository.create({
    pengguna_id: user.id,
    nama_pengguna: user.nama,
    aksi: 'UPDATE',
    entitas: 'program_kerja',
    entitas_id: Number(id),
    rincian: `Memperbarui proker tahun ${updated.tahun}: "${updated.kegiatan}" (${updated.status_pelaksanaan})`
  });

  return updated;
}

async function addPelaksanaan(user, prokerId, body) {
  const existing = await prokerRepository.findById(prokerId);
  assertProkerAccess(user, existing);

  const tanggal = sanitizeOptionalText(body.tanggal, 20);
  const bulan = toPositiveInt(body.bulan);
  const uraian = sanitizeText(body.uraian, { maxLength: 1000 });

  if (!tanggal && (!bulan || bulan < 1 || bulan > 12)) {
    throw new AppError(422, 'VALIDASI_GAGAL', 'Tanggal pelaksanaan atau bulan pelaksanaan wajib dipilih.');
  }
  if (!uraian) {
    throw new AppError(422, 'VALIDASI_GAGAL', 'Uraian kegiatan pelaksanaan wajib diisi.');
  }

  const result = await prokerRepository.addPelaksanaan(prokerId, {
    tanggal,
    bulan,
    uraian,
    lokasi: sanitizeText(body.lokasi, { maxLength: 255 }),
    jumlah_peserta: body.jumlah_peserta,
    keterangan: sanitizeText(body.keterangan, { maxLength: 1000 })
  });

  await logRepository.create({
    pengguna_id: user.id,
    nama_pengguna: user.nama,
    aksi: 'CREATE_PELAKSANAAN',
    entitas: 'program_kerja',
    entitas_id: Number(prokerId),
    rincian: `Menambahkan pelaksanaan tahun ${existing.tahun} pada proker "${existing.kegiatan}": "${uraian}"`
  });

  return result;
}

async function updatePelaksanaan(user, prokerId, execId, body) {
  const existing = await prokerRepository.findById(prokerId);
  assertProkerAccess(user, existing);

  const result = await prokerRepository.updatePelaksanaan(prokerId, execId, {
    tanggal: body.tanggal !== undefined ? sanitizeOptionalText(body.tanggal, 20) : undefined,
    bulan: body.bulan !== undefined ? toPositiveInt(body.bulan) : undefined,
    uraian: body.uraian !== undefined ? sanitizeText(body.uraian, { maxLength: 1000 }) : undefined,
    lokasi: body.lokasi !== undefined ? sanitizeText(body.lokasi, { maxLength: 255 }) : undefined,
    jumlah_peserta: body.jumlah_peserta,
    keterangan: body.keterangan !== undefined ? sanitizeText(body.keterangan, { maxLength: 1000 }) : undefined
  });

  if (!result || result.notFoundExec) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Catatan pelaksanaan tidak ditemukan.');
  }

  await logRepository.create({
    pengguna_id: user.id,
    nama_pengguna: user.nama,
    aksi: 'UPDATE_PELAKSANAAN',
    entitas: 'program_kerja',
    entitas_id: Number(prokerId),
    rincian: `Memperbarui pelaksanaan pada proker "${existing.kegiatan}"`
  });

  return result;
}

async function deletePelaksanaan(user, prokerId, execId) {
  const existing = await prokerRepository.findById(prokerId);
  assertProkerAccess(user, existing);

  const result = await prokerRepository.deletePelaksanaan(prokerId, execId);
  if (!result || result.notFoundExec) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Catatan pelaksanaan tidak ditemukan.');
  }

  await logRepository.create({
    pengguna_id: user.id,
    nama_pengguna: user.nama,
    aksi: 'DELETE_PELAKSANAAN',
    entitas: 'program_kerja',
    entitas_id: Number(prokerId),
    rincian: `Menghapus satu catatan pelaksanaan pada proker "${existing.kegiatan}"`
  });

  return result;
}

async function remove(user, id) {
  const existing = await prokerRepository.findById(id);
  assertProkerAccess(user, existing);

  await prokerRepository.remove(id);
  await logRepository.create({
    pengguna_id: user.id,
    nama_pengguna: user.nama,
    aksi: 'DELETE',
    entitas: 'program_kerja',
    entitas_id: Number(id),
    rincian: `Menghapus proker tahun ${existing.tahun}: "${existing.kegiatan}"`
  });
}

module.exports = {
  list,
  create,
  update,
  addPelaksanaan,
  updatePelaksanaan,
  deletePelaksanaan,
  remove
};
