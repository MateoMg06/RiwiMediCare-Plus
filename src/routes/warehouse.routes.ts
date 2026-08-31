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

const warehouseRouter = Router();

warehouseRouter.use(authenticate);
warehouseRouter.get('/', listWarehouses);
warehouseRouter.get('/:id', validateId, getWarehouse);
warehouseRouter.post('/', authorize(Role.ADMIN), validateWarehouse, createWarehouse);
warehouseRouter.patch('/:id', authorize(Role.ADMIN), validateId, validateWarehouse, updateWarehouse);
warehouseRouter.delete('/:id', authorize(Role.ADMIN), validateId, deleteWarehouse);

export default warehouseRouter;
