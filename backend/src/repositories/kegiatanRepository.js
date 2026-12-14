const { pool, isPostgres, store, counters, persistStore } = require('./baseStore');

async function findPublic({ q, pokja, tanggal, rw, halaman = 1, batas = 12 } = {}) {
  const page = Math.max(1, Number(halaman) || 1);
  const limit = Math.max(1, Math.min(50, Number(batas) || 12));

  if (isPostgres()) {
    const conditions = ["k.status = 'terbit'"];
    const params = [];
    let idx = 1;

    if (q) {
      conditions.push(`(k.judul ILIKE $${idx} OR k.ringkasan ILIKE $${idx} OR k.lokasi ILIKE $${idx} OR k.sasaran ILIKE $${idx})`);
      params.push(`%${q}%`);
      idx++;
    }
    if (pokja) {
      conditions.push(`k.pokja_id = $${idx}`);
      params.push(Number(pokja));
      idx++;
    }
    if (tanggal) {
      conditions.push(`k.tanggal = $${idx}`);
      params.push(tanggal);
      idx++;
    }
    if (rw) {
      conditions.push(`k.id_rw = $${idx}`);
      params.push(rw);
      idx++;
    }

    const whereClause = conditions.join(' AND ');
    const countRes = await pool.query(`SELECT COUNT(*) FROM kegiatan k WHERE ${whereClause}`, params);
    const total = parseInt(countRes.rows[0].count, 10);
    const offset = (page - 1) * limit;

    const dataRes = await pool.query(
      `SELECT k.*, p.nama AS pokja_nama, p.singkatan AS pokja_singkatan, p.warna_heksadesimal AS pokja_warna
       FROM kegiatan k
       JOIN pokja p ON k.pokja_id = p.id
       WHERE ${whereClause}
       ORDER BY k.tanggal DESC
       LIMIT $${idx} OFFSET $${idx + 1}`,
      [...params, limit, offset]
    );

    return {
      data: dataRes.rows,
      meta: { halaman: page, per_halaman: limit, total, total_halaman: Math.ceil(total / limit) }
    };
  }

  let list = store.kegiatan.filter((k) => k.status === 'terbit');
  if (q) {
    const search = q.toLowerCase();
    list = list.filter((k) =>
      k.judul.toLowerCase().includes(search) ||
      (k.ringkasan && k.ringkasan.toLowerCase().includes(search)) ||
      (k.lokasi && k.lokasi.toLowerCase().includes(search)) ||
      (k.sasaran && k.sasaran.toLowerCase().includes(search))
    );
  }
  if (pokja) list = list.filter((k) => k.pokja_id === Number(pokja));
  if (tanggal) list = list.filter((k) => k.tanggal === tanggal);
  if (rw) list = list.filter((k) => k.id_rw === rw);

  list.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
  const total = list.length;
  const offset = (page - 1) * limit;
  const paged = list.slice(offset, offset + limit).map((k) => {
    const pok = store.pokja.find((p) => p.id === k.pokja_id);
    return {
      ...k,
      pokja_nama: pok ? pok.nama : '',
      pokja_singkatan: pok ? pok.singkatan : '',
      pokja_warna: pok ? pok.warna_heksadesimal : '#2563EB'
    };
  });

  return {
    data: paged,
    meta: { halaman: page, per_halaman: limit, total, total_halaman: Math.ceil(total / limit) }
  };
}

async function findAllForDashboard({ pokjaFilter } = {}) {
  if (isPostgres()) {
    let query = `
      SELECT k.*, p.nama AS pokja_nama, p.singkatan AS pokja_singkatan, p.warna_heksadesimal AS pokja_warna
      FROM kegiatan k
      JOIN pokja p ON k.pokja_id = p.id
    `;
    const params = [];
    if (pokjaFilter) {
      query += ' WHERE k.pokja_id = $1';
      params.push(Number(pokjaFilter));
    }
    query += ' ORDER BY k.tanggal DESC';
    const res = await pool.query(query, params);
    return res.rows;
  }

  let list = [...store.kegiatan];
  if (pokjaFilter) list = list.filter((k) => k.pokja_id === Number(pokjaFilter));
  list.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
  return list.map((k) => {
    const p = store.pokja.find((x) => x.id === k.pokja_id);
    return {
      ...k,
      pokja_nama: p ? p.nama : '',
      pokja_singkatan: p ? p.singkatan : '',
      pokja_warna: p ? p.warna_heksadesimal : '#2563EB'
    };
  });
}

