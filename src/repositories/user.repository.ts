import { User } from '../models/User';

export class UserRepository {
  findByEmail(email: string, withPassword = false): Promise<User | null> {
    const model = withPassword ? User.scope('withPassword') : User;
    return model.findOne({ where: { email } });
  }

  findById(id: number): Promise<User | null> {
    return User.findByPk(id);
  }

  create(data: Pick<User, 'name' | 'email' | 'password' | 'role'>): Promise<User> {
    return User.create(data);
  }

  async findAll(page: number, limit: number) {
    return User.findAndCountAll({
      limit,
      offset: (page - 1) * limit,
      order: [['createdAt', 'DESC']],
    });
  }

  async updateRole(user: User, role: User['role']): Promise<User> {
    return user.update({ role });
  }

  async deactivate(user: User): Promise<void> {
    await user.update({ isActive: false });
  }
}

export const userRepository = new UserRepository();
export default userRepository;
