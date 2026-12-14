# INFORME PARA ENTREGAR - FASHIONSTORE

**Asignatura:** Ingeniería Web II  
**Tema:** Contenedores con Docker, MongoDB y Kubernetes - Metodología Scrum  
**Fecha:** 23/11/2026  
**Proyecto:** Individual

## 1. Integrante y Roles
| Nombre Completo | Rol Scrum |
|---|---|
| Laura Sofía Mahecha | Product Owner (PO), Scrum Master (SM) y Development Team |

## 2. Objetivo
Contenerizar la aplicación **FashionStore** (frontend React + Vite, backend Node.js + Express + Mongoose, base de datos **MongoDB**) utilizando Docker multi-etapa, volúmenes, redes, healthchecks, Docker Compose, gestión segura de credenciales y despliegue en **Kubernetes**.

## 3. Arquitectura
La solución se compone de 3 contenedores orquestados con Docker Compose:
- **frontend:** Nginx sirviendo React en puerto 8080 (proxy `/api/` y `/api-docs` -> backend)
- **backend:** Node.js/Express en puerto 3001 (usuario no-root `nodeuser`, healthcheck `/health`)
- **mongo:** MongoDB 7.0 en puerto 27017 (volumen `mongo_data` y healthcheck `mongosh ping`)

Además se incluyen manifiestos de Kubernetes en `k8s/` (Namespace, Secret, ConfigMap, StatefulSet + PVC, Deployments, Services e Ingress).

Ver: `Documentación Scrum/05_Diagrama_Arquitectura.md` y `08_MongoDB_y_Kubernetes.md`.

## 4. Metodología Scrum Aplicada
- **Product Backlog:** `Documentación Scrum/01_Product_Backlog.md`
- **Sprint Backlog (Sprint 1 y 2):** `Documentación Scrum/02_Sprint_Backlog.md`
- **Daily Scrum:** `Documentación Scrum/03_Actas_Daily_Scrum.md` (mínimo 3 actas)
- **Sprint Review y Retrospective:** `Documentación Scrum/04_Sprint_Review_y_Retrospective.md`

## 5. Desarrollo por Ejercicios
| Ejercicio | Actividad | Estado |
|---|---|---|
| 1 | Dockerfile ingenua del backend, medición y análisis | Realizado |
| 2 | Backend multi-etapa con usuario sin privilegios (`nodeuser`) | Realizado |
| 3 | Frontend multi-etapa con Node + Nginx y `nginx.conf` con proxy `/api/` | Realizado |
| 4 | Volúmenes nombrados y prueba de persistencia (actualizado a MongoDB) | Realizado |
| 5 | Docker Compose con red, volumen, healthcheck y `depends_on` con condición | Realizado |
| 6 | `.env.example`, `.gitignore`, `.dockerignore`, secretos y exclusión de credenciales | Realizado |
| 7 | Migración de MySQL/Sequelize a MongoDB/Mongoose + seed inicial | Realizado |
| 8 | Manifiestos de Kubernetes y script de despliegue (`k8s/deploy.ps1`) | Realizado |
| 9 | Funciones adicionales: búsqueda y filtros, destacados, reseñas, favoritos, perfil editable, panel de estadísticas, cancelación de pedidos y carrito persistente | Realizado |
| 10 | Presentación PPTX de 14 diapositivas y guion del expositor | Realizado |

### 5.1 Funcionalidades implementadas en la mejora final

