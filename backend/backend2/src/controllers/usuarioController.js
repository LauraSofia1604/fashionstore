const bcrypt = require('bcryptjs');

const { Producto, Usuario } = require('../models');
const { esObjectIdValido } = require('../utils/ids');

const formatearProductoFavorito = (producto) => {
    const { _id, categoriaId, ...resto } = producto;

    return {
        ...resto,
        id: String(_id),
        categoria: categoriaId || null,
        categoriaId: categoriaId ? String(categoriaId._id || categoriaId) : null
    };
};

// GET /api/usuarios/perfil
const obtenerPerfil = async (req, res) => {
    try {
        if (!esObjectIdValido(req.usuario.id)) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        const usuario = await Usuario.findById(req.usuario.id)
            .select('nombre email rol activo createdAt favoritos')
            .populate({
                path: 'favoritos',
                populate: { path: 'categoriaId', select: 'nombre' }
            })
            .lean();

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        const { favoritos, ...datos } = usuario;

        res.json({
            mensaje: 'Perfil obtenido correctamente',
            usuario: datos,
            favoritos: (favoritos || []).map(formatearProductoFavorito)
        });

    } catch (error) {
        console.error('Error al obtener perfil:', error);

        res.status(500).json({
            mensaje: 'Error al obtener el perfil'
        });
    }
};

// PUT /api/usuarios/perfil
const actualizarPerfil = async (req, res) => {
    try {
        const { nombre, email, password } = req.body;

        if (!nombre && !email && !password) {
            return res.status(400).json({
                mensaje: 'Debes enviar al menos un campo para actualizar'
            });
        }

        if (email) {
            const duplicado = await Usuario.findOne({
                email: String(email).toLowerCase().trim(),
                _id: { $ne: req.usuario.id }
            });

            if (duplicado) {
                return res.status(400).json({
                    mensaje: 'Ese correo ya está registrado'
                });
            }
        }

        const cambios = {};
        if (nombre) cambios.nombre = String(nombre).trim();
        if (email) cambios.email = String(email).toLowerCase().trim();
        if (password) {
            if (String(password).length < 6) {
                return res.status(400).json({
                    mensaje: 'La contraseña debe tener al menos 6 caracteres'
                });
            }
            cambios.password = await bcrypt.hash(String(password), 10);
        }

        const usuario = await Usuario.findByIdAndUpdate(
            req.usuario.id,
            { $set: cambios },
            { new: true, runValidators: true }
        ).select('nombre email rol activo createdAt');

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json({
            mensaje: 'Perfil actualizado correctamente',
            usuario
        });

    } catch (error) {
        console.error('Error al actualizar perfil:', error);

        res.status(500).json({
            mensaje: 'Error al actualizar el perfil'
        });
    }
};

// GET /api/usuarios/favoritos
const obtenerFavoritos = async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.usuario.id)
            .populate({
                path: 'favoritos',
                populate: { path: 'categoriaId', select: 'nombre' }
            })
            .lean();

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json((usuario.favoritos || []).map(formatearProductoFavorito));

    } catch (error) {
        console.error('Error al obtener favoritos:', error);
        res.status(500).json({ mensaje: 'Error al obtener los favoritos' });
    }
};

// POST /api/usuarios/favoritos/:productoId
const agregarFavorito = async (req, res) => {
    try {
        const { productoId } = req.params;

        if (!esObjectIdValido(productoId)) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        const producto = await Producto.findById(productoId).select('_id');
        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        await Usuario.updateOne(
            { _id: req.usuario.id },
            { $addToSet: { favoritos: producto._id } }
        );

        res.json({ mensaje: 'Producto agregado a favoritos' });

    } catch (error) {
        console.error('Error al agregar favorito:', error);
        res.status(500).json({ mensaje: 'Error al agregar a favoritos' });
    }
};

// DELETE /api/usuarios/favoritos/:productoId
const quitarFavorito = async (req, res) => {
    try {
        const { productoId } = req.params;

        if (!esObjectIdValido(productoId)) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        await Usuario.updateOne(
            { _id: req.usuario.id },
            { $pull: { favoritos: productoId } }
        );

        res.json({ mensaje: 'Producto eliminado de favoritos' });

    } catch (error) {
        console.error('Error al quitar favorito:', error);
        res.status(500).json({ mensaje: 'Error al quitar de favoritos' });
    }
};

module.exports = {
    obtenerPerfil,
    actualizarPerfil,
    obtenerFavoritos,
    agregarFavorito,
    quitarFavorito
};
