const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const { verifikasiToken, cekPeran } = require('../middleware/auth');

router.post('/', verifikasiToken, cekPeran(['admin', 'pengurus_pokja']), uploadController.uploadFoto);

module.exports = router;
