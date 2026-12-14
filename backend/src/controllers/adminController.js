const adminService = require('../services/adminService');

async function statistik(req, res, next) {
  try {
    const data = await adminService.getStatistik();
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

async function listPengguna(req, res, next) {
  try {
    const data = await adminService.getPenggunaList();
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

async function createPengguna(req, res, next) {
  try {
    const result = await adminService.createPengguna(req.pengguna, req.body);
    res.status(201).json({
      pesan: 'Akun berhasil dibuat. Berikan sandi sementara kepada pengguna.',
      sandi_sementara: result.sandi_sementara,
      data: result.data
    });
  } catch (err) {
    next(err);
  }
}

async function resetSandiPengguna(req, res, next) {
  try {
    const newTempPassword = await adminService.resetSandiPengguna(req.pengguna, req.params.id);
    res.json({
      pesan: `Kata sandi berhasil direset. Silakan salin sandi sementara ini: ${newTempPassword}`,
      sandi_sementara: newTempPassword
    });
  } catch (err) {
    next(err);
  }
}

async function updatePengguna(req, res, next) {
  try {
    const data = await adminService.updatePengguna(req.pengguna, req.params.id, req.body);
    res.json({ pesan: 'Data akun berhasil diperbarui.', data });
  } catch (err) {
    next(err);
  }
}

async function listPesan(req, res, next) {
  try {
    const data = await adminService.getPesanList(req.query);
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

async function updatePesan(req, res, next) {
  try {
    const data = await adminService.updatePesanStatus(req.params.id, req.body);
    res.json({ pesan: 'Status pesan berhasil diperbarui.', data });
  } catch (err) {
    next(err);
  }
}

async function moderasiKegiatan(req, res, next) {
  try {
    const data = await adminService.moderasiKegiatan(req.pengguna, req.params.id, req.body.status);
    res.json({ pesan: `Status kegiatan berhasil diubah menjadi ${req.body.status}.`, data });
  } catch (err) {
    next(err);
  }
}

async function listPengumuman(req, res, next) {
  try {
    const data = await adminService.getAllPengumuman();
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

async function createPengumuman(req, res, next) {
  try {
    const data = await adminService.createPengumuman(req.pengguna, req.body);
    res.status(201).json({ pesan: 'Pengumuman berhasil diterbitkan.', data });
  } catch (err) {
    next(err);
  }
}

async function updatePengumuman(req, res, next) {
  try {
    const data = await adminService.updatePengumuman(req.pengguna, req.params.id, req.body);
    res.json({ pesan: 'Pengumuman berhasil diperbarui.', data });
  } catch (err) {
    next(err);
  }
}

async function deletePengumuman(req, res, next) {
  try {
    await adminService.deletePengumuman(req.pengguna, req.params.id);
    res.json({ pesan: 'Pengumuman berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

async function listPengurus(req, res, next) {
  try {
    const data = await adminService.getAllPengurus();
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

async function createPengurus(req, res, next) {
  try {
    const data = await adminService.createPengurus(req.pengguna, req.body);
    res.status(201).json({ pesan: 'Data pengurus berhasil ditambahkan.', data });
  } catch (err) {
    next(err);
  }
}

async function updatePengurus(req, res, next) {
  try {
    const data = await adminService.updatePengurus(req.pengguna, req.params.id, req.body);
    res.json({ pesan: 'Data pengurus berhasil diperbarui.', data });
  } catch (err) {
    next(err);
  }
}

async function deletePengurus(req, res, next) {
  try {
    await adminService.deletePengurus(req.pengguna, req.params.id);
    res.json({ pesan: 'Data pengurus berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

async function listLog(req, res, next) {
  try {
    const data = await adminService.getLogs();
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  statistik,
  listPengguna,
  createPengguna,
  resetSandiPengguna,
  updatePengguna,
  listPesan,
  updatePesan,
  moderasiKegiatan,
  listPengumuman,
  createPengumuman,
  updatePengumuman,
  deletePengumuman,
  listPengurus,
  createPengurus,
  updatePengurus,
  deletePengurus,
  listLog
};
