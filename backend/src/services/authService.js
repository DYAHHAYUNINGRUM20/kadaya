const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const penggunaRepository = require('../repositories/penggunaRepository');
const pokjaRepository = require('../repositories/pokjaRepository');
const logRepository = require('../repositories/logRepository');
const { AppError } = require('../middleware/errorHandler');
const { sanitizeText } = require('../utils/sanitizer');

const JWT_SECRET = process.env.JWT_SECRET || 'kadaya_rahasia_super_aman_sdgs5_pkk_kapasmadya_2026';

async function login({ email, kata_sandi }) {
  const cleanEmail = sanitizeText(email, { maxLength: 150 });
  if (!cleanEmail || !kata_sandi) {
    throw new AppError(422, 'VALIDASI_GAGAL', 'Email dan kata sandi wajib diisi.');
  }

  const pengguna = await penggunaRepository.findByEmail(cleanEmail);
  if (!pengguna) {
    throw new AppError(401, 'LOGIN_GAGAL', 'Email atau kata sandi yang Anda masukkan salah.');
  }

  if (!pengguna.aktif) {
    throw new AppError(401, 'AKUN_NONAKTIF', 'Akun ini telah dinonaktifkan oleh Admin Kelurahan.');
  }

  const cocok = await bcrypt.compare(String(kata_sandi), pengguna.password_hash);
  if (!cocok) {
    throw new AppError(401, 'LOGIN_GAGAL', 'Email atau kata sandi yang Anda masukkan salah.');
  }

  const payload = {
    id: pengguna.id,
    nama: pengguna.nama,
    email: pengguna.email,
    peran: pengguna.peran,
    pokja_id: pengguna.pokja_id
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

  await logRepository.create({
    pengguna_id: pengguna.id,
    nama_pengguna: pengguna.nama,
    aksi: 'LOGIN',
    entitas: 'auth',
    entitas_id: pengguna.id,
    rincian: `Pengguna masuk ke sistem (${pengguna.peran})`
  });

  const { password_hash, ...profil } = pengguna;
  return { token, pengguna: profil };
}

async function getCurrentProfile(user) {
  let pokjaInfo = null;
  if (user.pokja_id) {
    const pokjas = await pokjaRepository.findAll();
    pokjaInfo = pokjas.find((p) => p.id === user.pokja_id) || null;
  }
  return { ...user, pokja: pokjaInfo };
}

async function changePassword(user, { sandi_lama, sandi_baru, konfirmasi_sandi }) {
  if (!sandi_baru || String(sandi_baru).length < 8) {
    throw new AppError(422, 'VALIDASI_GAGAL', 'Kata sandi baru minimal harus 8 karakter.');
  }
  if (sandi_baru !== konfirmasi_sandi) {
    throw new AppError(422, 'VALIDASI_GAGAL', 'Konfirmasi kata sandi baru tidak cocok.');
  }

  const fullUser = await penggunaRepository.findByEmail(user.email);
  if (!fullUser) {
    throw new AppError(404, 'TIDAK_DITEMUKAN', 'Pengguna tidak ditemukan.');
  }

  if (!user.wajib_ganti_sandi) {
    if (!sandi_lama) {
      throw new AppError(422, 'VALIDASI_GAGAL', 'Kata sandi lama wajib diisi.');
    }
    const match = await bcrypt.compare(String(sandi_lama), fullUser.password_hash);
    if (!match) {
      throw new AppError(422, 'SANDI_LAMA_SALAH', 'Kata sandi lama yang Anda masukkan salah.');
    }
  }

  const salt = await bcrypt.genSalt(10);
  const newHash = await bcrypt.hash(String(sandi_baru), salt);
  await penggunaRepository.updatePassword(user.id, newHash, false);

  await logRepository.create({
    pengguna_id: user.id,
    nama_pengguna: user.nama,
    aksi: 'UPDATE_PASSWORD',
    entitas: 'pengguna',
    entitas_id: user.id,
    rincian: 'Mengubah kata sandi akun'
  });
}

module.exports = {
  JWT_SECRET,
  login,
  getCurrentProfile,
  changePassword
};
