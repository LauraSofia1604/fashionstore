const mongoose = require('mongoose');
const opcionesJSON = require('./opcionesJSON');

const resenaSchema = new mongoose.Schema({
    productoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Producto',
        required: true
    },
    usuarioId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    calificacion: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    comentario: {
        type: String,
        required: true,
        trim: true,
        maxlength: 500
    }
}, {
    timestamps: true,
    collection: 'resenas',
    toJSON: opcionesJSON
});

// Un usuario solo puede opinar una vez por producto.
resenaSchema.index({ productoId: 1, usuarioId: 1 }, { unique: true });

module.exports = mongoose.model('Resena', resenaSchema);
