const notFoundHandler = (req, res) => {
  res.status(404).json({
    pesan: `Route tidak ditemukan: ${req.method} ${req.originalUrl}`,
  });
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  res.status(err.status || 500).json({
    pesan: err.message || "Terjadi kesalahan pada server",
  });
};

module.exports = { notFoundHandler, errorHandler };