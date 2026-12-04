import { PrismaClient, User as PrismaUser } from '@prisma/client';
import { isUserRole } from '../auth/roles';
import { UserListFilters } from '../dtos/user.dto';
import { DomainError } from '../errors/domain.error';
import { hasPrismaCode } from './prisma-errors';
import { NewUser, UserAdminRepository, UserChanges, UserView } from './user-admin.repository';

export class PrismaUserAdminRepository implements UserAdminRepository {
  constructor(private readonly database: PrismaClient) {}

  public async findAll(filters: UserListFilters = {}): Promise<UserView[]> {
    const users = await this.database.user.findMany({
      where: {
        ...(filters.rol ? { rol: filters.rol } : {}),
        ...(filters.activo !== undefined ? { activo: filters.activo } : {})
      },
      orderBy: [{ createdAt: 'asc' }, { email: 'asc' }]
    });
    return users.map((user) => this.toView(user));
  }

  public async findById(id: string): Promise<UserView | null> {
    const user = await this.database.user.findUnique({ where: { id } });
    return user ? this.toView(user) : null;
  }

  public async create(input: NewUser): Promise<UserView> {
    try {
      const user = await this.database.user.create({
        data: {
          email: input.email,
          nombre: input.nombre,
          rol: input.rol,
          activo: input.activo,
          passwordHash: input.passwordHash
        }
      });
      return this.toView(user);
    } catch (error) {
      if (hasPrismaCode(error, 'P2002')) {
        throw new DomainError('CONFLICT', 'Ya existe un usuario con ese correo.');
      }
      throw error;
    }
  }

  public async update(id: string, changes: UserChanges): Promise<UserView | null> {
    try {
      const user = await this.database.user.update({
        where: { id },
        data: {
          nombre: changes.nombre,
          rol: changes.rol,
          activo: changes.activo,
          passwordHash: changes.passwordHash
        }
      });
      return this.toView(user);
    } catch (error) {
      if (hasPrismaCode(error, 'P2025')) {
        return null;
      }
      throw error;
    }
  }

  private toView(user: PrismaUser): UserView {
    if (!isUserRole(user.rol)) {
      throw new Error(`Rol de usuario no reconocido en la base de datos: ${user.rol}`);
    }
    return {
      id: user.id,
      email: user.email,
      nombre: user.nombre,
      rol: user.rol,
      activo: user.activo,
      createdAt: user.createdAt.toISOString()
    };
  }
}
