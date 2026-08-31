/** JWT signing and verification helpers for access tokens. */
import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { Role } from '../models/User';

/** Claims stored in every verified application access token. */
export interface AccessTokenPayload extends JwtPayload {
  id: number;
  email: string;
  role: Role;
}

/** Signs an access token using the configured secret and lifetime. */
export function createAccessToken(payload: Omit<AccessTokenPayload, 'iat' | 'exp'>): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.JWT_SECRET, options);
}

/** Verifies a token signature and returns its typed claims. */
export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload;
}
