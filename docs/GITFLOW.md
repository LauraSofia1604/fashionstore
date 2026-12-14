# Estrategia de ramas (GitFlow) — FashionStore

Este repositorio se organiza con **GitFlow**, un modelo de branching pensado para entregas iterativas como esta.

## Ramas principales

| Rama | Función | Se protege |
|---|---|---|
| `main` | Versión estable y lista para exponer/entregar | Sí |
| `develop` | Integración de las historias terminadas del sprint | Sí |

## Ramas de soporte

| Prefijo | Ejemplo | Cuándo se usa |
|---|---|---|
| `feature/` | `feature/filtros-productos` | Nueva funcionalidad (búsqueda, favoritos, reseñas). |
| `release/` | `release/1.2.0` | Cierre de versión: solo correcciones y documentación. |
| `hotfix/` | `hotfix/login-500` | Fallo crítico en `main`. |

## Flujo de trabajo

```powershell
# 1. Partir de develop
git checkout develop
git pull origin develop
git checkout -b feature/filtros-productos

# 2. Commits pequeños y descriptivos
git add .
git commit -m "feat(productos): agregar filtro por rango de precio"

# 3. Subir y abrir Pull Request a develop
git push -u origin feature/filtros-productos

# 4. Tras aprobación y CI verde, se mergea en develop
# 5. Para entregar, se crea release/1.2.0 desde develop
# 6. El release se mergea en main y se etiqueta
git tag -a v1.2.0 -m "Entrega final FashionStore"
git push origin v1.2.0
```

## Convención de commits

```
feat(backend): endpoint de estadísticas
fix(frontend): carrito no persiste tras recargar
docs: matriz de cobertura del temario
chore(docker): optimizar Dockerfile multi-etapa
```

## Relación con GitHub Actions

El workflow `.github/workflows/ci.yml` se ejecuta en `push` y `pull_request` sobre `main`, `develop` y las ramas `feature/**`, `release/**` y `hotfix/**`. El merge a `main` solo se permite cuando:

- el backend pasa `npm ci` y `npm test`;
- el frontend genera el build de producción;
- `docker compose config --quiet` valida los tres servicios;
- las imágenes Docker compilan correctamente.

> Nota: el ZIP de entrega no incluye la carpeta `.git` para no transportar historial ni credenciales accidentales. Si el docente lo solicita, se puede inicializar con `git init` y hacer el primer commit desde este mismo contenido.
