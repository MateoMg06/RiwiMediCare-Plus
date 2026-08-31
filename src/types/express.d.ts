import type { Role } from '../models/User';

declare global {
  namespace Express {
    interface Request {
      auth?: {
        id: number;
        email: string;
        role: Role;
      };
    }
  }
}

export {};
