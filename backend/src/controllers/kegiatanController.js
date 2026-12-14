const kegiatanService = require('../services/kegiatanService');

async function list(req, res, next) {
  try {
    const data = await kegiatanService.listForDashboard(req.pengguna, req.query);
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

async function detail(req, res, next) {
  try {
    const data = await kegiatanService.getDetailForDashboard(req.pengguna, req.params.id);
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const itemBaru = await kegiatanService.create(req.pengguna, req.body);
    res.status(201).json({
      pesan:
        itemBaru.status === 'draft'
          ? 'Dokumentasi berhasil disimpan sebagai draf.'
          : 'Dokumentasi berhasil disimpan dan terbit di website publik.',
      data: itemBaru
    });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const updated = await kegiatanService.update(req.pengguna, req.params.id, req.body);
    res.json({ pesan: 'Dokumentasi berhasil diperbarui.', data: updated });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await kegiatanService.remove(req.pengguna, req.params.id);
    res.json({ pesan: 'Dokumentasi berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, detail, create, update, remove };
