import { Router } from 'express';
import {
  createInventory,
  deleteInventory,
  getInventory,
  listInventories,
  updateInventory,
} from '../controllers/inventory.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import {
  validateId,
  validateInventory,
  validateInventoryQuery,
  validatePaginationQuery,
} from '../middlewares/validation.middleware';
import { Role } from '../models/User';

const inventoryRouter = Router();

/**
 * @openapi
 * /inventories:
 *   get:
 *     tags: [Inventories]
 *     summary: Lista el inventario disponible
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { $ref: '#/components/parameters/Page' }
 *       - { $ref: '#/components/parameters/Limit' }
 *       - { in: query, name: warehouseId, schema: { type: integer, minimum: 1 } }
 *       - { in: query, name: medicationId, schema: { type: integer, minimum: 1 } }
 *     responses:
 *       200: { description: Inventario paginado }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *   post:
 *     tags: [Inventories]
 *     summary: Registra existencias de un medicamento en un almacén (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/InventoryInput' } } }
 *     responses:
 *       201: { description: Inventario creado }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
inventoryRouter.use(authenticate);
inventoryRouter.get('/', validatePaginationQuery, validateInventoryQuery, listInventories);
inventoryRouter.post('/', authorize(Role.ADMIN), validateInventory, createInventory);

/**
 * @openapi
 * /inventories/{id}:
 *   get:
 *     tags: [Inventories]
 *     summary: Consulta un inventario
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       200: { description: Inventario encontrado }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Inventories]
 *     summary: Actualiza la cantidad disponible (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/InventoryUpdate' } } }
 *     responses:
 *       200: { description: Inventario actualizado }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   delete:
 *     tags: [Inventories]
 *     summary: Desactiva un inventario (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       204: { description: Inventario desactivado }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
inventoryRouter.get('/:id', validateId, getInventory);
inventoryRouter.patch('/:id', authorize(Role.ADMIN), validateId, validateInventory, updateInventory);
inventoryRouter.delete('/:id', authorize(Role.ADMIN), validateId, deleteInventory);

export default inventoryRouter;
