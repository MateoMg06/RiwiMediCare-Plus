/**
 * Warehouse routes.
 *
 * Exposes authenticated reads and administrator-only catalog mutations.
 */
import { Router } from 'express';
import {
  createWarehouse,
  deleteWarehouse,
  getWarehouse,
  listWarehouses,
  updateWarehouse,
} from '../controllers/warehouse.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { validateId, validateWarehouse } from '../middlewares/validation.middleware';
import { Role } from '../models/User';

/** Router mounted at `/warehouses`. */
const warehouseRouter = Router();

/**
 * @openapi
 * /warehouses:
 *   get:
 *     tags: [Warehouses]
 *     summary: Lists active warehouses
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Warehouse list }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *   post:
 *     tags: [Warehouses]
 *     summary: Creates a warehouse (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/WarehouseInput' } } }
 *     responses:
 *       201: { description: Warehouse created }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
warehouseRouter.use(authenticate);
warehouseRouter.get('/', listWarehouses);
warehouseRouter.post('/', authorize(Role.ADMIN), validateWarehouse, createWarehouse);

/**
 * @openapi
 * /warehouses/{id}:
 *   get:
 *     tags: [Warehouses]
 *     summary: Gets a warehouse
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       200: { description: Warehouse found }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Warehouses]
 *     summary: Updates a warehouse (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/WarehouseUpdate' } } }
 *     responses:
 *       200: { description: Warehouse updated }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *   delete:
 *     tags: [Warehouses]
 *     summary: Deactivates a warehouse (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       204: { description: Warehouse deactivated }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
warehouseRouter.get('/:id', validateId, getWarehouse);
warehouseRouter.patch('/:id', authorize(Role.ADMIN), validateId, validateWarehouse, updateWarehouse);
warehouseRouter.delete('/:id', authorize(Role.ADMIN), validateId, deleteWarehouse);

export default warehouseRouter;
