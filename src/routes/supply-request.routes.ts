/**
 * Supply request routes.
 *
 * Provides request history, stock-reserving creation, and lifecycle operations.
 */
import { Router } from 'express';
import {
  createSupplyRequest,
  deleteSupplyRequest,
  getClinicHistory,
  getSupplyRequest,
  listActiveSupplyRequests,
  listSupplyRequests,
  updateSupplyRequest,
  updateSupplyRequestStatus,
} from '../controllers/supply-request.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import {
  validateClinicId,
  validateId,
  validatePaginationQuery,
  validateSupplyRequest,
  validateSupplyRequestQuery,
  validateSupplyRequestStatus,
} from '../middlewares/validation.middleware';
import { Role } from '../models/User';

/** Router mounted at `/supply-requests`. */
const supplyRequestRouter = Router();

/**
 * @openapi
 * /supply-requests:
 *   get:
 *     tags: [Supply Requests]
 *     summary: Gets the complete request history
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { $ref: '#/components/parameters/Page' }
 *       - { $ref: '#/components/parameters/Limit' }
 *       - { in: query, name: status, schema: { type: string, enum: [PENDING, APPROVED, DISPATCHED, DELIVERED, CANCELLED] } }
 *       - { in: query, name: clinicId, schema: { type: integer, minimum: 1 } }
 *       - { in: query, name: medicationId, schema: { type: integer, minimum: 1 } }
 *       - { in: query, name: warehouseId, schema: { type: integer, minimum: 1 } }
 *     responses:
 *       200: { description: Paginated request history }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *   post:
 *     tags: [Supply Requests]
 *     summary: Creates a request and reserves inventory
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/SupplyRequestInput' } } }
 *     responses:
 *       201: { description: Request created }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 * /supply-requests/active:
 *   get:
 *     tags: [Supply Requests]
 *     summary: Lists pending, approved, or dispatched requests
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { $ref: '#/components/parameters/Page' }
 *       - { $ref: '#/components/parameters/Limit' }
 *       - { in: query, name: clinicId, schema: { type: integer, minimum: 1 } }
 *       - { in: query, name: medicationId, schema: { type: integer, minimum: 1 } }
 *       - { in: query, name: warehouseId, schema: { type: integer, minimum: 1 } }
 *     responses:
 *       200: { description: Paginated active requests }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 * /supply-requests/clinic/{clinicId}/history:
 *   get:
 *     tags: [Supply Requests]
 *     summary: Gets a clinic's request history
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: clinicId, required: true, schema: { type: integer, minimum: 1 } }
 *       - { $ref: '#/components/parameters/Page' }
 *       - { $ref: '#/components/parameters/Limit' }
 *       - { in: query, name: status, schema: { type: string, enum: [PENDING, APPROVED, DISPATCHED, DELIVERED, CANCELLED] } }
 *     responses:
 *       200: { description: Clinic request history }
 *       404: { $ref: '#/components/responses/NotFound' }
 * /supply-requests/{id}:
 *   get:
 *     tags: [Supply Requests]
 *     summary: Gets a request with its related records
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       200: { description: Request found }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Supply Requests]
 *     summary: Updates a pending request (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/SupplyRequestUpdate' } } }
 *     responses:
 *       200: { description: Request updated }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *   delete:
 *     tags: [Supply Requests]
 *     summary: Deactivates a request (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       204: { description: Request deactivated }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 * /supply-requests/{id}/status:
 *   patch:
 *     tags: [Supply Requests]
 *     summary: Changes a request status
 *     description: "Transitions: PENDING to APPROVED/CANCELLED; APPROVED to DISPATCHED/CANCELLED; DISPATCHED to DELIVERED."
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/SupplyRequestStatusInput' } } }
 *     responses:
 *       200: { description: Status updated }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
supplyRequestRouter.use(authenticate);
supplyRequestRouter.get('/', validatePaginationQuery, validateSupplyRequestQuery, listSupplyRequests);
supplyRequestRouter.get('/active', validatePaginationQuery, validateSupplyRequestQuery, listActiveSupplyRequests);
supplyRequestRouter.get(
  '/clinic/:clinicId/history',
  validateClinicId,
  validatePaginationQuery,
  validateSupplyRequestQuery,
  getClinicHistory,
);
supplyRequestRouter.get('/:id', validateId, getSupplyRequest);
supplyRequestRouter.post(
  '/',
  authorize(Role.ADMIN, Role.REQUEST_MANAGER),
  validateSupplyRequest,
  createSupplyRequest,
);
supplyRequestRouter.patch(
  '/:id/status',
  authorize(Role.ADMIN, Role.REQUEST_MANAGER),
  validateId,
  validateSupplyRequestStatus,
  updateSupplyRequestStatus,
);
supplyRequestRouter.patch(
  '/:id',
  authorize(Role.ADMIN),
  validateId,
  validateSupplyRequest,
  updateSupplyRequest,
);
supplyRequestRouter.delete('/:id', authorize(Role.ADMIN), validateId, deleteSupplyRequest);

export default supplyRequestRouter;
