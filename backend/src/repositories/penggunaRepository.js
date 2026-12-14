const { pool, isPostgres, store, counters, persistStore } = require('./baseStore');

async function findByEmail(email) {
  if (!email) return null;
  if (isPostgres()) {
    const res = await pool.query('SELECT * FROM pengguna WHERE LOWER(email) = LOWER($1)', [email.trim()]);
    return res.rows[0] || null;
  }
  return store.pengguna.find((p) => p.email.toLowerCase() === email.trim().toLowerCase()) || null;
}

async function findById(id) {
  if (isPostgres()) {
    const res = await pool.query(
      'SELECT id, nama, email, peran, pokja_id, wajib_ganti_sandi, aktif FROM pengguna WHERE id = $1',
      [Number(id)]
    );
    return res.rows[0] || null;
  }
  const user = store.pengguna.find((u) => u.id === Number(id));
  if (!user) return null;
  const { password_hash, ...rest } = user;
  return rest;
}

async function findAll() {
  if (isPostgres()) {
    const res = await pool.query(`
      SELECT p.id, p.nama, p.email, p.peran, p.pokja_id, p.wajib_ganti_sandi, p.aktif, p.dibuat_pada,
             pok.nama AS pokja_nama
      FROM pengguna p
      LEFT JOIN pokja pok ON p.pokja_id = pok.id
      ORDER BY p.id ASC
    `);
    return res.rows;
  }

  return store.pengguna.map((u) => {
    const pok = store.pokja.find((x) => x.id === u.pokja_id);
    const { password_hash, ...rest } = u;
    return {
      ...rest,
      pokja_nama: pok ? pok.nama : (u.peran === 'admin' ? 'Pusat / Admin' : '')
    };
  });
}

async function create(data) {
  if (isPostgres()) {
    const res = await pool.query(
      `INSERT INTO pengguna (nama, email, password_hash, peran, pokja_id, wajib_ganti_sandi, aktif)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, nama, email, peran, pokja_id, wajib_ganti_sandi, aktif`,
      [data.nama, data.email, data.password_hash, data.peran, data.pokja_id, data.wajib_ganti_sandi ?? true, true]
    );
    return res.rows[0];
  }

  counters.pengguna += 1;
  const item = {
    id: counters.pengguna,
    nama: data.nama,
    email: data.email,
    password_hash: data.password_hash,
    peran: data.peran,
    pokja_id: data.pokja_id ? Number(data.pokja_id) : null,
    wajib_ganti_sandi: data.wajib_ganti_sandi ?? true,
    aktif: true,
    dibuat_pada: new Date().toISOString()
  };
  store.pengguna.push(item);
  persistStore();
  const { password_hash, ...rest } = item;
  return rest;
}

async function updatePassword(id, newHash, wajibGanti = false) {
  if (isPostgres()) {
    await pool.query('UPDATE pengguna SET password_hash = $1, wajib_ganti_sandi = $2 WHERE id = $3', [
      newHash,
      wajibGanti,
      Number(id)
    ]);
    return true;
  }
  const user = store.pengguna.find((x) => x.id === Number(id));
  if (!user) return false;
  user.password_hash = newHash;
  user.wajib_ganti_sandi = wajibGanti;
  persistStore();
  return true;
}

async function update(id, data) {
  if (isPostgres()) {
    const res = await pool.query(
      `UPDATE pengguna
       SET nama = $1, peran = $2, pokja_id = $3, aktif = $4
       WHERE id = $5
       RETURNING id, nama, email, peran, pokja_id, wajib_ganti_sandi, aktif, dibuat_pada`,
      [data.nama, data.peran, data.pokja_id, data.aktif, Number(id)]
    );
    return res.rows[0] || null;
  }

  const user = store.pengguna.find((x) => x.id === Number(id));
  if (!user) return null;
  user.nama = data.nama;
  user.peran = data.peran;
  user.pokja_id = data.pokja_id;
  user.aktif = data.aktif;
  persistStore();
  const { password_hash, ...rest } = user;
  return rest;
}

async function countAll() {
  if (isPostgres()) {
    const res = await pool.query('SELECT COUNT(*) FROM pengguna');
    return parseInt(res.rows[0].count, 10);
  }
  return store.pengguna.length;
}

module.exports = {
  findByEmail,
  findById,
  findAll,
  create,
  updatePassword,
  update,
  countAll
};
