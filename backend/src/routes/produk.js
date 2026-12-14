const express = require('express');
const router = express.Router();
const produkController = require('../controllers/produkController');
const { verifikasiToken, cekPeran } = require('../middleware/auth');

router.use(verifikasiToken, cekPeran(['admin', 'pengurus_pokja']));

router.get('/', produkController.list);
router.post('/', produkController.create);
router.patch('/:id', produkController.update);
router.delete('/:id', produkController.remove);

module.exports = router;
