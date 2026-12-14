const mongoose = require('mongoose');
const opcionesJSON = require('./opcionesJSON');

const productoSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: [true, 'El nombre del producto es obligatorio'],
        trim: true,
        maxlength: 150
    },
    descripcion: {
        type: String,
        default: ''
    },
    precio: {
        type: Number,
        required: true,
        min: 0
    },
    stock: {
        type: Number,
        required: true,
        default: 0,
        min: 0
    },
    talla: {
        type: String,
        default: ''
    },
    imagen: {
        type: String,
        default: ''
    },
    activo: {
        type: Boolean,
        default: true
    },
    destacado: {
        type: Boolean,
        default: false
    },
    categoriaId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Categoria',
        required: true
    }
}, {
    timestamps: true,
    collection: 'productos',
    toJSON: opcionesJSON
});

module.exports = mongoose.model('Producto', productoSchema);
