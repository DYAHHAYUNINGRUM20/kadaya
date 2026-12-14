const express = require('express');
const router = express.Router();
const publikController = require('../controllers/publikController');
const { publicMessageLimiter } = require('../middleware/security');

// Catatan: Program Kerja (/proker) sengaja TIDAK dipublikasikan di rute publik.
// Hanya pengurus PKK terautentikasi yang dapat mengakses /api/proker.
router.get('/beranda', publikController.beranda);
router.get('/kegiatan', publikController.listKegiatan);
router.get('/kegiatan/:id', publikController.detailKegiatan);
router.get('/profil-pengurus', publikController.profilPengurus);
router.get('/produk', publikController.listProduk);
router.get('/jadwal', publikController.listJadwal);
router.get('/pengumuman', publikController.listPengumuman);
router.get('/statistik', publikController.statistik);
router.get('/analitik', publikController.analitik);
router.post('/pesan', publicMessageLimiter, publikController.kirimPesan);

module.exports = router;
