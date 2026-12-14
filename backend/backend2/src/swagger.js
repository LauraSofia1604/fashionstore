const swaggerJSDoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',

        info: {
            title: 'FashionStore API',
            version: '1.0.0',
            description: 'API REST para la gestión de una tienda de ropa (MongoDB + Mongoose)'
        },

        servers: [{
            url: 'http://localhost:3001'
        }],

        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            }
        },

        paths: {

            // AUTENTICACIÓN
            '/api/auth/register': {
                post: {
                    summary: 'Registrar usuario',
                    tags: ['Autenticación'],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['nombre', 'email', 'password'],
                                    properties: {
                                        nombre: {
                                            type: 'string',
                                            example: 'Laura'
                                        },
                                        email: {
                                            type: 'string',
                                            example: 'cliente@fashionstore.com'
                                        },
                                        password: {
                                            type: 'string',
                                            example: '123456'
                                        }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        201: {
                            description: 'Usuario registrado correctamente'
                        },
                        400: {
                            description: 'Datos inválidos'
                        }
                    }
                }
            },

            '/api/auth/login': {
                post: {
                    summary: 'Iniciar sesión',
                    tags: ['Autenticación'],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['email', 'password'],
                                    properties: {
                                        email: {
                                            type: 'string',
                                            example: 'admin@fashionstore.com'
                                        },
                                        password: {
                                            type: 'string',
                                            example: 'Admin1234'
                                        }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        200: {
                            description: 'Inicio de sesión exitoso'
                        },
                        401: {
                            description: 'Credenciales incorrectas'
                        }
                    }
                }
            },

            // USUARIOS
            '/api/usuarios/perfil': {
                get: {
                    summary: 'Consultar perfil del usuario',
                    tags: ['Usuarios'],
                    security: [{
                        bearerAuth: []
                    }],
                    responses: {
                        200: {
                            description: 'Perfil obtenido correctamente'
                        },
                        401: {
                            description: 'Token requerido'
                        }
                    }
                },

                put: {
                    summary: 'Actualizar nombre, correo o contraseña',
                    tags: ['Usuarios'],
                    security: [{ bearerAuth: [] }],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        nombre: { type: 'string', example: 'Laura' },
                                        email: { type: 'string', example: 'laura@fashionstore.com' },
                                        password: { type: 'string', example: 'Nueva1234' }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        200: {
                            description: 'Perfil actualizado'
                        },
                        400: {
                            description: 'Datos inválidos o correo duplicado'
                        }
                    }
                }
            },

            // CATEGORÍAS
            '/api/categorias': {
                get: {
                    summary: 'Obtener todas las categorías (público)',
                    tags: ['Categorías'],
                    responses: {
                        200: {
                            description: 'Lista de categorías'
                        }
                    }
                },

                post: {
                    summary: 'Crear categoría',
                    tags: ['Categorías'],
                    security: [{
                        bearerAuth: []
                    }],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        nombre: {
                                            type: 'string',
                                            example: 'Hombres'
                                        },
                                        descripcion: {
                                            type: 'string',
                                            example: 'Ropa para hombre'
                                        }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        201: {
                            description: 'Categoría creada correctamente'
                        },
                        403: {
                            description: 'Acceso denegado'
                        }
                    }
                }
            },

            '/api/categorias/{id}': {
                get: {
                    summary: 'Obtener categoría por ID (público)',
                    tags: ['Categorías'],
                    parameters: [{
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'string'
                        }
                    }],
                    responses: {
                        200: {
                            description: 'Categoría encontrada'
                        },
                        404: {
                            description: 'Categoría no encontrada'
                        }
                    }
                },

                put: {
                    summary: 'Actualizar categoría',
                    tags: ['Categorías'],
                    security: [{
                        bearerAuth: []
                    }],
                    parameters: [{
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'string'
                        }
                    }],
                    responses: {
                        200: {
                            description: 'Categoría actualizada'
                        }
                    }
                },

                delete: {
                    summary: 'Desactivar categoría',
                    tags: ['Categorías'],
                    security: [{
                        bearerAuth: []
                    }],
                    parameters: [{
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'string'
                        }
                    }],
                    responses: {
                        200: {
                            description: 'Categoría desactivada'
                        }
                    }
                }
            },

            // PRODUCTOS
            '/api/productos': {
                get: {
                    summary: 'Obtener productos con búsqueda, filtros y paginación (público)',
                    tags: ['Productos'],
                    parameters: [
                        {
                            name: 'q',
                            in: 'query',
                            description: 'Buscar por nombre o descripción',
                            schema: { type: 'string' },
                            example: 'vestido'
                        },
                        {
                            name: 'categoria',
                            in: 'query',
                            description: 'ID de categoría',
                            schema: { type: 'string' }
                        },
                        {
                            name: 'min',
                            in: 'query',
                            description: 'Precio mínimo',
                            schema: { type: 'number' }
                        },
                        {
                            name: 'max',
                            in: 'query',
                            description: 'Precio máximo',
                            schema: { type: 'number' }
                        },
                        {
                            name: 'orden',
                            in: 'query',
                            description: 'precio_asc | precio_desc | nombre | recientes',
                            schema: { type: 'string' },
                            example: 'precio_asc'
                        },
                        {
                            name: 'pagina',
                            in: 'query',
                            schema: { type: 'integer' },
                            example: 1
                        },
                        {
                            name: 'limite',
                            in: 'query',
                            schema: { type: 'integer' },
                            example: 12
                        },
                        {
                            name: 'destacado',
                            in: 'query',
                            description: 'true para solo productos destacados',
                            schema: { type: 'boolean' }
                        }
                    ],
                    responses: {
                        200: {
                            description: 'Lista de productos'
                        }
                    }
                },

                post: {
                    summary: 'Crear producto',
                    tags: ['Productos'],
                    security: [{
                        bearerAuth: []
                    }],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        nombre: {
                                            type: 'string',
                                            example: 'Camisa Blanca'
                                        },
                                        descripcion: {
                                            type: 'string',
                                            example: 'Camisa elegante'
                                        },
                                        precio: {
                                            type: 'number',
                                            example: 59900
                                        },
                                        stock: {
                                            type: 'integer',
                                            example: 20
                                        },
                                        talla: {
                                            type: 'string',
                                            example: 'M'
                                        },
                                        imagen: {
                                            type: 'string',
                                            example: 'camisa-blanca.jpg'
                                        },
                                        categoriaId: {
                                            type: 'string',
                                            example: '665f1a2b3c4d5e6f7a8b9c0d'
                                        }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        201: {
                            description: 'Producto creado correctamente'
                        }
                    }
                }
            },

            '/api/productos/{id}': {
                get: {
                    summary: 'Obtener producto por ID (público)',
                    tags: ['Productos'],
                    parameters: [{
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'string'
                        }
                    }],
                    responses: {
                        200: {
                            description: 'Producto encontrado'
                        }
                    }
                },

                put: {
                    summary: 'Actualizar producto',
                    tags: ['Productos'],
                    security: [{
                        bearerAuth: []
                    }],
                    parameters: [{
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'string'
                        }
                    }],
                    responses: {
                        200: {
                            description: 'Producto actualizado'
                        }
                    }
                },

                delete: {
                    summary: 'Desactivar producto',
                    tags: ['Productos'],
                    security: [{
                        bearerAuth: []
                    }],
                    parameters: [{
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'string'
                        }
                    }],
                    responses: {
                        200: {
                            description: 'Producto desactivado'
                        }
                    }
                }
            },

            // PRODUCTOS DESTACADOS
            '/api/productos/destacados': {
                get: {
                    summary: 'Obtener productos destacados (público)',
                    tags: ['Productos'],
                    responses: {
                        200: {
                            description: 'Lista de productos destacados'
                        }
                    }
                }
            },

            // RESEÑAS
            '/api/productos/{id}/resenas': {
                get: {
                    summary: 'Consultar reseñas y calificación promedio (público)',
                    tags: ['Reseñas'],
                    parameters: [{
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' }
                    }],
                    responses: {
                        200: {
                            description: 'Reseñas del producto'
                        },
                        404: {
                            description: 'Producto no encontrado'
                        }
                    }
                },

                post: {
                    summary: 'Publicar una reseña (1 a 5 estrellas)',
                    tags: ['Reseñas'],
                    security: [{ bearerAuth: [] }],
                    parameters: [{
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' }
                    }],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['calificacion', 'comentario'],
                                    properties: {
                                        calificacion: {
                                            type: 'integer',
                                            example: 5
                                        },
                                        comentario: {
                                            type: 'string',
                                            example: 'Excelente calidad'
                                        }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        201: {
                            description: 'Reseña publicada'
                        },
                        400: {
                            description: 'Datos inválidos o reseña duplicada'
                        }
                    }
                }
            },

            '/api/productos/{id}/resenas/{resenaId}': {
                delete: {
                    summary: 'Eliminar una reseña propia (o cualquier reseña si eres ADMIN)',
                    tags: ['Reseñas'],
                    security: [{ bearerAuth: [] }],
                    parameters: [
                        {
                            name: 'id',
                            in: 'path',
                            required: true,
                            schema: { type: 'string' }
                        },
                        {
                            name: 'resenaId',
                            in: 'path',
                            required: true,
                            schema: { type: 'string' }
                        }
                    ],
                    responses: {
                        200: {
                            description: 'Reseña eliminada'
                        },
                        403: {
                            description: 'Sin permiso'
                        }
                    }
                }
            },

            // FAVORITOS
            '/api/usuarios/favoritos': {
                get: {
                    summary: 'Listar productos favoritos del usuario',
                    tags: ['Usuarios'],
                    security: [{ bearerAuth: [] }],
                    responses: {
                        200: {
                            description: 'Lista de favoritos'
                        }
                    }
                }
            },

            '/api/usuarios/favoritos/{productoId}': {
                post: {
                    summary: 'Agregar producto a favoritos',
                    tags: ['Usuarios'],
                    security: [{ bearerAuth: [] }],
                    parameters: [{
                        name: 'productoId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' }
                    }],
                    responses: {
                        200: {
                            description: 'Producto agregado'
                        }
                    }
                },

                delete: {
                    summary: 'Quitar producto de favoritos',
                    tags: ['Usuarios'],
                    security: [{ bearerAuth: [] }],
                    parameters: [{
                        name: 'productoId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' }
                    }],
                    responses: {
                        200: {
                            description: 'Producto eliminado de favoritos'
                        }
                    }
                }
            },

            // ADMINISTRACIÓN
            '/api/admin/estadisticas': {
                get: {
                    summary: 'Estadísticas del panel de administración (ADMIN)',
                    tags: ['Administración'],
                    security: [{ bearerAuth: [] }],
                    responses: {
                        200: {
                            description: 'Ventas, pedidos, stock bajo y top productos'
                        },
                        403: {
                            description: 'Acceso denegado'
                        }
                    }
                }
            },

            // CANCELACIÓN DE PEDIDOS
            '/api/pedidos/{id}/cancelar': {
                put: {
                    summary: 'Cancelar pedido propio y restaurar stock',
                    tags: ['Pedidos'],
                    security: [{ bearerAuth: [] }],
                    parameters: [{
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' }
                    }],
                    responses: {
                        200: {
                            description: 'Pedido cancelado'
                        },
                        400: {
                            description: 'El pedido ya no se puede cancelar'
                        }
                    }
                }
            },

            // PEDIDOS
            '/api/pedidos': {
                get: {
                    summary: 'Consultar pedidos',
                    tags: ['Pedidos'],
                    security: [{
                        bearerAuth: []
                    }],
                    responses: {
                        200: {
                            description: 'Lista de pedidos'
                        },
                        401: {
                            description: 'Token requerido'
                        }
                    }
                },

                post: {
                    summary: 'Crear pedido',
                    tags: ['Pedidos'],
                    security: [{
                        bearerAuth: []
                    }],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        direccionEntrega: {
                                            type: 'string',
                                            example: 'Calle 123 #45-67'
                                        },
                                        productos: {
                                            type: 'array',
                                            items: {
                                                type: 'object',
                                                properties: {
                                                    productoId: {
                                                        type: 'string',
                                                        example: '665f1a2b3c4d5e6f7a8b9c0d'
                                                    },
                                                    cantidad: {
                                                        type: 'integer',
                                                        example: 2
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        201: {
                            description: 'Pedido creado correctamente'
                        }
                    }
                }
            },

            '/api/pedidos/{id}': {
                get: {
                    summary: 'Consultar pedido por ID',
                    tags: ['Pedidos'],
                    security: [{
                        bearerAuth: []
                    }],
                    parameters: [{
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'string'
                        }
                    }],
                    responses: {
                        200: {
                            description: 'Pedido encontrado'
                        }
                    }
                },

                put: {
                    summary: 'Actualizar estado del pedido',
                    tags: ['Pedidos'],
                    security: [{
                        bearerAuth: []
                    }],
                    parameters: [{
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'string'
                        }
                    }],
                    requestBody: {
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        estado: {
                                            type: 'string',
                                            example: 'CONFIRMADO'
                                        }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        200: {
                            description: 'Pedido actualizado correctamente'
                        }
                    }
                }
            }
        }
    },

    apis: []
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;