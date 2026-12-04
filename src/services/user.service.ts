import bcrypt from 'bcryptjs';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { CreateUserRequestDTO, PatchUserRequestDTO, UserListFilters } from '../dtos/user.dto';
import { DomainError } from '../errors/domain.error';
import { UserAdminRepository, UserChanges, UserView } from '../repositories/user-admin.repository';

const PASSWORD_COST = 12;

export class UserService {
  constructor(private readonly userRepository: UserAdminRepository) {}

  public listUsers(filters: UserListFilters = {}): Promise<UserView[]> {
    return this.userRepository.findAll(filters);
  }

  // ADMIN consulta a cualquiera; los demás roles solo su propio perfil.
  public async getUser(id: string, actor: AuthenticatedUser): Promise<UserView> {
    const userId = id.toLowerCase();
    if (actor.rol !== 'ADMIN' && actor.id.toLowerCase() !== userId) {
      throw new DomainError('FORBIDDEN', 'No tienes permiso para consultar este usuario.');
    }
    return this.requireUser(userId);
  }

  public async createUser(input: CreateUserRequestDTO): Promise<UserView> {
    const passwordHash =
      input.password === undefined ? null : await bcrypt.hash(input.password, PASSWORD_COST);
    return this.userRepository.create({
      email: input.email.trim().toLowerCase(),
      nombre: input.nombre.trim(),
      rol: input.rol,
      activo: input.activo ?? true,
      passwordHash
    });
  }

  public async updateUser(
    id: string,
    input: PatchUserRequestDTO,
    actor: AuthenticatedUser
  ): Promise<UserView> {
    const userId = id.toLowerCase();
    const isSelf = actor.id.toLowerCase() === userId;
    // No ADMIN: solo puede editar su propio perfil, y solo nombre y contraseña.
    if (actor.rol !== 'ADMIN') {
      if (!isSelf) {
        throw new DomainError('FORBIDDEN', 'Solo puedes editar tu propio perfil.');
      }
      if (input.rol !== undefined || input.activo !== undefined) {
        throw new DomainError('FORBIDDEN', 'Solo puedes cambiar tu nombre y tu contraseña.');
      }
    }
    if (isSelf && ((input.rol !== undefined && input.rol !== actor.rol) || input.activo === false)) {
      throw new DomainError(
        'CONFLICT',
        'No puedes cambiar tu propio rol ni desactivar tu propia cuenta.'
      );
    }

    const changes: UserChanges = {};
    if (input.nombre !== undefined) changes.nombre = input.nombre.trim();
    if (input.rol !== undefined) changes.rol = input.rol;
    if (input.activo !== undefined) changes.activo = input.activo;
    if (input.password !== undefined) {
      changes.passwordHash = await bcrypt.hash(input.password, PASSWORD_COST);
    }

    const updated = await this.userRepository.update(userId, changes);
    if (!updated) {
      throw this.notFound(userId);
    }
    return updated;
  }

  // Eliminación lógica: activo = false. Se conserva el historial de préstamos y novedades.
  public async deactivateUser(id: string, actor: AuthenticatedUser): Promise<UserView> {
    const userId = id.toLowerCase();
    if (actor.id.toLowerCase() === userId) {
      throw new DomainError('CONFLICT', 'No puedes desactivar tu propia cuenta.');
    }
    const updated = await this.userRepository.update(userId, { activo: false });
    if (!updated) {
      throw this.notFound(userId);
    }
    return updated;
  }

  private async requireUser(id: string): Promise<UserView> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw this.notFound(id);
    }
    return user;
  }

  private notFound(id: string): DomainError {
    return new DomainError('NOT_FOUND', `No existe un usuario con identificador ${id}.`);
  }
}
