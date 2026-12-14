const mongoose = require('mongoose');
require('dotenv').config();

// En Docker/Kubernetes MONGO_URI apunta al servicio "mongo".
// En local se puede usar mongodb://localhost:27017/fashionstore
const MONGO_URI = process.env.MONGO_URI ||
    'mongodb://localhost:27017/fashionstore';

async function conectarDB() {
    mongoose.set('strictQuery', true);

    await mongoose.connect(MONGO_URI, {
        serverSelectionTimeoutMS: 15000
    });

    console.log('MongoDB conectado correctamente');
    return mongoose.connection;
}

module.exports = { conectarDB, mongoose, MONGO_URI };
