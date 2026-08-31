import { NextFunction, Request, Response } from 'express';
import errorhandler from '../error/errorHandler';
import { Role } from '../models/User';

export const authorize = (...allowedRoles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      next(new errorhandler(401, 'Debes iniciar sesión', 'UNAUTHENTICATED'));
      return;
    }

    if (!allowedRoles.includes(req.auth.role)) {
      next(new errorhandler(403, 'No tienes permisos para esta acción', 'FORBIDDEN'));
      return;
    }

    next();
  };
