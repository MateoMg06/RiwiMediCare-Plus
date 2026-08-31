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

const supplyRequestRouter = Router();

/**
 * @openapi
 * /supply-requests:
 *   get:
 *     tags: [Supply Requests]
 *     summary: Consulta el historial completo de solicitudes
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { $ref: '#/components/parameters/Page' }
 *       - { $ref: '#/components/parameters/Limit' }
 *       - { in: query, name: status, schema: { type: string, enum: [PENDING, APPROVED, DISPATCHED, DELIVERED, CANCELLED] } }
 *       - { in: query, name: clinicId, schema: { type: integer, minimum: 1 } }
 *       - { in: query, name: medicationId, schema: { type: integer, minimum: 1 } }
 *       - { in: query, name: warehouseId, schema: { type: integer, minimum: 1 } }
 *     responses:
 *       200: { description: Historial paginado }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *   post:
 *     tags: [Supply Requests]
 *     summary: Crea una solicitud y reserva inventario
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/SupplyRequestInput' } } }
 *     responses:
 *       201: { description: Solicitud creada }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 * /supply-requests/active:
 *   get:
 *     tags: [Supply Requests]
 *     summary: Lista solicitudes pendientes, aprobadas o despachadas
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { $ref: '#/components/parameters/Page' }
 *       - { $ref: '#/components/parameters/Limit' }
 *       - { in: query, name: clinicId, schema: { type: integer, minimum: 1 } }
 *       - { in: query, name: medicationId, schema: { type: integer, minimum: 1 } }
 *       - { in: query, name: warehouseId, schema: { type: integer, minimum: 1 } }
 *     responses:
 *       200: { description: Solicitudes activas paginadas }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 * /supply-requests/clinic/{clinicId}/history:
 *   get:
 *     tags: [Supply Requests]
 *     summary: Consulta el historial de una clínica
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: clinicId, required: true, schema: { type: integer, minimum: 1 } }
 *       - { $ref: '#/components/parameters/Page' }
 *       - { $ref: '#/components/parameters/Limit' }
 *       - { in: query, name: status, schema: { type: string, enum: [PENDING, APPROVED, DISPATCHED, DELIVERED, CANCELLED] } }
 *     responses:
 *       200: { description: Historial de la clínica }
 *       404: { $ref: '#/components/responses/NotFound' }
 * /supply-requests/{id}:
 *   get:
 *     tags: [Supply Requests]
 *     summary: Consulta una solicitud con sus relaciones
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       200: { description: Solicitud encontrada }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Supply Requests]
 *     summary: Edita una solicitud pendiente (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/SupplyRequestUpdate' } } }
 *     responses:
 *       200: { description: Solicitud actualizada }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *   delete:
 *     tags: [Supply Requests]
 *     summary: Desactiva una solicitud (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       204: { description: Solicitud desactivada }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 * /supply-requests/{id}/status:
 *   patch:
 *     tags: [Supply Requests]
 *     summary: Cambia el estado de una solicitud
 *     description: "Transiciones: PENDING a APPROVED/CANCELLED; APPROVED a DISPATCHED/CANCELLED; DISPATCHED a DELIVERED."
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/SupplyRequestStatusInput' } } }
 *     responses:
 *       200: { description: Estado actualizado }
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
