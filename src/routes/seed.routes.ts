/**
 * Seed upload route.
 *
 * Allows administrators to import supported catalog data from a JSON file.
 */
import { Router } from 'express';
import { uploadSeed } from '../controllers/seed.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { uploadSeedFile } from '../middlewares/upload.middleware';
import { Role } from '../models/User';

/** Router mounted at `/seed`. */
const seedRouter = Router();

/**
 * @openapi
 * /seed/upload:
 *   post:
 *     tags: [Seed]
 *     summary: Loads initial data from a JSON file
 *     description: Processes users, clinics, warehouses, medications, and inventories. ADMIN only.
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
 *       201: { description: Data loaded successfully }
 *       400: { description: "Missing or invalid file, or file larger than 1 MB" }
 *       401: { description: Missing or invalid token }
 *       403: { description: ADMIN role required }
 */
seedRouter.post('/upload', authenticate, authorize(Role.ADMIN), uploadSeedFile, uploadSeed);

export default seedRouter;
