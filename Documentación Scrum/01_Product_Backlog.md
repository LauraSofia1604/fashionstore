# PRODUCT BACKLOG - FASHIONSTORE

**Proyecto:** Contenedores con Docker - Ingeniería Web II  
**Metodología:** Scrum  
**Fecha:** Octubre 2026

## Equipo Scrum

| Rol | Integrante | Responsabilidades |
|---|---|---|
| Product Owner (PO), Scrum Master (SM) y Development Team | Laura Sofía Mahecha | Priorización del backlog, facilitación de ceremonias, desarrollo, construcción de imágenes Docker, orquestación, pruebas, evidencias, seguridad y documentación. |

## Product Backlog Priorizado

| ID | Historia de Usuario | Prioridad | Story Points | Criterios de Aceptación | Estado |
|---|---|---|---|---|---|
| PB-01 | Como equipo quiero entender la arquitectura de FashionStore para acordar el enfoque de trabajo. | Alta | 1 | Se identifica backend (Node/Express), frontend (React+Vite) y BD (MySQL), puertos y flujo de comunicación. | Por hacer |
| PB-02 | Como equipo quiero crear y analizar un Dockerfile ingenuo para identificar problemas de seguridad y optimización. | Alta | 3 | Se crea `backend/Dockerfile.ingenuo`, se mide tamaño, capas, usuario y presencia de contraseña. Se completa tabla comparativa. | Por hacer |
| PB-03 | Como equipo quiero optimizar el backend con Dockerfile multi-etapa y usuario sin privilegios. | Alta | 5 | Se crea `backend/Dockerfile` multi-etapa con `node:20-alpine`, usuario `nodeuser` sin privilegios, sin `ENV DB_PASSWORD` hardcodeado. | Por hacer |
| PB-04 | Como equipo quiero contenerizar el frontend con multi-etapa usando Node y Nginx. | Alta | 3 | Se crea `frontend/Dockerfile` multi-etapa, se configura `nginx.conf` para redirigir `/api/` hacia `backend:3001`, servido en puerto 8080. | Por hacer |
| PB-05 | Como equipo quiero implementar persistencia con volúmenes nombrados para MySQL. | Alta | 3 | Los datos de FashionStore sobreviven al eliminar los contenedores. Se diferencia entre volumen nombrado y bind mount. | Por hacer |
| PB-06 | Como equipo quiero orquestar todos los servicios con Docker Compose. | Alta | 5 | Se crea `docker-compose.yml` con red `fashion-net`, volumen `db_data`, healthcheck en MySQL, `depends_on` con condición y comunicación entre contenedores. | Por hacer |
| PB-07 | Como equipo quiero gestionar credenciales con `.env` y buenas prácticas de seguridad. | Alta | 3 | Se usan `.env.example`, `.gitignore`, `.dockerignore`, se excluyen secretos del repositorio y se evita exponer contraseñas en imágenes. | Por hacer |
| PB-08 | Como equipo quiero realizar el reto integrador, evidenciar y entregar correctamente. | Alta | 3 | README completo, documentación Scrum completa, evidencias, tabla comparativa y `ENTREGA_FASHIONSTORE.zip` funcional. | Por hacer |

**Total Story Points:** 26
