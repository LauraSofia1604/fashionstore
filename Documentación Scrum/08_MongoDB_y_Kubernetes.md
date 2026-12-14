# MONGODB Y KUBERNETES - FASHIONSTORE

## 1. Motivación

La versión inicial usaba MySQL + Sequelize. Para completar la entrega se migró la persistencia a **MongoDB** (base de datos de documentos) y se añadió un manifiesto de despliegue en **Kubernetes**, manteniendo la misma API REST y el mismo frontend.

## 2. Cambios realizados

### Base de datos
| Antes | Ahora |
|---|---|
| MySQL 8.0 + Sequelize | MongoDB 7.0 + Mongoose 8 |
| `db:3306`, volumen `db_data` | `mongo:27017`, volumen `mongo_data` |
| Modelos SQL con FK | Esquemas con `ObjectId` y `populate()` |
| IDs enteros autoincrementales | ObjectId (expuesto al frontend como `id`) |
| `mysqladmin ping` | `mongosh db.adminCommand('ping')` |

### Backend
- `src/config/database.js`: conexión con `mongoose.connect(MONGO_URI)`.
- `src/models/*`: esquemas de Mongoose con `timestamps` y `toJSON` que expone `id`.
- Controladores adaptados a `find`, `findById`, `populate`, `findByIdAndUpdate` y `$inc` para el stock.
- `seed.js`: datos iniciales idempotentes (admin, 4 categorías y 6 productos).
- `/health`: endpoint para healthchecks de Docker y Kubernetes.
- Cierre graceful con `SIGINT`/`SIGTERM`.

### Frontend
- `API_URL = ''`: usa el mismo origen; Nginx hace de proxy de `/api` y `/api-docs`.
- Vite tiene un proxy local para desarrollo con `npm run dev`.
- El catálogo se carga sin necesidad de iniciar sesión.

### Docker
- Corrección crítica: los contextos de build ahora apuntan a `backend/backend2` y `frontend/frontend2` (antes apuntaban a carpetas vacías).
- Dockerfile multi-etapa en cada contexto, `.dockerignore` y healthchecks.
- `proxy_pass http://backend:3001` sin barra final para no perder `/api/`.

### Kubernetes (`k8s/`)
- `namespace.yaml`, `configmap.yaml`, `secret.yaml`
- `mongodb.yaml`: Service headless + StatefulSet + PVC
- `backend.yaml` y `frontend.yaml`: Deployment + Service + probes
- `ingress.yaml`, `kustomization.yaml`, `deploy.ps1`

## 3. Verificación

```powershell
# Docker
docker compose config
docker compose up --build -d
docker compose ps
curl http://localhost:8080
curl http://localhost:3001/api/productos
curl http://localhost:3001/api-docs

# Persistencia
docker compose down
docker compose up -d
# Los productos siguen ahí

# Kubernetes (con clúster local)
kubectl apply -k ./k8s
kubectl -n fashionstore rollout status deploy/fashionstore-backend
kubectl -n fashionstore get pvc
```

## 4. Seguridad

- Credenciales en `.env` (ignorado por git) y en Kubernetes Secret.
- Sin contraseñas en los Dockerfiles ni en el código fuente.
- Backend ejecutado con el usuario `nodeuser` (UID 1001).
- Red aislada `fashion-net` en Docker; ClusterIP + Namespace en Kubernetes.
