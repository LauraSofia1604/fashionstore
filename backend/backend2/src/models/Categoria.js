const mongoose = require('mongoose');
const opcionesJSON = require('./opcionesJSON');

const categoriaSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: [true, 'El nombre de la categoría es obligatorio'],
        unique: true,
        trim: true,
        maxlength: 100
    },
    descripcion: {
        type: String,
        default: ''
    },
    activo: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    collection: 'categorias',
    toJSON: opcionesJSON
});

module.exports = mongoose.model('Categoria', categoriaSchema);
