/**
 * User administration routes.
 *
 * Restricts user listing, role changes, and deactivation to administrators.
 */
import { Router } from 'express';
import { deleteUser, listUsers, updateUserRole } from '../controllers/user.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { validateId, validatePaginationQuery, validateRole } from '../middlewares/validation.middleware';
import { Role } from '../models/User';

/** Router mounted at `/users`. */
export const userRouter = Router();
userRouter.use(authenticate, authorize(Role.ADMIN));

/**
 * @openapi
 * /users:
 *   get:
 *     tags: [Users]
 *     summary: Lists users (ADMIN only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: page, schema: { type: integer, default: 1 } }
 *       - { in: query, name: limit, schema: { type: integer, default: 10 } }
 *     responses:
 *       200: { description: Paginated list }
 *       403: { $ref: '#/components/responses/Forbidden' }
 */
userRouter.get('/', validatePaginationQuery, listUsers);

/**
 * @openapi
 * /users/{id}/role:
 *   patch:
 *     tags: [Users]
 *     summary: Changes a user's role (ADMIN only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { $ref: '#/components/parameters/Id' }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [role]
 *             properties: { role: { type: string, enum: [ADMIN, REQUEST_MANAGER] } }
 *     responses:
 *       200: { description: Role updated }
 */
userRouter.patch(
  '/:id/role',
  validateId,
  validateRole,
  updateUserRole,
);

/**
 * @openapi
 * /users/{id}:
 *   delete:
 *     tags: [Users]
 *     summary: Deactivates a user (ADMIN only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { $ref: '#/components/parameters/Id' }
 *     responses:
 *       204: { description: User deactivated }
 */
userRouter.delete('/:id', validateId, deleteUser);
