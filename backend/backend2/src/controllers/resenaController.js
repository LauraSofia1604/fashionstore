const { Producto, Resena } = require('../models');
const { esObjectIdValido } = require('../utils/ids');

const formatearResena = (resena) => {
    const usuario = resena.usuarioId;

    return {
        id: String(resena._id),
        calificacion: resena.calificacion,
        comentario: resena.comentario,
        usuario: usuario && usuario.nombre
            ? { id: String(usuario._id), nombre: usuario.nombre }
            : null,
        fecha: resena.createdAt
    };
};

// GET /api/productos/:id/resenas
const obtenerResenas = async (req, res) => {
    try {
        if (!esObjectIdValido(req.params.id)) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        const producto = await Producto.findById(req.params.id).select('nombre');
        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        const resenas = await Resena.find({ productoId: req.params.id })
            .populate('usuarioId', 'nombre')
            .sort({ createdAt: -1 })
            .lean();

        const cantidad = resenas.length;
        const suma = resenas.reduce((total, item) => total + item.calificacion, 0);

        res.json({
            promedio: cantidad ? Math.round((suma / cantidad) * 10) / 10 : 0,
            cantidad,
            resenas: resenas.map(formatearResena)
        });

    } catch (error) {
        console.error('Error al obtener reseñas:', error);
        res.status(500).json({ mensaje: 'Error al obtener las reseñas' });
    }
};

// POST /api/productos/:id/resenas
const crearResena = async (req, res) => {
    try {
        if (!esObjectIdValido(req.params.id)) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        const producto = await Producto.findById(req.params.id).select('nombre');
        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        const calificacion = Number(req.body.calificacion);
        const comentario = String(req.body.comentario || '').trim();

        if (!Number.isInteger(calificacion) || calificacion < 1 || calificacion > 5) {
            return res.status(400).json({
                mensaje: 'La calificación debe ser un número entero entre 1 y 5'
            });
        }

        if (comentario.length < 3 || comentario.length > 500) {
            return res.status(400).json({
                mensaje: 'El comentario debe tener entre 3 y 500 caracteres'
            });
        }

        const resena = await Resena.create({
            productoId: req.params.id,
            usuarioId: req.usuario.id,
            calificacion,
            comentario
        });

        await resena.populate('usuarioId', 'nombre');

        res.status(201).json({
            mensaje: 'Reseña publicada correctamente',
            resena: formatearResena(resena)
        });

    } catch (error) {
        // El índice único { productoId, usuarioId } evita reseñas duplicadas.
        if (error && error.code === 11000) {
            return res.status(400).json({
                mensaje: 'Ya publicaste una reseña para este producto'
            });
        }

        console.error('Error al crear reseña:', error);
        res.status(500).json({ mensaje: 'Error al publicar la reseña' });
    }
};

// DELETE /api/productos/:id/resenas/:resenaId
const eliminarResena = async (req, res) => {
    try {
        if (!esObjectIdValido(req.params.id) || !esObjectIdValido(req.params.resenaId)) {
            return res.status(404).json({ mensaje: 'Reseña no encontrada' });
        }

        const resena = await Resena.findById(req.params.resenaId);

        if (!resena || String(resena.productoId) !== String(req.params.id)) {
            return res.status(404).json({ mensaje: 'Reseña no encontrada' });
        }

        const esDueno = String(resena.usuarioId) === String(req.usuario.id);
        if (!esDueno && req.usuario.rol !== 'ADMIN') {
            return res.status(403).json({
                mensaje: 'No tienes permiso para eliminar esta reseña'
            });
        }

        await Resena.deleteOne({ _id: resena._id });

        res.json({ mensaje: 'Reseña eliminada correctamente' });

    } catch (error) {
        console.error('Error al eliminar reseña:', error);
        res.status(500).json({ mensaje: 'Error al eliminar la reseña' });
    }
};

// Estadísticas de valoración usadas por el dashboard (agregación directa).
const obtenerResumenResenas = async () => {
    const [resultado] = await Resena.aggregate([
        {
            $group: {
                _id: null,
                total: { $sum: 1 },
                promedio: { $avg: '$calificacion' }
            }
        }
    ]);

    return {
        total: resultado ? resultado.total : 0,
        promedio: resultado
            ? Math.round(resultado.promedio * 10) / 10
            : 0
    };
};

module.exports = {
    obtenerResenas,
    crearResena,
    eliminarResena,
    obtenerResumenResenas
};
