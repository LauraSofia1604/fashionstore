# Cobertura del temario — FashionStore

Este documento relaciona cada sesión del curso con la evidencia concreta que existe en la entrega. La lista compartida no incluye la **Sesión 8**, por lo que no se mapea aquí.

## Matriz de cobertura

| Sesión | Tema | Estado | Evidencia en el proyecto |
|---|---|---|---|
| M1-1 | Full-stack: cliente-servidor con Node.js/Express y Django | **Cubierto con Node/Express** | `backend/backend2/src/app.js`, `server.js`; Django se aborda como comparativa conceptual en este documento. |
| M1-2 | APIs REST modernas y OpenAPI 3.0 | **Completo** | `backend/backend2/src/swagger.js`, `/api-docs`, `README.md`. |
| M1-3 | Integración backend-frontend desde React | **Completo** | `frontend/frontend2/src/App.jsx` consume la API con `fetch`; React + Vite. |
| M1-4 | Persistencia y ORM (Sequelize / Django ORM) | **Parcial / migrado** | El proyecto inicial usaba MySQL + Sequelize; la entrega final usa MongoDB + Mongoose. Comparativa en `Documentación Scrum/08_MongoDB_y_Kubernetes.md`. |
| M1-5 | OAuth 2.1 y JWT | **JWT completo / OAuth comparativo** | `jsonwebtoken`, middleware `auth` y `role`; flujo OAuth 2.1 explicado más abajo. |
| M1-6 | Seguridad web: inyección SQL, XSS, CSRF, OWASP Top 10 2023 | **Completo** | `helmet`, `express-validator`, bcrypt, roles y mapeo OWASP más abajo. |
| M1-7 | Pruebas y documentación con Postman/Swagger; IA generativa aplicada al testing | **Completo** | `postman/FashionStore.postman_collection.json`, `smoke-full.js`, Swagger, notas de IA más abajo. |
| M2-9 | Cloud: IaaS, PaaS, SaaS (AWS, GCP, Azure) | **Completo** | Sección "Modelos de nube" más abajo y ejemplo Azure en `terraform/`. |
| M2-10 | Docker: imágenes, volúmenes y Compose | **Completo** | `backend/backend2/Dockerfile`, `frontend/frontend2/Dockerfile`, `docker-compose.yml`. |
| M2-11 | Kubernetes: pods, servicios y despliegues | **Completo** | `k8s/*.yaml`, `k8s/deploy.ps1`, `k8s/README.md`. |
| M2-12 | Git/GitHub y GitFlow | **Estrategia documentada** | `docs/GITFLOW.md`. El ZIP no incluye el historial `.git` para no exponer secretos. |
| M2-13 | CI/CD con GitHub Actions | **Completo** | `.github/workflows/ci.yml`. |
| M2-14 | Terraform + secrets management (en inglés) | **Completo** | `terraform/README.md`, `main.tf`, `variables.tf`, `outputs.tf`. |

---

## Sesión 1 — Arquitectura cliente-servidor

La aplicación sigue una arquitectura de **tres capas**:

1. **Cliente:** React + Vite en `frontend/frontend2`.
2. **API:** Node.js + Express en `backend/backend2`.
3. **Datos:** MongoDB con Mongoose.

El cliente nunca accede directamente a la base de datos: todas las operaciones pasan por HTTP/JSON. El endpoint `/health` permite verificar que el backend y la base están vivos.

> Django no se implementó porque el consigno pedía un backend Node.js/Express. Se presenta como alternativa: Django + Django REST Framework tendría el mismo rol que Express, con ORM propio. La comparación está en la sesión 4.

## Sesión 2 — REST y OpenAPI 3.0

La API expone rutas REST agrupadas por recurso: `/api/auth`, `/api/usuarios`, `/api/productos`, `/api/pedidos`, `/api/admin`. La documentación se genera con `swagger-jsdoc` y se publica en:

- Swagger UI: `http://localhost:3001/api-docs`
- Especificación OpenAPI 3.0: `http://localhost:3001/api-docs.json`

Las respuestas usan códigos HTTP coherentes (`200`, `201`, `400`, `401`, `403`, `404`, `409`) y un cuerpo JSON uniforme con `mensaje`.

## Sesión 3 — Consumo de la API desde React

`App.jsx` centraliza las peticiones en una función `api()` que:

- añade el token JWT en `Authorization: Bearer ...`;
- parsea `JSON`;
- lanza un error legible cuando la respuesta no es `ok`;
- actualiza el estado con `useState` / `useEffect`.

Se consume desde tres vistas: catálogo público, ficha de producto con reseñas y panel de administración.

## Sesión 4 — Persistencia y ORM

La versión inicial del proyecto usaba **MySQL 8 + Sequelize**. En la entrega final se migró a **MongoDB 7 + Mongoose 8** para cumplir el requisito de base de datos NoSQL del consigno.

| Concepto | Sequelize / Django ORM | Mongoose (proyecto final) |
|---|---|---|
| Modelo | ` sequelize.define(...)` / `class Meta` | `new mongoose.Schema({...})` |
| Relación | `belongsTo`, `hasMany` | `ref: ObjectId` + `populate()` |
| Consulta | `findAll({ where })` | `find({ filtro })` |
| Migración | archivos de migración | `seed.js` idempotente |
| Validación | `allowNull`, `unique` | `required`, `unique`, `min` |

