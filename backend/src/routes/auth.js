const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifikasiToken } = require('../middleware/auth');
const { authLimiter } = require('../middleware/security');

router.post('/masuk', authLimiter, authController.masuk);
router.get('/saya', verifikasiToken, authController.saya);
router.post('/keluar', authController.keluar);
router.patch('/sandi', verifikasiToken, authController.ubahSandi);

module.exports = router;
