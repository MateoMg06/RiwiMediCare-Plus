/** Password hashing and comparison helpers backed by bcrypt. */
import bcrypt from 'bcryptjs';
import { env } from '../config/env';

/** Creates a one-way password hash using the configured work factor. */
export const hashPassword = (plainPassword: string): Promise<string> =>
  bcrypt.hash(plainPassword, env.BCRYPT_ROUNDS);

/** Compares a submitted password with a stored bcrypt hash. */
export const comparePassword = (plainPassword: string, hash: string): Promise<boolean> =>
  bcrypt.compare(plainPassword, hash);
