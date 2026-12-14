const express = require('express');
const router = express.Router();
const jadwalController = require('../controllers/jadwalController');
const { verifikasiToken, cekPeran } = require('../middleware/auth');

router.use(verifikasiToken, cekPeran(['admin', 'pengurus_pokja']));

router.get('/', jadwalController.list);
router.post('/', jadwalController.create);
router.patch('/:id', jadwalController.update);
router.delete('/:id', jadwalController.remove);

module.exports = router;
