const db = require('../db/connection');

// list vehicles
exports.getVehicles = (req, res) => {
  db.query('SELECT * FROM vehicles ORDER BY id DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
};

// get vehicle by id
exports.getVehicle = (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM vehicles WHERE id = ?', [id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!rows.length) return res.status(404).json({ message: 'Vehicle not found' });
    res.json(rows[0]);
  });
};
