/**
 * Medication routes.
 *
 * Exposes authenticated reads and administrator-only catalog mutations.
 */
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

/** Router mounted at `/medications`. */
const medicationRouter = Router();

/**
 * @openapi
 * /medications:
 *   get:
 *     tags: [Medications]
 *     summary: Lists active medications
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Medication list }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *   post:
 *     tags: [Medications]
 *     summary: Creates a medication (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/MedicationInput' } } }
 *     responses:
 *       201: { description: Medication created }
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
 *     summary: Gets a medication
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       200: { description: Medication found }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Medications]
 *     summary: Updates a medication (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/MedicationUpdate' } } }
 *     responses:
 *       200: { description: Medication updated }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *   delete:
 *     tags: [Medications]
 *     summary: Deactivates a medication (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       204: { description: Medication deactivated }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
medicationRouter.get('/:id', validateId, getMedication);
medicationRouter.patch('/:id', authorize(Role.ADMIN), validateId, validateMedication, updateMedication);
medicationRouter.delete('/:id', authorize(Role.ADMIN), validateId, deleteMedication);

export default medicationRouter;
