# Guion de exposición — FashionStore

**Asignatura:** Ingeniería Web II  
**Proyecto:** FashionStore — Tienda de moda con MongoDB, Docker y Kubernetes  
**Duración estimada de la exposición:** 11 min 20 s (dentro del rango de 10–12 minutos)  
**Formato:** 14 diapositivas, con un espacio final para preguntas.

> Recomendación: practica el recorrido de la demo (diapositiva 12) con el entorno ya levantado. Si la conexión falla, explica el flujo con la diapositiva y pasa a la siguiente sin detenerte.

---

## Diapositiva 1 — Portada

**Tiempo:** 0:30

**Puntos clave**
- FashionStore: tienda de moda con MongoDB, Docker y Kubernetes.
- Integrante: **Laura Sofía Mahecha** (Product Owner, Scrum Master y Development Team).
- Asignatura: Ingeniería Web II.

**Texto sugerido**
> Buenos días. Hoy presento FashionStore, una tienda de moda construida con MongoDB, Docker y Kubernetes. El proyecto lo desarrolla Laura Sofía Mahecha, asumiendo los roles de Product Owner, Scrum Master y Development Team. En los próximos once minutos veremos de dónde partimos, qué cambiamos y cómo se demuestra el resultado.

---

## Diapositiva 2 — El punto de partida: una app que no terminaba de arrancar

**Tiempo:** 0:45

**Puntos clave**
- Base de datos MySQL con scripts SQL heredados.
- Rutas de build rotas en el frontend.
- Credenciales inconsistentes entre entornos.
- Ningún despliegue orquestado: cada integrante levantaba el proyecto a su manera.

**Texto sugerido**
> La aplicación original tenía cuatro problemas claros. Seguía usando MySQL, las rutas de compilación del frontend estaban rotas, las credenciales cambiaban según quién la ejecutara y no existía una forma orquestada de levantar los servicios. El resultado era un proyecto difícil de reproducir, de probar y de entregar.

---

## Diapositiva 3 — Nuestra propuesta: modernizar y orquestar

**Tiempo:** 0:45

**Puntos clave**
1. Migración a MongoDB con Mongoose.
2. Docker Compose corregido.
3. Manifiestos de Kubernetes.
- Una sola orden: `docker compose up --build`.

**Texto sugerido**
> Nuestra solución se apoya en tres decisiones. Primero, migramos el modelo de datos a MongoDB con Mongoose. Segundo, corregimos Docker Compose para que el arranque sea predecible. Tercero, añadimos manifiestos de Kubernetes para llevar la misma arquitectura a un clúster. Con esto, levantar el proyecto completo se reduce a una sola orden.

---

## Diapositiva 4 — Arquitectura general

**Tiempo:** 1:05

**Puntos clave**
- Frontend React 19 + Vite servido por Nginx en el puerto **8080**, con proxy de `/api` y `/api-docs`.
- Backend Node 20 + Express + Mongoose en el puerto **3001**, con healthcheck en `/health`.
- MongoDB 7 con autenticación, volumen `mongo_data` y healthcheck con `mongosh ping`.
- Red aislada `fashion-net`; MongoDB expone el puerto **27018** en el host hacia el **27017** del contenedor.

**Texto sugerido**
> Esta es la arquitectura. El navegador solo habla con Nginx, que sirve el frontend de React 19 y reenvía las peticiones `/api` al backend. El backend, en Node 20 con Express y Mongoose, escucha en el puerto 3001 y expone su healthcheck en `/health`. Detrás está MongoDB 7, autenticado, con volumen propio y su propio healthcheck. Los tres servicios comparten la red `fashion-net`.

---

## Diapositiva 5 — Stack tecnológico

**Tiempo:** 0:40

**Puntos clave**
- Cliente: React 19, Vite y Nginx.
- API: Node.js 20, Express y Swagger.
- Datos: MongoDB 7, Mongoose y volumen `mongo_data`.
- Plataforma: Docker Compose, Kubernetes y healthchecks.
- Transversal: JWT, bcrypt, Helmet y CORS.

**Texto sugerido**
> El stack cubre todas las capas. En el cliente usamos React 19 con Vite y Nginx; en la API, Node 20 con Express y Swagger; en datos, MongoDB con Mongoose; y como plataforma, Docker Compose y Kubernetes. JWT, bcrypt, Helmet y CORS atraviesan todas las capas para proteger la aplicación.

---

## Diapositiva 6 — Funcionalidades base de la tienda

