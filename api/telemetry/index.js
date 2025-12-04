const connectToDatabase = require('../../lib/mongodb');
const Telemetry = require('../../models/Telemetry');

module.exports = async function (req, res) {
  try {
    await connectToDatabase();

    if (req.method === 'POST') {
      const { temp, hum, timestamp } = req.body;
      if (temp === undefined || hum === undefined || !timestamp) {
        return res.status(400).json({ error: 'Faltan campos: temp, hum o timestamp' });
      }
      const fecha = new Date(timestamp);
      if (isNaN(fecha.getTime())) {
        return res.status(400).json({ error: 'Formato de timestamp inválido' });
      }

      const nuevoDato = new Telemetry({ temp, hum, timestamp: fecha });
      await nuevoDato.save();

      const timestampLocal = fecha.toLocaleString('es-MX', {
        timeZone: 'America/Mexico_City',
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
      });

      return res.status(201).json({
        message: 'Dato DHT22 guardado correctamente',
        id: nuevoDato._id,
        dato: {
          temp: nuevoDato.temp,
          hum: nuevoDato.hum,
          timestamp_utc: nuevoDato.timestamp,
          timestamp_local: timestampLocal
        }
      });
    }

    if (req.method === 'GET') {
      const datos = await Telemetry.find().sort({ timestamp: -1 });
      const datosFormateados = datos.map(d => ({
        temp: d.temp,
        hum: d.hum,
        timestamp_local: d.timestamp.toLocaleString('es-MX', { timeZone: 'America/Mexico_City' }),
        timestamp_utc: d.timestamp
      }));
      return res.json(datosFormateados);
    }

    res.setHeader('Allow', 'GET,POST');
    res.status(405).end('Method Not Allowed');
  } catch (err) {
    console.error('API /api/telemetry error:', err);
    res.status(500).json({ error: err.message });
  }
};
