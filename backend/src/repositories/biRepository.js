const { pool, isPostgres, store } = require('./baseStore');

/**
 * Mengambil seluruh baris mentah untuk agregasi Business Intelligence
 * secara seragam dari PostgreSQL maupun Smart In-Memory Store.
 */
async function getRawBiTables() {
  if (isPostgres()) {
    const [rwRes, surveiRes, kegRes, prodRes] = await Promise.all([
      pool.query('SELECT * FROM master_rw ORDER BY id_rw ASC'),
      pool.query('SELECT * FROM survei_warga ORDER BY id_responden ASC'),
      pool.query("SELECT id, judul, tanggal, pokja_id, kode_kegiatan, id_rw, sumber_data, sumber_dana, cakupan_wilayah, jumlah_peserta FROM kegiatan WHERE status = 'terbit'"),
      pool.query('SELECT id, nama, pokja_id, harga, kode_produk, kategori_produk, id_rw, nama_kelompok_up2k, estimasi_terjual_per_bulan, status_legalitas, kanal_pemasaran, estimasi_omzet_bulanan_rp, status_sertifikasi_halal, status_nib FROM produk WHERE tersedia = true')
    ]);
    return {
      masterRw: rwRes.rows,
      surveiWarga: surveiRes.rows,
      kegiatan: kegRes.rows,
      produk: prodRes.rows
    };
  }

  return {
    masterRw: [...(store.master_rw || [])].sort((a, b) => a.id_rw.localeCompare(b.id_rw)),
    surveiWarga: [...(store.survei_warga || [])],
    kegiatan: (store.kegiatan || []).filter((k) => k.status === 'terbit'),
    produk: (store.produk || []).filter((p) => p.tersedia === true)
  };
}

function countBy(items, keyFn) {
  const map = new Map();
  items.forEach((item) => {
    const key = keyFn(item);
    if (!key) return;
    map.set(key, (map.get(key) || 0) + 1);
  });
  return Array.from(map.entries())
    .map(([label, jumlah]) => ({ label, jumlah }))
    .sort((a, b) => b.jumlah - a.jumlah);
}

/**
 * Menghitung ringkasan Business Intelligence terpadu dari 4 dataset:
 * Master RW, Kegiatan PKK, Produk UP2K, dan Survei Warga.
 */
