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

inventoryRouter.use(authenticate);
inventoryRouter.get('/', validatePaginationQuery, validateInventoryQuery, listInventories);
inventoryRouter.get('/:id', validateId, getInventory);
inventoryRouter.post('/', authorize(Role.ADMIN), validateInventory, createInventory);
inventoryRouter.patch('/:id', authorize(Role.ADMIN), validateId, validateInventory, updateInventory);
inventoryRouter.delete('/:id', authorize(Role.ADMIN), validateId, deleteInventory);

export default inventoryRouter;
