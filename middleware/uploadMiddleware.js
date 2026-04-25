const multer = require("multer");

// simpan file di memori sementara (bukan di disk)
// karena akan langsung dikirim ke Cloudinary
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024, // maksimal 2MB
  },
  fileFilter: (req, file, cb) => {
    // hanya izinkan file gambar
    const tipeYangDiizinkan = ["image/jpeg", "image/png", "image/webp"];
    if (!tipeYangDiizinkan.includes(file.mimetype)) {
      return cb(new Error("Hanya file JPG, PNG, WebP yang diizinkan"));
    }
    cb(null, true);
  },
});

module.exports = upload;
