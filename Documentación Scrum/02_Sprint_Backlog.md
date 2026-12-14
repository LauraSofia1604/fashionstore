# SPRINT BACKLOG - FASHIONSTORE

## SPRINT 1
**Objetivo del Sprint (Sprint Goal):** *"Entender, medir y optimizar las imágenes Docker del backend y frontend de FashionStore."*  
**Duración:** Sesión 1  
**Fecha de Inicio:** [DD/MM/AAAA]  
**Fecha de Fin:** [DD/MM/AAAA]

### Sprint Backlog Sprint 1

| ID Tarea | Historia Asociada | Tarea | Responsable | Story Points | Estado (Por hacer / En proceso / Hecho) |
|---|---|---|---|---|---|
| T-01.01 | PB-01 | Lectura del caso y análisis de FashionStore (backend/frontend/BD). | Laura Sofía Mahecha | 0.5 | Por hacer |
| T-01.02 | PB-01 | Elaboración del diagrama de arquitectura (contenedores, red, volúmenes, flujo /api). | Laura Sofía Mahecha | 0.5 | Por hacer |
| T-01.03 | PB-02 | Crear `backend/Dockerfile.ingenuo` para FashionStore. | Development Team | 1 | Por hacer |
| T-01.04 | PB-02 | Construir imagen ingenua, medir tamaño, capas, usuario y contraseña. | Development Team | 1 | Por hacer |
| T-01.05 | PB-02 | Completar tabla comparativa Ejercicio 1. | Development Team | 1 | Por hacer |
| T-01.06 | PB-03 | Crear `backend/.dockerignore`. | Development Team | 0.5 | Por hacer |
| T-01.07 | PB-03 | Desarrollar `backend/Dockerfile` multi-etapa con usuario `nodeuser`. | Development Team | 3 | Por hacer |
| T-01.08 | PB-03 | Verificar seguridad (`whoami`, historial e inspección). | Development Team | 1.5 | Por hacer |
| T-01.09 | PB-04 | Crear `frontend/.dockerignore`. | Development Team | 0.5 | Por hacer |
| T-01.10 | PB-04 | Desarrollar `frontend/Dockerfile` multi-etapa + `frontend/nginx.conf`. | Development Team | 2 | Por hacer |
| T-01.11 | PB-04 | Probar construcción y configuración del proxy `/api/`. | Development Team | 0.5 | Por hacer |

**Total Sprint 1:** 12 Story Points

## SPRINT 2
**Objetivo del Sprint (Sprint Goal):** *"Orquestar, persistir, asegurar y entregar el stack completo de FashionStore con Docker Compose."*  
**Duración:** Sesión 2  
**Fecha de Inicio:** [DD/MM/AAAA]  
**Fecha de Fin:** [DD/MM/AAAA]

### Sprint Backlog Sprint 2

| ID Tarea | Historia Asociada | Tarea | Responsable | Story Points | Estado (Por hacer / En proceso / Hecho) |
|---|---|---|---|---|---|
| T-02.01 | PB-05 | Crear volumen `db_data` y probar persistencia de MySQL. | Development Team | 2 | Por hacer |
| T-02.02 | PB-05 | Documentar diferencia volumen nombrado vs bind mount. | Development Team | 1 | Por hacer |
| T-02.03 | PB-06 | Crear `docker-compose.yml` con 3 servicios, red, volumen y healthcheck. | Development Team | 3 | Por hacer |
| T-02.04 | PB-06 | Configurar `depends_on` con `condition: service_healthy`. | Development Team | 1 | Por hacer |
| T-02.05 | PB-07 | Crear `.env.example`, `.gitignore` y `secrets/.gitkeep`. | Development Team | 0.5 | Por hacer |
| T-02.06 | PB-07 | Verificar exclusión de `.env` y credenciales del repositorio. | Development Team | 1 | Por hacer |
| T-02.07 | PB-08 | Levantar stack completo con `docker compose up --build`. | Development Team | 1 | Por hacer |
| T-02.08 | PB-08 | Probar frontend, backend y conexión a MySQL. | Development Team | 1 | Por hacer |
| T-02.09 | PB-08 | Tomar todas las evidencias. | Development Team | 1 | Por hacer |
| T-02.10 | PB-08 | Elaborar `README.md` con instrucciones claras. | Development Team | 1 | Por hacer |
| T-02.11 | PB-08 | Completar documentación Scrum, organizar evidencias y generar `ENTREGA_FASHIONSTORE.zip`. | Laura Sofía Mahecha | 1 | Por hacer |

**Total Sprint 2:** 14 Story Points  
**TOTAL GENERAL:** 26 Story Points
