/** Role-based authorization middleware. */
import { NextFunction, Request, Response } from 'express';
import errorhandler from '../error/errorHandler';
import { Role } from '../models/User';
import { getAuthenticatedUser } from './auth.middleware';

/** Allows a request only when its verified user has one of the supplied roles. */
export const authorize = (...allowedRoles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const user = getAuthenticatedUser(req);

    if (!allowedRoles.includes(user.role)) {
      next(new errorhandler(403, 'No tienes permisos para esta acción', 'FORBIDDEN'));
      return;
    }

    next();
  };
