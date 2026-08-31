/** Authentication business rules and JWT session creation. */
import errorhandler from '../error/errorHandler';
import { LoginDto, RegisterDto } from '../dto/auth.dto';
import { Role, User } from '../models/User';
import { userRepository } from '../repositories/user.repository';
import { createAccessToken } from '../utils/jwt';
import { comparePassword, hashPassword } from '../utils/password';

/** Removes credential data before a user is returned by the API. */
const toPublicUser = (user: User) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

/** Handles registration, credentials, and JWT issuance. */
export class AuthService {
  /** Registers a unique email after hashing the submitted password. */
  async register(input: RegisterDto) {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) throw new errorhandler(409, 'El correo ya está registrado', 'EMAIL_IN_USE');

    const password = await hashPassword(input.password);
    const user = await userRepository.create({ ...input, password, role: input.role });
    return this.buildSession(user);
  }

  /** Validates active-user credentials and creates a session. */
  async login(input: LoginDto) {
    const user = await userRepository.findByEmail(input.email, true);
    if (!user || !(await comparePassword(input.password, user.password))) {
      throw new errorhandler(401, 'Credenciales incorrectas', 'INVALID_CREDENTIALS');
    }
    if (!user.isActive) throw new errorhandler(403, 'La cuenta está inactiva', 'INACTIVE_ACCOUNT');

    return this.buildSession(user);
  }

  /** Returns the public profile for an active user identifier. */
  async me(id: number) {
    const user = await userRepository.findById(id);
    if (!user) throw new errorhandler(404, 'Usuario no encontrado', 'USER_NOT_FOUND');
    return toPublicUser(user);
  }

  /** Builds the public user and signed access-token response. */
  private buildSession(user: User) {
    const token = createAccessToken({ id: user.id, email: user.email, role: user.role as Role });
    return { user: toPublicUser(user), token };
  }
}

/** Shared authentication service instance. */
export const authService = new AuthService();
export default authService;
