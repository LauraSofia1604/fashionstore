# DIAGRAMA DE ARQUITECTURA - FASHIONSTORE

> Versión final: la base de datos relacional MySQL fue sustituida por **MongoDB** y se añadió despliegue en **Kubernetes**.

## Componentes (Docker Compose)

| Componente | Tecnología | Puerto Interno | Puerto Expuesto | Función |
|---|---|---|---|---|
| **frontend** | React 19 + Vite servido por Nginx | 8080 | 8080 (Host) | Interfaz de usuario. Proxy de `/api/` y `/api-docs` hacia el backend. |
| **backend** | Node.js 20 + Express + Mongoose | 3001 | 3001 (Host) | API REST. Autenticación, productos, categorías, pedidos, usuarios. Swagger en `/api-docs`. |
| **mongo** | MongoDB 7.0 con autenticación | 27017 | 27018 (Host) | Base de datos `fashionstore`. Persistida con volumen nombrado `mongo_data`. |

## Diagrama Conceptual

```
 ┌──────────────────────────────────────────────────────────────┐
 │                          USUARIO                              │
 │                      Navegador Web                            │
 └──────────────────────────────┬───────────────────────────────┘
                                │ http://localhost:8080
                                ▼
                     ┌────────────────────┐
                     │     FRONTEND       │
                     │   Nginx :8080      │
                     │  (React + Vite)    │
                     └─────────┬──────────┘
                               │ /api/*, /api-docs (proxy)
                               ▼
                     ┌────────────────────┐
                     │     BACKEND        │
                     │  Node.js :3001     │
                     │ (Express+Mongoose) │
                     └─────────┬──────────┘
                               │ mongodb://mongo:27017/fashionstore
                               ▼
                     ┌────────────────────┐
                     │       MONGO        │
                     │  MongoDB 7.0       │
                     │   :27017           │
                     └─────────┬──────────┘
                               ▼
                     ┌────────────────────┐
                     │  VOLUMEN NOMBRADO  │
                     │    mongo_data      │
                     └────────────────────┘

              [Red interna: fashion-net (bridge)]
```

## Flujo

1. El usuario accede a `http://localhost:8080`
2. Nginx sirve los archivos estáticos y hace proxy de `/api/` hacia `backend:3001`
3. El backend se conecta a `mongo:27017` con `MONGO_URI` (usuario/contraseña del Secret/.env)
4. Los esquemas de Mongoose crean las colecciones `usuarios`, `categorias`, `productos`, `pedidos` y `detalle_pedidos`
5. El `seed` inicial crea el administrador, categorías y productos de ejemplo (solo si no existen)
6. MongoDB guarda la información en el volumen nombrado `mongo_data`

## Elementos de calidad

- **Red:** `fashion-net` (bridge): comunicación por nombre de servicio
- **Volumen:** `mongo_data`: persistencia de MongoDB
- **Healthcheck:** `mongosh db.adminCommand('ping')` y `/health` del backend
- **depends_on:** backend espera a que `mongo` esté `healthy`
- **.dockerignore:** reduce el contexto de build
- **Multi-etapa:** imágenes optimizadas
- **Usuario no-root:** `nodeuser` en el backend
- **Secretos:** credenciales en `.env` / Kubernetes Secret, nunca en el código

## Despliegue en Kubernetes

```
   Ingress (fashionstore.local)
            │
            ▼
   Service frontend :8080 ── Deployment frontend (Nginx)
            │ /api/*
            ▼
   Service backend :3001  ── Deployment backend (nodeuser)
            │
            ▼
   Service mongo :27017   ── StatefulSet mongo + PVC 2Gi
```

Ver `k8s/README.md` y `Documentación Scrum/08_MongoDB_y_Kubernetes.md`.
