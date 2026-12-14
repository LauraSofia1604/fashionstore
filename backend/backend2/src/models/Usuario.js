const mongoose = require('mongoose');
const opcionesJSON = require('./opcionesJSON');

const usuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: [true, 'El nombre es obligatorio'],
        trim: true,
        maxlength: 100
    },
    email: {
        type: String,
        required: [true, 'El email es obligatorio'],
        unique: true,
        lowercase: true,
        trim: true,
        maxlength: 150,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'El email no es válido']
    },
    password: {
        type: String,
        required: true
    },
    rol: {
        type: String,
        enum: ['ADMIN', 'CLIENTE'],
        default: 'CLIENTE'
    },
    activo: {
        type: Boolean,
        default: true
    },
    favoritos: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Producto'
    }]
}, {
    timestamps: true,
    collection: 'usuarios',
    toJSON: opcionesJSON
});

module.exports = mongoose.model('Usuario', usuarioSchema);
