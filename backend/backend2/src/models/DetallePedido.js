const mongoose = require('mongoose');
const opcionesJSON = require('./opcionesJSON');

const detallePedidoSchema = new mongoose.Schema({
    cantidad: {
        type: Number,
        required: true,
        min: 1
    },
    precioUnitario: {
        type: Number,
        required: true,
        min: 0
    },
    subtotal: {
        type: Number,
        required: true,
        min: 0
    },
    pedidoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pedido',
        required: true
    },
    productoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Producto',
        required: true
    }
}, {
    timestamps: true,
    collection: 'detalle_pedidos',
    toJSON: opcionesJSON
});

module.exports = mongoose.model('DetallePedido', detallePedidoSchema);
