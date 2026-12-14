const { pool, isPostgres, store, counters, persistStore } = require('./baseStore');
const logger = require('../utils/logger');

async function create({ pengguna_id, nama_pengguna, aksi, entitas, entitas_id, rincian }) {
  if (isPostgres()) {
    try {
      const res = await pool.query(
        `INSERT INTO log_aktivitas (pengguna_id, aksi, entitas, entitas_id, rincian)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [
          pengguna_id || null,
          aksi,
          entitas,
          entitas_id !== undefined && entitas_id !== null ? Number(entitas_id) : null,
          rincian || null
        ]
      );
      return {
        ...res.rows[0],
        nama_pengguna: nama_pengguna || 'Pengguna'
      };
    } catch (err) {
      logger.error('LOG', 'Gagal mencatat log ke PostgreSQL', err);
      return null;
    }
  }

  counters.log_aktivitas += 1;
  const logItem = {
    id: counters.log_aktivitas,
    pengguna_id: pengguna_id || null,
    nama_pengguna: nama_pengguna || 'Pengguna',
    aksi,
    entitas,
    entitas_id: entitas_id !== undefined ? entitas_id : null,
    rincian: rincian || null,
    dibuat_pada: new Date().toISOString()
  };
  store.log_aktivitas.unshift(logItem);
  persistStore();
  return logItem;
}

async function findAll({ limit = 200 } = {}) {
  if (isPostgres()) {
    const res = await pool.query(
      `SELECT l.*, COALESCE(p.nama, 'Sistem') AS nama_pengguna
       FROM log_aktivitas l
       LEFT JOIN pengguna p ON l.pengguna_id = p.id
       ORDER BY l.dibuat_pada DESC, l.id DESC
       LIMIT $1`,
      [Number(limit)]
    );
    return res.rows;
  }
  return store.log_aktivitas.slice(0, Number(limit));
}

module.exports = { create, findAll };
