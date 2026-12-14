const {
    Usuario,
    Categoria,
    Producto,
    Pedido,
    DetallePedido
} = require('../models');
const { obtenerResumenResenas } = require('./resenaController');

// GET /api/admin/estadisticas
const obtenerEstadisticas = async (req, res) => {
    try {
        const [
            totalProductos,
            totalCategorias,
            totalUsuarios,
            pedidos,
            productosStockBajo,
            resumenResenas
        ] = await Promise.all([
            Producto.countDocuments({}),
            Categoria.countDocuments({}),
            Usuario.countDocuments({}),
            Pedido.find({}).lean(),
            Producto.find({ activo: true, stock: { $lte: 5 } })
                .select('nombre stock')
                .sort({ stock: 1 })
                .lean(),
            obtenerResumenResenas()
        ]);

        const noCancelados = pedidos.filter(pedido => pedido.estado !== 'CANCELADO');
        const ingresos = noCancelados.reduce(
            (total, pedido) => total + Number(pedido.total || 0),
            0
        );

        const pedidosPorEstado = {
            PENDIENTE: 0,
            CONFIRMADO: 0,
            ENVIADO: 0,
            ENTREGADO: 0,
            CANCELADO: 0
        };
        pedidos.forEach(pedido => {
            if (pedidosPorEstado[pedido.estado] !== undefined) {
                pedidosPorEstado[pedido.estado] += 1;
            }
        });

        const agrupado = await DetallePedido.aggregate([
            {
                $group: {
                    _id: '$productoId',
                    unidades: { $sum: '$cantidad' },
                    ingresos: { $sum: '$subtotal' }
                }
            },
            { $sort: { unidades: -1 } },
            { $limit: 5 }
        ]);

        const idsTop = agrupado.map(item => item._id);
        const productosTop = idsTop.length
            ? await Producto.find({ _id: { $in: idsTop } })
                .select('nombre precio imagen')
                .lean()
            : [];
        const nombres = new Map(
            productosTop.map(producto => [String(producto._id), producto])
        );

        const topProductos = agrupado.map(item => {
            const producto = nombres.get(String(item._id));
            return {
                id: String(item._id),
                nombre: producto ? producto.nombre : 'Producto eliminado',
                imagen: producto ? producto.imagen : null,
                unidades: item.unidades,
                ingresos: item.ingresos
            };
        });

        res.json({
            totales: {
                productos: totalProductos,
                categorias: totalCategorias,
                usuarios: totalUsuarios,
                pedidos: pedidos.length
            },
            ventas: {
                ingresos,
                pedidosPorEstado,
                pedidosActivos: noCancelados.length
            },
            alertas: {
                stockBajo: productosStockBajo.map(producto => ({
                    id: String(producto._id),
                    nombre: producto.nombre,
                    stock: producto.stock
                }))
            },
            topProductos,
            resenas: resumenResenas
        });

    } catch (error) {
        console.error('Error al obtener estadísticas:', error);
        res.status(500).json({
            mensaje: 'Error al obtener las estadísticas'
        });
    }
};

module.exports = { obtenerEstadisticas };
