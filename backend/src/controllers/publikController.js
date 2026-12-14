const publikService = require('../services/publikService');

async function beranda(req, res, next) {
  try {
    const data = await publikService.getBeranda();
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

async function listKegiatan(req, res, next) {
  try {
    const hasil = await publikService.getKegiatanPublik(req.query);
    res.json(hasil);
  } catch (err) {
    next(err);
  }
}

async function detailKegiatan(req, res, next) {
  try {
    const kegiatan = await publikService.getKegiatanDetail(req.params.id);
    res.json({ data: kegiatan });
  } catch (err) {
    next(err);
  }
}

async function profilPengurus(req, res, next) {
  try {
    const pengurus = await publikService.getProfilPengurus();
    res.json({ data: pengurus });
  } catch (err) {
    next(err);
  }
}

async function listProduk(req, res, next) {
  try {
    const produkList = await publikService.getProdukPublik(req.query);
    res.json({
      data: produkList,
      catatan_sdgs:
        'Etalase non-transaksi ini mendukung kemandirian ekonomi perempuan PKK (SDGs 5). Pemesanan dilakukan langsung ke nomor WhatsApp pemilik produk.'
    });
  } catch (err) {
    next(err);
  }
}

async function listJadwal(req, res, next) {
  try {
    const jadwal = await publikService.getJadwalPublik(req.query);
    res.json({ data: jadwal });
  } catch (err) {
    next(err);
  }
}

async function listPengumuman(req, res, next) {
  try {
    const pengumuman = await publikService.getPengumumanPublik();
    res.json({ data: pengumuman });
  } catch (err) {
    next(err);
  }
}

async function statistik(req, res, next) {
  try {
    const data = await publikService.getStatistikPublik();
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

async function analitik(req, res, next) {
  try {
    const data = await publikService.getAnalitikBiPublik();
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

async function kirimPesan(req, res, next) {
  try {
    const result = await publikService.kirimPesanKontak(req.body);
    if (result.spamFiltered) {
      return res.status(200).json({ pesan: 'Pesan Anda berhasil dikirim.' });
    }
    res.status(201).json({
      pesan: 'Terima kasih, pesan Anda telah diterima oleh pengurus PKK Kelurahan Kapasmadya Baru.',
      id: result.id
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  beranda,
  listKegiatan,
  detailKegiatan,
  profilPengurus,
  listProduk,
  listJadwal,
  listPengumuman,
  statistik,
  analitik,
  kirimPesan
};
