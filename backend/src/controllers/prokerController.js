const prokerService = require('../services/prokerService');

async function list(req, res, next) {
  try {
    const result = await prokerService.list(req.pengguna, req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const itemBaru = await prokerService.create(req.pengguna, req.body);
    res.status(201).json({
      pesan: 'Program kerja berhasil ditambahkan ke buku proker.',
      data: itemBaru
    });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const updated = await prokerService.update(req.pengguna, req.params.id, req.body);
    res.json({
      pesan: 'Program kerja dan pelaksanaan berhasil diperbarui.',
      data: updated
    });
  } catch (err) {
    next(err);
  }
}

async function addPelaksanaan(req, res, next) {
  try {
    const result = await prokerService.addPelaksanaan(req.pengguna, req.params.id, req.body);
    res.status(201).json({
      pesan: 'Kegiatan pelaksanaan baru berhasil ditambahkan.',
      data: result.proker,
      pelaksanaan: result.pelaksanaan
    });
  } catch (err) {
    next(err);
  }
}

async function updatePelaksanaan(req, res, next) {
  try {
    const result = await prokerService.updatePelaksanaan(
      req.pengguna,
      req.params.id,
      req.params.execId,
      req.body
    );
    res.json({
      pesan: 'Catatan pelaksanaan berhasil diperbarui.',
      data: result.proker,
      pelaksanaan: result.pelaksanaan
    });
  } catch (err) {
    next(err);
  }
}

async function deletePelaksanaan(req, res, next) {
  try {
    const result = await prokerService.deletePelaksanaan(req.pengguna, req.params.id, req.params.execId);
    res.json({
      pesan: 'Catatan pelaksanaan berhasil dihapus.',
      data: result.proker
    });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await prokerService.remove(req.pengguna, req.params.id);
    res.json({ pesan: 'Program kerja berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  list,
  create,
  update,
  addPelaksanaan,
  updatePelaksanaan,
  deletePelaksanaan,
  remove
};
