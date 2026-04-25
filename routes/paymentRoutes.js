const express = require("express");
const router = express.Router();
const {
  createPayment,
  notifikasiPayment,
} = require("../controllers/paymentController");
const { verifikasiToken } = require("../middleware/authMiddleware");

// POST — buat transaksi, harus login
router.post("/token", verifikasiToken, createPayment);

// POST — notifikasi dari Midtrans (tidak perlu token, dipanggil Midtrans otomatis)
router.post("/notifikasi", notifikasiPayment);

module.exports = router;