**Tiempo:** 0:45

**Puntos clave**
- Registro y login con JWT.
- Roles ADMIN y CLIENTE con middleware de autorización.
- Gestión de categorías y productos.
- Pedidos con control de stock.
- Swagger en `/api-docs` y seed automático con administrador y datos de ejemplo.

**Texto sugerido**
> Antes de las novedades, recordamos la base. La tienda permite registrarse e iniciar sesión con JWT, distingue los roles ADMIN y CLIENTE, y gestiona categorías, productos y pedidos con control de stock. La API está documentada en Swagger y, al arrancar, un seed crea el usuario administrador y los datos iniciales.

---

## Diapositiva 7 — Descubrimiento y experiencia de usuario (nuevas funcionalidades 1/2)

**Tiempo:** 0:50

**Puntos clave**
- Búsqueda y filtros: `q`, categoría, rango de precio, orden y paginación.
- Productos destacados.
- Favoritos por usuario.
- Perfil editable.

**Texto sugerido**
> La primera parte de las funciones nuevas mejora la experiencia de compra. Ahora se puede buscar y filtrar por texto, categoría, rango de precio y orden, con paginación. También añadimos productos destacados, una lista de favoritos por usuario y un perfil editable. El objetivo es que el catálogo se explore y se personalice.

---

## Diapositiva 8 — Comunidad, compras y análisis (nuevas funcionalidades 2/2)

**Tiempo:** 0:50

**Puntos clave**
- Reseñas y calificación promedio por producto.
- Estadísticas de administrador: ventas, ingresos, stock bajo y top productos.
- Cancelación de pedidos propios.
- Carrito persistente en `localStorage`.

**Texto sugerido**
> La segunda parte suma confianza y continuidad. Cada producto puede recibir reseñas y muestra su calificación promedio. El administrador consulta ventas, ingresos, stock bajo y sus productos más vendidos. Además, el cliente puede cancelar sus propios pedidos y su carrito se conserva en `localStorage` aunque recargue la página.

---

## Diapositiva 9 — Docker: build limpio y arranque controlado

**Tiempo:** 0:55

**Puntos clave**
- Dockerfile multi-etapa: compila con dependencias de desarrollo y copia solo el artefacto final.
- Imagen runtime ligera y usuario no-root `nodeuser`.
- `.dockerignore`, healthchecks y `depends_on` con `condition: service_healthy`.
- Volumen nombrado `mongo_data` y secretos en `.env`.

**Texto sugerido**
> Nuestro Dockerfile es multi-etapa: una fase compila y otra solo contiene lo necesario para ejecutar. El proceso corre con el usuario no-root `nodeuser`, y `.dockerignore` evita copiar archivos innecesarios. Los healthchecks y `depends_on` con condición de salud garantizan que el backend no arranque antes que MongoDB y que el frontend no lo haga antes que el backend. Los secretos viven en `.env`, nunca en la imagen.

---

## Diapositiva 10 — Kubernetes: de local a cloud-ready

**Tiempo:** 0:55

**Puntos clave**
- Namespace, Secret y ConfigMap.
- StatefulSet + PVC para MongoDB; Deployments y Services para la aplicación.
- Ingress como punto de entrada y probes de liveness/readiness.
- `kubectl apply -k ./k8s` y script `deploy.ps1` para minikube.

**Texto sugerido**
> En Kubernetes describimos el mismo sistema de forma declarativa. Tenemos Namespace, Secret y ConfigMap; un StatefulSet con PVC para MongoDB; y Deployments con Services para frontend y backend. Un Ingress define el acceso HTTP y las probes controlan el estado de los pods. Todo se aplica con `kubectl apply -k ./k8s`, o con el script `deploy.ps1` si trabajamos en minikube.

---

## Diapositiva 11 — Seguridad por diseño

**Tiempo:** 0:45

**Puntos clave**
- Secretos fuera del código, en `.env` o en un Secret de Kubernetes.
- JWT y bcrypt para autenticación y contraseñas.
- Helmet y CORS en la API.
- Red aislada `fashion-net` y usuario no-root en el contenedor.

**Texto sugerido**
> La seguridad la tratamos desde el diseño. Las credenciales están fuera del código, en `.env` o en un Secret; las contraseñas se guardan con bcrypt y el acceso se controla con JWT. Helmet y CORS protegen las cabeceras y el origen de las peticiones. Por último, la red `fashion-net` aísla los servicios y el contenedor ejecuta el proceso sin privilegios de root.

