const { Categoria, Producto } = require('../models');
const { esObjectIdValido } = require('../utils/ids');

// Obtener todas las categorías
const obtenerCategorias = async (req, res) => {
    try {
        const categorias = await Categoria.find().sort({ _id: 1 });

        res.json(categorias);

    } catch (error) {
        console.error('Error al obtener categorías:', error);

        res.status(500).json({
            mensaje: 'Error al obtener las categorías'
        });
    }
};

// Obtener una categoría por ID
const obtenerCategoriaPorId = async (req, res) => {
    try {
        if (!esObjectIdValido(req.params.id)) {
            return res.status(404).json({
                mensaje: 'Categoría no encontrada'
            });
        }

        const categoria = await Categoria.findById(req.params.id);

        if (!categoria) {
            return res.status(404).json({
                mensaje: 'Categoría no encontrada'
            });
        }

        res.json(categoria);

    } catch (error) {
        console.error('Error al obtener categoría:', error);

        res.status(500).json({
            mensaje: 'Error al obtener la categoría'
        });
    }
};

// Crear categoría
const crearCategoria = async (req, res) => {
    try {
        const { nombre, descripcion } = req.body;

        if (!nombre) {
            return res.status(400).json({
                mensaje: 'El nombre de la categoría es obligatorio'
            });
        }

        const existe = await Categoria.findOne({ nombre: String(nombre).trim() });

        if (existe) {
            return res.status(409).json({
                mensaje: 'La categoría ya existe'
            });
        }

        const categoria = await Categoria.create({ nombre, descripcion });

        res.status(201).json({
            mensaje: 'Categoría creada correctamente',
            categoria
        });

    } catch (error) {
        console.error('Error al crear categoría:', error);

        res.status(500).json({
            mensaje: 'Error al crear la categoría'
        });
    }
};

// Actualizar categoría
const actualizarCategoria = async (req, res) => {
    try {
        if (!esObjectIdValido(req.params.id)) {
            return res.status(404).json({
                mensaje: 'Categoría no encontrada'
            });
        }

        const { nombre, descripcion, activo } = req.body;

        const cambios = {};
        if (nombre !== undefined) cambios.nombre = nombre;
        if (descripcion !== undefined) cambios.descripcion = descripcion;
        if (activo !== undefined) cambios.activo = activo;

        const categoria = await Categoria.findByIdAndUpdate(
            req.params.id,
            { $set: cambios },
            { new: true, runValidators: true }
        );

        if (!categoria) {
            return res.status(404).json({
                mensaje: 'Categoría no encontrada'
            });
        }

        res.json({
            mensaje: 'Categoría actualizada correctamente',
            categoria
        });

    } catch (error) {
        console.error('Error al actualizar categoría:', error);

        res.status(500).json({
            mensaje: 'Error al actualizar la categoría'
        });
    }
};

// Desactivar categoría
const eliminarCategoria = async (req, res) => {
    try {
        if (!esObjectIdValido(req.params.id)) {
            return res.status(404).json({
                mensaje: 'Categoría no encontrada'
            });
        }

        const categoria = await Categoria.findByIdAndUpdate(
            req.params.id,
            { $set: { activo: false } },
            { new: true }
        );

        if (!categoria) {
            return res.status(404).json({
                mensaje: 'Categoría no encontrada'
            });
        }

        await Producto.updateMany(
            { categoriaId: categoria._id },
            { $set: { activo: false } }
        );

        res.json({
            mensaje: 'Categoría desactivada correctamente'
        });

    } catch (error) {
        console.error('Error al eliminar categoría:', error);

        res.status(500).json({
            mensaje: 'Error al eliminar la categoría'
        });
    }
};

module.exports = {
    obtenerCategorias,
    obtenerCategoriaPorId,
    crearCategoria,
    actualizarCategoria,
    eliminarCategoria
};
