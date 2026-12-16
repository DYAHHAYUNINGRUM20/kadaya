const { app } = require('../backend/src/index');
const baseStore = require('../backend/src/repositories/baseStore');

let dbReady;

module.exports = async (req, res) => {
  try {
    if (!dbReady) dbReady = baseStore.initDb();
    await dbReady;
    return app(req, res);
  } catch (error) {
    console.error(error);
    return res.status(503).json({
      message: 'Layanan database sedang tidak tersedia.'
    });
  }
};