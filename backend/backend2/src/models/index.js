const Usuario = require('./Usuario');
const Categoria = require('./Categoria');
const Producto = require('./Producto');
const Pedido = require('./Pedido');
const DetallePedido = require('./DetallePedido');
const Resena = require('./Resena');

// En MongoDB las relaciones se resuelven con ObjectId + populate()
// en los controladores, por lo que no hay asociaciones Sequelize.

module.exports = {
    Usuario,
    Categoria,
    Producto,
    Pedido,
    DetallePedido,
    Resena
};