- **Búsqueda y filtros:** `q`, categoría, rango de precio, ordenamiento y paginación con cabeceras `X-Total-Count`, `X-Page` y `X-Total-Pages`.
- **Productos destacados:** campo `destacado` en el modelo y endpoint `/api/productos/destacados` con sección propia en la tienda.
- **Reseñas:** modelo `Resena` con índice único por producto y usuario, calificación de 1 a 5, promedio calculado con agregación de MongoDB y control de permisos para borrar.
- **Favoritos:** arreglo de `ObjectId` en `Usuario` con operaciones `$addToSet` y `$pull`.
- **Perfil editable:** actualización de nombre, correo (validando duplicados) y contraseña hasheada con bcrypt.
- **Estadísticas de administrador:** ingresos, pedidos por estado, top 5 productos vendidos, stock bajo y resumen de reseñas.
- **Cancelación de pedidos propios:** solo en estados `PENDIENTE` o `CONFIRMADO`, restaurando el stock con `$inc`.
- **Experiencia de usuario:** carrito persistente en `localStorage`, notificaciones toast, ficha de producto con reseñas, panel admin y diseño responsive.
- **Imágenes reales:** fotografías de moda almacenadas en `frontend/frontend2/public/images/` y asociadas a cada producto desde `seed.js`; se muestran en catálogo, destacados, hero y ficha de detalle con respaldo si una imagen falla.

### 5.2 Alineación con el temario del curso

La entrega cubre las sesiones del Módulo 1 y Módulo 2 listadas por la cátedra. La matriz completa, con evidencia por sesión, está en `docs/COBERTURA_TEMARIO.md`. Además se añadieron estos soportes:

- `docs/GITFLOW.md`: estrategia de ramas `main`, `develop`, `feature/`, `release/` y `hotfix/`.
- `.github/workflows/ci.yml`: pipeline de GitHub Actions con build de backend, frontend y Docker.
- `postman/FashionStore.postman_collection.json`: colección de 9 peticiones con JWT automático.
- `terraform/`: infraestructura como código en Azure con Key Vault y variables sensibles (documentación en inglés).
- Notas de OAuth 2.1, OWASP Top 10 2023, modelos IaaS/PaaS/SaaS e IA aplicada al testing dentro de `docs/COBERTURA_TEMARIO.md`.

## 6. Resultados y Evidencias
- **Tabla comparativa:** `Documentación Scrum/06_Tabla_Comparativa.md`
- **Evidencias (capturas):** `Documentación Scrum/07_Evidencias.md` + carpeta `evidencias/capturas/` (incluye `FashionStore_fotos_reales.png`)
- **README:** Instrucciones para levantar con `.env.example` y `docker compose up --build`
- **Kubernetes:** `k8s/README.md` con comandos de despliegue local y en nube
- **Presentación:** `Presentacion_FashionStore.pptx` (14 diapositivas) y guion de exposición de 10-12 minutos en `GUION_PRESENTACION.md`
- **Temario:** `docs/COBERTURA_TEMARIO.md`, `docs/GITFLOW.md`, `postman/` y `terraform/`

## 7. Verificación Final
- [ ] `docker compose up --build` levanta los 3 contenedores correctamente
- [ ] `http://localhost:8080` accesible
- [ ] `http://localhost:3001` / `http://localhost:3001/api-docs` funcional
- [ ] MongoDB conectado y con healthcheck `healthy`
- [ ] Persistencia comprobada (sin pérdida de datos tras `docker compose down`)
- [ ] Backend corre con `nodeuser` (no root)
- [ ] Sin contraseñas en Dockerfile optimizado ni en historial
- [ ] `.env` NO incluido en el ZIP
- [ ] `node_modules` NO incluido en el ZIP
- [ ] `kubectl apply -k ./k8s` despliega sin errores (opcional, requiere clúster)

## 8. Conclusión
Se logró contenerizar FashionStore aplicando buenas prácticas: imágenes multi-etapa, usuario sin privilegios, volúmenes para persistencia, red aislada, healthchecks, proxy reverso con Nginx, gestión segura de credenciales y despliegue en Kubernetes. La migración a MongoDB mantuvo la API REST existente y añadió datos iniciales automáticos para facilitar la demostración. La mejora final incorporó funciones de comercio electrónico reales (búsqueda, destacados, reseñas, favoritos, perfil, estadísticas y cancelación de pedidos) y una presentación lista para exponer. Todo el proceso se documentó bajo metodología Scrum.

**Entrega:** `INFORME_Y_ENTREGA_FASHIONSTORE.zip`
