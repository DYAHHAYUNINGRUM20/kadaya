const { pool, isPostgres, store, counters, persistStore } = require('./baseStore');
const biRepository = require('./biRepository');

// Profil Pengurus (alamat disaring untuk endpoint publik demi menjaga privasi pengurus)
async function getProfilPengurus({ includeInactive = false } = {}) {
  if (isPostgres()) {
    const whereClause = includeInactive ? '' : 'WHERE pp.aktif = true';
    const selectCols = includeInactive
      ? 'pp.*, p.nama AS pokja_nama, p.warna_heksadesimal AS pokja_warna'
      : 'pp.id, pp.nama, pp.jabatan, pp.pokja_id, pp.periode, pp.foto_url, pp.urutan, pp.aktif, p.dibuat_pada, p.nama AS pokja_nama, p.warna_heksadesimal AS pokja_warna';
    const res = await pool.query(
      `SELECT ${selectCols}
       FROM profil_pengurus pp
       LEFT JOIN pokja p ON pp.pokja_id = p.id
       ${whereClause}
       ORDER BY pp.urutan ASC, pp.id ASC`
    );
    return res.rows;
  }
  return store.profil_pengurus
    .filter((pp) => includeInactive || pp.aktif !== false)
    .map((pp) => {
      const pok = store.pokja.find((x) => x.id === pp.pokja_id);
      const base = includeInactive ? { ...pp } : { ...pp, alamat: undefined };
      return {
        ...base,
        pokja_nama: pok ? pok.nama : 'Pengurus Inti',
        pokja_warna: pok ? pok.warna_heksadesimal : '#2563EB'
      };
    })
    .sort((a, b) => a.urutan - b.urutan || a.id - b.id);
}

async function findPengurusById(id) {
  const numId = Number(id);
  if (isPostgres()) {
    const res = await pool.query('SELECT * FROM profil_pengurus WHERE id = $1', [numId]);
    return res.rows[0] || null;
  }
  return store.profil_pengurus.find((x) => x.id === numId) || null;
}

async function createPengurus(data) {
  if (isPostgres()) {
    const res = await pool.query(
      `INSERT INTO profil_pengurus (nama, jabatan, pokja_id, alamat, periode, foto_url, urutan, aktif)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [data.nama, data.jabatan, data.pokja_id, data.alamat, data.periode, data.foto_url, data.urutan, data.aktif]
    );
    return res.rows[0];
  }
  counters.profil_pengurus += 1;
  const item = {
    id: counters.profil_pengurus,
    ...data,
    dibuat_pada: new Date().toISOString()
  };
  store.profil_pengurus.push(item);
  persistStore();
  return item;
}

async function updatePengurus(id, data) {
  const numId = Number(id);
  if (isPostgres()) {
    const res = await pool.query(
      `UPDATE profil_pengurus
       SET nama = $1, jabatan = $2, pokja_id = $3, alamat = $4, periode = $5, foto_url = $6, urutan = $7, aktif = $8
       WHERE id = $9
       RETURNING *`,
      [data.nama, data.jabatan, data.pokja_id, data.alamat, data.periode, data.foto_url, data.urutan, data.aktif, numId]
    );
    return res.rows[0] || null;
  }
  const item = store.profil_pengurus.find((x) => x.id === numId);
  if (!item) return null;
  Object.assign(item, data);
  persistStore();
  return item;
}

async function removePengurus(id) {
  const numId = Number(id);
  if (isPostgres()) {
    const res = await pool.query('DELETE FROM profil_pengurus WHERE id = $1 RETURNING *', [numId]);
    return res.rows[0] || null;
  }
  const idx = store.profil_pengurus.findIndex((x) => x.id === numId);
  if (idx === -1) return null;
  const [removed] = store.profil_pengurus.splice(idx, 1);
  persistStore();
  return removed;
}

// Pengumuman
async function getPengumumanAktif() {
  if (isPostgres()) {
    const res = await pool.query(
      `SELECT * FROM pengumuman
       WHERE tayang_mulai <= CURRENT_DATE AND tayang_sampai >= CURRENT_DATE
       ORDER BY penting DESC, tayang_mulai DESC`
    );
    return res.rows;
  }
  const today = new Date().toISOString().split('T')[0];
  return store.pengumuman
    .filter((p) => p.tayang_mulai <= today && p.tayang_sampai >= today)
    .sort((a, b) => (b.penting ? 1 : 0) - (a.penting ? 1 : 0));
}

async function getAllPengumuman() {
  if (isPostgres()) {
    const res = await pool.query('SELECT * FROM pengumuman ORDER BY id DESC');
    return res.rows;
  }
  return [...store.pengumuman].sort((a, b) => b.id - a.id);
}

async function findPengumumanById(id) {
  const numId = Number(id);
  if (isPostgres()) {
    const res = await pool.query('SELECT * FROM pengumuman WHERE id = $1', [numId]);
    return res.rows[0] || null;
  }
  return store.pengumuman.find((x) => x.id === numId) || null;
}

async function createPengumuman(data) {
  if (isPostgres()) {
    const res = await pool.query(
      `INSERT INTO pengumuman (judul, isi, penting, tayang_mulai, tayang_sampai)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [data.judul, data.isi, data.penting, data.tayang_mulai, data.tayang_sampai]
    );
    return res.rows[0];
  }
  counters.pengumuman += 1;
  const item = { id: counters.pengumuman, ...data, dibuat_pada: new Date().toISOString() };
  store.pengumuman.unshift(item);
  persistStore();
  return item;
}

