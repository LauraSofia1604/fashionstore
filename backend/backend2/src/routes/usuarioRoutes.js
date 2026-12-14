const express = require('express');

const router = express.Router();

const verificarToken = require('../middleware/authMiddleware');
const {
    obtenerPerfil,
    actualizarPerfil,
    obtenerFavoritos,
    agregarFavorito,
    quitarFavorito
} = require('../controllers/usuarioController');

router.get('/perfil', verificarToken, obtenerPerfil);
router.put('/perfil', verificarToken, actualizarPerfil);

router.get('/favoritos', verificarToken, obtenerFavoritos);
router.post('/favoritos/:productoId', verificarToken, agregarFavorito);
router.delete('/favoritos/:productoId', verificarToken, quitarFavorito);

module.exports = router;
