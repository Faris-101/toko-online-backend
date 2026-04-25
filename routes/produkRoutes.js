const express = require("express");
const router = express.Router();
const {
  getAllProduk,
  getProdukById,
  createProduk,
  updateProduk,
  deleteProduk,
} = require("../controllers/produkController");
const {
  verifikasiToken,
  verifikasiAdmin,
} = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.get("/", getAllProduk);
router.get("/:id", getProdukById);

router.post(
  "/",
  verifikasiToken,
  verifikasiAdmin,
  upload.single("foto"),
  createProduk,
);

router.put("/:id", verifikasiToken, verifikasiAdmin, updateProduk);
router.delete("/:id", verifikasiToken, verifikasiAdmin, deleteProduk);

module.exports = router;