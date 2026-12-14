const authService = require('../services/authService');

async function masuk(req, res, next) {
  try {
    const result = await authService.login(req.body);
    res.json({
      pesan: 'Berhasil masuk ke KADAYA.',
      token: result.token,
      pengguna: result.pengguna
    });
  } catch (err) {
    next(err);
  }
}

async function saya(req, res, next) {
  try {
    const profil = await authService.getCurrentProfile(req.pengguna);
    res.json({ pengguna: profil });
  } catch (err) {
    next(err);
  }
}

function keluar(req, res) {
  res.json({ pesan: 'Berhasil keluar.' });
}

async function ubahSandi(req, res, next) {
  try {
    await authService.changePassword(req.pengguna, req.body);
    res.json({ pesan: 'Kata sandi berhasil diperbarui.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { masuk, saya, keluar, ubahSandi };
