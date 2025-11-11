const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// ✅ Register user baru
router.post('/register', userController.registerUser);

// ✅ Login user
router.post('/login', userController.loginUser); 

// Ambil semua user
router.get('/', userController.getAllUsers);

// Ambil user berdasarkan ID
router.get('/:id', userController.getUserById);

// Hapus user
router.delete('/:id', userController.deleteUser);

module.exports = router;