async function updatePengumuman(id, data) {
  const numId = Number(id);
  if (isPostgres()) {
    const res = await pool.query(
      `UPDATE pengumuman
       SET judul = $1, isi = $2, penting = $3, tayang_mulai = $4, tayang_sampai = $5
       WHERE id = $6
       RETURNING *`,
      [data.judul, data.isi, data.penting, data.tayang_mulai, data.tayang_sampai, numId]
    );
    return res.rows[0] || null;
  }
  const item = store.pengumuman.find((x) => x.id === numId);
  if (!item) return null;
  Object.assign(item, data);
  persistStore();
  return item;
}

async function removePengumuman(id) {
  const numId = Number(id);
  if (isPostgres()) {
    const res = await pool.query('DELETE FROM pengumuman WHERE id = $1 RETURNING *', [numId]);
    return res.rows[0] || null;
  }
  const idx = store.pengumuman.findIndex((x) => x.id === numId);
  if (idx === -1) return null;
  const [removed] = store.pengumuman.splice(idx, 1);
  persistStore();
  return removed;
}

// Pesan Kontak
async function createPesanKontak(data) {
  if (isPostgres()) {
    const res = await pool.query(
      `INSERT INTO pesan_kontak (nama_pengirim, kontak_pengirim, jenis, produk_id, pesan, status)
       VALUES ($1, $2, $3, $4, $5, 'baru')
       RETURNING id`,
      [data.nama_pengirim, data.kontak_pengirim, data.jenis, data.produk_id, data.pesan]
    );
    return res.rows[0].id;
  }
  counters.pesan_kontak += 1;
  const idBaru = counters.pesan_kontak;
  store.pesan_kontak.unshift({
    id: idBaru,
    ...data,
    status: 'baru',
    catatan_admin: null,
    dibuat_pada: new Date().toISOString()
  });
  persistStore();
  return idBaru;
}

async function getPesanList({ status, jenis } = {}) {
  if (isPostgres()) {
    const conditions = [];
    const params = [];
    let idx = 1;
    if (status) {
      conditions.push(`pk.status = $${idx++}`);
      params.push(status);
    }
    if (jenis) {
      conditions.push(`pk.jenis = $${idx++}`);
      params.push(jenis);
    }
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const res = await pool.query(
      `SELECT pk.*, pr.nama AS produk_nama, pr.nama_pemilik AS produk_pemilik, pr.no_telepon AS produk_kontak
       FROM pesan_kontak pk
       LEFT JOIN produk pr ON pk.produk_id = pr.id
       ${whereClause}
       ORDER BY pk.id DESC`,
      params
    );
    return res.rows;
  }

  let list = [...store.pesan_kontak];
  if (status) list = list.filter((p) => p.status === status);
  if (jenis) list = list.filter((p) => p.jenis === jenis);
  list.sort((a, b) => b.id - a.id);
  return list.map((p) => {
    const prod = p.produk_id ? store.produk.find((pr) => pr.id === p.produk_id) : null;
    return {
      ...p,
      produk_nama: prod ? prod.nama : null,
      produk_pemilik: prod ? prod.nama_pemilik : null,
      produk_kontak: prod ? prod.no_telepon : null
    };
  });
}

