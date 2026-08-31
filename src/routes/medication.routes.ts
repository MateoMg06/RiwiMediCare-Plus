import { Router } from 'express';
import {
  createMedication,
  deleteMedication,
  getMedication,
  listMedications,
  updateMedication,
} from '../controllers/medication.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { validateId, validateMedication } from '../middlewares/validation.middleware';
import { Role } from '../models/User';

const medicationRouter = Router();

medicationRouter.use(authenticate);
medicationRouter.get('/', listMedications);
medicationRouter.get('/:id', validateId, getMedication);
medicationRouter.post('/', authorize(Role.ADMIN), validateMedication, createMedication);
medicationRouter.patch('/:id', authorize(Role.ADMIN), validateId, validateMedication, updateMedication);
medicationRouter.delete('/:id', authorize(Role.ADMIN), validateId, deleteMedication);

export default medicationRouter;
