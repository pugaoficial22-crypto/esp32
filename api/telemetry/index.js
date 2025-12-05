const connectToDatabase = require('../../lib/mongodb');
const Telemetry = require('../../models/Telemetry');
const broadcaster = require('./broadcaster');

module.exports = async function (req, res) {
  try {
    // CORS for browser clients / EventSource
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.status(204).end();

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

      // Broadcast to SSE clients in this server instance
      try {
        broadcaster.broadcast({ temp: nuevoDato.temp, hum: nuevoDato.hum, timestamp: nuevoDato.timestamp });
      } catch (e) { console.warn('broadcast failed', e); }

      // If REDIS_URL is configured, publish the telemetry so external realtime
      // servers (or other instances) can relay the event to their connected clients.
      try {
        const REDIS_URL = process.env.REDIS_URL;
        if (REDIS_URL) {
          const Redis = require('ioredis');
          const r = new Redis(REDIS_URL);
          r.publish('telemetry', JSON.stringify({ temp: nuevoDato.temp, hum: nuevoDato.hum, timestamp: nuevoDato.timestamp }));
          r.disconnect();
        }
      } catch (e) {
        console.warn('redis publish failed', e);
      }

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
