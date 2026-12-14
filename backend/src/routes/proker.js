const express = require('express');
const router = express.Router();
const prokerController = require('../controllers/prokerController');
const { verifikasiToken, cekPeran } = require('../middleware/auth');

// Seluruh fitur Program Kerja & Buku Pelaksanaan bersifat privat khusus Ibu PKK (Pengurus Pokja & Admin)
router.use(verifikasiToken, cekPeran(['admin', 'pengurus_pokja']));

router.get('/', prokerController.list);
router.post('/', prokerController.create);
router.patch('/:id', prokerController.update);
router.delete('/:id', prokerController.remove);

// Sub-resource: multi-kegiatan pelaksanaan per Program Kerja
router.post('/:id/pelaksanaan', prokerController.addPelaksanaan);
router.patch('/:id/pelaksanaan/:execId', prokerController.updatePelaksanaan);
router.delete('/:id/pelaksanaan/:execId', prokerController.deletePelaksanaan);

module.exports = router;
