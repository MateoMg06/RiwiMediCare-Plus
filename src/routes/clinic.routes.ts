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

/**
 * @openapi
 * /clinics:
 *   get:
 *     tags: [Clinics]
 *     summary: Lista las clínicas activas
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Lista de clínicas
 *         content: { application/json: { schema: { type: object, properties: { success: { type: boolean }, data: { type: array, items: { $ref: '#/components/schemas/Clinic' } } } } } }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *   post:
 *     tags: [Clinics]
 *     summary: Crea una clínica (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/ClinicInput' } } }
 *     responses:
 *       201: { description: Clínica creada }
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
 *     summary: Consulta una clínica
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       200: { description: Clínica encontrada }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   patch:
 *     tags: [Clinics]
 *     summary: Actualiza una clínica activa (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/ClinicUpdate' } } }
 *     responses:
 *       200: { description: Clínica actualizada }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *   delete:
 *     tags: [Clinics]
 *     summary: Desactiva una clínica (ADMIN)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/Id' }]
 *     responses:
 *       204: { description: Clínica desactivada }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
clinicRouter.get('/:id', validateId, getClinic);
clinicRouter.patch('/:id', authorize(Role.ADMIN), validateId, validateClinic, updateClinic);
clinicRouter.delete('/:id', authorize(Role.ADMIN), validateId, deleteClinic);

export default clinicRouter;
