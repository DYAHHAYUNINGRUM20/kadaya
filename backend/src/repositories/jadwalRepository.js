const { pool, isPostgres, store, counters, persistStore } = require('./baseStore');

async function findAll({ status, pokjaFilter, includePleno = true } = {}) {
  if (isPostgres()) {
    const conditions = [];
    const params = [];
    let idx = 1;

    if (status) {
      conditions.push(`j.status = $${idx++}`);
      params.push(status);
    }
    if (pokjaFilter) {
      if (includePleno) {
        conditions.push(`(j.pokja_id = $${idx++} OR j.pokja_id IS NULL)`);
      } else {
        conditions.push(`j.pokja_id = $${idx++}`);
      }
      params.push(Number(pokjaFilter));
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const res = await pool.query(
      `SELECT j.*, p.nama AS pokja_nama, p.warna_heksadesimal AS pokja_warna
       FROM jadwal j
       LEFT JOIN pokja p ON j.pokja_id = p.id
       ${whereClause}
       ORDER BY j.tanggal ASC, j.waktu_mulai ASC`,
      params
    );
    return res.rows;
  }

  let list = [...store.jadwal];
  if (status) list = list.filter((j) => j.status === status);
  if (pokjaFilter) {
    list = list.filter((j) => j.pokja_id === Number(pokjaFilter) || (includePleno && j.pokja_id === null));
  }
  list.sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));
  return list.map((j) => {
    const pok = store.pokja.find((p) => p.id === j.pokja_id);
    return {
      ...j,
      pokja_nama: pok ? pok.nama : 'Semua Pokja / Pleno',
      pokja_warna: pok ? pok.warna_heksadesimal : '#2563EB'
    };
  });
}

async function findById(id) {
  const numId = Number(id);
  if (isPostgres()) {
    const res = await pool.query('SELECT * FROM jadwal WHERE id = $1', [numId]);
    return res.rows[0] || null;
  }
  return store.jadwal.find((j) => j.id === numId) || null;
}

async function create(data) {
  if (isPostgres()) {
    const res = await pool.query(
      `INSERT INTO jadwal (judul, tanggal, waktu_mulai, waktu_selesai, lokasi, pokja_id, keterangan, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        data.judul,
        data.tanggal,
        data.waktu_mulai,
        data.waktu_selesai,
        data.lokasi,
        data.pokja_id,
        data.keterangan,
        data.status
      ]
    );
    return res.rows[0];
  }

  counters.jadwal += 1;
  const itemBaru = {
    id: counters.jadwal,
    judul: data.judul,
    tanggal: data.tanggal,
    waktu_mulai: data.waktu_mulai,
    waktu_selesai: data.waktu_selesai,
    lokasi: data.lokasi,
    pokja_id: data.pokja_id,
    kegiatan_id: null,
    keterangan: data.keterangan,
    status: data.status
  };
  store.jadwal.push(itemBaru);
  persistStore();
  return itemBaru;
}

async function update(id, data) {
  const numId = Number(id);
  if (isPostgres()) {
    const res = await pool.query(
      `UPDATE jadwal SET
        judul = $1, tanggal = $2, waktu_mulai = $3, waktu_selesai = $4,
        lokasi = $5, pokja_id = $6, keterangan = $7, status = $8, kegiatan_id = $9
       WHERE id = $10
       RETURNING *`,
      [
        data.judul,
        data.tanggal,
        data.waktu_mulai,
        data.waktu_selesai,
        data.lokasi,
        data.pokja_id,
        data.keterangan,
        data.status,
        data.kegiatan_id,
        numId
      ]
    );
    return res.rows[0] || null;
  }

  const target = store.jadwal.find((j) => j.id === numId);
  if (!target) return null;
  Object.assign(target, data);
  persistStore();
  return target;
}

async function remove(id) {
  const numId = Number(id);
  if (isPostgres()) {
    await pool.query('DELETE FROM jadwal WHERE id = $1', [numId]);
    return true;
  }
  const idx = store.jadwal.findIndex((j) => j.id === numId);
  if (idx !== -1) store.jadwal.splice(idx, 1);
  persistStore();
  return true;
}

module.exports = { findAll, findById, create, update, remove };
