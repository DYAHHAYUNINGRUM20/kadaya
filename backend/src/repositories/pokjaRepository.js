const { pool, isPostgres, store } = require('./baseStore');

async function findAll() {
  if (isPostgres()) {
    const res = await pool.query('SELECT * FROM pokja ORDER BY id ASC');
    return res.rows;
  }
  return [...store.pokja].sort((a, b) => a.id - b.id);
}

module.exports = { findAll };
