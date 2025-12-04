const connectToDatabase = require('../../lib/mongodb');
const Telemetry = require('../../models/Telemetry');

module.exports = async function (req, res) {
  try {
    await connectToDatabase();
    const count = await Telemetry.countDocuments();
    return res.json({ total_registros: count });
  } catch (err) {
    console.error('API /api/telemetry/count error:', err);
    res.status(500).json({ error: err.message });
  }
};