La migración conservó la misma API REST, por lo que el frontend no tuvo que cambiar su contrato de datos.

## Sesión 5 — Autenticación y autorización

**Implementado:** registro/login con contraseña hasheada con `bcryptjs`, emisión de JWT con `jsonwebtoken` (expira en 2 h) y middleware de roles `ADMIN` / `CLIENTE`.

**OAuth 2.1 (comparativa):** es un marco de delegación donde un proveedor de identidad emite tokens de acceso. Un flujo típico es:

1. El usuario es redirigido al proveedor (Google, GitHub, Azure AD).
2. El proveedor devuelve un `code` al `redirect_uri`.
3. El backend intercambia el `code` por un `access_token` usando `client_secret`.
4. El backend valida el token y crea la sesión local.

En este proyecto se eligió JWT propio por ser una demo autocontenida: no requiere un proveedor externo ni internet durante la exposición. La arquitectura permite añadir OAuth después cambiando solo `authRoutes.js`.

## Sesión 6 — Seguridad web (OWASP Top 10 2023)

| Riesgo OWASP | Medida en FashionStore |
|---|---|
| A01 Broken Access Control | Middleware `authMiddleware` + `roleMiddleware`; un usuario solo cancela sus pedidos y borra sus reseñas. |
| A02 Cryptographic Failures | Contraseñas hasheadas con bcrypt; secretos en `.env` y Secret de Kubernetes, nunca en el código. |
| A03 Injection | Mongoose usa consultas parametrizadas; no se concatenan strings en consultas. `express-validator` sanea entradas. Sequelize/Django ORM harían lo mismo en SQL. |
| A04 Insecure Design | Roles separados y validación de stock en el servidor. |
| A05 Security Misconfiguration | `helmet()`, `app.disable('x-powered-by')`, CORS controlado, imágenes multi-etapa sin root. |
| A06 Vulnerable Components | `package-lock.json` fija versiones; CI ejecuta `npm ci`. |
| A07 Auth Failures | JWT con expiración, verificación de contraseña y correos únicos. |
| A08 Software/Data Integrity | Volúmenes persistentes y build reproducible desde Dockerfile. |
| A09 Logging/Monitoring | `/health` y logs del backend. |
| A10 SSRF | El frontend solo consume la API propia; no se hacen peticiones a URLs introducidas por el usuario. |

**XSS:** React escapa por defecto el contenido dinámico y Helmet envía cabeceras de seguridad. La CSP se desactivó únicamente para permitir los scripts inline de Swagger UI.

**CSRF:** al usar JWT en la cabecera `Authorization` (no cookies de sesión), un sitio externo no puede reenviar automáticamente la credencial. Si se migrara a cookies, se exigirían `SameSite=Strict`, `HttpOnly` y token anti-CSRF.

## Sesión 7 — Pruebas, Postman e IA generativa

- **Swagger:** documentación interactiva de todos los endpoints.
- **Colección Postman:** `postman/FashionStore.postman_collection.json` incluye health, login, catálogo, destacados, estadísticas y reseñas. El login guarda el token en la variable `{{token}}`.
- **Prueba end-to-end:** `node smoke-full.js` (_runtime local_) ejecuta 28 comprobaciones: filtros, roles, favoritos, reseñas, pedidos, stock y Swagger.
- **Pruebas unitarias:** `npm test` en el backend usa `node --test`.
- **IA generativa aplicada al testing:** se usó para proponer casos límite (reseña duplicada, stock insuficiente, cancelación en estado inválido, correo repetido) y para redactar la colección Postman. Siempre se validaron ejecutando la API real; la IA no reemplaza la verificación con datos reales.

## Sesión 9 — Modelos de nube

| Modelo | Qué ofrece | Ejemplo | Uso en FashionStore |
|---|---|---|---|
| **IaaS** | Máquinas virtuales, redes y almacenamiento | Azure VMs, EC2, Compute Engine | El clúster AKS del ejemplo Terraform corre sobre nodos IaaS. |
| **PaaS** | Plataforma gestionada para ejecutar apps | Azure Kubernetes Service, Heroku, Cloud Run | `terraform/main.tf` crea AKS; `docker-compose.yml` es el equivalente local. |
| **SaaS** | Software listo para usar | GitHub, Docker Hub, MongoDB Atlas | GitHub Actions, registro de imágenes y la base gestionada. |

AWS, GCP y Azure son proveedores que ofrecen los tres modelos; el ejemplo de Terraform usa Azure por su integración con Kubernetes.

---

## Verificación rápida

```powershell
# API y Swagger
curl http://localhost:3001/health
curl http://localhost:3001/api-docs.json

# Colección Postman
# Importar postman/FashionStore.postman_collection.json

# CI local (simula GitHub Actions)
cd backend/backend2; npm ci; npm test
cd frontend/frontend2; npm ci; npm run build
docker compose config --quiet
```
