const express = require('express');
const router  = express.Router();
const { soloAutenticado } = require('../middlewares/authMiddleware');
const {
    listarCampeones, obtenerCampeon, crearCampeon, actualizarCampeon, eliminarCampeon
} = require('../controllers/campeonController');

router.get('/',       soloAutenticado, listarCampeones);
router.get('/:id',    soloAutenticado, obtenerCampeon);
router.post('/',      soloAutenticado, crearCampeon);
router.put('/:id',    soloAutenticado, actualizarCampeon);
router.delete('/:id', soloAutenticado, eliminarCampeon);

module.exports = router;