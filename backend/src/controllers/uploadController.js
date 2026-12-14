const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(__dirname, '../../uploads');

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

if (!isCloudinaryConfigured() && !fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext) ? ext : '.jpg';
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `kadaya-${uniqueSuffix}${safeExt}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Format berkas tidak didukung. Gunakan foto JPG, PNG, WEBP, atau GIF.'));
  }
};

const uploadDisk = multer({ storage: diskStorage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });
const uploadMemory = multer({ storage: multer.memoryStorage(), fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

async function uploadToCloudinary(file) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const folder = process.env.CLOUDINARY_FOLDER || 'kadaya';
  const timestamp = Math.floor(Date.now() / 1000);

  const signaturePayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(signaturePayload).digest('hex');

  const formData = new FormData();
  const blob = new Blob([file.buffer], { type: file.mimetype || 'image/jpeg' });
  formData.append('file', blob, file.originalname || 'upload.jpg');
  formData.append('api_key', apiKey);
  formData.append('timestamp', String(timestamp));
  formData.append('folder', folder);
  formData.append('signature', signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: formData
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || 'Gagal mengunggah foto ke Cloudinary.');
  }
  return data;
}

function uploadFoto(req, res) {
  const useCloud = isCloudinaryConfigured();
  const handler = (useCloud ? uploadMemory : uploadDisk).single('foto');

  handler(req, res, async (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          kode: 'FILE_TERLALU_BESAR',
          pesan: 'Ukuran foto maksimal 5 MB. Silakan pilih foto yang lebih kecil.'
        });
      }
      return res.status(400).json({
        kode: 'UPLOAD_GAGAL',
        pesan: err.message || 'Gagal mengunggah foto.'
      });
    }

    if (!req.file) {
      return res.status(422).json({
        kode: 'BERKAS_KOSONG',
        pesan: 'Pilih berkas foto dari komputer atau perangkat Anda terlebih dahulu.'
      });
    }

    if (useCloud) {
      try {
        const cloudRes = await uploadToCloudinary(req.file);
        return res.status(201).json({
          pesan: 'Foto berhasil diunggah ke penyimpanan cloud.',
          url: cloudRes.secure_url,
          nama_file: cloudRes.public_id,
          ukuran: req.file.size,
          penyimpanan: 'cloudinary'
        });
      } catch (cloudErr) {
        return res.status(502).json({
          kode: 'UPLOAD_CLOUD_GAGAL',
          pesan: cloudErr.message || 'Gagal mengunggah foto ke penyimpanan cloud.'
        });
      }
    }

    return res.status(201).json({
      pesan: 'Foto berhasil diunggah.',
      url: `/uploads/${req.file.filename}`,
      nama_file: req.file.filename,
      ukuran: req.file.size,
      penyimpanan: 'lokal'
    });
  });
}

module.exports = { uploadFoto };
