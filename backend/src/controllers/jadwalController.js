const jadwalService = require('../services/jadwalService');

async function list(req, res, next) {
  try {
    const data = await jadwalService.listForDashboard(req.pengguna, req.query);
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const itemBaru = await jadwalService.create(req.pengguna, req.body);
    res.status(201).json({ pesan: 'Jadwal berhasil ditambahkan.', data: itemBaru });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const updated = await jadwalService.update(req.pengguna, req.params.id, req.body);
    res.json({ pesan: 'Jadwal berhasil diperbarui.', data: updated });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await jadwalService.remove(req.pengguna, req.params.id);
    res.json({ pesan: 'Jadwal berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, update, remove };
