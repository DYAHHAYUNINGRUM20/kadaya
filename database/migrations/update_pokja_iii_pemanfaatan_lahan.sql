-- Jalankan sekali pada database KADAYA yang sudah ada.
-- Mengubah hanya kegiatan KEG-028 (ID 28) dan foto galerinya.
BEGIN;
UPDATE kegiatan
SET judul = 'Pemanfaatan Lahan Pekarangan (Hatinya PKK) Bersama Ketua PKK',
    tanggal = '2026-05-25',
    pokja_id = 3,
    pengguna_id = 4,
    ringkasan = 'Kegiatan bersama Ketua TP PKK Kelurahan Kapasmadya Baru dalam mengoptimalkan lahan pekarangan melalui penanaman tanaman pangan, Tanaman Obat Keluarga (TOGA), dan tanaman hias untuk mendukung ketahanan pangan serta menciptakan lingkungan yang asri dan produktif.',
    lokasi = 'Kelurahan Kapasmadya Baru',
    jumlah_peserta = 0,
    tautan_sosmed = 'https://www.instagram.com/p/DYySG3NDyXb/',
    foto_sampul = '/images/pokja-iii-pemanfaatan-lahan-pekarangan.jpg',
    diperbarui_pada = NOW()
WHERE kode_kegiatan = 'KEG-028' OR id = 28;
DELETE FROM kegiatan_foto WHERE kegiatan_id IN (SELECT id FROM kegiatan WHERE kode_kegiatan = 'KEG-028' OR id = 28);
INSERT INTO kegiatan_foto (id, kegiatan_id, url, keterangan, adalah_sampul, urutan)
SELECT 1, id, '/images/pokja-iii-pemanfaatan-lahan-pekarangan.jpg', 'Dokumentasi kegiatan Pemanfaatan Lahan Pekarangan (Hatinya PKK) Bersama Ketua PKK, 25 Mei 2026', true, 1
FROM kegiatan WHERE kode_kegiatan = 'KEG-028' OR id = 28
ON CONFLICT (id) DO UPDATE SET kegiatan_id = EXCLUDED.kegiatan_id, url = EXCLUDED.url, keterangan = EXCLUDED.keterangan, adalah_sampul = EXCLUDED.adalah_sampul, urutan = EXCLUDED.urutan;
COMMIT;
