const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/bookingController");

// ✅ Tambah booking baru
router.post("/", async (req, res) => {
  try {
    await bookingController.createBooking(req, res);
  } catch (err) {
    console.error("❌ Error di POST /api/bookings:", err);
    res.status(500).json({ message: "Terjadi kesalahan saat membuat booking." });
  }
});

// ✅ Ambil semua booking
router.get("/", async (req, res) => {
  try {
    await bookingController.getBookings(req, res);
  } catch (err) {
    console.error("❌ Error di GET /api/bookings:", err);
    res.status(500).json({ message: "Terjadi kesalahan saat mengambil data booking." });
  }
});

// ✅ Ambil booking berdasarkan ID (optional tapi sering dibutuhkan)
router.get("/:id", async (req, res) => {
  try {
    await bookingController.getBookingById(req, res);
  } catch (err) {
    console.error("❌ Error di GET /api/bookings/:id:", err);
    res.status(500).json({ message: "Terjadi kesalahan saat mengambil booking." });
  }
});

// ✅ Hapus booking (opsional)
router.delete("/:id", async (req, res) => {
  try {
    await bookingController.deleteBooking(req, res);
  } catch (err) {
    console.error("❌ Error di DELETE /api/bookings/:id:", err);
    res.status(500).json({ message: "Terjadi kesalahan saat menghapus booking." });
  }
});

module.exports = router;
