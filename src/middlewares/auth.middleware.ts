/** JWT authentication middleware. */
import { NextFunction, Request, Response } from 'express';
import { AccessTokenPayload, verifyAccessToken } from '../utils/jwt';

/** Returns the user previously attached by the authentication middleware. */
export function getAuthenticatedUser(req: Request): AccessTokenPayload {
  return (req as any).user as AccessTokenPayload;
}

/** Verifies the Bearer token and attaches its payload to the request. */
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    res.status(401).json({
      success: false,
      error: { code: 'UNAUTHENTICATED', message: 'Token de acceso requerido' },
    });
    return;
  }

  try {
    (req as any).user = verifyAccessToken(token);
    next();
  } catch {
    res.status(401).json({
      success: false,
      error: { code: 'INVALID_TOKEN', message: 'Token inválido o expirado' },
    });
  }
}
