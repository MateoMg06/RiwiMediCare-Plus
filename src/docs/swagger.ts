/** OpenAPI configuration and reusable schemas for Swagger UI. */
import path from 'node:path';
import swaggerJsdoc from 'swagger-jsdoc';
import { env } from '../config/env';

/** Reusable schema for positive integer identifiers. */
const id = { type: 'integer', minimum: 1, example: 1 };
/** Reusable timestamp properties exposed by Sequelize models. */
const timestamps = {
  createdAt: { type: 'string', format: 'date-time' },
  updatedAt: { type: 'string', format: 'date-time' },
};

/** Generated OpenAPI document served as JSON and through Swagger UI. */
export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'RiwiMediCare Plus API',
      version: '1.0.0',
      description: 'REST API for managing clinics, warehouses, medications, inventories, and supply requests.',
    },
    servers: [{ url: `http://localhost:${env.PORT}${env.API_PREFIX}`, description: 'Local environment' }],
    tags: [
      { name: 'Auth', description: 'Registration, login, and profile' },
      { name: 'Users', description: 'User management' },
      { name: 'Clinics', description: 'Clinics and responsible contacts' },
      { name: 'Warehouses', description: 'Warehouses' },
      { name: 'Medications', description: 'Medication catalog' },
      { name: 'Inventories', description: 'Stock by warehouse and medication' },
      { name: 'Supply Requests', description: 'Medication supply requests' },
      { name: 'Seed', description: 'Initial JSON data load' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      parameters: {
        Id: { in: 'path', name: 'id', required: true, schema: id },
        Page: { in: 'query', name: 'page', schema: { type: 'integer', minimum: 1, default: 1 } },
        Limit: { in: 'query', name: 'limit', schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 } },
      },
      schemas: {
        RegisterInput: {
          type: 'object',
          required: ['name', 'email', 'password', 'role'],
          properties: {
            name: { type: 'string', example: 'Ana Perez' },
            email: { type: 'string', format: 'email', example: 'ana@example.com' },
            password: { type: 'string', format: 'password', example: 'Clave123*' },
            role: { type: 'string', enum: ['ADMIN', 'REQUEST_MANAGER'], example: 'REQUEST_MANAGER' },
          },
        },
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'admin@example.com' },
            password: { type: 'string', format: 'password', example: 'Admin123*' },
          },
        },
        User: {
          type: 'object',
          properties: {
            id,
            name: { type: 'string', example: 'Ana Perez' },
            email: { type: 'string', format: 'email', example: 'ana@example.com' },
            role: { type: 'string', enum: ['ADMIN', 'REQUEST_MANAGER'] },
            isActive: { type: 'boolean', example: true },
            ...timestamps,
          },
        },
        AuthSession: {
          type: 'object',
          properties: {
            user: { $ref: '#/components/schemas/User' },
            token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
          },
        },
        ClinicInput: {
          type: 'object',
          required: ['name', 'nit', 'responsibleName'],
          properties: {
            name: { type: 'string', example: 'Riwi North Clinic' },
            nit: { type: 'string', example: '901001001-1' },
            responsibleName: { type: 'string', example: 'Laura Gomez' },
            responsibleEmail: { type: 'string', format: 'email', nullable: true, example: 'laura@example.com' },
            responsiblePhone: { type: 'string', nullable: true, example: '3001234567' },
            address: { type: 'string', nullable: true, example: 'Calle 80 # 45-20' },
          },
        },
        Clinic: {
          allOf: [
            { $ref: '#/components/schemas/ClinicInput' },
            { type: 'object', properties: { id, isActive: { type: 'boolean', example: true }, ...timestamps } },
          ],
        },
        ClinicUpdate: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Riwi North Clinic' },
            nit: { type: 'string', example: '901001001-1' },
            responsibleName: { type: 'string', example: 'Laura Gomez' },
            responsibleEmail: { type: 'string', format: 'email', nullable: true },
            responsiblePhone: { type: 'string', nullable: true },
            address: { type: 'string', nullable: true },
          },
        },
        WarehouseInput: {
          type: 'object',
          required: ['name', 'location'],
          properties: {
            name: { type: 'string', example: 'Central Warehouse' },
            location: { type: 'string', example: 'Bogota' },
          },
        },
        Warehouse: {
          allOf: [
            { $ref: '#/components/schemas/WarehouseInput' },
            { type: 'object', properties: { id, isActive: { type: 'boolean', example: true }, ...timestamps } },
          ],
        },
        WarehouseUpdate: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Central Warehouse' },
            location: { type: 'string', example: 'Bogota' },
          },
        },
        MedicationInput: {
          type: 'object',
          required: ['name', 'code'],
          properties: {
            name: { type: 'string', example: 'Acetaminophen 500 mg' },
            code: { type: 'string', example: 'MED-001' },
            description: { type: 'string', nullable: true, example: 'Analgesic tablets' },
          },
        },
        Medication: {
          allOf: [
            { $ref: '#/components/schemas/MedicationInput' },
            { type: 'object', properties: { id, isActive: { type: 'boolean', example: true }, ...timestamps } },
          ],
        },
        MedicationUpdate: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Acetaminophen 500 mg' },
            code: { type: 'string', example: 'MED-001' },
            description: { type: 'string', nullable: true },
          },
        },
        InventoryInput: {
          type: 'object',
          required: ['warehouseId', 'medicationId', 'quantity'],
          properties: {
            warehouseId: id,
            medicationId: id,
            quantity: { type: 'integer', minimum: 0, example: 500 },
          },
        },
        InventoryUpdate: {
          type: 'object',
          required: ['quantity'],
          properties: { quantity: { type: 'integer', minimum: 0, example: 450 } },
        },
        Inventory: {
          allOf: [
            { $ref: '#/components/schemas/InventoryInput' },
            { type: 'object', properties: { id, isActive: { type: 'boolean', example: true }, ...timestamps } },
          ],
        },
        SupplyRequestInput: {
          type: 'object',
          required: ['clinicId', 'medicationId', 'warehouseId', 'quantity'],
          properties: {
            clinicId: id,
            medicationId: id,
            warehouseId: id,
            quantity: { type: 'integer', minimum: 1, example: 25 },
            status: { type: 'string', enum: ['PENDING'], example: 'PENDING' },
            notes: { type: 'string', nullable: true, example: 'Priority delivery' },
          },
        },
        SupplyRequestStatusInput: {
          type: 'object',
          required: ['status'],
          properties: {
            status: {
              type: 'string',
              enum: ['PENDING', 'APPROVED', 'DISPATCHED', 'DELIVERED', 'CANCELLED'],
              example: 'APPROVED',
            },
          },
        },
        SupplyRequestUpdate: {
          type: 'object',
          properties: {
            clinicId: id,
            medicationId: id,
            warehouseId: id,
            quantity: { type: 'integer', minimum: 1, example: 30 },
            notes: { type: 'string', nullable: true, example: 'Priority delivery' },
          },
        },
        SupplyRequest: {
          allOf: [
            { $ref: '#/components/schemas/SupplyRequestInput' },
            {
              type: 'object',
              properties: {
                id,
                requestedById: id,
                status: { type: 'string', enum: ['PENDING', 'APPROVED', 'DISPATCHED', 'DELIVERED', 'CANCELLED'] },
                isActive: { type: 'boolean', example: true },
                ...timestamps,
              },
            },
          ],
        },
        Error: {
          type: 'object',
          example: { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid input' } },
          properties: {
            success: { type: 'boolean', example: false },
            error: {
              type: 'object',
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
                details: { nullable: true },
              },
            },
          },
        },
      },
      responses: {
        BadRequest: { description: 'Invalid input', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        Unauthorized: { description: 'Missing, invalid, or expired token', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        Forbidden: { description: 'The role is not allowed to perform this operation', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        NotFound: { description: 'Record not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        Conflict: { description: 'The operation creates a conflict', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
      },
    },
  },
  apis: [path.join(__dirname, '../routes/*.{ts,js}')],
});
