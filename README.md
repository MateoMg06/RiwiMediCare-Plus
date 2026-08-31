# 🏥 RiwiMediCare Plus API

REST API developed for **RiwiMediCare Plus**, a company dedicated to the distribution of medicines and medical supplies.

The system manages clinics, warehouses, medicines, inventory, and medical supply requests while providing authentication through JSON Web Tokens (JWT), role-based authorization, business validations, and request traceability.

---

## 👨‍💻 Project Information

**Coder:** Mateo Mercado  
**Route:** Node-jest

**GitHub Repository:**  
https://github.com/MateoMg06/RiwiMediCare-Plus

---

## 📋 Project Description

RiwiMediCare Plus requires a centralized system to manage supply requests submitted by its clinics and healthcare centers.

The API allows the organization to:

- Register users.
- Authenticate users.
- Manage clinics.
- Manage warehouses.
- Manage medicines.
- Manage medicine inventory.
- Create supply requests.
- Assign requests to warehouses.
- Update request statuses.
- Retrieve active requests.
- Retrieve request history by clinic.
- Load initial data from JSON files.
- Control access through user roles.
- Perform logical deletion of records.

---

# 🛠️ Technologies

The project was developed using:

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- Sequelize ORM
- JSON Web Token (JWT)
- bcrypt
- Multer
- Swagger / OpenAPI
- Swagger JSDoc
- Docker
- Docker Compose
- Git
- GitFlow

---

# 🏗️ Architecture

The application follows a layered architecture focused on separation of responsibilities.

```text
HTTP Request
     │
     ▼
   Routes
     │
     ▼
 Middlewares
     │
     ▼
 Controllers
     │
     ▼
  Services
     │
     ▼
Repositories
     │
     ▼
   Models
     │
     ▼
 Sequelize
     │
     ▼
PostgreSQL
```

DTOs are used to define and type the data transferred between the different application layers.

---

# 📁 Project Structure

```text
src/
│
├── config/
│   ├── database.ts
│   ├── env.ts
│   └── swagger.ts
│
├── controllers/
│
├── database/
│   └── seeders/
│
├── dtos/
│
├── middlewares/
│   ├── auth.middleware.ts
│   ├── role.middleware.ts
│   └── error.middleware.ts
│
├── models/
│
├── repositories/
│
├── routes/
│
├── services/
│
├── types/
│
├── utils/
│
├── index.ts
└── server.ts
```

## Layer Responsibilities

### Routes

Define the API endpoints and connect the required middlewares with their corresponding controllers.

### Middlewares

Handle cross-cutting concerns such as:

- JWT authentication.
- Role authorization.
- Request validation.
- Business-related request validations.
- Error handling.

### Controllers

Receive HTTP requests, call the appropriate services, and return HTTP responses.

Controllers should not contain database access logic.

### Services

Contain the main business rules of the application.

Examples include:

- Checking inventory availability.
- Preventing duplicated clinic NITs.
- Validating request quantities.
- Validating request status transitions.

### Repositories

Provide access to the database through Sequelize.

Repositories isolate database queries from the business logic.

### Models

Represent PostgreSQL entities, fields, constraints, and relationships using Sequelize.

### DTOs

Data Transfer Objects define the expected structure of input and output data.

DTOs help maintain strong typing and prevent exposing unnecessary or sensitive information.

---

# 👥 User Roles

The system provides two roles:

```text
ADMIN
REQUEST_MANAGER
```

## ADMIN

Administrators have access to every endpoint available in the application.

They can perform complete CRUD operations for:

- Clinics.
- Warehouses.
- Medicines.
- Supply requests.

Administrators can also perform any operation available to Request Managers.

## REQUEST_MANAGER

Request Managers can:

- Create supply requests.
- Update the status of an existing request.
- Retrieve registered requests.
- Retrieve request history.

Authenticated users can retrieve:

- Active requests.
- Request history by clinic.

---

# 🔐 Authentication

Authentication is implemented using **JSON Web Token (JWT)**.

After a successful login, the API generates an access token.

