require('dotenv').config();

const bcrypt = require('bcryptjs');
const { Usuario } = require('../models');
const { conectarDB, mongoose } = require('../config/database');

async function crearAdmin() {
    const email = process.env.ADMIN_EMAIL || 'admin@fashionstore.com';

    try {
        await conectarDB();

        const password = await bcrypt.hash(
            process.env.ADMIN_PASSWORD || 'Admin1234',
            10
        );

        const usuario = await Usuario.findOneAndUpdate(
            { email },
            {
                $setOnInsert: {
                    nombre: 'Administrador',
                    email,
                    password,
                    rol: 'ADMIN',
                    activo: true
                }
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        console.log(`ADMIN listo: ${usuario.email} (${usuario.rol})`);
        process.exitCode = 0;

    } catch (error) {
        console.error('Error al crear ADMIN:');
        console.error(error);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
}

if (require.main === module) {
    crearAdmin();
}

module.exports = crearAdmin;
