require('dotenv').config();

const bcrypt = require('bcryptjs');
const { conectarDB, mongoose } = require('./src/config/database');
const { Usuario, Categoria, Producto, Resena } = require('./src/models');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@fashionstore.com';
const CLIENTE_EMAIL = process.env.CLIENTE_EMAIL || 'cliente@fashionstore.com';

// Imágenes locales servidas por el frontend (Vite/Nginx) en /images/*
const IMAGENES = {
    'Vestido floral midi': '/images/vestido-floral.jpg',
    'Blazer oversize': '/images/blazer-oversize.jpg',
    'Camisa casual': '/images/camisa-casual.jpg',
    'Jeans slim fit': '/images/jeans-slim.jpg',
    'Sudadera infantil': '/images/sudadera-infantil.jpg',
    'Bolso tote': '/images/bolso-tote.jpg'
};

const CATEGORIAS = [
    { nombre: 'Mujer', descripcion: 'Ropa y accesorios para mujer' },
    { nombre: 'Hombre', descripcion: 'Ropa y accesorios para hombre' },
    { nombre: 'Niños', descripcion: 'Ropa infantil' },
    { nombre: 'Accesorios', descripcion: 'Bolsos, cinturones y más' }
];

async function seed() {
    const [passwordHash, clienteHash] = await Promise.all([
        bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin1234', 10),
        bcrypt.hash(process.env.CLIENTE_PASSWORD || 'Cliente1234', 10)
    ]);

    const admin = await Usuario.findOneAndUpdate(
        { email: ADMIN_EMAIL },
        {
            $setOnInsert: {
                nombre: 'Administrador',
                email: ADMIN_EMAIL,
                password: passwordHash,
                rol: 'ADMIN',
                activo: true
            }
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const cliente = await Usuario.findOneAndUpdate(
        { email: CLIENTE_EMAIL },
        {
            $setOnInsert: {
                nombre: 'Cliente demo',
                email: CLIENTE_EMAIL,
                password: clienteHash,
                rol: 'CLIENTE',
                activo: true
            }
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const categorias = [];

    for (const datos of CATEGORIAS) {
        const categoria = await Categoria.findOneAndUpdate(
            { nombre: datos.nombre },
            { $setOnInsert: datos },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        categorias.push(categoria);
    }

    let productos = await Producto.find({});

    if (productos.length === 0) {
        productos = await Producto.insertMany([
            {
                nombre: 'Vestido floral midi',
                descripcion: 'Vestido ligero con estampado floral',
                imagen: '/images/vestido-floral.jpg',
                precio: 189000,
                stock: 15,
                talla: 'M',
                activo: true,
                destacado: true,
                categoriaId: categorias[0]._id
            },
            {
                nombre: 'Blazer oversize',
                descripcion: 'Blazer de lino para ocasiones especiales',
                imagen: '/images/blazer-oversize.jpg',
                precio: 259000,
                stock: 8,
                talla: 'L',
                activo: true,
                destacado: true,
                categoriaId: categorias[0]._id
            },
            {
                nombre: 'Camisa casual',
                descripcion: 'Camisa de algodón de manga larga',
                imagen: '/images/camisa-casual.jpg',
                precio: 119000,
                stock: 20,
                talla: 'M',
                activo: true,
                categoriaId: categorias[1]._id
            },
            {
                nombre: 'Jeans slim fit',
                descripcion: 'Jeans elásticos de corte moderno',
                imagen: '/images/jeans-slim.jpg',
                precio: 149000,
                stock: 4,
                talla: '32',
                activo: true,
                categoriaId: categorias[1]._id
            },
            {
                nombre: 'Sudadera infantil',
                descripcion: 'Sudadera cómoda para niños',
                imagen: '/images/sudadera-infantil.jpg',
                precio: 99000,
                stock: 10,
                talla: '8',
                activo: true,
                categoriaId: categorias[2]._id
            },
            {
                nombre: 'Bolso tote',
                descripcion: 'Bolso amplio de material reciclado',
                imagen: '/images/bolso-tote.jpg',
                precio: 139000,
                stock: 6,
                talla: 'Única',
                activo: true,
                destacado: true,
                categoriaId: categorias[3]._id
            }
        ]);
    }

    // Mantener las imágenes actualizadas también en bases de datos ya sembradas.
    for (const [nombre, imagen] of Object.entries(IMAGENES)) {
        await Producto.updateOne({ nombre }, { $set: { imagen } });
    }
    productos = await Producto.find({});

    // Reseñas de ejemplo: se insertan solo si faltan, para que el seed sea idempotente.
    const reseñasDemo = [
        {
            productoId: productos[0]._id,
            usuarioId: cliente._id,
            calificacion: 5,
            comentario: 'Muy buena caída y el estampado es precioso. Repetiría sin duda.'
        },
        {
            productoId: productos[1]._id,
            usuarioId: cliente._id,
            calificacion: 4,
            comentario: 'La tela es fresca y el corte queda muy bien, algo amplio de hombros.'
        },
        {
            productoId: productos[5]._id,
            usuarioId: admin._id,
            calificacion: 5,
            comentario: 'Gran capacidad y un material reciclado con muy buena terminación.'
        }
    ].filter(resena => resena.productoId);

    for (const datos of reseñasDemo) {
        await Resena.findOneAndUpdate(
            { productoId: datos.productoId, usuarioId: datos.usuarioId },
            { $setOnInsert: datos },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
    }

    console.log('Datos iniciales de FashionStore listos (MongoDB)');
}

if (require.main === module) {
    conectarDB()
        .then(seed)
        .catch(error => {
            console.error('Error al sembrar la base de datos:', error);
            process.exitCode = 1;
        })
        .finally(() => mongoose.disconnect());
}

module.exports = seed;
