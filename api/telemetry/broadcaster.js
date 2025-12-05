// Simple in-memory broadcaster for SSE within a single server instance.
// Note: serverless instances are independent; this provides realtime updates
// for clients connected to the same process. For cross-instance realtime use
// Redis/pubsub or a managed realtime service.

const clients = new Set();

function addClient(res) {
  clients.add(res);
}

function removeClient(res) {
  clients.delete(res);
}

function broadcast(obj) {
  const payload = `data: ${JSON.stringify(obj)}\n\n`;
  for (const res of clients) {
    try {
      res.write(payload);
    } catch (e) {
      // ignore individual client errors
    }
  }
}

module.exports = { addClient, removeClient, broadcast };
