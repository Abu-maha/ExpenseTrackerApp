function getTime(req, res) {
  res.status(200).json({
    iso: new Date().toISOString(),
    unix: Date.now(),
  });
}

module.exports = { getTime };

