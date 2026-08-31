# RiwiMediCare Plus API

REST API for managing clinics, warehouses, medications, inventories, and medical supply requests.

- Coder: Mateo Mercado
- Clan: Cohort 5
- Repository: https://github.com/MateoMg06/RiwiMediCare-Plus

## Technology stack

Node.js 20, Express 5, strict TypeScript, PostgreSQL, Sequelize 6, JWT, bcrypt, Multer, Swagger/JSDoc, Docker, and Git.

No automated tests, Jest, or Supertest are included, as requested for this implementation.

## Architecture

```text
Routes → Middlewares → Controllers → Services → Repositories → Sequelize → PostgreSQL
```

```text
src/
├── config/          # Environment and PostgreSQL configuration
├── controllers/     # HTTP input and output
├── database/seeders # Seeder script and sample JSON file
├── docs/            # OpenAPI configuration
├── dto/             # Typed input contracts
├── error/           # Controlled HTTP error
├── middlewares/     # JWT, roles, validation, Multer, and errors
├── models/          # Sequelize models and associations
├── repositories/    # Database queries
├── routes/          # Endpoints and OpenAPI JSDoc
├── services/        # Business rules
└── utils/           # JWT, passwords, and pagination
```

## Roles

- `ADMIN`: manages users, clinics, warehouses, medications, inventories, and requests.
- `REQUEST_MANAGER`: creates requests, changes their status, and queries the required information.

Registration allows either role, as required by the assessment. Registration and login are public; domain routes require a JWT.

## Local installation

Requirements: Node.js 20+ and PostgreSQL.

```bash
git clone https://github.com/MateoMg06/RiwiMediCare-Plus.git
cd RiwiMediCare-Plus
npm install
cp .env.example .env
npm run dev
```

The API base URL is `http://localhost:3000/api`. Swagger UI is available at `http://localhost:3000/api/docs`.

## Environment variables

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
ADMIN_NAME=Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin123*
```

Never commit `.env` or use the sample credentials in production.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Runs the API with automatic reload |
| `npm run typecheck` | Checks TypeScript without emitting files |
| `npm run build` | Compiles the project into `dist/` |
| `npm start` | Runs the compiled application |
| `npm run db:seed` | Loads the initial test data |

## Initial data

### Local seeder script

With PostgreSQL available and `.env` configured, run:

```bash
npm run db:seed
```

Seed credentials:

| Role | Email | Password |
| --- | --- | --- |
| ADMIN | `admin@example.com` | `Admin123*` |
| REQUEST_MANAGER | `manager@riwimedicare.com` | `Manager123*` |

The administrator values can be changed through `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.

### JSON upload endpoint

1. Log in as `ADMIN`.
2. Open Swagger UI and authorize the JWT.
3. Execute `POST /api/seed/upload` as `multipart/form-data`.
4. Attach [seed-data.example.json](src/database/seeders/seed-data.example.json) using the `file` field.

The JSON accepts `users`, `clinics`, `warehouses`, `medications`, and `inventories`. Inventory entries reference their parents through `warehouseName` and `medicationCode`.

## Endpoints

All routes below use the `/api` prefix.

