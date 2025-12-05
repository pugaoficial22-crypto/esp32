const connectToDatabase = require('../../lib/mongodb');
const Telemetry = require('../../models/Telemetry');

module.exports = async function (req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    await connectToDatabase();
    const count = await Telemetry.countDocuments();
    return res.json({ total_registros: count });
  } catch (err) {
    console.error('API /api/telemetry/count error:', err);
    res.status(500).json({ error: err.message });
  }
};
