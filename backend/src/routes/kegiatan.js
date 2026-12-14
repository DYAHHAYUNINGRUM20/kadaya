const express = require('express');
const router = express.Router();
const kegiatanController = require('../controllers/kegiatanController');
const { verifikasiToken, cekPeran } = require('../middleware/auth');

router.use(verifikasiToken, cekPeran(['admin', 'pengurus_pokja']));

router.get('/', kegiatanController.list);
router.get('/:id', kegiatanController.detail);
router.post('/', kegiatanController.create);
router.patch('/:id', kegiatanController.update);
router.delete('/:id', kegiatanController.remove);

module.exports = router;
