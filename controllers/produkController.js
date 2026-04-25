const db = require("../config/database");
const cloudinary = require("../config/cloudinary");

const getAllProduk = (req, res) => {
  db.query("SELECT * FROM produk ORDER BY id DESC", (err, hasil) => {
    if (err) {
      return res
        .status(500)
        .json({ pesan: "Gagal ambil data produk", error: err.message });
    }
    res.json(hasil);
  });
};

const getProdukById = (req, res) => {
  const { id } = req.params;
  db.query("SELECT * FROM produk WHERE id = ?", [id], (err, hasil) => {
    if (err) {
      return res
        .status(500)
        .json({ pesan: "Gagal ambil produk", error: err.message });
    }
    if (hasil.length === 0) {
      return res.status(404).json({ pesan: "Produk tidak ditemukan" });
    }
    res.json(hasil[0]);
  });
};

const createProduk = async (req, res) => {
  const { nama, deskripsi, harga, stok } = req.body;
  const hargaNumber = Number(harga);
  const stokNumber = stok === undefined || stok === "" ? 0 : Number(stok);

  if (!nama || Number.isNaN(hargaNumber) || hargaNumber <= 0) {
    return res
      .status(400)
      .json({ pesan: "Nama dan harga valid wajib diisi" });
  }

  if (Number.isNaN(stokNumber) || stokNumber < 0) {
    return res
      .status(400)
      .json({ pesan: "Stok harus berupa angka 0 atau lebih" });
  }

  let fotoUrl = null;

  if (req.file) {
    try {
      const hasil = await new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream({ folder: "toko-online/produk" }, (err, result) => {
            if (err) reject(err);
            else resolve(result);
          })
          .end(req.file.buffer);
      });
      fotoUrl = hasil.secure_url;
    } catch (err) {
      return res
        .status(500)
        .json({ pesan: "Gagal upload foto", error: err.message });
    }
  }

  db.query(
    "INSERT INTO produk (nama, deskripsi, harga, stok, foto) VALUES (?, ?, ?, ?, ?)",
    [nama, deskripsi, hargaNumber, stokNumber, fotoUrl],
    (err, hasil) => {
      if (err) {
        return res
          .status(500)
          .json({ pesan: "Gagal tambah produk", error: err.message });
      }
      res
        .status(201)
        .json({
          pesan: "Produk berhasil ditambahkan!",
          id: hasil.insertId,
          foto: fotoUrl,
        });
    },
  );
};

const updateProduk = (req, res) => {
  const { id } = req.params;
  const { nama, deskripsi, harga, stok } = req.body;
  const hargaNumber = Number(harga);
  const stokNumber = stok === undefined || stok === "" ? 0 : Number(stok);

  if (!nama || Number.isNaN(hargaNumber) || hargaNumber <= 0) {
    return res
      .status(400)
      .json({ pesan: "Nama dan harga valid wajib diisi" });
  }

  if (Number.isNaN(stokNumber) || stokNumber < 0) {
    return res
      .status(400)
      .json({ pesan: "Stok harus berupa angka 0 atau lebih" });
  }

  db.query(
    "UPDATE produk SET nama=?, deskripsi=?, harga=?, stok=? WHERE id=?",
    [nama, deskripsi, hargaNumber, stokNumber, id],
    (err, hasil) => {
      if (err) {
        return res
          .status(500)
          .json({ pesan: "Gagal update produk", error: err.message });
      }
      if (hasil.affectedRows === 0) {
        return res.status(404).json({ pesan: "Produk tidak ditemukan" });
      }
      res.json({ pesan: "Produk berhasil diupdate!" });
    },
  );
};

const deleteProduk = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM produk WHERE id=?", [id], (err, hasil) => {
    if (err) {
      return res
        .status(500)
        .json({ pesan: "Gagal hapus produk", error: err.message });
    }
    if (hasil.affectedRows === 0) {
      return res.status(404).json({ pesan: "Produk tidak ditemukan" });
    }
    res.json({ pesan: "Produk berhasil dihapus!" });
  });
};

module.exports = {
  getAllProduk,
  getProdukById,
  createProduk,
  updateProduk,
  deleteProduk,
};
