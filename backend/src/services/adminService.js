const bcrypt = require('bcryptjs');
const penggunaRepository = require('../repositories/penggunaRepository');
const kegiatanRepository = require('../repositories/kegiatanRepository');
const adminRepository = require('../repositories/adminRepository');
const logRepository = require('../repositories/logRepository');
const cacheService = require('./cacheService');
const { AppError } = require('../middleware/errorHandler');
const { sanitizeText, sanitizeOptionalText, sanitizeUrl, toPositiveInt } = require('../utils/sanitizer');

async function getStatistik() {
  const [stats, pesanBaru, totalPengguna, kegStats] = await Promise.all([
    adminRepository.getStatistik(),
    adminRepository.countPesanBaru(),
    penggunaRepository.countAll(),
    kegiatanRepository.countModerationStats()
  ]);

  return {
    ...stats.ringkasan,
    pesan_baru: pesanBaru,
    total_pengguna: totalPengguna,
    kegiatan_draft: kegStats.draft,
    kegiatan_disembunyikan: kegStats.disembunyikan,
    per_pokja: stats.per_pokja,
    bulanan: stats.bulanan
  };
}

async function getPenggunaList() {
  return penggunaRepository.findAll();
}

async function createPengguna(adminUser, body) {
  const nama = sanitizeText(body.nama, { maxLength: 150 });
  const email = sanitizeText(body.email, { maxLength: 150 });
  const peran = body.peran;
  const pokjaId = toPositiveInt(body.pokja_id);

  if (!nama || !email || !['admin', 'pengurus_pokja'].includes(peran)) {
    throw new AppError(422, 'VALIDASI_GAGAL', 'Nama, email, dan peran valid wajib diisi.');
  }
  if (peran === 'pengurus_pokja' && !pokjaId) {
    throw new AppError(422, 'VALIDASI_GAGAL', 'Pengurus Pokja wajib memilih Pokja.');
  }

  const existing = await penggunaRepository.findByEmail(email);
  if (existing) {
    throw new AppError(422, 'EMAIL_SUDAH_ADA', 'Email ini sudah terdaftar di sistem.');
  }

  const tempPassword = body.kata_sandi_sementara || 'Pokja#2026';
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(String(tempPassword), salt);

  const userBaru = await penggunaRepository.create({
    nama,
    email,
    password_hash: hash,
    peran,
    pokja_id: peran === 'pengurus_pokja' ? pokjaId : null,
    wajib_ganti_sandi: true
  });

  await logRepository.create({
    pengguna_id: adminUser.id,
    nama_pengguna: adminUser.nama,
    aksi: 'CREATE_USER',
    entitas: 'pengguna',
    entitas_id: userBaru.id,
    rincian: `Membuat akun baru: ${nama} (${email})`
  });

  return { sandi_sementara: tempPassword, data: userBaru };
}

async function resetSandiPengguna(adminUser, id) {
  const targetUser = await penggunaRepository.findById(id);
  if (!targetUser) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Pengguna tidak ditemukan.');
  }

  const newTempPassword = 'Sandi' + Math.floor(1000 + Math.random() * 9000) + '#';
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(newTempPassword, salt);

  await penggunaRepository.updatePassword(id, hash, true);

  await logRepository.create({
    pengguna_id: adminUser.id,
    nama_pengguna: adminUser.nama,
    aksi: 'RESET_PASSWORD',
    entitas: 'pengguna',
    entitas_id: Number(id),
    rincian: `Mereset sandi akun ${targetUser.email}`
  });

  return newTempPassword;
}

async function updatePengguna(adminUser, id, body) {
  const existing = await penggunaRepository.findById(id);
  if (!existing) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Pengguna tidak ditemukan.');
  }

  const nextNama = body.nama !== undefined ? sanitizeText(body.nama, { maxLength: 150 }) : existing.nama;
  const nextPeran = body.peran !== undefined ? body.peran : existing.peran;
  const nextPokja =
    nextPeran === 'admin'
      ? null
      : body.pokja_id !== undefined
        ? toPositiveInt(body.pokja_id)
        : existing.pokja_id;
  const nextAktif = body.aktif !== undefined ? Boolean(body.aktif) : existing.aktif;

  if (!['admin', 'pengurus_pokja'].includes(nextPeran)) {
    throw new AppError(422, 'VALIDASI_GAGAL', 'Peran tidak valid.');
  }
  if (nextPeran === 'pengurus_pokja' && !nextPokja) {
    throw new AppError(422, 'VALIDASI_GAGAL', 'Pengurus Pokja wajib memilih Pokja.');
  }

  const updated = await penggunaRepository.update(id, {
    nama: nextNama,
    peran: nextPeran,
    pokja_id: nextPokja,
    aktif: nextAktif
  });

  await logRepository.create({
    pengguna_id: adminUser.id,
    nama_pengguna: adminUser.nama,
    aksi: 'UPDATE_USER',
    entitas: 'pengguna',
    entitas_id: Number(id),
    rincian: `Mengubah status/data akun ${existing.email}`
  });

  return updated;
}

