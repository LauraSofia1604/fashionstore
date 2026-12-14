const {
    Pedido,
    DetallePedido,
    Producto
} = require('../models');
const { esObjectIdValido } = require('../utils/ids');

const ESTADOS_PERMITIDOS = [
    'PENDIENTE',
    'CONFIRMADO',
    'ENVIADO',
    'ENTREGADO',
    'CANCELADO'
];

async function adjuntarDetalles(pedidos) {
    const ids = pedidos.map(pedido => pedido._id);

    if (ids.length === 0) return pedidos;

    const detalles = await DetallePedido.find({ pedidoId: { $in: ids } })
        .populate('productoId', 'nombre precio')
        .sort({ _id: 1 });

    return pedidos.map(pedido => {
        const detallesDelPedido = detalles
            .filter(detalle => String(detalle.pedidoId) === String(pedido._id));

        return {
            ...pedido.toJSON(),
            detalles: detallesDelPedido,
            DetallePedidos: detallesDelPedido
        };
    });
}

// ==========================================
// OBTENER TODOS LOS PEDIDOS
// ==========================================
const obtenerPedidos = async (req, res) => {
    try {
        const filtro = req.usuario.rol === 'ADMIN'
            ? {}
            : { usuarioId: req.usuario.id };

        const pedidos = await Pedido.find(filtro).sort({ _id: -1 });

        res.json(await adjuntarDetalles(pedidos));

    } catch (error) {
        console.error('Error al obtener pedidos:', error);

        res.status(500).json({
            mensaje: 'Error al obtener los pedidos'
        });
    }
};


// ==========================================
// OBTENER PEDIDO POR ID
// ==========================================
const obtenerPedidoPorId = async (req, res) => {
    try {
        if (!esObjectIdValido(req.params.id)) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            });
        }

        const pedido = await Pedido.findById(req.params.id);

        if (!pedido) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            });
        }

        // El CLIENTE solo puede consultar sus propios pedidos
        if (
            req.usuario.rol !== 'ADMIN' &&
            String(pedido.usuarioId) !== String(req.usuario.id)
        ) {
            return res.status(403).json({
                mensaje: 'No tienes permiso para consultar este pedido'
            });
        }

        const [conDetalles] = await adjuntarDetalles([pedido]);

        res.json(conDetalles);

    } catch (error) {
        console.error('Error al obtener pedido:', error);

        res.status(500).json({
            mensaje: 'Error al obtener el pedido'
        });
    }
};


// ==========================================
// CREAR PEDIDO
// ==========================================
const crearPedido = async (req, res) => {
    try {
        const {
            direccionEntrega,
            productos
        } = req.body;

        if (!direccionEntrega ||
            !productos ||
            !Array.isArray(productos) ||
            productos.length === 0
        ) {
            return res.status(400).json({
                mensaje: 'Dirección y productos son obligatorios'
            });
        }

        let total = 0;
        const productosParaActualizar = [];

        // Validar existencia, stock y calcular el total
        for (const item of productos) {
            if (!esObjectIdValido(item.productoId)) {
                return res.status(404).json({
                    mensaje: `Producto ${item.productoId} no encontrado`
                });
            }

            const producto = await Producto.findById(item.productoId);

            if (!producto) {
                return res.status(404).json({
                    mensaje: `Producto ${item.productoId} no encontrado`
                });
            }

            if (!item.cantidad || item.cantidad <= 0) {
                return res.status(400).json({
                    mensaje: 'La cantidad del producto debe ser mayor que cero'
                });
            }

            if (producto.stock < item.cantidad) {
                return res.status(400).json({
                    mensaje: `Stock insuficiente para ${producto.nombre}`
                });
            }

            const subtotal = Number(producto.precio) * Number(item.cantidad);
            total += subtotal;

            productosParaActualizar.push({
                producto,
                cantidad: Number(item.cantidad),
                precioUnitario: producto.precio,
                subtotal
            });
        }

        const pedido = await Pedido.create({
            total,
            estado: 'PENDIENTE',
            direccionEntrega,
            usuarioId: req.usuario.id
        });

        for (const item of productosParaActualizar) {
            await DetallePedido.create({
                pedidoId: pedido._id,
                productoId: item.producto._id,
                cantidad: item.cantidad,
                precioUnitario: item.precioUnitario,
                subtotal: item.subtotal
            });

            await Producto.updateOne(
                { _id: item.producto._id },
                { $inc: { stock: -item.cantidad } }
            );
        }

        res.status(201).json({
            mensaje: 'Pedido creado correctamente',
            pedido: {
                id: pedido.id,
                total: pedido.total,
                estado: pedido.estado,
                direccionEntrega: pedido.direccionEntrega,
                usuarioId: pedido.usuarioId ? String(pedido.usuarioId) : null
            }
        });

    } catch (error) {
        console.error('Error al crear pedido:', error);

        res.status(500).json({
            mensaje: 'Error al crear el pedido'
        });
    }
};


// ==========================================
// ACTUALIZAR ESTADO DEL PEDIDO
// ==========================================
const actualizarPedido = async (req, res) => {
    try {
        const { estado } = req.body;

        if (!ESTADOS_PERMITIDOS.includes(estado)) {
            return res.status(400).json({
                mensaje: 'Estado de pedido no válido'
            });
        }

        if (!esObjectIdValido(req.params.id)) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            });
        }

        const pedido = await Pedido.findByIdAndUpdate(
            req.params.id,
            { $set: { estado } },
            { new: true, runValidators: true }
        );

        if (!pedido) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            });
        }

        res.json({
            mensaje: 'Pedido actualizado correctamente',
            pedido
        });

    } catch (error) {
        console.error('Error al actualizar pedido:', error);

        res.status(500).json({
            mensaje: 'Error al actualizar el pedido'
        });
    }
};


// ==========================================
// CANCELAR PEDIDO PROPIO (DEVUELVE EL STOCK)
// ==========================================
const cancelarPedido = async (req, res) => {
    try {
        if (!esObjectIdValido(req.params.id)) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            });
        }

        const pedido = await Pedido.findById(req.params.id);

        if (!pedido) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            });
        }

        const esDueno = String(pedido.usuarioId) === String(req.usuario.id);
        if (!esDueno && req.usuario.rol !== 'ADMIN') {
            return res.status(403).json({
                mensaje: 'No tienes permiso para cancelar este pedido'
            });
        }

        if (!['PENDIENTE', 'CONFIRMADO'].includes(pedido.estado)) {
            return res.status(400).json({
                mensaje: 'Este pedido ya no se puede cancelar'
            });
        }

        const detalles = await DetallePedido.find({ pedidoId: pedido._id });

        for (const detalle of detalles) {
            await Producto.updateOne(
                { _id: detalle.productoId },
                { $inc: { stock: detalle.cantidad } }
            );
        }

        pedido.estado = 'CANCELADO';
        await pedido.save();

        res.json({
            mensaje: 'Pedido cancelado y stock restaurado',
            pedido
        });

    } catch (error) {
        console.error('Error al cancelar pedido:', error);

        res.status(500).json({
            mensaje: 'Error al cancelar el pedido'
        });
    }
};


module.exports = {
    obtenerPedidos,
    obtenerPedidoPorId,
    crearPedido,
    actualizarPedido,
    cancelarPedido
};
