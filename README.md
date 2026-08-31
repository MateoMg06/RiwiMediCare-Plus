# RiwiMediCare Plus API

API REST para administrar clínicas, almacenes, medicamentos, inventarios y solicitudes de abastecimiento.

- Coder: Mateo Mercado
- Clan: Cohorte 5
- Repositorio: https://github.com/MateoMg06/RiwiMediCare-Plus

## Tecnologías

Node.js 20, Express 5, TypeScript estricto, PostgreSQL, Sequelize 6, JWT, bcrypt, Multer, Swagger/JSDoc, Docker y Git.

## Arquitectura

```text
Routes → Middlewares → Controllers → Services → Repositories → Sequelize → PostgreSQL
```

```text
src/
├── config/          # Entorno y conexión PostgreSQL
├── controllers/     # Entrada y salida HTTP
├── database/seeders # Seeder y JSON de ejemplo
├── docs/            # Configuración OpenAPI
├── dto/             # Tipos de entrada
├── error/           # Error HTTP controlado
├── middlewares/     # JWT, roles, validación, Multer y errores
├── models/          # Modelos y asociaciones Sequelize
├── repositories/    # Consultas a la base de datos
├── routes/          # Endpoints y JSDoc OpenAPI
├── services/        # Reglas de negocio
└── utils/           # JWT, contraseñas y paginación
```

## Roles

- `ADMIN`: administra usuarios, clínicas, almacenes, medicamentos, inventarios y solicitudes.
- `REQUEST_MANAGER`: crea solicitudes, cambia sus estados y consulta la información necesaria.

El registro permite seleccionar cualquiera de los dos roles, como exige el enunciado. Login y registro son públicos; las rutas del dominio requieren JWT.

## Instalación local

Requisitos: Node.js 20+ y PostgreSQL.

```bash
git clone https://github.com/MateoMg06/RiwiMediCare-Plus.git
cd RiwiMediCare-Plus
npm install
cp .env.example .env
npm run dev
```

La API usa `http://localhost:3000/api` y Swagger UI está disponible en `http://localhost:3000/api/docs`.

## Variables de entorno

```env
NODE_ENV=development
PORT=3000
API_PREFIX=/api
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=riwimedicare_plus
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
DB_LOGGING=false
DB_SYNC=true
JWT_SECRET=replace-with-a-long-random-secret-of-at-least-32-characters
JWT_EXPIRES_IN=4h
BCRYPT_ROUNDS=10
CORS_ORIGIN=*
ADMIN_NAME=Administrador
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin123*
```

No publiques `.env` ni uses las credenciales de ejemplo en producción.

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Ejecuta la API con recarga automática |
| `npm run typecheck` | Valida TypeScript sin generar archivos |
| `npm run build` | Compila en `dist/` |
| `npm start` | Ejecuta la compilación |
| `npm run db:seed` | Carga los datos iniciales |

## Datos iniciales

### Script local

Con PostgreSQL disponible y `.env` configurado:

```bash
npm run db:seed
```

Credenciales creadas:

| Rol | Correo | Contraseña |
| --- | --- | --- |
| ADMIN | `admin@example.com` | `Admin123*` |
| REQUEST_MANAGER | `manager@riwimedicare.com` | `Manager123*` |

Los valores del administrador pueden cambiarse con `ADMIN_NAME`, `ADMIN_EMAIL` y `ADMIN_PASSWORD`.

### Endpoint con Multer

1. Inicia sesión como `ADMIN`.
2. Abre Swagger y autoriza el JWT.
3. Ejecuta `POST /api/seed/upload` como `multipart/form-data`.
4. Adjunta [seed-data.example.json](src/database/seeders/seed-data.example.json) en el campo `file`.

El archivo admite las colecciones `users`, `clinics`, `warehouses`, `medications` e `inventories`. Los inventarios relacionan datos mediante `warehouseName` y `medicationCode`.

## Endpoints

Todas las rutas mostradas tienen el prefijo `/api`.

| Método | Ruta | Acceso |
| --- | --- | --- |
| POST | `/auth/register` | Público |
| POST | `/auth/login` | Público |
| GET | `/auth/me` | Autenticado |
| GET | `/users` | ADMIN |
| PATCH | `/users/:id/role` | ADMIN |
| DELETE | `/users/:id` | ADMIN |
| GET | `/clinics`, `/clinics/:id` | Autenticado |
| POST/PATCH/DELETE | `/clinics` / `/clinics/:id` | ADMIN |
| GET | `/warehouses`, `/warehouses/:id` | Autenticado |
| POST/PATCH/DELETE | `/warehouses` / `/warehouses/:id` | ADMIN |
| GET | `/medications`, `/medications/:id` | Autenticado |
| POST/PATCH/DELETE | `/medications` / `/medications/:id` | ADMIN |
| GET | `/inventories`, `/inventories/:id` | Autenticado |
| POST/PATCH/DELETE | `/inventories` / `/inventories/:id` | ADMIN |
| GET | `/supply-requests` | Autenticado |
| GET | `/supply-requests/active` | Autenticado |
| GET | `/supply-requests/clinic/:clinicId/history` | Autenticado |
| GET | `/supply-requests/:id` | Autenticado |
| POST | `/supply-requests` | ADMIN, REQUEST_MANAGER |
| PATCH | `/supply-requests/:id/status` | ADMIN, REQUEST_MANAGER |
| PATCH/DELETE | `/supply-requests/:id` | ADMIN |
| POST | `/seed/upload` | ADMIN |

Swagger documenta cuerpos, parámetros, filtros, ejemplos y respuestas de error.

## Reglas de negocio

- No se repiten clínicas por NIT, medicamentos por código ni inventarios por almacén/medicamento.
- Las cantidades solicitadas son enteros mayores que cero.
- Crear una solicitud exige clínica, almacén, medicamento e inventario activos.
- El inventario se reserva dentro de una transacción al crear la solicitud.
- Cancelar una solicitud antes del despacho restaura el inventario.
- Transiciones permitidas:

```text
PENDING → APPROVED → DISPATCHED → DELIVERED
    └──────────────→ CANCELLED
```

- Las eliminaciones son lógicas mediante `isActive`.
- Los errores esperados usan estados `400`, `401`, `403`, `404` y `409`.

## Docker

```bash
cp .env.example .env
docker compose up --build -d
docker compose logs -f api
```

La API se publica en `localhost:3000` y PostgreSQL en `localhost:5436`. Dentro de la red Docker, la API se conecta a `db:5432`.

Ejecutar el seeder dentro del contenedor:

```bash
docker compose exec api node dist/src/database/seeders/seed.js
```

Detener sin borrar los datos:

```bash
docker compose down
```

Para eliminar también el volumen PostgreSQL:

```bash
docker compose down -v
```

## Swagger

1. Abre `http://localhost:3000/api/docs`.
2. Ejecuta `/auth/login`.
3. Copia el token de la respuesta.
4. Pulsa **Authorize** e ingresa el token.
5. Prueba las rutas protegidas desde la misma interfaz.

La especificación JSON está disponible en `http://localhost:3000/api/docs.json`.

## GitFlow

Ramas utilizadas: `main`, `develop`, `feature/*`, `refactor/*` y `docs/*`. Los commits siguen Conventional Commits.

Antes de entregar:

```bash
npm run typecheck
npm run build
git status
git log --oneline --decorate -10
```

Los diagramas de arquitectura y base de datos están en [docs/DIAGRAMS.md](docs/DIAGRAMS.md).
