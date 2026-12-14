# FashionStore

Tienda de ropa en línea con catálogo, carrito, pedidos, reseñas y panel de administración. Corre en contenedores con Docker Compose y tiene manifiestos para desplegarla en Kubernetes.

Proyecto individual de la asignatura Ingeniería Web II, Universidad Manuela Beltrán (2026), trabajado con Scrum.

![Página de inicio de FashionStore](docs/img/fashionstore-inicio.png)

## Tecnologías

- **Frontend:** React 19 y Vite, servido con Nginx
- **Backend:** Node.js 20, Express y Mongoose, con autenticación JWT y documentación Swagger
- **Base de datos:** MongoDB 7.0
- **Infraestructura:** Docker (imágenes multietapa), Docker Compose, Kubernetes, Terraform y GitHub Actions

## Funcionalidades

**Tienda**
- Catálogo con búsqueda, filtros por categoría y precio, orden y paginación.
- Productos destacados y ficha de producto con reseñas y calificación promedio.
- Carrito que se guarda en el navegador y compra con control de stock.

**Usuarios**
- Registro e inicio de sesión con roles de administrador y cliente.
- Favoritos, perfil editable e historial de pedidos, con opción de cancelar pedidos propios.
- Reseñas de 1 a 5 estrellas, una por usuario y producto.

**Administración**
- Panel con ingresos, pedidos por estado, productos más vendidos y alertas de stock bajo.
- Gestión de categorías, productos y estados de pedidos.

## Cómo ejecutarlo

Necesitas Docker Desktop o Docker Engine con Compose v2.

```bash
cp .env.example .env      # en Windows: copy .env.example .env
# Cambia en .env las contraseñas y JWT_SECRET
docker compose up --build
```

- Tienda: http://localhost:8080
- API: http://localhost:3001
- Documentación de la API (Swagger): http://localhost:3001/api-docs

Al iniciar por primera vez se cargan categorías y productos de ejemplo, y se crea un usuario administrador con los datos `ADMIN_EMAIL` y `ADMIN_PASSWORD` de tu `.env`.

### Sin Docker

```bash
# Backend (necesita MongoDB en localhost:27017)
cd backend/backend2
npm install
npm start

# Frontend, en otra terminal
cd frontend/frontend2
npm install
npm run dev
```

El backend lee la cadena de conexión de la variable `MONGO_URI`. En desarrollo, Vite redirige `/api` al backend en el puerto 3001.

### Kubernetes

```bash
kubectl apply -k ./k8s
kubectl -n fashionstore port-forward svc/frontend 8080:8080
```

Más detalles en [k8s/README.md](k8s/README.md).

## API principal

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/productos` | Catálogo con filtros (`q`, `categoria`, `min`, `max`, `orden`, `pagina`, `limite`) |
| GET | `/api/productos/destacados` | Productos destacados |
| GET, POST | `/api/productos/:id/resenas` | Ver o publicar reseñas |
| GET, PUT | `/api/usuarios/perfil` | Ver o editar el perfil |
| POST, DELETE | `/api/usuarios/favoritos/:productoId` | Agregar o quitar favoritos |
| PUT | `/api/pedidos/:id/cancelar` | Cancelar un pedido propio |
| GET | `/api/admin/estadisticas` | Estadísticas del panel de administración |

La lista completa está en Swagger y en la colección de Postman (`postman/`).

## Estructura

```
backend/backend2/     API (Express + Mongoose)
frontend/frontend2/   tienda (React + Vite)
k8s/                  manifiestos de Kubernetes
terraform/            ejemplo de infraestructura como código
postman/              colección para probar la API
docs/                 Git Flow, cobertura del temario y entrega académica
Documentación Scrum/  backlog, sprints, dailies y retrospectiva
docker-compose.yml
```

## Seguridad

- El backend corre con un usuario sin privilegios (`nodeuser`).
- Las contraseñas y secretos van en `.env`, que no se sube al repositorio.
- Cada servicio tiene su `.dockerignore`, healthcheck y red aislada.

## Autora

Laura Sofía Mahecha, estudiante de Ingeniería de Software. Hice el proyecto completo: producto, Scrum y desarrollo.
