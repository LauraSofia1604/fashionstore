const express = require('express');

const router = express.Router();

const verificarToken = require('../middleware/authMiddleware');
const verificarRol = require('../middleware/roleMiddleware');

const {
    obtenerPedidos,
    obtenerPedidoPorId,
    crearPedido,
    actualizarPedido,
    cancelarPedido
} = require('../controllers/pedidoController');

router.get('/', verificarToken, obtenerPedidos);

router.get('/:id', verificarToken, obtenerPedidoPorId);

router.post('/', verificarToken, crearPedido);

// Cancelar pedido propio (antes de /:id por claridad de ruta)
router.put('/:id/cancelar', verificarToken, cancelarPedido);

router.put(
    '/:id',
    verificarToken,
    verificarRol('ADMIN'),
    actualizarPedido
);

module.exports = router;
