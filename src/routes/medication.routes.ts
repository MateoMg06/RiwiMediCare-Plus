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

/**
 * @openapi
 * /medications:
 *   get:
 *     tags: [Medications]
 *     summary: Lista los medicamentos activos
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Lista de medicamentos }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *   post:
 *     tags: [Medications]
 *     summary: Crea un medicamento (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/MedicationInput' } } }
 *     responses:
 *       201: { description: Medicamento creado }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
medicationRouter.use(authenticate);
medicationRouter.get('/', listMedications);
medicationRouter.post('/', authorize(Role.ADMIN), validateMedication, createMedication);

/**
 * @openapi
 * /medications/{id}:
 *   get:
 *     tags: [Medications]
 *     summary: Consulta un medicamento
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       200: { description: Medicamento encontrado }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Medications]
 *     summary: Actualiza un medicamento (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/MedicationUpdate' } } }
 *     responses:
 *       200: { description: Medicamento actualizado }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *   delete:
 *     tags: [Medications]
 *     summary: Desactiva un medicamento (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       204: { description: Medicamento desactivado }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
medicationRouter.get('/:id', validateId, getMedication);
medicationRouter.patch('/:id', authorize(Role.ADMIN), validateId, validateMedication, updateMedication);
medicationRouter.delete('/:id', authorize(Role.ADMIN), validateId, deleteMedication);

export default medicationRouter;