---

## Diapositiva 12 — Demostración en 7 pasos

**Tiempo:** 1:15

**Puntos clave**
1. `docker compose up --build`.
2. Abrir la tienda en `localhost:8080` y señalar las fotos reales del catálogo y destacados.
3. Login con `admin@fashionstore.com` / `Admin1234`.
4. Buscar y filtrar productos.
5. Probar favoritos y reseñas.
6. Abrir el dashboard de administrador.
7. Explorar Swagger en `/api-docs`.

**Texto sugerido**
> Pasamos a la demostración. Primero levanto los servicios con `docker compose up --build` y abro la tienda en el puerto 8080. Fíjense en que el catálogo, los destacados y la ficha usan fotografías reales almacenadas localmente, así que no dependemos de internet al exponer. Entro con el usuario administrador de ejemplo y pruebo la búsqueda y los filtros. Después guardo un favorito, dejo una reseña y muestro el panel de estadísticas. Cierro con Swagger, donde se pueden ver y probar todos los endpoints. Las credenciales son solo del entorno de demo y se pueden cambiar en `.env`.

---

## Diapositiva 13 — Resultados y calidad

**Tiempo:** 0:45

**Puntos clave**
- 3 contenedores: MongoDB, backend y frontend.
- 6 productos iniciales y 4 categorías.
- Persistencia comprobada tras reiniciar.
- Despliegue local funcionando y arquitectura cloud-ready.
- Calidad: healthchecks, imágenes multi-etapa, sin contraseñas en imágenes y cobertura de documentación Scrum.

**Texto sugerido**
> Como resultados tenemos tres contenedores funcionando, seis productos iniciales y cuatro categorías. La persistencia quedó comprobada al reiniciar los contenedores sin perder datos. El despliegue local funciona y la arquitectura está lista para la nube. Como indicadores de calidad destacamos los healthchecks, el build multi-etapa, la ausencia de contraseñas en las imágenes y la documentación Scrum del proceso.

---

## Diapositiva 14 — Conclusiones y preguntas

**Tiempo:** 0:35

**Puntos clave**
- Migración completada a MongoDB con persistencia garantizada.
- Experiencia ampliada: búsqueda, favoritos, reseñas, perfil, estadísticas y carrito persistente.
- Plataforma reproducible con Docker Compose y lista para producción con Kubernetes.
- Cierre: ¿preguntas?

**Texto sugerido**
> Para concluir: completamos la migración a MongoDB, ampliamos la experiencia de compra con las nuevas funcionalidades y dejamos una plataforma reproducible con Docker Compose y preparada para Kubernetes. Con esto terminamos la presentación. Muchas gracias por su atención; quedamos abiertos a sus preguntas.

---

## Posibles preguntas y respuestas

**1. ¿Por qué MongoDB en lugar de MySQL?**  
Porque el modelo de la tienda —productos, categorías, pedidos y reseñas— se representa de forma natural como documentos. Mongoose acelera el desarrollo y evita los scripts SQL heredados que causaban problemas.

**2. ¿Por qué usar un Dockerfile multi-etapa?**  
Para separar compilación y ejecución. La imagen final no incluye dependencias de desarrollo ni herramientas de build, por lo que es más pequeña y tiene menos superficie de ataque.

**3. ¿Cómo se logra la persistencia de los datos?**  
MongoDB escribe en el volumen nombrado `mongo_data`. Ese volumen sobrevive a `docker compose down` y, en Kubernetes, se sustituye por un PVC asociado al StatefulSet.

**4. ¿Cómo funciona el healthcheck?**  
Compose ejecuta periódicamente `mongosh ping` en MongoDB y una petición a `/health` en el backend. `depends_on` con `condition: service_healthy` retrasa el arranque del siguiente servicio hasta que el anterior está realmente listo.

**5. ¿Qué pasa si cae MongoDB?**  
El backend deja de responder correctamente en `/health`; el healthcheck detecta la falla y, en Kubernetes, la probe reinicia el pod. Los datos no se pierden porque están en el volumen o PVC, y el seed solo crea datos la primera vez.

**6. ¿Cómo se despliega en la nube?**  
Se construyen y suben las imágenes al registro del clúster, se crea el Secret con los valores reales y se aplican los manifiestos con `kubectl apply -k ./k8s`. El Ingress publica la aplicación y el StatefulSet con PVC mantiene la base de datos.