The token must be sent through the `Authorization` HTTP header when accessing protected endpoints.

```http
Authorization: Bearer YOUR_TOKEN
```

Example:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

The JWT payload contains the information required to identify the authenticated user and their role.

---

# 📝 User Registration

The registration endpoint allows users to select one of the available roles:

```text
ADMIN
REQUEST_MANAGER
```

Example request:

```json
{
  "name": "Administrator",
  "email": "admin@example.com",
  "password": "Admin123*",
  "role": "ADMIN"
}
```

For the purpose of this project, registration does not require previous authentication and users are allowed to select their role during registration.

---

# 🔑 Login

Example request:

```json
{
  "email": "admin@example.com",
  "password": "Admin123*"
}
```

Example response:

```json
{
  "message": "Login successful",
  "data": {
    "token": "JWT_TOKEN",
    "user": {
      "id": 1,
      "name": "Administrator",
      "email": "admin@example.com",
      "role": "ADMIN"
    }
  }
}
```

The returned token must be used to access protected resources.

---

# 💊 Business Rules

The application implements several validations to guarantee data integrity.

## Clinics

Two clinics cannot be registered using the same NIT.

The clinic NIT must uniquely identify each clinic.

## Medicines

A supply request can only reference an existing medicine.

## Warehouses

A supply request must reference an existing warehouse.

The selected warehouse must contain enough inventory of the requested medicine.

## Supply Requests

Before creating a supply request, the application validates:

- The clinic exists.
- The medicine exists.
- The warehouse exists.
- The requested quantity is greater than zero.
- The warehouse has enough medicine inventory.
- The initial request status is valid.

A request cannot be created when the selected warehouse does not have enough inventory.

## Request Status

Only statuses supported by the application's business rules are accepted.

A request cannot be updated using an invalid status.

## Logical Deletion

Records that require deletion are not physically removed from the database.

Instead, their state is modified to mark them as deleted or inactive.

This preserves historical information and improves data traceability.

---

# 📦 Initial Data Loading with JSON and Multer

The application provides an endpoint that loads initial data from JSON files using **Multer**.

The initial data includes:

- Users.
- Clinics.
- Warehouses.
- Medicines.

The endpoint works as the application's data seeding mechanism and makes it possible to quickly populate the database with test data.

The request must use:

```text
multipart/form-data
```

Example:

```text
POST /api/seeders/upload
```

Form field:

```text
file
```

Example file:

```text
seed-data.json
```

> The exact endpoint and JSON structure must match the implementation documented in Swagger.

---

# ⚙️ Environment Variables

Create a `.env` file in the project root.

You can use `.env.example` as a reference.

Example:

```env
NODE_ENV=development

PORT=3000

DB_HOST=db
DB_PORT=5432
DB_NAME=riwimedicare
DB_USER=postgres
DB_PASSWORD=postgres

JWT_SECRET=change-this-secret
JWT_EXPIRES_IN=1h
```

The `.env` file contains sensitive configuration and must **not** be committed to Git.

---

# 📥 Installation

## 1. Clone the repository

```bash
git clone https://github.com/MateoMg06/RiwiMediCare-Plus.git
```

## 2. Enter the project directory

```bash
cd RiwiMediCare-Plus
```

## 3. Install dependencies

```bash
npm install
```

## 4. Create the environment file

```bash
cp .env.example .env
```

Configure the environment variables according to your local PostgreSQL configuration.

---

# ▶️ Running the Project

## Development Mode

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:3000
```

## Compile TypeScript

```bash
npm run build
```

The compiled JavaScript files will be generated inside:

```text
dist/
```

## Production Mode

```bash
npm start
```

---

# 🐳 Docker

The project includes Docker support through:

```text
Dockerfile
docker-compose.yml
```

Docker Compose provides:

- Node.js API container.
- PostgreSQL container.
- Persistent PostgreSQL volume.
- Internal communication between the API and database.

## Build and Start the Containers

```bash
docker compose up -d --build
```

## Check Container Status

```bash
docker compose ps
```

## View API Logs

```bash
docker compose logs -f api
```

## Stop Containers

```bash
docker compose down
```

## Stop Containers and Delete Volumes

```bash
docker compose down -v
```

---

# 🗄️ PostgreSQL and Docker

Inside Docker, the API communicates directly with the PostgreSQL service.

```env
DB_HOST=db
DB_PORT=5432
```

If PostgreSQL is exposed using:

```yaml
ports:
  - '5433:5432'
