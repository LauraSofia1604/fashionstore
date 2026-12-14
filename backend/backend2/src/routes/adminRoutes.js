const express = require('express');

const router = express.Router();

const verificarToken = require('../middleware/authMiddleware');
const verificarRol = require('../middleware/roleMiddleware');
const { obtenerEstadisticas } = require('../controllers/adminController');

// Panel de estadísticas: solo ADMIN
router.get(
    '/estadisticas',
    verificarToken,
    verificarRol('ADMIN'),
    obtenerEstadisticas
);

module.exports = router;
