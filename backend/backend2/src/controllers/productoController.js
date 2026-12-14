const { Producto, Resena } = require('../models');
const { esObjectIdValido } = require('../utils/ids');

const proyeccionCategoria = { nombre: 1 };

const formatearProducto = (producto, stats = new Map()) => {
    const { _id, __v, categoriaId, ...resto } = producto;
    const calificaciones = stats.get(String(_id)) || { promedio: 0, cantidad: 0 };

    return {
        ...resto,
        id: String(_id),
        categoria: categoriaId || null,
        categoriaId: categoriaId ? String(categoriaId._id) : null,
        calificacion: Math.round((calificaciones.promedio || 0) * 10) / 10,
        cantidadResenas: calificaciones.cantidad || 0
    };
};

async function obtenerEstadisticasResenas(productos) {
    const ids = productos.map(producto => producto._id);

    if (ids.length === 0) return new Map();

    const resultados = await Resena.aggregate([
        { $match: { productoId: { $in: ids } } },
        {
            $group: {
                _id: '$productoId',
                promedio: { $avg: '$calificacion' },
                cantidad: { $sum: 1 }
            }
        }
    ]);

    return new Map(resultados.map(item => [String(item._id), item]));
}

function construirFiltro(query) {
    const filtro = {};

    if (query.activo !== 'false') {
        filtro.activo = true;
    }

    if (query.q) {
        const busqueda = String(query.q).trim();
        filtro.$or = [
            { nombre: { $regex: busqueda, $options: 'i' } },
            { descripcion: { $regex: busqueda, $options: 'i' } }
        ];
    }

    if (query.categoria && esObjectIdValido(query.categoria)) {
        filtro.categoriaId = query.categoria;
    }

    const min = Number(query.min);
    const max = Number(query.max);
    if (!Number.isNaN(min) || !Number.isNaN(max)) {
        filtro.precio = {};
        if (!Number.isNaN(min)) filtro.precio.$gte = min;
        if (!Number.isNaN(max)) filtro.precio.$lte = max;
    }

    if (query.destacado === 'true') {
        filtro.destacado = true;
    }

    return filtro;
}

const ordenes = {
    precio_asc: { precio: 1 },
    precio_desc: { precio: -1 },
    nombre: { nombre: 1 },
    recientes: { _id: -1 }
};

// Obtener todos los productos (con búsqueda, filtros y paginación)
const obtenerProductos = async (req, res) => {
    try {
        const filtro = construirFiltro(req.query);
        const pagina = Math.max(1, Number(req.query.pagina) || 1);
        const limite = Math.min(100, Math.max(1, Number(req.query.limite) || 50));
        const orden = ordenes[req.query.orden] || { _id: 1 };

        const [productos, total] = await Promise.all([
            Producto.find(filtro)
                .populate('categoriaId', proyeccionCategoria)
                .sort(orden)
                .skip((pagina - 1) * limite)
                .limit(limite)
                .lean(),
            Producto.countDocuments(filtro)
        ]);

        const stats = await obtenerEstadisticasResenas(productos);

        res.set('X-Total-Count', String(total));
        res.set('X-Page', String(pagina));
        res.set('X-Total-Pages', String(Math.ceil(total / limite)));

        res.json(productos.map(producto => formatearProducto(producto, stats)));

    } catch (error) {
        console.error('Error al obtener productos:', error);

        res.status(500).json({
            mensaje: 'Error al obtener los productos'
        });
    }
};

// Productos destacados
const obtenerDestacados = async (req, res) => {
    try {
        const productos = await Producto.find({ activo: true, destacado: true })
            .populate('categoriaId', proyeccionCategoria)
            .sort({ _id: -1 })
            .limit(6)
            .lean();

        const stats = await obtenerEstadisticasResenas(productos);

        res.json(productos.map(producto => formatearProducto(producto, stats)));

    } catch (error) {
        console.error('Error al obtener destacados:', error);

        res.status(500).json({
            mensaje: 'Error al obtener los productos destacados'
        });
    }
};

// Obtener producto por ID
const obtenerProductoPorId = async (req, res) => {
    try {
        if (!esObjectIdValido(req.params.id)) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        const producto = await Producto.findById(req.params.id)
            .populate('categoriaId', proyeccionCategoria)
            .lean();

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        const stats = await obtenerEstadisticasResenas([producto]);

        res.json(formatearProducto(producto, stats));

    } catch (error) {
        console.error('Error al obtener producto:', error);

        res.status(500).json({
            mensaje: 'Error al obtener el producto'
        });
    }
};

// Crear producto
const crearProducto = async (req, res) => {
    try {
        const {
            nombre, descripcion, precio, stock, talla,
            imagen, categoriaId, destacado
        } = req.body;

        if (!nombre || precio === undefined || stock === undefined) {
            return res.status(400).json({
                mensaje: 'Nombre, precio y stock son obligatorios'
            });
        }

        if (!esObjectIdValido(categoriaId)) {
            return res.status(400).json({
                mensaje: 'La categoría indicada no es válida'
            });
        }

        const producto = await Producto.create({
            nombre, descripcion, precio, stock, talla, imagen,
            destacado: Boolean(destacado),
            categoriaId
        });

        res.status(201).json({
            mensaje: 'Producto creado correctamente',
            producto
        });

    } catch (error) {
        console.error('Error al crear producto:', error);

        res.status(500).json({
            mensaje: 'Error al crear el producto'
        });
    }
};

// Actualizar producto
const actualizarProducto = async (req, res) => {
    try {
        if (!esObjectIdValido(req.params.id)) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        const {
            nombre, descripcion, precio, stock, talla,
            imagen, categoriaId, activo, destacado
        } = req.body;

        const cambios = {};
        if (nombre !== undefined) cambios.nombre = nombre;
        if (descripcion !== undefined) cambios.descripcion = descripcion;
        if (precio !== undefined) cambios.precio = precio;
        if (stock !== undefined) cambios.stock = stock;
        if (talla !== undefined) cambios.talla = talla;
        if (imagen !== undefined) cambios.imagen = imagen;
        if (activo !== undefined) cambios.activo = activo;
        if (destacado !== undefined) cambios.destacado = destacado;

        if (categoriaId !== undefined) {
            if (!esObjectIdValido(categoriaId)) {
                return res.status(400).json({
                    mensaje: 'La categoría indicada no es válida'
                });
            }
            cambios.categoriaId = categoriaId;
        }

        const producto = await Producto.findByIdAndUpdate(
            req.params.id,
            { $set: cambios },
            { new: true, runValidators: true }
        );

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        res.json({
            mensaje: 'Producto actualizado correctamente',
            producto
        });

    } catch (error) {
        console.error('Error al actualizar producto:', error);

        res.status(500).json({
            mensaje: 'Error al actualizar el producto'
        });
    }
};

// Desactivar producto
const eliminarProducto = async (req, res) => {
    try {
        if (!esObjectIdValido(req.params.id)) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        const producto = await Producto.findByIdAndUpdate(
            req.params.id,
            { $set: { activo: false } },
            { new: true }
        );

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        res.json({
            mensaje: 'Producto desactivado correctamente'
        });

    } catch (error) {
        console.error('Error al eliminar producto:', error);

        res.status(500).json({
            mensaje: 'Error al eliminar el producto'
        });
    }
};

module.exports = {
    obtenerProductos,
    obtenerDestacados,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    eliminarProducto
};
