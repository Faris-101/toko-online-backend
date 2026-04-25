const jwt = require("jsonwebtoken");

const verifikasiToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ pesan: "Akses ditolak, token tidak ada" });
  }

  const [scheme, token] = authHeader.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ pesan: "Format token tidak valid" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ pesan: "Token tidak valid atau sudah expired" });
  }
};

const verifikasiAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ pesan: "Akses ditolak, hanya admin" });
  }

  next();
};

module.exports = { verifikasiToken, verifikasiAdmin };