const mongoose = require('mongoose');
const opcionesJSON = require('./opcionesJSON');

const pedidoSchema = new mongoose.Schema({
    total: {
        type: Number,
        default: 0,
        min: 0
    },
    estado: {
        type: String,
        enum: ['PENDIENTE', 'CONFIRMADO', 'ENVIADO', 'ENTREGADO', 'CANCELADO'],
        default: 'PENDIENTE'
    },
    direccionEntrega: {
        type: String,
        required: [true, 'La dirección de entrega es obligatoria'],
        trim: true
    },
    usuarioId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    }
}, {
    timestamps: true,
    collection: 'pedidos',
    toJSON: opcionesJSON
});

module.exports = mongoose.model('Pedido', pedidoSchema);
