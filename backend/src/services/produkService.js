const produkRepository = require('../repositories/produkRepository');
const logRepository = require('../repositories/logRepository');
const cacheService = require('./cacheService');
const { AppError } = require('../middleware/errorHandler');
const { sanitizeText, sanitizeOptionalText, sanitizeUrl, toPositiveInt } = require('../utils/sanitizer');

async function listForDashboard(user, query) {
  let pokjaFilter = toPositiveInt(query.pokja_id);
  if (user.peran === 'pengurus_pokja') {
    pokjaFilter = user.pokja_id;
  }
  return produkRepository.findAllForDashboard({ pokjaFilter });
}

async function create(user, body) {
  const nama = sanitizeText(body.nama, { maxLength: 255 });
  const namaPemilik = sanitizeText(body.nama_pemilik, { maxLength: 150 });
  const noTelepon = sanitizeText(body.no_telepon, { maxLength: 50 });
  const pokjaId = user.peran === 'pengurus_pokja' ? user.pokja_id : toPositiveInt(body.pokja_id);

  if (!nama || !pokjaId || !namaPemilik || !noTelepon) {
    throw new AppError(
      422,
      'VALIDASI_GAGAL',
      'Nama produk, Pokja, Nama pemilik (ibu pengrajin), dan Nomor telepon/WhatsApp wajib diisi.'
    );
  }

  const created = await produkRepository.create({
    nama,
    pokja_id: pokjaId,
    pengguna_id: user.id,
    deskripsi: sanitizeOptionalText(body.deskripsi, 2000),
    harga: Math.max(0, Number(body.harga) || 0),
    satuan: sanitizeText(body.satuan, { maxLength: 50 }) || 'pcs',
    foto_url: sanitizeUrl(body.foto_url),
    nama_pemilik: namaPemilik,
    no_telepon: noTelepon,
    alamat_pemilik: sanitizeOptionalText(body.alamat_pemilik, 255)
  });

  await logRepository.create({
    pengguna_id: user.id,
    nama_pengguna: user.nama,
    aksi: 'CREATE',
    entitas: 'produk',
    entitas_id: created.id,
    rincian: `Menambahkan produk UMKM: "${nama}" karya ${namaPemilik}`
  });

  cacheService.invalidatePrefix('publik:');
  return created;
}

async function update(user, id, body) {
  const existing = await produkRepository.findById(id);
  if (!existing) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Produk tidak ditemukan.');
  }
  if (user.peran === 'pengurus_pokja' && Number(existing.pokja_id) !== Number(user.pokja_id)) {
    throw new AppError(403, 'FORBIDDEN', 'Anda hanya berhak mengelola produk milik Pokja Anda.');
  }

  const updatedPokja =
    user.peran === 'pengurus_pokja' ? user.pokja_id : toPositiveInt(body.pokja_id, existing.pokja_id);

  const updated = await produkRepository.update(id, {
    nama: body.nama !== undefined ? sanitizeText(body.nama, { maxLength: 255 }) : existing.nama,
    pokja_id: updatedPokja,
    deskripsi: body.deskripsi !== undefined ? sanitizeOptionalText(body.deskripsi, 2000) : existing.deskripsi,
    harga: body.harga !== undefined ? Math.max(0, Number(body.harga) || 0) : existing.harga,
    satuan: body.satuan !== undefined ? sanitizeText(body.satuan, { maxLength: 50 }) || 'pcs' : existing.satuan,
    foto_url: body.foto_url !== undefined ? sanitizeUrl(body.foto_url) : existing.foto_url,
    nama_pemilik:
      body.nama_pemilik !== undefined ? sanitizeText(body.nama_pemilik, { maxLength: 150 }) : existing.nama_pemilik,
    no_telepon: body.no_telepon !== undefined ? sanitizeText(body.no_telepon, { maxLength: 50 }) : existing.no_telepon,
    alamat_pemilik:
      body.alamat_pemilik !== undefined ? sanitizeOptionalText(body.alamat_pemilik, 255) : existing.alamat_pemilik,
    tersedia: body.tersedia !== undefined ? Boolean(body.tersedia) : existing.tersedia
  });

  await logRepository.create({
    pengguna_id: user.id,
    nama_pengguna: user.nama,
    aksi: 'UPDATE',
    entitas: 'produk',
    entitas_id: Number(id),
    rincian: `Memperbarui data produk UMKM: "${updated.nama}"`
  });

  cacheService.invalidatePrefix('publik:');
  return updated;
}

async function remove(user, id) {
  const existing = await produkRepository.findById(id);
  if (!existing) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Produk tidak ditemukan.');
  }
  if (user.peran === 'pengurus_pokja' && Number(existing.pokja_id) !== Number(user.pokja_id)) {
    throw new AppError(403, 'FORBIDDEN', 'Anda hanya berhak menghapus produk milik Pokja Anda.');
  }

  await produkRepository.remove(id);
  await logRepository.create({
    pengguna_id: user.id,
    nama_pengguna: user.nama,
    aksi: 'DELETE',
    entitas: 'produk',
    entitas_id: Number(id),
    rincian: `Menghapus produk UMKM: "${existing.nama}"`
  });

  cacheService.invalidatePrefix('publik:');
}

module.exports = {
  listForDashboard,
  create,
  update,
  remove
};
