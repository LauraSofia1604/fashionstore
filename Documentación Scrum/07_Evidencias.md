# EVIDENCIAS - FASHIONSTORE

**Proyecto:** Laura Sofía Mahecha  
**Fecha:** [DD/MM/AAAA]

## 1. Ejercicio 1 - Dockerfile Ingenuo (Backend)
| Evidencia | Descripción | Archivo |
|---|---|---|
| Build ingenuo | `docker build -f backend/Dockerfile.ingenuo -t fashionstore-backend:ingenua ./backend` | `evidencias/capturas/01_build_backend_ingenuo.png` |
| Imágenes | `docker image ls` | `evidencias/capturas/02_image_ls_backend.png` |
| Caché | Reconstrucción tras cambio mostrando `CACHED` | `evidencias/capturas/03_cache_ingenuo.png` |
| Contraseña en historial | `docker history --no-trunc ... \| grep DB_PASSWORD` | `evidencias/capturas/04_pwd_history.png` |
| Contraseña en env | `docker run --rm ... env \| grep DB_PASSWORD` | `evidencias/capturas/05_pwd_env.png` |
| Usuario | `whoami` (root) | `evidencias/capturas/06_whoami_ingenuo.png` |

## 2. Ejercicio 2 - Backend Optimizado
| Evidencia | Descripción | Archivo |
|---|---|---|
| Build optimizado | `docker build -t fashionstore-backend:optimizada ./backend` | `evidencias/capturas/07_build_backend_opt.png` |
| Comparación tamaños | Ambas imágenes | `evidencias/capturas/08_comparacion_tamanos.png` |
| Usuario nodeuser | `docker run --rm fashionstore-backend:optimizada whoami` | `evidencias/capturas/09_whoami_nodeuser.png` |
| Sin contraseña | Sin resultados en history/env | `evidencias/capturas/10_sin_pwd_opt.png` |

## 3. Ejercicio 3 - Frontend Multi-etapa + Nginx
| Evidencia | Descripción | Archivo |
|---|---|---|
| Archivos | `frontend/Dockerfile` y `frontend/nginx.conf` | `evidencias/capturas/11_frontend_files.png` |
| Build frontend | `docker build -t fashionstore-frontend ./frontend` | `evidencias/capturas/12_build_frontend.png` |
| Nginx conf proxy | Muestra redirección `/api/` a `backend:3001` | `evidencias/capturas/13_nginx_conf.png` |

## 4. Ejercicio 4 - Volúmenes MySQL
| Evidencia | Descripción | Archivo |
|---|---|---|
| Volumen | `docker volume ls` | `evidencias/capturas/14_volumen_ls.png` |
| Inspección | `docker volume inspect <volumen>` | `evidencias/capturas/15_volumen_inspect.png` |
| Datos antes | Datos en BD | `evidencias/capturas/16_datos_antes_down.png` |
| Down sin -v | `docker compose down` | `evidencias/capturas/17_compose_down.png` |
| Volumen persiste | Volumen sigue existiendo | `evidencias/capturas/18_volumen_persiste.png` |
| Datos después | Datos siguen al levantar | `evidencias/capturas/19_datos_despues_up.png` |

## 5. Ejercicio 5 y 6 - Orquestación
| Evidencia | Descripción | Archivo |
|---|---|---|
| .env creado | Desde `.env.example` | `evidencias/capturas/20_env_creado.png` |
| Compose up | `docker compose up --build` exitoso | `evidencias/capturas/21_compose_up.png` |
| Contenedores | `docker ps` (db, backend, frontend) | `evidencias/capturas/22_docker_ps.png` |
| Red/Volumen | `docker network ls` y `docker volume ls` | `evidencias/capturas/23_red_volumen.png` |
| Backend logs | Conexión MySQL exitosa | `evidencias/capturas/24_backend_logs.png` |
| DB healthy | Healthcheck ok | `evidencias/capturas/25_db_healthy.png` |
| Frontend funciona | `http://localhost:8080` | `evidencias/capturas/26_frontend_ok.png` |
| API/Swagger | `http://localhost:3001/api-docs` o raíz | `evidencias/capturas/27_swagger_ok.png` |

## Checklist
- [ ] Todas capturas en `evidencias/capturas/`
- [ ] Documentación Scrum completa
- [ ] Backend multi-etapa con `nodeuser`
- [ ] Frontend con Nginx y proxy `/api/`
- [ ] MySQL con volumen y healthcheck
- [ ] `.env.example` sin valores reales
- [ ] `.gitignore` y `.dockerignore` correctos
- [ ] ZIP sin `.env` ni `node_modules`
- [ ] Aplicación funcional con `docker compose up --build`
