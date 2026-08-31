/**
 * Clinic routes.
 *
 * Exposes authenticated reads and administrator-only catalog mutations.
 */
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

/** Router mounted at `/clinics`. */
const clinicRouter = Router();

/**
 * @openapi
 * /clinics:
 *   get:
 *     tags: [Clinics]
 *     summary: Lists active clinics
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Clinic list
 *         content: { application/json: { schema: { type: object, properties: { success: { type: boolean }, data: { type: array, items: { $ref: '#/components/schemas/Clinic' } } } } } }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *   post:
 *     tags: [Clinics]
 *     summary: Creates a clinic (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/ClinicInput' } } }
 *     responses:
 *       201: { description: Clinic created }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
clinicRouter.use(authenticate);
clinicRouter.get('/', listClinics);
clinicRouter.post('/', authorize(Role.ADMIN), validateClinic, createClinic);

/**
 * @openapi
 * /clinics/{id}:
 *   get:
 *     tags: [Clinics]
 *     summary: Gets a clinic
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       200: { description: Clinic found }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Clinics]
 *     summary: Updates an active clinic (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/ClinicUpdate' } } }
 *     responses:
 *       200: { description: Clinic updated }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *   delete:
 *     tags: [Clinics]
 *     summary: Deactivates a clinic (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       204: { description: Clinic deactivated }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
clinicRouter.get('/:id', validateId, getClinic);
clinicRouter.patch('/:id', authorize(Role.ADMIN), validateId, validateClinic, updateClinic);
clinicRouter.delete('/:id', authorize(Role.ADMIN), validateId, deleteClinic);

export default clinicRouter;
