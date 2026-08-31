/** JWT authentication middleware and request-local identity access. */
import { NextFunction, Request, Response } from 'express';
import errorhandler from '../error/errorHandler';
import { Role } from '../models/User';
import { verifyAccessToken } from '../utils/jwt';

/** Identity fields trusted after access-token verification. */
interface AuthenticatedUser {
  id: number;
  email: string;
  role: Role;
}

/** Internal request shape used without a global Express type extension. */
interface RequestWithAuth extends Request {
  auth?: AuthenticatedUser;
}

/** Returns the verified request identity or raises an authentication error. */
export const getAuthenticatedUser = (req: Request): AuthenticatedUser => {
  const user = (req as RequestWithAuth).auth;
  if (!user) throw new errorhandler(401, 'Debes iniciar sesión', 'UNAUTHENTICATED');
  return user;
};

/** Verifies a Bearer token and attaches its identity to the current request. */
export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith('Bearer ')) {
    next(new errorhandler(401, 'Token de acceso requerido', 'UNAUTHENTICATED'));
    return;
  }

  try {
    const payload = verifyAccessToken(authorization.slice(7));
    (req as RequestWithAuth).auth = {
      id: payload.id,
      email: payload.email,
      role: payload.role,
    };
    next();
  } catch {
    next(new errorhandler(401, 'Token inválido o expirado', 'INVALID_TOKEN'));
  }
};