async function getPesanList(query) {
  return adminRepository.getPesanList({ status: query.status, jenis: query.jenis });
}

async function updatePesanStatus(id, body) {
  const updated = await adminRepository.updatePesanStatus(id, {
    status: body.status,
    catatan_admin: body.catatan_admin !== undefined ? sanitizeOptionalText(body.catatan_admin, 1000) : undefined
  });
  if (!updated) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Pesan tidak ditemukan.');
  }
  return updated;
}

async function moderasiKegiatan(adminUser, id, status) {
  if (!['terbit', 'disembunyikan', 'draft'].includes(status)) {
    throw new AppError(422, 'VALIDASI_GAGAL', 'Status tidak valid.');
  }
  const updated = await kegiatanRepository.updateStatus(id, status);
  if (!updated) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Kegiatan tidak ditemukan.');
  }

  await logRepository.create({
    pengguna_id: adminUser.id,
    nama_pengguna: adminUser.nama,
    aksi: 'MODERATION',
    entitas: 'kegiatan',
    entitas_id: Number(id),
    rincian: `Mengubah status kegiatan "${updated.judul}" menjadi ${status}`
  });

  cacheService.invalidatePrefix('publik:');
  return updated;
}

async function getAllPengumuman() {
  return adminRepository.getAllPengumuman();
}

async function createPengumuman(adminUser, body) {
  const judul = sanitizeText(body.judul, { maxLength: 255 });
  const isi = sanitizeText(body.isi, { maxLength: 5000 });
  const tayangMulai = sanitizeText(body.tayang_mulai, { maxLength: 20 });
  const tayangSampai = sanitizeText(body.tayang_sampai, { maxLength: 20 });

  if (!judul || !isi || !tayangMulai || !tayangSampai) {
    throw new AppError(422, 'VALIDASI_GAGAL', 'Semua kolom pengumuman wajib diisi.');
  }

  const item = await adminRepository.createPengumuman({
    judul,
    isi,
    penting: Boolean(body.penting),
    tayang_mulai: tayangMulai,
    tayang_sampai: tayangSampai
  });

  await logRepository.create({
    pengguna_id: adminUser.id,
    nama_pengguna: adminUser.nama,
    aksi: 'CREATE',
    entitas: 'pengumuman',
    entitas_id: item.id,
    rincian: `Membuat pengumuman: "${judul}"`
  });

  cacheService.invalidatePrefix('publik:');
  return item;
}

async function updatePengumuman(adminUser, id, body) {
  const existing = await adminRepository.findPengumumanById(id);
  if (!existing) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Pengumuman tidak ditemukan.');
  }

  const item = await adminRepository.updatePengumuman(id, {
    judul: body.judul !== undefined ? sanitizeText(body.judul, { maxLength: 255 }) : existing.judul,
    isi: body.isi !== undefined ? sanitizeText(body.isi, { maxLength: 5000 }) : existing.isi,
    penting: body.penting !== undefined ? Boolean(body.penting) : existing.penting,
    tayang_mulai:
      body.tayang_mulai !== undefined ? sanitizeText(body.tayang_mulai, { maxLength: 20 }) : existing.tayang_mulai,
    tayang_sampai:
      body.tayang_sampai !== undefined ? sanitizeText(body.tayang_sampai, { maxLength: 20 }) : existing.tayang_sampai
  });

  await logRepository.create({
    pengguna_id: adminUser.id,
    nama_pengguna: adminUser.nama,
    aksi: 'UPDATE',
    entitas: 'pengumuman',
    entitas_id: Number(id),
    rincian: `Mengubah pengumuman: "${item.judul}"`
  });

  cacheService.invalidatePrefix('publik:');
  return item;
}

