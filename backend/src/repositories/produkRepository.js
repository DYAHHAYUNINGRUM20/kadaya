const { pool, isPostgres, store, counters, persistStore } = require('./baseStore');

async function findPublic({ pokja, search, rw, kategori } = {}) {
  if (isPostgres()) {
    const conditions = ['pr.tersedia = true'];
    const params = [];
    let idx = 1;

    if (pokja) {
      conditions.push(`pr.pokja_id = $${idx}`);
      params.push(Number(pokja));
      idx++;
    }
    if (rw) {
      conditions.push(`pr.id_rw = $${idx}`);
      params.push(rw);
      idx++;
    }
    if (kategori) {
      conditions.push(`pr.kategori_produk = $${idx}`);
      params.push(kategori);
      idx++;
    }
    if (search) {
      conditions.push(`(pr.nama ILIKE $${idx} OR pr.deskripsi ILIKE $${idx} OR pr.nama_pemilik ILIKE $${idx} OR pr.kategori_produk ILIKE $${idx} OR pr.nama_kelompok_up2k ILIKE $${idx})`);
      params.push(`%${search}%`);
      idx++;
    }

    const res = await pool.query(
      `SELECT pr.id, pr.nama, pr.pokja_id, pr.pengguna_id, pr.deskripsi, pr.harga, pr.satuan,
              pr.foto_url, pr.nama_pemilik, pr.no_telepon, pr.tersedia, pr.kode_produk,
              pr.kategori_produk, pr.id_rw, pr.nama_kelompok_up2k, pr.status_legalitas,
              pr.kanal_pemasaran, pr.status_sertifikasi_halal, pr.status_nib, pr.dibuat_pada,
              p.nama AS pokja_nama, p.warna_heksadesimal AS pokja_warna
       FROM produk pr
       JOIN pokja p ON pr.pokja_id = p.id
       WHERE ${conditions.join(' AND ')}
       ORDER BY pr.id ASC`,
      params
    );
    return res.rows;
  }

  let list = store.produk.filter((pr) => pr.tersedia === true);
  if (pokja) list = list.filter((pr) => pr.pokja_id === Number(pokja));
  if (rw) list = list.filter((pr) => pr.id_rw === rw);
  if (kategori) list = list.filter((pr) => pr.kategori_produk === kategori);
  if (search) {
    const s = search.toLowerCase();
    list = list.filter(
      (pr) =>
        pr.nama.toLowerCase().includes(s) ||
        (pr.deskripsi && pr.deskripsi.toLowerCase().includes(s)) ||
        (pr.nama_pemilik && pr.nama_pemilik.toLowerCase().includes(s)) ||
        (pr.kategori_produk && pr.kategori_produk.toLowerCase().includes(s)) ||
        (pr.nama_kelompok_up2k && pr.nama_kelompok_up2k.toLowerCase().includes(s))
    );
  }
  return list.map((pr) => {
    const pok = store.pokja.find((p) => p.id === pr.pokja_id);
    return {
      ...pr,
      alamat_pemilik: undefined,
      pokja_nama: pok ? pok.nama : '',
      pokja_warna: pok ? pok.warna_heksadesimal : '#2563EB'
    };
  });
}

async function findAllForDashboard({ pokjaFilter } = {}) {
  if (isPostgres()) {
    let query = `
      SELECT pr.*, p.nama AS pokja_nama, p.warna_heksadesimal AS pokja_warna
      FROM produk pr
      JOIN pokja p ON pr.pokja_id = p.id
    `;
    const params = [];
    if (pokjaFilter) {
      query += ' WHERE pr.pokja_id = $1';
      params.push(Number(pokjaFilter));
    }
    query += ' ORDER BY pr.id DESC';
    const res = await pool.query(query, params);
    return res.rows;
  }

  let list = [...store.produk];
  if (pokjaFilter) list = list.filter((pr) => pr.pokja_id === Number(pokjaFilter));
  list.sort((a, b) => b.id - a.id);
  return list.map((pr) => {
    const p = store.pokja.find((x) => x.id === pr.pokja_id);
    return {
      ...pr,
      pokja_nama: p ? p.nama : '',
      pokja_warna: p ? p.warna_heksadesimal : '#2563EB'
    };
  });
}

async function findById(id) {
  const numId = Number(id);
  if (isPostgres()) {
    const res = await pool.query('SELECT * FROM produk WHERE id = $1', [numId]);
    return res.rows[0] || null;
  }
  return store.produk.find((pr) => pr.id === numId) || null;
}

async function create(data) {
  if (isPostgres()) {
    const res = await pool.query(
      `INSERT INTO produk (nama, pokja_id, pengguna_id, deskripsi, harga, satuan, foto_url, nama_pemilik, no_telepon, alamat_pemilik, tersedia)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, true)
       RETURNING *`,
      [
        data.nama,
        Number(data.pokja_id),
        data.pengguna_id,
        data.deskripsi,
        data.harga,
        data.satuan,
        data.foto_url,
        data.nama_pemilik,
        data.no_telepon,
        data.alamat_pemilik
      ]
    );
    return res.rows[0];
  }

  counters.produk += 1;
  const itemBaru = {
    id: counters.produk,
    nama: data.nama,
    pokja_id: Number(data.pokja_id),
    pengguna_id: data.pengguna_id,
    deskripsi: data.deskripsi,
    harga: data.harga,
    satuan: data.satuan,
    foto_url: data.foto_url,
    nama_pemilik: data.nama_pemilik,
    no_telepon: data.no_telepon,
    alamat_pemilik: data.alamat_pemilik,
    tersedia: true,
    dibuat_pada: new Date().toISOString()
  };
  store.produk.unshift(itemBaru);
  persistStore();
  return itemBaru;
}

async function update(id, data) {
  const numId = Number(id);
  if (isPostgres()) {
    const res = await pool.query(
      `UPDATE produk SET
        nama = $1, pokja_id = $2, deskripsi = $3, harga = $4, satuan = $5,
        foto_url = $6, nama_pemilik = $7, no_telepon = $8, alamat_pemilik = $9,
        tersedia = $10, diperbarui_pada = CURRENT_TIMESTAMP
       WHERE id = $11
       RETURNING *`,
      [
        data.nama,
        data.pokja_id,
        data.deskripsi,
        data.harga,
        data.satuan,
        data.foto_url,
        data.nama_pemilik,
        data.no_telepon,
        data.alamat_pemilik,
        data.tersedia,
        numId
      ]
    );
    return res.rows[0] || null;
  }

  const target = store.produk.find((pr) => pr.id === numId);
  if (!target) return null;
  Object.assign(target, data);
  persistStore();
  return target;
}

async function remove(id) {
  const numId = Number(id);
  if (isPostgres()) {
    await pool.query('DELETE FROM produk WHERE id = $1', [numId]);
    return true;
  }
  const idx = store.produk.findIndex((pr) => pr.id === numId);
  if (idx !== -1) store.produk.splice(idx, 1);
  persistStore();
  return true;
}

module.exports = {
  findPublic,
  findAllForDashboard,
  findById,
  create,
  update,
  remove
};