| Method | Route | Access |
| --- | --- | --- |
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/auth/me` | Authenticated |
| GET | `/users` | ADMIN |
| PATCH | `/users/:id/role` | ADMIN |
| DELETE | `/users/:id` | ADMIN |
| GET | `/clinics`, `/clinics/:id` | Authenticated |
| POST/PATCH/DELETE | `/clinics` / `/clinics/:id` | ADMIN |
| GET | `/warehouses`, `/warehouses/:id` | Authenticated |
| POST/PATCH/DELETE | `/warehouses` / `/warehouses/:id` | ADMIN |
| GET | `/medications`, `/medications/:id` | Authenticated |
| POST/PATCH/DELETE | `/medications` / `/medications/:id` | ADMIN |
| GET | `/inventories`, `/inventories/:id` | Authenticated |
| POST/PATCH/DELETE | `/inventories` / `/inventories/:id` | ADMIN |
| GET | `/supply-requests` | Authenticated |
| GET | `/supply-requests/active` | Authenticated |
| GET | `/supply-requests/clinic/:clinicId/history` | Authenticated |
| GET | `/supply-requests/:id` | Authenticated |
| POST | `/supply-requests` | ADMIN, REQUEST_MANAGER |
| PATCH | `/supply-requests/:id/status` | ADMIN, REQUEST_MANAGER |
| PATCH/DELETE | `/supply-requests/:id` | ADMIN |
| POST | `/seed/upload` | ADMIN |

Swagger documents request bodies, parameters, filters, examples, and error responses.

## Business rules

- Clinic NITs, medication codes, and warehouse names are unique.
- A warehouse can have only one inventory row for each medication.
- Requested quantities must be positive integers.
- Creating a request requires active clinic, warehouse, medication, and inventory records.
- Inventory is reserved inside a database transaction when a request is created.
- Cancelling a request before dispatch restores the reserved stock.
- Allowed transitions are:

```text
PENDING → APPROVED → DISPATCHED → DELIVERED
    └──────────────→ CANCELLED
```

- Deletions are logical through `isActive`.
- Expected errors use HTTP status codes `400`, `401`, `403`, `404`, and `409`.

## Database normalization

The relational model complies with first, second, and third normal form:

- **1NF:** every column stores one atomic value; there are no arrays or repeating groups.
- **2NF:** each table uses a primary key, and every non-key field depends on the complete candidate key. In `inventories`, `quantity` depends on the unique `(warehouseId, medicationId)` pair.
- **3NF:** users, clinics, warehouses, medications, inventories, and requests are stored independently. Transaction records reference master data through foreign keys instead of duplicating names, NITs, codes, or locations.

`SupplyRequest.status` represents the business lifecycle, while `isActive` supports logical deletion. They describe different facts and are not redundant. A clinic stores one responsible contact profile; those atomic contact fields depend directly on the clinic key.

Important constraints and indexes:

- Unique: `users.email`, `clinics.nit`, `warehouses.name`, `medications.code`.
- Composite unique: `inventories(warehouse_id, medication_id)`.
- Indexed foreign keys: clinic, medication, warehouse, and requesting user on supply requests.
- Indexed filters: roles, request status, and logical activity flags.

See [docs/DIAGRAMS.md](docs/DIAGRAMS.md) for the entity relationship diagram and DBML definition.

## Database backup

The repository includes [database/riwimedicare_plus_backup.sql](database/riwimedicare_plus_backup.sql), a plain SQL backup with the schema and seed data. To restore it into PostgreSQL, run:

```bash
cat database/riwimedicare_plus_backup.sql | psql -h localhost -p 5433 -U postgres -d riwimedicare_plus
```

The backup contains bcrypt password hashes, never plaintext passwords. Use the seed credentials documented above for manual verification.

## Docker

```bash
cp .env.example .env
docker compose up --build -d
docker compose logs -f app
```

The API is exposed on `localhost:3000`, and PostgreSQL is exposed on `localhost:5433`. Inside Docker, the API connects to `db:5432` through the internal network.

Run the seeder inside the API container:

```bash
docker compose exec app node dist/src/database/seeders/seed.js
```

Stop the containers without deleting PostgreSQL data:

```bash
docker compose down
```

Delete the containers and PostgreSQL volume:

```bash
docker compose down -v
```

## Swagger

1. Open `http://localhost:3000/api/docs`.
2. Execute `/auth/login`.
3. Copy the token from the response.
4. Select **Authorize** and enter the token.
5. Execute protected routes from the same interface.

The OpenAPI JSON document is available at `http://localhost:3000/api/docs.json`.

## GitFlow

The project uses `main`, `develop`, `feature/*`, `refactor/*`, and `docs/*` branches. Commits follow Conventional Commits.

Before delivery:

```bash
npm run typecheck
npm run build
git status
git log --oneline --decorate -10
```
