# FashionStore: frontend

Tienda hecha con React 19 y Vite. Consulta la API del backend en `/api`.

```bash
npm install
npm run dev      # desarrollo, con proxy de /api a http://localhost:3001
npm run build    # versión para producción en dist/
```

En Docker se sirve con Nginx en el puerto 8080 (ver `Dockerfile` y `nginx.conf`).
