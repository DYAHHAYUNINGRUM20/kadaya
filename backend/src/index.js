const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const baseStore = require('./repositories/baseStore');
const { securityHeaders } = require('./middleware/security');
const { requestLogger } = require('./utils/logger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const apiDocs = require('./utils/apiDocs');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Security, CORS & Monitoring Middleware
app.use(securityHeaders);
app.use(
  cors({
    origin: process.env.CLIENT_URL ? [process.env.CLIENT_URL, 'http://localhost:5173'] : true,
    credentials: true
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(requestLogger);

// Sajikan folder uploads secara statis
const uploadDir = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(__dirname, '../uploads');
app.use('/uploads', express.static(uploadDir));

// Root info & API Documentation
app.get('/api', (req, res) => {
  res.json({
    aplikasi: 'KADAYA (Kapasmadya Berdaya) API',
    deskripsi: 'Sistem Informasi PKK Kelurahan Kapasmadya Baru, Surabaya - Mendukung SDGs 5 (Kesetaraan Gender)',
    versi: '2.0.0',
    arsitektur: 'Controller-Service-Repository',
    mode_database: baseStore.isPostgres() ? 'PostgreSQL' : 'Smart In-Memory Store',
    dokumentasi: '/api/docs'
  });
});

app.get('/api/docs', (req, res) => {
  res.json(apiDocs);
});

// Pemasangan Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/publik', require('./routes/publik'));
app.use('/api/kegiatan', require('./routes/kegiatan'));
app.use('/api/produk', require('./routes/produk'));
app.use('/api/jadwal', require('./routes/jadwal'));
app.use('/api/proker', require('./routes/proker'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/admin', require('./routes/admin'));

// Penangan 404 & Galat Global
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  await baseStore.initDb();
  return app.listen(PORT, () => {
    console.log('=======================================================');
    console.log(`🌸 KADAYA Server berjalan di http://localhost:${PORT}`);
    console.log(`🌸 Mode DB: ${baseStore.isPostgres() ? 'PostgreSQL (Live)' : 'In-Memory Store (Dev & Testing)'}`);
    console.log(`🌸 Arsitektur: Controller -> Service -> Repository`);
    console.log('=======================================================');
  });
}

if (require.main === module) {
  startServer();
}

module.exports = app;
module.exports.app = app;
module.exports.startServer = startServer;
