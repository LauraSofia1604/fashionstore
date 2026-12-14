require('dotenv').config();

const app = require('./src/app');
const { conectarDB, mongoose } = require('./src/config/database');
const seed = require('./seed');

const PORT = process.env.PORT || 3001;

async function startServer() {
    try {
        await conectarDB();
        await seed();

        const servidor = app.listen(PORT, '0.0.0.0', () => {
            console.log(`FashionStore funcionando en http://localhost:${PORT}`);
            console.log(`Documentación: http://localhost:${PORT}/api-docs`);
        });

        const cerrar = async (senal) => {
            console.log(`Cerrando servidor por ${senal}...`);
            servidor.close(async () => {
                await mongoose.disconnect();
                process.exit(0);
            });
        };

        process.on('SIGINT', () => cerrar('SIGINT'));
        process.on('SIGTERM', () => cerrar('SIGTERM'));

    } catch (error) {
        console.error('Error al iniciar FashionStore:');
        console.error(error);
        process.exit(1);
    }
}

startServer();