async function updatePesanStatus(id, { status, catatan_admin }) {
  const numId = Number(id);
  if (isPostgres()) {
    const check = await pool.query('SELECT * FROM pesan_kontak WHERE id = $1', [numId]);
    if (check.rows.length === 0) return null;
    const existing = check.rows[0];
    const res = await pool.query(
      `UPDATE pesan_kontak SET status = $1, catatan_admin = $2 WHERE id = $3 RETURNING *`,
      [status || existing.status, catatan_admin !== undefined ? catatan_admin || null : existing.catatan_admin, numId]
    );
    return res.rows[0];
  }
  const p = store.pesan_kontak.find((x) => x.id === numId);
  if (!p) return null;
  if (status) p.status = status;
  if (catatan_admin !== undefined) p.catatan_admin = catatan_admin || null;
  persistStore();
  return p;
}

async function countPesanBaru() {
  if (isPostgres()) {
    const res = await pool.query("SELECT COUNT(*) FROM pesan_kontak WHERE status = 'baru'");
    return parseInt(res.rows[0].count, 10);
  }
  return store.pesan_kontak.filter((p) => p.status === 'baru').length;
}

// Statistik SDGs 5 + Business Intelligence Terpadu
async function getStatistik() {
  if (isPostgres()) {
    const [pokjaRes, bulananRes, totalKegiatan, totalPeserta, totalProduk, analitikBi] = await Promise.all([
      pool.query('SELECT * FROM v_statistik_pokja ORDER BY pokja_id ASC'),
      pool.query('SELECT * FROM v_statistik_bulanan'),
      pool.query("SELECT COUNT(*) FROM kegiatan WHERE status = 'terbit'"),
      pool.query("SELECT COALESCE(SUM(jumlah_peserta), 0) FROM kegiatan WHERE status = 'terbit'"),
      pool.query('SELECT COUNT(*) FROM produk WHERE tersedia = true'),
      biRepository.getAnalitikBi()
    ]);

    return {
      ringkasan: {
        total_kegiatan: parseInt(totalKegiatan.rows[0].count, 10),
        total_peserta: parseInt(totalPeserta.rows[0].coalesce, 10),
        total_produk: parseInt(totalProduk.rows[0].count, 10)
      },
      per_pokja: pokjaRes.rows,
      bulanan: bulananRes.rows,
      analitik_bi: analitikBi
    };
  }

  const perPokja = store.pokja.map((p) => {
    const kegs = store.kegiatan.filter((k) => k.pokja_id === p.id && k.status === 'terbit');
    const prods = store.produk.filter((pr) => pr.pokja_id === p.id && pr.tersedia === true);
    const totalPeserta = kegs.reduce((acc, curr) => acc + (curr.jumlah_peserta || 0), 0);
    return {
      pokja_id: p.id,
      pokja_nama: p.nama,
      pokja_singkatan: p.singkatan,
      pokja_warna: p.warna_heksadesimal,
      total_kegiatan: kegs.length,
      total_peserta: totalPeserta,
      total_produk: prods.length
    };
  });

  const activeKegs = store.kegiatan.filter((k) => k.status === 'terbit');
  const totalPeserta = activeKegs.reduce((acc, curr) => acc + (curr.jumlah_peserta || 0), 0);
  const totalProduk = store.produk.filter((pr) => pr.tersedia === true).length;

  const bulananMap = {};
  activeKegs.forEach((k) => {
    const key = k.tanggal.substring(0, 7);
    if (!bulananMap[key]) {
      bulananMap[key] = { bulan_tahun: key, jumlah_kegiatan: 0, total_peserta: 0 };
    }
    bulananMap[key].jumlah_kegiatan += 1;
    bulananMap[key].total_peserta += k.jumlah_peserta || 0;
  });

  const bulanan = Object.values(bulananMap)
    .sort((a, b) => b.bulan_tahun.localeCompare(a.bulan_tahun))
    .slice(0, 12);
  const analitikBi = await biRepository.getAnalitikBi();

  return {
    ringkasan: {
      total_kegiatan: activeKegs.length,
      total_peserta: totalPeserta,
      total_produk: totalProduk
    },
    per_pokja: perPokja,
    bulanan,
    analitik_bi: analitikBi
  };
}

module.exports = {
  getProfilPengurus,
  findPengurusById,
  createPengurus,
  updatePengurus,
  removePengurus,
  getPengumumanAktif,
  getAllPengumuman,
  findPengumumanById,
  createPengumuman,
  updatePengumuman,
  removePengumuman,
  createPesanKontak,
  getPesanList,
  updatePesanStatus,
  countPesanBaru,
  getStatistik
};
