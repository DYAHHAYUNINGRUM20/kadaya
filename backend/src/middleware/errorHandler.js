/**
 * Centralized 404 & Error Handling Middleware.
 */
const logger = require('../utils/logger');

class AppError extends Error {
  constructor(status, kode, pesan) {
    super(pesan);
    this.status = status;
    this.kode = kode;
    this.pesan = pesan;
  }
}

function notFoundHandler(req, res) {
  res.status(404).json({
    kode: 'RUTE_TIDAK_DITEMUKAN',
    pesan: `Rute ${req.method} ${req.originalUrl} tidak ditemukan di server KADAYA.`
  });
}

function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const kode = err.kode || 'SERVER_ERROR';
  const pesan = err.pesan || err.message || 'Terjadi kesalahan internal pada server KADAYA.';

  if (status >= 500) {
    logger.error('HTTP', `${req.method} ${req.originalUrl}`, err);
  }

  res.status(status).json({ kode, pesan });
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler
};
