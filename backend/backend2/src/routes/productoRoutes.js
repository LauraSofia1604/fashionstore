const express = require('express');

const router = express.Router();

const verificarToken = require('../middleware/authMiddleware');
const verificarRol = require('../middleware/roleMiddleware');

const {
    obtenerProductos,
    obtenerDestacados,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} = require('../controllers/productoController');

const {
    obtenerResenas,
    crearResena,
    eliminarResena
} = require('../controllers/resenaController');

// Consultar productos (público: escaparate de la tienda)
router.get('/', obtenerProductos);

// Productos destacados (público) - debe ir antes de /:id
router.get('/destacados', obtenerDestacados);

// Reseñas de un producto (públicas para leer, autenticadas para escribir)
router.get('/:id/resenas', obtenerResenas);
router.post('/:id/resenas', verificarToken, crearResena);
router.delete(
    '/:id/resenas/:resenaId',
    verificarToken,
    eliminarResena
);

// Consultar producto por ID (público)
router.get('/:id', obtenerProductoPorId);

// Crear producto - ADMIN
router.post(
    '/',
    verificarToken,
    verificarRol('ADMIN'),
    crearProducto
);

// Actualizar producto - ADMIN
router.put(
    '/:id',
    verificarToken,
    verificarRol('ADMIN'),
    actualizarProducto
);

// Desactivar producto - ADMIN
router.delete(
    '/:id',
    verificarToken,
    verificarRol('ADMIN'),
    eliminarProducto
);

module.exports = router;
