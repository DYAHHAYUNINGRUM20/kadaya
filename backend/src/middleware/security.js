/**
 * Security Headers & Rate Limiting Middleware.
 */
const rateLimit = require('express-rate-limit');

function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
}

const isTestEnv = process.env.NODE_ENV === 'test';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTestEnv ? 500 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    kode: 'TERLALU_BANYAK_PERCOBAAN',
    pesan: 'Terlalu banyak percobaan login. Silakan coba lagi dalam 15 menit.'
  }
});

const publicMessageLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: isTestEnv ? 500 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    kode: 'TERLALU_BANYAK_PESAN',
    pesan: 'Pengiriman pesan terlalu sering. Mohon tunggu beberapa saat.'
  }
});

module.exports = {
  securityHeaders,
  authLimiter,
  publicMessageLimiter
};
