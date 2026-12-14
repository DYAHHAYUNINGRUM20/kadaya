const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifikasiToken, cekPeran } = require('../middleware/auth');

router.use(verifikasiToken, cekPeran('admin'));

router.get('/statistik', adminController.statistik);

router.get('/pengguna', adminController.listPengguna);
router.post('/pengguna', adminController.createPengguna);
router.post('/pengguna/:id/reset-sandi', adminController.resetSandiPengguna);
router.patch('/pengguna/:id', adminController.updatePengguna);

router.get('/pesan', adminController.listPesan);
router.patch('/pesan/:id', adminController.updatePesan);

router.patch('/kegiatan/:id/status', adminController.moderasiKegiatan);

router.get('/pengumuman', adminController.listPengumuman);
router.post('/pengumuman', adminController.createPengumuman);
router.patch('/pengumuman/:id', adminController.updatePengumuman);
router.delete('/pengumuman/:id', adminController.deletePengumuman);

router.get('/pengurus', adminController.listPengurus);
router.post('/pengurus', adminController.createPengurus);
router.patch('/pengurus/:id', adminController.updatePengurus);
router.delete('/pengurus/:id', adminController.deletePengurus);

router.get('/log', adminController.listLog);

module.exports = router;
