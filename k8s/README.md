# FashionStore en Kubernetes

Manifiestos para desplegar la misma aplicación en un clúster de Kubernetes (local o en la nube).

## Componentes

| Recurso | Nombre | Descripción |
|---|---|---|
| Namespace | `fashionstore` | Aislamiento del proyecto |
| Secret | `fashionstore-secret` | `MONGO_URI`, usuario/contraseña de Mongo, JWT y admin |
| ConfigMap | `fashionstore-config` | Puertos, entorno, expiración JWT |
| StatefulSet + PVC | `mongo` | MongoDB 7 con volumen persistente de 2 Gi |
| Deployment + Service | `backend` | API Node.js en `:3001` con probes `/health` |
| Deployment + Service | `frontend` | React/Nginx en `:8080` con proxy `/api` |
| Ingress | `fashionstore-ingress` | `fashionstore.local` -> frontend |

## Opción A: un solo comando (recomendado)

Desde la raíz del proyecto, con Docker, kubectl y un clúster local funcionando:

```powershell
# Minikube
.\k8s\deploy.ps1 -Build -Cluster minikube

# kind
.\k8s\deploy.ps1 -Build -Cluster kind
```

El script lee el `.env`, crea el Secret con esos valores y aplica todos los manifiestos.

## Opción B: paso a paso

```powershell
# 1) Construir imágenes
docker build -t fashionstore-backend:latest ./backend/backend2
docker build -t fashionstore-frontend:latest ./frontend/frontend2

# 2) Cargarlas en el clúster local (omitir si usas un registry remoto)
minikube image load fashionstore-backend:latest
minikube image load fashionstore-frontend:latest

# 3) Desplegar (el Secret de ejemplo usa credenciales de desarrollo)
kubectl apply -k ./k8s

# 4) Verificar
kubectl -n fashionstore get pods
kubectl -n fashionstore get svc
kubectl -n fashionstore logs -f deploy/fashionstore-backend
```

## Acceso

Con Ingress (necesitas el addon de nginx instalado):

```powershell
minikube addons enable ingress
# Agrega al archivo hosts: 127.0.0.1  fashionstore.local
# Luego:
minikube tunnel
```

Sin Ingress, con port-forward:

```powershell
kubectl -n fashionstore port-forward svc/frontend 8080:8080
```

Abre http://localhost:8080 y http://localhost:8080/api-docs.

## Credenciales iniciales

- Admin: `admin@fashionstore.com` / `Admin1234` (configurable con `ADMIN_PASSWORD` en el Secret).

## Producción / nube

- Cambia los valores de `k8s/secret.yaml` (o usa el script con un `.env` seguro).
- Sustituye `image: ...:latest` por una tag versionada y un registry (ACR, ECR, GCR...).
- Usa un Ingress con TLS (cert-manager) y un StorageClass con cifrado.
- Añade HorizontalPodAutoscaler al backend si lo escalas a más de 1 réplica.
