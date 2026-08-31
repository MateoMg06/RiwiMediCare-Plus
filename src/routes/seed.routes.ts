import { Router } from 'express';
import { uploadSeed } from '../controllers/seed.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { uploadSeedFile } from '../middlewares/upload.middleware';
import { Role } from '../models/User';

const seedRouter = Router();

/**
 * @openapi
 * /seed/upload:
 *   post:
 *     tags: [Seed]
 *     summary: Carga datos iniciales desde un archivo JSON
 *     description: Procesa usuarios, clínicas, almacenes, medicamentos e inventarios. Solo ADMIN.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [file]
 *             properties:
 *               file: { type: string, format: binary }
 *     responses:
 *       201: { description: Datos cargados correctamente }
 *       400: { description: "Archivo ausente, inválido o mayor de 1 MB" }
 *       401: { description: Token ausente o inválido }
 *       403: { description: Se requiere rol ADMIN }
 */
seedRouter.post('/upload', authenticate, authorize(Role.ADMIN), uploadSeedFile, uploadSeed);

export default seedRouter;
