/**
 * Inventory routes.
 *
 * Provides paginated stock reads and administrator-only stock maintenance.
 */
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

/** Router mounted at `/inventories`. */
const inventoryRouter = Router();

/**
 * @openapi
 * /inventories:
 *   get:
 *     tags: [Inventories]
 *     summary: Lists available inventory
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { $ref: '#/components/parameters/Page' }
 *       - { $ref: '#/components/parameters/Limit' }
 *       - { in: query, name: warehouseId, schema: { type: integer, minimum: 1 } }
 *       - { in: query, name: medicationId, schema: { type: integer, minimum: 1 } }
 *     responses:
 *       200: { description: Paginated inventory }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *   post:
 *     tags: [Inventories]
 *     summary: Registers medication stock in a warehouse (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/InventoryInput' } } }
 *     responses:
 *       201: { description: Inventory created }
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
 *     summary: Gets an inventory record
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       200: { description: Inventory found }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Inventories]
 *     summary: Updates the available quantity (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/InventoryUpdate' } } }
 *     responses:
 *       200: { description: Inventory updated }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   delete:
 *     tags: [Inventories]
 *     summary: Deactivates an inventory record (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       204: { description: Inventory deactivated }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
inventoryRouter.get('/:id', validateId, getInventory);
inventoryRouter.patch('/:id', authorize(Role.ADMIN), validateId, validateInventory, updateInventory);
inventoryRouter.delete('/:id', authorize(Role.ADMIN), validateId, deleteInventory);

export default inventoryRouter;
