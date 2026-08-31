/** Authentication request payloads shared by controllers and services. */
import { Role } from '../models/User';

/** Data required to register a user account. */
export interface RegisterDto {
  name: string;
  email: string;
  password: string;
  role: Role;
}

/** Credentials required to create an authenticated session. */
export interface LoginDto {
  email: string;
  password: string;
}
