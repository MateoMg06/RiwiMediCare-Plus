/** Sequelize queries for user persistence and credential scopes. */
import { User } from '../models/User';

/** Encapsulates all database access for users. */
export class UserRepository {
  /** Finds a user by email and optionally includes the password hash. */
  findByEmail(email: string, withPassword = false): Promise<User | null> {
    const model = withPassword ? User.scope('withPassword') : User;
    return model.findOne({ where: { email } });
  }

  /** Finds a user by primary key using the safe default scope. */
  findById(id: number): Promise<User | null> {
    return User.findByPk(id);
  }

  /** Inserts a user with an already-hashed password. */
  create(data: Pick<User, 'name' | 'email' | 'password' | 'role'>): Promise<User> {
    return User.create(data);
  }

  /** Returns users ordered by creation date with pagination. */
  async findAll(page: number, limit: number) {
    return User.findAndCountAll({
      limit,
      offset: (page - 1) * limit,
      order: [['createdAt', 'DESC']],
    });
  }

  /** Persists a role change for an existing user. */
  async updateRole(user: User, role: User['role']): Promise<User> {
    return user.update({ role });
  }

  /** Marks a user as inactive instead of deleting the account row. */
  async deactivate(user: User): Promise<void> {
    await user.update({ isActive: false });
  }
}

/** Shared user repository instance. */
export const userRepository = new UserRepository();
export default userRepository;
