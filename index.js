const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
require("./config/database");
const produkRoutes = require("./routes/produkRoutes");
const authRoutes = require("./routes/authRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const {
  notFoundHandler,
  errorHandler,
} = require("./middleware/errorMiddleware");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// CORS — izinkan frontend Vercel + localhost untuk development
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL, // akan diisi nanti di Railway
];

app.use(cors({
  origin: function (origin, callback) {
    // izinkan request tanpa origin (Postman, curl, dll)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
}));

app.use(express.json());

app.use("/api/produk", produkRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/payment", paymentRoutes);

app.get("/api/health", (req, res) => {
  res.json({ pesan: "API backend aktif ✅" });
});

app.get("/", (req, res) => {
  res.json({ pesan: "Server Toko Online berjalan!" });
});

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di port ${PORT}`);
});