```

PostgreSQL can be accessed from the host machine using:

```text
localhost:5433
```

while the API container continues communicating internally through:

```text
db:5432
```

---

# 🌱 Loading Test Data

Initial test data must be loaded through the JSON upload endpoint implemented with Multer.

Start the application and send the JSON file using:

```text
multipart/form-data
```

Example:

```text
POST /api/seeders/upload
```

with:

```text
file = seed-data.json
```

The uploaded JSON data is processed and inserted into PostgreSQL through the application.

The seed data should include:

```text
Users
Clinics
Warehouses
Medicines
```

Check the Swagger documentation for the exact endpoint, required JSON structure, and expected responses.

---

# 📚 Swagger Documentation

The API is documented using **Swagger/OpenAPI and JSDoc**.

After starting the application, Swagger UI is available at:

```text
http://localhost:3000/api/docs
```

The documentation includes:

- HTTP methods.
- Endpoint paths.
- Endpoint descriptions.
- Parameters.
- Request bodies.
- Response codes.
- Request examples.
- Response examples.
- JWT authentication requirements.

## Using JWT in Swagger

1. Register a user.
2. Log in.
3. Copy the returned JWT.
4. Open Swagger UI.
5. Click **Authorize**.
6. Enter the JWT.
7. Execute the protected endpoints.

---

# 🌱 GitFlow

The project follows a GitFlow-based branching strategy.

Main branches:

```text
main
develop
feature/*
```

## Creating a Feature

Start from `develop`:

```bash
git checkout develop
git pull
git checkout -b feature/feature-name
```

Example:

```bash
git checkout -b feature/clinics-crud
```

After completing the feature:

```bash
git add .
git commit -m "feat: add clinics crud"
git push -u origin feature/clinics-crud
```

---

# 📝 Conventional Commits

The repository follows the Conventional Commits convention.

Examples:

```text
feat: add user authentication

feat: add clinics crud

feat: add warehouse management

feat: add medicine inventory

feat: add supply requests

feat: add json seeder endpoint

fix: prevent duplicated clinic nit

fix: validate warehouse inventory

fix: reject invalid request quantity

docs: document supply request endpoints

refactor: improve request validation

chore: configure docker environment
```

---

# 📖 JSDoc

Source code uses JSDoc-style comments where documentation is required.

Example:

```ts
/**
 * Creates a new supply request.
 *
 * @param requestData - Information required to create the request.
 * @returns The created supply request.
 */
```

Swagger JSDoc is used to keep endpoint documentation synchronized with the API implementation.

---

# 🔒 Security

The API applies several security practices:

- Password hashing using bcrypt.
- JWT authentication.
- Role-based authorization.
- Protected API endpoints.
- Environment variables for sensitive configuration.
- DTOs for controlling input and output data.
- Business-rule validation.
- Centralized error handling.
- Logical deletion.
- Validation of resource existence.
- Inventory availability validation.

Passwords and other sensitive information are never returned in API responses.

---

# 📌 General Requirements

- Node.js 18 or newer.
- TypeScript is mandatory.
- PostgreSQL is used as the relational database.
- Sequelize is used as the ORM.
- JWT is used for authentication.
- Responsibilities are separated between application layers.
- Variables, functions, methods, classes, properties, and interfaces use proper TypeScript typing.
- Variables, interfaces, and classes use descriptive names.
- Duplicated code is avoided.
- Commented-out source code is not included in the final project.
- Swagger documentation remains synchronized with the API implementation.

---

# 👨‍💻 Author

**Mateo Mercado**

Developed as part of the **Module 5.2 Node.js Performance Assessment**.

GitHub Repository:

https://github.com/MateoMg06/RiwiMediCare-Plus
