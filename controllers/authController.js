const db = require("../config/database");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
  const { nama, email, password } = req.body;

  if (!nama || !email || !password) {
    return res.status(400).json({ pesan: "Semua field wajib diisi" });
  }

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, hasil) => {
      if (err) {
        return res
          .status(500)
          .json({ pesan: "Gagal cek email", error: err.message });
      }

      if (hasil.length > 0) {
        return res.status(400).json({ pesan: "Email sudah digunakan" });
      }

      const passwordHash = await bcrypt.hash(password, 10);

      db.query(
        "INSERT INTO users (nama, email, password) VALUES (?, ?, ?)",
        [nama, email, passwordHash],
        (insertErr) => {
          if (insertErr) {
            return res
              .status(500)
              .json({ pesan: "Gagal daftar", error: insertErr.message });
          }

          res.status(201).json({ pesan: "Registrasi berhasil!" });
        },
      );
    },
  );
};

const login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ pesan: "Email dan password wajib diisi" });
  }

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, hasil) => {
      if (err) {
        return res
          .status(500)
          .json({ pesan: "Gagal login", error: err.message });
      }

      if (hasil.length === 0) {
        return res.status(400).json({ pesan: "Email atau password salah" });
      }

      const user = hasil[0];
      const passwordCocok = await bcrypt.compare(password, user.password);

      if (!passwordCocok) {
        return res.status(400).json({ pesan: "Email atau password salah" });
      }

      const token = jwt.sign(
        { id: user.id, nama: user.nama, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1d" },
      );

      res.json({
        pesan: "Login berhasil!",
        token,
        user: { id: user.id, nama: user.nama, role: user.role },
      });
    },
  );
};

module.exports = { register, login };