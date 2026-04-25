const snap = require("../config/midtrans");
const db = require("../config/database");

const createPayment = (req, res) => {
  const { items, totalHarga } = req.body;
  const user = req.user;
  const totalHargaNumber = Number(totalHarga);

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ pesan: "Keranjang belanja kosong" });
  }

  if (Number.isNaN(totalHargaNumber) || totalHargaNumber <= 0) {
    return res.status(400).json({ pesan: "Total harga tidak valid" });
  }

  const itemTidakValid = items.find((item) => {
    const hargaItem = Number(item.harga);
    const jumlahItem = Number(item.jumlah);

    return (
      !item.produk_id ||
      !item.nama ||
      Number.isNaN(hargaItem) ||
      hargaItem <= 0 ||
      Number.isNaN(jumlahItem) ||
      jumlahItem <= 0
    );
  });

  if (itemTidakValid) {
    return res.status(400).json({ pesan: "Data item pembayaran tidak valid" });
  }

  db.query(
    "INSERT INTO orders (user_id, total_harga, status) VALUES (?, ?, ?)",
    [user.id, totalHargaNumber, "pending"],
    async (err, hasilOrder) => {
      if (err) {
        return res
          .status(500)
          .json({ pesan: "Gagal buat order", error: err.message });
      }

      const orderId = hasilOrder.insertId;

      const orderItems = items.map((item) => [
        orderId,
        item.produk_id,
        Number(item.jumlah),
        Number(item.harga),
      ]);

      db.query(
        "INSERT INTO order_items (order_id, produk_id, jumlah, harga) VALUES ?",
        [orderItems],
        async (err) => {
          if (err) {
            return res
              .status(500)
              .json({ pesan: "Gagal simpan item order", error: err.message });
          }

          const midtransOrderId = `ORDER-${orderId}-${Date.now()}`;
          const parameter = {
            transaction_details: {
              order_id: midtransOrderId,
              gross_amount: totalHargaNumber,
            },
            customer_details: {
              first_name: user.nama,
            },
            item_details: items.map((item) => ({
              id: item.produk_id,
              price: Number(item.harga),
              quantity: Number(item.jumlah),
              name: item.nama,
            })),
          };

          try {
            const transaksi = await snap.createTransaction(parameter);

            res.json({
              pesan: "Transaksi berhasil dibuat!",
              token: transaksi.token,
              redirect_url: transaksi.redirect_url,
              order_id: orderId,
            });
          } catch (err) {
            return res
              .status(500)
              .json({
                pesan: "Gagal buat transaksi Midtrans",
                error: err.message,
              });
          }
        },
      );
    },
  );
};

const notifikasiPayment = (req, res) => {
  const notif = req.body;

  if (!notif.order_id) {
    return res.status(400).json({ pesan: "order_id dari Midtrans tidak ada" });
  }

  let status = "pending";

  if (
    notif.transaction_status === "settlement" ||
    notif.transaction_status === "capture"
  ) {
    status = "dibayar";
  } else if (
    notif.transaction_status === "cancel" ||
    notif.transaction_status === "expire"
  ) {
    status = "pending";
  }

  const orderIdParts = notif.order_id.split("-");
  const orderId = orderIdParts[1];

  if (!orderId) {
    return res.status(400).json({ pesan: "Format order_id tidak valid" });
  }

  db.query(
    "UPDATE orders SET status=? WHERE id=?",
    [status, orderId],
    (err) => {
      if (err) {
        return res.status(500).json({ pesan: "Gagal update status order" });
      }
      res.json({ pesan: "Notifikasi diterima!" });
    },
  );
};

module.exports = { createPayment, notifikasiPayment };
