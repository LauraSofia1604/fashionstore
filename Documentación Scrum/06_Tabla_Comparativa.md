# TABLA COMPARATIVA - EJERCICIO 1 VS EJERCICIO 2 | FASHIONSTORE

**Proyecto:** Laura Sofía Mahecha  
**Fecha:** [DD/MM/AAAA]

## Comparación Backend

| Concepto a Medir | Imagen Ingenua (`backend/Dockerfile.ingenuo`) | Imagen Optimizada (`backend/Dockerfile` Multi-etapa) |
|---|---|---|
| **Tamaño de la imagen (`docker image ls`)** | [Ej: 900 - 1100 MB] | [Ej: 150 - 250 MB] |
| **Tiempo de reconstrucción al cambiar código (segundos)** | [Ej: 40 - 70 seg] (Copia todo y reinstala) | [Ej: 2 - 6 seg] (Aprovecha caché) |
| **Número de capas (`docker history`)** | [Ej: 10 - 14 capas] | [Ej: 8 - 12 capas] |
| **Usuario del proceso (`docker run --rm <imagen> whoami`)** | `root` | `nodeuser` |
| **¿Aparece la contraseña en la imagen?** | **SÍ** - `ENV DB_PASSWORD=...` visible | **NO** - Se pasa por `.env` / variables de entorno |
| **Imagen base utilizada** | `node:latest` (No reproducible) | `node:20-alpine` (Fija, liviana) |
| **Multi-etapa** | No | Sí (deps + builder + runtime) |
| **Usuario sin privilegios** | No | Sí (`nodeuser`) |
| **.dockerignore usado** | No | Sí |

## Análisis

### Problemas en imagen ingenua
1. `node:latest` no es reproducible
2. Copia todo antes de instalar dependencias (rompe caché)
3. Expone contraseña con `ENV`
4. Ejecuta como `root`
5. Imagen muy pesada
6. Mayor superficie de ataque

### Mejoras con imagen optimizada
1. Menor tamaño con `alpine`
2. Mejor uso de caché (`package*.json` primero)
3. Usuario no-root
4. Sin credenciales hardcodeadas
5. Multi-etapa
6. Más segura y eficiente

## Comandos para medición

```bash
# Construir
docker build -f backend/Dockerfile.ingenuo -t fashionstore-backend:ingenua ./backend
docker build -t fashionstore-backend:optimizada ./backend

# Comparar
docker image ls | grep fashionstore
docker history fashionstore-backend:ingenua
docker history fashionstore-backend:optimizada

# Seguridad
docker run --rm fashionstore-backend:ingenua whoami
docker run --rm fashionstore-backend:optimizada whoami
docker history --no-trunc fashionstore-backend:ingenua | grep DB_PASSWORD
docker run --rm fashionstore-backend:ingenua env | grep DB_PASSWORD
```
