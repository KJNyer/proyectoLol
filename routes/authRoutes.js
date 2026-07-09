const express = require('express');
const router  = express.Router();
const { login, logout, verificarSesion } = require('../controllers/authController');

router.post('/login',   login);
router.post('/logout',  logout);
router.get('/sesion',   verificarSesion);

module.exports = router;