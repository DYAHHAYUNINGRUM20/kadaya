const crypto = require('crypto');
const { pool, isPostgres, store, counters, persistStore } = require('./baseStore');

function normalizeBulanList(arr) {
  if (!Array.isArray(arr)) return [];
  return [...new Set(arr.map(Number).filter((m) => Number.isInteger(m) && m >= 1 && m <= 12))].sort((a, b) => a - b);
}

function deriveMonthFromDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const parts = dateStr.split('T')[0].split('-');
  if (parts.length !== 3) return null;
  const month = Number(parts[1]);
  return month >= 1 && month <= 12 ? month : null;
}

function normalizePelaksanaanEntry(entry) {
  const tanggal = entry.tanggal ? String(entry.tanggal).split('T')[0] : null;
  const derivedBulan = deriveMonthFromDate(tanggal);
  const bulan = derivedBulan || (Number(entry.bulan) >= 1 && Number(entry.bulan) <= 12 ? Number(entry.bulan) : null);

  return {
    id: entry.id || `exec-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    tanggal,
    bulan,
    uraian: entry.uraian ? String(entry.uraian).trim() : '',
    lokasi: entry.lokasi ? String(entry.lokasi).trim() : '',
    jumlah_peserta:
      entry.jumlah_peserta !== undefined && entry.jumlah_peserta !== null && entry.jumlah_peserta !== ''
        ? Math.max(0, Number(entry.jumlah_peserta) || 0)
        : null,
    keterangan: entry.keterangan ? String(entry.keterangan).trim() : '',
    dibuat_pada: entry.dibuat_pada || new Date().toISOString()
  };
}

function normalizeProkerRow(row) {
  if (!row) return null;
  const bulanList = normalizeBulanList(row.bulan_pelaksanaan);
  const rawDaftar = Array.isArray(row.daftar_pelaksanaan) ? row.daftar_pelaksanaan : [];
  const daftarPelaksanaan = rawDaftar.map(normalizePelaksanaanEntry);

  return {
    ...row,
    bulan_pelaksanaan: bulanList,
    daftar_pelaksanaan: daftarPelaksanaan
  };
}

function recomputeSummaryFromPelaksanaan(daftarPelaksanaan, existingBulan = []) {
  const execMonths = daftarPelaksanaan.map((e) => e.bulan).filter(Boolean);
  const combinedMonths = normalizeBulanList([...existingBulan, ...execMonths]);
  const datedEntries = daftarPelaksanaan
    .filter((e) => Boolean(e.tanggal))
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  const latestDate = datedEntries.length > 0 ? datedEntries[0].tanggal : null;
  const status = daftarPelaksanaan.length > 0 || combinedMonths.length > 0 ? 'terlaksana' : 'belum_terlaksana';

  return {
    bulan_pelaksanaan: combinedMonths,
    tanggal_pelaksanaan: latestDate,
    status_pelaksanaan: status
  };
}

async function findAll({ tahun, pokja_id, status_pelaksanaan, q } = {}) {
  if (isPostgres()) {
    const conditions = [];
    const params = [];
    let idx = 1;

    if (tahun) {
      conditions.push(`pk.tahun = $${idx++}`);
      params.push(Number(tahun));
    }
    if (pokja_id) {
      conditions.push(`pk.pokja_id = $${idx++}`);
      params.push(Number(pokja_id));
    }
    if (status_pelaksanaan) {
      conditions.push(`pk.status_pelaksanaan = $${idx++}`);
      params.push(status_pelaksanaan);
    }
    if (q) {
      conditions.push(
        `(pk.kegiatan ILIKE $${idx} OR pk.sasaran ILIKE $${idx} OR pk.nama_bidang ILIKE $${idx} OR pk.keterangan ILIKE $${idx})`
      );
      params.push(`%${q}%`);
      idx++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const res = await pool.query(
      `SELECT pk.*, p.nama AS pokja_nama, p.singkatan AS pokja_singkatan, p.warna_heksadesimal AS pokja_warna
       FROM program_kerja pk
       JOIN pokja p ON pk.pokja_id = p.id
       ${whereClause}
       ORDER BY pk.tahun DESC, pk.pokja_id ASC, pk.kode_bidang ASC, pk.nomor_urut ASC, pk.id ASC`,
      params
    );
    return res.rows.map(normalizeProkerRow);
  }

  let list = [...store.program_kerja];
  if (tahun) list = list.filter((item) => Number(item.tahun) === Number(tahun));
  if (pokja_id) list = list.filter((item) => Number(item.pokja_id) === Number(pokja_id));
  if (status_pelaksanaan) list = list.filter((item) => item.status_pelaksanaan === status_pelaksanaan);
  if (q) {
    const s = q.toLowerCase();
    list = list.filter(
      (item) =>
        item.kegiatan.toLowerCase().includes(s) ||
        item.sasaran.toLowerCase().includes(s) ||
        item.nama_bidang.toLowerCase().includes(s) ||
        (item.keterangan && item.keterangan.toLowerCase().includes(s))
    );
  }

  list.sort((a, b) => {
    if (b.tahun !== a.tahun) return b.tahun - a.tahun;
    if (a.pokja_id !== b.pokja_id) return a.pokja_id - b.pokja_id;
    if (a.kode_bidang !== b.kode_bidang) return String(a.kode_bidang).localeCompare(String(b.kode_bidang));
    return Number(a.nomor_urut) - Number(b.nomor_urut) || a.id - b.id;
  });

  return list.map((item) => {
    const pok = store.pokja.find((p) => p.id === item.pokja_id);
    return normalizeProkerRow({
      ...item,
      pokja_nama: pok ? pok.nama : '',
      pokja_singkatan: pok ? pok.singkatan : '',
      pokja_warna: pok ? pok.warna_heksadesimal : '#2563EB'
    });
  });
}

async function getTahunList() {
  const currentYear = new Date().getFullYear();
  if (isPostgres()) {
    const res = await pool.query('SELECT DISTINCT tahun FROM program_kerja ORDER BY tahun DESC');
    const years = res.rows.map((r) => Number(r.tahun));
    if (!years.includes(currentYear)) years.unshift(currentYear);
    return [...new Set(years)].sort((a, b) => b - a);
  }
  const years = store.program_kerja.map((p) => Number(p.tahun));
  if (!years.includes(currentYear)) years.push(currentYear);
  return [...new Set(years)].sort((a, b) => b - a);
}

async function findById(id) {
  const numId = Number(id);
  if (isPostgres()) {
    const res = await pool.query('SELECT * FROM program_kerja WHERE id = $1', [numId]);
    return normalizeProkerRow(res.rows[0]);
  }
  const item = store.program_kerja.find((p) => p.id === numId);
  return normalizeProkerRow(item);
}

async function create(data) {
  const cleanDaftar = Array.isArray(data.daftar_pelaksanaan)
    ? data.daftar_pelaksanaan.map(normalizePelaksanaanEntry)
    : [];
  const cleanBulan = normalizeBulanList([
    ...(Array.isArray(data.bulan_pelaksanaan) ? data.bulan_pelaksanaan : []),
    ...cleanDaftar.map((d) => d.bulan).filter(Boolean)
  ]);
  const status =
    data.status_pelaksanaan === 'terlaksana' || cleanBulan.length > 0 || cleanDaftar.length > 0
      ? 'terlaksana'
      : 'belum_terlaksana';

  if (isPostgres()) {
    const res = await pool.query(
      `INSERT INTO program_kerja
        (tahun, pokja_id, kode_bidang, nama_bidang, nomor_urut, kegiatan, sasaran, sumber_dana, bulan_pelaksanaan, daftar_pelaksanaan, status_pelaksanaan, tanggal_pelaksanaan, keterangan, pengguna_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11, $12, $13, $14)
       RETURNING *`,
      [
        Number(data.tahun),
        Number(data.pokja_id),
        data.kode_bidang || 'I',
        data.nama_bidang,
        Number(data.nomor_urut) || 1,
        data.kegiatan,
        data.sasaran,
        data.sumber_dana || 'Swadaya',
        JSON.stringify(cleanBulan),
        JSON.stringify(cleanDaftar),
        status,
        data.tanggal_pelaksanaan || null,
        data.keterangan || null,
        data.pengguna_id || null
      ]
    );
    return normalizeProkerRow(res.rows[0]);
  }

  counters.program_kerja += 1;
  const item = {
    id: counters.program_kerja,
    tahun: Number(data.tahun),
    pokja_id: Number(data.pokja_id),
    kode_bidang: data.kode_bidang || 'I',
    nama_bidang: data.nama_bidang,
    nomor_urut: Number(data.nomor_urut) || 1,
    kegiatan: data.kegiatan,
    sasaran: data.sasaran,
    sumber_dana: data.sumber_dana || 'Swadaya',
    bulan_pelaksanaan: cleanBulan,
    daftar_pelaksanaan: cleanDaftar,
    status_pelaksanaan: status,
    tanggal_pelaksanaan: data.tanggal_pelaksanaan || null,
    keterangan: data.keterangan || '',
    pengguna_id: data.pengguna_id || null,
    dibuat_pada: new Date().toISOString(),
    diperbarui_pada: new Date().toISOString()
  };
  store.program_kerja.push(item);
  persistStore();
  return normalizeProkerRow(item);
}

async function update(id, data) {
  const numId = Number(id);
  const existing = await findById(numId);
  if (!existing) return null;

  const cleanBulan =
    data.bulan_pelaksanaan !== undefined ? normalizeBulanList(data.bulan_pelaksanaan) : existing.bulan_pelaksanaan;
  const cleanDaftar =
    data.daftar_pelaksanaan !== undefined
      ? (Array.isArray(data.daftar_pelaksanaan) ? data.daftar_pelaksanaan.map(normalizePelaksanaanEntry) : [])
      : existing.daftar_pelaksanaan;
  const nextStatus =
    data.status_pelaksanaan !== undefined
      ? data.status_pelaksanaan
      : cleanBulan.length > 0 || cleanDaftar.length > 0
        ? 'terlaksana'
        : existing.status_pelaksanaan;

  const nextFields = {
    tahun: data.tahun !== undefined ? Number(data.tahun) : existing.tahun,
    pokja_id: data.pokja_id !== undefined ? Number(data.pokja_id) : existing.pokja_id,
    kode_bidang: data.kode_bidang !== undefined ? data.kode_bidang : existing.kode_bidang,
    nama_bidang: data.nama_bidang !== undefined ? data.nama_bidang : existing.nama_bidang,
    nomor_urut: data.nomor_urut !== undefined ? Number(data.nomor_urut) : existing.nomor_urut,
    kegiatan: data.kegiatan !== undefined ? data.kegiatan : existing.kegiatan,
    sasaran: data.sasaran !== undefined ? data.sasaran : existing.sasaran,
    sumber_dana: data.sumber_dana !== undefined ? data.sumber_dana : existing.sumber_dana,
    bulan_pelaksanaan: cleanBulan,
    daftar_pelaksanaan: cleanDaftar,
    status_pelaksanaan: nextStatus,
    tanggal_pelaksanaan:
      data.tanggal_pelaksanaan !== undefined ? data.tanggal_pelaksanaan || null : existing.tanggal_pelaksanaan,
    keterangan: data.keterangan !== undefined ? data.keterangan : existing.keterangan
  };

  if (isPostgres()) {
    const res = await pool.query(
      `UPDATE program_kerja SET
        tahun = $1, pokja_id = $2, kode_bidang = $3, nama_bidang = $4, nomor_urut = $5,
        kegiatan = $6, sasaran = $7, sumber_dana = $8, bulan_pelaksanaan = $9::jsonb,
        daftar_pelaksanaan = $10::jsonb, status_pelaksanaan = $11, tanggal_pelaksanaan = $12,
        keterangan = $13, diperbarui_pada = CURRENT_TIMESTAMP
       WHERE id = $14
       RETURNING *`,
      [
        nextFields.tahun,
        nextFields.pokja_id,
        nextFields.kode_bidang,
        nextFields.nama_bidang,
        nextFields.nomor_urut,
        nextFields.kegiatan,
        nextFields.sasaran,
        nextFields.sumber_dana,
        JSON.stringify(nextFields.bulan_pelaksanaan),
        JSON.stringify(nextFields.daftar_pelaksanaan),
        nextFields.status_pelaksanaan,
        nextFields.tanggal_pelaksanaan,
        nextFields.keterangan,
        numId
      ]
    );
    return normalizeProkerRow(res.rows[0]);
  }

  const item = store.program_kerja.find((p) => p.id === numId);
  Object.assign(item, nextFields, { diperbarui_pada: new Date().toISOString() });
  persistStore();
  return normalizeProkerRow(item);
}

async function addPelaksanaan(prokerId, entryData) {
  const existing = await findById(prokerId);
  if (!existing) return null;

  const list = [...existing.daftar_pelaksanaan];
  // Migrasi otomatis catatan pelaksanaan tunggal lama jika daftar_pelaksanaan masih kosong
  if (list.length === 0 && (existing.tanggal_pelaksanaan || existing.keterangan)) {
    const legacyMonth =
      deriveMonthFromDate(existing.tanggal_pelaksanaan) ||
      (existing.bulan_pelaksanaan.length > 0 ? existing.bulan_pelaksanaan[0] : null);
    list.push(
      normalizePelaksanaanEntry({
        id: `legacy-${existing.id}-1`,
        tanggal: existing.tanggal_pelaksanaan,
        bulan: legacyMonth,
        uraian: existing.kegiatan,
        keterangan: existing.keterangan || ''
      })
    );
  }

  const newEntry = normalizePelaksanaanEntry(entryData);
  list.push(newEntry);

  const summary = recomputeSummaryFromPelaksanaan(list, existing.bulan_pelaksanaan);
  const updated = await update(prokerId, {
    daftar_pelaksanaan: list,
    bulan_pelaksanaan: summary.bulan_pelaksanaan,
    tanggal_pelaksanaan: summary.tanggal_pelaksanaan || existing.tanggal_pelaksanaan,
    status_pelaksanaan: summary.status_pelaksanaan,
    keterangan:
      newEntry.keterangan ||
      existing.keterangan ||
      `Terlaksana ${list.length} kali kegiatan`
  });

  return { proker: updated, pelaksanaan: newEntry };
}

async function updatePelaksanaan(prokerId, execId, entryData) {
  const existing = await findById(prokerId);
  if (!existing) return null;

  const list = [...existing.daftar_pelaksanaan];
  const idx = list.findIndex((e) => String(e.id) === String(execId));
  if (idx === -1) return { notFoundExec: true };

  const current = list[idx];
  const merged = normalizePelaksanaanEntry({
    ...current,
    ...entryData,
    id: current.id
  });
  list[idx] = merged;

  const summary = recomputeSummaryFromPelaksanaan(list, []);
  const updated = await update(prokerId, {
    daftar_pelaksanaan: list,
    bulan_pelaksanaan: summary.bulan_pelaksanaan,
    tanggal_pelaksanaan: summary.tanggal_pelaksanaan,
    status_pelaksanaan: summary.status_pelaksanaan
  });

  return { proker: updated, pelaksanaan: merged };
}

async function deletePelaksanaan(prokerId, execId) {
  const existing = await findById(prokerId);
  if (!existing) return null;

  const list = [...existing.daftar_pelaksanaan];
  const idx = list.findIndex((e) => String(e.id) === String(execId));
  if (idx === -1) return { notFoundExec: true };

  list.splice(idx, 1);
  const summary = recomputeSummaryFromPelaksanaan(list, []);
  const updated = await update(prokerId, {
    daftar_pelaksanaan: list,
    bulan_pelaksanaan: summary.bulan_pelaksanaan,
    tanggal_pelaksanaan: summary.tanggal_pelaksanaan,
    status_pelaksanaan: summary.status_pelaksanaan
  });

  return { proker: updated };
}

async function remove(id) {
  const numId = Number(id);
  if (isPostgres()) {
    await pool.query('DELETE FROM program_kerja WHERE id = $1', [numId]);
    return true;
  }
  const idx = store.program_kerja.findIndex((p) => p.id === numId);
  if (idx !== -1) {
    store.program_kerja.splice(idx, 1);
    persistStore();
    return true;
  }
  return false;
}

module.exports = {
  findAll,
  getTahunList,
  findById,
  create,
  update,
  addPelaksanaan,
  updatePelaksanaan,
  deletePelaksanaan,
  remove
};
