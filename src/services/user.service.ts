import errorhandler from '../error/errorHandler';
import { userRepository } from '../repositories/user.repository';
import { getPaginationMeta } from '../utils/pagination';
import { Role } from '../models/User';

export class UserService {
  async list(page: number, limit: number) {
    const { rows, count } = await userRepository.findAll(page, limit);
    return { data: rows, meta: getPaginationMeta(count, page, limit) };
  }

  async updateRole(id: number, role: Role, currentUserId: number) {
    if (id === currentUserId) {
      throw new errorhandler(409, 'No puedes cambiar tu propio rol', 'SELF_ROLE_CHANGE');
    }
    const user = await userRepository.findById(id);
    if (!user) throw new errorhandler(404, 'Usuario no encontrado', 'USER_NOT_FOUND');
    return userRepository.updateRole(user, role);
  }

  async delete(id: number, currentUserId: number) {
    if (id === currentUserId) {
      throw new errorhandler(409, 'No puedes eliminar tu propia cuenta', 'SELF_DELETE');
    }
    const user = await userRepository.findById(id);
    if (!user) throw new errorhandler(404, 'Usuario no encontrado', 'USER_NOT_FOUND');
    await userRepository.deactivate(user);
  }
}

export const userService = new UserService();
export default userService;
