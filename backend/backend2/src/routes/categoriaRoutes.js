const express = require('express');

const router = express.Router();

const verificarToken = require('../middleware/authMiddleware');
const verificarRol = require('../middleware/roleMiddleware');

const {
    obtenerCategorias,
    obtenerCategoriaPorId,
    crearCategoria,
    actualizarCategoria,
    eliminarCategoria
} = require('../controllers/categoriaController');

// Consultar categorías (público)
router.get('/', obtenerCategorias);

router.get('/:id', obtenerCategoriaPorId);

// Solo ADMIN puede crear
router.post(
    '/',
    verificarToken,
    verificarRol('ADMIN'),
    crearCategoria
);

// Solo ADMIN puede actualizar
router.put(
    '/:id',
    verificarToken,
    verificarRol('ADMIN'),
    actualizarCategoria
);

// Solo ADMIN puede desactivar
router.delete(
    '/:id',
    verificarToken,
    verificarRol('ADMIN'),
    eliminarCategoria
);

module.exports = router;