async function getAnalitikBi() {
  const { masterRw, surveiWarga, kegiatan, produk } = await getRawBiTables();

  // 1. Produk UMKM / UP2K
  const produkUp2k = produk.filter((p) => p.kode_produk || Number(p.estimasi_omzet_bulanan_rp) > 0);
  const totalUnitTerjual = produkUp2k.reduce((acc, p) => acc + (Number(p.estimasi_terjual_per_bulan) || 0), 0);
  const totalOmzetBulanan = produkUp2k.reduce((acc, p) => acc + (Number(p.estimasi_omzet_bulanan_rp) || 0), 0);

  const sudahHalal = produkUp2k.filter((p) => p.status_sertifikasi_halal === 'Sudah Halal').length;
  const sudahNib = produkUp2k.filter((p) => p.status_nib === 'Sudah NIB').length;
  const sudahPirt = produkUp2k.filter((p) => (p.status_legalitas || '').toUpperCase().includes('PIRT')).length;
  const belumBerizin = produkUp2k.filter((p) => (p.status_legalitas || '').toLowerCase() === 'belum ada').length;

  const kategoriMap = new Map();
  const produkRwMap = new Map();
  const kanalMap = new Map();

  produkUp2k.forEach((p) => {
    const kat = p.kategori_produk || 'Lainnya';
    const curKat = kategoriMap.get(kat) || { kategori: kat, jumlah_produk: 0, total_terjual: 0, total_omzet: 0 };
    curKat.jumlah_produk += 1;
    curKat.total_terjual += Number(p.estimasi_terjual_per_bulan) || 0;
    curKat.total_omzet += Number(p.estimasi_omzet_bulanan_rp) || 0;
    kategoriMap.set(kat, curKat);

    const rw = p.id_rw || 'Lainnya';
    const curRw = produkRwMap.get(rw) || { id_rw: rw, jumlah_produk: 0, total_terjual: 0, total_omzet: 0 };
    curRw.jumlah_produk += 1;
    curRw.total_terjual += Number(p.estimasi_terjual_per_bulan) || 0;
    curRw.total_omzet += Number(p.estimasi_omzet_bulanan_rp) || 0;
    produkRwMap.set(rw, curRw);

    (p.kanal_pemasaran || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((kanal) => {
        kanalMap.set(kanal, (kanalMap.get(kanal) || 0) + 1);
      });
  });

  // 2. Kegiatan BI
  const kegiatanDataset = kegiatan.filter((k) => k.kode_kegiatan);
  const kegSource = kegiatanDataset.length > 0 ? kegiatanDataset : kegiatan;
  const perTahun = countBy(kegSource, (k) => (k.tanggal ? String(k.tanggal).slice(0, 4) : null))
    .sort((a, b) => a.label.localeCompare(b.label));

  // 3. Survei Warga
  const totalResponden = surveiWarga.length;
  const totalSkor = surveiWarga.reduce((acc, s) => acc + (Number(s.skor_kepuasan_manfaat) || 0), 0);
  const rataRataKepuasan = totalResponden > 0 ? Number((totalSkor / totalResponden).toFixed(2)) : 0;
  const pernahIkutYa = surveiWarga.filter((s) => s.pernah_mengikuti_kegiatan === 'Ya').length;
  const kurangInfoCount = surveiWarga.filter((s) => (s.akses_info_kegiatan_pkk || '').toLowerCase().includes('jarang')).length;

  const distribusiSkor = [5, 4, 3, 2, 1].map((skor) => ({
    skor,
    jumlah: surveiWarga.filter((s) => Number(s.skor_kepuasan_manfaat) === skor).length
  }));

  // 4. Gabungan Demografi & Metrik per RW
  const perRwMerged = masterRw.map((rw) => {
    const prodRw = produkRwMap.get(rw.id_rw) || { jumlah_produk: 0, total_terjual: 0, total_omzet: 0 };
    const survRw = surveiWarga.filter((s) => s.id_rw === rw.id_rw);
    const avgKepuasanRw = survRw.length > 0
      ? Number((survRw.reduce((a, s) => a + (Number(s.skor_kepuasan_manfaat) || 0), 0) / survRw.length).toFixed(2))
      : 0;
    const kegSpesifikRw = kegSource.filter((k) => k.id_rw === rw.id_rw).length;

    return {
      id_rw: rw.id_rw,
      nama_rw: rw.nama_rw,
      kelurahan: rw.kelurahan,
      kecamatan: rw.kecamatan,
      jumlah_rt: Number(rw.jumlah_rt),
      jumlah_kk: Number(rw.jumlah_kk),
      jumlah_penduduk: Number(rw.jumlah_penduduk),
      penduduk_laki_laki: Number(rw.penduduk_laki_laki),
      penduduk_perempuan: Number(rw.penduduk_perempuan),
      jumlah_kader_pkk: Number(rw.jumlah_kader_pkk),
      jumlah_posyandu: Number(rw.jumlah_posyandu),
      jumlah_paud_ppt: Number(rw.jumlah_paud_ppt),
      latitude: Number(rw.latitude),
      longitude: Number(rw.longitude),
      sumber_dan_metodologi: rw.sumber_dan_metodologi,
      jumlah_kegiatan_spesifik: kegSpesifikRw,
      jumlah_produk_up2k: prodRw.jumlah_produk,
      total_omzet_up2k: prodRw.total_omzet,
      jumlah_responden_survei: survRw.length,
      rata_rata_kepuasan: avgKepuasanRw
    };
  });

  const sumField = (arr, field) => arr.reduce((acc, r) => acc + (Number(r[field]) || 0), 0);

  return {
    demografi_rw: {
      ringkasan: {
        total_rw: perRwMerged.length,
        total_rt: sumField(perRwMerged, 'jumlah_rt'),
        total_kk: sumField(perRwMerged, 'jumlah_kk'),
        total_penduduk: sumField(perRwMerged, 'jumlah_penduduk'),
        penduduk_laki_laki: sumField(perRwMerged, 'penduduk_laki_laki'),
        penduduk_perempuan: sumField(perRwMerged, 'penduduk_perempuan'),
        total_kader_pkk: sumField(perRwMerged, 'jumlah_kader_pkk'),
        total_posyandu: sumField(perRwMerged, 'jumlah_posyandu'),
        total_paud_ppt: sumField(perRwMerged, 'jumlah_paud_ppt')
      },
      per_rw: perRwMerged
    },
    kegiatan_bi: {
      total_tercatat_dataset: kegSource.length,
      total_semua_terbit: kegiatan.length,
      per_tahun: perTahun,
      per_sumber_dana: countBy(kegSource, (k) => k.sumber_dana || 'Swadaya'),
      per_cakupan: countBy(kegSource, (k) => k.cakupan_wilayah || 'Tingkat Kelurahan'),
      per_sumber_data: countBy(kegSource, (k) => k.sumber_data || 'Dokumentasi Web'),
      per_rw: countBy(kegSource, (k) => k.id_rw || 'ALL-RW')
    },
    umkm_up2k: {
      total_produk_up2k: produkUp2k.length,
      total_unit_terjual_bulan: totalUnitTerjual,
      total_estimasi_omzet_bulan: totalOmzetBulanan,
      rata_rata_omzet_per_produk: produkUp2k.length > 0 ? Math.round(totalOmzetBulanan / produkUp2k.length) : 0,
      legalitas: {
        sudah_halal: sudahHalal,
        belum_halal: produkUp2k.length - sudahHalal,
        sudah_nib: sudahNib,
        belum_nib: produkUp2k.length - sudahNib,
        sudah_pirt: sudahPirt,
        belum_berizin: belumBerizin
      },
      per_kategori: Array.from(kategoriMap.values()).sort((a, b) => b.total_omzet - a.total_omzet),
      per_rw: Array.from(produkRwMap.values()).sort((a, b) => a.id_rw.localeCompare(b.id_rw)),
      kanal_pemasaran: Array.from(kanalMap.entries())
        .map(([kanal, jumlah_produk]) => ({ kanal, jumlah_produk }))
        .sort((a, b) => b.jumlah_produk - a.jumlah_produk),
      top_produk_omzet: [...produkUp2k]
        .sort((a, b) => (Number(b.estimasi_omzet_bulanan_rp) || 0) - (Number(a.estimasi_omzet_bulanan_rp) || 0))
        .slice(0, 5)
        .map((p) => ({
          id: p.id,
          kode_produk: p.kode_produk,
          nama: p.nama,
          id_rw: p.id_rw,
          nama_kelompok_up2k: p.nama_kelompok_up2k,
          harga: Number(p.harga),
          estimasi_terjual_per_bulan: Number(p.estimasi_terjual_per_bulan),
          estimasi_omzet_bulanan_rp: Number(p.estimasi_omzet_bulanan_rp),
          status_legalitas: p.status_legalitas
        }))
    },
    survei_warga: {
      total_responden: totalResponden,
      rata_rata_kepuasan: rataRataKepuasan,
      pernah_ikut_ya: pernahIkutYa,
      pernah_ikut_tidak: totalResponden - pernahIkutYa,
      pernah_ikut_persen: totalResponden > 0 ? Math.round((pernahIkutYa / totalResponden) * 100) : 0,
      kurang_info_jumlah: kurangInfoCount,
      kurang_info_persen: totalResponden > 0 ? Math.round((kurangInfoCount / totalResponden) * 100) : 0,
      distribusi_skor: distribusiSkor,
      akses_informasi: countBy(surveiWarga, (s) => s.akses_info_kegiatan_pkk),
      status_responden: countBy(surveiWarga, (s) => s.status_responden),
      kelompok_usia: countBy(surveiWarga, (s) => s.kelompok_usia),
      program_prioritas: countBy(surveiWarga, (s) => s.program_prioritas_diharapkan),
      kendala_up2k: countBy(surveiWarga, (s) => s.kendala_ekonomi_up2k)
    }
  };
}

module.exports = {
  getAnalitikBi
};
