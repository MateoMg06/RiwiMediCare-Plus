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
