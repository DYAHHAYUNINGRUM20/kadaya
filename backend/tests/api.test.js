process.env.NODE_ENV = 'test';
process.env.FORCE_IN_MEMORY = 'true';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { app } = require('../src/index');
const baseStore = require('../src/repositories/baseStore');
const cacheService = require('../src/services/cacheService');

let server;
let baseUrl;

async function apiFetch(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, headers: res.headers, data };
}

test.before(async () => {
  baseStore.resetMemoryStoreForTest();
  cacheService.clear();
  await baseStore.initDb();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api and /api/docs return API info and documentation', async () => {
  const infoRes = await apiFetch('/api');
  assert.equal(infoRes.status, 200);
  assert.equal(infoRes.data.arsitektur, 'Controller-Service-Repository');
  assert.equal(infoRes.headers.get('x-content-type-options'), 'nosniff');

  const docsRes = await apiFetch('/api/docs');
  assert.equal(docsRes.status, 200);
  assert.ok(Array.isArray(docsRes.data.endpoints.proker_privat));
});

test('Proker is NOT exposed publicly (/api/publik/proker returns 404, /api/proker requires auth)', async () => {
  const pubProker = await apiFetch('/api/publik/proker');
  assert.equal(pubProker.status, 404);

  const privProker = await apiFetch('/api/proker');
  assert.equal(privProker.status, 401);
});

test('Public endpoints work and sanitize XSS input on contact form', async () => {
  const beranda = await apiFetch('/api/publik/beranda');
  assert.equal(beranda.status, 200);
  assert.ok(Array.isArray(beranda.data.data.kegiatan_terbaru));

  const msgRes = await apiFetch('/api/publik/pesan', {
    method: 'POST',
    body: JSON.stringify({
      nama_pengirim: '<b>Ibu Ani</b><script>alert(1)</script>',
      kontak_pengirim: '081234567890',
      jenis: 'pertanyaan',
      pesan: 'Halo <img src=x onerror=alert(1)> tanya info UP2K'
    })
  });
  assert.equal(msgRes.status, 201);
  const saved = baseStore.store.pesan_kontak.find((p) => p.id === msgRes.data.id);
  assert.equal(saved.nama_pengirim, 'Ibu Ani');
  assert.equal(saved.pesan, 'Halo  tanya info UP2K');
});

test('Ibu PKK can create multiple prokers and multiple pelaksanaan records in saved year 2027', async () => {
  const loginRes = await apiFetch('/api/auth/masuk', {
    method: 'POST',
    body: JSON.stringify({ email: 'pokja1@kadaya.local', kata_sandi: 'Pokja#2026' })
  });
  assert.equal(loginRes.status, 200);
  const token = loginRes.data.token;
  const authHeader = { Authorization: `Bearer ${token}` };

  // 1. Buat proker pertama tahun 2027
  const create1 = await apiFetch('/api/proker', {
    method: 'POST',
    headers: authHeader,
    body: JSON.stringify({
      tahun: 2027,
      kode_bidang: 'I',
      nama_bidang: 'Penghayatan dan Pengamalan Pancasila',
      nomor_urut: 1,
      kegiatan: 'Penyuluhan PAAR RW 1-4',
      sasaran: 'Kader & Orang Tua',
      sumber_dana: 'Swadaya'
    })
  });
  assert.equal(create1.status, 201);
  const proker1Id = create1.data.data.id;

  // 2. Buat proker kedua di tahun 2027 yang sudah tersimpan
  const create2 = await apiFetch('/api/proker', {
    method: 'POST',
    headers: authHeader,
    body: JSON.stringify({
      tahun: 2027,
      kode_bidang: 'I',
      nama_bidang: 'Penghayatan dan Pengamalan Pancasila',
      nomor_urut: 2,
      kegiatan: 'Sosialisasi Anti Narkoba (KRISAN)',
      sasaran: 'Remaja RW 1-8',
      sumber_dana: 'Swadaya'
    })
  });
  assert.equal(create2.status, 201);

  // 3. Tambahkan beberapa kegiatan pelaksanaan pada proker1 di tahun 2027
  const exec1 = await apiFetch(`/api/proker/${proker1Id}/pelaksanaan`, {
    method: 'POST',
    headers: authHeader,
    body: JSON.stringify({
      tanggal: '2027-02-14',
      uraian: 'Penyuluhan PAAR Batch 1 (RW 01 & 02)',
      lokasi: 'Balai RW 01',
      jumlah_peserta: 35,
      keterangan: 'Berjalan lancar'
    })
  });
  assert.equal(exec1.status, 201);
  assert.equal(exec1.data.data.daftar_pelaksanaan.length, 1);
  assert.deepEqual(exec1.data.data.bulan_pelaksanaan, [2]);

  const exec2 = await apiFetch(`/api/proker/${proker1Id}/pelaksanaan`, {
    method: 'POST',
    headers: authHeader,
    body: JSON.stringify({
      tanggal: '2027-07-20',
      uraian: 'Penyuluhan PAAR Batch 2 (RW 03 & 04)',
      lokasi: 'Balai RW 03',
      jumlah_peserta: 42,
      keterangan: 'Antusiasme tinggi'
    })
  });
  assert.equal(exec2.status, 201);
  assert.equal(exec2.data.data.daftar_pelaksanaan.length, 2);
  assert.deepEqual(exec2.data.data.bulan_pelaksanaan, [2, 7]);
  assert.equal(exec2.data.data.status_pelaksanaan, 'terlaksana');

  const exec2Id = exec2.data.pelaksanaan.id;

  // 4. Edit pelaksanaan kedua
  const editExec = await apiFetch(`/api/proker/${proker1Id}/pelaksanaan/${exec2Id}`, {
    method: 'PATCH',
    headers: authHeader,
    body: JSON.stringify({
      tanggal: '2027-08-10',
      uraian: 'Penyuluhan PAAR Batch 2 (RW 03 & 04 - Diperbarui)'
    })
  });
  assert.equal(editExec.status, 200);
  assert.deepEqual(editExec.data.data.bulan_pelaksanaan, [2, 8]);

  // 5. Verifikasi GET /api/proker?tahun=2027 menampilkan kedua proker dan 2027 ada di tahun_tersedia
  const list2027 = await apiFetch('/api/proker?tahun=2027', { headers: authHeader });
  assert.equal(list2027.status, 200);
  assert.equal(list2027.data.data.length, 2);
  assert.ok(list2027.data.tahun_tersedia.includes(2027));

  // 6. Hapus salah satu pelaksanaan dan pastikan pelaksanaan pertama tetap ada
  const delExec = await apiFetch(`/api/proker/${proker1Id}/pelaksanaan/${exec2Id}`, {
    method: 'DELETE',
    headers: authHeader
  });
  assert.equal(delExec.status, 200);
  assert.equal(delExec.data.data.daftar_pelaksanaan.length, 1);
  assert.deepEqual(delExec.data.data.bulan_pelaksanaan, [2]);

  // 7. RBAC: Pokja I tidak boleh mengubah proker milik Pokja II (id: 7)
  const forbiddenEdit = await apiFetch('/api/proker/7', {
    method: 'PATCH',
    headers: authHeader,
    body: JSON.stringify({ kegiatan: 'Coba ubah pokja lain' })
  });
  assert.equal(forbiddenEdit.status, 403);
});

