/**
 * Authentication routes.
 *
 * Exposes registration, login, and authenticated profile operations.
 */
import { Router } from 'express';
import { getProfile, login, register } from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validateLogin, validateRegister } from '../middlewares/validation.middleware';

/** Router mounted at `/auth`. */
export const authRouter = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Registers a user with the selected role
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/RegisterInput' }
 *     responses:
 *       201: { description: User created and token issued }
 *       400: { description: Invalid input }
 *       409: { description: Email already registered }
 */
authRouter.post('/register', validateRegister, register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Logs in and returns a JWT
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/LoginInput' }
 *     responses:
 *       200: { description: Session created }
 *       401: { description: Invalid credentials }
 */
authRouter.post('/login', validateLogin, login);

/**
 * @openapi
 * /auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Returns the authenticated user
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Current profile }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
authRouter.get('/me', authenticate, getProfile);