async function deletePengumuman(adminUser, id) {
  const removed = await adminRepository.removePengumuman(id);
  if (!removed) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Pengumuman tidak ditemukan.');
  }

  await logRepository.create({
    pengguna_id: adminUser.id,
    nama_pengguna: adminUser.nama,
    aksi: 'DELETE',
    entitas: 'pengumuman',
    entitas_id: Number(id),
    rincian: `Menghapus pengumuman: "${removed.judul}"`
  });

  cacheService.invalidatePrefix('publik:');
}

async function getAllPengurus() {
  return adminRepository.getProfilPengurus({ includeInactive: true });
}

async function createPengurus(adminUser, body) {
  const nama = sanitizeText(body.nama, { maxLength: 150 });
  const jabatan = sanitizeText(body.jabatan, { maxLength: 100 });
  if (!nama || !jabatan) {
    throw new AppError(422, 'VALIDASI_GAGAL', 'Nama dan jabatan pengurus wajib diisi.');
  }

  const item = await adminRepository.createPengurus({
    nama,
    jabatan,
    pokja_id: toPositiveInt(body.pokja_id),
    alamat: sanitizeOptionalText(body.alamat, 255),
    periode: sanitizeText(body.periode, { maxLength: 50 }) || '2024 - 2029',
    foto_url: sanitizeUrl(body.foto_url),
    urutan: body.urutan !== undefined && body.urutan !== '' ? Number(body.urutan) || 1 : 1,
    aktif: body.aktif !== undefined ? Boolean(body.aktif) : true
  });

  await logRepository.create({
    pengguna_id: adminUser.id,
    nama_pengguna: adminUser.nama,
    aksi: 'CREATE',
    entitas: 'profil_pengurus',
    entitas_id: item.id,
    rincian: `Menambahkan pengurus: "${item.nama}" (${item.jabatan})`
  });

  cacheService.invalidatePrefix('publik:');
  return item;
}

async function updatePengurus(adminUser, id, body) {
  const existing = await adminRepository.findPengurusById(id);
  if (!existing) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Data pengurus tidak ditemukan.');
  }

  const item = await adminRepository.updatePengurus(id, {
    nama: body.nama !== undefined ? sanitizeText(body.nama, { maxLength: 150 }) : existing.nama,
    jabatan: body.jabatan !== undefined ? sanitizeText(body.jabatan, { maxLength: 100 }) : existing.jabatan,
    pokja_id: body.pokja_id !== undefined ? toPositiveInt(body.pokja_id) : existing.pokja_id,
    alamat: body.alamat !== undefined ? sanitizeOptionalText(body.alamat, 255) : existing.alamat,
    periode: body.periode !== undefined ? sanitizeText(body.periode, { maxLength: 50 }) || '2024 - 2029' : existing.periode,
    foto_url: body.foto_url !== undefined ? sanitizeUrl(body.foto_url) : existing.foto_url,
    urutan: body.urutan !== undefined && body.urutan !== '' ? Number(body.urutan) || 1 : existing.urutan,
    aktif: body.aktif !== undefined ? Boolean(body.aktif) : existing.aktif
  });

  await logRepository.create({
    pengguna_id: adminUser.id,
    nama_pengguna: adminUser.nama,
    aksi: 'UPDATE',
    entitas: 'profil_pengurus',
    entitas_id: Number(id),
    rincian: `Memperbarui data pengurus: "${item.nama}"`
  });

  cacheService.invalidatePrefix('publik:');
  return item;
}

async function deletePengurus(adminUser, id) {
  const removed = await adminRepository.removePengurus(id);
  if (!removed) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Data pengurus tidak ditemukan.');
  }

  await logRepository.create({
    pengguna_id: adminUser.id,
    nama_pengguna: adminUser.nama,
    aksi: 'DELETE',
    entitas: 'profil_pengurus',
    entitas_id: Number(id),
    rincian: `Menghapus data pengurus: "${removed.nama}"`
  });

  cacheService.invalidatePrefix('publik:');
}

async function getLogs() {
  return logRepository.findAll({ limit: 200 });
}

module.exports = {
  getStatistik,
  getPenggunaList,
  createPengguna,
  resetSandiPengguna,
  updatePengguna,
  getPesanList,
  updatePesanStatus,
  moderasiKegiatan,
  getAllPengumuman,
  createPengumuman,
  updatePengumuman,
  deletePengumuman,
  getAllPengurus,
  createPengurus,
  updatePengurus,
  deletePengurus,
  getLogs
};
