module.exports = async function (req, res) {
  const interval = Math.floor(Math.random() * (60 - 4 + 1)) + 4;
  res.setHeader('Content-Type', 'text/plain');
  res.send(interval.toString());
};
