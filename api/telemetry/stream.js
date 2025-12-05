const broadcaster = require('./broadcaster');

module.exports = function (req, res) {
  // CORS and SSE headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders && res.flushHeaders();

  // Send a comment to establish the stream
  res.write(': connected\n\n');

  broadcaster.addClient(res);

  req.on('close', () => {
    broadcaster.removeClient(res);
    try { res.end(); } catch (e) {}
  });
};
