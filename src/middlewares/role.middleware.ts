/** Role-based authorization middleware. */
import { NextFunction, Request, Response } from 'express';
import { Role } from '../models/User';
import { getAuthenticatedUser } from './auth.middleware';

/** Allows a request only when its verified user has one of the supplied roles. */
export function authorize(...allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = getAuthenticatedUser(req);

    if (!allowedRoles.includes(user.role)) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'No tienes permisos para esta acción' },
      });
      return;
    }

    next();
  };
}
