const produkService = require('../services/produkService');

async function list(req, res, next) {
  try {
    const data = await produkService.listForDashboard(req.pengguna, req.query);
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const itemBaru = await produkService.create(req.pengguna, req.body);
    res.status(201).json({ pesan: 'Produk berhasil ditambahkan ke etalase KADAYA.', data: itemBaru });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const updated = await produkService.update(req.pengguna, req.params.id, req.body);
    res.json({ pesan: 'Data produk berhasil diperbarui.', data: updated });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await produkService.remove(req.pengguna, req.params.id);
    res.json({ pesan: 'Produk berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, update, remove };