test('Integrated BI datasets (Master RW, Kegiatan, Produk UP2K, Survei Warga) are served accurately', async () => {
  const statRes = await apiFetch('/api/publik/statistik');
  assert.equal(statRes.status, 200);
  const bi = statRes.data.data.analitik_bi;
  assert.ok(bi);
  assert.equal(statRes.data.data.ringkasan.total_kegiatan, 40);
  assert.equal(statRes.data.data.ringkasan.total_produk, 28);
  assert.equal(bi.demografi_rw.ringkasan.total_rw, 8);
  assert.equal(bi.demografi_rw.ringkasan.total_rt, 92);
  assert.equal(bi.demografi_rw.ringkasan.total_penduduk, 39473);
  assert.equal(bi.kegiatan_bi.total_tercatat_dataset, 40);
  assert.equal(bi.kegiatan_bi.total_semua_terbit, 40);
  assert.equal(bi.umkm_up2k.total_produk_up2k, 28);
  assert.equal(bi.survei_warga.total_responden, 80);

  const analitikRes = await apiFetch('/api/publik/analitik');
  assert.equal(analitikRes.status, 200);
  assert.equal(analitikRes.data.data.demografi_rw.per_rw.length, 8);

  const prodRw3 = await apiFetch('/api/publik/produk?rw=RW-03');
  assert.equal(prodRw3.status, 200);
  assert.ok(prodRw3.data.data.length >= 4);
  assert.ok(prodRw3.data.data.every((p) => p.id_rw === 'RW-03'));

  const kegRw1 = await apiFetch('/api/publik/kegiatan?rw=RW-01');
  assert.equal(kegRw1.status, 200);
  assert.ok(kegRw1.data.meta.total >= 4);

  // Verifikasi privasi publik (tanpa alamat pribadi pengurus/pemilik produk)
  const pengurusRes = await apiFetch('/api/publik/profil-pengurus');
  assert.equal(pengurusRes.status, 200);
  assert.ok(pengurusRes.data.data.length >= 9);
  assert.ok(pengurusRes.data.data.every((p) => p.alamat === undefined));

  assert.ok(prodRw3.data.data.every((p) => p.alamat_pemilik === undefined));

  // Verifikasi semua kegiatan punya foto_sampul & tautan_sosmed, serta pengumuman aktif lebih dari 1
  const kegAll = await apiFetch('/api/publik/kegiatan');
  assert.equal(kegAll.status, 200);
  assert.ok(kegAll.data.data.every((k) => Boolean(k.foto_sampul) && Boolean(k.tautan_sosmed)));

  const pengumumanRes = await apiFetch('/api/publik/pengumuman');
  assert.equal(pengumumanRes.status, 200);
  assert.ok(pengumumanRes.data.data.length >= 6);
});

test('Public kegiatan pagination returns distinct pages and realistic photo paths', async () => {
  const page1 = await apiFetch('/api/publik/kegiatan?halaman=1');
  const page2 = await apiFetch('/api/publik/kegiatan?halaman=2');

  assert.equal(page1.status, 200);
  assert.equal(page2.status, 200);
  assert.equal(page1.data.meta.halaman, 1);
  assert.equal(page2.data.meta.halaman, 2);
  assert.equal(page1.data.meta.total_halaman, 5);
  assert.equal(page1.data.data.length, 9);
  assert.equal(page2.data.data.length, 9);

  const ids1 = new Set(page1.data.data.map((k) => k.id));
  assert.ok(page2.data.data.every((k) => !ids1.has(k.id)));
  assert.ok(page1.data.data.every((k) => k.foto_sampul && !k.foto_sampul.endsWith('.svg')));
  assert.ok(page2.data.data.every((k) => k.foto_sampul && !k.foto_sampul.endsWith('.svg')));
});
