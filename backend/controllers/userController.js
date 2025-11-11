const db = require('../db/connection');
const bcrypt = require('bcryptjs');

// ✅ REGISTER USER
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Semua field wajib diisi' });
    }

    // Cek apakah email sudah terdaftar
    db.query('SELECT * FROM users WHERE email = ?', [email], async (err, result) => {
      if (err) return res.status(500).json({ message: 'Gagal memeriksa email' });
      if (result.length > 0) return res.status(400).json({ message: 'Email sudah terdaftar' });

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Simpan user baru
      db.query(
        'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
        [name, email, hashedPassword],
        (errInsert, insertResult) => {
          if (errInsert)
            return res.status(500).json({ message: 'Gagal mendaftar', error: errInsert.message });

          res.status(201).json({
            message: 'Registrasi berhasil',
            userId: insertResult.insertId,
          });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// ✅ GET ALL USERS
exports.getAllUsers = (req, res) => {
  db.query('SELECT id, name, email FROM users ORDER BY id DESC', (err, result) => {
    if (err) return res.status(500).json({ message: 'Gagal mengambil data user' });
    res.json(result);
  });
};

// ✅ GET USER BY ID
exports.getUserById = (req, res) => {
  const { id } = req.params;
  db.query('SELECT id, name, email FROM users WHERE id = ?', [id], (err, rows) => {
    if (err) return res.status(500).json({ message: 'Gagal mengambil data user' });
    if (rows.length === 0) return res.status(404).json({ message: 'User tidak ditemukan' });
    res.json(rows[0]);
  });
};

// ✅ DELETE USER
exports.deleteUser = (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM users WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ message: 'Gagal menghapus user' });
    res.json({ message: 'User berhasil dihapus' });
  });
};



// ✅ LOGIN USER
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validasi input
    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password wajib diisi.' });
    }

    // Cari user berdasarkan email
    db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
      if (err) {
        console.error('Error saat query:', err);
        return res.status(500).json({ message: 'Kesalahan server saat mencari user.' });
      }

      if (results.length === 0) {
        return res.status(404).json({ message: 'Email tidak ditemukan.' });
      }

      const user = results[0];

      // Cek kecocokan password
      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        return res.status(401).json({ message: 'Password salah.' });
      }

      // Data user yang dikirim balik tanpa password
      const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role || 'customer',
      };

      // (Opsional) bisa tambahkan JWT di sini nanti
      // const token = jwt.sign(safeUser, 'secretkey', { expiresIn: '1d' });

      res.status(200).json({
        message: 'Login berhasil.',
        user: safeUser,
        // token, // aktifkan jika pakai JWT nanti
      });
    });
  } catch (error) {
    console.error('Error login:', error);
    res.status(500).json({ message: 'Terjadi kesalahan server.', error: error.message });
  }
};
