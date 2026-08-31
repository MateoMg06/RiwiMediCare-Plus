import { Router } from 'express';
import {
  createClinic,
  deleteClinic,
  getClinic,
  listClinics,
  updateClinic,
} from '../controllers/clinic.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { validateClinic, validateId } from '../middlewares/validation.middleware';
import { Role } from '../models/User';

const clinicRouter = Router();

clinicRouter.use(authenticate);
clinicRouter.get('/', listClinics);
clinicRouter.get('/:id', validateId, getClinic);
clinicRouter.post('/', authorize(Role.ADMIN), validateClinic, createClinic);
clinicRouter.patch('/:id', authorize(Role.ADMIN), validateId, validateClinic, updateClinic);
clinicRouter.delete('/:id', authorize(Role.ADMIN), validateId, deleteClinic);

export default clinicRouter;
