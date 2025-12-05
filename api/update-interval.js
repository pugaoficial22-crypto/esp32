module.exports = async function (req, res) {
  // CORS: allow GET, POST and handle preflight OPTIONS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  // If client POSTs desired interval, accept it (optional behavior)
  if (req.method === 'POST') {
    try {
      const { seconds } = req.body || {};
      const n = parseInt(seconds, 10);
      if (!isNaN(n) && n >= 4 && n <= 60) {
        console.log(`Client requested interval: ${n}s`);
        // Return the accepted value as plain text for easy parsing by clients
        res.setHeader('Content-Type', 'text/plain');
        return res.send(String(n));
      }
      // If posted value is invalid, fall through and return a random interval
    } catch (e) {
      console.warn('Error parsing POST body for update-interval:', e);
    }
  }

  const interval = Math.floor(Math.random() * (60 - 4 + 1)) + 4;
  res.setHeader('Content-Type', 'text/plain');
  res.send(interval.toString());
};
