const express = require('express');
const router = express.Router();
const db = require('../db/connection');

router.get('/', (req, res) => {
  db.query('SELECT * FROM vehicles', (err, results) => {
    if (err) return res.status(500).json({ message: 'Gagal mengambil data kendaraan' });
    res.json(results);
  });
});

module.exports = router;

