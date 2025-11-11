const db = require("../db/connection");

// ✅ CREATE BOOKING
exports.createBooking = (req, res) => {
  const { user_id, vehicle_id, start_date, end_date } = req.body;

  // 🔍 Validasi input
  if (!user_id || !vehicle_id || !start_date || !end_date) {
    return res.status(400).json({ message: "Data tidak lengkap" });
  }

  const startDate = new Date(start_date);
  const endDate = new Date(end_date);

  if (endDate < startDate) {
    return res
      .status(400)
      .json({ message: "Tanggal selesai tidak boleh lebih awal dari tanggal mulai" });
  }

  // 🔢 Hitung jumlah hari sewa
  const diffDays = Math.max(
    1,
    Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24))
  );

  // 🚗 Cek kendaraan tersedia atau tidak
  db.query(
    "SELECT id, price_per_day, status FROM vehicles WHERE id = ?",
    [vehicle_id],
    (err, rows) => {
      if (err)
        return res
          .status(500)
          .json({ message: "Gagal mengambil data kendaraan", error: err.message });

      if (rows.length === 0)
        return res.status(404).json({ message: "Kendaraan tidak ditemukan" });

      const vehicle = rows[0];

      if (vehicle.status !== "available") {
        return res
          .status(400)
          .json({ message: "Kendaraan ini sedang tidak tersedia untuk disewa" });
      }

      const total = parseFloat(vehicle.price_per_day) * diffDays;

      // 🧾 Simpan booking ke database
      const bookingData = [
        user_id,
        vehicle_id,
        start_date,
        end_date,
        diffDays,
        total,
        "confirmed",
      ];

      db.query(
        `INSERT INTO bookings 
        (user_id, vehicle_id, start_date, end_date, days, total, status) 
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        bookingData,
        (errInsert, result) => {
          if (errInsert) {
            console.error("❌ Error insert booking:", errInsert);
            return res
              .status(500)
              .json({ message: "Gagal menyimpan booking", error: errInsert.message });
          }

          // 🔄 Ubah status kendaraan jadi "booked"
          db.query(
            "UPDATE vehicles SET status = ? WHERE id = ?",
            ["booked", vehicle_id],
            (errUpdate) => {
              if (errUpdate) {
                console.error("❌ Error update kendaraan:", errUpdate);
                return res
                  .status(500)
                  .json({ message: "Gagal memperbarui status kendaraan" });
              }

              res.json({
                message: "✅ Booking berhasil dibuat",
                booking_id: result.insertId,
                total,
                days: diffDays,
              });
            }
          );
        }
      );
    }
  );
};

// ✅ LIST SEMUA BOOKING
exports.getBookings = (req, res) => {
  db.query(
    `SELECT 
      b.id AS booking_id,
      u.name AS customer_name,
      v.brand, v.model, v.plate_number,
      b.start_date, b.end_date, b.days, b.total, b.status
     FROM bookings b
     JOIN users u ON b.user_id = u.id
     JOIN vehicles v ON b.vehicle_id = v.id
     ORDER BY b.id DESC`,
    (err, rows) => {
      if (err) {
        console.error("❌ Error get bookings:", err);
        return res
          .status(500)
          .json({ message: "Gagal mengambil data booking", error: err.message });
      }

      res.json(rows);
    }
  );
};

// ✅ GET BOOKING BY ID
exports.getBookingById = (req, res) => {
  const { id } = req.params;
  db.query(
    `SELECT 
      b.*, u.name AS customer_name, v.brand, v.model, v.plate_number
     FROM bookings b
     JOIN users u ON b.user_id = u.id
     JOIN vehicles v ON b.vehicle_id = v.id
     WHERE b.id = ?`,
    [id],
    (err, rows) => {
      if (err)
        return res.status(500).json({ message: "Gagal mengambil data booking" });

      if (rows.length === 0)
        return res.status(404).json({ message: "Booking tidak ditemukan" });

      res.json(rows[0]);
    }
  );
};

// ✅ DELETE BOOKING + kembalikan status kendaraan ke 'available'
exports.deleteBooking = (req, res) => {
  const { id } = req.params;

  // Ambil ID kendaraan dulu
  db.query("SELECT vehicle_id FROM bookings WHERE id = ?", [id], (err, rows) => {
    if (err)
      return res.status(500).json({ message: "Gagal memeriksa booking" });
    if (rows.length === 0)
      return res.status(404).json({ message: "Booking tidak ditemukan" });

    const vehicleId = rows[0].vehicle_id;

    // Hapus booking
    db.query("DELETE FROM bookings WHERE id = ?", [id], (errDelete) => {
      if (errDelete)
        return res.status(500).json({ message: "Gagal menghapus booking" });

      // Kembalikan status mobil ke 'available'
      db.query(
        "UPDATE vehicles SET status = 'available' WHERE id = ?",
        [vehicleId],
        (errUpdate) => {
          if (errUpdate)
            return res
              .status(500)
              .json({ message: "Booking terhapus, tapi gagal update kendaraan" });

          res.json({ message: "✅ Booking berhasil dihapus dan kendaraan tersedia kembali" });
        }
      );
    });
  });
};