async function findById(id) {
  const numId = Number(id);
  if (isPostgres()) {
    const res = await pool.query(
      `SELECT k.*, p.nama AS pokja_nama, p.singkatan AS pokja_singkatan, p.warna_heksadesimal AS pokja_warna
       FROM kegiatan k
       JOIN pokja p ON k.pokja_id = p.id
       WHERE k.id = $1`,
      [numId]
    );
    if (res.rows.length === 0) return null;
    const fotoRes = await pool.query('SELECT * FROM kegiatan_foto WHERE kegiatan_id = $1 ORDER BY urutan ASC', [numId]);
    return { ...res.rows[0], galeri: fotoRes.rows };
  }

  const k = store.kegiatan.find((item) => item.id === numId);
  if (!k) return null;
  const pok = store.pokja.find((p) => p.id === k.pokja_id);
  const galeri = store.kegiatan_foto
    .filter((f) => f.kegiatan_id === numId)
    .sort((a, b) => (a.urutan || 0) - (b.urutan || 0));
  return {
    ...k,
    pokja_nama: pok ? pok.nama : '',
    pokja_singkatan: pok ? pok.singkatan : '',
    pokja_warna: pok ? pok.warna_heksadesimal : '#2563EB',
    galeri
  };
}

async function create(data, galeri = []) {
  if (isPostgres()) {
    const res = await pool.query(
      `INSERT INTO kegiatan (judul, tanggal, pokja_id, pengguna_id, ringkasan, lokasi, jumlah_peserta, tautan_sosmed, status, foto_sampul)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        data.judul,
        data.tanggal,
        Number(data.pokja_id),
        data.pengguna_id,
        data.ringkasan,
        data.lokasi,
        data.jumlah_peserta,
        data.tautan_sosmed,
        data.status,
        data.foto_sampul
      ]
    );
    const created = res.rows[0];
    const savedGaleri = [];
    for (let i = 0; i < galeri.length; i++) {
      const g = galeri[i];
      const fotoRes = await pool.query(
        `INSERT INTO kegiatan_foto (kegiatan_id, url, keterangan, adalah_sampul, urutan)
         VALUES ($1, $2, $3, false, $4)
         RETURNING *`,
        [created.id, g.url, g.keterangan || null, i + 1]
      );
      savedGaleri.push(fotoRes.rows[0]);
    }
    return { ...created, galeri: savedGaleri };
  }

  counters.kegiatan += 1;
  const itemBaru = {
    id: counters.kegiatan,
    judul: data.judul,
    tanggal: data.tanggal,
    pokja_id: Number(data.pokja_id),
    pengguna_id: data.pengguna_id,
    ringkasan: data.ringkasan,
    lokasi: data.lokasi,
    jumlah_peserta: data.jumlah_peserta,
    tautan_sosmed: data.tautan_sosmed,
    status: data.status,
    foto_sampul: data.foto_sampul,
    dibuat_pada: new Date().toISOString(),
    diperbarui_pada: new Date().toISOString()
  };
  store.kegiatan.unshift(itemBaru);

  const savedGaleri = galeri.map((g, i) => {
    counters.kegiatan_foto += 1;
    const fotoItem = {
      id: counters.kegiatan_foto,
      kegiatan_id: itemBaru.id,
      url: g.url,
      keterangan: g.keterangan || null,
      adalah_sampul: false,
      urutan: i + 1
    };
    store.kegiatan_foto.push(fotoItem);
    return fotoItem;
  });
  persistStore();
  return { ...itemBaru, galeri: savedGaleri };
}

async function update(id, data, galeri) {
  const numId = Number(id);
  if (isPostgres()) {
    const resDb = await pool.query(
      `UPDATE kegiatan SET
        judul = $1, tanggal = $2, pokja_id = $3, ringkasan = $4, lokasi = $5,
        jumlah_peserta = $6, tautan_sosmed = $7, status = $8, foto_sampul = $9,
        diperbarui_pada = CURRENT_TIMESTAMP
       WHERE id = $10
       RETURNING *`,
      [
        data.judul,
        data.tanggal,
        data.pokja_id,
        data.ringkasan,
        data.lokasi,
        data.jumlah_peserta,
        data.tautan_sosmed,
        data.status,
        data.foto_sampul,
        numId
      ]
    );
    if (resDb.rows.length === 0) return null;
    let savedGaleri;
    if (Array.isArray(galeri)) {
      await pool.query('DELETE FROM kegiatan_foto WHERE kegiatan_id = $1', [numId]);
      savedGaleri = [];
      for (let i = 0; i < galeri.length; i++) {
        const g = galeri[i];
        const fotoRes = await pool.query(
          `INSERT INTO kegiatan_foto (kegiatan_id, url, keterangan, adalah_sampul, urutan)
           VALUES ($1, $2, $3, false, $4)
           RETURNING *`,
          [numId, g.url, g.keterangan || null, i + 1]
        );
        savedGaleri.push(fotoRes.rows[0]);
      }
    } else {
      const fotoRes = await pool.query('SELECT * FROM kegiatan_foto WHERE kegiatan_id = $1 ORDER BY urutan ASC', [numId]);
      savedGaleri = fotoRes.rows;
    }
    return { ...resDb.rows[0], galeri: savedGaleri };
  }

  const target = store.kegiatan.find((k) => k.id === numId);
  if (!target) return null;
  Object.assign(target, {
    judul: data.judul,
    tanggal: data.tanggal,
    pokja_id: data.pokja_id,
    ringkasan: data.ringkasan,
    lokasi: data.lokasi,
    jumlah_peserta: data.jumlah_peserta,
    tautan_sosmed: data.tautan_sosmed,
    status: data.status,
    foto_sampul: data.foto_sampul,
    diperbarui_pada: new Date().toISOString()
  });

  let savedGaleri;
  if (Array.isArray(galeri)) {
    store.kegiatan_foto = store.kegiatan_foto.filter((f) => f.kegiatan_id !== numId);
    savedGaleri = galeri.map((g, i) => {
      counters.kegiatan_foto += 1;
      const fotoItem = {
        id: counters.kegiatan_foto,
        kegiatan_id: numId,
        url: g.url,
        keterangan: g.keterangan || null,
        adalah_sampul: false,
        urutan: i + 1
      };
      store.kegiatan_foto.push(fotoItem);
      return fotoItem;
    });
  } else {
    savedGaleri = store.kegiatan_foto.filter((f) => f.kegiatan_id === numId);
  }
  persistStore();
  return { ...target, galeri: savedGaleri };
}

async function updateStatus(id, status) {
  const numId = Number(id);
  if (isPostgres()) {
    const res = await pool.query(
      `UPDATE kegiatan SET status = $1, diperbarui_pada = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *`,
      [status, numId]
    );
    return res.rows[0] || null;
  }
  const target = store.kegiatan.find((k) => k.id === numId);
  if (!target) return null;
  target.status = status;
  target.diperbarui_pada = new Date().toISOString();
  persistStore();
  return target;
}

async function remove(id) {
  const numId = Number(id);
  if (isPostgres()) {
    await pool.query('DELETE FROM kegiatan WHERE id = $1', [numId]);
    return true;
  }
  const idx = store.kegiatan.findIndex((k) => k.id === numId);
  if (idx !== -1) store.kegiatan.splice(idx, 1);
  store.kegiatan_foto = store.kegiatan_foto.filter((f) => f.kegiatan_id !== numId);
  persistStore();
  return true;
}

async function countModerationStats() {
  if (isPostgres()) {
    const res = await pool.query(
      `SELECT COUNT(*) FILTER (WHERE status = 'draft') AS draft,
              COUNT(*) FILTER (WHERE status = 'disembunyikan') AS disembunyikan
       FROM kegiatan`
    );
    return {
      draft: parseInt(res.rows[0].draft, 10),
      disembunyikan: parseInt(res.rows[0].disembunyikan, 10)
    };
  }
  return {
    draft: store.kegiatan.filter((k) => k.status === 'draft').length,
    disembunyikan: store.kegiatan.filter((k) => k.status === 'disembunyikan').length
  };
}

module.exports = {
  findPublic,
  findAllForDashboard,
  findById,
  create,
  update,
  updateStatus,
  remove,
  countModerationStats
};
